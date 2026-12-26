import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { COMPARE_PAGES } from '../../data/comparePages';
import { APP_URL } from '../../lib/appUrl';
import { JsonLd, SITE_URL, useSeo } from '../../lib/seo';

export default function ComparePage() {
  const { slug } = useParams<{ slug: string }>();
  const spec = COMPARE_PAGES.find((p) => p.slug === slug);

  useSeo(
    spec
      ? {
          title: spec.seoTitle,
          description: spec.seoDescription,
          path: `/compare/${spec.slug}`,
        }
      : {
          title: 'Compare BLACKFRAM | BLACKFRAM',
          description: 'Compare BLACKFRAM against other link-in-bio and creator storefront tools.',
          path: '/compare',
        },
  );

  if (!spec) {
    return <Navigate to="/compare/linktree-alternative" replace />;
  }

  const pageUrl = `${SITE_URL}/compare/${spec.slug}`;
  const ctaUrl = `${APP_URL}/register?utm_source=blackfram&utm_medium=compare&utm_campaign=${spec.slug}`;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: `${spec.competitorName} Alternative`, item: pageUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: spec.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <JsonLd data={schemaGraph} />

      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-mono text-[12px] text-text-muted">
        <Link to="/" className="hover:text-text">Home</Link>
        <span>/</span>
        <span className="text-text">{spec.competitorName} Alternative</span>
      </nav>

      <header className="space-y-5">
        <span className="inline-flex rounded-full border border-border bg-surface px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
          {spec.eyebrow}
        </span>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-text sm:text-5xl">
          {spec.h1}
        </h1>

        {/* 45-60 word AEO Quick Answer Box */}
        <section
          aria-label="Quick answer"
          className="rounded-xl border border-accent/30 bg-accent-soft/40 p-5 sm:p-6"
        >
          <p className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
            Quick Answer
          </p>
          <p className="text-[15px] leading-relaxed text-text sm:text-base">{spec.quickAnswer}</p>
        </section>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={ctaUrl}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-accent px-5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
          >
            Start free on BLACKFRAM
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link
            to="/tools/creator-fee-calculator"
            className="inline-flex min-h-[44px] items-center rounded-[8px] border border-border bg-elevated px-4 text-sm font-medium text-text transition-colors hover:border-border-strong"
          >
            Calculate your fee savings
          </Link>
        </div>
      </header>

      {/* Semantic Comparison Table */}
      <section className="mt-12 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-text">
          BLACKFRAM vs. {spec.competitorName} at a glance
        </h2>
        <div className="overflow-x-auto rounded-xl border border-border bg-elevated">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface/70">
                <th scope="col" className="px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
                  Feature
                </th>
                <th scope="col" className="px-4 py-3.5 font-semibold text-accent">
                  BLACKFRAM
                </th>
                <th scope="col" className="px-4 py-3.5 font-semibold text-text">
                  {spec.competitorName}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {spec.rows.map((r) => (
                <tr key={r.feature} className="hover:bg-surface/40">
                  <th scope="row" className="px-4 py-3.5 font-medium text-text">
                    {r.feature}
                  </th>
                  <td className="px-4 py-3.5 font-medium text-text">{r.blackfram}</td>
                  <td className="px-4 py-3.5 text-text-muted">{r.competitor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Honest "When to choose competitor instead" section */}
      <section className="mt-12 rounded-xl border border-border bg-surface/50 p-6 sm:p-7">
        <h2 className="font-display text-xl font-semibold text-text">
          When to choose {spec.competitorName} instead
        </h2>
        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-text-muted">
          {spec.whenToChooseCompetitor.map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQs */}
      <section className="mt-12 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-text">
          Frequently asked questions
        </h2>
        <div className="divide-y divide-border rounded-xl border border-border bg-elevated">
          {spec.faqs.map((faq) => (
            <article key={faq.q} className="p-5 sm:p-6">
              <h3 className="text-base font-semibold text-text">{faq.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">{faq.a}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mt-12 rounded-2xl border border-border bg-ink p-7 text-on-ink sm:p-9">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold">
              Ready to launch your BLACKFRAM page?
            </h2>
            <p className="text-sm text-on-ink/75">
              Free forever plan. Set up your links, products, UPI QR, and Media Kit in under 2 minutes.
            </p>
          </div>
          <a
            href={ctaUrl}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[8px] bg-accent px-5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
          >
            Claim your free handle
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
