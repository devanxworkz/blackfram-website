import { config } from '../config.js';
import { getDb } from '../db/index.js';

function escapeAttr(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export interface CreatorSeoMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  imageUrl: string | null;
}

export async function getCreatorSeoMeta(username: string, isMediaKit = false): Promise<CreatorSeoMeta | null> {
  const db = await getDb();
  const { rows } = await db.query<{
    username: string;
    display_name: string;
    bio: string;
    avatar_url: string | null;
    meta_title: string | null;
    meta_description: string | null;
  }>(
    'select username, display_name, bio, avatar_url, meta_title, meta_description from public_pages where lower(username) = lower($1)',
    [username],
  );
  const p = rows[0];
  if (!p) return null;

  const baseTitle = p.meta_title || `${p.display_name} (@${p.username})`;
  const title = isMediaKit ? `${p.display_name} · Media Kit` : baseTitle;
  const description = p.meta_description || p.bio || `Check out ${p.display_name}'s links, content, and products.`;
  const canonicalUrl = isMediaKit
    ? `${config.publicBaseUrl}/u/${p.username}/media-kit`
    : `${config.publicBaseUrl}/u/${p.username}`;

  const rawImage = p.avatar_url?.trim() || '/og-image-1200x630.png';
  const absoluteImage = /^https?:\/\//i.test(rawImage)
    ? rawImage
    : `${config.publicBaseUrl.replace(/\/$/, '')}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`;

  return {
    title,
    description,
    canonicalUrl,
    imageUrl: absoluteImage,
  };
}

export function injectSeoIntoHtml(html: string, meta: CreatorSeoMeta): string {
  const tags = [
    `<title>${escapeAttr(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    `<link rel="canonical" href="${escapeAttr(meta.canonicalUrl)}" />`,
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(meta.canonicalUrl)}" />`,
    ...(meta.imageUrl ? [`<meta property="og:image" content="${escapeAttr(meta.imageUrl)}" />`] : []),
    `<meta name="twitter:card" content="${meta.imageUrl ? 'summary_large_image' : 'summary'}" />`,
    ...(meta.imageUrl ? [`<meta name="twitter:image" content="${escapeAttr(meta.imageUrl)}" />`] : []),
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
  ].join('\n    ');

  const withoutTitle = html.replace(/<title>[\s\S]*?<\/title>/i, '');
  return withoutTitle.replace('</head>', `    ${tags}\n  </head>`);
}

export async function generateSitemapXml(): Promise<string> {
  const db = await getDb();
  const { rows } = await db.query<{ username: string; updated_at: Date | string }>(
    'select username, updated_at from profiles where is_published = true order by updated_at desc limit 5000',
  );
  const staticPaths = [
    '/',
    '/features',
    '/pricing',
    '/about',
    '/contact',
    '/terms',
    '/privacy',
    '/refund-policy',
    '/shipping-policy',
  ];
  const urls = [
    ...staticPaths.map((p) => `<url><loc>${escapeAttr(`${config.publicBaseUrl}${p}`)}</loc></url>`),
    ...rows.map((r) => {
      const lastmod = new Date(r.updated_at).toISOString().slice(0, 10);
      return `<url><loc>${escapeAttr(`${config.publicBaseUrl}/u/${r.username}`)}</loc><lastmod>${lastmod}</lastmod></url>`;
    }),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
}
