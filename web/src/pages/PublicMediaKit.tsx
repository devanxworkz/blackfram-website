import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAsync } from '../lib/useAsync';

interface PublicMediaKitData {
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  niche: string | null;
  country: string | null;
  headline: string;
  summary: string;
  audienceStats: { platform: string; metric: string; value: string; source: 'manual' | 'verified' }[];
  services: { title: string; description: string; rate: string }[];
  pastBrands: string[];
  contactEmail: string | null;
  links: { id: string; title: string; url: string; icon: string }[];
}

export default function PublicMediaKit() {
  const { username = '' } = useParams();
  const { data, loading, error } = useAsync(
    () => api.get<{ mediaKit: PublicMediaKitData }>(`/api/public/${encodeURIComponent(username)}/media-kit`),
    [username],
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-bg text-ink flex items-center justify-center">
        <span className="font-mono text-mono-sm text-ink-muted">Loading media kit…</span>
      </div>
    );
  }

  const mk = data?.mediaKit;
  if (error || !mk) {
    return (
      <div className="min-h-screen bg-bg text-ink flex flex-col items-center justify-center px-gutter-lg text-center gap-gutter-sm">
        <h1 className="font-headline text-headline-lg text-ink">Media kit unavailable</h1>
        <p className="font-body text-body-md text-ink-muted">
          This creator has not published a media kit yet.
        </p>
        <Link to={`/u/${username}`} className="font-label text-label-md text-accent hover:underline mt-2">
          Back to creator page
        </Link>
      </div>
    );
  }

  const initials = (mk.displayName || mk.username || 'B')
    .split(/\s+/)
    .map((p) => p[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-bg text-ink font-body antialiased print:bg-white">
      <div className="max-w-4xl mx-auto px-gutter-lg py-section flex flex-col gap-gutter-xl print:py-4">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-lg border-b border-border">
          <div className="flex items-center gap-gutter-md">
            {mk.avatarUrl ? (
              <img
                src={mk.avatarUrl}
                alt={mk.displayName}
                className="w-16 h-16 rounded-full object-cover border border-border shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-accent-soft text-on-accent-soft border border-border shrink-0 flex items-center justify-center font-headline text-headline-md">
                {initials}
              </div>
            )}
            <div>
              <span className="font-mono text-mono-sm text-accent uppercase">
                Official Media Kit · {new Date().getFullYear()}
              </span>
              <h1 className="font-headline text-headline-lg text-ink">{mk.displayName}</h1>
              <p className="font-body text-body-sm text-ink-muted">
                {mk.headline || mk.bio}
                {mk.country ? ` · ${mk.country}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-elevated border border-border font-label text-label-md text-ink hover:bg-surface"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                print
              </span>
              <span>Print / Save PDF</span>
            </button>
            {mk.contactEmail ? (
              <a
                href={`mailto:${mk.contactEmail}`}
                className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  mail
                </span>
                <span>Book campaign</span>
              </a>
            ) : (
              <Link
                to={`/u/${mk.username}`}
                className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
                <span>Creator page</span>
              </Link>
            )}
          </div>
        </header>

        {mk.summary && (
          <p className="font-body text-body-md text-ink-muted leading-relaxed">{mk.summary}</p>
        )}

        {/* Audience Reach */}
        {mk.audienceStats.length > 0 && (
          <section className="grid grid-cols-1 sm:grid-cols-4 gap-gutter-md">
            {mk.audienceStats.map((st, i) => {
              const isPrimary = i === 0;
              return (
                <article
                  key={`${st.platform}-${st.metric}-${i}`}
                  className={
                    isPrimary
                      ? 'bg-contrast-panel text-on-contrast-panel rounded-lg p-gutter-md'
                      : 'bg-elevated border border-border rounded-lg p-gutter-md'
                  }
                >
                  <span
                    className={`font-mono text-mono-sm uppercase block ${
                      isPrimary ? 'text-contrast-panel-muted' : 'text-ink-muted'
                    }`}
                  >
                    {st.platform}
                  </span>
                  <span className={`font-mono text-mono-lg tabular-nums ${isPrimary ? '' : 'text-ink'}`}>
                    {st.value}
                  </span>
                  <span
                    className={`font-body text-body-sm block ${
                      isPrimary ? 'text-contrast-panel-muted' : 'text-ink-muted'
                    }`}
                  >
                    {st.metric} · {st.source === 'verified' ? 'Verified' : 'Self-reported'}
                  </span>
                </article>
              );
            })}
          </section>
        )}

        {/* Past Partners & Packages */}
        {(mk.pastBrands.length > 0 || mk.services.length > 0) && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            {mk.pastBrands.length > 0 && (
              <article className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-md text-ink">Selected Brand Partners</h2>
                <div className="flex flex-wrap gap-gutter-sm">
                  {mk.pastBrands.map((b, i) => (
                    <span
                      key={i}
                      className="px-gutter-md py-1.5 rounded bg-surface border border-border font-label text-label-md text-ink"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </article>
            )}

            {mk.services.length > 0 && (
              <article className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-md text-ink">Collaboration Packages</h2>
                <div className="flex flex-col gap-gutter-sm">
                  {mk.services.map((sv, i) => (
                    <div
                      key={i}
                      className={`flex items-center justify-between gap-gutter-sm ${
                        i < mk.services.length - 1 ? 'pb-gutter-xs border-b border-border' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-label text-label-md text-ink block">{sv.title}</span>
                        {sv.description && (
                          <span className="font-body text-body-sm text-ink-muted block">
                            {sv.description}
                          </span>
                        )}
                      </div>
                      {sv.rate && (
                        <span className="font-mono text-mono-md text-accent tabular-nums shrink-0">
                          {sv.rate}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </article>
            )}
          </section>
        )}

        <footer className="pt-gutter-md border-t border-border flex items-center justify-between font-mono text-mono-sm text-ink-muted">
          <span>blackfram.com/u/{mk.username}/media-kit</span>
          <span>{mk.contactEmail ?? `@${mk.username}`}</span>
        </footer>
      </div>
    </div>
  );
}
