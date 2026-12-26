import { useState, type FormEvent } from 'react';
import { ICON_KEYS, LinkIcon } from '../../components/LinkIcon';
import { Button, Dialog } from '../../components/ui';
import { useAuth } from '../../context/AuthProvider';
import { useToast } from '../../components/Toast';
import { ApiError, api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import type { LinkItem } from '../../lib/types';

interface Draft {
  id?: string;
  title: string;
  url: string;
  icon: string;
  description: string;
  isFeatured: boolean;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}

const EMPTY: Draft = {
  title: '',
  url: '',
  icon: 'link',
  description: '',
  isFeatured: false,
  startsAt: '',
  endsAt: '',
  isActive: true,
};

export default function LinksManager() {
  const { profile } = useAuth();
  const toast = useToast();
  const { data, loading, error, setData, reload } = useAsync(() =>
    api.get<{ links: LinkItem[]; maxLinks?: number | null }>('/api/links'),
  );
  const [draft, setDraft] = useState<Draft>({ ...EMPTY });
  const [mobileFormOpen, setMobileFormOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');

  const links = data?.links ?? [];
  const maxLinks = data?.maxLinks ?? null;
  const filteredLinks = query.trim()
    ? links.filter(
        (l) =>
          l.title.toLowerCase().includes(query.trim().toLowerCase()) ||
          l.url.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : links;

  function openAdd() {
    setErrors({});
    setDraft({ ...EMPTY });
    setMobileFormOpen(true);
  }

  function openEdit(link: LinkItem) {
    setErrors({});
    setDraft({
      id: link.id,
      title: link.title,
      url: link.url,
      icon: link.icon,
      description: link.description ?? '',
      isFeatured: Boolean(link.isFeatured),
      startsAt: link.startsAt ? String(link.startsAt).slice(0, 10) : '',
      endsAt: link.endsAt ? String(link.endsAt).slice(0, 10) : '',
      isActive: link.isActive,
    });
    setMobileFormOpen(true);
  }

  function resetDraft() {
    setErrors({});
    setDraft({ ...EMPTY });
    setMobileFormOpen(false);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    const payload = {
      title: draft.title,
      url: draft.url,
      icon: draft.icon,
      description: draft.description.trim(),
      isFeatured: draft.isFeatured,
      startsAt: draft.startsAt ? new Date(draft.startsAt).toISOString() : null,
      endsAt: draft.endsAt ? new Date(draft.endsAt).toISOString() : null,
      isActive: draft.isActive,
    };
    try {
      if (draft.id) {
        const { link } = await api.put<{ link: LinkItem }>(`/api/links/${draft.id}`, payload);
        setData((prev) => ({
          links: (prev?.links ?? []).map((l) => (l.id === link.id ? link : l)),
        }));
      } else {
        const { link } = await api.post<{ link: LinkItem }>('/api/links', payload);
        setData((prev) => ({ links: [...(prev?.links ?? []), link] }));
      }
      resetDraft();
      toast.push('Link saved.', 'success');
    } catch (err) {
      if (err instanceof ApiError) {
        const fe: Record<string, string> = {};
        for (const d of err.details ?? []) {
          const key = d.path.split('.').pop() ?? d.path;
          if (!fe[key]) fe[key] = d.message;
        }
        setErrors(fe);
        if (Object.keys(fe).length === 0) toast.push(err.message, 'error');
      } else {
        toast.push('Could not save the link.', 'error');
      }
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(link: LinkItem) {
    try {
      const { link: updated } = await api.put<{ link: LinkItem }>(`/api/links/${link.id}`, {
        isActive: !link.isActive,
      });
      setData((prev) => ({
        links: (prev?.links ?? []).map((l) => (l.id === updated.id ? updated : l)),
      }));
    } catch {
      toast.push('Could not update the link.', 'error');
    }
  }

  const [deleteTarget, setDeleteTarget] = useState<LinkItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmRemove() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/api/links/${deleteTarget.id}`);
      setData((prev) => ({ links: (prev?.links ?? []).filter((l) => l.id !== deleteTarget.id) }));
      if (draft.id === deleteTarget.id) resetDraft();
      setDeleteTarget(null);
      toast.push('Link deleted.', 'success');
    } catch {
      toast.push('Could not delete the link.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  function remove(link: LinkItem) {
    setDeleteTarget(link);
  }

  async function move(index: number, delta: number) {
    const next = [...links];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target]!, next[index]!];
    const reordered = next.map((l, i) => ({ ...l, position: i }));
    setData({ links: reordered });
    try {
      const { links: saved } = await api.put<{ links: LinkItem[] }>('/api/links/reorder', {
        ids: reordered.map((l) => l.id),
      });
      setData({ links: saved });
    } catch {
      toast.push('Could not save the new order.', 'error');
      await reload();
    }
  }

  if (loading && !data) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <div className="h-8 w-36 rounded bg-surface animate-pulse" />
            <div className="h-10 w-28 rounded bg-surface animate-pulse" />
          </div>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="bg-elevated border border-border rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-sm flex-1">
                <div className="w-5 h-5 rounded bg-surface animate-pulse" />
                <div className="flex-1 flex flex-col gap-2">
                  <div className="h-4 w-56 rounded bg-surface animate-pulse" />
                  <div className="h-3 w-44 rounded bg-surface animate-pulse" />
                </div>
              </div>
              <div className="h-4 w-20 rounded bg-surface animate-pulse" />
            </div>
          ))}
        </div>
        <aside className="lg:col-span-5 bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="h-6 w-28 rounded bg-surface animate-pulse" />
          <div className="h-10 w-full rounded bg-surface animate-pulse" />
          <div className="h-10 w-full rounded bg-surface animate-pulse" />
          <div className="h-10 w-24 rounded bg-surface animate-pulse self-end" />
        </aside>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl w-full mx-auto py-gutter-xl">
        <div
          role="alert"
          className="bg-elevated border border-danger/40 rounded-lg p-gutter-xl w-full flex flex-col items-center text-center gap-gutter-md"
        >
          <div className="w-12 h-12 rounded-full bg-danger-soft text-on-danger-soft flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              error_outline
            </span>
          </div>
          <h1 className="font-headline text-headline-md text-ink">Could not load your links</h1>
          <p className="font-body text-body-md text-ink-muted max-w-sm">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void reload()}
            className="inline-flex items-center gap-1.5 px-gutter-lg min-h-11 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              refresh
            </span>
            <span>Try again</span>
          </button>
        </div>
      </div>
    );
  }

  if (links.length === 0 && !mobileFormOpen) {
    return (
      <div className="max-w-2xl w-full mx-auto py-gutter-xl flex flex-col items-center justify-center text-center">
        <div className="bg-elevated border border-border rounded-lg p-gutter-xl w-full flex flex-col items-center gap-gutter-md">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none" className="text-ink-muted" aria-hidden="true">
            <rect x="10" y="18" width="44" height="12" rx="6" stroke="currentColor" strokeWidth="1.5" />
            <rect x="10" y="36" width="44" height="12" rx="6" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="20" cy="24" r="2.5" fill="var(--color-accent)" />
          </svg>
          <h1 className="font-headline text-headline-md text-ink">No links added yet</h1>
          <p className="font-body text-body-md text-ink-muted max-w-sm">
            Add your first destination—a store, video, newsletter, or booking page—to show it on /u/{profile?.username ?? 'creator'}.
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-gutter-lg min-h-11 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Add your first link</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: Links List */}
      <div className="lg:col-span-7 flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h1 className="font-headline text-headline-lg text-ink">Your links</h1>
          <div className="flex items-center gap-gutter-sm">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter links…"
              aria-label="Filter links"
              className="min-h-10 w-36 sm:w-44 px-gutter-sm rounded bg-elevated border border-border font-body text-body-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 px-gutter-md min-h-10 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Add link</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {filteredLinks.map((link) => {
            const realIndex = links.findIndex((l) => l.id === link.id);
            const isScheduled = Boolean(link.startsAt || link.endsAt);
            const isSelected = draft.id === link.id;
            return (
              <article
                key={link.id}
                className={`bg-elevated rounded-lg p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm sm:gap-gutter-md border ${
                  link.isFeatured || isSelected ? 'border-accent' : 'border-border'
                }`}
              >
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <div className="flex flex-col shrink-0">
                    <button
                      type="button"
                      disabled={realIndex <= 0}
                      onClick={() => void move(realIndex, -1)}
                      aria-label={`Move ${link.title} up`}
                      className="text-ink-muted hover:text-ink disabled:opacity-30"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        keyboard_arrow_up
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={realIndex >= links.length - 1}
                      onClick={() => void move(realIndex, 1)}
                      aria-label={`Move ${link.title} down`}
                      className="text-ink-muted hover:text-ink disabled:opacity-30"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        keyboard_arrow_down
                      </span>
                    </button>
                  </div>
                  <span className="text-ink-muted shrink-0">
                    <LinkIcon name={link.icon} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-gutter-xs flex-wrap">
                      <h2 className="font-title text-title-md text-ink truncate">{link.title}</h2>
                      {link.isFeatured && (
                        <span className="px-2 py-0.5 rounded-full bg-accent-soft text-on-accent-soft font-label text-label-sm">
                          Featured
                        </span>
                      )}
                      {isScheduled && (
                        <span className="px-2 py-0.5 rounded-full bg-info-soft text-on-info-soft font-label text-label-sm">
                          Scheduled
                        </span>
                      )}
                      {!link.isActive && (
                        <span className="px-2 py-0.5 rounded-full bg-surface text-ink-muted font-label text-label-sm">
                          Hidden
                        </span>
                      )}
                      {maxLinks !== null && realIndex >= maxLinks && (
                        <span className="px-2 py-0.5 rounded-full bg-warning-soft text-on-warning-soft font-label text-label-sm">
                          Locked: upgrade to restore
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-mono-sm text-ink-muted block truncate">
                      {link.url}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-gutter-sm shrink-0 pt-gutter-xs sm:pt-0 border-t sm:border-t-0 border-border">
                  <span className="font-mono text-mono-md text-ink tabular-nums">
                    {link.clickCount.toLocaleString()} clicks
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void toggleActive(link)}
                      aria-label={link.isActive ? `Hide ${link.title}` : `Show ${link.title}`}
                      title={link.isActive ? 'Visible on page' : 'Hidden'}
                      className="min-h-9 min-w-9 flex items-center justify-center rounded border border-border text-ink-muted hover:text-ink"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {link.isActive ? 'visibility' : 'visibility_off'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(link)}
                      aria-label="Edit link"
                      className="min-h-9 min-w-9 flex items-center justify-center rounded border border-border text-ink-muted hover:text-ink"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        edit
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove(link)}
                      aria-label="Delete link"
                      className="min-h-9 min-w-9 flex items-center justify-center rounded border border-border text-ink-muted hover:text-danger"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Right: Add / Edit Link Form Panel */}
      <aside
        className={`lg:col-span-5 bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md ${
          mobileFormOpen ? 'flex' : 'hidden lg:flex'
        }`}
      >
        <h2 className="font-headline text-headline-md text-ink">
          {draft.id ? 'Edit link' : 'Add link'}
        </h2>

        <form onSubmit={save} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">Link title</span>
            <input
              type="text"
              required
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="2026 Kyoto Analog Film Presets"
              className="min-h-10 px-gutter-md rounded bg-bg border border-border font-body text-body-md text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {errors.title && (
              <span className="font-body text-body-sm text-danger">{errors.title}</span>
            )}
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">Destination URL</span>
            <input
              type="url"
              required
              value={draft.url}
              onChange={(e) => setDraft({ ...draft, url: e.target.value })}
              placeholder="https://ananya.store/kyoto-presets"
              className="min-h-10 px-gutter-md rounded bg-bg border border-border font-mono text-mono-md text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {errors.url && (
              <span className="font-body text-body-sm text-danger">{errors.url}</span>
            )}
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">Icon</span>
            <select
              value={draft.icon}
              onChange={(e) => setDraft({ ...draft, icon: e.target.value })}
              className="min-h-10 px-gutter-sm rounded bg-bg border border-border font-body text-body-md text-ink focus:border-accent focus:outline-none"
            >
              {ICON_KEYS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-ink">Starts at</span>
              <input
                type="date"
                value={draft.startsAt}
                onChange={(e) => setDraft({ ...draft, startsAt: e.target.value })}
                className="min-h-10 px-gutter-sm rounded bg-bg border border-border font-mono text-mono-sm text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-ink">Ends at</span>
              <input
                type="date"
                value={draft.endsAt}
                onChange={(e) => setDraft({ ...draft, endsAt: e.target.value })}
                className="min-h-10 px-gutter-sm rounded bg-bg border border-border font-mono text-mono-sm text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>
          </div>

          <label className="flex items-center gap-gutter-sm cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={draft.isFeatured}
              onChange={(e) => setDraft({ ...draft, isFeatured: e.target.checked })}
              className="rounded border-border text-accent focus:ring-accent"
            />
            <span className="font-label text-label-md text-ink">Pin as Featured Link</span>
          </label>

          <label className="flex items-center gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
              className="rounded border-border text-accent focus:ring-accent"
            />
            <span className="font-label text-label-md text-ink">Show on public page</span>
          </label>

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-border">
            <button
              type="button"
              onClick={resetDraft}
              className="px-gutter-md min-h-10 rounded bg-bg border border-border font-label text-label-md text-ink hover:bg-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-gutter-md min-h-10 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover disabled:opacity-60"
            >
              {busy ? 'Saving…' : 'Save link'}
            </button>
          </div>
        </form>
      </aside>

      <Dialog
        open={deleteTarget !== null}
        onClose={() => { if (!deleting) setDeleteTarget(null); }}
        title="Delete this link?"
        footer={
          <>
            <Button variant="ghost" disabled={deleting} onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={() => void confirmRemove()}>
              Delete link
            </Button>
          </>
        }
      >
        {deleteTarget && (
          <p className="text-sm leading-relaxed text-text">
            Remove <span className="font-semibold">&ldquo;{deleteTarget.title}&rdquo;</span> from your page? This cannot be undone.
          </p>
        )}
      </Dialog>
    </div>
  );
}
