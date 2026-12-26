import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { FeatureBentoSection } from '../../components/marketing/FeatureBentoSection';
import { APP_URL } from '../../lib/appUrl';
import { JsonLd, SITE_URL, useSeo } from '../../lib/seo';
import {
  PRICING_COMPARISON_GROUPS,
  PRICING_PLANS,
  annualSavingsLabel,
  type BillingInterval,
  type BillingRegion,
} from '../../lib/pricing';

interface ShowcasePreset {
  tab: string;
  skin: 'photographer' | 'coach' | 'musician' | 'food-creator';
  handle: string;
  name: string;
  initials: string;
  avatarSrc: string;
  mediaSrc: string;
  role: string;
  offerLabel: string;
  offerTitle: string;
  offerPrice: string;
  mediaTitle: string;
  mediaIcon: string;
  ctaLabel: string;
}

const SHOWCASE_PRESETS: ShowcasePreset[] = [
  {
    tab: 'Photographer',
    skin: 'photographer',
    handle: 'ananya',
    name: 'Ananya Rao',
    initials: 'AR',
    avatarSrc: '/samples/ananya-avatar-256.webp',
    mediaSrc: '/samples/kyoto-video-thumb-800.webp',
    role: 'Travel & Analog Film',
    offerLabel: 'Featured',
    offerTitle: '2026 Kyoto Analog Film Presets',
    offerPrice: '₹799',
    mediaTitle: 'Kyoto at Dawn — Shooting 35mm in Gion',
    mediaIcon: 'play_circle',
    ctaLabel: '1:1 Portfolio Review Sessions',
  },
  {
    tab: 'Fitness Coach',
    skin: 'coach',
    handle: 'vikramfit',
    name: 'Vikram Nair',
    initials: 'VN',
    avatarSrc: '/samples/vikram-avatar-256.webp',
    mediaSrc: '/samples/kettlebell-session-800.webp',
    role: 'Strength & Mobility',
    offerLabel: 'Program',
    offerTitle: '12-Week Kettlebell & Mobility',
    offerPrice: '₹2,499',
    mediaTitle: 'Fix Your Kettlebell Swing in 5 Minutes',
    mediaIcon: 'play_circle',
    ctaLabel: 'Apply for 1:1 Online Coaching',
  },
  {
    tab: 'Musician',
    skin: 'musician',
    handle: 'meeraaudio',
    name: 'Meera Sen',
    initials: 'MS',
    avatarSrc: '/samples/meera-avatar-256.webp',
    mediaSrc: '/samples/meera-studio-800.webp',
    role: 'Indie Folk & Analog Synth',
    offerLabel: 'New EP',
    offerTitle: 'Monsoon Tape EP — Stream Now',
    offerPrice: '₹1,499',
    mediaTitle: 'Paper Boats (Live on Prophet-6)',
    mediaIcon: 'headphones',
    ctaLabel: 'Winter Acoustic Tour — Tickets',
  },
  {
    tab: 'Food Creator',
    skin: 'food-creator',
    handle: 'kabircooks',
    name: 'Kabir Kapoor',
    initials: 'KK',
    avatarSrc: '/samples/kabir-avatar-256.webp',
    mediaSrc: '/samples/plated-dish-800.webp',
    role: 'Regional Indian Recipes',
    offerLabel: 'Cookbook',
    offerTitle: 'The Winter Table — 45 Recipes',
    offerPrice: '₹649',
    mediaTitle: 'Charred Carrots with Coriander Labneh',
    mediaIcon: 'play_circle',
    ctaLabel: 'Sunday Tadka Newsletter',
  },
];

