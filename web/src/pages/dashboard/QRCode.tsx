import { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthProvider';
import { useToast } from '../../components/Toast';
import { copyText } from '../../lib/format';
import { qrSvgString } from '../../lib/qr';

export default function QRCodePage() {
  const { profile } = useAuth();
  const toast = useToast();
  const [fg, setFg] = useState('#17130f');
  const [bg, setBg] = useState('#fffdfa');

  const publicUrl = profile ? `${window.location.origin}/u/${profile.username}` : '';
  const displayUrl = profile ? `blackfram.com/u/${profile.username}` : 'blackfram.com/u/creator';
  const svg = useMemo(() => (publicUrl ? qrSvgString(publicUrl, fg, bg, 280) : ''), [publicUrl, fg, bg]);

  function downloadSvg() {
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile?.username ?? 'creator'}-qr.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadPng() {
    const img = new Image();
    const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 2000;
      canvas.height = 2000;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, 2000, 2000);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `${profile?.username ?? 'creator'}-qr.png`;
        a.click();
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  return (
    <div className="max-w-4xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-start">
      {/* Left: QR Card */}
      <div className="md:col-span-6 bg-elevated border border-border rounded-lg p-gutter-xl flex flex-col items-center gap-gutter-md">
        <div
          className="rounded-lg border border-border p-3 overflow-hidden"
          style={{ backgroundColor: bg }}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
        <span className="font-mono text-mono-md text-ink">{displayUrl}</span>
        <button
          type="button"
          onClick={() => void copyText(publicUrl).then(() => toast.push('Link copied.', 'success'))}
          className="inline-flex items-center gap-1.5 font-label text-label-sm text-accent hover:text-accent-hover"
        >
          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
            content_copy
          </span>
          <span>Copy public URL</span>
        </button>
      </div>

      {/* Right: Customize & Export */}
      <div className="md:col-span-6 bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
        <h1 className="font-headline text-headline-md text-ink">Customize &amp; Export QR</h1>
        <p className="font-body text-body-sm text-ink-muted">
          Use on event badges, gallery postcards, or product packaging.
        </p>

        <div className="grid grid-cols-2 gap-gutter-sm">
          <label className="p-gutter-sm rounded bg-bg border border-border flex items-center gap-2 cursor-pointer">
            <input
              type="color"
              value={fg}
              onChange={(e) => setFg(e.target.value)}
              aria-label="Foreground color"
              className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer p-0"
            />
            <span className="font-mono text-mono-sm text-ink uppercase">Ink {fg}</span>
          </label>
          <label className="p-gutter-sm rounded bg-bg border border-border flex items-center gap-2 cursor-pointer">
            <input
              type="color"
              value={bg}
              onChange={(e) => setBg(e.target.value)}
              aria-label="Background color"
              className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer p-0"
            />
            <span className="font-mono text-mono-sm text-ink uppercase">Bg {bg}</span>
          </label>
        </div>

        <div className="flex flex-col gap-gutter-sm pt-gutter-sm">
          <button
            type="button"
            onClick={downloadSvg}
            className="w-full min-h-11 rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change"
          >
            Download SVG
          </button>
          <button
            type="button"
            onClick={downloadPng}
            className="w-full min-h-11 rounded bg-bg border border-border font-label text-label-md text-ink hover:bg-surface transition-colors duration-state-change"
          >
            Download PNG (2000×2000)
          </button>
        </div>
      </div>
    </div>
  );
}
