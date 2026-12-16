import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../context/AuthProvider';
import { useToast } from '../../components/Toast';
import { UpgradeGate } from '../../components/UpgradeGate';
import { ApiError, api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { copyText } from '../../lib/format';

interface StatRow {
  platform: string;
  metric: string;
  value: string;
  source: 'manual' | 'verified';
}

interface ServiceRow {
  title: string;
  description: string;
  rate: string;
}

interface MediaKitData {
  isPublished: boolean;
  headline: string;
  summary: string;
  contactEmail: string | null;
  audienceStats: StatRow[];
  services: ServiceRow[];
  pastBrands: string[];
}

export default function MediaKit() {
  const { profile } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() =>
    api.get<{ mediaKit: MediaKitData }>('/api/media-kit'),
  );
  const billingAsync = useAsync(() =>
    api.get<{ entitlements: { planKey: 'free' | 'pro'; allowMediaKit?: boolean } }>('/api/billing/status'),
  );
  const allowMediaKit = billingAsync.data?.entitlements?.allowMediaKit ?? false;

  const [isPublished, setIsPublished] = useState(false);
  const [headline, setHeadline] = useState('');
  const [summary, setSummary] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [stats, setStats] = useState<StatRow[]>([]);
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [brandsText, setBrandsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [startedCreating, setStartedCreating] = useState(false);

  useEffect(() => {
    const mk = data?.mediaKit;
    if (!mk) return;
    setIsPublished(mk.isPublished);
    setHeadline(mk.headline);
    setSummary(mk.summary);
    setContactEmail(mk.contactEmail ?? '');
    setStats(mk.audienceStats ?? []);
    setServices(mk.services ?? []);
    setBrandsText((mk.pastBrands ?? []).join(', '));
  }, [data]);

  const publicUrl = profile ? `${window.location.origin}/u/${profile.username}/media-kit` : '';

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const pastBrands = brandsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await api.put('/api/media-kit', {
        isPublished,
        headline: headline.trim(),
        summary: summary.trim(),
        contactEmail: contactEmail.trim(),
        audienceStats: stats.filter((s) => s.platform.trim() && s.value.trim()),
        services: services.filter((s) => s.title.trim()),
        pastBrands,
      });
      await reload();
      toast.push('Media kit saved.', 'success');
    } catch (err) {
      toast.push(err instanceof ApiError ? err.message : 'Could not save media kit.', 'error');
    } finally {
      setSaving(false);
    }
  }

  if (loading && !data) {
    return (
      <div className="max-w-4xl w-full mx-auto flex flex-col gap-gutter-lg">
        <div className="h-10 w-80 rounded bg-surface animate-pulse" />
        <div className="bg-elevated border border-border rounded-lg h-44 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <div className="bg-elevated border border-border rounded-lg h-24 animate-pulse" />
          <div className="bg-elevated border border-border rounded-lg h-24 animate-pulse" />
          <div className="bg-elevated border border-border rounded-lg h-24 animate-pulse" />
        </div>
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
          <h1 className="font-headline text-headline-md text-ink">Could not load media kit</h1>
          <p className="font-body text-body-md text-ink-muted max-w-sm">{error}</p>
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

  const isEmpty =
    !startedCreating &&
    !headline.trim() &&
    !summary.trim() &&
    stats.length === 0 &&
    services.length === 0 &&
    !brandsText.trim();

  if (isEmpty) {
    return (
      <div className="max-w-2xl w-full mx-auto py-gutter-xl flex flex-col items-center justify-center text-center">
        <div className="bg-elevated border border-border rounded-lg p-gutter-xl w-full flex flex-col items-center gap-gutter-md">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none" className="text-ink-muted" aria-hidden="true">
            <rect x="16" y="12" width="32" height="40" rx="4" stroke="currentColor" strokeWidth="1.5" />
            <path d="M24 24h16M24 32h16M24 40h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="44" cy="40" r="3" fill="var(--color-accent)" />
          </svg>
          <h1 className="font-headline text-headline-md text-ink">Your media kit is empty</h1>
          <p className="font-body text-body-md text-ink-muted max-w-sm">
            Add your reach numbers, past brand partners, and sponsorship rates so agencies can book you without back-and-forth PDFs.
          </p>
          <button
            type="button"
            onClick={() => setStartedCreating(true)}
            className="inline-flex items-center gap-1.5 px-gutter-lg min-h-11 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover"
          >
            Create media kit
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={save} className="max-w-4xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-ink">Brand Media Kit</h1>
          <p className="font-body text-body-sm text-ink-muted">
            Build a shareable media kit at <span className="font-mono">/u/{profile?.username}/media-kit</span> with PDF export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span
            className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
              isPublished ? 'bg-success-soft text-on-success-soft' : 'bg-surface border border-border text-ink-muted'
            }`}
          >
            {isPublished ? 'Published' : 'Draft'}
          </span>
          <button
            type="button"
            onClick={() => void copyText(publicUrl).then(() => toast.push('Media kit URL copied.', 'success'))}
            className="min-h-10 px-gutter-md rounded bg-elevated border border-border font-label text-label-sm text-ink hover:bg-surface"
          >
            Copy link
          </button>
          <a
            href={`/u/${profile?.username ?? ''}/media-kit`}
            target="_blank"
            rel="noreferrer"
            className="min-h-10 px-gutter-md rounded bg-surface border border-border font-label text-label-sm text-ink hover:bg-surface-hover inline-flex items-center gap-1"
          >
            <span>Open Media Kit</span>
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              open_in_new
            </span>
          </a>
          <button
            type="submit"
            disabled={saving || !allowMediaKit}
            className="min-h-10 px-gutter-md rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save media kit'}
          </button>
        </div>
      </div>

      {!billingAsync.loading && !allowMediaKit && (
        <UpgradeGate
          title="Unlock Media Kit + PDF export"
          description="Media Kit + PDF export is a Pro feature. Upgrade to Pro to publish your media kit at /u/username/media-kit and download print-ready PDFs."
        />
      )}

      {/* Headline, Email & Past Brands */}
      <section className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-ink">Media kit headline</span>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="Ananya Rao — Travel, Analog Film & Visual Storytelling"
            className="min-h-10 px-gutter-md rounded bg-bg border border-border font-body text-body-md text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">Collaboration email</span>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="collabs@ananyarao.in"
              className="min-h-10 px-gutter-md rounded bg-bg border border-border font-mono text-mono-md text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">Past brand partners</span>
            <input
              type="text"
              value={brandsText}
              onChange={(e) => setBrandsText(e.target.value)}
              placeholder="Fujifilm India, Peak Design, Airbnb"
              className="min-h-10 px-gutter-md rounded bg-bg border border-border font-body text-body-md text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </label>
        </div>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-ink">About / Summary</span>
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Short introduction for brands and agencies..."
            className="px-gutter-md py-gutter-sm rounded bg-bg border border-border font-body text-body-md text-ink focus:border-accent focus:outline-none"
          />
        </label>

        <label className="flex items-center gap-gutter-sm cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="rounded border-border text-accent focus:ring-accent"
          />
          <span className="font-label text-label-md text-ink">
            Publish media kit publicly at /u/{profile?.username ?? 'creator'}/media-kit
          </span>
        </label>
      </section>

      {/* Audience Reach Stats */}
      <section className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-md text-ink">Audience reach &amp; stats</h2>
          <button
            type="button"
            onClick={() =>
              setStats((prev) => [
                ...prev,
                { platform: '', metric: 'Followers', value: '', source: 'manual' },
              ])
            }
            className="px-gutter-sm py-1.5 rounded bg-elevated border border-border font-label text-label-sm text-ink hover:bg-surface"
          >
            + Add stat
          </button>
        </div>

        {stats.length === 0 ? (
          <div className="bg-elevated border border-border rounded-lg p-gutter-md font-body text-body-sm text-ink-muted">
            No stats added yet. Click &ldquo;+ Add stat&rdquo; to list your Instagram, YouTube, or newsletter reach.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            {stats.map((st, idx) => (
              <article key={idx} className="bg-elevated border border-border rounded-lg p-gutter-md flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-surface text-ink-muted font-label text-label-sm">
                    {st.source === 'verified' ? 'Verified' : 'Self-reported'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStats((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove stat"
                    className="text-ink-muted hover:text-danger"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>
                <input
                  type="text"
                  value={st.platform}
                  onChange={(e) =>
                    setStats((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, platform: e.target.value } : row)),
                    )
                  }
                  placeholder="Platform (e.g. Instagram)"
                  className="min-h-9 px-2.5 rounded bg-bg border border-border font-mono text-mono-sm text-ink focus:border-accent focus:outline-none"
                />
                <input
                  type="text"
                  value={st.value}
                  onChange={(e) =>
                    setStats((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, value: e.target.value } : row)),
                    )
                  }
                  placeholder="Value (e.g. 64,200)"
                  className="min-h-9 px-2.5 rounded bg-bg border border-border font-mono text-mono-md text-ink focus:border-accent focus:outline-none"
                />
                <input
                  type="text"
                  value={st.metric}
                  onChange={(e) =>
                    setStats((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, metric: e.target.value } : row)),
                    )
                  }
                  placeholder="Metric (e.g. Followers)"
                  className="min-h-8 px-2.5 rounded bg-bg border border-border font-body text-body-sm text-ink-muted focus:border-accent focus:outline-none"
                />
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Service Packages & Rates */}
      <section className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-md text-ink">Service packages &amp; rates</h2>
          <button
            type="button"
            onClick={() =>
              setServices((prev) => [...prev, { title: '', description: '', rate: '' }])
            }
            className="px-gutter-sm py-1.5 rounded bg-bg border border-border font-label text-label-sm text-ink hover:bg-surface"
          >
            + Add package
          </button>
        </div>

        {services.length === 0 ? (
          <p className="font-body text-body-sm text-ink-muted">
            No rate packages added yet. Add deliverables like Reel + Stories or YouTube integrations.
          </p>
        ) : (
          <div className="divide-y divide-border border border-border rounded">
            {services.map((sv, idx) => (
              <div key={idx} className="p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <input
                    type="text"
                    value={sv.title}
                    onChange={(e) =>
                      setServices((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, title: e.target.value } : row)),
                      )
                    }
                    placeholder="Dedicated Instagram Reel + Story Set"
                    className="flex-1 min-w-[200px] min-h-9 px-2.5 rounded bg-bg border border-border font-title text-title-md text-ink focus:border-accent focus:outline-none"
                  />
                  <input
                    type="text"
                    value={sv.rate}
                    onChange={(e) =>
                      setServices((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, rate: e.target.value } : row)),
                      )
                    }
                    placeholder="₹35,000"
                    className="w-32 min-h-9 px-2.5 rounded bg-bg border border-border font-mono text-mono-md text-accent focus:border-accent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setServices((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove package"
                    className="p-1.5 rounded text-ink-muted hover:text-danger"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      delete
                    </span>
                  </button>
                </div>
                <input
                  type="text"
                  value={sv.description}
                  onChange={(e) =>
                    setServices((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, description: e.target.value } : row)),
                    )
                  }
                  placeholder="30-60s editorial reel + 3 story frames with link sticker"
                  className="min-h-8 px-2.5 rounded bg-bg border border-border font-body text-body-sm text-ink-muted focus:border-accent focus:outline-none"
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </form>
  );
}
