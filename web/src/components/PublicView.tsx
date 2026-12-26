import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { LinkIcon, socialIconFor, type SocialIconKey } from './LinkIcon';
import { BrandLogo } from './Brand';
import { LegalFooter } from './LegalFooter';
import { formatMoney, upiLink, whatsappLink } from '../lib/format';
import {
  FONT_STACKS,
  PUBLIC_SKIN_META,
  TEMPLATES,
  ensureContrast,
  ensureContrastAll,
  isSafeHttpUrl,
  normalizeAppearance,
  resolvePublicSkin,
  withAlpha,
  type ColorMode,
} from '../lib/appearance';
import type { Layout, ThemeKey } from '../lib/types';

export interface PublicViewData {
  username?: string;
  displayName: string;
  bio: string;
  headline?: string | null;
  intro?: string | null;
  hideBranding?: boolean;
  allowMediaKit?: boolean;
  sectionsConfig?: { key: string; label: string; visible: boolean }[] | null;
  avatarUrl: string | null;
  whatsappNumber: string | null;
  upiId: string | null;
  upiQrUrl: string | null;
  theme: { themeKey: ThemeKey; layout: Layout; accent: string };
  appearance?: unknown;
  links: {
    id: string;
    title: string;
    url: string;
    icon: string;
    description?: string;
    thumbnailUrl?: string | null;
    isFeatured?: boolean;
  }[];
  content?: {
    id: string;
    contentType: string;
    title: string;
    description: string;
    url: string;
    thumbnailUrl: string | null;
  }[];
  products: {
    id: string;
    title: string;
    description: string;
    imageUrl: string | null;
    pricePaise: number | null;
    currency: string;
    category?: string | null;
    destinationUrl: string;
    ctaLabel?: string;
  }[];
}

