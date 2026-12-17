import { useRef, useState, type ChangeEvent } from 'react';
import { Upload } from 'lucide-react';
import { ApiError, api } from '../lib/api';
import { Button } from './ui';
import { useToast } from './Toast';

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

async function optimizeImage(file: File): Promise<{ filename: string; mimeType: string; base64Data: string }> {
  const rawUrl = await readAsDataUrl(file);
  const safeMime = file.type || 'image/jpeg';
  // Small files (< 300 KB) upload fast as-is without re-encoding.
  if (file.size <= 300 * 1024) {
    return { filename: file.name || 'upload.jpg', mimeType: safeMime, base64Data: rawUrl };
  }

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Decode failed'));
      el.src = rawUrl;
    });

    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { filename: file.name, mimeType: file.type, base64Data: rawUrl };
    ctx.drawImage(img, 0, 0, w, h);

    const outMime = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
    const compressed = canvas.toDataURL(outMime, 0.85);
    if (compressed.startsWith(`data:${outMime};base64,`) && compressed.length < rawUrl.length) {
      const ext = outMime === 'image/webp' ? 'webp' : 'jpg';
      const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
      return { filename: `${baseName}.${ext}`, mimeType: outMime, base64Data: compressed };
    }
  } catch {
    // Fall back to original file if canvas optimization fails.
  }
  return { filename: file.name, mimeType: file.type, base64Data: rawUrl };
}

export function ImageUploader({
  onUploaded,
  label = 'Upload image',
}: {
  onUploaded: (url: string) => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.push('Image must be 5 MB or smaller.', 'error');
      return;
    }
    setBusy(true);
    try {
      const payload = await optimizeImage(file);
      const res = await api.post<{ asset: { public_url: string } }>('/api/media/upload', payload);
      onUploaded(res.asset.public_url);
      toast.push('Image uploaded.', 'success');
    } catch (err) {
      if (err instanceof ApiError) {
        const detailMsg = Array.isArray(err.details) && err.details.length > 0
          ? err.details.map((d) => `${d.path}: ${d.message}`).join(', ')
          : err.message;
        toast.push(detailMsg, 'error');
      } else {
        toast.push('Upload failed.', 'error');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={onFile}
      />
      <Button
        type="button"
        size="sm"
        variant="secondary"
        loading={busy}
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="h-3.5 w-3.5" />
        {label}
      </Button>
    </>
  );
}
