import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../../components/AuthLayout';
import { ApiError, api } from '../../lib/api';

export default function VerifyPending() {
  const [params] = useSearchParams();
  const initialEmail = params.get('email') ?? '';
  const emailSent = params.get('sent');
  const [email, setEmail] = useState(initialEmail);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.post('/api/auth/resend-verification', { email });
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not resend verification email.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      footerLeft="Blackfram · Account Security"
      footerRight={
        <Link to="/login" className="hover:text-ink">
          Back to sign in
        </Link>
      }
    >
      <div className="flex flex-col items-center text-center gap-gutter-lg">
        <div className="w-14 h-14 rounded-full bg-accent-soft text-on-accent-soft flex items-center justify-center">
          <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
            mark_email_unread
          </span>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-ink-muted uppercase">Verification Pending</span>
          <h1 className="font-headline text-headline-lg text-ink">Check your inbox.</h1>
          <p className="font-body text-body-md text-ink-muted">
            {initialEmail ? (
              <>
                We sent a verification link to{' '}
                <span className="font-mono text-mono-md text-ink">{initialEmail}</span>. Click the link to activate your creator workspace.
              </>
            ) : (
              'Enter your email below to resend your verification link and activate your creator workspace.'
            )}
          </p>
        </div>

        {emailSent === '0' && (
          <div role="alert" className="w-full p-gutter-sm rounded bg-danger-soft text-on-danger-soft font-body text-body-sm">
            We could not send the verification email. Please use the button below to try again.
          </div>
        )}

        {sent && (
          <div role="status" className="w-full p-gutter-sm rounded bg-success-soft text-on-success-soft font-body text-body-sm">
            If an account exists for <span className="font-mono">{email}</span>, a new verification link has been sent.
          </div>
        )}

        {error && (
          <div role="alert" className="w-full p-gutter-sm rounded bg-danger-soft text-on-danger-soft font-body text-body-sm">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} noValidate className="w-full flex flex-col gap-gutter-sm">
          {!initialEmail && (
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@studio.in"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-11 px-gutter-md rounded bg-bg text-ink border border-border focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary font-body text-body-md"
            />
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-11 px-gutter-md rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change disabled:opacity-60"
          >
            {busy ? 'Sending…' : sent ? 'Verification email sent!' : 'Resend verification email'}
          </button>
          <Link
            to="/register"
            className="w-full min-h-11 px-gutter-md rounded bg-bg border border-border font-label text-label-md text-ink hover:bg-surface inline-flex items-center justify-center transition-colors duration-state-change"
          >
            Use a different email
          </Link>
        </form>

        <p className="font-body text-body-sm text-ink-muted">
          Didn&apos;t receive it? Check your spam folder or{' '}
          <a href="/contact" className="text-ink underline underline-offset-2">
            contact support
          </a>
          .
        </p>
      </div>
    </AuthLayout>
  );
}
