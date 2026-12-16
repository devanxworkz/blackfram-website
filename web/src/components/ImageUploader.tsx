import { useRef, useState, type ChangeEvent } from 'react';
import { Upload } from 'lucide-react';
import { ApiError, api } from '../lib/api';
import { Button } from './ui';
import { useToast } from './Toast';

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
    if (file.size > 2 * 1024 * 1024) {
      toast.push('Image must be 2 MB or smaller.', 'error');
      return;
    }
    setBusy(true);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => reject(new Error('Could not read file'));
        reader.readAsDataURL(file);
      });
      const res = await api.post<{ asset: { public_url: string } }>('/api/media/upload', {
        filename: file.name,
        mimeType: file.type,
        base64Data,
      });
      onUploaded(res.asset.public_url);
      toast.push('Image uploaded.', 'success');
    } catch (err) {
      toast.push(err instanceof ApiError ? err.message : 'Upload failed.', 'error');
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