interface Props {
  data: PublicViewData;
  onLinkClick?: (linkId: string) => void;
  onProductClick?: (productId: string) => void;
  onOpenEnquiry?: () => void;
  onOpenNewsletter?: () => void;
  onOpenReport?: () => void;
  /** Editor / preview-pub / landing phone previews are boxed. */
  compact?: boolean;
  /** Override colorMode (e.g. ?mode=dark on /samples/*). */
  forceColorMode?: ColorMode;
  /** Non-interactive sample mode (disables external navigation & form submission). */
  sampleMode?: boolean;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'B';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

function SafeImage({
  src,
  alt,
  className,
  style,
  width,
  height,
  priority = false,
  fallback,
}: {
  src: string | null | undefined;
  alt: string;
  className: string;
  style?: CSSProperties;
  width?: number;
  height?: number;
  priority?: boolean;
  fallback: ReactNode;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed || (!src.startsWith('/') && !isSafeHttpUrl(src))) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      style={style}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function useSystemDark(): boolean {
  const [dark, setDark] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setDark(e.matches);
    setDark(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return dark;
}

export function PublicView({
  data,
  onLinkClick,
  onProductClick,
  onOpenEnquiry,
  onOpenNewsletter,
  onOpenReport,
  compact = false,
  forceColorMode,
  sampleMode = false,
}: Props) {
  const a = normalizeAppearance(data.appearance, {
    themeKey: data.theme.themeKey,
    accent: data.theme.accent,
  });

  const systemDark = useSystemDark();
  const effectiveMode = forceColorMode ?? a.colorMode ?? 'light';
  const isDark = effectiveMode === 'dark' || (effectiveMode === 'auto' && systemDark);

  const skin = resolvePublicSkin(a.template);
  const skinMeta = PUBLIC_SKIN_META[skin];

  const isLegacyPreset = !['photographer', 'coach', 'musician', 'food-creator'].includes(a.template);
  const tplDefaults = TEMPLATES.find((t) => t.key === a.template)?.defaults;

  const hasCustomBg =
    isLegacyPreset ||
    (tplDefaults
      ? a.background.kind !== tplDefaults.background.kind ||
        a.background.color !== tplDefaults.background.color ||
        a.background.gradientFrom !== tplDefaults.background.gradientFrom ||
        a.background.gradientTo !== tplDefaults.background.gradientTo ||
        a.background.gradientAngle !== tplDefaults.background.gradientAngle ||
        a.background.imageUrl !== tplDefaults.background.imageUrl
      : false);

  const hasCustomFont =
    isLegacyPreset || (tplDefaults ? a.typography.font !== tplDefaults.typography.font : false);
  const hasCustomHeadingColor =
    isLegacyPreset ||
    (tplDefaults ? a.typography.headingColor !== tplDefaults.typography.headingColor : false);
  const hasCustomBodyColor =
    isLegacyPreset ||
    (tplDefaults ? a.typography.bodyColor !== tplDefaults.typography.bodyColor : false);
  const hasCustomHeadingScale =
    isLegacyPreset ||
    (tplDefaults ? a.typography.headingScale !== tplDefaults.typography.headingScale : false);

  const hasCustomAvatar =
    isLegacyPreset ||
    (tplDefaults
      ? a.avatar.size !== tplDefaults.avatar.size ||
        a.avatar.shape !== tplDefaults.avatar.shape ||
        a.avatar.align !== tplDefaults.avatar.align
      : false);

  const hasCustomButton =
    isLegacyPreset ||
    (tplDefaults
      ? a.button.color !== tplDefaults.button.color ||
        a.button.textColor !== tplDefaults.button.textColor ||
        a.button.shape !== tplDefaults.button.shape ||
        a.button.border !== tplDefaults.button.border ||
        a.button.shadow !== tplDefaults.button.shadow ||
        a.button.gap !== tplDefaults.button.gap
      : false);

  const hasCustomSection =
    isLegacyPreset ||
    (tplDefaults
      ? a.section.surface !== tplDefaults.section.surface ||
        a.section.radius !== tplDefaults.section.radius ||
        a.section.padding !== tplDefaults.section.padding ||
        a.section.gap !== tplDefaults.section.gap
      : false);

  const effectivePageBg = hasCustomBg
    ? a.background.kind === 'gradient'
      ? a.background.gradientFrom
      : a.background.color
    : isDark
      ? '#14110d'
      : '#fbf8f3';

  const rootStyle: CSSProperties = {
    ...(hasCustomFont ? { fontFamily: FONT_STACKS[a.typography.font] } : {}),
    ...(hasCustomBg
      ? a.background.kind === 'image' &&
        (a.background.imageUrl.startsWith('/') || isSafeHttpUrl(a.background.imageUrl))
        ? {
            backgroundColor: a.background.color,
            backgroundImage: `url("${a.background.imageUrl}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }
        : a.background.kind === 'gradient'
          ? {
              backgroundColor: a.background.gradientFrom,
              backgroundImage: `linear-gradient(${a.background.gradientAngle}deg, ${a.background.gradientFrom}, ${a.background.gradientTo})`,
            }
          : { backgroundColor: a.background.color }
      : {}),
  };

  const resolvedHeadingColor = hasCustomHeadingColor
    ? ensureContrastAll(a.typography.headingColor, [effectivePageBg, a.section.surface], 4.5)
    : undefined;
  const resolvedBodyColor = hasCustomBodyColor
    ? ensureContrastAll(a.typography.bodyColor, [effectivePageBg, a.section.surface], 4.5)
    : undefined;

  const avatarRadiusClass = hasCustomAvatar
    ? a.avatar.shape === 'square'
      ? 'rounded-none'
      : a.avatar.shape === 'rounded'
        ? 'rounded-2xl'
        : 'rounded-full'
    : 'rounded-full';

  const avatarSizePx = hasCustomAvatar
    ? compact
      ? Math.round(a.avatar.size * 0.8)
      : a.avatar.size
    : undefined;

  const resolvedButtonText = hasCustomButton
    ? ensureContrast(a.button.textColor, a.button.color, 4.5)
    : undefined;

  const customButtonStyle: CSSProperties | undefined = hasCustomButton
    ? {
        backgroundColor: a.button.color,
        color: resolvedButtonText,
        borderRadius:
          a.button.shape === 'pill' ? '9999px' : a.button.shape === 'square' ? '4px' : '12px',
        border:
          a.button.border === 'strong'
            ? `2px solid ${withAlpha(resolvedButtonText!, 0.35)}`
            : a.button.border === 'thin'
              ? `1px solid ${withAlpha(resolvedButtonText!, 0.18)}`
              : 'none',
        boxShadow:
          a.button.shadow === 'bold'
            ? '0 8px 20px -4px rgba(0, 0, 0, 0.22)'
            : a.button.shadow === 'soft'
              ? '0 2px 10px -2px rgba(0, 0, 0, 0.08)'
              : 'none',
      }
    : undefined;

  const customCardStyle: CSSProperties | undefined = hasCustomSection
    ? {
        ...(a.section.surface ? { backgroundColor: a.section.surface } : {}),
        borderRadius: `${a.section.radius}px`,
      }
    : undefined;

  const customSectionPadStyle: CSSProperties | undefined = hasCustomSection
    ? { padding: `${a.section.padding}px` }
    : undefined;

  const linkLayout = data.theme.layout ?? 'classic';

  const productAspectClass =
    a.products.aspect === 'portrait'
      ? 'aspect-[3/4]'
      : a.products.aspect === 'landscape'
        ? 'aspect-[4/3]'
        : 'aspect-square';

  const productCardStyle: CSSProperties = {
    ...(customCardStyle ?? {}),
    ...(a.products.card === 'outlined'
      ? { backgroundColor: 'transparent', boxShadow: 'none' }
      : a.products.card === 'soft'
        ? { boxShadow: '0 4px 14px -2px rgba(0, 0, 0, 0.10)' }
        : { boxShadow: 'none' }),
  };

  const sectionVisible = (key: string) => {
    if (!data.sectionsConfig || data.sectionsConfig.length === 0) return true;
    const found = data.sectionsConfig.find((s) => s.key === key);
    return found ? found.visible : true;
  };

  const hasSectionOrder = Boolean(data.sectionsConfig && data.sectionsConfig.length > 0);
  const sectionOrder = (key: string): number | undefined => {
    if (!data.sectionsConfig || data.sectionsConfig.length === 0) return undefined;
    const idx = data.sectionsConfig.findIndex((s) => s.key === key);
    return idx >= 0 ? idx : 99;
  };

  const wa = whatsappLink(data.whatsappNumber, `Hi ${data.displayName}, I found your Blackfram page.`);
  const upi = upiLink(data.upiId, data.displayName);

  const classified = data.links.map((link) => ({ link, social: socialIconFor(link) }));
  const socialLinks = classified.filter(
    (c): c is { link: PublicViewData['links'][number]; social: SocialIconKey } => c.social !== null,
  );
  const nonSocialLinks = classified.filter((c) => c.social === null).map((c) => c.link);

  const featuredLink = nonSocialLinks.find((l) => l.isFeatured) ?? null;
  const standardLinks = nonSocialLinks.filter((l) => l.id !== featuredLink?.id);

  const contentItems = data.content ?? [];
  const primaryContent = contentItems[0] ?? null;
  const extraContent = contentItems.slice(1);

  const subtitle =
    data.headline?.trim() ||
    (data.username ? `@${data.username} · ${skinMeta.label}` : skinMeta.label);

  const [enquirySent, setEnquirySent] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const productCategories = Array.from(
    new Set(
      data.products
        .map((p) => p.category?.trim())
        .filter((c): c is string => Boolean(c)),
    ),
  );
  const activeCategory =
    selectedCategory !== 'All' && productCategories.includes(selectedCategory)
      ? selectedCategory
      : 'All';
  const visibleProducts =
    activeCategory === 'All'
      ? data.products
      : data.products.filter((p) => p.category?.trim() === activeCategory);

  const wrapLinkProps = (href: string, onClick?: () => void) =>
    sampleMode
      ? {
          href: '#sample',
          onClick: (e: React.MouseEvent) => {
            e.preventDefault();
          },
        }
      : {
          href: isSafeHttpUrl(href) || href.startsWith('/') || href.startsWith('#') ? href : '#invalid',
          target: isSafeHttpUrl(href) ? '_blank' : undefined,
          rel: isSafeHttpUrl(href) ? 'noopener noreferrer' : undefined,
          onClick,
        };

  return (
    <div
      data-public-view
      data-skin={skin}
      data-color-mode={isDark ? 'dark' : 'light'}
      style={rootStyle}
      className={`${isDark ? 'dark ' : ''}bg-bg text-on-bg font-body antialiased ${
        compact ? 'rounded-2xl overflow-hidden' : 'min-h-screen'
      }`}
    >
      <div
        style={hasCustomSection ? { gap: `${a.section.gap}px` } : undefined}
        className={`w-full max-w-xl mx-auto ${
          compact ? 'px-4 py-5 flex flex-col gap-4' : 'px-gutter-md py-gutter-lg flex flex-col gap-gutter-lg'
        }`}
      >
        {/* Hero */}
        {(sectionVisible('hero') || ((socialLinks.length > 0 || Boolean(wa)) && sectionVisible('socials'))) && (
        <header
          style={hasSectionOrder ? { order: sectionOrder('hero') } : undefined}
          className={`bf-stagger flex flex-col ${
            hasCustomAvatar && a.avatar.align === 'left'
              ? 'items-start text-left'
              : 'items-center text-center'
          } gap-gutter-sm pt-gutter-sm`}
        >
          {sectionVisible('hero') && (
            <>
              <div className="relative inline-block">
            <SafeImage
              src={data.avatarUrl}
              alt={`${data.displayName} portrait`}
              width={avatarSizePx ?? 112}
              height={avatarSizePx ?? 112}
              style={avatarSizePx ? { width: avatarSizePx, height: avatarSizePx } : undefined}
              priority
              className={`${
                hasCustomAvatar ? '' : compact ? 'w-20 h-20' : 'w-28 h-28'
              } ${avatarRadiusClass} object-cover ring-2 ring-accent ring-offset-2 ring-offset-bg`}
              fallback={
                <div
                  aria-label={`${data.displayName} avatar`}
                  style={avatarSizePx ? { width: avatarSizePx, height: avatarSizePx } : undefined}
                  className={`${
                    hasCustomAvatar
                      ? 'text-headline-md'
                      : compact
                        ? 'w-20 h-20 text-headline-md'
                        : 'w-28 h-28 text-display-md-mobile'
                  } ${avatarRadiusClass} bg-surface border border-border text-ink font-headline flex items-center justify-center ring-2 ring-accent ring-offset-2 ring-offset-bg select-none`}
                >
                  {initialsOf(data.displayName || 'Creator')}
                </div>
              }
            />
            <span
              aria-label="Verified creator"
              className="absolute bottom-0.5 right-0.5 w-7 h-7 rounded-full bg-accent text-on-accent border-2 border-bg flex items-center justify-center"
            >
              <span
                className="material-symbols-outlined text-[15px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                verified
              </span>
            </span>
          </div>

          <div className="flex flex-col gap-1 pt-gutter-xs">
            <h1
              style={{
                ...(resolvedHeadingColor ? { color: resolvedHeadingColor } : {}),
                ...(hasCustomHeadingScale
                  ? { fontSize: `${(compact ? 1.5 : 1.875) * a.typography.headingScale}rem` }
                  : {}),
              }}
              className="font-headline text-display-lg-mobile text-ink text-balance"
            >
              {data.displayName || 'Creator'}
            </h1>
            <p
              style={resolvedBodyColor ? { color: resolvedBodyColor } : undefined}
              className="font-mono text-mono-sm text-ink-muted uppercase"
            >
              {subtitle}
            </p>
          </div>

          {data.bio && (
            <p
              style={resolvedBodyColor ? { color: resolvedBodyColor } : undefined}
              className="font-body text-body-md text-ink-muted text-pretty max-w-md"
            >
              {data.bio}
            </p>
          )}

          {sectionVisible('hero') && data.intro && (
            <p className="font-body text-body-sm text-ink-muted text-pretty max-w-md">{data.intro}</p>
          )}
            </>
          )}

          {/* Brand Social Icons */}
          {(socialLinks.length > 0 || Boolean(wa)) && sectionVisible('socials') && (
            <nav aria-label="Social profiles" className="flex flex-wrap items-center justify-center gap-gutter-sm pt-gutter-xs">
              {socialLinks.map(({ link, social }) => (
                <a
                  key={link.id}
                  {...wrapLinkProps(link.url, () => onLinkClick?.(link.id))}
                  aria-label={link.title || social}
                  className="w-11 h-11 rounded-full bg-elevated border border-border flex items-center justify-center text-ink hover:border-border-strong hover:-translate-y-[1px] transition-transform duration-state-change"
                >
                  <LinkIcon name={social} />
                </a>
              ))}
              {wa && !socialLinks.some((s) => s.social === 'whatsapp') && (
                <a
                  {...wrapLinkProps(wa, () => onLinkClick?.('whatsapp'))}
                  aria-label="WhatsApp"
                  className="w-11 h-11 rounded-full bg-elevated border border-border flex items-center justify-center text-ink hover:border-border-strong hover:-translate-y-[1px] transition-transform duration-state-change"
                >
                  <LinkIcon name="whatsapp" />
                </a>
              )}
            </nav>
          )}
        </header>
        )}

        {/* Full-Width Featured Dark Ink Card */}
        {featuredLink && sectionVisible('links') && (
          <section aria-label="Featured" style={hasSectionOrder ? { order: sectionOrder('links') } : undefined}>
            <a
              {...wrapLinkProps(featuredLink.url, () => onLinkClick?.(featuredLink.id))}
              className="block bg-contrast-panel text-on-contrast-panel rounded-lg overflow-hidden border border-ink hover:-translate-y-[1px] transition-transform duration-state-change"
            >
              <SafeImage
                src={featuredLink.thumbnailUrl}
                alt={featuredLink.title}
                width={800}
                height={352}
                className="w-full h-44 object-cover"
                fallback={
                  <div className="w-full h-36 bg-surface/10 border-b border-white/10 flex items-center justify-center text-contrast-panel-muted">
                    <LinkIcon name={featuredLink.icon} />
                  </div>
                }
              />
              <div className="p-gutter-md flex items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-mono text-mono-sm text-accent-soft uppercase">
                    Featured
                  </span>
                  <h2 className="font-headline text-headline-md text-on-contrast-panel truncate">
                    {featuredLink.title}
                  </h2>
                  {featuredLink.description && (
                    <span className="font-mono text-mono-md text-contrast-panel-muted tabular-nums truncate">
                      {featuredLink.description}
                    </span>
                  )}
                </div>
                <span
                  className="w-10 h-10 rounded-full bg-accent text-on-accent flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <span className="material-symbols-outlined text-[20px]">arrow_outward</span>
                </span>
              </div>
            </a>
          </section>
        )}

        {/* Link Cards */}
        {standardLinks.length > 0 && sectionVisible('links') && (
          <section
            aria-label="Links"
            style={{
              ...(hasCustomButton ? { gap: `${a.button.gap}px` } : {}),
              ...(hasSectionOrder ? { order: sectionOrder('links') } : {}),
            }}
            className={
              linkLayout === 'grid' || linkLayout === 'feature'
                ? 'grid grid-cols-2 gap-gutter-sm'
                : 'flex flex-col gap-gutter-sm'
            }
          >
            {standardLinks.map((link, idx) => (
              <a
                key={link.id}
                {...wrapLinkProps(link.url, () => onLinkClick?.(link.id))}
                style={customButtonStyle}
                className={`bg-elevated border border-border rounded-lg px-gutter-md py-gutter-sm min-h-[56px] flex items-center justify-between gap-gutter-md hover:-translate-y-[1px] hover:border-border-strong transition-transform duration-state-change ${
                  linkLayout === 'feature' && idx === 0 ? 'col-span-2' : ''
                }`}
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <SafeImage
                    src={link.thumbnailUrl}
                    alt={link.title}
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-sm object-cover border border-border shrink-0"
                    fallback={
                      <span className="w-10 h-10 rounded-sm bg-surface border border-border flex items-center justify-center text-ink-muted shrink-0">
                        <LinkIcon name={link.icon} />
                      </span>
                    }
                  />
                  <div className="min-w-0">
                    <span
                      style={resolvedButtonText ? { color: resolvedButtonText } : undefined}
                      className="font-label text-label-lg text-ink block truncate"
                    >
                      {link.title}
                    </span>
                    {link.description && (
                      <span
                        style={
                          resolvedButtonText
                            ? { color: withAlpha(resolvedButtonText, 0.8) }
                            : undefined
                        }
                        className="font-body text-body-sm text-ink-muted block truncate"
                      >
                        {link.description}
                      </span>
                    )}
                  </div>
                </div>
                <span
                  style={resolvedButtonText ? { color: resolvedButtonText } : undefined}
                  className="material-symbols-outlined text-[18px] text-ink-muted shrink-0"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </a>
            ))}
          </section>
        )}

        {/* Latest Content Section */}
        {primaryContent && sectionVisible('content') && (
          <section
            aria-label="Latest content"
            style={hasSectionOrder ? { order: sectionOrder('content') } : undefined}
            className="flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-mono-sm text-ink-muted uppercase">Latest</h2>
              <span className="font-mono text-mono-sm text-accent">{skinMeta.latestBadge}</span>
            </div>
            <a
              {...wrapLinkProps(primaryContent.url)}
              className="bg-elevated border border-border rounded-lg overflow-hidden hover:-translate-y-[1px] hover:border-border-strong transition-transform duration-state-change block"
            >
              <div className="relative">
                <SafeImage
                  src={primaryContent.thumbnailUrl}
                  alt={primaryContent.title}
                  width={800}
                  height={384}
                  className="w-full h-48 object-cover"
                  fallback={
                    <div className="w-full h-40 bg-surface border-b border-border flex items-center justify-center text-ink-muted">
                      <span className="material-symbols-outlined text-[32px]" aria-hidden="true">
                        smart_display
                      </span>
                    </div>
                  }
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 right-3 w-11 h-11 rounded-full bg-contrast-panel text-on-contrast-panel flex items-center justify-center border border-border-strong"
                >
                  <span
                    className="material-symbols-outlined text-[24px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    play_arrow
                  </span>
                </span>
              </div>
              <div className="p-gutter-md flex flex-col gap-0.5">
                <h3 className="font-title text-title-md text-ink">{primaryContent.title}</h3>
                {primaryContent.description && (
                  <span className="font-body text-body-sm text-ink-muted">{primaryContent.description}</span>
                )}
              </div>
            </a>

            {extraContent.length > 0 && (
              <div className="flex flex-col gap-gutter-sm">
                {extraContent.map((item) => (
                  <a
                    key={item.id}
                    {...wrapLinkProps(item.url)}
                    className="bg-elevated border border-border rounded-lg px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md hover:border-border-strong"
                  >
                    <div className="min-w-0">
                      <span className="font-label text-label-md text-ink block truncate">{item.title}</span>
                      {item.description && (
                        <span className="font-body text-body-sm text-ink-muted block truncate">
                          {item.description}
                        </span>
                      )}
                    </div>
                    <span className="material-symbols-outlined text-[18px] text-ink-muted shrink-0" aria-hidden="true">
                      arrow_outward
                    </span>
                  </a>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Products Section */}
        {data.products.length > 0 && sectionVisible('products') && (
          <section
            aria-label={skinMeta.productsTitle}
            style={{
              ...(hasSectionOrder ? { order: sectionOrder('products') } : {}),
              ...(hasCustomSection ? { gap: `${a.section.gap}px` } : {}),
            }}
            className="flex flex-col gap-gutter-sm"
          >
            {productCategories.length > 0 && (
              <div className="flex flex-col gap-2 pb-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-headline text-title-md text-ink">Explore {skinMeta.productsTitle}</h2>
                  <span className="font-mono text-mono-sm text-ink-muted uppercase">
                    {productCategories.length} {productCategories.length === 1 ? 'category' : 'categories'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Product categories">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === 'All'}
                    onClick={() => setSelectedCategory('All')}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      activeCategory === 'All'
                        ? 'bg-accent-soft text-accent border-accent/40'
                        : 'bg-elevated text-ink-muted border-border hover:text-ink'
                    }`}
                  >
                    All
                  </button>
                  {productCategories.map((cat) => {
                    const active = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedCategory(active ? 'All' : cat)}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-accent-soft text-accent border-accent/40'
                            : 'bg-elevated text-ink-muted border-border hover:text-ink'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-mono-sm text-ink-muted uppercase">{skinMeta.productsTitle}</h2>
              {skinMeta.productsBadge && (
                <span className="font-mono text-mono-sm text-ink-muted">{skinMeta.productsBadge}</span>
              )}
            </div>
            <div
              style={hasCustomSection ? { gap: `${a.section.gap}px` } : undefined}
              className={
                a.products.layout === 'list'
                  ? 'flex flex-col gap-gutter-sm'
                  : 'grid grid-cols-2 gap-gutter-sm items-stretch'
              }
            >
              {visibleProducts.map((p) => (
                <article
                  key={p.id}
                  style={{ ...productCardStyle, ...(a.products.layout === 'list' ? customSectionPadStyle : {}) }}
                  className={`bg-elevated border rounded-lg overflow-hidden ${
                    a.products.card === 'outlined' ? 'border-border-strong' : 'border-border'
                  } ${
                    a.products.layout === 'list'
                      ? 'flex flex-row items-center gap-gutter-md p-gutter-sm'
                      : 'flex flex-col justify-between h-full'
                  }`}
                >
                  <div className={a.products.layout === 'list' ? 'flex flex-row items-center gap-gutter-md flex-1 min-w-0' : ''}>
                    <SafeImage
                      src={p.imageUrl}
                      alt={p.title}
                      width={400}
                      height={224}
                      style={{ borderRadius: `${a.products.imageRadius}px` }}
                      className={`${
                        a.products.layout === 'list'
                          ? `w-20 shrink-0 ${productAspectClass} object-cover border border-border`
                          : `w-full ${productAspectClass} object-cover border-b border-border`
                      }`}
                      fallback={
                        <div
                          style={{ borderRadius: `${a.products.imageRadius}px` }}
                          className={`${
                            a.products.layout === 'list'
                              ? `w-20 shrink-0 ${productAspectClass} bg-surface border border-border`
                              : `w-full ${productAspectClass} bg-surface border-b border-border`
                          } flex items-center justify-center text-ink-muted`}
                        >
                          <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                            shopping_bag
                          </span>
                        </div>
                      }
                    />
                    <div
                      style={a.products.layout !== 'list' ? customSectionPadStyle : undefined}
                      className={a.products.layout === 'list' ? 'min-w-0 flex flex-col gap-0.5' : 'p-gutter-sm flex flex-col gap-1'}
                    >
                      <h3 className="font-label text-label-lg text-ink leading-snug truncate">{p.title}</h3>
                      <span className="font-mono text-mono-md text-accent tabular-nums">
                        {p.pricePaise != null ? formatMoney(p.pricePaise, p.currency) : 'Free'}
                      </span>
                    </div>
                  </div>
                  <div className={a.products.layout === 'list' ? 'shrink-0' : 'px-gutter-sm pb-gutter-sm'}>
                    <a
                      {...wrapLinkProps(p.destinationUrl, () => onProductClick?.(p.id))}
                      className={`min-h-10 rounded bg-contrast-panel text-on-contrast-panel font-label text-label-sm flex items-center justify-center hover:opacity-90 transition-opacity duration-state-change ${
                        a.products.layout === 'list' ? 'px-4' : 'w-full'
                      }`}
                    >
                      {p.ctaLabel || 'Buy'}
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Quick Contact / UPI / Newsletter Pills */}
        {(upi || (onOpenNewsletter && sectionVisible('newsletter'))) && (
          <section
            aria-label="Quick actions"
            style={hasSectionOrder ? { order: sectionOrder('newsletter') } : undefined}
            className="flex flex-wrap gap-gutter-sm"
          >
            {upi && (
              <a
                {...wrapLinkProps(upi)}
                className="flex-1 min-w-[160px] min-h-11 px-gutter-md rounded-lg bg-elevated border border-border flex items-center justify-center gap-2 font-label text-label-md text-ink hover:border-border-strong"
              >
                <span className="material-symbols-outlined text-[18px] text-accent" aria-hidden="true">
                  qr_code_2
                </span>
                <span>Support via UPI</span>
              </a>
            )}
            {onOpenNewsletter && sectionVisible('newsletter') && (
              <button
                type="button"
                onClick={onOpenNewsletter}
                className="flex-1 min-w-[160px] min-h-11 px-gutter-md rounded-lg bg-elevated border border-border flex items-center justify-center gap-2 font-label text-label-md text-ink hover:border-border-strong"
              >
                <span className="material-symbols-outlined text-[18px] text-accent" aria-hidden="true">
                  mail
                </span>
                <span>Join newsletter</span>
              </button>
            )}
          </section>
        )}

        {data.upiQrUrl && (data.upiQrUrl.startsWith('/') || isSafeHttpUrl(data.upiQrUrl)) && (
          <section
            aria-label="UPI QR code"
            style={{
              ...(customCardStyle ?? {}),
              ...(hasSectionOrder ? { order: sectionOrder('newsletter') } : {}),
            }}
            className="bg-elevated border border-border rounded-lg p-gutter-md flex items-center gap-gutter-md"
          >
            <SafeImage
              src={data.upiQrUrl}
              alt={`${data.displayName || 'Creator'} UPI QR code`}
              width={80}
              height={80}
              className="w-20 h-20 rounded-sm object-contain bg-white p-1 border border-border shrink-0"
              fallback={<></>}
            />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-mono-sm text-ink-muted uppercase">Scan to pay via UPI</p>
              {data.upiId && (
                <p className="font-mono text-mono-md text-ink truncate mt-0.5">{data.upiId}</p>
              )}
              {upi && (
                <a
                  {...wrapLinkProps(upi)}
                  className="inline-flex items-center gap-1 font-label text-label-sm text-accent hover:underline mt-1"
                >
                  Open UPI app →
                </a>
              )}
            </div>
          </section>
        )}

        {/* Brand Enquiry Card */}
        {sectionVisible('contact') && sectionVisible('enquiry') && (
          <section
            aria-label="Brand enquiry"
            style={{
              ...customCardStyle,
              ...customSectionPadStyle,
              ...(hasSectionOrder ? { order: sectionOrder('contact') } : {}),
            }}
            className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div>
                <span className="font-mono text-mono-sm text-accent uppercase block">
                  {skinMeta.enquiryEyebrow}
                </span>
                <h2 className="font-headline text-headline-md text-ink">Brand enquiry</h2>
              </div>
              {data.username && data.allowMediaKit !== false && (
                <a
                  {...wrapLinkProps(`/u/${data.username}/media-kit`)}
                  className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-surface border border-border font-label text-label-sm text-ink hover:bg-surface-hover"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    article
                  </span>
                  <span>Media Kit</span>
                </a>
              )}
            </div>

            {onOpenEnquiry && !sampleMode ? (
              <button
                type="button"
                onClick={onOpenEnquiry}
                className="w-full min-h-11 rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change"
              >
                Send brand enquiry
              </button>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!sampleMode) setEnquirySent(true);
                }}
                className="flex flex-col gap-gutter-sm"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  <input
                    type="text"
                    placeholder="Your name"
                    readOnly={sampleMode}
                    className="w-full min-h-11 px-gutter-md rounded bg-bg text-ink border border-border font-body text-body-md"
                  />
                  <input
                    type="email"
                    placeholder="Work email"
                    readOnly={sampleMode}
                    className="w-full min-h-11 px-gutter-md rounded bg-bg text-ink border border-border font-body text-body-md"
                  />
                </div>
                <select
                  aria-label="Estimated budget"
                  disabled={sampleMode}
                  className="w-full min-h-11 px-gutter-md rounded bg-bg text-ink border border-border font-body text-body-md"
                >
                  <option value="">Estimated budget...</option>
                  <option>₹25,000 – ₹50,000 ($300 – $600)</option>
                  <option>₹50,000 – ₹1,00,000 ($600 – $1,200)</option>
                  <option>₹1,00,000+ ($1,200+)</option>
                </select>
                <textarea
                  rows={3}
                  placeholder="Tell me about your campaign timeline and deliverables..."
                  readOnly={sampleMode}
                  className="w-full px-gutter-md py-gutter-sm rounded bg-bg text-ink border border-border font-body text-body-md"
                />
                {enquirySent && (
                  <div className="p-gutter-sm rounded bg-success-soft text-on-success-soft font-body text-body-sm">
                    Enquiry received! {data.displayName} usually replies within 24 hours.
                  </div>
                )}
                <button
                  type="submit"
                  disabled={sampleMode}
                  className="w-full min-h-11 rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change disabled:opacity-90"
                >
                  Send brand enquiry
                </button>
              </form>
            )}
          </section>
        )}

        {/* Footer */}
        <footer
          style={hasSectionOrder ? { order: 999 } : undefined}
          className="pt-gutter-xs pb-gutter-md flex flex-col items-center gap-gutter-sm"
        >
          {!data.hideBranding && (
            <a
              {...wrapLinkProps('/')}
              className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-full bg-surface border border-border font-mono text-mono-sm text-ink-muted hover:text-ink transition-colors duration-state-change"
            >
              <BrandLogo variant="mark" heightClass="h-3.5" />
              <span>Made with Blackfram</span>
            </a>
          )}
          {onOpenReport && !sampleMode && (
            <button
              type="button"
              onClick={onOpenReport}
              className="font-label text-label-sm text-ink-muted hover:text-ink"
            >
              Report page
            </button>
          )}
          {!compact && <LegalFooter compact />}
        </footer>
      </div>
    </div>
  );
}
