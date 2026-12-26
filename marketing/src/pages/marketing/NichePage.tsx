import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { NICHE_PAGES } from '../../data/nichePages';
import { APP_URL } from '../../lib/appUrl';
import { JsonLd, SITE_URL, useSeo } from '../../lib/seo';

export default function NichePage() {
  const { slug } = useParams<{ slug: string }>();
  const spec = NICHE_PAGES.find((p) => p.slug === slug);

  useSeo(
    spec
      ? {
          title: spec.seoTitle,
          description: spec.seoDescription,
          path: `/for/${spec.slug}`,
        }
      : {
          title: 'BLACKFRAM for Creators | BLACKFRAM',
          description: 'See how creators, Instagram shops, and UGC talent use BLACKFRAM.',
          path: '/for',
        },
  );

  if (!spec) {
    return <Navigate to="/for/instagram-shops" replace />;
  }

  const pageUrl = `${SITE_URL}/for/${spec.slug}`;
  const ctaUrl = `${APP_URL}/register?utm_source=blackfram&utm_medium=niche&utm_campaign=${spec.slug}`;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: spec.label, item: pageUrl },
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
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <JsonLd data={schemaGraph} />

      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-mono text-[12px] text-text-muted">
        <Link to="/" className="hover:text-text">Home</Link>
        <span>/</span>
        <span className="text-text">{spec.label}</span>
      </nav>

      {/* Hero + Sample Storefront Preview */}
      <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <span className="inline-flex rounded-full border border-border bg-surface px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
            {spec.eyebrow}
          </span>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-text sm:text-5xl">
            {spec.h1}
          </h1>
          <p className="text-base leading-relaxed text-text-muted sm:text-lg">
            {spec.subheadline}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={ctaUrl}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-accent px-5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
            >
              Launch your free page
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link
              to="/tools/creator-fee-calculator"
              className="inline-flex min-h-[44px] items-center rounded-[8px] border border-border bg-elevated px-4 text-sm font-medium text-text transition-colors hover:border-border-strong"
            >
              Compare platform fees
            </Link>
          </div>
        </div>

        <aside className="rounded-2xl border border-border bg-elevated p-5 shadow-card lg:col-span-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <p className="font-mono text-xs text-accent">@{spec.sampleHandle}</p>
              <p className="text-sm font-semibold text-text">{spec.sampleCategory}</p>
            </div>
            <span className="rounded-full bg-surface px-2.5 py-0.5 font-mono text-[11px] text-text-muted">
              Sample page
            </span>
          </div>
          <ul className="mt-4 space-y-2.5">
            {spec.sampleItems.map((item) => (
              <li
                key={item.title}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-bg px-3.5 py-3"
              >
                <span className="text-sm font-medium text-text">{item.title}</span>
                <span className="font-mono text-xs text-text-muted shrink-0">{item.meta}</span>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      {/* Pain Points */}
      <section className="mt-14 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-text">
          Why {spec.label.toLowerCase()} switch to BLACKFRAM
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {spec.painPoints.map((p) => (
            <article key={p.title} className="rounded-xl border border-border bg-elevated p-5">
              <h3 className="text-base font-semibold text-text">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">{p.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 3-Step Workflow */}
      <section className="mt-14 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-text">
          How it works in 3 steps
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {spec.workflowSteps.map((w) => (
            <article key={w.step} className="rounded-xl border border-border bg-surface/60 p-5">
              <span className="font-mono text-xs font-semibold text-accent">{w.step}</span>
              <h3 className="mt-2 text-base font-semibold text-text">{w.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">{w.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="mt-14 space-y-5">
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
    </div>
  );
}
