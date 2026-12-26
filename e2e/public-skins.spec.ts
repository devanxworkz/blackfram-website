import { expect, test } from '@playwright/test';

const SAMPLE_ROUTES = [
  { path: '/samples/photographer', skin: 'photographer', mode: 'light', heading: 'Ananya Rao' },
  { path: '/samples/photographer?mode=dark', skin: 'photographer', mode: 'dark', heading: 'Ananya Rao' },
  { path: '/samples/coach', skin: 'coach', mode: 'light', heading: 'Vikram Nair' },
  { path: '/samples/musician', skin: 'musician', mode: 'light', heading: 'Meera Sen' },
  { path: '/samples/food-creator', skin: 'food-creator', mode: 'light', heading: 'Kabir Kapoor' },
];

for (const vp of [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1280, height: 900 },
]) {
  for (const sample of SAMPLE_ROUTES) {
    test(`sample ${sample.skin} (${sample.mode}) at ${vp.name} has noindex, zero API/3p-image calls, and no broken images`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      const apiCalls: string[] = [];
      const thirdPartyImages: string[] = [];

      page.on('request', (req) => {
        const url = req.url();
        if (url.includes('/api/')) apiCalls.push(url);
        if (url.includes('googleusercontent.com')) thirdPartyImages.push(url);
      });

      await page.goto(sample.path, { waitUntil: 'networkidle' });

      await expect(page.getByRole('heading', { name: sample.heading })).toBeVisible();

      const robotsContent = await page.locator('meta[name="robots"]').getAttribute('content');
      expect(robotsContent).toContain('noindex');

      const view = page.locator('[data-public-view]');
      await expect(view).toHaveAttribute('data-skin', sample.skin);
      await expect(view).toHaveAttribute('data-color-mode', sample.mode);
      if (sample.mode === 'dark') {
        const bg = await view.evaluate((el) => getComputedStyle(el).backgroundColor);
        expect(bg).toBe('rgb(20, 17, 13)');
      }

      const brokenImgs = await page.evaluate(() =>
        Array.from(document.querySelectorAll('img')).filter((img) => !img.complete || img.naturalWidth === 0).length,
      );
      expect(brokenImgs).toBe(0);
      expect(apiCalls).toEqual([]);
      expect(thirdPartyImages).toEqual([]);
    });
  }
}

test('switching template in Appearance persists to /u/:username and colorMode auto follows prefers-color-scheme', async ({
  page,
  request,
}) => {
  // Register & verify a fresh creator via API
  const uniq = Date.now();
  const username = `skin_${uniq}`;
  const email = `${username}@e2e.test`;
  const password = 'Password@123';

  const reg = await request.post('/api/auth/register', {
    data: { email, password, username, displayName: 'Skin Tester' },
  });
  expect(reg.ok()).toBeTruthy();

  // Log in in browser
  await page.goto('/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: /sign in|log in/i }).click();
  await page.waitForURL(/\/dashboard/);

  // Publish page via API so /u/:username is live
  const pubRes = await page.evaluate(async () => {
    const r = await fetch('/api/profile/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: true }),
    });
    return r.ok;
  });
  expect(pubRes).toBe(true);

  // Switch template to food-creator & colorMode to auto in Appearance
  await page.goto('/dashboard/appearance');
  await page.locator('[data-template-variant="food-creator"]').click();
  await page.locator('#color-mode').selectOption('auto');
  await page.getByRole('button', { name: /save/i }).first().click();

  // Check /u/:username in light preference
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(`/u/${username}`, { waitUntil: 'networkidle' });
  const view = page.locator('[data-public-view]');
  await expect(view).toHaveAttribute('data-skin', 'food-creator');
  await expect(view).toHaveAttribute('data-color-mode', 'light');

  // Check /u/:username in dark preference
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(view).toHaveAttribute('data-color-mode', 'dark');
});

test('a creator page with a 404 avatar/link/product image URL shows fallback and zero broken imgs', async ({
  page,
  request,
}) => {
  const uniq = Date.now();
  const username = `brokenimg_${uniq}`;
  const email = `${username}@e2e.test`;
  const password = 'Password@123';

  const reg = await request.post('/api/auth/register', {
    data: { email, password, username, displayName: 'Broken Image Tester' },
  });
  expect(reg.ok()).toBeTruthy();

  await page.goto('/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: /sign in|log in/i }).click();
  await page.waitForURL(/\/dashboard/);

  await page.evaluate(async () => {
    await fetch('/api/profile/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: true }),
    });
    await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        displayName: 'Broken Image Tester',
        bio: 'Testing 404 fallback',
        avatarUrl: 'https://localhost:1/nonexistent-404-avatar.webp',
      }),
    });
    await fetch('/api/links', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Test Link',
        url: 'https://example.com',
        icon: 'link',
        thumbnailUrl: 'https://localhost:1/nonexistent-404-thumb.webp',
      }),
    });
    await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Test Product',
        description: 'Desc',
        imageUrl: 'https://localhost:1/nonexistent-404-product.webp',
        pricePaise: 19900,
        currency: 'INR',
        destinationUrl: 'https://example.com/buy',
      }),
    });
  });

  await page.goto(`/u/${username}`, { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Broken Image Tester' })).toBeVisible();
  // Initials fallback should render ("BI" or "BT") and zero broken <img> elements remain
  await expect(page.locator('[aria-label="Broken Image Tester avatar"]')).toBeVisible();
  const brokenImgs = await page.evaluate(() =>
    Array.from(document.querySelectorAll('img')).filter((img) => !img.complete || img.naturalWidth === 0).length,
  );
  expect(brokenImgs).toBe(0);
});
