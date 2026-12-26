import type { ReactNode } from 'react';
import { Brand } from './Brand';
import { LegalFooter } from './LegalFooter';

export function AuthLayout({
  children,
  topRight,
  footerLeft = 'Blackfram · Ink & Saffron',
  footerRight,
}: {
  children: ReactNode;
  topRight?: ReactNode;
  footerLeft?: string;
  footerRight?: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-bg text-ink antialiased flex flex-col justify-between p-gutter-lg">
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between">
        <Brand to="/" size="md" />
        {topRight}
      </header>

      <main className="w-full max-w-md mx-auto my-gutter-xl">
        <article className="bg-elevated border border-border rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
          {children}
        </article>
      </main>

      <footer className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-2 font-mono text-mono-sm text-ink-muted">
        <span>{footerLeft}</span>
        {footerRight ?? <LegalFooter compact />}
      </footer>
    </div>
  );
}
