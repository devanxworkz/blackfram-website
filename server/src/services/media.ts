import { randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { config } from '../config.js';
import { getDb } from '../db/index.js';
import { ApiError, badRequest } from '../http/errors.js';

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

function matchesMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === 'image/jpeg') return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === 'image/png') return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  if (mime === 'image/webp') {
    return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  return false;
}

export function getMediaStorageStatus() {
  const provider = process.env.MEDIA_STORAGE_PROVIDER ?? (config.isProd ? '' : 'local');
  return {
    configured: provider === 'local' || Boolean(process.env.S3_BUCKET && process.env.S3_ENDPOINT),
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
  if (status.provider === 'local') {
    const dir = join(process.cwd(), '.data', 'uploads', tenantId);
    mkdirSync(dir, { recursive: true });
    const filePath = join(process.cwd(), '.data', 'uploads', safeKey);
    writeFileSync(filePath, buf);
    publicUrl = `/uploads/${safeKey}`;
  } else {
    throw new ApiError(
      503,
      'storage_not_configured',
      'External S3 upload requires signed URL configuration.',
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
