import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Skeleton } from '../../components/ui';
import { ErrorState } from '../../components/States';
import { useAuth } from '../../context/AuthProvider';
import { useToast } from '../../components/Toast';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { formatNumber } from '../../lib/format';
import { PRICING_PLANS } from '../../lib/pricing';
import type { OwnerStats } from '../../lib/types';

function greetingForHour(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function buildLinePath(values: number[], width: number, topY: number, bottomY: number): { path: string; lastX: number; lastY: number } {
  const count = values.length;
  const maxVal = Math.max(1, ...values);
  const usableH = bottomY - topY;
  const startX = 10;
  const endX = width - 10;

  if (count === 0) {
    return { path: `M ${startX} ${bottomY} L ${endX} ${bottomY}`, lastX: endX, lastY: bottomY };
  }
  if (count === 1) {
    const y = bottomY - Math.round((values[0]! / maxVal) * usableH);
    return { path: `M ${startX} ${bottomY} L ${endX} ${y}`, lastX: endX, lastY: y };
  }

  const stepX = (endX - startX) / (count - 1);
  const pts = values.map((v, i) => {
    const x = Math.round(startX + i * stepX);
    const y = Math.round(bottomY - (v / maxVal) * usableH);
    return { x, y };
  });

  const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const last = pts[pts.length - 1]!;
  return { path, lastX: last.x, lastY: last.y };
}

export default function Overview() {
  const { profile, refresh } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => api.get<{ stats: OwnerStats }>('/api/stats'));
  const enquiriesAsync = useAsync(() =>
    api.get<{ enquiries: { id: string; status: string }[] }>('/api/audience/enquiries'),
  );
  const billingAsync = useAsync(() =>
    api.get<{ entitlements: { planKey: 'free' | 'pro' } }>('/api/billing/status'),
  );
  const [copied, setCopied] = useState(false);
  const [range, setRange] = useState<'14d' | '7d'>('14d');

  const publicUrl = profile ? `${window.location.origin}/u/${profile.username}` : '';
  const displayHost = profile ? `blackfram.com/u/${profile.username}` : 'blackfram.com/u/creator';

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      toast.push('Link copied to clipboard.', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.push('Could not copy. Select the link manually.', 'error');
    }
  }

  async function togglePublish() {
    if (!profile) return;
    try {
      await api.post('/api/profile/publish', { isPublished: !profile.isPublished });
      await refresh();
      toast.push(profile.isPublished ? 'Your page is now hidden.' : 'Your page is live.', 'success');
    } catch {
      toast.push('Could not update publish status.', 'error');
    }
  }

  if (loading && !data) {
    return (
      <div className="flex flex-col gap-gutter-lg">
        <Skeleton className="h-44 w-full rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <Skeleton className="h-28 rounded-lg" />
          <Skeleton className="h-28 rounded-lg" />
          <Skeleton className="h-28 rounded-lg" />
          <Skeleton className="h-28 rounded-lg" />
        </div>
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load dashboard overview"
        message={error}
        onRetry={reload}
      />
    );
  }

  const stats = data?.stats;
  const live = Boolean(profile?.isPublished);
  const enquiriesCount = enquiriesAsync.data?.enquiries.length ?? 0;
  const planKey = billingAsync.data?.entitlements.planKey ?? 'free';
  const proPlan = PRICING_PLANS.find((p) => p.key === 'pro')!;

  const checklist = [
    { label: 'Add your bio & headline', done: Boolean(profile?.bio?.trim()), to: '/dashboard/editor' },
    { label: 'Add your first link', done: (stats?.links ?? 0) > 0, to: '/dashboard/links' },
    { label: 'Add a product or showcase', done: (stats?.products ?? 0) > 0, to: '/dashboard/products' },
    { label: 'Customize your template', done: Boolean(profile?.appearance), to: '/dashboard/appearance' },
    { label: 'Publish your page', done: live, to: '/dashboard/my-page' },
  ];
  const completedSteps = checklist.filter((c) => c.done).length;
  const circumference = 125.66;
  const ringOffset = circumference * (1 - completedSteps / checklist.length);

  const rawSeries = stats?.series ?? [];
  const slicedSeries = range === '7d' ? rawSeries.slice(-7) : rawSeries.slice(-14);
  const viewsValues = slicedSeries.map((d) => d.count);
  const isBrandNew =
    !live &&
    (stats?.links ?? 0) === 0 &&
    (stats?.products ?? 0) === 0 &&
    (stats?.views ?? 0) === 0;

  const viewsChart = buildLinePath(viewsValues, 640, 30, 176);
  const firstDay = slicedSeries[0]?.day.slice(5) ?? '—';
  const midDay = slicedSeries[Math.floor(slicedSeries.length / 2)]?.day.slice(5) ?? '—';
  const lastDay = slicedSeries[slicedSeries.length - 1]?.day.slice(5) ?? '—';

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Hero Dark Ink Card */}
      <section className="bg-contrast-panel dark:bg-surface text-on-contrast-panel rounded-lg p-gutter-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-lg border border-transparent dark:border-border">
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-contrast-panel-muted uppercase">
              Creator Storefront
            </span>
            <button
              type="button"
              onClick={togglePublish}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                live
                  ? 'bg-success text-on-success'
                  : 'bg-[#14110d] border border-[#332d25] text-on-contrast-panel'
              }`}
            >
              {live ? 'Published' : 'Draft'}
            </button>
          </div>

          <h1 className="font-headline text-headline-lg text-on-contrast-panel text-balance">
            {greetingForHour()}, {profile?.displayName?.split(' ')[0] ?? 'Creator'}.
          </h1>

          <p className="font-body text-body-md text-contrast-panel-muted max-w-prose">
            Your page has{' '}
            <span className="font-mono text-on-contrast-panel tabular-nums">
              {formatNumber(stats?.views ?? 0)}
            </span>{' '}
            total views and{' '}
            <span className="font-mono text-[#f6b698] tabular-nums">
              {formatNumber(stats?.clicks ?? 0)}
            </span>{' '}
            link clicks.
          </p>

          <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
            <div className="inline-flex items-center gap-gutter-sm px-gutter-md min-h-10 rounded bg-[#14110d] border border-[#332d25]">
              <span className="font-mono text-mono-md text-on-contrast-panel">{displayHost}</span>
              <button
                type="button"
                onClick={copyUrl}
                className="inline-flex items-center gap-1 text-[#f6b698] hover:text-on-contrast-panel font-label text-label-sm transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  content_copy
                </span>
                <span>{copied ? 'Copied!' : 'Copy link'}</span>
              </button>
            </div>
            <Link
              to="/dashboard/qr"
              className="inline-flex items-center gap-1.5 px-gutter-md min-h-10 rounded bg-[#14110d] dark:bg-elevated border border-[#332d25] text-on-contrast-panel hover:bg-[#27241e] font-label text-label-sm transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                qr_code_2
              </span>
              <span>QR</span>
            </Link>
            <Link
              to="/dashboard/editor"
              className="inline-flex items-center gap-1.5 px-gutter-md min-h-10 rounded bg-[#14110d] dark:bg-elevated border border-[#332d25] text-on-contrast-panel hover:bg-[#27241e] font-label text-label-sm transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px] text-[#f6b698]" aria-hidden="true">
                auto_awesome
              </span>
              <span>AI Page Editor</span>
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-gutter-sm min-h-11 px-gutter-lg rounded bg-accent text-on-accent font-label hover:bg-accent-hover transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              ios_share
            </span>
            <span className="font-label text-label-lg">View live page</span>
          </a>
        </div>
      </section>

      {/* Next Best Action Card */}
      {(stats?.products ?? 0) === 0 && (
        <section
          aria-label="Next best action"
          className="bg-elevated border border-border-strong rounded-lg p-gutter-md sm:px-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
        >
          <div className="flex items-start sm:items-center gap-gutter-md">
            <div className="w-10 h-10 rounded-lg bg-accent-soft text-on-accent-soft flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                lightbulb
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-mono-sm text-accent uppercase">Next best action</span>
              <p className="font-title text-title-md text-ink">
                Add a product to earn from your visitors
              </p>
              <p className="font-body text-body-sm text-ink-muted">
                Showcase ebooks, presets, coaching calls, or affiliate picks via UPI &amp; cards.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/products"
            className="min-h-10 px-gutter-md rounded bg-surface border border-border hover:bg-surface-hover font-label text-label-md text-ink inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors duration-state-change"
          >
            <span>Add a product</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </section>
      )}

      {/* 4 KPI Cards */}
      <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-elevated text-on-elevated border border-border rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-sm text-ink-muted uppercase">Page views</span>
            <span className="material-symbols-outlined text-[18px] text-ink-muted" aria-hidden="true">
              visibility
            </span>
          </div>
          <div className="flex items-end justify-between gap-gutter-sm pt-1">
            <span className="font-mono text-mono-lg text-ink tabular-nums">
              {formatNumber(stats?.views ?? 0)}
            </span>
            <span className="font-mono text-mono-sm text-ink-muted">total</span>
          </div>
        </article>

        <article className="bg-elevated text-on-elevated border border-border rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-sm text-ink-muted uppercase">Link clicks</span>
            <span className="material-symbols-outlined text-[18px] text-ink-muted" aria-hidden="true">
              ads_click
            </span>
          </div>
          <div className="flex items-end justify-between gap-gutter-sm pt-1">
            <span className="font-mono text-mono-lg text-ink tabular-nums">
              {formatNumber(stats?.clicks ?? 0)}
            </span>
            <span className="font-mono text-mono-sm text-ink-muted">total</span>
          </div>
        </article>

        <article className="bg-elevated text-on-elevated border border-border rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-sm text-ink-muted uppercase">Active links</span>
            <span className="material-symbols-outlined text-[18px] text-ink-muted" aria-hidden="true">
              link
            </span>
          </div>
          <div className="flex items-end justify-between gap-gutter-sm pt-1">
            <span className="font-mono text-mono-lg text-ink tabular-nums">
              {formatNumber(stats?.links ?? 0)}
            </span>
            <span className="font-mono text-mono-sm text-ink-muted">live</span>
          </div>
        </article>

        <article className="bg-elevated text-on-elevated border border-border rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-sm text-ink-muted uppercase">Enquiries</span>
            <span className="material-symbols-outlined text-[18px] text-ink-muted" aria-hidden="true">
              mail
            </span>
          </div>
          <div className="flex items-end justify-between gap-gutter-sm pt-1">
            <span className="font-mono text-mono-lg text-ink tabular-nums">
              {formatNumber(enquiriesCount)}
            </span>
            <span className="font-mono text-mono-sm text-ink-muted">inbox</span>
          </div>
        </article>
      </section>

      {/* Main Grid: 14-day SVG Chart + Setup Checklist & Free Plan Teaser */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <article className="lg:col-span-8 bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-headline text-headline-md text-ink">Views &amp; clicks</h2>
              <p className="font-body text-body-sm text-ink-muted">
                {range === '14d' ? '14-day' : '7-day'} storefront traffic
              </p>
            </div>
            <div className="flex items-center gap-gutter-xs p-1 bg-surface border border-border rounded">
              <button
                type="button"
                onClick={() => setRange('14d')}
                className={
                  range === '14d'
                    ? 'px-gutter-sm py-1 rounded-sm bg-elevated text-ink border border-border font-label text-label-sm'
                    : 'px-gutter-sm py-1 rounded-sm text-ink-muted hover:text-ink font-label text-label-sm'
                }
              >
                14d
              </button>
              <button
                type="button"
                onClick={() => setRange('7d')}
                className={
                  range === '7d'
                    ? 'px-gutter-sm py-1 rounded-sm bg-elevated text-ink border border-border font-label text-label-sm'
                    : 'px-gutter-sm py-1 rounded-sm text-ink-muted hover:text-ink font-label text-label-sm'
                }
              >
                7d
              </button>
              <Link
                to="/dashboard/analytics"
                className="px-gutter-sm py-1 rounded-sm text-ink-muted hover:text-ink font-label text-label-sm"
              >
                90d (Pro)
              </Link>
            </div>
          </div>

          {isBrandNew || rawSeries.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-surface/50 p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[28px] text-ink-muted" aria-hidden="true">
                bar_chart
              </span>
              <p className="font-title text-title-md text-ink">No traffic recorded yet</p>
              <p className="font-body text-body-sm text-ink-muted max-w-md">
                Publish your creator page and share your link to start seeing daily page views and link clicks.
              </p>
              <Link
                to="/dashboard/editor"
                className="mt-1 inline-flex items-center gap-1.5 px-gutter-md min-h-10 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  auto_awesome
                </span>
                <span>Open Page Editor</span>
              </Link>
            </div>
          ) : (
            <>
              <div className="w-full pt-gutter-sm">
                <svg
                  viewBox="0 0 640 200"
                  className="w-full h-auto overflow-visible"
                  role="img"
                  aria-label="Storefront views chart"
                >
                  <line x1="0" y1="30" x2="640" y2="30" stroke="var(--color-border)" strokeDasharray="3 3" />
                  <line x1="0" y1="85" x2="640" y2="85" stroke="var(--color-border)" strokeDasharray="3 3" />
                  <line x1="0" y1="140" x2="640" y2="140" stroke="var(--color-border)" strokeDasharray="3 3" />
                  <line x1="0" y1="180" x2="640" y2="180" stroke="var(--color-border)" />
                  <path
                    d={viewsChart.path}
                    fill="none"
                    stroke="var(--color-accent)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx={viewsChart.lastX} cy={viewsChart.lastY} r="4" fill="var(--color-accent)" />
                </svg>
                <div className="flex items-center justify-between pt-gutter-sm font-mono text-mono-sm text-ink-muted">
                  <span>{firstDay}</span>
                  <span>{midDay}</span>
                  <span>{lastDay}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-gutter-lg pt-gutter-xs border-t border-border">
                <div className="flex items-center gap-gutter-xs">
                  <span className="w-3 h-0.5 bg-accent inline-block" aria-hidden="true" />
                  <span className="font-label text-label-sm text-ink-muted">Page views</span>
                </div>
                <Link
                  to="/dashboard/analytics"
                  className="font-label text-label-sm text-accent hover:text-accent-hover inline-flex items-center gap-1"
                >
                  <span>Full analytics</span>
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </>
          )}
        </article>

        {/* Right Column: Setup Checklist + Locked Feature Teaser */}
        <div className="lg:col-span-4 flex flex-col gap-gutter-md">
          <article className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-0.5">
                <h2 className="font-title text-title-md text-ink">Setup checklist</h2>
                <span className="font-body text-body-sm text-ink-muted">
                  {completedSteps} of {checklist.length} steps complete
                </span>
              </div>
              <div
                className="relative w-12 h-12 shrink-0 flex items-center justify-center"
                role="img"
                aria-label={`${completedSteps} of ${checklist.length} setup steps completed`}
              >
                <svg viewBox="0 0 48 48" className="w-12 h-12 -rotate-90">
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="none"
                    stroke="var(--color-border)"
                    strokeWidth="4"
                  />
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="none"
                    stroke="var(--color-accent)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <span className="absolute font-mono text-mono-sm text-ink tabular-nums">
                  {completedSteps}/{checklist.length}
                </span>
              </div>
            </div>

            <ul className="flex flex-col gap-2.5">
              {checklist.map((item) => (
                <li
                  key={item.label}
                  className={`flex items-center gap-gutter-sm ${item.done ? 'text-ink-muted' : 'text-ink'}`}
                >
                  <span
                    className={`material-symbols-outlined text-[18px] shrink-0 ${
                      item.done ? 'text-success' : 'text-accent'
                    }`}
                    aria-hidden="true"
                  >
                    {item.done ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                  {item.done ? (
                    <span className="font-body text-body-sm line-through">{item.label}</span>
                  ) : (
                    <Link
                      to={item.to}
                      className="font-label text-label-sm text-ink hover:text-accent underline underline-offset-2"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </article>

          {planKey === 'free' ? (
            <article className="bg-accent-soft/60 border border-accent/30 rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-on-accent-soft uppercase">Free Plan</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-elevated border border-accent/30 font-label text-label-sm text-on-accent-soft">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    lock
                  </span>
                  <span>Pro features</span>
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <div className="p-2.5 rounded bg-elevated/90 border border-border flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="material-symbols-outlined text-[16px] text-ink-muted shrink-0" aria-hidden="true">
                      language
                    </span>
                    <span className="font-label text-label-sm text-ink truncate">
                      Hide Blackfram badge
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-[15px] text-accent shrink-0" aria-hidden="true">
                    lock
                  </span>
                </div>
                <div className="p-2.5 rounded bg-elevated/90 border border-border flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="material-symbols-outlined text-[16px] text-ink-muted shrink-0" aria-hidden="true">
                      query_stats
                    </span>
                    <span className="font-label text-label-sm text-ink truncate">
                      90-day analytics &amp; CSV
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-[15px] text-accent shrink-0" aria-hidden="true">
                    lock
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-0.5">
                <p className="font-body text-body-sm text-on-accent-soft">
                  Unlock unlimited links, 90-day insights, and 0% product fees for {proPlan.price.IN.monthly}/mo ({proPlan.price.GL.monthly}/mo global).
                </p>
                <Link
                  to="/dashboard/subscription"
                  className="w-full min-h-10 inline-flex items-center justify-center gap-1.5 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover transition-colors duration-state-change"
                >
                  <span>Upgrade to Pro</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </article>
          ) : (
            <article className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-ink-muted uppercase">Current Plan</span>
                <span className="px-2 py-0.5 rounded-full bg-success-soft text-on-success-soft font-label text-label-sm">
                  Pro
                </span>
              </div>
              <p className="font-body text-body-sm text-ink-muted">
                All Pro features are active on your workspace.
              </p>
            </article>
          )}
        </div>
      </section>
    </div>
  );
}
