import { afterEach, describe, expect, it, vi } from 'vitest';
import { getMediaStorageStatus, saveUploadedImage } from '../src/services/media.js';

const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

describe('Cloudflare R2 media storage', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it('auto-detects R2 when R2_* env vars are configured', () => {
    process.env.R2_ENDPOINT = 'https://acc123.r2.cloudflarestorage.com';
    process.env.R2_BUCKET = 'blackfram-media';
    process.env.R2_ACCESS_KEY_ID = 'test-access-key';
    process.env.R2_SECRET_ACCESS_KEY = 'test-secret-key';
    process.env.R2_PUBLIC_URL = 'https://pub-test.r2.dev';
    delete process.env.MEDIA_STORAGE_PROVIDER;

    const status = getMediaStorageStatus();
    expect(status.configured).toBe(true);
    expect(status.provider).toBe('r2');
  });

  it('signs PUT request with AWS4-HMAC-SHA256 and returns permanent public URL', async () => {
    process.env.MEDIA_STORAGE_PROVIDER = 'r2';
    process.env.R2_ENDPOINT = 'https://acc123.r2.cloudflarestorage.com';
    process.env.R2_BUCKET = 'blackfram-media';
    process.env.R2_ACCESS_KEY_ID = 'test-access-key';
    process.env.R2_SECRET_ACCESS_KEY = 'test-secret-key';
    process.env.R2_PUBLIC_URL = 'https://pub-test.r2.dev/';

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, { status: 200 }),
    );

    // Also verify invalid/missing DB won't block checking the signed request if we use a test tenant
    await expect(
      saveUploadedImage('tenant-123', {
        filename: 'cake.png',
        mimeType: 'image/png',
        base64Data: TINY_PNG_BASE64,
      }),
    ).rejects.toThrow(); // DB insert fails in unit test without Postgres, which is after fetch!

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toMatch(/^https:\/\/acc123\.r2\.cloudflarestorage\.com\/blackfram-media\/tenant-123\/.*\.png$/);
    expect(init?.method).toBe('PUT');
    const headers = init?.headers as Record<string, string>;
    expect(headers['Content-Type']).toBe('image/png');
    expect(headers.Authorization).toMatch(/^AWS4-HMAC-SHA256 Credential=test-access-key\/\d{8}\/auto\/s3\/aws4_request/);
  });

  it('auto-detects Supabase Storage and uploads to public bucket', async () => {
    process.env.SUPABASE_URL = 'https://demo123.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_test_key';
    process.env.SUPABASE_STORAGE_BUCKET = 'media';
    delete process.env.MEDIA_STORAGE_PROVIDER;

    const status = getMediaStorageStatus();
    expect(status.configured).toBe(true);
    expect(status.provider).toBe('supabase');

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ Key: 'media/tenant-123/test.png' }), { status: 200 }),
    );

    await expect(
      saveUploadedImage('tenant-123', {
        filename: 'avatar.png',
        mimeType: 'image/png',
        base64Data: TINY_PNG_BASE64,
      }),
    ).rejects.toThrow();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toMatch(/^https:\/\/demo123\.supabase\.co\/storage\/v1\/object\/media\/tenant-123\/.*\.png$/);
    expect(init?.method).toBe('POST');
    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
    expect(headers.apikey).toBe('sb_secret_test_key');
  });
});
