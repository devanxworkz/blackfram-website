import { Link } from 'react-router-dom';

export function UpgradeGate({
  title,
  description,
  ctaLabel = 'Upgrade to Pro',
  to = '/dashboard/subscription',
}: {
  title: string;
  description: string;
  ctaLabel?: string;
  to?: string;
}) {
  return (
    <article className="bg-accent-soft border border-accent-line rounded-lg p-gutter-lg">
      <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span
            aria-hidden="true"
            className="w-10 h-10 shrink-0 rounded-lg border border-accent-line bg-elevated text-accent flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]">lock</span>
          </span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-headline text-headline-md text-ink">{title}</h3>
              <span className="px-2 py-0.5 rounded-full bg-elevated border border-accent-line font-label text-label-sm text-on-accent-soft">
                Pro
              </span>
            </div>
            <p className="mt-1 font-body text-body-sm text-ink-muted">{description}</p>
          </div>
        </div>
        <Link
          to={to}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded bg-accent px-gutter-lg font-label text-label-md text-on-accent transition-colors duration-state-change hover:bg-accent-hover"
        >
          <span>{ctaLabel}</span>
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            arrow_forward
          </span>
        </Link>
      </div>
    </article>
  );
}
