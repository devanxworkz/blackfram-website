import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../../components/Toast';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';

interface Enquiry {
  id: string;
  name: string;
  email: string;
  enquiry_type: string;
  subject: string;
  message: string;
  company: string | null;
  budget: string | null;
  status: string;
  created_at: string;
}

interface Subscriber {
  id: string;
  email: string;
  name: string | null;
  consent_given: boolean;
  status: string;
  created_at: string;
}

export default function Audience() {
  const toast = useToast();
  const [tab, setTab] = useState<'enquiries' | 'subscribers'>('enquiries');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'read' | 'replied' | 'archived'>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const enquiries = useAsync(() => api.get<{ enquiries: Enquiry[] }>('/api/audience/enquiries'));
  const subscribers = useAsync(() => api.get<{ subscribers: Subscriber[] }>('/api/audience/subscribers'));

  async function changeStatus(id: string, status: string) {
    try {
      await api.put(`/api/audience/enquiries/${id}/status`, { status });
      await enquiries.reload();
      toast.push(`Enquiry marked as ${status}.`, 'success');
    } catch {
      toast.push('Could not update status.', 'error');
    }
  }

  const loading = enquiries.loading || subscribers.loading;
  const error = enquiries.error || subscribers.error;

  if (loading && !enquiries.data && !subscribers.data) {
    return (
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between">
          <div className="h-8 w-64 rounded bg-surface animate-pulse" />
          <div className="h-10 w-48 rounded bg-surface animate-pulse" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
            <div className="bg-elevated border border-border rounded-lg h-28 animate-pulse" />
            <div className="bg-elevated border border-border rounded-lg h-28 animate-pulse" />
          </div>
          <aside className="lg:col-span-5 bg-elevated border border-border rounded-lg h-56 animate-pulse" />
        </div>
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
          <h1 className="font-headline text-headline-md text-ink">Could not load your inbox</h1>
          <p className="font-body text-body-md text-ink-muted max-w-sm">
            {error}
          </p>
          <button
            type="button"
            onClick={() => {
              void enquiries.reload();
              void subscribers.reload();
            }}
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

  const allEnquiries = enquiries.data?.enquiries ?? [];
  const allSubscribers = subscribers.data?.subscribers ?? [];

  if (allEnquiries.length === 0 && allSubscribers.length === 0) {
    return (
      <div className="max-w-2xl w-full mx-auto py-gutter-xl flex flex-col items-center justify-center text-center">
        <div className="bg-elevated border border-border rounded-lg p-gutter-xl w-full flex flex-col items-center gap-gutter-md">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none" className="text-ink-muted" aria-hidden="true">
            <rect x="12" y="18" width="40" height="28" rx="4" stroke="currentColor" strokeWidth="1.5" />
            <path d="M14 20l18 14 18-14" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="48" cy="20" r="3" fill="var(--color-accent)" />
          </svg>
          <h1 className="font-headline text-headline-md text-ink">No enquiries or subscribers yet</h1>
          <p className="font-body text-body-md text-ink-muted max-w-sm">
            Turn on the brand enquiry card or newsletter signup block in your Page Editor to collect leads here.
          </p>
          <Link
            to="/dashboard/editor"
            className="inline-flex items-center gap-1.5 px-gutter-lg min-h-11 rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover"
          >
            Open Page Editor
          </Link>
        </div>
      </div>
    );
  }

  const q = query.trim().toLowerCase();
  const filteredEnquiries = allEnquiries.filter((e) => {
    if (statusFilter !== 'all' && e.status !== statusFilter) return false;
    if (!q) return true;
    return (
      e.name.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.subject.toLowerCase().includes(q) ||
      (e.company ?? '').toLowerCase().includes(q)
    );
  });

  const filteredSubscribers = allSubscribers.filter((s) => {
    if (!q) return true;
    return s.email.toLowerCase().includes(q) || (s.name ?? '').toLowerCase().includes(q);
  });

  const activeEnquiry =
    filteredEnquiries.find((e) => e.id === selectedId) ?? filteredEnquiries[0] ?? null;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <h1 className="font-headline text-headline-lg text-ink">Enquiries &amp; Subscribers</h1>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div role="tablist" aria-label="Audience views" className="inline-flex items-center gap-gutter-xs p-1 bg-surface border border-border rounded">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'enquiries'}
              onClick={() => setTab('enquiries')}
              className={
                tab === 'enquiries'
                  ? 'px-gutter-md py-1.5 rounded-sm bg-elevated text-ink border border-border font-label text-label-md'
                  : 'px-gutter-md py-1.5 rounded-sm text-ink-muted hover:text-ink font-label text-label-md'
              }
            >
              Enquiries ({allEnquiries.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'subscribers'}
              onClick={() => setTab('subscribers')}
              className={
                tab === 'subscribers'
                  ? 'px-gutter-md py-1.5 rounded-sm bg-elevated text-ink border border-border font-label text-label-md'
                  : 'px-gutter-md py-1.5 rounded-sm text-ink-muted hover:text-ink font-label text-label-md'
              }
            >
              Subscribers ({allSubscribers.length})
            </button>
          </div>

          <a
            href={tab === 'enquiries' ? '/api/audience/enquiries/export.csv' : '/api/audience/subscribers/export.csv'}
            className="inline-flex items-center gap-1.5 px-gutter-md min-h-10 rounded bg-elevated border border-border font-label text-label-sm text-ink hover:bg-surface"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              download
            </span>
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tab === 'enquiries' ? 'Search enquiries…' : 'Search subscribers…'}
          aria-label={tab === 'enquiries' ? 'Search enquiries' : 'Search subscribers'}
          className="min-h-10 w-full sm:w-64 px-gutter-md rounded bg-elevated border border-border font-body text-body-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
        />

        {tab === 'enquiries' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'new', 'read', 'replied', 'archived'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={
                  statusFilter === st
                    ? 'px-3 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm capitalize'
                    : 'px-3 py-1 rounded-full bg-surface border border-border text-ink-muted hover:text-ink font-label text-label-sm capitalize'
                }
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Enquiries Split View */}
      {tab === 'enquiries' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
            {filteredEnquiries.length === 0 ? (
              <div className="bg-elevated border border-border rounded-lg p-gutter-xl text-center font-body text-body-sm text-ink-muted">
                No enquiries match your current filter.
              </div>
            ) : (
              filteredEnquiries.map((enq) => {
                const isSelected = activeEnquiry?.id === enq.id;
                const isNew = enq.status === 'new';
                return (
                  <button
                    key={enq.id}
                    type="button"
                    onClick={() => setSelectedId(enq.id)}
                    className={`w-full text-left bg-elevated rounded-lg p-gutter-md flex flex-col gap-gutter-xs border transition-colors ${
                      isSelected ? 'border-accent' : 'border-border hover:border-border-strong'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className="font-title text-title-md text-ink truncate">
                        {enq.company ? `${enq.company} · ` : `${enq.name} · `}
                        {enq.subject || enq.enquiry_type}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-label-sm capitalize shrink-0 ${
                          isNew
                            ? 'bg-accent-soft text-on-accent-soft'
                            : 'bg-surface text-ink-muted'
                        }`}
                      >
                        {enq.status}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-ink-muted line-clamp-2">
                      {enq.message}
                    </p>
                    <div className="flex items-center gap-gutter-md pt-1 font-mono text-mono-sm text-ink-muted">
                      {enq.budget && <span>Budget: {enq.budget}</span>}
                      <span>{new Date(enq.created_at).toLocaleDateString()}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Enquiry Detail Panel */}
          <aside className="lg:col-span-5 bg-elevated border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            {activeEnquiry ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-accent uppercase">
                    Enquiry Detail
                  </span>
                  <span className="font-mono text-mono-sm text-ink-muted truncate">
                    {activeEnquiry.email}
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-ink">
                  {activeEnquiry.company || activeEnquiry.name} · {activeEnquiry.subject || activeEnquiry.enquiry_type}
                </h2>
                <p className="font-body text-body-md text-ink-muted whitespace-pre-wrap">
                  {activeEnquiry.message}
                </p>
                {activeEnquiry.budget && (
                  <p className="font-mono text-mono-sm text-ink">
                    Budget: {activeEnquiry.budget}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-border">
                  <a
                    href={`mailto:${activeEnquiry.email}?subject=${encodeURIComponent(`Re: ${activeEnquiry.subject || 'Collaboration enquiry'}`)}`}
                    onClick={() => {
                      if (activeEnquiry.status === 'new' || activeEnquiry.status === 'read') {
                        void changeStatus(activeEnquiry.id, 'replied');
                      }
                    }}
                    className="flex-1 min-h-10 px-gutter-md rounded bg-accent text-on-accent font-label text-label-md hover:bg-accent-hover inline-flex items-center justify-center"
                  >
                    Reply via email
                  </a>
                  {activeEnquiry.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => void changeStatus(activeEnquiry.id, 'archived')}
                      className="px-gutter-md min-h-10 rounded bg-bg border border-border font-label text-label-md text-ink hover:bg-surface"
                    >
                      Archive
                    </button>
                  )}
                </div>
              </>
            ) : (
              <p className="font-body text-body-sm text-ink-muted">
                Select an enquiry on the left to inspect its details.
              </p>
            )}
          </aside>
        </div>
      )}

      {/* Subscribers Table */}
      {tab === 'subscribers' && (
        <div className="bg-elevated border border-border rounded-lg overflow-hidden">
          {filteredSubscribers.length === 0 ? (
            <div className="p-gutter-xl text-center font-body text-body-sm text-ink-muted">
              No subscribers yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface border-b border-border">
                  <tr>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-ink-muted">
                      Subscriber email
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-ink-muted">
                      Consent
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-ink-muted text-right">
                      Joined
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredSubscribers.map((sub) => (
                    <tr key={sub.id}>
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-ink">
                        {sub.email}
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <span
                          className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                            sub.consent_given
                              ? 'bg-success-soft text-on-success-soft'
                              : 'bg-surface text-ink-muted'
                          }`}
                        >
                          {sub.consent_given ? 'Verified' : sub.status}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-sm text-ink-muted">
                        {new Date(sub.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
