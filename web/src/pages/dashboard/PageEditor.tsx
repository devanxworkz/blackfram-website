import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AiPageGenerator } from '../../components/AiPageGenerator';
import { ImageUploader } from '../../components/ImageUploader';
import { PublicView, type PublicViewData } from '../../components/PublicView';
import { Alert, Badge, Button, Field, Input, PageHeader, Panel, SectionHeader, Textarea, Toggle } from '../../components/ui';
import { useAuth } from '../../context/AuthProvider';
import { useToast } from '../../components/Toast';
import { ApiError, api } from '../../lib/api';
import type { ContentPreviewItem } from '../../lib/preview';
import { useAsync } from '../../lib/useAsync';
import type { LinkItem, ProductItem } from '../../lib/types';

interface SectionItem {
  key: 'hero' | 'socials' | 'links' | 'content' | 'products' | 'contact' | 'newsletter';
  label: string;
  visible: boolean;
}

const DEFAULT_SECTIONS: SectionItem[] = [
  { key: 'hero', label: 'Profile & Bio', visible: true },
  { key: 'socials', label: 'Social Icons', visible: true },
  { key: 'links', label: 'Featured Links', visible: true },
  { key: 'content', label: 'Content Showcase', visible: true },
  { key: 'products', label: 'Products & Services', visible: true },
  { key: 'contact', label: 'Enquiry / Contact', visible: true },
  { key: 'newsletter', label: 'Newsletter Signup', visible: true },
];

