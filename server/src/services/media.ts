import { createHash, createHmac, randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { config } from '../config.js';
import { getDb } from '../db/index.js';
import { ApiError, badRequest } from '../http/errors.js';

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

function sha256Hex(data: Buffer | string): string {
  return createHash('sha256').update(data).digest('hex');
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return createHmac('sha256', key).update(data).digest();
}

function getR2Config() {
  const endpoint = (process.env.R2_ENDPOINT ?? process.env.S3_ENDPOINT ?? '').trim().replace(/\/$/, '');
  const bucket = (process.env.R2_BUCKET ?? process.env.S3_BUCKET ?? '').trim();
  const accessKeyId = (process.env.R2_ACCESS_KEY_ID ?? process.env.S3_ACCESS_KEY_ID ?? '').trim();
  const secretAccessKey = (process.env.R2_SECRET_ACCESS_KEY ?? process.env.S3_SECRET_ACCESS_KEY ?? '').trim();
  const publicUrl = (process.env.R2_PUBLIC_URL ?? process.env.S3_PUBLIC_URL ?? '').trim().replace(/\/$/, '');
  const region = (process.env.R2_REGION ?? 'auto').trim() || 'auto';
  const configured = Boolean(endpoint && bucket && accessKeyId && secretAccessKey && publicUrl);
  return { endpoint, bucket, accessKeyId, secretAccessKey, publicUrl, region, configured };
}

async function uploadToR2(safeKey: string, buf: Buffer, mimeType: string): Promise<string> {
  const r2 = getR2Config();
  if (!r2.configured) {
    throw new ApiError(
      503,
      'storage_not_configured',
      'Cloudflare R2 is not configured. Set R2_ENDPOINT, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_PUBLIC_URL.',
    );
  }

  const targetUrl = new URL(`${r2.endpoint}/${r2.bucket}/${safeKey}`);
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(buf);

  const canonicalHeaders =
    `host:${targetUrl.host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = 'host;x-amz-content-sha256;x-amz-date';
  const canonicalRequest = [
    'PUT',
    targetUrl.pathname,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${r2.region}/s3/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${r2.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, r2.region);
  const kService = hmacSha256(kRegion, 's3');
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${r2.accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(targetUrl.toString(), {
    method: 'PUT',
    headers: {
      Host: targetUrl.host,
      'Content-Type': mimeType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
      Authorization: authorization,
    },
    body: new Uint8Array(buf),
  });

  if (!res.ok) {
    throw new ApiError(502, 'upload_failed', `Could not upload image to Cloudflare R2 (${res.status}).`);
  }

  return `${r2.publicUrl}/${safeKey}`;
}

function matchesMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === 'image/jpeg') return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === 'image/png') return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  if (mime === 'image/webp') {
    return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  return false;
}

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL ?? '').trim().replace(/\/$/, '');
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET ?? 'media').trim() || 'media';
  const configured = Boolean(url && serviceKey && bucket);
  return { url, serviceKey, bucket, configured };
}

async function uploadToSupabase(safeKey: string, buf: Buffer, mimeType: string): Promise<string> {
  const sb = getSupabaseConfig();
  if (!sb.configured) {
    throw new ApiError(
      503,
      'storage_not_configured',
      'Supabase Storage is not configured. Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and SUPABASE_STORAGE_BUCKET.',
    );
  }

  const uploadUrl = `${sb.url}/storage/v1/object/${encodeURIComponent(sb.bucket)}/${safeKey}`;
  const isNewSecretKey = sb.serviceKey.startsWith('sb_secret_');
  const headers: Record<string, string> = {
    apikey: sb.serviceKey,
    'Content-Type': mimeType,
    'x-upsert': 'true',
    'Cache-Control': 'max-age=31536000',
  };
  if (!isNewSecretKey) {
    headers.Authorization = `Bearer ${sb.serviceKey}`;
  }

  const res = await fetch(uploadUrl, {
    method: 'POST',
    headers,
    body: new Uint8Array(buf),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new ApiError(
      502,
      'upload_failed',
      `Could not upload image to Supabase Storage (${res.status})${detail ? `: ${detail.slice(0, 180)}` : '.'}`,
    );
  }

  return `${sb.url}/storage/v1/object/public/${encodeURIComponent(sb.bucket)}/${safeKey}`;
}

export function getMediaStorageStatus() {
  const r2 = getR2Config();
  const sb = getSupabaseConfig();
  const explicit = (process.env.MEDIA_STORAGE_PROVIDER ?? '').trim().toLowerCase();
  const provider = explicit || (sb.configured ? 'supabase' : r2.configured ? 'r2' : config.isProd ? '' : 'local');
  const configured =
    provider === 'local' ||
    (provider === 'supabase' && sb.configured) ||
    ((provider === 'r2' || provider === 's3') && r2.configured);
  return {
    configured,
    provider: provider || null,
    maxBytes: MAX_BYTES,
    allowedTypes: Array.from(ALLOWED_MIME),
  };
}

export async function saveUploadedImage(
  tenantId: string,
  opts: { filename: string; mimeType: string; base64Data: string },
) {
  const status = getMediaStorageStatus();
  if (!status.configured) {
    throw new ApiError(
      503,
      'storage_not_configured',
      'Media storage provider is not configured on this server. Set MEDIA_STORAGE_PROVIDER=local or S3_* environment variables.',
    );
  }
  if (!ALLOWED_MIME.has(opts.mimeType)) {
    throw badRequest('Unsupported image type. Use JPEG, PNG, or WebP.');
  }
  const cleanB64 = opts.base64Data.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
  const buf = Buffer.from(cleanB64, 'base64');
  if (buf.length === 0 || buf.length > MAX_BYTES) {
    throw badRequest(`Image must be between 1 byte and ${MAX_BYTES / (1024 * 1024)} MB.`);
  }
  if (!matchesMagicBytes(buf, opts.mimeType)) {
    throw badRequest('File contents do not match the declared image type.');
  }

  const ext = opts.mimeType === 'image/png' ? 'png' : opts.mimeType === 'image/webp' ? 'webp' : 'jpg';
  const safeKey = `${tenantId}/${Date.now()}-${randomBytes(8).toString('hex')}.${ext}`;

  let publicUrl: string;
  if (status.provider === 'supabase') {
    publicUrl = await uploadToSupabase(safeKey, buf, opts.mimeType);
  } else if (status.provider === 'r2' || status.provider === 's3') {
    publicUrl = await uploadToR2(safeKey, buf, opts.mimeType);
  } else if (status.provider === 'local') {
    const dir = join(process.cwd(), '.data', 'uploads', tenantId);
    mkdirSync(dir, { recursive: true });
    const filePath = join(process.cwd(), '.data', 'uploads', safeKey);
    writeFileSync(filePath, buf);
    publicUrl = `/uploads/${safeKey}`;
  } else {
    throw new ApiError(
      503,
      'storage_not_configured',
      'Media storage provider is not configured on this server.',
    );
  }

  const db = await getDb();
  const safeName = opts.filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
  const { rows } = await db.query(
    `insert into media_assets (tenant_id, filename, mime_type, size_bytes, storage_key, public_url)
     values ($1, $2, $3, $4, $5, $6)
     returning id, filename, mime_type, size_bytes, public_url, created_at`,
    [tenantId, safeName, opts.mimeType, buf.length, safeKey, publicUrl],
  );
  return rows[0];
}
