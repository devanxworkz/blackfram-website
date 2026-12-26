import type { PublicViewData } from '../components/PublicView';
import type { LinkItem, ProductItem, Profile } from './types';

export interface ContentPreviewItem {
  id: string;
  contentType: string;
  title: string;
  description: string;
  url: string;
  thumbnailUrl: string | null;
  isActive: boolean;
}

export interface BuildPreviewParams {
  profile: Profile | null;
  links?: LinkItem[];
  products?: ProductItem[];
  content?: ContentPreviewItem[];
  overrides?: Partial<PublicViewData>;
}

/**
 * Builds a consistent PublicViewData object from profile + items so all
 * dashboard previews (PageEditor, MyPage, PreviewPublish, Appearance)
 * match the live /u/:username page.
 */
export function buildPreviewData({
  profile,
  links = [],
  products = [],
  content = [],
  overrides = {},
}: BuildPreviewParams): PublicViewData {
  const activeLinks = links.filter((l) => l.isActive).map((l) => ({
    id: l.id,
    title: l.title,
    url: l.url,
    icon: l.icon,
    description: l.description,
    thumbnailUrl: l.thumbnailUrl,
    isFeatured: l.isFeatured,
  }));

  const activeContent = content.filter((c) => c.isActive).map((c) => ({
    id: c.id,
    contentType: c.contentType,
    title: c.title,
    description: c.description,
    url: c.url,
    thumbnailUrl: c.thumbnailUrl,
  }));

  const activeProducts = products.filter((p) => p.isActive).map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    imageUrl: p.imageUrl,
    pricePaise: p.pricePaise,
    currency: p.currency,
    category: p.category ?? null,
    ctaLabel: p.ctaLabel,
    destinationUrl: p.destinationUrl,
  }));

  return {
    username: profile?.username,
    displayName: profile?.displayName ?? 'Your name',
    headline: profile?.headline ?? null,
    bio: profile?.bio ?? '',
    intro: profile?.intro ?? null,
    hideBranding: Boolean(profile?.hideBranding),
    sectionsConfig: profile?.sectionsConfig ?? null,
    avatarUrl: profile?.avatarUrl ?? null,
    whatsappNumber: profile?.whatsappNumber ?? null,
    upiId: profile?.upiId ?? null,
    upiQrUrl: profile?.upiQrUrl ?? null,
    appearance: profile?.appearance ?? null,
    theme: profile?.theme ?? { themeKey: 'saffron', layout: 'classic', accent: '#c2410c' },
    links: activeLinks,
    content: activeContent,
    products: activeProducts,
    ...overrides,
  };
}
