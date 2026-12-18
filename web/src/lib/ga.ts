const GA_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim() || '';
let initialized = false;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function initGa(): void {
  if (!GA_ID || initialized || typeof document === 'undefined') return;
  initialized = true;

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    // gtag.js only processes the `arguments` object — a plain array is ignored.
    window.gtag = function gtag() {
      window.dataLayer!.push(arguments);
    };
  }
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { send_page_view: false });

  const src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  const alreadyLoaded = Array.from(document.scripts).some((s) => s.src === src);
  if (!alreadyLoaded) {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.appendChild(script);
  }
}

export function trackPageView(path: string): void {
  if (!GA_ID || typeof window === 'undefined') return;
  if (path.startsWith('/samples/')) return;
  // page_view events are sent automatically by GA: on initial load by the
  // Google tag / Enhanced Measurement, and on SPA route changes by Enhanced
  // Measurement's browser-history listener. Sending manual page_view events
  // here would duplicate every view in reports.
  initGa();
}
