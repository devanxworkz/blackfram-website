import { useState } from 'react';
import { TrafficChart } from '../../components/TrafficChart';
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
  const totalCountries = Math.max(1, (a?.countries ?? []).reduce((sum, c) => sum + c.count, 0));
  const totalDevices = Math.max(1, (a?.devices ?? []).reduce((sum, d) => sum + d.count, 0));
  const maxLinkClicks = Math.max(1, ...(a?.topLinks ?? []).map((l) => l.click_count));

  const formatReferrer = (raw: string) => {
    if (!raw || raw.toLowerCase() === 'direct') return 'Direct';
    try {
      const u = new URL(raw);
      return u.host + (u.pathname !== '/' ? u.pathname : '');
    } catch {
      return raw;
    }
  };

  const deviceIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('mobile') || n.includes('phone')) return 'smartphone';
    if (n.includes('tablet')) return 'tablet';
    return 'computer';
  };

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
            {[
              { label: 'Views', value: formatNumber(a!.summary.views), sub: 'Page loads', icon: 'visibility', highlight: false },
              { label: 'Visitors', value: formatNumber(a!.summary.uniqueVisitors), sub: 'Unique people', icon: 'group', highlight: false },
              { label: 'Link Clicks', value: formatNumber(a!.summary.linkClicks), sub: 'Link taps', icon: 'ads_click', highlight: false },
              { label: 'Product Clicks', value: formatNumber(a!.summary.productClicks), sub: 'Shop taps', icon: 'shopping_bag', highlight: false },
              { label: 'WhatsApp', value: formatNumber(a!.summary.whatsappClicks), sub: 'Direct chats', icon: 'chat', highlight: false },
              { label: 'Avg. CTR', value: `${a!.summary.ctr}%`, sub: 'Conversion', icon: 'trending_up', highlight: true },
            ].map((kpi) => (
              <article
                key={kpi.label}
                className={`rounded-lg p-gutter-md border flex flex-col justify-between gap-2 transition-colors ${
                  kpi.highlight
                    ? 'bg-accent-soft/40 border-accent/30'
                    : 'bg-elevated border-border hover:border-border-strong'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-ink-muted uppercase">{kpi.label}</span>
                  <span
                    className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                      kpi.highlight ? 'bg-accent text-on-accent' : 'bg-surface text-ink-muted'
                    }`}
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-[16px]">{kpi.icon}</span>
                  </span>
                </div>
                <div>
                  <span
                    className={`font-mono text-headline-md tabular-nums block leading-tight ${
                      kpi.highlight ? 'text-accent' : 'text-ink'
                    }`}
                  >
                    {kpi.value}
                  </span>
                  <span className="font-body text-[11px] text-ink-muted">{kpi.sub}</span>
                </div>
              </article>
            ))}
          </section>

          {/* Daily Views & Clicks Area/Line Chart */}
          <section className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-title text-title-md text-ink">Daily views &amp; clicks</h2>
                <p className="font-body text-body-sm text-ink-muted">
                  Hover or tap any day for exact counts over the last {days} days.
                </p>
              </div>
              <div className="flex items-center gap-gutter-md">
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-ink-muted">
                  <span className="w-3 h-0.5 bg-accent inline-block rounded-full" aria-hidden="true" />
                  Views
                </span>
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-ink-muted">
                  <span className="w-3 h-0.5 border-t-2 border-dashed border-ink inline-block" aria-hidden="true" />
                  Clicks
                </span>
              </div>
            </div>
            <TrafficChart
              data={daily}
              days={days}
              showClicks
              ariaLabel="Daily views and clicks chart"
            />
          </section>

          {/* 3-Column Breakdown */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            <article className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-ink">Top links</h2>
                <span className="font-mono text-mono-sm text-ink-muted uppercase">Clicks</span>
              </div>
              {a!.topLinks.length === 0 ? (
                <p className="font-body text-body-sm text-ink-muted">No link clicks yet.</p>
              ) : (
                <div className="flex flex-col gap-3 font-body text-body-sm">
                  {a!.topLinks.slice(0, 5).map((l) => {
                    const pct = l.click_count > 0 ? Math.max(6, Math.round((l.click_count / maxLinkClicks) * 100)) : 0;
                    return (
                      <div key={l.id} className="flex flex-col gap-1">
                        <div className="flex justify-between gap-2">
                          <span className="truncate font-medium text-ink">{l.title}</span>
                          <span className="font-mono text-ink tabular-nums shrink-0">
                            {formatNumber(l.click_count)}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden">
                          <div
                            className="h-full rounded-full bg-accent transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </article>

            <article className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-ink">Top countries</h2>
                <span className="font-mono text-mono-sm text-ink-muted uppercase">Share</span>
              </div>
              {a!.countries.length === 0 ? (
                <p className="font-body text-body-sm text-ink-muted">No country data yet.</p>
              ) : (
                <div className="flex flex-col gap-3 font-body text-body-sm">
                  {a!.countries.slice(0, 5).map((c) => {
                    const pct = Math.round((c.count / totalCountries) * 100);
                    return (
                      <div key={c.name} className="flex flex-col gap-1">
                        <div className="flex justify-between gap-2">
                          <span className="truncate font-medium text-ink">{c.name || 'Unknown'}</span>
                          <span className="font-mono text-ink tabular-nums shrink-0">{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden">
                          <div
                            className="h-full rounded-full bg-ink/70 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </article>

            <article className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md md:col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-ink">Devices &amp; referrers</h2>
                <span className="font-mono text-mono-sm text-ink-muted uppercase">Traffic</span>
              </div>
              {a!.devices.length === 0 && a!.referrers.length === 0 ? (
                <p className="font-body text-body-sm text-ink-muted">No device data yet.</p>
              ) : (
                <div className="flex flex-col gap-3 font-body text-body-sm">
                  {a!.devices.slice(0, 4).map((d) => {
                    const pct = Math.round((d.count / totalDevices) * 100);
                    return (
                      <div key={d.name} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 truncate font-medium text-ink capitalize">
                            <span className="material-symbols-outlined text-[15px] text-ink-muted" aria-hidden="true">
                              {deviceIcon(d.name || '')}
                            </span>
                            {d.name || 'Other'}
                          </span>
                          <span className="font-mono text-ink tabular-nums shrink-0">{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden">
                          <div
                            className="h-full rounded-full bg-accent/80 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  {a!.referrers.length > 0 && (
                    <div className="pt-2 border-t border-border flex flex-col gap-1.5">
                      <span className="font-mono text-[10px] text-ink-muted uppercase">Top sources</span>
                      {a!.referrers.slice(0, 3).map((r) => (
                        <div key={r.name} className="flex items-center justify-between gap-2 text-ink-muted">
                          <span className="truncate">{formatReferrer(r.name)}</span>
                          <span className="font-mono tabular-nums shrink-0 text-ink">
                            {formatNumber(r.count)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </article>
          </section>
        </>
      )}
    </div>
  );
}