export default function PageEditor() {
  const { profile, refresh } = useAuth();
  const toast = useToast();
  const linksAsync = useAsync(() => api.get<{ links: LinkItem[] }>('/api/links'));
  const contentAsync = useAsync(() => api.get<{ items: ContentPreviewItem[] }>('/api/content'));
  const productsAsync = useAsync(() => api.get<{ products: ProductItem[] }>('/api/products'));
  const billingAsync = useAsync(() =>
    api.get<{ entitlements: { planKey: 'free' | 'pro'; allowUpi?: boolean; allowMediaKit?: boolean; allowHideBranding?: boolean } }>('/api/billing/status'),
  );
  const allowUpi = billingAsync.data?.entitlements?.allowUpi ?? false;
  const allowMediaKit = billingAsync.data?.entitlements?.allowMediaKit ?? false;
  const allowHideBranding = billingAsync.data?.entitlements?.allowHideBranding ?? false;

  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [headline, setHeadline] = useState(profile?.headline ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [intro, setIntro] = useState(profile?.intro ?? '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatarUrl ?? '');
  const [whatsappNumber, setWhatsappNumber] = useState(profile?.whatsappNumber ?? '');
  const [upiId, setUpiId] = useState(profile?.upiId ?? '');
  const [upiQrUrl, setUpiQrUrl] = useState(profile?.upiQrUrl ?? '');
  const [metaTitle, setMetaTitle] = useState(profile?.metaTitle ?? '');
  const [metaDescription, setMetaDescription] = useState(profile?.metaDescription ?? '');
  const [hideBranding, setHideBranding] = useState(Boolean(profile?.hideBranding));
  const [sections, setSections] = useState<SectionItem[]>(
    (profile?.sectionsConfig as SectionItem[] | undefined) ?? DEFAULT_SECTIONS,
  );
  const [previewMode, setPreviewMode] = useState<'mobile' | 'desktop'>('mobile');
  const [searchParams, setSearchParams] = useSearchParams();
  const [showAi, setShowAi] = useState(false);
  const [showScrollUpHint, setShowScrollUpHint] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const hasHandledOnboardingRef = useRef(false);
  const hydratedRef = useRef(false);
  const savingRef = useRef(false);
  const changeVersionRef = useRef(0);
  const [dirty, setDirty] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile || hydratedRef.current) return;
    hydratedRef.current = true;
    setDisplayName(profile.displayName);
    setHeadline(profile.headline ?? '');
    setBio(profile.bio ?? '');
    setIntro(profile.intro ?? '');
    setAvatarUrl(profile.avatarUrl ?? '');
    setAvatarFailed(false);
    setWhatsappNumber(profile.whatsappNumber ?? '');
    setUpiId(profile.upiId ?? '');
    setUpiQrUrl(profile.upiQrUrl ?? '');
    setMetaTitle(profile.metaTitle ?? '');
    setMetaDescription(profile.metaDescription ?? '');
    setHideBranding(Boolean(profile.hideBranding));
    if (profile.sectionsConfig && profile.sectionsConfig.length > 0) {
      setSections(profile.sectionsConfig as SectionItem[]);
    }
    setDirty(false);
  }, [profile]);

  useEffect(() => {
    if (hasHandledOnboardingRef.current || searchParams.get('from') !== 'onboarding') return;
    hasHandledOnboardingRef.current = true;
    const next = new URLSearchParams(searchParams);
    next.delete('from');
    setSearchParams(next, { replace: true });

    if (window.innerWidth < 1280) {
      setShowScrollUpHint(true);
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (!showScrollUpHint) return;
    const timer = window.setTimeout(() => {
      previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);

    let reachedPreview = false;
    const onScroll = () => {
      if (window.scrollY > 240) {
        reachedPreview = true;
      } else if (reachedPreview && window.scrollY < 120) {
        setShowScrollUpHint(false);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [showScrollUpHint]);

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  function moveSection(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item!);
    setSections(next);
    setDirty(true);
  }

  function toggleSection(index: number, visible: boolean) {
    setSections((prev) => prev.map((s, i) => (i === index ? { ...s, visible } : s)));
    setDirty(true);
  }

  const persistDraft = useCallback(async (showToast = true) => {
    if (savingRef.current) return;
    savingRef.current = true;
    const versionAtStart = changeVersionRef.current;
    if (showToast) setSaving(true);
    setError(null);
    try {
      await api.put('/api/profile', {
        displayName: displayName.trim(),
        headline: headline.trim(),
        bio: bio.trim(),
        intro: intro.trim(),
        avatarUrl: avatarUrl.trim(),
        whatsappNumber: whatsappNumber.trim(),
        upiId: allowUpi ? upiId.trim() : (profile?.upiId ?? ''),
        upiQrUrl: allowUpi ? upiQrUrl.trim() : (profile?.upiQrUrl ?? ''),
        metaTitle: metaTitle.trim(),
        metaDescription: metaDescription.trim(),
        sectionsConfig: sections,
        hideBranding: allowHideBranding ? hideBranding : Boolean(profile?.hideBranding),
      });
      await refresh();
      if (changeVersionRef.current === versionAtStart) {
        setDirty(false);
      }
      if (showToast) toast.push('Draft saved.', 'success');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save changes.');
    } finally {
      savingRef.current = false;
      if (showToast) setSaving(false);
    }
  }, [
    allowHideBranding,
    allowUpi,
    avatarUrl,
    bio,
    displayName,
    headline,
    hideBranding,
    intro,
    metaDescription,
    metaTitle,
    profile?.hideBranding,
    profile?.upiId,
    profile?.upiQrUrl,
    refresh,
    sections,
    toast,
    upiId,
    upiQrUrl,
    whatsappNumber,
  ]);

  async function saveDraft(e?: FormEvent) {
    e?.preventDefault();
    await persistDraft(true);
  }

  useEffect(() => {
    if (!dirty) return;
    changeVersionRef.current += 1;
    if (!displayName.trim()) return;
    const timer = window.setTimeout(() => {
      void persistDraft(false);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [dirty, displayName, persistDraft]);

  async function togglePublish() {
    if (!profile) return;
    if (dirty) await saveDraft();
    setPublishing(true);
    try {
      await api.post('/api/profile/publish', { isPublished: !profile.isPublished });
      await refresh();
      toast.push(profile.isPublished ? 'Page unpublished.' : 'Page published!', 'success');
    } catch {
      toast.push('Could not update publish status.', 'error');
    } finally {
      setPublishing(false);
    }
  }

  const live = Boolean(profile?.isPublished);

  const previewData: PublicViewData = {
    username: profile?.username,
    displayName: displayName || 'Your name',
    headline: headline || null,
    bio,
    intro: intro || null,
    hideBranding: allowHideBranding && hideBranding,
    allowMediaKit,
    sectionsConfig: sections,
    avatarUrl: avatarUrl || null,
    whatsappNumber: whatsappNumber || null,
    upiId: allowUpi ? upiId || null : null,
    upiQrUrl: allowUpi ? upiQrUrl || null : null,
    appearance: profile?.appearance ?? null,
    theme: profile?.theme ?? { themeKey: 'saffron', layout: 'classic', accent: '#c2410c' },
    links: (linksAsync.data?.links ?? []).filter((l) => l.isActive).map((l) => ({
      id: l.id,
      title: l.title,
      url: l.url,
      icon: l.icon,
      description: l.description,
      thumbnailUrl: l.thumbnailUrl,
      isFeatured: l.isFeatured,
    })),
    content: (contentAsync.data?.items ?? []).filter((c) => c.isActive).map((c) => ({
      id: c.id,
      contentType: c.contentType,
      title: c.title,
      description: c.description,
      url: c.url,
      thumbnailUrl: c.thumbnailUrl,
    })),
    products: (productsAsync.data?.products ?? []).filter((p) => p.isActive).map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      imageUrl: p.imageUrl,
      pricePaise: p.pricePaise,
      currency: p.currency,
      category: p.category ?? null,
      destinationUrl: p.destinationUrl,
      ctaLabel: p.ctaLabel,
    })),
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Visual Builder"
        title="Page Editor"
        description="Edit your copy, reorder sections, generate with AI, and preview mobile or desktop before publishing."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={dirty ? 'warning' : 'success'}>
              {dirty ? 'Unsaved changes' : 'Saved'}
            </Badge>
            <Button type="button" variant="secondary" onClick={() => setShowAi((v) => !v)}>
              {showAi ? 'Hide AI Generator' : 'Generate with AI'}
            </Button>
            <Button type="button" variant="secondary" loading={saving} onClick={() => void saveDraft()}>
              Save Draft
            </Button>
            <Button type="button" loading={publishing} onClick={() => void togglePublish()}>
              {live ? 'Unpublish' : 'Publish'}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-6">
          {showAi && (
            <AiPageGenerator
              onApplied={() => {
                hydratedRef.current = false;
                void refresh();
                void linksAsync.reload();
                void productsAsync.reload();
              }}
            />
          )}

          <form onSubmit={saveDraft} className="space-y-6">
          {error && <Alert tone="danger">{error}</Alert>}

          <Panel className="p-6 space-y-4">
            <SectionHeader
              eyebrow="01 — Header & Copy"
              title="Identity & headlines"
              description="Shown at the top of your creator page."
            />
            <Field label="Display name" htmlFor="pe-name">
              <Input
                id="pe-name"
                value={displayName}
                onChange={(e) => { setDisplayName(e.target.value); setDirty(true); }}
                required
              />
            </Field>
            <Field label="Headline" htmlFor="pe-headline">
              <Input
                id="pe-headline"
                placeholder="e.g. Tech Creator & Filmmaker"
                value={headline}
                onChange={(e) => { setHeadline(e.target.value); setDirty(true); }}
              />
            </Field>
            <Field label="Short bio" htmlFor="pe-bio">
              <Textarea
                id="pe-bio"
                rows={2}
                value={bio}
                onChange={(e) => { setBio(e.target.value); setDirty(true); }}
              />
            </Field>
            <Field label="Introduction (optional)" htmlFor="pe-intro">
              <Textarea
                id="pe-intro"
                rows={2}
                value={intro}
                onChange={(e) => { setIntro(e.target.value); setDirty(true); }}
              />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Avatar photo" htmlFor="pe-avatar">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    {avatarUrl && !avatarFailed ? (
                      <img
                        src={avatarUrl}
                        alt={displayName || 'Avatar preview'}
                        onError={() => setAvatarFailed(true)}
                        className="w-12 h-12 rounded-full object-cover border border-border shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-accent-soft text-on-accent-soft border border-border shrink-0 flex items-center justify-center font-headline text-title-md">
                        {(displayName || 'B').slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <ImageUploader
                        label="Upload avatar"
                        onUploaded={(url) => { setAvatarUrl(url); setAvatarFailed(false); setDirty(true); }}
                      />
                      {avatarUrl && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => { setAvatarUrl(''); setDirty(true); }}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                  <Input
                    id="pe-avatar"
                    type="text"
                    value={avatarUrl}
                    onChange={(e) => { setAvatarUrl(e.target.value); setDirty(true); }}
                    placeholder="Uploaded image path or https://..."
                  />
                </div>
              </Field>
              <Field label="WhatsApp number" htmlFor="pe-wa">
                <Input
                  id="pe-wa"
                  value={whatsappNumber}
                  onChange={(e) => { setWhatsappNumber(e.target.value); setDirty(true); }}
                />
              </Field>
              <Field
                label="UPI ID (pay link)"
                htmlFor="pe-upi"
                hint={allowUpi ? 'e.g. yourname@okicici' : 'Pro feature — upgrade to accept UPI on your page.'}
              >
                <div className="space-y-2">
                  {!allowUpi && (
                    <div className="flex items-center justify-between rounded-md border border-dashed border-border bg-surface px-3 py-2 text-xs">
                      <span className="font-medium text-text-muted">Pro only</span>
                      <Link to="/dashboard/subscription" className="font-semibold text-accent hover:underline">
                        Upgrade to Pro →
                      </Link>
                    </div>
                  )}
                  <Input
                    id="pe-upi"
                    value={upiId}
                    disabled={!allowUpi}
                    onChange={(e) => { setUpiId(e.target.value); setDirty(true); }}
                    placeholder="yourname@upi"
                  />
                </div>
              </Field>
              <Field
                label="UPI QR image (optional)"
                htmlFor="pe-upi-qr"
                hint={!allowUpi ? 'Pro feature' : undefined}
              >
                <div className="space-y-2">
                  {allowUpi && (
                    <div className="flex items-center gap-2">
                      <ImageUploader
                        label="Upload UPI QR"
                        onUploaded={(url) => { setUpiQrUrl(url); setDirty(true); }}
                      />
                      {upiQrUrl && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => { setUpiQrUrl(''); setDirty(true); }}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  )}
                  <Input
                    id="pe-upi-qr"
                    value={upiQrUrl}
                    disabled={!allowUpi}
                    onChange={(e) => { setUpiQrUrl(e.target.value); setDirty(true); }}
                    placeholder="Uploaded QR path or https://..."
                  />
                </div>
              </Field>
            </div>
            <div className="pt-2 border-t border-border flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-text">Hide &ldquo;Made with Blackfram&rdquo; badge</p>
                <p className="text-xs text-text-muted">
                  {allowHideBranding
                    ? 'Remove the Blackfram footer badge from your public page.'
                    : 'Pro feature — upgrade to Pro to remove the footer badge.'}
                </p>
              </div>
              {allowHideBranding ? (
                <Toggle
                  checked={hideBranding}
                  onChange={(v) => { setHideBranding(v); setDirty(true); }}
                  label='Hide "Made with Blackfram" badge'
                />
              ) : (
                <Link to="/dashboard/subscription" className="text-xs font-semibold text-accent hover:underline shrink-0">
                  Upgrade to Pro →
                </Link>
              )}
            </div>
          </Panel>

          <Panel className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <SectionHeader
                eyebrow="02 — Sections"
                title="Page structure & visibility"
                description="Reorder or hide sections without deleting your content."
              />
              <Link to="/dashboard/appearance" className="text-xs font-semibold text-accent hover:underline">
                Change theme
              </Link>
            </div>
            <div className="divide-y divide-border rounded-lg border border-border">
              {sections.map((sec, idx) => (
                <div key={sec.key} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Toggle
                      checked={sec.visible}
                      onChange={(v) => toggleSection(idx, v)}
                      label={`Toggle ${sec.label}`}
                    />
                    <div>
                      <span className={`text-sm font-medium ${sec.visible ? 'text-text' : 'text-text-muted line-through'}`}>
                        {sec.label}
                      </span>
                      {sec.key === 'contact' && (
                        <p className="text-xs text-text-muted">
                          Turn this off if you don&apos;t want brand enquiries on your page.
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button type="button" size="sm" variant="ghost" onClick={() => moveSection(idx, -1)} disabled={idx === 0}>
                      Up
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => moveSection(idx, 1)} disabled={idx === sections.length - 1}>
                      Down
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-border flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-text">Hide &ldquo;Made with Blackfram&rdquo; badge</p>
                <p className="text-xs text-text-muted">
                  {allowHideBranding
                    ? 'Remove the Blackfram footer badge from your public page.'
                    : 'Pro feature — upgrade to Pro to remove the footer badge.'}
                </p>
              </div>
              {allowHideBranding ? (
                <Toggle
                  checked={hideBranding}
                  onChange={(v) => { setHideBranding(v); setDirty(true); }}
                  label='Hide "Made with Blackfram" badge'
                />
              ) : (
                <Link to="/dashboard/subscription" className="text-xs font-semibold text-accent hover:underline shrink-0">
                  Upgrade to Pro →
                </Link>
              )}
            </div>
          </Panel>

          <Panel className="p-6 space-y-4">
            <SectionHeader
              eyebrow="03 — SEO"
              title="Search & social preview metadata"
              description="Rendered server-side for WhatsApp, Instagram, and X link previews."
            />
            <Field label="SEO title" htmlFor="pe-seo-title">
              <Input
                id="pe-seo-title"
                maxLength={70}
                value={metaTitle}
                onChange={(e) => { setMetaTitle(e.target.value); setDirty(true); }}
              />
            </Field>
            <Field label="SEO description" htmlFor="pe-seo-desc">
              <Textarea
                id="pe-seo-desc"
                rows={2}
                maxLength={160}
                value={metaDescription}
                onChange={(e) => { setMetaDescription(e.target.value); setDirty(true); }}
              />
            </Field>
          </Panel>
        </form>
        </div>

        <div ref={previewRef} className="xl:self-start xl:sticky xl:top-6">
          <Panel className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="label-mono text-text-muted">Live Preview</span>
            <div className="flex rounded-md border border-border p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setPreviewMode('mobile')}
                className={`rounded px-2.5 py-1 font-medium ${previewMode === 'mobile' ? 'bg-accent text-on-accent' : 'text-text-muted'}`}
              >
                Mobile
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('desktop')}
                className={`rounded px-2.5 py-1 font-medium ${previewMode === 'desktop' ? 'bg-accent text-on-accent' : 'text-text-muted'}`}
              >
                Desktop
              </button>
            </div>
          </div>
          <div className={`mx-auto overflow-hidden rounded-[22px] border border-border transition-all ${previewMode === 'mobile' ? 'max-w-[360px]' : 'w-full'}`}>
            <PublicView data={previewData} compact={previewMode === 'mobile'} />
          </div>
          </Panel>
        </div>
      </div>

      {showScrollUpHint && (
        <button
          type="button"
          onClick={() => {
            setShowScrollUpHint(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 xl:hidden inline-flex items-center gap-1.5 rounded-full bg-accent text-on-accent px-5 py-2.5 shadow-lg font-label text-label-md hover:bg-accent-hover transition-colors"
          aria-label="Scroll up to edit page"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            keyboard_arrow_up
          </span>
          <span>Edit page</span>
        </button>
      )}
    </div>
  );
}
