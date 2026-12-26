import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import { Field, Input } from '../../components/ui';
import { IconArrowRight } from '../../components/icons';
import { ApiError, api } from '../../lib/api';
import { BUSINESS_CONFIG } from '../../lib/business';
import { useSeo } from '../../lib/seo';

const CATEGORIES = [
  { value: 'account', label: 'Account & login problems' },
  { value: 'customization', label: 'Creator page & customization' },
  { value: 'billing', label: 'Payments & billing' },
  { value: 'technical', label: 'Technical issues' },
  { value: 'sales', label: 'Sales & Pro plans' },
  { value: 'press', label: 'Press & partnerships' },
  { value: 'other', label: 'Other' },
];

export default function Contact() {
  useSeo({
    title: 'Contact Support & Partnerships | BLACKFRAM',
    description: 'Reach the BLACKFRAM team for creator support, billing, or brand partnerships.',
    path: '/contact',
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('other');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [creatorPageUrl, setCreatorPageUrl] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setFieldErrors({});
    setBusy(true);
    try {
      await api.post('/api/contact', {
        name,
        email,
        category,
        subject,
        message,
        creatorPageUrl: creatorPageUrl.trim() || undefined,
        website,
      });
      setSuccess(true);
    } catch (err) {
      if (err instanceof ApiError) {
        const fe: Record<string, string> = {};
        for (const d of err.details ?? []) {
          const key = d.path.split('.').pop() ?? d.path;
          if (!fe[key]) fe[key] = d.message;
        }
        setFieldErrors(fe);
        if (Object.keys(fe).length === 0) {
          setError(err.status === 0 || err.status >= 500 ? 'Something went wrong. Please try again.' : err.message);
        }
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-bg text-ink">
      <section className="mx-auto max-w-6xl px-gutter-md sm:px-gutter-lg pt-12 pb-8 flex flex-col gap-gutter-sm border-b border-border">
        <span className="font-mono text-mono-sm uppercase w-fit px-3 py-1 rounded-full bg-accent-soft text-on-accent-soft">
          Contact
        </span>
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-ink">Let&apos;s talk.</h1>
        <p className="font-body text-body-lg text-ink-muted max-w-2xl">
          Have a question, need help with your creator page, or interested in working with us? We&apos;d
          love to hear from you.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-gutter-md sm:px-gutter-lg py-12 sm:py-16">
        <div className="grid gap-gutter-xl lg:grid-cols-[1.1fr_0.9fr] items-start">
          {/* Form */}
          <div className="rounded-lg border border-border bg-elevated p-gutter-lg sm:p-gutter-xl">
            {success ? (
              <div role="status" className="space-y-4">
                <h2 className="font-headline text-headline-md text-ink">Message received.</h2>
                <p className="font-body text-body-md text-ink-muted">
                  Thank you for contacting {BUSINESS_CONFIG.brandName}. We&apos;ve received your message and our team will
                  review it. We&apos;ll get back to you using the email you provided.
                </p>
                <Link
                  to="/"
                  className="inline-flex min-h-11 items-center justify-center rounded bg-surface border border-border px-gutter-lg font-label text-label-md text-ink hover:bg-surface-hover"
                >
                  Back to home
                </Link>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="space-y-5">
                {error && (
                  <div role="alert" className="rounded-lg border border-danger bg-danger-soft px-3 py-2 text-sm text-on-danger-soft">
                    {error}
                  </div>
                )}

                {/* honeypot */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input id="website" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Full name" htmlFor="name" error={fieldErrors.name} required>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} />
                  </Field>
                  <Field label="Email address" htmlFor="email" error={fieldErrors.email} required>
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={254} />
                  </Field>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Contact reason" htmlFor="category" error={fieldErrors.category} required>
                    <select
                      id="category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="h-11 w-full rounded-[10px] border border-border bg-elevated px-3 text-sm text-text"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Subject" htmlFor="subject" error={fieldErrors.subject} required>
                    <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} required maxLength={200} />
                  </Field>
                </div>

                <Field label="Message" htmlFor="message" error={fieldErrors.message} required>
                  <textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    minLength={10}
                    maxLength={5000}
                    rows={6}
                    className="w-full rounded-[10px] border border-border bg-elevated px-3 py-2.5 text-sm text-text outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                  />
                </Field>

                <Field label="Creator page URL (optional)" htmlFor="creatorPageUrl" error={fieldErrors.creatorPageUrl} hint="If you have a BLACKFRAM page, paste the link.">
                  <Input id="creatorPageUrl" value={creatorPageUrl} onChange={(e) => setCreatorPageUrl(e.target.value)} placeholder="https://app.blackfram.com/u/yourname" />
                </Field>

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded bg-accent px-gutter-lg font-label text-label-lg text-on-accent hover:bg-accent-hover transition-colors disabled:opacity-60 group"
                >
                  <span>{busy ? 'Sending…' : 'Send message'}</span>
                  <span className="text-[15px] transition-transform duration-200 group-hover:translate-x-0.5">
                    <IconArrowRight />
                  </span>
                </button>
              </form>
            )}
          </div>

          {/* Contact info */}
          <div className="space-y-6">
            <div className="rounded-lg border border-border bg-elevated p-6">
              <span className="font-mono text-mono-sm text-accent uppercase">Business &amp; Support</span>
              <div className="mt-4 space-y-3 text-sm">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">Legal Name</p>
                  <p className="font-semibold text-ink">{BUSINESS_CONFIG.legalName}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">Registered Address</p>
                  <p className="text-ink-muted">{BUSINESS_CONFIG.registeredAddress}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">Operating Address</p>
                  <p className="text-ink-muted">{BUSINESS_CONFIG.operatingAddress}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">Phone</p>
                  <p className="font-mono text-ink">{BUSINESS_CONFIG.phone}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">Support Email</p>
                  <a href={`mailto:${BUSINESS_CONFIG.supportEmail}`} className="font-semibold text-accent hover:underline">
                    {BUSINESS_CONFIG.supportEmail}
                  </a>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">Grievance Officer</p>
                  <p className="text-ink">{BUSINESS_CONFIG.grievanceOfficerName}</p>
                  <a href={`mailto:${BUSINESS_CONFIG.grievanceOfficerEmail}`} className="text-accent hover:underline">
                    {BUSINESS_CONFIG.grievanceOfficerEmail}
                  </a>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">Support Hours &amp; Response</p>
                  <p className="text-ink-muted">{BUSINESS_CONFIG.supportHours}</p>
                  <p className="text-ink-muted">{BUSINESS_CONFIG.responseTime}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
