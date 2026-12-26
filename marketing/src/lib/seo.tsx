import { createContext, useContext, useEffect, type ReactNode } from 'react';

export const SITE_URL = 'https://blackfram.com';
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image-1200x630.png`;

export interface SeoMetadata {
  title: string;
  description: string;
  path: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
}

interface SeoCollector {
  current?: SeoMetadata;
}

const SeoContext = createContext<SeoCollector | null>(null);

export function SeoProvider({
  collector,
  children,
}: {
  collector?: SeoCollector;
  children: ReactNode;
}) {
  return <SeoContext.Provider value={collector ?? null}>{children}</SeoContext.Provider>;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function useSeo(meta: SeoMetadata) {
  const collector = useContext(SeoContext);
  if (collector) {
    collector.current = meta;
  }

  useEffect(() => {
    const canonical = `${SITE_URL}${meta.path === '/' ? '/' : meta.path}`;
    const ogImage = meta.ogImage ?? DEFAULT_OG_IMAGE;

    document.title = meta.title;
    upsertCanonical(canonical);
    upsertMeta('name', 'description', meta.description);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:type', meta.ogType ?? 'website');
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', ogImage);
  }, [meta.description, meta.ogImage, meta.ogType, meta.path, meta.title]);
}

function escHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function renderSeoHeadTags(meta?: SeoMetadata): string {
  const m: SeoMetadata = meta ?? {
    title: 'BLACKFRAM — Everything you create. One link.',
    description:
      'BLACKFRAM is the link-in-bio, creator storefront, and live Media Kit for Indian and global creators. Free forever plan with UPI & WhatsApp.',
    path: '/',
  };
  const canonical = `${SITE_URL}${m.path === '/' ? '/' : m.path}`;
  const ogImage = m.ogImage ?? DEFAULT_OG_IMAGE;

  return [
    `<title>${escHtml(m.title)}</title>`,
    `<meta name="description" content="${escHtml(m.description)}" />`,
    `<link rel="canonical" href="${escHtml(canonical)}" />`,
    `<meta property="og:title" content="${escHtml(m.title)}" />`,
    `<meta property="og:description" content="${escHtml(m.description)}" />`,
    `<meta property="og:type" content="${escHtml(m.ogType ?? 'website')}" />`,
    `<meta property="og:url" content="${escHtml(canonical)}" />`,
    `<meta property="og:image" content="${escHtml(ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escHtml(m.title)}" />`,
    `<meta name="twitter:description" content="${escHtml(m.description)}" />`,
    `<meta name="twitter:image" content="${escHtml(ogImage)}" />`,
  ].join('\n    ');
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
