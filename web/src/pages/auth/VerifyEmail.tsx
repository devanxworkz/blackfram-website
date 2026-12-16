import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../../components/AuthLayout';
import { ApiError, api } from '../../lib/api';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    let active = true;
    if (!token) {
      setStatus('error');
      setMessage('Missing verification token.');
      return;
    }
    api
      .get<{ ok: boolean }>(`/api/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then(() => {
        if (!active) return;
        setStatus('success');
        setMessage('Your Blackfram account is active. You can now sign in and start setting up your page.');
      })
      .catch((err) => {
        if (!active) return;
        setStatus('error');
        setMessage(err instanceof ApiError ? err.message : 'Verification failed. The link may be invalid or expired.');
      });
    return () => {
      active = false;
    };
  }, [token]);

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
        {status === 'loading' && (
          <>
            <div className="w-14 h-14 rounded-full bg-surface text-ink-muted flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                hourglass_top
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-ink-muted uppercase">Confirming</span>
              <h1 className="font-headline text-headline-lg text-ink">Verifying your email…</h1>
            </div>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-14 h-14 rounded-full bg-success-soft text-on-success-soft flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                verified
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-success uppercase">Email Confirmed</span>
              <h1 className="font-headline text-headline-lg text-ink">You&apos;re verified.</h1>
              <p className="font-body text-body-md text-ink-muted">{message}</p>
            </div>
            <Link
              to="/login"
              className="w-full min-h-11 px-gutter-md rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover inline-flex items-center justify-center gap-gutter-xs transition-colors duration-state-change"
            >
              <span>Sign in to start setup</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-14 h-14 rounded-full bg-danger-soft text-on-danger-soft flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                error
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-danger uppercase">Verification Failed</span>
              <h1 className="font-headline text-headline-lg text-ink">Link invalid or expired.</h1>
              <p className="font-body text-body-md text-ink-muted">{message}</p>
            </div>
            <Link
              to="/verify-pending"
              className="w-full min-h-11 px-gutter-md rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover inline-flex items-center justify-center transition-colors duration-state-change"
            >
              Request a new verification link
            </Link>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
