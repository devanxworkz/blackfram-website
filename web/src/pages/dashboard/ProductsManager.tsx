import { useState, type FormEvent } from 'react';
import { ImageUploader } from '../../components/ImageUploader';
import { Button, Dialog } from '../../components/ui';
import { useToast } from '../../components/Toast';
import { ApiError, api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { formatMoney } from '../../lib/format';
import type { ProductItem } from '../../lib/types';

interface Draft {
  id?: string;
  title: string;
  description: string;
  imageUrl: string;
  price: string;
  currency: string;
  productType: string;
  category: string;
  ctaLabel: string;
  destinationUrl: string;
  isActive: boolean;
}

const EMPTY: Draft = {
  title: '',
  description: '',
  imageUrl: '',
  price: '',
  currency: 'INR',
  productType: 'digital',
  category: '',
  ctaLabel: 'View',
  destinationUrl: '',
  isActive: true,
};

const PRODUCT_TYPES = [
  { value: 'digital', label: 'Digital' },
  { value: 'ebook', label: 'Ebook' },
  { value: 'course', label: 'Course' },
  { value: 'coaching', label: 'Coaching' },
  { value: 'consultation', label: 'Consultation' },
  { value: 'affiliate', label: 'Affiliate' },
  { value: 'merch', label: 'Merch' },
  { value: 'service', label: 'Service' },
  { value: 'physical', label: 'Physical' },
  { value: 'other', label: 'Other' },
];

const CURRENCIES = [
  { value: 'INR', label: 'INR (₹)' },
  { value: 'USD', label: 'USD ($)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
  { value: 'CAD', label: 'CAD ($)' },
  { value: 'AUD', label: 'AUD ($)' },
];

export default function ProductsManager() {
  const toast = useToast();
  const { data, loading, error, setData, reload } = useAsync(() =>
    api.get<{ products: ProductItem[]; maxProducts?: number | null }>('/api/products'),
  );
  const [draft, setDraft] = useState<Draft>({ ...EMPTY });
  const [mobileFormOpen, setMobileFormOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const products = data?.products ?? [];
  const existingCategories = Array.from(
    new Set(
      products
        .map((p) => p.category?.trim())
        .filter((c): c is string => Boolean(c)),
    ),
  );

  function openAdd() {
    setErrors({});
    setDraft({ ...EMPTY });
    setMobileFormOpen(true);
  }

  function openEdit(p: ProductItem) {
    setErrors({});
    setDraft({
      id: p.id,
      title: p.title,
      description: p.description,
      imageUrl: p.imageUrl ?? '',
      price: p.pricePaise === null ? '' : String(p.pricePaise / 100),
      currency: p.currency || 'INR',
      productType: p.productType || 'digital',
      category: p.category ?? '',
      ctaLabel: p.ctaLabel || 'View',
      destinationUrl: p.destinationUrl,
      isActive: p.isActive,
    });
    setMobileFormOpen(true);
  }

  function resetDraft() {
    setErrors({});
    setDraft({ ...EMPTY });
    setMobileFormOpen(false);
  }

  function pricePayload(): number | null {
    if (draft.price.trim() === '') return null;
    const val = Number(draft.price);
    if (!Number.isFinite(val) || val < 0) return null;
    return Math.round(val * 100);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    const payload = {
      title: draft.title,
      description: draft.description,
      imageUrl: draft.imageUrl,
      pricePaise: pricePayload(),
      currency: draft.currency,
      productType: draft.productType,
      category: draft.category.trim() || null,
      ctaLabel: draft.ctaLabel.trim() || 'View',
      destinationUrl: draft.destinationUrl,
      isActive: draft.isActive,
    };
    try {
      if (draft.id) {
        const { product } = await api.put<{ product: ProductItem }>(`/api/products/${draft.id}`, payload);
        setData((prev) => ({
          products: (prev?.products ?? []).map((p) => (p.id === product.id ? product : p)),
        }));
      } else {
        const { product } = await api.post<{ product: ProductItem }>('/api/products', payload);
        setData((prev) => ({ products: [...(prev?.products ?? []), product] }));
      }
      resetDraft();
      toast.push('Product saved.', 'success');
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
        toast.push('Could not save the product.', 'error');
      }
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(p: ProductItem) {
    try {
      const { product } = await api.put<{ product: ProductItem }>(`/api/products/${p.id}`, {
        isActive: !p.isActive,
      });
      setData((prev) => ({
        products: (prev?.products ?? []).map((x) => (x.id === product.id ? product : x)),
      }));
    } catch {
      toast.push('Could not update the product.', 'error');
    }
  }

  const [deleteTarget, setDeleteTarget] = useState<ProductItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmRemove() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/api/products/${deleteTarget.id}`);
      setData((prev) => ({ products: (prev?.products ?? []).filter((x) => x.id !== deleteTarget.id) }));
      if (draft.id === deleteTarget.id) resetDraft();
      setDeleteTarget(null);
      toast.push('Product deleted.', 'success');
    } catch {
      toast.push('Could not delete the product.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  function remove(p: ProductItem) {
    setDeleteTarget(p);
  }

  async function move(index: number, delta: number) {
    const next = [...products];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target]!, next[index]!];
    const reordered = next.map((p, i) => ({ ...p, position: i }));
    setData({ products: reordered });
    try {
      const { products: saved } = await api.put<{ products: ProductItem[] }>('/api/products/reorder', {
        ids: reordered.map((p) => p.id),
      });
      setData({ products: saved });
    } catch {
      toast.push('Could not save the new order.', 'error');
      await reload();
    }
  }

  if (loading && !data) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="h-8 w-64 rounded bg-surface animate-pulse" />
          <div className="bg-elevated border border-border rounded-lg p-gutter-md h-28 animate-pulse" />
          <div className="bg-elevated border border-border rounded-lg p-gutter-md h-28 animate-pulse" />
        </div>
        <aside className="lg:col-span-5 bg-elevated border border-border rounded-lg p-gutter-lg h-80 animate-pulse" />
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
          <h1 className="font-headline text-headline-md text-ink">Could not load your storefront</h1>
          <p className="font-body text-body-md text-ink-muted max-w-sm">{error}</p>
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

  if (products.length === 0 && !mobileFormOpen) {
    return (
      <div className="max-w-2xl w-full mx-auto py-gutter-xl flex flex-col items-center justify-center text-center">
        <div className="bg-elevated border border-border rounded-lg p-gutter-xl w-full flex flex-col items-center gap-gutter-md">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none" className="text-ink-muted" aria-hidden="true">
            <rect x="14" y="16" width="36" height="34" rx="4" stroke="currentColor" strokeWidth="1.5" />
            <path d="M24 22c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="32" cy="34" r="3" fill="var(--color-accent)" />
          </svg>
          <h1 className="font-headline text-headline-md text-ink">No products listed yet</h1>
          <p className="font-body text-body-md text-ink-muted max-w-sm">
            Sell presets, guides, or 1:1 sessions directly from your page with UPI or card links.
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-gutter-lg min-h-11 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Add your first product</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: Product List */}
      <div className="lg:col-span-7 flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h1 className="font-headline text-headline-lg text-ink">Digital Products &amp; Services</h1>
          <button
            type="button"
            onClick={openAdd}
            className="lg:hidden inline-flex items-center gap-1 px-gutter-md min-h-10 rounded bg-accent text-on-accent font-label text-label-md shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Add product</span>
          </button>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {products.map((p, idx) => {
            const typeLabel =
              PRODUCT_TYPES.find((t) => t.value === p.productType)?.label ?? p.productType ?? 'Digital';
            const isSelected = draft.id === p.id;
            const maxProducts = data?.maxProducts ?? null;
            const isLocked = maxProducts !== null && idx >= maxProducts;
            return (
              <article
                key={p.id}
                className={`bg-elevated rounded-lg p-gutter-md flex items-center gap-gutter-md border ${
                  isSelected ? 'border-accent' : 'border-border'
                }`}
              >
                {p.imageUrl ? (
                  <img
                    src={p.imageUrl}
                    alt={p.title}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded object-cover border border-border shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded bg-surface border border-border flex items-center justify-center text-ink-muted shrink-0">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                      shopping_bag
                    </span>
                  </div>
                )}

                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-mono-sm text-accent uppercase">{typeLabel}</span>
                      {p.category && (
                        <span className="px-2 py-0.5 rounded-full bg-accent-soft text-accent font-label text-[11px] truncate">
                          {p.category}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-mono-md text-ink tabular-nums">
                      {p.pricePaise !== null ? `${formatMoney(p.pricePaise, p.currency)} ${p.currency}` : 'Free / Custom'}
                    </span>
                  </div>
                  <h2 className="font-title text-title-md text-ink truncate">{p.title}</h2>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="font-body text-body-sm text-ink-muted truncate">
                      CTA: &ldquo;{p.ctaLabel || 'View'}&rdquo;{!p.isActive ? ' · Hidden' : ''}
                    </span>
                    {isLocked && (
                      <span className="px-2 py-0.5 rounded-full bg-warning-soft text-on-warning-soft font-label text-label-sm shrink-0">
                        Locked: upgrade to restore
                      </span>
                    )}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => void move(idx, -1)}
                        aria-label="Move up"
                        className="p-1 rounded text-ink-muted hover:text-ink disabled:opacity-30"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          keyboard_arrow_up
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={idx === products.length - 1}
                        onClick={() => void move(idx, 1)}
                        aria-label="Move down"
                        className="p-1 rounded text-ink-muted hover:text-ink disabled:opacity-30"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          keyboard_arrow_down
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleActive(p)}
                        aria-label={p.isActive ? 'Hide product' : 'Show product'}
                        className="p-1 rounded text-ink-muted hover:text-ink"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          {p.isActive ? 'visibility' : 'visibility_off'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        aria-label="Edit product"
                        className="p-1 rounded text-ink-muted hover:text-ink"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          edit
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void remove(p)}
                        aria-label="Delete product"
                        className="p-1 rounded text-ink-muted hover:text-danger"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Right: Add or Edit Product Form */}
      <aside
        className={`lg:col-span-5 bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md ${
          mobileFormOpen ? 'flex' : 'hidden lg:flex'
        }`}
      >
        <h2 className="font-headline text-headline-md text-ink">
          {draft.id ? 'Edit product' : 'Add or edit product'}
        </h2>

        <form onSubmit={save} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">Product type</span>
            <select
              value={draft.productType}
              onChange={(e) => setDraft({ ...draft, productType: e.target.value })}
              className="min-h-10 px-gutter-sm rounded bg-bg border border-border font-body text-body-md text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {PRODUCT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">Category (optional)</span>
            <input
              type="text"
              maxLength={40}
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              placeholder="e.g. Chocolate, Presets, Courses"
              className="min-h-10 px-gutter-md rounded bg-bg border border-border font-body text-body-md text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {existingCategories.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {existingCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setDraft({ ...draft, category: draft.category === cat ? '' : cat })}
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors ${
                      draft.category === cat
                        ? 'bg-accent text-on-accent border-accent'
                        : 'bg-surface text-ink-muted border-border hover:text-ink'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
            {errors.category && (
              <span className="font-body text-body-sm text-danger">{errors.category}</span>
            )}
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">Title</span>
            <input
              type="text"
              required
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="Warm Film Lightroom Presets"
              className="min-h-10 px-gutter-md rounded bg-bg border border-border font-body text-body-md text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {errors.title && (
              <span className="font-body text-body-sm text-danger">{errors.title}</span>
            )}
          </label>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-ink">Currency</span>
              <select
                value={draft.currency}
                onChange={(e) => setDraft({ ...draft, currency: e.target.value })}
                className="min-h-10 px-gutter-sm rounded bg-bg border border-border font-mono text-mono-md text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-ink">Price</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={draft.price}
                onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                placeholder="799"
                className="min-h-10 px-gutter-md rounded bg-bg border border-border font-mono text-mono-md text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary tabular-nums"
              />
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">Custom CTA label</span>
            <input
              type="text"
              value={draft.ctaLabel}
              onChange={(e) => setDraft({ ...draft, ctaLabel: e.target.value })}
              placeholder="Get presets"
              className="min-h-10 px-gutter-md rounded bg-bg border border-border font-body text-body-md text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">Destination / Checkout URL</span>
            <input
              type="url"
              required
              value={draft.destinationUrl}
              onChange={(e) => setDraft({ ...draft, destinationUrl: e.target.value })}
              placeholder="https://ananya.store/kyoto-presets"
              className="min-h-10 px-gutter-md rounded bg-bg border border-border font-mono text-mono-md text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {errors.destinationUrl && (
              <span className="font-body text-body-sm text-danger">{errors.destinationUrl}</span>
            )}
          </label>

          {/* Device Image Upload */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">Product photo</span>
            <div className="flex items-center gap-gutter-md rounded border border-border bg-bg p-gutter-sm">
              {draft.imageUrl ? (
                <img
                  src={draft.imageUrl}
                  alt="Product preview"
                  className="h-14 w-14 rounded object-cover border border-border shrink-0"
                />
              ) : (
                <div className="h-14 w-14 rounded bg-surface border border-border flex items-center justify-center text-ink-muted shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    image
                  </span>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <ImageUploader
                  label={draft.imageUrl ? 'Replace photo' : 'Upload from device'}
                  onUploaded={(url) => setDraft({ ...draft, imageUrl: url })}
                />
                {draft.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, imageUrl: '' })}
                    className="font-label text-label-sm text-ink-muted hover:text-danger"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">Description</span>
            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder="12 Lightroom profiles tuned for analog film tones."
              className="px-gutter-md py-gutter-sm rounded bg-bg border border-border font-body text-body-md text-ink focus:border-accent focus:outline-none"
            />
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
              {busy ? 'Saving…' : 'Save product'}
            </button>
          </div>
        </form>
      </aside>

      <Dialog
        open={deleteTarget !== null}
        onClose={() => { if (!deleting) setDeleteTarget(null); }}
        title="Delete this product?"
        footer={
          <>
            <Button variant="ghost" disabled={deleting} onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={() => void confirmRemove()}>
              Delete product
            </Button>
          </>
        }
      >
        {deleteTarget && (
          <p className="text-sm leading-relaxed text-text">
            Remove <span className="font-semibold">&ldquo;{deleteTarget.title}&rdquo;</span> from your storefront? This cannot be undone.
          </p>
        )}
      </Dialog>
    </div>
  );
}
