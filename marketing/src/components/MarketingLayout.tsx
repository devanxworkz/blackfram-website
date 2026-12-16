import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useI18n } from './I18nProvider';
import { Brand } from './Brand';
import { LOCALES, LOCALE_LABELS, type Locale } from '../lib/i18n';
import { APP_URL } from '../lib/appUrl';

export function MarketingLayout({ children }: { children: ReactNode }) {
  const { t, locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: '/#how-it-works', label: t('nav.howItWorks', 'How it works'), hash: true },
    { to: '/features', label: t('nav.features', 'Features'), hash: false },
    { to: '/#templates', label: t('nav.templates', 'Templates'), hash: true },
    { to: '/pricing', label: t('nav.pricing', 'Pricing'), hash: false },
    { to: '/#faq', label: t('nav.faq', 'FAQ'), hash: true },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Brand size="sm" />

          <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
            {navLinks.map((l) =>
              l.hash ? (
                <a
                  key={l.to}
                  href={l.to}
                  className="text-[13px] font-medium text-text-muted transition-colors hover:text-text"
                >
                  {l.label}
                </a>
              ) : (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className={({ isActive }) =>
                    `text-[13px] font-medium transition-colors ${
                      isActive ? 'text-text' : 'text-text-muted hover:text-text'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <label className="sr-only" htmlFor="locale">
              Language
            </label>
            <select
              id="locale"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="min-h-[40px] appearance-none rounded-[6px] border border-border bg-elevated px-3 text-[12px] font-medium text-text-muted transition-colors hover:border-border-strong focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            >
              {LOCALES.map((l) => (
                <option key={l} value={l}>
                  {LOCALE_LABELS[l]}
                </option>
              ))}
            </select>
            <a
              href={`${APP_URL}/login`}
              className="inline-flex min-h-[40px] items-center justify-center rounded-[6px] px-3.5 text-[13px] font-medium text-text-muted transition-colors hover:bg-surface hover:text-text"
            >
              {t('nav.login', 'Log in')}
            </a>
            <a
              href={`${APP_URL}/register`}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] bg-accent px-4 text-[13px] font-medium text-on-accent transition-colors hover:bg-accent-hover"
            >
              {t('nav.signup', 'Start free')}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <button
            type="button"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] border border-border text-text transition-colors hover:border-border-strong md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <div id="mobile-menu" className="border-t border-border bg-bg md:hidden">
            <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4" aria-label="Mobile navigation">
              {navLinks.map((l) =>
                l.hash ? (
                  <a
                    key={l.to}
                    href={l.to}
                    onClick={() => setOpen(false)}
                    className="min-h-[44px] flex items-center rounded-[8px] px-3 text-sm font-medium text-text hover:bg-surface"
                  >
                    {l.label}
                  </a>
                ) : (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `min-h-[44px] flex items-center rounded-[8px] px-3 text-sm font-medium ${
                        isActive ? 'bg-accent-soft text-accent' : 'text-text hover:bg-surface'
                      }`
                    }
                  >
                    {l.label}
                  </NavLink>
                ),
              )}

              <div className="mt-3 flex items-center gap-2 border-t border-border pt-4">
                <label className="sr-only" htmlFor="locale-mobile">
                  Language
                </label>
                <select
                  id="locale-mobile"
                  value={locale}
                  onChange={(e) => setLocale(e.target.value as Locale)}
                  className="min-h-[44px] rounded-[8px] border border-border bg-elevated px-2.5 text-xs text-text"
                >
                  {LOCALES.map((l) => (
                    <option key={l} value={l}>
                      {LOCALE_LABELS[l]}
                    </option>
                  ))}
                </select>
                <a
                  href={`${APP_URL}/login`}
                  onClick={() => setOpen(false)}
                  className="ml-auto inline-flex min-h-[44px] items-center rounded-[8px] border border-border px-3.5 text-xs font-semibold text-text"
                >
                  {t('nav.login', 'Log in')}
                </a>
                <a
                  href={`${APP_URL}/register`}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-[8px] bg-accent px-4 text-xs font-semibold text-on-accent"
                >
                  {t('nav.signup', 'Start free')}
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-bg py-12">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 md:grid-cols-12">
          <div className="flex flex-col gap-3 md:col-span-4">
            <Brand size="sm" />
            <p className="max-w-xs text-[13px] leading-relaxed text-text-muted">
              A calm storefront, media kit, and link page builder for independent creators and influencers.
            </p>
            <span className="font-mono text-[12px] text-text-muted">
              © {new Date().getFullYear()} Blackfram
            </span>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            <FooterCol
              title="Product"
              links={[
                { href: '/#how-it-works', label: 'How it works' },
                { to: '/features', label: 'Features' },
                { href: '/#templates', label: 'Templates' },
                { to: '/pricing', label: 'Pricing' },
              ]}
            />
            <FooterCol
              title="Company"
              links={[
                { to: '/about', label: 'About' },
                { to: '/contact', label: 'Contact' },
                { href: `${APP_URL}/login`, label: 'Log in', external: true },
              ]}
            />
            <FooterCol
              title="Legal"
              links={[
                { to: '/privacy', label: 'Privacy policy' },
                { to: '/terms', label: 'Terms of use' },
                { to: '/refund-policy', label: 'Cancellation & Refunds' },
                { to: '/shipping-policy', label: 'Delivery policy' },
                { href: '/#faq', label: 'FAQ' },
              ]}
            />
          </div>
        </div>
      </footer>
      <ScrollToTop pathname={location.pathname} />
    </div>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { to?: string; href?: string; label: string; external?: boolean }[];
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
        {title}
      </span>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.label}>
            {l.to ? (
              <Link
                to={l.to}
                className="text-[13px] text-text transition-colors hover:text-accent"
              >
                {l.label}
              </Link>
            ) : (
              <a
                href={l.href}
                className="text-[13px] text-text transition-colors hover:text-accent"
              >
                {l.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ScrollToTop({ pathname }: { pathname: string }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
