import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator } from 'lucide-react';
import { APP_URL } from '../../lib/appUrl';
import { JsonLd, SITE_URL, useSeo } from '../../lib/seo';

type Currency = 'INR' | 'USD';

const FAQS = [
  {
    q: 'Does BLACKFRAM take a percentage cut from my digital or physical product sales?',
    a: 'No. BLACKFRAM charges 0% platform transaction fees on both the Free Forever plan and BLACKFRAM Pro. You link directly to your UPI ID, WhatsApp, or checkout URL.',
  },
  {
    q: 'How much does Gumroad charge per sale compared to BLACKFRAM?',
    a: 'Gumroad charges 10% plus $0.50 (~₹44) on every direct sale, and 30% on Discover marketplace sales. On ₹499 digital products, that adds up to nearly ₹94 lost per order.',
  },
  {
    q: 'Why is Stan Store more expensive for growing creators?',
    a: 'Stan Store has no free plan and starts at $29/month (~₹2,450/month) regardless of how many sales you make. BLACKFRAM starts at ₹0/$0 free forever, with Pro at ₹199/month ($9/month globally).',
  },
  {
    q: 'Can I accept UPI and WhatsApp orders in India without extra fees?',
    a: 'Yes. You can display your UPI ID, upload a UPI QR code (Pro), and route custom orders straight to WhatsApp with zero middleman fees.',
  },
];

function fmtMoney(amount: number, currency: Currency): string {
  const rounded = Math.round(amount);
  return currency === 'INR'
    ? `₹${rounded.toLocaleString('en-IN')}`
    : `$${rounded.toLocaleString('en-US')}`;
}

