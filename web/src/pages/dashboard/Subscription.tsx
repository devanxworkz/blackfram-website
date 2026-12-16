import { useEffect, useState } from 'react';
import { useToast } from '../../components/Toast';
import { Skeleton } from '../../components/ui';
import { ErrorState } from '../../components/States';
import { LegalFooter, legalUrl } from '../../components/LegalFooter';
import { ApiError, api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { formatMoney } from '../../lib/format';
import {
  PRICING_PLANS,
  annualSavingsLabel,
  type BillingInterval,
  type BillingRegion,
} from '../../lib/pricing';

interface BillingStatus {
  razorpayConfigured: boolean;
  internationalEnabled: boolean;
  entitlements: {
    planKey: 'free' | 'pro';
    status: string;
    maxLinks: number | null;
    maxProducts: number | null;
    analyticsDays: number;
    allowHideBranding: boolean;
  };
  subscription: {
    current_period_end?: string | null;
    cancel_at_period_end?: boolean;
  } | null;
  invoices: {
    id: string;
    provider_payment_id: string;
    amount_minor: number;
    currency: string;
    status: string;
    issued_at: string;
  }[];
}

export default function Subscription() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => api.get<BillingStatus>('/api/billing/status'));
  const [region, setRegion] = useState<BillingRegion>('IN');
  const [interval, setInterval] = useState<BillingInterval>('monthly');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [waitlistJoined, setWaitlistJoined] = useState(false);

  const currency: 'INR' | 'USD' = region === 'IN' ? 'INR' : 'USD';

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) return;
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) return;
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
  }, []);

  async function startCheckout() {
    setBusy(true);
    setActionError(null);
    try {
      const order = await api.post<{ orderId: string; amount: number; currency: string; keyId: string }>(
        '/api/billing/checkout',
        { currency, interval },
      );
      const Razorpay = (window as unknown as {
        Razorpay?: new (opts: unknown) => {
          open(): void;
          on(event: string, cb: (resp: { error?: { description?: string } }) => void): void;
        };
      }).Razorpay;
      if (!Razorpay) {
        setActionError(`Order ${order.orderId} created, but Razorpay Checkout SDK script is not loaded in this browser.`);
        return;
      }
      const rzp = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: 'Blackfram Pro',
        description: `Creator Pro Subscription (${interval})`,
        modal: {
          ondismiss: () => {
            setActionError('Checkout was cancelled before payment completed.');
          },
        },
        handler: async (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            await api.post('/api/billing/verify', {
              orderId: resp.razorpay_order_id,
              paymentId: resp.razorpay_payment_id,
              signature: resp.razorpay_signature,
              currency,
              interval,
            });
            await reload();
            toast.push('Pro plan activated!', 'success');
          } catch (err) {
            setActionError(err instanceof ApiError ? err.message : 'Payment verification failed.');
          }
        },
      });
      rzp.on('payment.failed', (resp) => {
        setActionError(resp?.error?.description || 'Payment failed. No amount was charged.');
      });
      rzp.open();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Could not start checkout.');
    } finally {
      setBusy(false);
    }
  }

  async function cancelPlan() {
    setBusy(true);
    try {
      await api.post('/api/billing/cancel');
      await reload();
      toast.push('Subscription cancellation scheduled at period end.', 'success');
    } catch (err) {
      toast.push(err instanceof ApiError ? err.message : 'Could not cancel subscription.', 'error');
    } finally {
      setBusy(false);
    }
  }

  if (loading && !data) {
    return (
      <div className="flex flex-col gap-gutter-lg">
        <Skeleton className="h-24 w-full rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          <Skeleton className="h-80 rounded-lg" />
          <Skeleton className="h-80 rounded-lg" />
          <Skeleton className="h-80 rounded-lg" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load subscription status"
        message={error}
        onRetry={reload}
      />
    );
  }

  const isPro = data?.entitlements.planKey === 'pro';
  const periodLabel = interval === 'monthly' ? '/ mo' : '/ yr';

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-accent uppercase">Plans &amp; Billing</span>
          <h1 className="font-headline text-display-md-mobile sm:text-display-md text-ink">
            Subscription
          </h1>
          <p className="font-body text-body-md text-ink-muted">
            Manage your creator plan, currency, and billing history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span
            className={`px-3 py-1 rounded-full font-label text-label-sm ${
              isPro
                ? 'bg-success-soft text-on-success-soft'
                : 'bg-surface border border-border text-ink-muted'
            }`}
          >
            Current plan: {isPro ? 'Pro' : 'Free'}
          </span>

          <div className="inline-flex items-center gap-1 p-1 bg-surface border border-border rounded">
            <button
              type="button"
              onClick={() => setInterval('monthly')}
              className={
                interval === 'monthly'
                  ? 'min-h-9 px-3 rounded-sm bg-elevated text-ink border border-border font-label text-label-sm'
                  : 'min-h-9 px-3 rounded-sm text-ink-muted hover:text-ink font-label text-label-sm'
              }
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setInterval('annual')}
              className={
                interval === 'annual'
                  ? 'min-h-9 px-3 rounded-sm bg-elevated text-ink border border-border font-label text-label-sm inline-flex items-center gap-1.5'
                  : 'min-h-9 px-3 rounded-sm text-ink-muted hover:text-ink font-label text-label-sm inline-flex items-center gap-1.5'
              }
            >
              <span>Annual</span>
              <span className="px-2 py-0.5 rounded-full bg-accent-soft text-on-accent-soft font-mono text-[10px]">
                {annualSavingsLabel(region)}
              </span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-surface border border-border rounded">
            <button
              type="button"
              onClick={() => setRegion('IN')}
              className={
                region === 'IN'
                  ? 'min-h-9 px-3 rounded-sm bg-elevated text-ink border border-border font-label text-label-sm'
                  : 'min-h-9 px-3 rounded-sm text-ink-muted hover:text-ink font-label text-label-sm'
              }
            >
              India (₹)
            </button>
            <button
              type="button"
              onClick={() => setRegion('GL')}
              className={
                region === 'GL'
                  ? 'min-h-9 px-3 rounded-sm bg-elevated text-ink border border-border font-label text-label-sm'
                  : 'min-h-9 px-3 rounded-sm text-ink-muted hover:text-ink font-label text-label-sm'
              }
            >
              Global ($)
            </button>
          </div>
        </div>
      </div>

      {actionError && (
        <div role="alert" className="p-gutter-md rounded bg-danger-soft text-on-danger-soft font-body text-body-sm">
          {actionError}
        </div>
      )}

      {!data?.razorpayConfigured && (
        <div className="p-gutter-md rounded bg-warning-soft text-on-warning-soft font-body text-body-sm">
          Razorpay test credentials are not configured on this server yet. Configure{' '}
          <span className="font-mono">RAZORPAY_KEY_ID</span> and{' '}
          <span className="font-mono">RAZORPAY_KEY_SECRET</span> in <span className="font-mono">server/.env</span> to enable live test-mode checkouts.
        </div>
      )}

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
        {PRICING_PLANS.map((plan) => {
          const isCurrent =
            (plan.key === 'free' && !isPro) || (plan.key === 'pro' && isPro);
          const globalDisabled = plan.key === 'pro' && region === 'GL' && !data?.internationalEnabled;
          const priceText = globalDisabled ? 'Coming soon' : plan.price[region][interval];

          return (
            <article
              key={plan.key}
              className={
                plan.highlight
                  ? 'bg-elevated border-2 border-accent rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-lg'
                  : 'bg-elevated border border-border rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-lg'
              }
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-headline-md text-ink">{plan.name}</h2>
                  {plan.highlight ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-accent text-on-accent font-label text-label-sm">
                      {isCurrent ? 'Current' : plan.badge}
                    </span>
                  ) : (
                    <span className="font-mono text-mono-sm text-ink-muted uppercase">
                      {isCurrent ? 'Current' : plan.badge}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="font-headline text-display-md text-ink tabular-nums">
                    {priceText}
                  </span>
                  {!plan.comingSoon && !globalDisabled && (
                    <span className="font-body text-body-sm text-ink-muted">{periodLabel}</span>
                  )}
                </div>

                <p className="font-body text-body-sm text-ink-muted">{plan.blurb}</p>

                <ul className="flex flex-col gap-2.5 font-body text-body-sm text-ink">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <span
                        className={`material-symbols-outlined text-[18px] ${
                          plan.highlight ? 'text-accent' : 'text-success'
                        }`}
                        aria-hidden="true"
                      >
                        check
                      </span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.key === 'free' && (
                <div className="w-full min-h-11 inline-flex items-center justify-center rounded bg-surface border border-border font-label text-label-md text-ink-muted">
                  {isPro ? 'Included in Pro' : 'Active plan'}
                </div>
              )}

              {plan.key === 'pro' && (
                isPro ? (
                  <button
                    type="button"
                    disabled={busy || Boolean(data?.subscription?.cancel_at_period_end)}
                    onClick={cancelPlan}
                    className="w-full min-h-11 inline-flex items-center justify-center rounded bg-surface border border-border font-label text-label-md text-ink hover:bg-surface-hover transition-colors duration-state-change disabled:opacity-60"
                  >
                    {data?.subscription?.cancel_at_period_end
                      ? 'Cancels at period end'
                      : 'Cancel at period end'}
                  </button>
                ) : (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      disabled={busy || (currency === 'USD' && !data?.internationalEnabled)}
                      onClick={startCheckout}
                      className="w-full min-h-11 inline-flex items-center justify-center rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change disabled:opacity-60"
                    >
                      {busy
                        ? 'Starting checkout…'
                        : globalDisabled
                          ? 'USD checkout coming soon'
                          : `Upgrade to Pro (${priceText})`}
                    </button>
                    <p className="font-body text-body-sm text-ink-muted text-center">
                      By paying you agree to the{' '}
                      <a href={legalUrl('/terms')} className="text-accent hover:underline">
                        Terms
                      </a>{' '}
                      and{' '}
                      <a href={legalUrl('/refund-policy')} className="text-accent hover:underline">
                        Refund Policy
                      </a>
                      .
                    </p>
                  </div>
                )
              )}

              {plan.key === 'business' && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await api.post<{ ok: boolean; alreadyJoined: boolean }>('/api/billing/waitlist', {});
                      setWaitlistJoined(true);
                      toast.push(
                        res.alreadyJoined ? 'You are already on the Business waitlist.' : 'Added to Business waitlist.',
                        'success',
                      );
                    } catch (err) {
                      toast.push(err instanceof ApiError ? err.message : 'Could not join waitlist.', 'error');
                    }
                  }}
                  disabled={waitlistJoined}
                  className="w-full min-h-11 inline-flex items-center justify-center rounded bg-surface border border-border font-label text-label-md text-ink hover:bg-surface-hover transition-colors duration-state-change disabled:opacity-70"
                >
                  {waitlistJoined ? 'On the waitlist' : 'Join waitlist'}
                </button>
              )}
            </article>
          );
        })}
      </div>

      {/* Billing History */}
      <article className="bg-elevated border border-border rounded-lg overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-border bg-surface flex items-center justify-between">
          <h3 className="font-title text-title-md text-ink">Billing history</h3>
          <span className="font-mono text-mono-sm text-ink-muted">
            {data?.invoices.length ?? 0} invoices
          </span>
        </div>
        {!data?.invoices.length ? (
          <div className="p-gutter-xl text-center font-body text-body-sm text-ink-muted">
            No invoices yet. Your receipts will appear here after upgrading to Pro.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface/60">
                  <th className="py-3 px-gutter-lg font-label text-label-sm text-ink-muted uppercase">Date</th>
                  <th className="py-3 px-gutter-md font-label text-label-sm text-ink-muted uppercase">Payment ID</th>
                  <th className="py-3 px-gutter-md font-label text-label-sm text-ink-muted uppercase">Amount</th>
                  <th className="py-3 px-gutter-md font-label text-label-sm text-ink-muted uppercase">Status</th>
                  <th className="py-3 px-gutter-md font-label text-label-sm text-ink-muted uppercase text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-body text-body-sm">
                {data.invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-3 px-gutter-lg text-ink">
                      {new Date(inv.issued_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-gutter-md font-mono text-mono-sm text-ink-muted">
                      {inv.provider_payment_id}
                    </td>
                    <td className="py-3 px-gutter-md font-mono text-mono-md text-ink tabular-nums">
                      {formatMoney(inv.amount_minor, inv.currency)}
                    </td>
                    <td className="py-3 px-gutter-md">
                      <span className="px-2 py-0.5 rounded-full bg-success-soft text-on-success-soft font-label text-label-sm capitalize">
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-gutter-md text-right">
                      <a
                        href={`/api/billing/invoices/${inv.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label text-label-sm text-accent hover:underline"
                      >
                        Download
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>

      <div className="pt-gutter-sm">
        <LegalFooter compact />
      </div>
    </div>
  );
}
