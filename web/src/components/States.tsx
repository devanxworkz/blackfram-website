import { Link } from 'react-router-dom';

export function ErrorState({
  title = 'Could not load data',
  message,
  onRetry,
  onDiscard,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  onDiscard?: () => void;
}) {
  return (
    <article
      role="alert"
      className="bg-elevated border border-danger/40 rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-danger-soft text-on-danger-soft flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            cloud_off
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="font-title text-title-md text-ink">{title}</h3>
          <p className="font-body text-body-sm text-ink-muted">{message}</p>
        </div>
      </div>
      {(onRetry || onDiscard) && (
        <div className="flex items-center gap-gutter-sm pt-1">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="min-h-10 px-gutter-md rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover inline-flex items-center gap-1.5 transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                refresh
              </span>
              <span>Try again</span>
            </button>
          )}
          {onDiscard && (
            <button
              type="button"
              onClick={onDiscard}
              className="min-h-10 px-gutter-md rounded border border-border bg-surface text-ink font-label text-label-md hover:bg-surface-hover transition-colors duration-state-change"
            >
              Discard
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export function SuccessState({
  title,
  message,
  actionLabel,
  onAction,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <article className="bg-elevated border border-success/40 rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-success text-on-success flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            check
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="font-title text-title-md text-ink">{title}</h3>
          <p className="font-body text-body-sm text-ink-muted">{message}</p>
        </div>
      </div>
      {actionLabel && onAction && (
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onAction}
            className="min-h-10 px-gutter-md rounded border border-border bg-surface text-ink font-label text-label-md hover:bg-surface-hover transition-colors duration-state-change"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </article>
  );
}

export function PublishSuccessCard({
  publicUrl,
  onCopy,
}: {
  publicUrl: string;
  onCopy?: () => void;
}) {
  return (
    <article className="bg-contrast-panel text-on-contrast-panel rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-success text-on-success flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            check
          </span>
        </div>
        <div className="flex flex-col">
          <span className="font-mono text-mono-sm text-[#f6b698] uppercase">Published</span>
          <h3 className="font-headline text-headline-md text-on-contrast-panel">Your page is live</h3>
        </div>
      </div>

      <p className="font-body text-body-sm text-contrast-panel-muted">
        <span className="font-mono text-on-contrast-panel">{publicUrl}</span> is updated and ready to share across your profiles.
      </p>

      <div className="p-3 rounded bg-[#14110d] border border-[#332d25] flex items-center justify-between gap-2">
        <span className="font-mono text-mono-sm text-on-contrast-panel truncate">{publicUrl}</span>
        {onCopy && (
          <button
            type="button"
            onClick={onCopy}
            className="px-2.5 py-1 rounded bg-accent text-on-accent font-label text-label-sm hover:bg-accent-hover shrink-0 transition-colors duration-state-change"
          >
            Copy link
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-gutter-sm">
        <Link
          to="/dashboard/qr"
          className="min-h-10 px-3 rounded border border-[#332d25] text-on-contrast-panel hover:bg-[#14110d] font-label text-label-sm inline-flex items-center justify-center gap-1.5 transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            qr_code_2
          </span>
          <span>Download QR</span>
        </Link>
        <Link
          to="/dashboard/my-page"
          className="min-h-10 px-3 rounded border border-[#332d25] text-on-contrast-panel hover:bg-[#14110d] font-label text-label-sm inline-flex items-center justify-center gap-1.5 transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[16px] text-[#f6b698]" aria-hidden="true">
            ios_share
          </span>
          <span>Share</span>
        </Link>
      </div>
    </article>
  );
}
