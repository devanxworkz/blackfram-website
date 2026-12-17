import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Badge, Button, Field, Input, Panel, SectionHeader, Textarea } from './ui';
import { useAuth } from '../context/AuthProvider';
import { ApiError, api } from '../lib/api';
import { useAsync } from '../lib/useAsync';
import { useToast } from './Toast';

export interface AiDraft {
  headline: string;
  bio: string;
  intro: string;
  metaTitle: string;
  metaDescription: string;
  themeKey: 'saffron' | 'indigo' | 'emerald' | 'midnight' | 'rose';
  layout: 'classic' | 'grid' | 'feature';
  accent: string;
  featuredLinks: { title: string; url: string; description: string; icon: string }[];
  products: {
    title: string;
    description: string;
    priceMinor: number | null;
    currency: string;
    destinationUrl: string;
    ctaLabel: string;
  }[];
  contactCta: string;
}

interface AiStatus {
  configured: boolean;
  provider: string | null;
  model: string | null;
  usedToday: number;
  dailyLimit: number;
  remainingToday: number;
}

export function AiPageGenerator({ onApplied }: { onApplied?: () => void }) {
  const { profile } = useAuth();
  const toast = useToast();
  const status = useAsync(() => api.get<AiStatus>('/api/ai/status'));

  const [identity, setIdentity] = useState('');
  const [niche, setNiche] = useState('digital-creator');
  const [audience, setAudience] = useState('');
  const [contentSummary, setContentSummary] = useState('');
  const [productsSummary, setProductsSummary] = useState('');
  const [socialAccounts, setSocialAccounts] = useState('');
  const [goal, setGoal] = useState('Grow audience and brand enquiries');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!profile) return;
    setIdentity((prev) =>
      prev.trim() ? prev : [profile.displayName, profile.bio].filter(Boolean).join(' — '),
    );
    if (profile.niche) setNiche(profile.niche);
    if (profile.primaryGoal) setGoal(profile.primaryGoal);
  }, [profile]);

  const [busy, setBusy] = useState(false);
  const [regenBusy, setRegenBusy] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generationId, setGenerationId] = useState<string | undefined>(undefined);
  const [draft, setDraft] = useState<AiDraft | null>(null);

  async function generate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    if (identity.trim().length < 5) {
      setFieldErrors({ identity: 'Describe who you are and what you create (at least 5 characters).' });
      setError('Please describe who you are and what you create before generating.');
      return;
    }
    setBusy(true);
    try {
      const res = await api.post<{ generationId: string; draft: AiDraft }>('/api/ai/generate-page', {
        identity,
        niche,
        audience,
        contentSummary,
        productsSummary,
        socialAccounts,
        goal,
      });
      setGenerationId(res.generationId);
      setDraft(res.draft);
      await status.reload();
      toast.push('AI draft generated! Review and edit before saving.', 'success');
    } catch (err) {
      if (err instanceof ApiError) {
        const fe: Record<string, string> = {};
        if (Array.isArray(err.details)) {
          for (const d of err.details) {
            const key = d.path.split('.').pop() ?? d.path;
            if (!fe[key]) fe[key] = d.message;
          }
        }
        setFieldErrors(fe);
        const detailText = Object.entries(fe).map(([k, v]) => `${k}: ${v}`).join(' · ');
        setError(detailText || err.message);
      } else {
        setError('Could not generate page.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function regenerateSection(section: 'headline_bio' | 'links' | 'products' | 'seo' | 'theme') {
    if (!draft) return;
    setRegenBusy(section);
    setError(null);
    try {
      const res = await api.post<{ generationId: string; draft: AiDraft }>('/api/ai/regenerate-section', {
        identity,
        niche,
        audience,
        contentSummary,
        productsSummary,
        socialAccounts,
        goal,
        section,
      });
      setGenerationId(res.generationId);
      if (section === 'headline_bio') {
        setDraft({ ...draft, headline: res.draft.headline, bio: res.draft.bio, intro: res.draft.intro });
      } else if (section === 'links') {
        setDraft({ ...draft, featuredLinks: res.draft.featuredLinks });
      } else if (section === 'products') {
        setDraft({ ...draft, products: res.draft.products });
      } else if (section === 'seo') {
        setDraft({ ...draft, metaTitle: res.draft.metaTitle, metaDescription: res.draft.metaDescription });
      } else if (section === 'theme') {
        setDraft({ ...draft, themeKey: res.draft.themeKey, layout: res.draft.layout, accent: res.draft.accent });
      }
      await status.reload();
      toast.push('Section regenerated.', 'success');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not regenerate section.');
    } finally {
      setRegenBusy(null);
    }
  }

  async function saveDraft() {
    if (!draft) return;
    setApplying(true);
    setError(null);
    try {
      await api.post('/api/ai/apply-draft', { generationId, draft });
      toast.push('Draft saved to your page! Review and publish when ready.', 'success');
      onApplied?.();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not apply AI draft.');
    } finally {
      setApplying(false);
    }
  }

  const aiConfigured = status.data?.configured ?? false;

  return (
    <Panel className="p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="AI Page Generator"
          title="Generate your creator page with AI"
          description="Describe your brand and goals. AI creates a structured draft that you can edit, preview, and approve before publishing."
        />
        {status.data && (
          <Badge tone={aiConfigured ? 'success' : 'warning'}>
            {aiConfigured
              ? `${status.data.remainingToday}/${status.data.dailyLimit} left today`
              : 'Manual mode (AI key not configured)'}
          </Badge>
        )}
      </div>

      {!status.loading && status.data && !aiConfigured && (
        <Alert tone="warning">
          Server AI provider credentials (<code>GEMINI_API_KEY</code> or <code>OPENAI_API_KEY</code>) are not configured yet.
          Use the manual editor sections below or <Link to="/dashboard/links" className="font-semibold underline">add links manually</Link>.
        </Alert>
      )}

      {error && <Alert tone="danger">{error}</Alert>}

      <form onSubmit={generate} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Who are you & what do you do?" htmlFor="ai-identity" error={fieldErrors.identity}>
            <Input
              id="ai-identity"
              required
              placeholder="e.g. Tech & camera reviewer on YouTube helping beginners shoot better videos"
              value={identity}
              onChange={(e) => setIdentity(e.target.value)}
            />
          </Field>
        </div>
        <Field label="Creator niche" htmlFor="ai-niche">
          <Input id="ai-niche" value={niche} onChange={(e) => setNiche(e.target.value)} placeholder="YouTuber, Coach, Artist..." />
        </Field>
        <Field label="Target audience" htmlFor="ai-audience">
          <Input id="ai-audience" value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="Beginner filmmakers, indie creators" />
        </Field>
        <Field label="Content you post" htmlFor="ai-content">
          <Input id="ai-content" value={contentSummary} onChange={(e) => setContentSummary(e.target.value)} placeholder="Weekly gear reviews, Lightroom tutorials" />
        </Field>
        <Field label="Products or services (optional)" htmlFor="ai-products">
          <Input id="ai-products" value={productsSummary} onChange={(e) => setProductsSummary(e.target.value)} placeholder="LUT pack, 1:1 editing call" />
        </Field>
        <Field label="Social handles / URLs" htmlFor="ai-socials">
          <Input id="ai-socials" value={socialAccounts} onChange={(e) => setSocialAccounts(e.target.value)} placeholder="youtube.com/@handle, instagram.com/handle" />
        </Field>
        <Field label="Primary goal" htmlFor="ai-goal">
          <Input id="ai-goal" value={goal} onChange={(e) => setGoal(e.target.value)} />
        </Field>
        <div className="sm:col-span-2 flex items-center gap-3">
          <Button type="submit" loading={busy} disabled={!aiConfigured || !identity.trim()}>
            Generate page draft
          </Button>
        </div>
      </form>

      {draft && (
        <div className="space-y-4 border-t border-border pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg text-text">Generated Draft (Editable)</h3>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" loading={regenBusy === 'headline_bio'} onClick={() => void regenerateSection('headline_bio')}>
                Regenerate Copy
              </Button>
              <Button size="sm" variant="secondary" loading={regenBusy === 'links'} onClick={() => void regenerateSection('links')}>
                Regenerate Links
              </Button>
              <Button size="sm" variant="secondary" loading={regenBusy === 'seo'} onClick={() => void regenerateSection('seo')}>
                Regenerate SEO
              </Button>
            </div>
          </div>

          <Field label="Headline" htmlFor="draft-headline">
            <Input id="draft-headline" value={draft.headline} onChange={(e) => setDraft({ ...draft, headline: e.target.value })} />
          </Field>
          <Field label="Short Bio" htmlFor="draft-bio">
            <Textarea id="draft-bio" rows={2} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="SEO Title" htmlFor="draft-seo-title">
              <Input id="draft-seo-title" value={draft.metaTitle} onChange={(e) => setDraft({ ...draft, metaTitle: e.target.value })} />
            </Field>
            <Field label="SEO Description" htmlFor="draft-seo-desc">
              <Input id="draft-seo-desc" value={draft.metaDescription} onChange={(e) => setDraft({ ...draft, metaDescription: e.target.value })} />
            </Field>
          </div>
          <p className="text-xs text-text-muted">
            Includes {draft.featuredLinks.length} suggested links and {draft.products.length} product/service cards.
          </p>
          <div className="flex items-center gap-3">
            <Button type="button" loading={applying} onClick={() => void saveDraft()}>
              Save as Draft
            </Button>
          </div>
        </div>
      )}
    </Panel>
  );
}
