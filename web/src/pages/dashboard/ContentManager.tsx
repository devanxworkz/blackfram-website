import { useState, type FormEvent } from 'react';
import { ImageUploader } from '../../components/ImageUploader';
import { Skeleton } from '../../components/ui';
import { ErrorState } from '../../components/States';
import { useToast } from '../../components/Toast';
import { ApiError, api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';

interface ContentItem {
  id: string;
  contentType: string;
  title: string;
  description: string;
  url: string;
  thumbnailUrl: string | null;
  position: number;
  isActive: boolean;
  clickCount: number;
}

const CONTENT_TYPES = [
  { value: 'youtube', label: 'YouTube' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'podcast', label: 'Podcast' },
  { value: 'spotify', label: 'Spotify' },
  { value: 'article', label: 'Article' },
  { value: 'photography', label: 'Photography' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'music', label: 'Music' },
  { value: 'post', label: 'Featured Post' },
];

interface Draft {
  id?: string;
  contentType: string;
  title: string;
  description: string;
  url: string;
  thumbnailUrl: string;
  isActive: boolean;
}

const EMPTY_DRAFT: Draft = {
  contentType: 'youtube',
  title: '',
  description: '',
  url: '',
  thumbnailUrl: '',
  isActive: true,
};

export default function ContentManager() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() =>
    api.get<{ items: ContentItem[] }>('/api/content'),
  );

  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function openAdd() {
    setFormError(null);
    setDraft({ ...EMPTY_DRAFT });
  }

  function openEdit(item: ContentItem) {
    setFormError(null);
    setDraft({
      id: item.id,
      contentType: item.contentType,
      title: item.title,
      description: item.description ?? '',
      url: item.url,
      thumbnailUrl: item.thumbnailUrl ?? '',
      isActive: item.isActive,
    });
  }

  async function saveItem(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setFormError(null);
    const payload = {
      contentType: draft.contentType,
      title: draft.title.trim(),
      description: draft.description.trim(),
      url: draft.url.trim(),
      thumbnailUrl: draft.thumbnailUrl.trim() || null,
      isActive: draft.isActive,
    };
    try {
      if (draft.id) {
        await api.put(`/api/content/${draft.id}`, payload);
        toast.push('Content updated.', 'success');
      } else {
        await api.post('/api/content', payload);
        toast.push('Content item added.', 'success');
      }
      setDraft(null);
      await reload();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not save content.');
    } finally {
      setBusy(false);
    }
  }

  async function toggle(item: ContentItem) {
    try {
      await api.put(`/api/content/${item.id}`, { isActive: !item.isActive });
      await reload();
    } catch {
      toast.push('Could not update visibility.', 'error');
    }
  }

  async function remove(id: string) {
    if (!window.confirm('Delete this content item?')) return;
    try {
      await api.delete(`/api/content/${id}`);
      await reload();
      toast.push('Content removed.', 'success');
    } catch {
      toast.push('Could not delete content.', 'error');
    }
  }

  if (loading && !data) {
    return (
      <div className="flex flex-col gap-gutter-lg">
        <Skeleton className="h-14 w-72 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          <Skeleton className="h-64 rounded-lg" />
          <Skeleton className="h-64 rounded-lg" />
          <Skeleton className="h-64 rounded-lg" />
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Could not load content" message={error} onRetry={reload} />;
  }

  const items = data?.items ?? [];

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-ink">Content Showcase</h1>
          <p className="font-body text-body-md text-ink-muted">
            Embed your latest YouTube films, podcasts, articles, and photography portfolios directly on your creator page.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-gutter-md min-h-10 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span>Add content</span>
        </button>
      </div>

      {/* 3-Column Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
        {items.map((item) => {
          const typeLabel =
            CONTENT_TYPES.find((t) => t.value === item.contentType)?.label ?? item.contentType;
          return (
            <article
              key={item.id}
              className="bg-elevated border border-border rounded-lg overflow-hidden flex flex-col"
            >
              {item.thumbnailUrl ? (
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  className="w-full h-40 object-cover border-b border-border"
                />
              ) : (
                <div className="w-full h-40 bg-surface border-b border-border flex flex-col items-center justify-center gap-1 text-ink-muted">
                  <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                    perm_media
                  </span>
                  <span className="font-mono text-mono-sm uppercase">{typeLabel}</span>
                </div>
              )}

              <div className="p-gutter-md flex flex-col gap-gutter-sm flex-1 justify-between">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-accent uppercase">
                      {typeLabel}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                        item.isActive
                          ? 'bg-success-soft text-on-success-soft'
                          : 'bg-surface text-ink-muted'
                      }`}
                    >
                      {item.isActive ? 'Visible' : 'Hidden'}
                    </span>
                  </div>
                  <h2 className="font-title text-title-md text-ink">{item.title}</h2>
                  {item.description && (
                    <p className="font-body text-body-sm text-ink-muted line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-gutter-sm border-t border-border">
                  <div className="flex items-center gap-gutter-md">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="font-label text-label-sm text-ink-muted hover:text-ink"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggle(item)}
                      className="font-label text-label-sm text-ink-muted hover:text-ink"
                    >
                      {item.isActive ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => void remove(item.id)}
                    className="font-label text-label-sm text-ink-muted hover:text-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          );
        })}

        {/* Add Content Card */}
        <div className="bg-surface border border-dashed border-border-strong rounded-lg p-gutter-lg flex flex-col items-center justify-center text-center gap-gutter-sm min-h-[260px]">
          <span className="material-symbols-outlined text-[28px] text-accent" aria-hidden="true">
            add_photo_alternate
          </span>
          <h2 className="font-title text-title-md text-ink">Add new media item</h2>
          <p className="font-body text-body-sm text-ink-muted">
            Supports YouTube, Instagram, TikTok, Spotify, Podcast, or Portfolio links.
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="mt-gutter-xs px-gutter-md py-2 rounded bg-elevated border border-border font-label text-label-md text-ink hover:bg-bg"
          >
            Choose media type
          </button>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-gutter-md">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ct-modal-title"
            className="w-full max-w-lg rounded-lg border border-border bg-elevated p-gutter-lg shadow-pop flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 id="ct-modal-title" className="font-headline text-headline-md text-ink">
                {draft.id ? 'Edit content item' : 'Add content item'}
              </h2>
              <button
                type="button"
                onClick={() => setDraft(null)}
                aria-label="Close modal"
                className="p-1.5 rounded text-ink-muted hover:text-ink"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form onSubmit={saveItem} className="flex flex-col gap-gutter-md">
              {formError && (
                <div role="alert" className="p-gutter-sm rounded bg-danger-soft text-on-danger-soft font-body text-body-sm">
                  {formError}
                </div>
              )}

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-ink">Content type</span>
                <select
                  value={draft.contentType}
                  onChange={(e) => setDraft({ ...draft, contentType: e.target.value })}
                  className="min-h-10 px-gutter-sm rounded bg-bg border border-border font-body text-body-md text-ink focus:border-accent focus:outline-none"
                >
                  {CONTENT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-ink">Title</span>
                <input
                  type="text"
                  required
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="Kyoto at Dawn — 14 min film"
                  className="min-h-10 px-gutter-md rounded bg-bg border border-border font-body text-body-md text-ink focus:border-accent focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-ink">Media / Destination URL</span>
                <input
                  type="url"
                  required
                  value={draft.url}
                  onChange={(e) => setDraft({ ...draft, url: e.target.value })}
                  placeholder="https://youtube.com/watch?v=..."
                  className="min-h-10 px-gutter-md rounded bg-bg border border-border font-mono text-mono-md text-ink focus:border-accent focus:outline-none"
                />
              </label>

              {/* Device Image Upload (no raw URL input needed) */}
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-ink">Cover photo (optional)</span>
                <div className="flex items-center gap-gutter-md rounded border border-border bg-bg p-gutter-sm">
                  {draft.thumbnailUrl ? (
                    <img
                      src={draft.thumbnailUrl}
                      alt="Cover preview"
                      className="h-14 w-20 rounded object-cover border border-border shrink-0"
                    />
                  ) : (
                    <div className="h-14 w-20 rounded bg-surface border border-border flex items-center justify-center text-ink-muted shrink-0">
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        image
                      </span>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <ImageUploader
                      label={draft.thumbnailUrl ? 'Replace photo' : 'Upload from device'}
                      onUploaded={(uploadedUrl) =>
                        setDraft((prev) => (prev ? { ...prev, thumbnailUrl: uploadedUrl } : prev))
                      }
                    />
                    {draft.thumbnailUrl && (
                      <button
                        type="button"
                        onClick={() => setDraft({ ...draft, thumbnailUrl: '' })}
                        className="font-label text-label-sm text-ink-muted hover:text-danger"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-ink">Description (optional)</span>
                <textarea
                  rows={2}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  placeholder="Short note for your visitors..."
                  className="px-gutter-md py-gutter-sm rounded bg-bg border border-border font-body text-body-md text-ink focus:border-accent focus:outline-none"
                />
              </label>

              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-border">
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="px-gutter-md min-h-10 rounded bg-bg border border-border font-label text-label-md text-ink hover:bg-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-gutter-md min-h-10 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover disabled:opacity-60"
                >
                  {busy ? 'Saving…' : 'Save content'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
