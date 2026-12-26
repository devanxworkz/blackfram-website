import { Link } from 'react-router-dom';
import { FeatureBentoSection } from '../../components/marketing/FeatureBentoSection';
import { APP_URL } from '../../lib/appUrl';
import { useSeo } from '../../lib/seo';

const SAMPLE_SKINS = [
  { name: 'Editorial Photographer', creator: 'Ananya Rao', avatarSrc: '/samples/ananya-avatar-256.webp', skin: 'photographer', handle: '@ananya' },
  { name: 'Strength & Mobility', creator: 'Vikram Nair', avatarSrc: '/samples/vikram-avatar-256.webp', skin: 'coach', handle: '@vikramfit' },
  { name: 'Indie Musician', creator: 'Meera Sen', avatarSrc: '/samples/meera-avatar-256.webp', skin: 'musician', handle: '@meeraaudio' },
  { name: 'Food Creator', creator: 'Kabir Kapoor', avatarSrc: '/samples/kabir-avatar-256.webp', skin: 'food-creator', handle: '@kabircooks' },
];

export default function Features() {
  useSeo({
    title: 'Features — Storefront, UPI, Media Kit & AI | BLACKFRAM',
    description:
      'Build your creator storefront, accept UPI & WhatsApp orders, publish a live Media Kit, and track analytics in one calm workspace.',
    path: '/features',
  });

  return (
    <div className="bg-bg text-ink">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-gutter-md sm:px-gutter-lg py-12 lg:py-16 flex flex-col gap-gutter-md">
        <span className="font-mono text-mono-sm uppercase w-fit px-3 py-1 rounded-full bg-accent-soft text-on-accent-soft">
          Platform Features
        </span>
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-ink max-w-3xl text-balance">
          Everything a creator needs in one calm workspace.
        </h1>
        <p className="font-body text-body-lg text-ink-muted max-w-2xl text-pretty">
          No bloated widgets or noisy pop-ups. Build your storefront, share links and digital goods,
          publish a media kit, and manage brand enquiries from one Ink &amp; Saffron dashboard.
        </p>
        <div className="flex flex-wrap items-center gap-gutter-sm pt-2">
          <a
            href={`${APP_URL}/register`}
            className="min-h-11 px-gutter-lg inline-flex items-center justify-center rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors"
          >
            Start free
          </a>
          <Link
            to="/pricing"
            className="min-h-11 px-gutter-lg inline-flex items-center justify-center rounded bg-elevated border border-border text-ink font-label text-label-lg hover:bg-surface transition-colors"
          >
            Compare plans
          </Link>
        </div>
      </section>

      {/* Six Focused Tools Bento (Dark Ink Panel — exact Stitch layout) */}
      <FeatureBentoSection />

      {/* Creator Templates */}
      <section className="mx-auto max-w-6xl px-gutter-md sm:px-gutter-lg py-section flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs max-w-2xl">
          <span className="font-mono text-mono-sm text-accent uppercase">Templates &amp; Dark Mode</span>
          <h2 className="font-headline text-display-md-mobile sm:text-display-md text-ink">
            Four creator skins, light &amp; dark ready.
          </h2>
          <p className="font-body text-body-md text-ink-muted">
            Switch templates anytime without losing your links, products, or analytics. Visitor color mode supports Light, Dark, and Auto.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {SAMPLE_SKINS.map((s) => (
            <article
              key={s.skin}
              className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex items-center gap-3">
                <img
                  src={s.avatarSrc}
                  alt={`${s.creator} portrait`}
                  width={44}
                  height={44}
                  loading="lazy"
                  className="w-11 h-11 rounded-full object-cover border border-border shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-ink truncate">{s.creator}</h3>
                  <p className="font-mono text-mono-sm text-ink-muted truncate">{s.handle}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border">
                <span className="font-label text-label-sm text-ink-muted">{s.name}</span>
                <a
                  href={`${APP_URL}/samples/${s.skin}`}
                  className="font-label text-label-sm text-accent hover:text-accent-hover"
                >
                  Sample →
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
