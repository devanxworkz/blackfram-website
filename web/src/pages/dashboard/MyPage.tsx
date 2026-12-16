import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicView, type PublicViewData } from '../../components/PublicView';
import { useAuth } from '../../context/AuthProvider';
import { useToast } from '../../components/Toast';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { copyText } from '../../lib/format';
import type { LinkItem, ProductItem } from '../../lib/types';

const QUICK_ACTIONS = [
  {
    to: '/dashboard/editor',
    icon: 'edit_note',
    title: 'Edit Page & AI Draft',
    desc: 'Update bio, reorder 7 sections, or regenerate copy.',
  },
  {
    to: '/dashboard/appearance',
    icon: 'palette',
    title: 'Themes & Templates',
    desc: 'Switch between 15 creator templates & fonts.',
  },
  {
    to: '/dashboard/links',
    icon: 'link',
    title: 'Manage Links',
    desc: 'Add, schedule, or feature your top links.',
  },
  {
    to: '/dashboard/products',
    icon: 'shopping_bag',
    title: 'Digital Products',
    desc: 'Sell presets, zines, and coaching in INR or USD.',
  },
  {
    to: '/dashboard/qr',
    icon: 'qr_code_2',
    title: 'Download QR Code',
    desc: 'Export PNG or SVG for events and print.',
  },
  {
    to: '/dashboard/analytics',
    icon: 'bar_chart',
    title: 'View Analytics',
    desc: 'Inspect views, CTR, and top referrers.',
  },
];

export default function MyPage() {
  const { profile, refresh } = useAuth();
  const toast = useToast();
  const linksAsync = useAsync(() => api.get<{ links: LinkItem[] }>('/api/links'));
  const productsAsync = useAsync(() => api.get<{ products: ProductItem[] }>('/api/products'));
  const [copiedPage, setCopiedPage] = useState(false);
  const [copiedKit, setCopiedKit] = useState(false);

  const publicUrl = profile ? `${window.location.origin}/u/${profile.username}` : '';
  const mediaKitUrl = profile ? `${window.location.origin}/u/${profile.username}/media-kit` : '';
  const live = Boolean(profile?.isPublished);

  const previewData: PublicViewData = {
    displayName: profile?.displayName ?? 'Your name',
    bio: profile?.bio ?? '',
    avatarUrl: profile?.avatarUrl ?? null,
    whatsappNumber: profile?.whatsappNumber ?? null,
    upiId: profile?.upiId ?? null,
    upiQrUrl: profile?.upiQrUrl ?? null,
    appearance: profile?.appearance ?? null,
    theme: profile?.theme ?? { themeKey: 'saffron', layout: 'classic', accent: '#c2410c' },
    links: (linksAsync.data?.links ?? []).filter((l) => l.isActive).map((l) => ({
      id: l.id,
      title: l.title,
      url: l.url,
      icon: l.icon,
    })),
    products: (productsAsync.data?.products ?? []).filter((p) => p.isActive).map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      imageUrl: p.imageUrl,
      pricePaise: p.pricePaise,
      currency: p.currency,
      destinationUrl: p.destinationUrl,
    })),
  };

  async function togglePublish() {
    if (!profile) return;
    try {
      await api.post('/api/profile/publish', { isPublished: !live });
      await refresh();
      toast.push(live ? 'Your page is now hidden.' : 'Your page is live!', 'success');
    } catch {
      toast.push('Could not update publish status.', 'error');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: Shareable URLs + 6 Quick Action Tiles */}
      <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-ink">Share &amp; manage your page</h1>
            <p className="font-body text-body-md text-ink-muted">
              Your public creator URL and media kit are ready to share across social bios and brand emails.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void togglePublish()}
            className={`min-h-10 px-gutter-md rounded font-label text-label-md transition-colors duration-state-change shrink-0 ${
              live
                ? 'bg-surface border border-border text-ink hover:bg-surface-hover'
                : 'bg-accent text-on-accent hover:bg-accent-hover'
            }`}
          >
            {live ? 'Unpublish' : 'Publish page'}
          </button>
        </div>

        {/* Shareable URLs Card */}
        <section className="bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-ink-muted uppercase">Public Creator Page</span>
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm p-gutter-sm rounded bg-bg border border-border">
              <span className="font-mono text-mono-md text-ink truncate">{publicUrl}</span>
              <div className="flex items-center gap-gutter-xs shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    void copyText(publicUrl).then(() => {
                      setCopiedPage(true);
                      toast.push('Page URL copied.', 'success');
                      setTimeout(() => setCopiedPage(false), 1800);
                    })
                  }
                  className="px-gutter-sm py-1.5 rounded bg-elevated border border-border font-label text-label-sm text-ink hover:bg-surface"
                >
                  {copiedPage ? 'Copied!' : 'Copy link'}
                </button>
                <a
                  href={`/u/${profile?.username ?? ''}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-gutter-sm py-1.5 rounded bg-accent text-on-accent font-label text-label-sm hover:bg-accent-hover"
                >
                  Open
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-ink-muted uppercase">Public Media Kit</span>
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm p-gutter-sm rounded bg-bg border border-border">
              <span className="font-mono text-mono-md text-ink truncate">{mediaKitUrl}</span>
              <div className="flex items-center gap-gutter-xs shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    void copyText(mediaKitUrl).then(() => {
                      setCopiedKit(true);
                      toast.push('Media kit URL copied.', 'success');
                      setTimeout(() => setCopiedKit(false), 1800);
                    })
                  }
                  className="px-gutter-sm py-1.5 rounded bg-elevated border border-border font-label text-label-sm text-ink hover:bg-surface"
                >
                  {copiedKit ? 'Copied!' : 'Copy link'}
                </button>
                <a
                  href={`/u/${profile?.username ?? ''}/media-kit`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-gutter-sm py-1.5 rounded bg-surface border border-border font-label text-label-sm text-ink hover:bg-surface-hover"
                >
                  Preview
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 6 Quick Action Tiles */}
        <section aria-label="Quick actions" className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          {QUICK_ACTIONS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="bg-elevated border border-border rounded-lg p-gutter-md hover:border-border-strong hover:bg-surface transition-colors duration-state-change flex items-start gap-gutter-md"
            >
              <span
                className="material-symbols-outlined text-[22px] text-accent mt-0.5 shrink-0"
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-title text-title-md text-ink">{item.title}</span>
                <span className="font-body text-body-sm text-ink-muted">{item.desc}</span>
              </div>
            </Link>
          ))}
        </section>
      </div>

      {/* Right: Embedded Mobile Live Preview */}
      <aside className="lg:col-span-5 flex justify-center">
        <div className="bg-contrast-panel p-3 rounded-xl border border-border-strong w-full max-w-[330px]">
          <div className="bg-bg text-ink rounded-lg overflow-hidden border border-border">
            <PublicView data={previewData} compact />
          </div>
        </div>
      </aside>
    </div>
  );
}
