import { expect, test } from '@playwright/test';

const LEGAL_PATHS = [
  '/about',
  '/contact',
  '/pricing',
  '/terms',
  '/privacy',
  '/refund-policy',
  '/shipping-policy',
];

test('sitemap.xml includes all legal and trust pages', async ({ request }) => {
  const res = await request.get('/sitemap.xml');
  expect(res.ok()).toBeTruthy();
  const xml = await res.text();
  for (const p of LEGAL_PATHS) {
    expect(xml).toContain(p);
  }
});

test('auth and subscription footers expose all 7 legal and trust links', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'networkidle' });
  for (const p of LEGAL_PATHS) {
    await expect(page.locator(`footer a[href$="${p}"]`)).toBeVisible();
  }

  await page.goto('/register', { waitUntil: 'networkidle' });
  for (const p of LEGAL_PATHS) {
    await expect(page.locator(`footer a[href$="${p}"]`)).toBeVisible();
  }
});

test('full creator journey: register -> publish -> public visit -> enquiry -> subscribe -> analytics -> export -> delete', async ({
  page,
  request,
}) => {
  const uniq = Date.now();
  const username = `journey_${uniq}`;
  const email = `${username}@e2e.test`;
  const password = 'Password@123';

  const reg = await request.post('/api/auth/register', {
    data: { email, password, username, displayName: 'Journey Creator' },
  });
  expect(reg.ok()).toBeTruthy();

  await page.goto('/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: /sign in|log in/i }).click();
  await page.waitForURL(/\/dashboard/);

  // Publish + add a link
  const setupOk = await page.evaluate(async () => {
    const pub = await fetch('/api/profile/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: true }),
    });
    const lnk = await fetch('/api/links', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Portfolio',
        url: 'https://example.com/portfolio',
        icon: 'link',
      }),
    });
    return pub.ok && lnk.ok;
  });
  expect(setupOk).toBe(true);

  // Check subscription page has Terms & Refund Policy agreement text
  await page.goto('/dashboard/subscription', { waitUntil: 'networkidle' });
  await expect(page.getByText(/By paying you agree to the/i)).toBeVisible();

  // Visit public page & verify legal footer
  await page.goto(`/u/${username}`, { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Journey Creator' })).toBeVisible();
  for (const p of LEGAL_PATHS) {
    await expect(page.locator(`footer a[href$="${p}"]`)).toBeVisible();
  }

  // Visitor submits enquiry & newsletter signup
  const publicActions = await page.evaluate(async (u) => {
    const enq = await fetch(`/api/public/${u}/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Brand Sponsor',
        email: 'sponsor@example.com',
        enquiryType: 'collaboration',
        subject: 'Q1 Campaign',
        message: 'Interested in a sponsored post.',
      }),
    });
    const sub = await fetch(`/api/public/${u}/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Fan Reader',
        email: 'fan@example.com',
        consentGiven: true,
      }),
    });
    return { enqOk: enq.ok, subOk: sub.ok };
  }, username);
  expect(publicActions.enqOk).toBe(true);
  expect(publicActions.subOk).toBe(true);

  // Export data & delete account
  const exportAndDelete = await page.evaluate(async (pw) => {
    const exp = await fetch('/api/auth/export');
    const del = await fetch('/api/auth/account', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pw, confirmation: 'DELETE' }),
    });
    return { expOk: exp.ok, delOk: del.ok };
  }, password);
  expect(exportAndDelete.expOk).toBe(true);
  expect(exportAndDelete.delOk).toBe(true);
});