export default function CreatorFeeCalculator() {
  useSeo({
    title: 'Creator Storefront Fee & Savings Calculator | BLACKFRAM',
    description:
      'Compare how much you keep on BLACKFRAM vs Gumroad (10% + $0.50), Stan Store ($29/mo), Beacons (9%), and Milkshake (12%) in INR or USD.',
    path: '/tools/creator-fee-calculator',
  });

  const [currency, setCurrency] = useState<Currency>('INR');
  const [price, setPrice] = useState<number>(499);
  const [salesPerMonth, setSalesPerMonth] = useState<number>(40);

  const handleCurrencyChange = (next: Currency) => {
    if (next === currency) return;
    setCurrency(next);
    setPrice(next === 'INR' ? 499 : 19);
  };

  const results = useMemo(() => {
    const grossMonthly = Math.max(0, price) * Math.max(0, salesPerMonth);
    const fixedGumroad = currency === 'INR' ? 44 : 0.5;
    const stanMonthly = currency === 'INR' ? 2450 : 29;
    const blackframProMonthly = currency === 'INR' ? 199 : 9;

    const rows = [
      {
        name: 'BLACKFRAM Free',
        feeRule: '₹0 / $0 · 0% fee',
        monthlyCost: 0,
        highlight: true,
      },
      {
        name: 'BLACKFRAM Pro',
        feeRule: currency === 'INR' ? '₹199/mo · 0% fee' : '$9/mo · 0% fee',
        monthlyCost: blackframProMonthly,
        highlight: true,
      },
      {
        name: 'Gumroad',
        feeRule: currency === 'INR' ? '10% + ₹44 ($0.50) / sale' : '10% + $0.50 / sale',
        monthlyCost: grossMonthly * 0.1 + salesPerMonth * fixedGumroad,
        highlight: false,
      },
      {
        name: 'Beacons (Free)',
        feeRule: '9% transaction fee',
        monthlyCost: grossMonthly * 0.09,
        highlight: false,
      },
      {
        name: 'Milkshake (Free)',
        feeRule: '12% transaction fee',
        monthlyCost: grossMonthly * 0.12,
        highlight: false,
      },
      {
        name: 'Stan Store',
        feeRule: currency === 'INR' ? '~₹2,450/mo ($29/mo)' : '$29/mo (no free tier)',
        monthlyCost: stanMonthly,
        highlight: false,
      },
    ].map((r) => {
      const monthlyNet = Math.max(0, grossMonthly - r.monthlyCost);
      return {
        ...r,
        yearlyCost: r.monthlyCost * 12,
        monthlyNet,
        yearlyNet: monthlyNet * 12,
      };
    });

    const gumroadCostYear = rows.find((r) => r.name === 'Gumroad')!.yearlyCost;
    const stanCostYear = rows.find((r) => r.name === 'Stan Store')!.yearlyCost;
    const bestCompetitorSavings = Math.max(
      0,
      Math.max(gumroadCostYear, stanCostYear) - blackframProMonthly * 12,
    );

    return { grossMonthly, rows, bestCompetitorSavings };
  }, [currency, price, salesPerMonth]);

  const ctaUrl = `${APP_URL}/register?utm_source=blackfram&utm_medium=tool&utm_campaign=creator-fee-calculator`;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Creator Fee Calculator',
            item: `${SITE_URL}/tools/creator-fee-calculator`,
          },
        ],
      },
      {
        '@type': 'WebApplication',
        name: 'BLACKFRAM Creator Storefront Fee & Savings Calculator',
        url: `${SITE_URL}/tools/creator-fee-calculator`,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Web',
        offers: { '@type': 'Offer', price: '0', priceCurrency: currency },
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  const maxPrice = currency === 'INR' ? 5000 : 200;
  const priceStep = currency === 'INR' ? 50 : 1;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <JsonLd data={schemaGraph} />

      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-mono text-[12px] text-text-muted">
        <Link to="/" className="hover:text-text">Home</Link>
        <span>/</span>
        <span className="text-text">Creator Fee Calculator</span>
      </nav>

      <header className="max-w-3xl space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
          <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
          Free Creator Tool
        </span>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-text sm:text-5xl">
          Creator Storefront Fee &amp; Savings Calculator
        </h1>
        <p className="text-base leading-relaxed text-text-muted sm:text-lg">
          See exactly how much platform commission you lose every year on Gumroad, Stan Store, Beacons, and Milkshake—and how much more you keep with BLACKFRAM.
        </p>
      </header>

      {/* Interactive Inputs + Savings Callout */}
      <section className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border bg-elevated p-6 sm:p-7 lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
              Your monthly numbers
            </span>
            <div className="inline-flex rounded-lg border border-border bg-surface p-0.5" role="group" aria-label="Currency">
              {(['INR', 'USD'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleCurrencyChange(c)}
                  className={`rounded-md px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                    currency === c ? 'bg-accent text-on-accent' : 'text-text-muted hover:text-text'
                  }`}
                >
                  {c === 'INR' ? 'INR (₹)' : 'USD ($)'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="calc-price" className="text-sm font-medium text-text">
                Average product price
              </label>
              <div className="flex items-center gap-1 rounded-md border border-border bg-bg px-2.5 py-1">
                <span className="font-mono text-sm text-text-muted">{currency === 'INR' ? '₹' : '$'}</span>
                <input
                  id="calc-price"
                  type="number"
                  min={1}
                  max={50000}
                  value={price}
                  onChange={(e) => setPrice(Math.max(0, Number(e.target.value) || 0))}
                  className="w-20 bg-transparent text-right font-mono text-sm font-semibold text-text focus:outline-none"
                />
              </div>
            </div>
            <input
              type="range"
              min={priceStep}
              max={maxPrice}
              step={priceStep}
              value={Math.min(maxPrice, price)}
              onChange={(e) => setPrice(Number(e.target.value))}
              aria-label="Product price slider"
              className="w-full accent-[var(--color-accent)]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="calc-sales" className="text-sm font-medium text-text">
                Estimated monthly sales
              </label>
              <div className="flex items-center gap-1 rounded-md border border-border bg-bg px-2.5 py-1">
                <input
                  id="calc-sales"
                  type="number"
                  min={1}
                  max={10000}
                  value={salesPerMonth}
                  onChange={(e) => setSalesPerMonth(Math.max(0, Number(e.target.value) || 0))}
                  className="w-20 bg-transparent text-right font-mono text-sm font-semibold text-text focus:outline-none"
                />
                <span className="font-mono text-xs text-text-muted">/mo</span>
              </div>
            </div>
            <input
              type="range"
              min={1}
              max={500}
              step={1}
              value={Math.min(500, salesPerMonth)}
              onChange={(e) => setSalesPerMonth(Number(e.target.value))}
              aria-label="Monthly sales slider"
              className="w-full accent-[var(--color-accent)]"
            />
          </div>
        </div>

        <aside className="flex flex-col justify-between rounded-2xl border border-border bg-ink p-6 text-on-ink sm:p-7 lg:col-span-5">
          <div className="space-y-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent-soft">
              Gross revenue: {fmtMoney(results.grossMonthly, currency)}/mo
            </span>
            <p className="font-display text-3xl font-semibold leading-tight">
              Save up to {fmtMoney(results.bestCompetitorSavings, currency)}/year
            </p>
            <p className="text-sm leading-relaxed text-on-ink/75">
              Switch from high per-sale commissions or $29/mo subscriptions to BLACKFRAM’s 0% fee storefront.
            </p>
          </div>
          <a
            href={ctaUrl}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[8px] bg-accent px-5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
          >
            Keep more of what you earn — Start Free
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </aside>
      </section>

      {/* Live Semantic Comparison Table */}
      <section className="mt-10 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-text">
          Monthly &amp; annual take-home comparison
        </h2>
        <div className="overflow-x-auto rounded-xl border border-border bg-elevated">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface/70">
                <th scope="col" className="px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
                  Platform
                </th>
                <th scope="col" className="px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
                  Pricing &amp; Fee
                </th>
                <th scope="col" className="px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
                  Fees / Mo
                </th>
                <th scope="col" className="px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
                  You Keep / Mo
                </th>
                <th scope="col" className="px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
                  You Keep / Year
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {results.rows.map((r) => (
                <tr key={r.name} className={r.highlight ? 'bg-accent-soft/30' : 'hover:bg-surface/40'}>
                  <th scope="row" className={`px-4 py-3.5 font-semibold ${r.highlight ? 'text-accent' : 'text-text'}`}>
                    {r.name}
                  </th>
                  <td className="px-4 py-3.5 text-text-muted">{r.feeRule}</td>
                  <td className="px-4 py-3.5 font-mono tabular-nums text-text-muted">
                    {fmtMoney(r.monthlyCost, currency)}
                  </td>
                  <td className="px-4 py-3.5 font-mono font-semibold tabular-nums text-text">
                    {fmtMoney(r.monthlyNet, currency)}
                  </td>
                  <td className="px-4 py-3.5 font-mono font-semibold tabular-nums text-text">
                    {fmtMoney(r.yearlyNet, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQs */}
      <section className="mt-12 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-text">
          Creator fee calculator FAQs
        </h2>
        <div className="divide-y divide-border rounded-xl border border-border bg-elevated">
          {FAQS.map((faq) => (
            <article key={faq.q} className="p-5 sm:p-6">
              <h3 className="text-base font-semibold text-text">{faq.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">{faq.a}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
