import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../../components/AuthLayout';
import { useAuth } from '../../context/AuthProvider';
import { ApiError, api } from '../../lib/api';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^[-_]+|[-_]+$/g, '')
    .slice(0, 30);
}

export default function Register() {
  const [searchParams] = useSearchParams();
  const initialUsername = searchParams.get('username') ?? '';
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState(initialUsername ? slugify(initialUsername) : '');
  const [usernameEdited, setUsernameEdited] = useState(Boolean(initialUsername));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { refresh } = useAuth();

  function onNameChange(value: string) {
    setDisplayName(value);
    if (!usernameEdited) setUsername(slugify(value));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setFieldErrors({});
    if (!agreed) {
      setError('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }
    setBusy(true);
    try {
      const res = await api.post<{ needsVerification?: boolean; email?: string; emailSent?: boolean }>('/api/auth/register', {
        email,
        password,
        displayName,
        username,
      });
      await refresh();
      if (res?.needsVerification) {
        navigate(`/verify-pending?email=${encodeURIComponent(email)}&sent=${res.emailSent === false ? '0' : '1'}`, { replace: true });
      } else {
        navigate('/dashboard/onboarding', { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiError) {
        const fe: Record<string, string> = {};
        if (Array.isArray(err.details)) {
          for (const d of err.details) {
            const key = d.path.split('.').pop() ?? d.path;
            if (!fe[key]) fe[key] = d.message;
          }
        } else if (err.details && typeof err.details === 'object' && 'field' in err.details) {
          const field = String((err.details as { field?: unknown }).field ?? '');
          if (field) fe[field] = err.message;
        }
        setFieldErrors(fe);
        if (err.status === 409) {
          if (fe.email) {
            setError('An account already exists with this email. Sign in or reset your password.');
          } else if (fe.username) {
            setError('This username is already taken. Please choose another one.');
          } else {
            setError(err.message || 'That email or username is already taken.');
          }
        } else if (err.status === 0 || err.status >= 500) {
          setError('Something went wrong. Please try again.');
        } else if (Object.keys(fe).length === 0) {
          setError(err.message);
        }
      } else {
        setError('Something went wrong. Please try again.');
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
      setError(err instanceof ApiError ? err.message : 'Google sign-in unavailable.');
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      footerLeft="Blackfram · Free forever plan"
      topRight={
        <Link
          to="/login"
          className="font-label text-label-md text-ink-muted hover:text-ink transition-colors duration-state-change"
        >
          Sign in
        </Link>
      }
    >
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-sm text-ink-muted uppercase">Start Free</span>
        <h1 className="font-headline text-headline-lg text-ink">Claim your creator page.</h1>
        <p className="font-body text-body-sm text-ink-muted">
          Build your bio, media kit, and storefront in under two minutes.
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
        <span>Sign up with Google</span>
      </button>

      <div className="flex items-center gap-gutter-sm">
        <div className="flex-1 h-px bg-border" />
        <span className="font-mono text-mono-sm text-ink-muted uppercase">or email</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-gutter-md">
        {error && (
          <div role="alert" className="p-gutter-sm rounded bg-danger-soft text-on-danger-soft font-body text-body-sm">
            {error}
          </div>
        )}

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-ink">Full name</span>
          <input
            id="displayName"
            name="displayName"
            type="text"
            autoComplete="name"
            placeholder="Ananya Rao"
            required
            value={displayName}
            onChange={(e) => onNameChange(e.target.value)}
            className="w-full min-h-11 px-gutter-md rounded bg-bg text-ink border border-border focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary font-body text-body-md"
          />
          {fieldErrors.displayName && (
            <span className="font-body text-body-sm text-danger">{fieldErrors.displayName}</span>
          )}
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-ink">Creator handle</span>
          <div className="flex items-center rounded bg-bg border border-border px-gutter-md min-h-11 focus-within:border-accent focus-within:ring-2 focus-within:ring-primary">
            <span className="font-mono text-mono-sm text-ink-muted shrink-0">blackfram.com/u/</span>
            <input
              id="username"
              name="username"
              type="text"
              placeholder="ananya"
              required
              value={username}
              onChange={(e) => {
                setUsernameEdited(true);
                setUsername(slugify(e.target.value));
              }}
              className="w-full border-0 bg-transparent p-0 pl-1 font-mono text-mono-md text-ink focus:outline-none"
            />
          </div>
          {fieldErrors.username && (
            <span className="font-body text-body-sm text-danger">{fieldErrors.username}</span>
          )}
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-ink">Email address</span>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="ananya@studio.in"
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
          <label htmlFor="password" className="font-label text-label-md text-ink">
            Password
          </label>
          <div className="relative flex items-center">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="At least 8 characters"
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
          <span className="font-body text-body-sm text-ink-muted">
            Use 8+ characters with a mix of letters and numbers.
          </span>
          {fieldErrors.password && (
            <span className="font-body text-body-sm text-danger">{fieldErrors.password}</span>
          )}
        </div>

        <label className="flex items-start gap-gutter-sm cursor-pointer">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-1 rounded border-border text-accent focus:ring-accent"
          />
          <span className="font-body text-body-sm text-ink-muted">
            I agree to the{' '}
            <a href="/terms" className="text-ink underline underline-offset-2">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="/privacy" className="text-ink underline underline-offset-2">
              Privacy Policy
            </a>
            .
          </span>
        </label>

        <button
          type="submit"
          disabled={busy}
          className="w-full min-h-11 px-gutter-md rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change disabled:opacity-60"
        >
          {busy ? 'Creating account…' : 'Create free account'}
        </button>
      </form>

      <p className="font-body text-body-sm text-ink-muted text-center">
        Already have an account?{' '}
        <Link to="/login" className="font-label text-ink hover:text-accent underline underline-offset-2">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
