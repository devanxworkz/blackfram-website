import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Loads Google Analytics 4 (gtag.js) and tracks page views on client-side
 * route changes. Renders nothing. No-op when VITE_GA_MEASUREMENT_ID is unset.
 */
export function GoogleAnalytics() {
  const location = useLocation();
  const loadedRef = useRef(false);
  const lastPathRef = useRef<string | null>(null);

  // Inject the gtag script + initial config once.
  useEffect(() => {
    if (!GA_ID || loadedRef.current) return;
    if (typeof document === 'undefined') return;

    // Avoid duplicate injection (e.g. StrictMode double-invoke).
    if (document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${GA_ID}"]`)) {
      loadedRef.current = true;
      return;
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    const gtag = (...args: unknown[]) => {
      window.dataLayer!.push(args);
    };
    window.gtag = gtag;
    gtag('js', new Date());
    // Disable automatic page_view; we send them manually on route changes.
    gtag('config', GA_ID, { send_page_view: false });

    loadedRef.current = true;
  }, []);

  // Track page views on navigation, de-duplicated.
  useEffect(() => {
    if (!GA_ID || !window.gtag) return;
    const path = location.pathname + location.search;
    if (lastPathRef.current === path) return;
    lastPathRef.current = path;
    window.gtag('event', 'page_view', {
      page_path: location.pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [location.pathname, location.search]);

  return null;
}

export default GoogleAnalytics;
