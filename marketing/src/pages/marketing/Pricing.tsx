import { useState } from 'react';
import { APP_URL } from '../../lib/appUrl';
import { useSeo } from '../../lib/seo';
import {
  PRICING_COMPARISON_GROUPS,
  PRICING_PLANS,
  annualSavingsLabel,
  type BillingInterval,
  type BillingRegion,
} from '../../lib/pricing';

export default function Pricing() {
  useSeo({
    title: 'Pricing — Free Forever & ₹199/mo Pro | BLACKFRAM',
    description:
      'Start free forever at ₹0/$0. Upgrade to BLACKFRAM Pro for ₹199/mo in India or $9/mo globally with 0% platform commission.',
    path: '/pricing',
  });

  const [region, setRegion] = useState<BillingRegion>('IN');
  const [interval, setInterval] = useState<BillingInterval>('monthly');
  const [waitlistJoined, setWaitlistJoined] = useState(false);

  const periodLabel = interval === 'monthly' ? '/ mo' : '/ yr';

  return (
    <div className="bg-bg text-ink antialiased">
      <section className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-section flex flex-col gap-gutter-xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-accent uppercase">Pricing</span>
            <h1 className="font-headline text-display-md-mobile sm:text-display-lg text-ink">
              Honest plans for every stage.
            </h1>
            <p className="font-body text-body-lg text-ink-muted max-w-xl">
              Start free forever. Upgrade to Pro when you need unlimited links, products, and 90-day analytics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <div className="inline-flex items-center gap-1 p-1 bg-surface border border-border rounded">
              <button
                type="button"
                onClick={() => setInterval('monthly')}
                className={
                  interval === 'monthly'
                    ? 'min-h-10 px-3 rounded-sm bg-elevated text-ink border border-border font-label text-label-md'
                    : 'min-h-10 px-3 rounded-sm text-ink-muted hover:text-ink font-label text-label-md'
                }
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setInterval('annual')}
                className={
                  interval === 'annual'
                    ? 'min-h-10 px-3 rounded-sm bg-elevated text-ink border border-border font-label text-label-md inline-flex items-center gap-1.5'
                    : 'min-h-10 px-3 rounded-sm text-ink-muted hover:text-ink font-label text-label-md inline-flex items-center gap-1.5'
                }
              >
                <span>Annual</span>
                <span className="px-2 py-0.5 rounded-full bg-accent-soft text-on-accent-soft font-mono text-mono-sm">{annualSavingsLabel(region)}</span>
              </button>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-surface border border-border rounded">
              <button
                type="button"
                onClick={() => setRegion('IN')}
                className={
                  region === 'IN'
                    ? 'min-h-10 px-3 rounded-sm bg-elevated text-ink border border-border font-label text-label-md'
                    : 'min-h-10 px-3 rounded-sm text-ink-muted hover:text-ink font-label text-label-md'
                }
              >
                India (₹)
              </button>
              <button
                type="button"
                onClick={() => setRegion('GL')}
                className={
                  region === 'GL'
                    ? 'min-h-10 px-3 rounded-sm bg-elevated text-ink border border-border font-label text-label-md'
                    : 'min-h-10 px-3 rounded-sm text-ink-muted hover:text-ink font-label text-label-md'
                }
              >
                Global ($)
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {PRICING_PLANS.map((plan) => {
            const priceText = plan.price[region][interval];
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
                        {plan.badge}
                      </span>
                    ) : (
                      <span className="font-mono text-mono-sm text-ink-muted uppercase">{plan.badge}</span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-headline text-display-md text-ink tabular-nums">{priceText}</span>
                    {!plan.comingSoon && (
                      <span className="font-body text-body-sm text-ink-muted">{periodLabel}</span>
                    )}
                  </div>
                  <p className="font-body text-body-sm text-ink-muted">{plan.blurb}</p>
                  <ul className="flex flex-col gap-2.5 font-body text-body-sm text-ink">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <span
                          className={`material-symbols-outlined text-[18px] ${plan.highlight ? 'text-accent' : 'text-success'}`}
                          aria-hidden="true"
                        >
                          check
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                {plan.comingSoon ? (
                  <button
                    type="button"
                    onClick={() => setWaitlistJoined(true)}
                    disabled={waitlistJoined}
                    className="w-full min-h-11 inline-flex items-center justify-center rounded bg-surface border border-border font-label text-label-lg text-ink hover:bg-surface-hover transition-colors duration-state-change disabled:opacity-70"
                  >
                    {waitlistJoined ? 'Added to waitlist' : plan.cta}
                  </button>
                ) : (
                  <a
                    href={plan.highlight ? `${APP_URL}/dashboard/subscription` : `${APP_URL}/register`}
                    className={
                      plan.highlight
                        ? 'w-full min-h-11 inline-flex items-center justify-center rounded bg-accent text-on-accent font-label text-label-lg hover:bg-accent-hover transition-colors duration-state-change'
                        : 'w-full min-h-11 inline-flex items-center justify-center rounded bg-surface border border-border font-label text-label-lg text-ink hover:bg-surface-hover transition-colors duration-state-change'
                    }
                  >
                    {plan.cta}
                  </a>
                )}
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 px-gutter-md py-3 rounded-lg bg-surface border border-border text-center">
          <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">verified_user</span>
          <p className="font-body text-body-sm text-ink">
            <span className="font-medium">14-day money-back guarantee</span> on all paid plans. Switch tiers or cancel anytime in one click.
          </p>
        </div>

        <div className="bg-elevated border border-border rounded-lg overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-border bg-surface">
            <h3 className="font-title text-title-md text-ink">Compare plans</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-border bg-surface/60">
                  <th scope="col" className="py-3 px-gutter-lg font-label text-label-sm text-ink-muted uppercase">Feature</th>
                  <th scope="col" className="py-3 px-gutter-md font-label text-label-sm text-ink uppercase text-center">Free</th>
                  <th scope="col" className="py-3 px-gutter-md font-label text-label-sm text-accent uppercase text-center">Pro</th>
                  <th scope="col" className="py-3 px-gutter-md font-label text-label-sm text-ink uppercase text-center">Business (Soon)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-body text-body-sm">
                {PRICING_COMPARISON_GROUPS.map((grp) => (
                  <>
                    <tr key={grp.group} className="bg-surface/40">
                      <td colSpan={4} className="py-2 px-gutter-lg font-mono text-mono-sm text-ink-muted uppercase">
                        {grp.group}
                      </td>
                    </tr>
                    {grp.rows.map((row) => (
                      <tr key={row.feature}>
                        <td className="py-3 px-gutter-lg text-ink">{row.feature}</td>
                        <td className="py-3 px-gutter-md text-center text-ink-muted">
                          {typeof row.free === 'boolean' ? (row.free ? '✓' : '—') : row.free}
                        </td>
                        <td className="py-3 px-gutter-md text-center font-medium text-ink">
                          {typeof row.pro === 'boolean' ? (row.pro ? '✓' : '—') : row.pro}
                        </td>
                        <td className="py-3 px-gutter-md text-center text-ink-muted">
                          {typeof row.business === 'boolean' ? (row.business ? '✓' : '—') : row.business}
                        </td>
                      </tr>
                    ))}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
