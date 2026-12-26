import { expect, test } from '@playwright/test';

const ROUTES = ['/login', '/register', '/forgot-password', '/verify-email', '/samples/photographer', '/does-not-exist'];

for (const vp of [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1280, height: 900 },
]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`brand logos render cleanly at ${vp.name} (${theme}) with no broken images or missing alt`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of ROUTES) {
        await page.goto(route, { waitUntil: 'networkidle' });
        if (theme === 'dark') {
          await page.evaluate(() => document.documentElement.classList.add('dark'));
        } else {
          await page.evaluate(() => document.documentElement.classList.remove('dark'));
        }

        const imgs = await page.evaluate(() => {
          return Array.from(document.querySelectorAll('img')).map((img) => {
            const style = window.getComputedStyle(img);
            return {
              src: img.getAttribute('src') ?? '',
              alt: img.getAttribute('alt') ?? '',
              visible: style.display !== 'none' && style.visibility !== 'hidden',
              complete: img.complete,
              naturalWidth: img.naturalWidth,
            };
          });
        });

        const visibleBrandImgs = imgs.filter((i) => i.visible && i.src.includes('/brand/'));
        expect(visibleBrandImgs.length, `Expected visible brand logo on ${route}`).toBeGreaterThan(0);

        for (const img of imgs) {
          if (!img.visible) continue;
          expect(img.alt.trim().length, `Missing alt on ${img.src} (${route})`).toBeGreaterThan(0);
          expect(img.complete && img.naturalWidth > 0, `Broken img ${img.src} on ${route}`).toBe(true);
        }

        if (theme === 'dark') {
          expect(
            visibleBrandImgs.some((i) => i.src.includes('-on-dark.svg')),
            `Expected -on-dark.svg in dark mode on ${route}`,
          ).toBe(true);
        } else {
          expect(
            visibleBrandImgs.some((i) => !i.src.includes('-on-dark.svg')),
            `Expected light logo in light mode on ${route}`,
          ).toBe(true);
        }
      }
    });
  }
}
