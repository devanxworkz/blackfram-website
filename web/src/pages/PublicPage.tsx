import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PublicView, type PublicViewData } from '../components/PublicView';
import { Brand } from '../components/Brand';
import { Alert, Button, Dialog, Field, Input, Select, Spinner, Textarea } from '../components/ui';
import { useToast } from '../components/Toast';
import { ApiError, api } from '../lib/api';
import type { Layout, ThemeKey } from '../lib/types';

interface ServerPage {
  username: string;
  displayName: string;
  bio: string;
  headline?: string | null;
  intro?: string | null;
  sectionsConfig?: { key: string; label: string; visible: boolean }[] | null;
  hideBranding?: boolean;
  avatarUrl: string | null;
  whatsappNumber: string | null;
  upiId: string | null;
  upiQrUrl: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  theme: { themeKey: ThemeKey; layout: Layout; accent: string };
  appearance: unknown;
  links: { id: string; title: string; url: string; icon: string; description?: string; thumbnailUrl?: string | null; isFeatured?: boolean; position: number }[];
  content?: { id: string; contentType: string; title: string; description: string; url: string; thumbnailUrl: string | null; position: number }[];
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
    position: number;
  }[];
}

const viewed = new Set<string>();

export default function PublicPage() {
  const { username = '' } = useParams();
  const toast = useToast();
  const [page, setPage] = useState<ServerPage | null>(null);
  const [status, setStatus] = useState<'loading' | 'ok' | 'missing'>('loading');
  const requestedRef = useRef(false);

  const [modal, setModal] = useState<'enquiry' | 'newsletter' | 'report' | null>(null);
  const [busy, setBusy] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Enquiry fields
  const [enqName, setEnqName] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqType, setEnqType] = useState<'general' | 'collaboration' | 'booking'>('collaboration');
  const [enqSubject, setEnqSubject] = useState('');
  const [enqMessage, setEnqMessage] = useState('');
  const [enqCompany, setEnqCompany] = useState('');
  const [enqBudget, setEnqBudget] = useState('');

  // Newsletter fields
  const [subName, setSubName] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subConsent, setSubConsent] = useState(false);

  // Report fields
  const [repReason, setRepReason] = useState('Spam or misleading links');
  const [repDetails, setRepDetails] = useState('');
  const [repEmail, setRepEmail] = useState('');

  useEffect(() => {
    let active = true;
    setStatus('loading');
    api
      .get<{ page: ServerPage }>(`/api/public/${encodeURIComponent(username)}`)
      .then((res) => {
        if (!active) return;
        setPage(res.page);
        setStatus('ok');
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 404) setStatus('missing');
        else setStatus('missing');
      });
    return () => {
      active = false;
    };
  }, [username]);

  // Record a single view per page-load (StrictMode double-invoke safe).
  useEffect(() => {
    if (status !== 'ok' || requestedRef.current) return;
    requestedRef.current = true;
    const key = username.toLowerCase();
    if (viewed.has(key)) return;
    viewed.add(key);
    void api
      .post(`/api/public/${encodeURIComponent(username)}/view`, { referrer: document.referrer || undefined })
      .catch(() => undefined);
  }, [status, username]);

  useEffect(() => {
    if (page?.metaTitle) document.title = page.metaTitle;
    else if (page?.displayName) document.title = `${page.displayName} · BLACKFRAM`;
    return () => {
      document.title = 'BLACKFRAM';
    };
  }, [page]);

  function trackClick(linkId: string) {
    if (linkId === 'whatsapp') {
      void api.post(`/api/public/${encodeURIComponent(username)}/whatsapp-click`).catch(() => undefined);
      return;
    }
    void api.post(`/api/public/${encodeURIComponent(username)}/click/${linkId}`).catch(() => undefined);
  }

  function trackProductClick(productId: string) {
    void api.post(`/api/public/${encodeURIComponent(username)}/product-click/${productId}`).catch(() => undefined);
  }

  function openModal(kind: 'enquiry' | 'newsletter' | 'report') {
    setModalError(null);
    setModal(kind);
  }

  async function submitEnquiry(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setModalError(null);
    try {
      await api.post(`/api/public/${encodeURIComponent(username)}/enquiry`, {
        name: enqName.trim(),
        email: enqEmail.trim(),
        enquiryType: enqType,
        subject: enqSubject.trim(),
        message: enqMessage.trim(),
        company: enqCompany.trim() || undefined,
        budget: enqBudget.trim() || undefined,
      });
      setModal(null);
      setEnqName('');
      setEnqEmail('');
      setEnqSubject('');
      setEnqMessage('');
      setEnqCompany('');
      setEnqBudget('');
      toast.push('Your enquiry has been sent!', 'success');
    } catch (err) {
      setModalError(err instanceof ApiError ? err.message : 'Could not send enquiry.');
    } finally {
      setBusy(false);
    }
  }

  async function submitNewsletter(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setModalError(null);
    try {
      await api.post(`/api/public/${encodeURIComponent(username)}/subscribe`, {
        name: subName.trim() || undefined,
        email: subEmail.trim(),
        consentGiven: subConsent,
      });
      setModal(null);
      setSubName('');
      setSubEmail('');
      setSubConsent(false);
      toast.push('Subscribed! Thank you for joining.', 'success');
    } catch (err) {
      setModalError(err instanceof ApiError ? err.message : 'Could not subscribe.');
    } finally {
      setBusy(false);
    }
  }

  async function submitReport(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setModalError(null);
    try {
      await api.post(`/api/public/${encodeURIComponent(username)}/report`, {
        reason: repReason,
        details: repDetails.trim(),
        reporterEmail: repEmail.trim() || undefined,
      });
      setModal(null);
      setRepDetails('');
      setRepEmail('');
      toast.push('Report submitted for moderation review.', 'success');
    } catch (err) {
      setModalError(err instanceof ApiError ? err.message : 'Could not submit report.');
    } finally {
      setBusy(false);
    }
  }

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-7 bg-bg px-6">
        <Brand to="/" size="md" />
        <div className="flex items-center gap-2.5 rounded-full border border-border bg-elevated px-4 py-2 text-xs font-medium text-text-muted shadow-card">
          <Spinner className="h-3.5 w-3.5" />
          Opening page…
          <span className="sr-only">Loading page</span>
        </div>
      </div>
    );
  }

  if (status === 'missing' || !page) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-bg px-6 py-16 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 mx-auto h-px max-w-3xl bg-gradient-to-r from-transparent via-[#dccdb8] to-transparent"
        />
        <Brand to="/" size="md" />
        <p className="label-mono mt-10">Page not found</p>
        <h1 className="mt-3 max-w-lg font-display text-[2rem] leading-[1.1] tracking-[-0.025em] text-text sm:text-[2.6rem]">
          This page is not available
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-text-muted">
          The creator may have unpublished it, or the link is wrong. Check the address and try
          again.
        </p>
        <Link
          to="/"
          className="mt-7 inline-flex h-11 items-center justify-center rounded-[10px] border border-transparent bg-accent px-5 text-sm font-semibold text-on-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(23,19,15,0.18)] transition-colors hover:bg-accent-hover"
        >
          Go to BLACKFRAM
        </Link>
        <p className="mt-8 text-xs text-text-muted">
          Want an address of your own?{' '}
          <Link to="/register" className="font-semibold text-accent underline-offset-4 hover:underline">
            Create your page — free
          </Link>
        </p>
      </div>
    );
  }

  const data: PublicViewData = {
    username: page.username,
    displayName: page.displayName,
    bio: page.bio,
    headline: page.headline ?? null,
    intro: page.intro ?? null,
    sectionsConfig: page.sectionsConfig ?? null,
    hideBranding: Boolean(page.hideBranding),
    avatarUrl: page.avatarUrl,
    whatsappNumber: page.whatsappNumber,
    upiId: page.upiId,
    upiQrUrl: page.upiQrUrl,
    theme: page.theme,
    appearance: page.appearance,
    links: page.links.map((l) => ({
      id: l.id,
      title: l.title,
      url: l.url,
      icon: l.icon,
      description: l.description,
      thumbnailUrl: l.thumbnailUrl ?? null,
      isFeatured: l.isFeatured,
    })),
    content: (page.content ?? []).map((c) => ({
      id: c.id,
      contentType: c.contentType,
      title: c.title,
      description: c.description,
      url: c.url,
      thumbnailUrl: c.thumbnailUrl,
    })),
    products: page.products.map((p) => ({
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
    <>
      <PublicView
        data={data}
        onLinkClick={trackClick}
        onProductClick={trackProductClick}
        onOpenEnquiry={() => openModal('enquiry')}
        onOpenNewsletter={() => openModal('newsletter')}
        onOpenReport={() => openModal('report')}
      />

      <Dialog
        open={modal === 'enquiry'}
        onClose={() => setModal(null)}
        title={`Send an enquiry to ${page.displayName}`}
      >
        <p className="mb-3 text-xs text-text-muted">For brand collaborations, bookings, or general questions.</p>
        <form onSubmit={submitEnquiry} className="space-y-4">
          {modalError && <Alert tone="danger">{modalError}</Alert>}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Your name" htmlFor="enq-name" required>
              <Input id="enq-name" required value={enqName} onChange={(e) => setEnqName(e.target.value)} />
            </Field>
            <Field label="Email" htmlFor="enq-email" required>
              <Input id="enq-email" type="email" required value={enqEmail} onChange={(e) => setEnqEmail(e.target.value)} />
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Enquiry type" htmlFor="enq-type">
              <Select id="enq-type" value={enqType} onChange={(e) => setEnqType(e.target.value as 'general' | 'collaboration' | 'booking')}>
                <option value="collaboration">Brand collaboration</option>
                <option value="booking">Booking / Event</option>
                <option value="general">General</option>
              </Select>
            </Field>
            <Field label="Budget (optional)" htmlFor="enq-budget">
              <Input id="enq-budget" placeholder="e.g. ₹25,000 / $500" value={enqBudget} onChange={(e) => setEnqBudget(e.target.value)} />
            </Field>
          </div>
          <Field label="Company / Brand (optional)" htmlFor="enq-company">
            <Input id="enq-company" value={enqCompany} onChange={(e) => setEnqCompany(e.target.value)} />
          </Field>
          <Field label="Subject" htmlFor="enq-subject" required>
            <Input id="enq-subject" required value={enqSubject} onChange={(e) => setEnqSubject(e.target.value)} />
          </Field>
          <Field label="Message" htmlFor="enq-msg" required>
            <Textarea id="enq-msg" rows={3} required value={enqMessage} onChange={(e) => setEnqMessage(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button type="submit" loading={busy}>Send enquiry</Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={modal === 'newsletter'}
        onClose={() => setModal(null)}
        title={`Subscribe to ${page.displayName}`}
      >
        <p className="mb-3 text-xs text-text-muted">Get updates directly from this creator.</p>
        <form onSubmit={submitNewsletter} className="space-y-4">
          {modalError && <Alert tone="danger">{modalError}</Alert>}
          <Field label="Name (optional)" htmlFor="sub-name">
            <Input id="sub-name" value={subName} onChange={(e) => setSubName(e.target.value)} />
          </Field>
          <Field label="Email address" htmlFor="sub-email" required>
            <Input id="sub-email" type="email" required value={subEmail} onChange={(e) => setSubEmail(e.target.value)} />
          </Field>
          <label className="flex items-start gap-2.5 text-xs text-text-muted">
            <input
              type="checkbox"
              checked={subConsent}
              onChange={(e) => setSubConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-border accent-accent"
              required
            />
            <span>I agree to receive updates from {page.displayName} and understand I can unsubscribe anytime.</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button type="submit" loading={busy} disabled={!subConsent}>Subscribe</Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={modal === 'report'}
        onClose={() => setModal(null)}
        title="Report this page"
      >
        <p className="mb-3 text-xs text-text-muted">Flag spam, impersonation, or unsafe links for platform review.</p>
        <form onSubmit={submitReport} className="space-y-4">
          {modalError && <Alert tone="danger">{modalError}</Alert>}
          <Field label="Reason" htmlFor="rep-reason">
            <Select id="rep-reason" value={repReason} onChange={(e) => setRepReason(e.target.value)}>
              <option value="Spam or misleading links">Spam or misleading links</option>
              <option value="Impersonation">Impersonation</option>
              <option value="Scam or fraud">Scam or fraud</option>
              <option value="Inappropriate content">Inappropriate content</option>
            </Select>
          </Field>
          <Field label="Details (optional)" htmlFor="rep-details">
            <Textarea id="rep-details" rows={3} value={repDetails} onChange={(e) => setRepDetails(e.target.value)} />
          </Field>
          <Field label="Your email (optional)" htmlFor="rep-email">
            <Input id="rep-email" type="email" value={repEmail} onChange={(e) => setRepEmail(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button type="submit" variant="danger" loading={busy}>Submit report</Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
