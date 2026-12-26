import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../components/AuthLayout';
import { useAuth } from '../../context/AuthProvider';
import { ApiError, api } from '../../lib/api';

interface LocationState {
  from?: string;
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { refresh } = useAuth();

  useEffect(() => {
    const oauthError = new URLSearchParams(location.search).get('error');
    if (oauthError === 'google') {
      setError('Google sign-in was cancelled or failed. Please try again.');
    }
  }, [location.search]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setFieldErrors({});
    setBusy(true);
    try {
      const res = await api.post<{ user?: { role?: string } }>('/api/auth/login', { email, password });
      await refresh();
      const defaultDest = res.user?.role === 'admin' ? '/admin' : '/dashboard';
      const from = (location.state as LocationState | null)?.from ?? defaultDest;
      navigate(from, { replace: true });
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
        if (err.status === 401) {
          setError('The email or password you entered is incorrect.');
        } else if (err.code === 'email_not_verified') {
          setError('Please verify your email address before logging in.');
          setUnverifiedEmail(email);
        } else if (err.status === 403) {
          setError('This account has been suspended.');
        } else if (err.status === 422 && Object.keys(fe).length > 0) {
          setError(Object.values(fe)[0] ?? err.message);
        } else if (err.status === 0 || err.status >= 500) {
          setError('Something went wrong. Please try again.');
        } else {
          setError(err.message);
        }
      } else {
        setError('Could not log in. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function onGoogle() {
    setError(null);
    setBusy(true);
    try {
      const data = await api.get<{ url: string }>('/api/auth/google/url');
      window.location.href = data.url;
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 0 || err.status >= 500) setError('Google sign-in unavailable. Please try again later.');
        else setError(err.message);
      } else {
        setError('Could not start Google sign-in.');
      }
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      topRight={
        <Link
          to="/register"
          className="font-label text-label-md text-ink-muted hover:text-ink transition-colors duration-state-change"
        >
          Create account
        </Link>
      }
    >
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-sm text-ink-muted uppercase">Creator Sign In</span>
        <h1 className="font-headline text-headline-lg text-ink">Welcome back.</h1>
        <p className="font-body text-body-sm text-ink-muted">
          Sign in to manage your creator page, links, and enquiries.
        </p>
      </div>

      <button
        type="button"
        onClick={onGoogle}
        disabled={busy}
        className="w-full min-h-11 px-gutter-md rounded bg-bg border border-border hover:bg-surface hover:border-border-strong flex items-center justify-center gap-gutter-sm font-label text-label-lg text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change disabled:opacity-60"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
          <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
        </svg>
        <span>Continue with Google</span>
      </button>

      <div className="flex items-center gap-gutter-sm">
        <div className="flex-1 h-px bg-border" />
        <span className="font-mono text-mono-sm text-ink-muted uppercase">or email</span>
        <div className="flex-1 h-px bg-border" />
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
          {fieldErrors.email && (
            <span className="font-body text-body-sm text-danger">{fieldErrors.email}</span>
          )}
        </label>

        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="font-label text-label-md text-ink">
              Password
            </label>
            <Link to="/forgot" className="font-label text-label-sm text-accent hover:text-accent-hover">
              Forgot password?
            </Link>
          </div>
          <div className="relative flex items-center">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-11 pl-gutter-md pr-11 rounded bg-bg text-ink border border-border focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary font-body text-body-md"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label="Toggle password visibility"
              className="absolute right-2 p-2 text-ink-muted hover:text-ink"
            >
              <span className="material-symbols-outlined text-[18px]">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="p-gutter-sm rounded bg-danger-soft text-on-danger-soft font-body text-body-sm">
            {error}
          </div>
        )}

        {unverifiedEmail && (
          <p className="font-body text-body-sm">
            <Link
              to={`/verify-pending?email=${encodeURIComponent(unverifiedEmail)}`}
              className="font-label text-accent hover:underline"
            >
              Resend verification email
            </Link>
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full min-h-11 px-gutter-md rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change disabled:opacity-60"
        >
          {busy ? 'Signing in…' : 'Sign in to workspace'}
        </button>
      </form>

      <p className="font-body text-body-sm text-ink-muted text-center">
        New to Blackfram?{' '}
        <Link to="/register" className="font-label text-ink hover:text-accent underline underline-offset-2">
          Create a free creator page
        </Link>
      </p>
    </AuthLayout>
  );
}
