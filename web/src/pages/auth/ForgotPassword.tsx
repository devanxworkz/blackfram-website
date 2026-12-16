import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../../components/AuthLayout';
import { ApiError, api } from '../../lib/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.post('/api/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send reset instructions.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      footerLeft="Blackfram · Account Recovery"
      footerRight={
        <a href="/contact" className="hover:text-ink">
          Need help?
        </a>
      }
    >
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-sm text-ink-muted uppercase">Account Recovery</span>
        <h1 className="font-headline text-headline-lg text-ink">Reset your password.</h1>
        <p className="font-body text-body-sm text-ink-muted">
          Enter the email tied to your creator account and we&apos;ll send a recovery link.
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-gutter-md">
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-ink">Email address</span>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="ananya@blackfram.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-11 px-gutter-md rounded bg-bg text-ink border border-border focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary font-body text-body-md"
          />
        </label>

        {error && (
          <div role="alert" className="p-gutter-sm rounded bg-danger-soft text-on-danger-soft font-body text-body-sm">
            {error}
          </div>
        )}

        {sent && (
          <div role="status" className="p-gutter-sm rounded bg-success-soft text-on-success-soft font-body text-body-sm">
            Reset link sent. Check your inbox within the next 15 minutes.
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full min-h-11 px-gutter-md rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change disabled:opacity-60"
        >
          {busy ? 'Sending…' : 'Send reset link'}
        </button>
      </form>

      <Link
        to="/login"
        className="inline-flex items-center justify-center gap-1 font-label text-label-md text-ink-muted hover:text-ink"
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          arrow_back
        </span>
        <span>Back to sign in</span>
      </Link>
    </AuthLayout>
  );
}
