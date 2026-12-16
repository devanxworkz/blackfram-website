import { useState } from 'react';
import { UpgradeGate } from '../../components/UpgradeGate';
import { useAuth } from '../../context/AuthProvider';
import { useToast } from '../../components/Toast';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { copyText, formatNumber } from '../../lib/format';

interface DetailedAnalytics {
  days: number;
  summary: {
    views: number;
    uniqueVisitors: number;
    linkClicks: number;
    productClicks: number;
    whatsappClicks: number;
    enquiries: number;
    ctr: number;
  };
  topLinks: { id: string; title: string; url: string; click_count: number }[];
  devices: { name: string; count: number }[];
  browsers: { name: string; count: number }[];
  countries: { name: string; count: number }[];
  referrers: { name: string; count: number }[];
  daily: { day: string; views: number; clicks: number }[];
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
  const pts = values.map((v, i) => ({
    x: Math.round(startX + i * stepX),
    y: Math.round(bottomY - (v / maxVal) * usableH),
  }));
  const last = pts[pts.length - 1]!;
  return {
    path: pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' '),
    lastX: last.x,
    lastY: last.y,
  };
}

export default function Analytics() {
  const { profile } = useAuth();
  const toast = useToast();
  const [days, setDays] = useState(7);
  const { data, loading, error, reload } = useAsync(
    () => api.get<{ analytics: DetailedAnalytics; maxDays?: number }>(`/api/stats/detailed?days=${days}`),
    [days],
  );

  const a = data?.analytics;
  const maxDays = data?.maxDays ?? 7;
  const publicUrl = profile ? `${window.location.origin}/u/${profile.username}` : '';

  if (loading && !a) {
    return (
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between">
          <div className="h-8 w-44 rounded bg-surface animate-pulse" />
          <div className="h-10 w-52 rounded bg-surface animate-pulse" />
        </div>
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-md">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-elevated border border-border rounded-lg h-24 animate-pulse" />
          ))}
        </section>
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
          <div className="bg-elevated border border-border rounded-lg h-44 animate-pulse" />
          <div className="bg-elevated border border-border rounded-lg h-44 animate-pulse" />
          <div className="bg-elevated border border-border rounded-lg h-44 animate-pulse" />
        </section>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl w-full mx-auto py-gutter-xl">
        <div
          role="alert"
          className="bg-elevated border border-danger/40 rounded-lg p-gutter-xl w-full flex flex-col items-center text-center gap-gutter-md"
        >
          <div className="w-12 h-12 rounded-full bg-danger-soft text-on-danger-soft flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              error_outline
            </span>
          </div>
          <h1 className="font-headline text-headline-md text-ink">Could not load analytics</h1>
          <p className="font-body text-body-md text-ink-muted max-w-sm">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void reload()}
            className="inline-flex items-center gap-1.5 px-gutter-lg min-h-11 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              refresh
            </span>
            <span>Try again</span>
          </button>
        </div>
      </div>
    );
  }

  const hasTraffic = Boolean(a && (a.summary.views > 0 || a.summary.linkClicks > 0 || a.summary.productClicks > 0));
  const daily = a?.daily ?? [];
  const viewsChart = buildLinePath(daily.map((d) => d.views), 640, 24, 156);
  const clicksChart = buildLinePath(daily.map((d) => d.clicks), 640, 24, 156);
  const totalCountries = Math.max(1, (a?.countries ?? []).reduce((sum, c) => sum + c.count, 0));
  const totalDevices = Math.max(1, (a?.devices ?? []).reduce((sum, d) => sum + d.count, 0));

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header & Range Selector */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-ink">Analytics</h1>
          <p className="font-body text-body-sm text-ink-muted">
            Privacy-conscious visitor, click, device, and enquiry metrics for your creator page.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-surface border border-border rounded">
          {[
            { val: 7, label: '7d' },
            { val: 30, label: maxDays < 30 ? '30d · Pro' : '30d' },
            { val: 90, label: maxDays < 90 ? '90d · Pro' : '90d' },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              disabled={maxDays < opt.val}
              onClick={() => setDays(opt.val)}
              className={`min-h-9 px-3 rounded-sm font-label text-label-sm transition-colors disabled:opacity-50 ${
                days === opt.val
                  ? 'bg-elevated text-ink border border-border'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Keep Pro Upgrade Banner as requested */}
      {maxDays < 30 && (
        <UpgradeGate
          title="Unlock 90-day analytics & CSV exports"
          description="Free accounts include 7-day analytics. Upgrade to Pro for 90-day history."
        />
      )}

      {!hasTraffic ? (
        <div className="max-w-2xl w-full mx-auto py-gutter-lg flex flex-col items-center justify-center text-center">
          <div className="bg-elevated border border-border rounded-lg p-gutter-xl w-full flex flex-col items-center gap-gutter-md">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" className="text-ink-muted" aria-hidden="true">
              <path d="M12 48h40" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <rect x="18" y="34" width="8" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
              <rect x="30" y="26" width="8" height="22" rx="2" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
              <rect x="42" y="18" width="8" height="30" rx="2" stroke="var(--color-accent)" strokeWidth="1.5" />
            </svg>
            <h2 className="font-headline text-headline-md text-ink">No traffic recorded yet</h2>
            <p className="font-body text-body-md text-ink-muted max-w-sm">
              Share your /u/{profile?.username ?? 'creator'} link in your Instagram or YouTube bio to see views, clicks, and top countries here.
            </p>
            <button
              type="button"
              onClick={() => void copyText(publicUrl).then(() => toast.push('Page link copied.', 'success'))}
              className="inline-flex items-center gap-1.5 px-gutter-lg min-h-11 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover"
            >
              Copy page link
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* 6 KPI Cards */}
          <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-md">
            <article className="bg-elevated border border-border rounded-lg p-gutter-md">
              <span className="font-mono text-mono-sm text-ink-muted uppercase block">Views</span>
              <span className="font-mono text-mono-lg text-ink tabular-nums">
                {formatNumber(a!.summary.views)}
              </span>
            </article>
            <article className="bg-elevated border border-border rounded-lg p-gutter-md">
              <span className="font-mono text-mono-sm text-ink-muted uppercase block">Visitors</span>
              <span className="font-mono text-mono-lg text-ink tabular-nums">
                {formatNumber(a!.summary.uniqueVisitors)}
              </span>
            </article>
            <article className="bg-elevated border border-border rounded-lg p-gutter-md">
              <span className="font-mono text-mono-sm text-ink-muted uppercase block">Link Clicks</span>
              <span className="font-mono text-mono-lg text-ink tabular-nums">
                {formatNumber(a!.summary.linkClicks)}
              </span>
            </article>
            <article className="bg-elevated border border-border rounded-lg p-gutter-md">
              <span className="font-mono text-mono-sm text-ink-muted uppercase block">Product Clicks</span>
              <span className="font-mono text-mono-lg text-ink tabular-nums">
                {formatNumber(a!.summary.productClicks)}
              </span>
            </article>
            <article className="bg-elevated border border-border rounded-lg p-gutter-md">
              <span className="font-mono text-mono-sm text-ink-muted uppercase block">WhatsApp</span>
              <span className="font-mono text-mono-lg text-ink tabular-nums">
                {formatNumber(a!.summary.whatsappClicks)}
              </span>
            </article>
            <article className="bg-elevated border border-border rounded-lg p-gutter-md">
              <span className="font-mono text-mono-sm text-ink-muted uppercase block">Avg. CTR</span>
              <span className="font-mono text-mono-lg text-accent tabular-nums">
                {a!.summary.ctr}%
              </span>
            </article>
          </section>

          {/* Daily Views & Clicks SVG Line Chart */}
          {daily.length > 0 && (
            <section className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-ink">Daily views &amp; clicks</h2>
                <div className="flex items-center gap-gutter-md">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-ink-muted">
                    <span className="w-3 h-0.5 bg-ink inline-block" aria-hidden="true" />
                    Views
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-ink-muted">
                    <span className="w-3 h-0.5 bg-accent inline-block" aria-hidden="true" />
                    Clicks
                  </span>
                </div>
              </div>
              <svg viewBox="0 0 640 175" className="w-full h-auto overflow-visible" role="img" aria-label="Daily views and clicks chart">
                <line x1="0" y1="24" x2="640" y2="24" stroke="var(--color-border)" strokeDasharray="3 3" />
                <line x1="0" y1="90" x2="640" y2="90" stroke="var(--color-border)" strokeDasharray="3 3" />
                <line x1="0" y1="156" x2="640" y2="156" stroke="var(--color-border)" />
                <path d={viewsChart.path} fill="none" stroke="var(--color-ink)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path d={clicksChart.path} fill="none" stroke="var(--color-accent)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={viewsChart.lastX} cy={viewsChart.lastY} r="4" fill="var(--color-ink)" />
                <circle cx={clicksChart.lastX} cy={clicksChart.lastY} r="4" fill="var(--color-accent)" />
              </svg>
              <div className="flex items-center justify-between font-mono text-mono-sm text-ink-muted">
                <span>{daily[0]?.day.slice(5)}</span>
                <span>{daily[Math.floor(daily.length / 2)]?.day.slice(5)}</span>
                <span>{daily[daily.length - 1]?.day.slice(5)}</span>
              </div>
            </section>
          )}

          {/* 3-Column Breakdown */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
            <article className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-md text-ink">Top links</h2>
              {a!.topLinks.length === 0 ? (
                <p className="font-body text-body-sm text-ink-muted">No link clicks yet.</p>
              ) : (
                <div className="flex flex-col gap-gutter-sm font-body text-body-sm">
                  {a!.topLinks.slice(0, 5).map((l) => (
                    <div key={l.id} className="flex justify-between gap-2">
                      <span className="truncate text-ink">{l.title}</span>
                      <span className="font-mono text-ink tabular-nums shrink-0">
                        {formatNumber(l.click_count)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </article>

            <article className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-md text-ink">Top countries</h2>
              {a!.countries.length === 0 ? (
                <p className="font-body text-body-sm text-ink-muted">No country data yet.</p>
              ) : (
                <div className="flex flex-col gap-gutter-sm font-body text-body-sm">
                  {a!.countries.slice(0, 5).map((c) => (
                    <div key={c.name} className="flex justify-between gap-2">
                      <span className="truncate text-ink">{c.name || 'Unknown'}</span>
                      <span className="font-mono text-ink tabular-nums shrink-0">
                        {Math.round((c.count / totalCountries) * 100)}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </article>

            <article className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-md text-ink">Devices &amp; referrers</h2>
              {a!.devices.length === 0 && a!.referrers.length === 0 ? (
                <p className="font-body text-body-sm text-ink-muted">No device data yet.</p>
              ) : (
                <div className="flex flex-col gap-gutter-sm font-body text-body-sm">
                  {a!.devices.slice(0, 4).map((d) => (
                    <div key={d.name} className="flex justify-between gap-2">
                      <span className="truncate text-ink capitalize">{d.name || 'Other'}</span>
                      <span className="font-mono text-ink tabular-nums shrink-0">
                        {Math.round((d.count / totalDevices) * 100)}%
                      </span>
                    </div>
                  ))}
                  {a!.referrers.slice(0, 2).map((r) => (
                    <div key={r.name} className="flex justify-between gap-2 text-ink-muted">
                      <span className="truncate">{r.name || 'Direct'}</span>
                      <span className="font-mono tabular-nums shrink-0">{formatNumber(r.count)}</span>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </section>
        </>
      )}
    </div>
  );
}
