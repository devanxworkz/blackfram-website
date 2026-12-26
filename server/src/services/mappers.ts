import type { ContentRow, LinkRow, ProductRow, ProfileRow } from './types.js';

export function toProfileDto(p: ProfileRow) {
  return {
    id: p.id,
    username: p.username,
    displayName: p.display_name,
    bio: p.bio,
    avatarUrl: p.avatar_url,
    whatsappNumber: p.whatsapp_number,
    upiId: p.upi_id,
    upiQrUrl: p.upi_qr_url,
    metaTitle: p.meta_title,
    metaDescription: p.meta_description,
    theme: p.theme,
    appearance: p.appearance ?? null,
    country: p.country ?? null,
    preferredLanguage: p.preferred_language ?? 'en',
    categoryType: p.category_type ?? 'creator',
    niche: p.niche ?? null,
    primaryGoal: p.primary_goal ?? null,
    headline: p.headline ?? null,
    intro: p.intro ?? null,
    sectionsConfig: p.sections_config ?? null,
    hideBranding: Boolean(p.hide_branding),
    onboardingCompletedAt: p.onboarding_completed_at ?? null,
    isPublished: p.is_published,
    publishedAt: p.published_at,
    updatedAt: p.updated_at,
  };
}

export function toLinkDto(l: LinkRow) {
  return {
    id: l.id,
    title: l.title,
    url: l.url,
    icon: l.icon,
    description: l.description ?? '',
    thumbnailUrl: l.thumbnail_url ?? null,
    isFeatured: Boolean(l.is_featured),
    startsAt: l.starts_at ?? null,
    endsAt: l.ends_at ?? null,
    position: l.position,
    isActive: l.is_active,
    clickCount: Number(l.click_count ?? 0),
  };
}

export function toProductDto(p: ProductRow) {
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    imageUrl: p.image_url,
    pricePaise: p.price_paise === null ? null : Number(p.price_paise),
    currency: p.currency,
    destinationUrl: p.destination_url,
    productType: p.product_type ?? 'digital',
    category: p.category ?? null,
    ctaLabel: p.cta_label ?? 'View',
    clickCount: Number(p.click_count ?? 0),
    position: p.position,
    isActive: p.is_active,
  };
}

export function toContentDto(c: ContentRow) {
  return {
    id: c.id,
    contentType: c.content_type,
    title: c.title,
    description: c.description,
    url: c.url,
    thumbnailUrl: c.thumbnail_url,
    position: c.position,
    isActive: c.is_active,
    clickCount: Number(c.click_count ?? 0),
  };
}
