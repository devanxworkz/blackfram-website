import { migrate } from './migrate.js';
import { closeDb, getDb } from './index.js';
import { createAccount, findTenantByOwner, findUserByEmail } from '../services/account.js';
import { createLink } from '../services/links.js';
import { createProduct } from '../services/products.js';
import { setPublished, updateProfile, updateTheme } from '../services/profile.js';
import { upsertMediaKit } from '../services/mediakit.js';

if (process.env.NODE_ENV === 'production') {
  console.error('[seed:demo] Refusing to run when NODE_ENV=production');
  process.exit(1);
}

interface StitchDemoCreator {
  email: string;
  password: string;
  username: string;
  displayName: string;
  bio: string;
  niche: string;
  country: string;
  themeKey: 'saffron' | 'indigo' | 'emerald' | 'midnight' | 'rose';
  layout: 'classic' | 'grid' | 'feature';
  accent: string;
  links: { title: string; url: string; icon: string; description?: string; isFeatured?: boolean }[];
  products: { title: string; description: string; pricePaise: number; currency: 'INR' | 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD'; destinationUrl: string; ctaLabel: string }[];
  mediaKit: {
    headline: string;
    summary: string;
    pastBrands: string[];
    audienceStats: { platform: string; metric: string; value: string; source: 'manual' | 'verified' }[];
    services: { title: string; description: string; rate: string }[];
    contactEmail: string;
  };
}

const STITCH_DEMOS: StitchDemoCreator[] = [
  {
    email: 'ananya@blackfram.demo',
    password: 'Demo@12345',
    username: 'ananya',
    displayName: 'Ananya Rao',
    bio: '35mm travel diaries from Kyoto to Kochi. Presets, independent zines, and brand storytelling.',
    niche: 'photographer',
    country: 'IN',
    themeKey: 'saffron',
    layout: 'classic',
    accent: '#c2410c',
    links: [
      { title: 'Instagram', url: 'https://instagram.com/ananyarao.film', icon: 'instagram' },
      { title: 'YouTube', url: 'https://youtube.com/@ananyadiaries', icon: 'youtube' },
      { title: 'YouTube: 35mm Travel Diaries', url: 'https://youtube.com/@ananyadiaries', icon: 'youtube', description: 'New slow-travel film essays every Friday', isFeatured: true },
      { title: '1:1 Portfolio Review Sessions', url: 'https://cal.com/ananya/review', icon: 'calendar', description: '45-min feedback call on sequencing & color' },
      { title: 'My 2026 Camera & Film Kit', url: 'https://blackfram.com/u/ananya', icon: 'camera', description: 'Rangefinders, lenses, and Portra 400 workflow' },
    ],
    products: [
      {
        title: 'Warm Film Presets',
        description: '12 Lightroom profiles tuned for analog film tones.',
        pricePaise: 79900,
        currency: 'INR',
        destinationUrl: 'https://blackfram.com/u/ananya',
        ctaLabel: 'Buy',
      },
      {
        title: 'Creator Field Zine',
        description: 'Printed 48-page travel photography zine.',
        pricePaise: 1200,
        currency: 'USD',
        destinationUrl: 'https://blackfram.com/u/ananya',
        ctaLabel: 'Buy',
      },
    ],
    mediaKit: {
      headline: 'Travel, Analog Film & Visual Storytelling · Bengaluru, India',
      summary: 'Documenting slow travel, coastal light, and analog photography across India and Japan.',
      pastBrands: ['Fujifilm India', 'Peak Design', 'Airbnb', 'Moment'],
      audienceStats: [
        { platform: 'Instagram', metric: 'Followers', value: '64.2K', source: 'manual' },
        { platform: 'YouTube', metric: 'Subscribers', value: '28.5K', source: 'manual' },
        { platform: 'Top Markets', metric: 'IN · US', value: '68% · 16%', source: 'manual' },
      ],
      services: [
        { title: 'Instagram Reel + 3 Stories', description: 'Dedicated travel or gear story', rate: '₹35,000' },
        { title: 'YouTube Film Integration', description: '60-90s mid-roll integration', rate: '₹55,000' },
      ],
      contactEmail: 'collabs@ananyarao.in',
    },
  },
  {
    email: 'vikram@blackfram.demo',
    password: 'Demo@12345',
    username: 'vikramfit',
    displayName: 'Vikram Nair',
    bio: 'Strength, kettlebells & joint mobility. Science-backed 12-week programs.',
    niche: 'coach',
    country: 'IN',
    themeKey: 'emerald',
    layout: 'classic',
    accent: '#1f6b45',
    links: [
      { title: 'Instagram', url: 'https://instagram.com/vikramfit', icon: 'instagram' },
      { title: 'YouTube', url: 'https://youtube.com/@vikramfit', icon: 'youtube' },
      { title: 'Morning 15-min Hip Flow', url: 'https://youtube.com/@vikramfit', icon: 'play-circle', isFeatured: true },
      { title: 'Apply for 1:1 coaching', url: 'https://cal.com/vikramfit', icon: 'calendar' },
    ],
    products: [
      {
        title: '12-Week Kettlebell & Mobility',
        description: 'Structured video + PDF strength progression.',
        pricePaise: 149900,
        currency: 'INR',
        destinationUrl: 'https://blackfram.com/u/vikramfit',
        ctaLabel: 'Join program',
      },
    ],
    mediaKit: {
      headline: 'Strength & Mobility Coach · Mumbai',
      summary: 'Practical kettlebell and mobility training for busy professionals.',
      pastBrands: ['Nike India', 'Decathlon'],
      audienceStats: [
        { platform: 'Instagram', metric: 'Followers', value: '48K', source: 'manual' },
      ],
      services: [
        { title: 'Form Check & Reel Partnership', description: 'Educational fitness reel', rate: '₹28,000' },
      ],
      contactEmail: 'coach@vikramfit.in',
    },
  },
  {
    email: 'meera@blackfram.demo',
    password: 'Demo@12345',
    username: 'meeraaudio',
    displayName: 'Meera Sen',
    bio: 'Indie producer & sound designer. Monsoon Tapes EP out now.',
    niche: 'musician',
    country: 'IN',
    themeKey: 'midnight',
    layout: 'classic',
    accent: '#e2571b',
    links: [
      { title: 'Spotify', url: 'https://open.spotify.com/', icon: 'spotify' },
      { title: 'YouTube', url: 'https://youtube.com/@meeraaudio', icon: 'youtube' },
      { title: 'Live from Indiranagar Studio', url: 'https://youtube.com/@meeraaudio', icon: 'headphones', isFeatured: true },
      { title: 'Download Sample Pack Vol. 2', url: 'https://blackfram.com/u/meeraaudio', icon: 'music' },
    ],
    products: [
      {
        title: 'Monsoon Tapes — Limited Vinyl',
        description: '180g pressing + digital lossless download.',
        pricePaise: 120000,
        currency: 'INR',
        destinationUrl: 'https://blackfram.com/u/meeraaudio',
        ctaLabel: 'Order vinyl',
      },
    ],
    mediaKit: {
      headline: 'Indie Producer & Sound Designer · Bengaluru',
      summary: 'Analog synths, field recordings, and live studio sessions.',
      pastBrands: ['Ableton', 'Roland India'],
      audienceStats: [
        { platform: 'Spotify', metric: 'Monthly Listeners', value: '32K', source: 'manual' },
      ],
      services: [
        { title: 'Custom Brand Soundscape', description: 'Original 30-60s score', rate: '₹40,000' },
      ],
      contactEmail: 'booking@meeraaudio.in',
    },
  },
  {
    email: 'kabir@blackfram.demo',
    password: 'Demo@12345',
    username: 'kabircooks',
    displayName: 'Kabir Kapoor',
    bio: 'Regional Indian recipes, Sunday tiffins, and coastal pantry stories.',
    niche: 'instagram',
    country: 'IN',
    themeKey: 'saffron',
    layout: 'classic',
    accent: '#c2410c',
    links: [
      { title: 'Instagram', url: 'https://instagram.com/kabircooks', icon: 'instagram' },
      { title: 'YouTube', url: 'https://youtube.com/@kabircooks', icon: 'youtube' },
      { title: '20-Min Mustard Fish Curry', url: 'https://youtube.com/@kabircooks', icon: 'play-circle', isFeatured: true },
      { title: 'Join weekly recipe letters', url: 'https://blackfram.com/u/kabircooks', icon: 'mail' },
    ],
    products: [
      {
        title: 'The Sunday Tiffin Pantry Guide',
        description: '40-page illustrated digital cookbook.',
        pricePaise: 49900,
        currency: 'INR',
        destinationUrl: 'https://blackfram.com/u/kabircooks',
        ctaLabel: 'Get cookbook',
      },
    ],
    mediaKit: {
      headline: 'Regional Recipes & Food Storytelling · Kolkata',
      summary: 'Documenting heritage kitchens and weeknight coastal cooking.',
      pastBrands: ['Stahl Kitchens', 'Zomato'],
      audienceStats: [
        { platform: 'Instagram', metric: 'Followers', value: '82K', source: 'manual' },
      ],
      services: [
        { title: 'Recipe Reel + Story Set', description: 'Full kitchen integration', rate: '₹32,000' },
      ],
      contactEmail: 'hello@kabircooks.in',
    },
  },
];

const db = await getDb();
console.log(`[seed:demo] database backend: ${db.kind}`);
await migrate();

for (const item of STITCH_DEMOS) {
  const existing = await findUserByEmail(item.email);
  if (existing) {
    console.log(`[seed:demo] skipping existing @${item.username}`);
    continue;
  }
  const { user } = await createAccount({
    email: item.email,
    password: item.password,
    displayName: item.displayName,
    username: item.username,
  });
  await db.query('UPDATE users SET email_verified_at = now() WHERE id = $1', [user.id]);
  const resolvedTenant = await findTenantByOwner(user.id);
  if (!resolvedTenant) continue;

  await updateProfile(resolvedTenant.id, {
    displayName: item.displayName,
    bio: item.bio,
    avatarUrl: null,
    whatsappNumber: null,
    upiId: null,
    upiQrUrl: null,
    metaTitle: `${item.displayName} — Blackfram`,
    metaDescription: item.bio.slice(0, 155),
  });
  await db.query('UPDATE profiles SET niche = $1, country = $2 WHERE tenant_id = $3', [
    item.niche,
    item.country,
    resolvedTenant.id,
  ]);
  await updateTheme(resolvedTenant.id, {
    themeKey: item.themeKey,
    layout: item.layout,
    accent: item.accent,
  });
  for (const link of item.links) {
    await createLink(resolvedTenant.id, link);
  }
  for (const prod of item.products) {
    await createProduct(resolvedTenant.id, prod);
  }
  await upsertMediaKit(resolvedTenant.id, {
    ...item.mediaKit,
    isPublished: true,
  });
  await setPublished(resolvedTenant.id, true);
  console.log(`[seed:demo] seeded @${item.username} (${item.email})`);
}

await closeDb();
console.log('[seed:demo] done');
