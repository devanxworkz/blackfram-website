import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SamplePageFrame } from '../components/SamplePageFrame';
import { PUBLIC_SKIN_META, type PublicSkinKey } from '../lib/appearance';
import { getSampleCreator } from '../lib/sampleCreators';

const SKINS: PublicSkinKey[] = ['photographer', 'coach', 'musician', 'food-creator'];

export default function SamplePage() {
  const { skin = 'photographer' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const isDark = searchParams.get('mode') === 'dark';
  const fixture = getSampleCreator(skin);

  useEffect(() => {
    document.title = `${fixture.data.displayName} (Sample page) — Blackfram`;

    let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const created = !robots;
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    const prevContent = robots.content;
    robots.content = 'noindex, nofollow';

    return () => {
      document.title = 'BLACKFRAM';
      if (created && robots?.parentNode) {
        robots.parentNode.removeChild(robots);
      } else if (robots) {
        robots.content = prevContent;
      }
    };
  }, [fixture.data.displayName]);

  return (
    <div className={isDark ? 'dark bg-bg min-h-screen' : 'bg-bg min-h-screen'}>
      <div className="border-b border-border bg-surface px-gutter-md py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-elevated border border-border font-mono text-mono-sm text-ink-muted uppercase">
            Sample page
          </span>
          <nav aria-label="Sample templates" className="flex items-center gap-1.5 flex-wrap">
            {SKINS.map((k) => (
              <Link
                key={k}
                to={`/samples/${k}${isDark ? '?mode=dark' : ''}`}
                className={`px-2.5 py-1 rounded font-label text-label-sm transition-colors ${
                  fixture.skin === k
                    ? 'bg-elevated text-ink border border-border'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {PUBLIC_SKIN_META[k].label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = new URLSearchParams(searchParams);
              if (isDark) next.delete('mode');
              else next.set('mode', 'dark');
              setSearchParams(next, { replace: true });
            }}
            className="px-3 py-1.5 rounded bg-elevated border border-border font-label text-label-sm text-ink hover:bg-surface-hover"
          >
            {isDark ? 'Light mode' : 'Dark mode'}
          </button>
          <Link
            to="/register"
            className="px-3 py-1.5 rounded bg-accent text-on-accent font-label text-label-sm hover:bg-accent-hover"
          >
            Create your page
          </Link>
        </div>
      </div>

      <SamplePageFrame
        skin={fixture.skin}
        colorMode={isDark ? 'dark' : 'light'}
        showBadge={false}
      />
    </div>
  );
}
