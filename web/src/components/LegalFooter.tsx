const MARKETING_URL = (import.meta.env.VITE_MARKETING_URL as string | undefined) || '';

export function legalUrl(path: string): string {
  return `${MARKETING_URL}${path}`;
}

export function LegalFooter({ compact = false }: { compact?: boolean }) {
  const links = [
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
    { label: 'Pricing', path: '/pricing' },
    { label: 'Terms', path: '/terms' },
    { label: 'Privacy', path: '/privacy' },
    { label: 'Refunds', path: '/refund-policy' },
    { label: 'Delivery', path: '/shipping-policy' },
  ];

  return (
    <nav
      aria-label="Legal and trust links"
      className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-label ${
        compact ? 'text-label-sm' : 'text-label-sm'
      } text-ink-muted`}
    >
      {links.map((l) => (
        <a key={l.path} href={legalUrl(l.path)} className="hover:text-ink transition-colors">
          {l.label}
        </a>
      ))}
    </nav>
  );
}