const TEMPLATE_GALLERY = [
  { name: 'Editorial Photographer', subtitle: 'Portfolio + Shop', creator: 'Ananya Rao', avatarSrc: '/samples/ananya-avatar-256.webp', coverSrc: '/samples/warm-film-presets-800.webp', tag: 'Preset Pack', price: '₹799', skin: 'photographer' },
  { name: 'Strength & Mobility', subtitle: 'Coaching + Plans', creator: 'Vikram Nair', avatarSrc: '/samples/vikram-avatar-256.webp', coverSrc: '/samples/kettlebell-session-800.webp', tag: '12-Wk Plan', price: '₹2,499', skin: 'coach' },
  { name: 'Indie Musician', subtitle: 'Releases + Merch', creator: 'Meera Sen', avatarSrc: '/samples/meera-avatar-256.webp', coverSrc: '/samples/meera-studio-800.webp', tag: 'Monsoon EP', price: 'Listen', skin: 'musician' },
  { name: 'Food Creator', subtitle: 'Videos + Cookbooks', creator: 'Kabir Kapoor', avatarSrc: '/samples/kabir-avatar-256.webp', coverSrc: '/samples/plated-dish-800.webp', tag: 'Winter Table', price: '₹649', skin: 'food-creator' },
];

export default function Landing() {
  useSeo({
    title: 'BLACKFRAM — Everything you create. One link.',
    description:
      'Link-in-bio, creator storefront, UPI & WhatsApp checkout, and live Media Kit for Indian and global creators. Free forever plan.',
    path: '/',
  });

  const [username, setUsername] = useState('');
  const [showcaseIdx, setShowcaseIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [region, setRegion] = useState<BillingRegion>('IN');
  const [interval, setInterval] = useState<BillingInterval>('monthly');
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [waitlistJoined, setWaitlistJoined] = useState(false);

  const proPlan = PRICING_PLANS.find((p) => p.key === 'pro')!;

  const faqItems = [
    {
      q: 'Is the Free plan really free forever?',
      a: 'Yes. You can keep up to 10 links, 3 digital products, your brand enquiry form, and 7-day analytics on the Free plan with no time limit and no credit card required.',
    },
    {
      q: 'How much do I save on the annual Pro plan?',
      a: `Pro is ${proPlan.price.IN.monthly}/mo billed monthly, or ${proPlan.price.IN.annual}/yr billed annually in India (${annualSavingsLabel('IN')}), and ${proPlan.price.GL.monthly}/mo or ${proPlan.price.GL.annual}/yr globally (${annualSavingsLabel('GL')}).`,
    },
    {
      q: 'Can I accept UPI payments in India and USD globally?',
      a: 'Yes. Visitors in India see prices in ₹ and can pay via UPI, RuPay, or local cards. International visitors can pay in USD, EUR, or GBP with automatic file delivery.',
    },
    {
      q: 'How does the 14-day money-back guarantee work?',
      a: 'If Pro isn’t the right fit within 14 days of upgrading, message support and we’ll issue a full refund—no forms or retention hoops.',
    },
    {
      q: 'What is included in the Media Kit?',
      a: 'Your media kit lives at /u/yourname/media-kit and displays your audience demographics, platform reach, past brand collaborations, and rate packages—plus a clean print-to-PDF export.',
    },
    {
      q: 'When will the Business plan be available?',
      a: 'Business (custom domains with SSL, team seats, and 1-year analytics) is coming soon. Join the waitlist on the Business card to get early access.',
    },
  ];

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || paused) return;
    const id = window.setInterval(() => {
      setShowcaseIdx((i) => (i + 1) % SHOWCASE_PRESETS.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [paused]);

  const handleClaim = (e: FormEvent) => {
    e.preventDefault();
    const clean = username.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
    window.location.href = clean
      ? `${APP_URL}/register?username=${encodeURIComponent(clean)}`
      : `${APP_URL}/register`;
  };

  const activePreset = SHOWCASE_PRESETS[showcaseIdx] ?? SHOWCASE_PRESETS[0]!;
  const periodLabel = interval === 'monthly' ? '/ mo' : '/ yr';

  const homeSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'BLACKFRAM',
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/icon-512.png`,
        sameAs: ['https://instagram.com/blackfram.official'],
      },
      {
        '@type': 'SoftwareApplication',
        name: 'BLACKFRAM',
        url: `${SITE_URL}/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        description:
          'All-in-one link-in-bio, creator storefront, native UPI & WhatsApp checkout, and live Media Kit platform.',
        offers: [
          { '@type': 'Offer', name: 'Free Forever (India)', price: '0', priceCurrency: 'INR' },
          { '@type': 'Offer', name: 'BLACKFRAM Pro (India)', price: '199', priceCurrency: 'INR' },
          { '@type': 'Offer', name: 'Free Forever (Global)', price: '0', priceCurrency: 'USD' },
          { '@type': 'Offer', name: 'BLACKFRAM Pro (Global)', price: '9', priceCurrency: 'USD' },
        ],
      },
    ],
  };

  return (
    <div className="bg-bg text-ink antialiased">
      <JsonLd data={homeSchema} />
      {/* 1. Hero Section */}
      <section className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <span className="font-mono text-mono-sm uppercase w-fit px-3 py-1 rounded-full bg-accent-soft text-on-accent-soft">
            For Independent Creators
          </span>

          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-ink text-balance">
            One calm home for everything you create.
          </h1>

          <p className="font-body text-body-lg text-ink-muted max-w-prose text-pretty">
            Describe your work in a few lines and Blackfram drafts your link page, media kit, and digital shop. Keep every link, product, and brand enquiry in one tidy place.
          </p>

          <form onSubmit={handleClaim} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm max-w-xl">
            <div className="flex-1 flex items-center bg-elevated border border-border-strong rounded px-gutter-md min-h-12 focus-within:border-accent focus-within:ring-2 focus-within:ring-primary">
              <span className="font-mono text-mono-md text-ink-muted shrink-0">blackfram.com/u/</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="yourname"
                aria-label="Claim your username"
                className="w-full border-0 bg-transparent p-0 pl-1 font-mono text-mono-md text-ink placeholder:text-ink-muted focus:ring-0 focus-visible:ring-0 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="min-h-12 px-gutter-lg rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change shrink-0"
            >
              Claim your page
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-1 font-body text-body-sm text-ink-muted">
            <span>Free forever for up to 10 links &amp; 3 products</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Pro from {proPlan.price.IN.monthly}/mo in India or {proPlan.price.GL.monthly}/mo globally
            </span>
          </div>
        </div>

        {/* Auto-Rotating 4-Creator Phone Showcase */}
        <div className="lg:col-span-5 flex flex-col items-center gap-gutter-md">
          <div role="tablist" aria-label="Creator showcase presets" className="inline-flex flex-wrap justify-center items-center gap-1 p-1 bg-surface border border-border rounded">
            {SHOWCASE_PRESETS.map((preset, i) => {
              const selected = i === showcaseIdx;
              return (
                <button
                  key={preset.tab}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setShowcaseIdx(i)}
                  className={
                    selected
                      ? 'min-h-10 px-3 rounded-sm bg-elevated text-ink border border-border font-label text-label-sm transition-colors duration-state-change'
                      : 'min-h-10 px-3 rounded-sm text-ink-muted hover:text-ink font-label text-label-sm transition-colors duration-state-change'
                  }
                >
                  {preset.tab}
                </button>
              );
            })}
          </div>

          <div
            className="bg-contrast-panel p-3 rounded-xl border border-border-strong w-full max-w-[340px]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="bg-bg text-ink rounded-lg p-gutter-md flex flex-col gap-3 border border-border">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-ink-muted truncate">
                  blackfram.com/u/{activePreset.handle}
                </span>
                <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-surface border border-border text-ink-muted shrink-0">
                  Sample page
                </span>
              </div>
              <div className="flex items-center gap-3">
                <img
                  src={activePreset.avatarSrc}
                  alt={`${activePreset.name} portrait`}
                  width={56}
                  height={56}
                  className="w-14 h-14 rounded-full object-cover border-2 border-accent shrink-0"
                />
                <div className="min-w-0">
                  <h2 className="font-headline text-headline-md text-ink leading-tight">{activePreset.name}</h2>
                  <p className="font-mono text-mono-sm text-ink-muted truncate">
                    @{activePreset.handle} · {activePreset.role}
                  </p>
                </div>
              </div>
              <div className="p-3 rounded bg-contrast-panel text-on-contrast-panel flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono text-mono-sm text-accent-soft uppercase block">{activePreset.offerLabel}</span>
                  <span className="font-label text-label-md block truncate">{activePreset.offerTitle}</span>
                </div>
                <span className="font-mono text-mono-md text-on-contrast-panel tabular-nums shrink-0">{activePreset.offerPrice}</span>
              </div>
              <div className="rounded border border-border bg-elevated overflow-hidden">
                <img
                  src={activePreset.mediaSrc}
                  alt={activePreset.mediaTitle}
                  width={400}
                  height={160}
                  className="w-full h-24 object-cover"
                />
                <div className="p-2.5 flex items-center justify-between">
                  <span className="font-label text-label-sm text-ink">{activePreset.mediaTitle}</span>
                  <span className="material-symbols-outlined text-[18px] text-accent" aria-hidden="true">{activePreset.mediaIcon}</span>
                </div>
              </div>
              <div className="px-3 py-2.5 rounded border border-border bg-elevated flex items-center justify-between">
                <span className="font-label text-label-sm text-ink">{activePreset.ctaLabel}</span>
                <span className="material-symbols-outlined text-[16px] text-ink-muted" aria-hidden="true">arrow_forward</span>
              </div>
              <a
                href={`${APP_URL}/samples/${activePreset.skin}`}
                className="text-center font-label text-label-sm text-accent hover:text-accent-hover pt-1"
              >
                Open full sample page →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Platform Capabilities Strip (no invented stats or testimonials) */}
      <section className="border-y border-border bg-surface">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="min-w-0">
            <p className="font-title text-title-md text-ink">Built for independent creators across India &amp; worldwide</p>
            <p className="font-body text-body-sm text-ink-muted">Photographers, coaches, musicians, and writers in one calm workspace</p>
          </div>
          <span className="font-mono text-mono-sm text-ink-muted uppercase shrink-0">Zero ad tracking · Privacy-first</span>
        </div>
      </section>

      {/* 3. How It Works (3 Steps) */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-section flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs max-w-xl">
          <span className="font-mono text-mono-sm text-accent uppercase">How it works</span>
          <h2 className="font-headline text-display-md-mobile sm:text-display-md text-ink">From a rough bio to a live storefront in three steps.</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          <article className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-accent uppercase">01 · Describe your brand</span>
              <h3 className="font-headline text-headline-md text-ink">Tell us what you make</h3>
              <p className="font-body text-body-sm text-ink-muted">Pick your creator niche, paste your social handles, and write a plain sentence about what you offer.</p>
            </div>
            <div className="bg-surface border border-border rounded p-3 flex flex-col gap-2">
              <span className="font-mono text-mono-sm text-ink-muted">CREATOR BRIEF</span>
              <p className="font-body text-body-sm text-ink bg-elevated border border-border rounded p-2">
                &ldquo;Travel photographer in Kochi selling Lightroom presets and booking brand shoots.&rdquo;
              </p>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-accent-soft text-on-accent-soft font-label text-label-sm">Photography</span>
                <span className="px-2 py-0.5 rounded-full bg-elevated border border-border text-ink-muted font-label text-label-sm">Digital Shop</span>
              </div>
            </div>
          </article>

          <article className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-accent uppercase">02 · AI drafts your page</span>
              <h3 className="font-headline text-headline-md text-ink">Review a complete draft</h3>
              <p className="font-body text-body-sm text-ink-muted">Blackfram arranges your hero, featured offer, top links, and enquiry form in clean, editable blocks.</p>
            </div>
            <div className="bg-surface border border-border rounded p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-ink-muted">DRAFT SECTIONS</span>
                <span className="font-mono text-mono-sm text-success">Ready</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {['1. Identity & Socials', '2. Featured Preset Pack', '3. Brand Enquiry Form'].map((row) => (
                  <div key={row} className="px-2.5 py-1.5 rounded bg-elevated border border-border flex items-center justify-between">
                    <span className="font-label text-label-sm text-ink">{row}</span>
                    <span className="material-symbols-outlined text-[16px] text-success" aria-hidden="true">check_circle</span>
                  </div>
                ))}
              </div>
            </div>
          </article>

          <article className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-accent uppercase">03 · Publish and share</span>
              <h3 className="font-headline text-headline-md text-ink">Go live on your link</h3>
              <p className="font-body text-body-sm text-ink-muted">Publish to blackfram.com/u/yourname, download your print-ready QR code, and track every click.</p>
            </div>
            <div className="bg-surface border border-border rounded p-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-success-soft text-on-success-soft font-label text-label-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                  Live page
                </span>
                <span className="font-mono text-mono-sm text-ink-muted">SSL Active</span>
              </div>
              <div className="px-2.5 py-2 rounded bg-elevated border border-border flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-ink truncate">blackfram.com/u/ananya</span>
                <span className="px-2 py-0.5 rounded bg-accent text-on-accent font-label text-label-sm shrink-0">Copy</span>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 4. Feature Bento Grid on Dark Ink (#1b1a17) */}
      <FeatureBentoSection />

      {/* 5. Template Gallery */}
      <section id="templates" className="py-section border-b border-border bg-bg">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-accent uppercase">Template Gallery</span>
              <h2 className="font-headline text-display-md-mobile sm:text-display-md text-ink">Eight starting points, tuned for different crafts.</h2>
            </div>
            <span className="font-mono text-mono-sm text-ink-muted">Scroll horizontally to browse →</span>
          </div>

          <div className="flex gap-gutter-md overflow-x-auto pb-gutter-sm snap-x snap-mandatory no-scrollbar">
            {TEMPLATE_GALLERY.map((tpl) => (
              <article key={tpl.name} className="snap-start shrink-0 w-[280px] bg-elevated border border-border rounded-lg p-gutter-md flex flex-col gap-3">
                <div className="rounded bg-surface border border-border p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={tpl.avatarSrc}
                        alt={`${tpl.creator} portrait`}
                        width={32}
                        height={32}
                        loading="lazy"
                        className="w-8 h-8 rounded-full object-cover border border-border shrink-0"
                      />
                      <span className="font-headline text-label-lg text-ink truncate">{tpl.creator}</span>
                    </div>
                    <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-elevated border border-border text-ink-muted shrink-0">
                      Sample page
                    </span>
                  </div>
                  <div className="relative h-20 rounded overflow-hidden bg-contrast-panel text-on-contrast-panel p-2 flex items-end justify-between">
                    <img
                      src={tpl.coverSrc}
                      alt={tpl.tag}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover opacity-55"
                    />
                    <span className="relative z-10 font-label text-label-sm">{tpl.tag}</span>
                    <span className="relative z-10 font-mono text-mono-sm text-accent-soft">{tpl.price}</span>
                  </div>
                  <div className="h-6 rounded bg-elevated border border-border" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-title text-title-md text-ink">{tpl.name}</h3>
                    <span className="font-mono text-mono-sm text-ink-muted">{tpl.subtitle}</span>
                  </div>
                  <a
                    href={`${APP_URL}/samples/${tpl.skin}`}
                    className="font-label text-label-sm text-accent hover:text-accent-hover"
                  >
                    Preview
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Pricing */}
      <section id="pricing" className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-section flex flex-col gap-gutter-xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-accent uppercase">Pricing</span>
            <h2 className="font-headline text-display-md-mobile sm:text-display-md text-ink">Honest plans for every stage.</h2>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <div className="inline-flex items-center gap-1 p-1 bg-surface border border-border rounded">
              <button
                type="button"
                onClick={() => setInterval('monthly')}
                className={
                  interval === 'monthly'
                    ? 'min-h-10 px-3 rounded-sm bg-elevated text-ink border border-border font-label text-label-md'
                    : 'min-h-10 px-3 rounded-sm text-ink-muted hover:text-ink font-label text-label-md'
                }
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setInterval('annual')}
                className={
                  interval === 'annual'
                    ? 'min-h-10 px-3 rounded-sm bg-elevated text-ink border border-border font-label text-label-md inline-flex items-center gap-1.5'
                    : 'min-h-10 px-3 rounded-sm text-ink-muted hover:text-ink font-label text-label-md inline-flex items-center gap-1.5'
                }
              >
                <span>Annual</span>
                <span className="px-2 py-0.5 rounded-full bg-accent-soft text-on-accent-soft font-mono text-mono-sm">{annualSavingsLabel(region)}</span>
              </button>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-surface border border-border rounded">
              <button
                type="button"
                onClick={() => setRegion('IN')}
                className={
                  region === 'IN'
                    ? 'min-h-10 px-3 rounded-sm bg-elevated text-ink border border-border font-label text-label-md'
                    : 'min-h-10 px-3 rounded-sm text-ink-muted hover:text-ink font-label text-label-md'
                }
              >
                India (₹)
              </button>
              <button
                type="button"
                onClick={() => setRegion('GL')}
                className={
                  region === 'GL'
                    ? 'min-h-10 px-3 rounded-sm bg-elevated text-ink border border-border font-label text-label-md'
                    : 'min-h-10 px-3 rounded-sm text-ink-muted hover:text-ink font-label text-label-md'
                }
              >
                Global ($)
              </button>
            </div>
          </div>
        </div>

        {/* 3 Plan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {PRICING_PLANS.map((plan) => {
            const priceText = plan.price[region][interval];
            return (
              <article
                key={plan.key}
                className={
                  plan.highlight
                    ? 'bg-elevated border-2 border-accent rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-lg'
                    : 'bg-elevated border border-border rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-lg'
                }
              >
                <div className="flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between">
                    <h3 className="font-headline text-headline-md text-ink">{plan.name}</h3>
                    {plan.highlight ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-accent text-on-accent font-label text-label-sm">
                        {plan.badge}
                      </span>
                    ) : (
                      <span className="font-mono text-mono-sm text-ink-muted uppercase">{plan.badge}</span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-headline text-display-md text-ink tabular-nums">{priceText}</span>
                    {!plan.comingSoon && (
                      <span className="font-body text-body-sm text-ink-muted">{periodLabel}</span>
                    )}
                  </div>
                  <p className="font-body text-body-sm text-ink-muted">{plan.blurb}</p>
                  <ul className="flex flex-col gap-2.5 font-body text-body-sm text-ink">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <span
                          className={`material-symbols-outlined text-[18px] ${plan.highlight ? 'text-accent' : 'text-success'}`}
                          aria-hidden="true"
                        >
                          check
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                {plan.comingSoon ? (
                  <button
                    type="button"
                    onClick={() => setWaitlistJoined(true)}
                    disabled={waitlistJoined}
                    className="w-full min-h-11 inline-flex items-center justify-center rounded bg-surface border border-border font-label text-label-lg text-ink hover:bg-surface-hover transition-colors duration-state-change disabled:opacity-70"
                  >
                    {waitlistJoined ? 'Added to waitlist' : plan.cta}
                  </button>
                ) : (
                  <a
                    href={plan.highlight ? `${APP_URL}/dashboard/subscription` : `${APP_URL}/register`}
                    className={
                      plan.highlight
                        ? 'w-full min-h-11 inline-flex items-center justify-center rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change'
                        : 'w-full min-h-11 inline-flex items-center justify-center rounded bg-surface border border-border font-label text-label-lg text-ink hover:bg-surface-hover transition-colors duration-state-change'
                    }
                  >
                    {plan.cta}
                  </a>
                )}
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 px-gutter-md py-3 rounded-lg bg-surface border border-border text-center">
          <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">verified_user</span>
          <p className="font-body text-body-sm text-ink">
            <span className="font-medium">14-day money-back guarantee</span> on all paid plans. Switch tiers or cancel anytime in one click.
          </p>
        </div>

        {/* Grouped Comparison Table */}
        <div className="bg-elevated border border-border rounded-lg overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-border bg-surface">
            <h3 className="font-title text-title-md text-ink">Compare plans</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-border bg-surface/60">
                  <th scope="col" className="py-3 px-gutter-lg font-label text-label-sm text-ink-muted uppercase">Feature</th>
                  <th scope="col" className="py-3 px-gutter-md font-label text-label-sm text-ink uppercase text-center">Free</th>
                  <th scope="col" className="py-3 px-gutter-md font-label text-label-sm text-accent uppercase text-center">Pro</th>
                  <th scope="col" className="py-3 px-gutter-md font-label text-label-sm text-ink uppercase text-center">Business (Soon)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-body text-body-sm">
                {PRICING_COMPARISON_GROUPS.map((grp) => (
                  <>
                    <tr key={grp.group} className="bg-surface/40">
                      <td colSpan={4} className="py-2 px-gutter-lg font-mono text-mono-sm text-ink-muted uppercase">
                        {grp.group}
                      </td>
                    </tr>
                    {grp.rows.map((row) => (
                      <tr key={row.feature}>
                        <td className="py-3 px-gutter-lg text-ink">{row.feature}</td>
                        <ComparisonCell value={row.free} tone="success" />
                        <ComparisonCell value={row.pro} tone="accent" highlight />
                        <ComparisonCell value={row.business} tone="success" />
                      </tr>
                    ))}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 7. FAQ Accordion */}
      <section id="faq" className="border-t border-border bg-surface py-section">
        <div className="max-w-3xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-xs text-center items-center">
            <span className="font-mono text-mono-sm text-accent uppercase">FAQ</span>
            <h2 className="font-headline text-display-md-mobile sm:text-display-md text-ink">Common questions, plain answers.</h2>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {faqItems.map((item, idx) => {
              const expanded = openFaq === idx;
              return (
                <div key={item.q} className="bg-elevated border border-border rounded-lg overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpenFaq(expanded ? -1 : idx)}
                    className="w-full min-h-12 px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md text-left font-title text-title-md text-ink hover:bg-surface/40"
                  >
                    <span>{item.q}</span>
                    <span
                      className={`material-symbols-outlined text-[20px] text-ink-muted transition-transform duration-state-change ${expanded ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    >
                      expand_more
                    </span>
                  </button>
                  {expanded && (
                    <div className="px-gutter-lg pb-gutter-md font-body text-body-md text-ink-muted">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Final Dark CTA Band */}
      <section className="bg-contrast-panel text-on-contrast-panel py-section">
        <div className="max-w-4xl mx-auto px-gutter-md sm:px-gutter-lg text-center flex flex-col items-center gap-gutter-lg">
          <span className="font-mono text-mono-sm text-accent-soft uppercase">Start in two minutes</span>
          <h2 className="font-headline text-display-lg-mobile sm:text-display-lg text-on-contrast-panel text-balance">
            Ready for a calmer home for your work?
          </h2>
          <p className="font-body text-body-lg text-contrast-panel-muted max-w-xl">
            Claim your Blackfram handle today. Draft your page with AI, add your links and products, and publish when it feels right.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-gutter-sm">
            <a
              href={`${APP_URL}/register`}
              className="min-h-12 px-gutter-xl inline-flex items-center justify-center rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change"
            >
              Claim your page
            </a>
            <Link
              to="/pricing"
              className="min-h-12 px-gutter-xl inline-flex items-center justify-center rounded border border-[#332d25] text-on-contrast-panel font-label text-label-lg hover:bg-ink transition-colors duration-state-change"
            >
              View pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function ComparisonCell({
  value,
  tone,
  highlight = false,
}: {
  value: string | boolean;
  tone: 'success' | 'accent';
  highlight?: boolean;
}) {
  if (typeof value === 'boolean') {
    if (!value) {
      return <td className="py-3 px-gutter-md text-ink-muted text-center">—</td>;
    }
    return (
      <td className="py-3 px-gutter-md text-center">
        <span
          className={`material-symbols-outlined text-[18px] ${tone === 'accent' ? 'text-accent' : 'text-success'}`}
          aria-label="Included"
        >
          check
        </span>
      </td>
    );
  }
  return (
    <td className={`py-3 px-gutter-md text-center tabular-nums ${highlight ? 'text-ink font-medium' : 'text-ink-muted'}`}>
      {value}
    </td>
  );
}
