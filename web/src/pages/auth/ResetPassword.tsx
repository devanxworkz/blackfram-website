import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../../components/AuthLayout';
import { ApiError, api } from '../../lib/api';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await api.post('/api/auth/reset-password', { token, password });
      setDone(true);
      window.setTimeout(() => navigate('/login', { replace: true }), 1500);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 400) setError('This reset link is invalid or has expired. Please request a new one.');
        else if (err.status === 0 || err.status >= 500) setError('Server error. Please try again later.');
        else setError(err.message);
      } else {
        setError('Could not reset your password.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      footerLeft="Blackfram · Account Recovery"
      footerRight={
        <Link to="/login" className="hover:text-ink">
          Back to sign in
        </Link>
      }
    >
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-sm text-ink-muted uppercase">New Password</span>
        <h1 className="font-headline text-headline-lg text-ink">Choose a new password.</h1>
        <p className="font-body text-body-sm text-ink-muted">
          Make sure it&apos;s at least 8 characters and unique to Blackfram.
        </p>
      </div>

      {!token ? (
        <div role="alert" className="p-gutter-sm rounded bg-danger-soft text-on-danger-soft font-body text-body-sm">
          This reset link is missing its token. Request a new one from the reset page.
        </div>
      ) : done ? (
        <div role="status" className="p-gutter-sm rounded bg-success-soft text-on-success-soft font-body text-body-sm">
          Your password has been updated. Redirecting you to sign in…
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-gutter-md">
          {error && (
            <div role="alert" className="p-gutter-sm rounded bg-danger-soft text-on-danger-soft font-body text-body-sm">
              {error}
            </div>
          )}

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">New password</span>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-11 px-gutter-md rounded bg-bg text-ink border border-border focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary font-body text-body-md"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-ink">Confirm new password</span>
            <input
              id="confirm"
              name="confirm"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full min-h-11 px-gutter-md rounded bg-bg text-ink border border-border focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary font-body text-body-md"
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-11 px-gutter-md rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change disabled:opacity-60"
          >
            {busy ? 'Updating…' : 'Update password & sign in'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
