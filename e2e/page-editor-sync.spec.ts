import { expect, test } from '@playwright/test';

async function registerAndCompleteOnboarding(page: import('@playwright/test').Page, suffix: string) {
  await page.goto('/register');
  await page.getByLabel('Full name').fill(`Test Creator ${suffix}`);
  await page.getByLabel('Creator handle').fill(`creator${suffix}`);
  await page.getByLabel('Email address').fill(`creator${suffix}@example.test`);
  await page.getByRole('textbox', { name: 'Password' }).fill('Creator@12345');
  await page.getByRole('button', { name: 'Create free account' }).click();

  await page.waitForURL('**/dashboard/onboarding', { timeout: 15_000 });

  // Step 1 -> Step 2 -> Step 3
  await page.locator('form button[type="submit"]').click();
  await page.locator('form button[type="submit"]').click();

  // Step 3 -> Finish into Page Editor
  await page.getByRole('button', { name: 'Generate AI page' }).click();
  await page.waitForURL('**/dashboard/editor**', { timeout: 15_000 });
}

test.describe('PageEditor onboarding, typing stability, and preview sync', () => {
  test('desktop: AI collapsed by default, typing/erasing does not reset, and Brand enquiry toggle syncs to My Page', async ({
    page,
  }) => {
    const suffix = `${Date.now().toString(36)}d`;
    await registerAndCompleteOnboarding(page, suffix);

    // AI Generator should be collapsed by default
    await expect(page.getByRole('button', { name: 'Generate with AI' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Hide AI Generator' })).toHaveCount(0);

    // Typing and erasing in Introduction should NOT reset after debounced auto-save
    const introInput = page.getByLabel('Introduction (optional)');
    await introInput.fill('Hello world from my studio');
    await page.waitForTimeout(1200);
    await expect(introInput).toHaveValue('Hello world from my studio');

    await introInput.fill('Hello');
    await page.waitForTimeout(1200);
    await expect(introInput).toHaveValue('Hello');
    await expect(page.getByLabel('Live Preview').or(page.locator('text=Hello').first())).toBeVisible();

    // Turn off Enquiry / Contact (Brand enquiry) in Page Editor
    const enquiryToggle = page.getByRole('switch', { name: 'Toggle Enquiry / Contact' });
    await expect(enquiryToggle).toBeChecked();
    await enquiryToggle.click();
    await expect(enquiryToggle).not.toBeChecked();
    await expect(page.locator('[aria-label="Brand enquiry"]')).toHaveCount(0);
    await page.waitForTimeout(1200);

    // Navigate to My Page and verify both the edited intro and hidden Brand enquiry synced
    await page.goto('/dashboard/my-page');
    await expect(page.getByText('Public Creator Page')).toBeVisible();
    await expect(page.getByText('Hello', { exact: true })).toBeVisible();
    await expect(page.locator('[aria-label="Brand enquiry"]')).toHaveCount(0);
  });

  test('mobile: onboarding redirects to editor and scrolls down to Live Preview with ^ Edit page button', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    const suffix = `${Date.now().toString(36)}m`;
    await registerAndCompleteOnboarding(page, suffix);

    // Wait for smooth scroll to Live Preview
    await page.waitForTimeout(800);
    const editBtn = page.getByRole('button', { name: 'Scroll up to edit page' });
    await expect(editBtn).toBeVisible();

    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBeGreaterThan(200);

    // Tapping ^ Edit page scrolls back up and hides the button
    await editBtn.click();
    await page.waitForTimeout(700);
    await expect(editBtn).toHaveCount(0);

    await context.close();
  });

  test('appearance: Links & buttons, Products, and Sections controls update live preview and persist', async ({
    page,
  }) => {
    const suffix = `${Date.now().toString(36)}a`;
    await registerAndCompleteOnboarding(page, suffix);

    // Add a link and a product via API so Links, Products, and Sections render in preview
    const linkRes = await page.request.post('/api/links', {
      data: { title: 'My Portfolio', url: 'https://example.com', icon: 'link' },
    });
    expect(linkRes.ok()).toBeTruthy();

    const prodRes = await page.request.post('/api/products', {
      data: {
        title: 'Preset Pack',
        description: 'Film presets',
        pricePaise: 49900,
        currency: 'INR',
        destinationUrl: 'https://example.com/preset',
      },
    });
    expect(prodRes.ok()).toBeTruthy();

    await page.goto('/dashboard/appearance');
    await expect(page.getByText('Links and buttons')).toBeVisible();

    // Switch Link layout -> Grid, Product layout -> List, Product ratio -> Portrait
    const preview = page.getByTestId('appearance-preview');
    await page.locator('#link-layout').selectOption('grid');
    await expect(preview.locator('[aria-label="Links"]')).toHaveClass(/grid-cols-2/);

    await page.locator('#prod-layout').selectOption('list');
    await page.locator('#prod-aspect').selectOption('portrait');
    await expect(preview.locator('article', { hasText: 'Preset Pack' })).toHaveClass(/flex-row/);

    await page.getByRole('button', { name: 'Save appearance' }).click();
    await expect(page.getByText('Appearance saved.')).toBeVisible();

    // Reload and verify persisted in Appearance and My Page
    await page.reload();
    await expect(page.locator('#link-layout')).toHaveValue('grid');
    await expect(page.locator('#prod-layout')).toHaveValue('list');
    await expect(page.locator('#prod-aspect')).toHaveValue('portrait');

    await page.goto('/dashboard/my-page');
    await expect(page.locator('[aria-label="Links"]')).toHaveClass(/grid-cols-2/);
  });

  test('products: creator can create custom categories and filter by category pills in preview', async ({
    page,
  }) => {
    const suffix = `${Date.now().toString(36)}c`;
    await registerAndCompleteOnboarding(page, suffix);

    // Create two products with custom categories via ProductsManager UI
    await page.goto('/dashboard/products');
    await page.getByRole('button', { name: 'Add your first product' }).click();

    await page.getByLabel('Category (optional)').fill('Chocolate');
    await page.getByLabel('Title').fill('Ribbon Heart Cake');
    await page.getByLabel('Destination / Checkout URL').fill('https://example.com/ribbon');
    await page.getByRole('button', { name: 'Save product' }).click();
    await expect(page.getByText('Ribbon Heart Cake')).toBeVisible();

    await page.getByLabel('Category (optional)').fill('Brownies');
    await page.getByLabel('Title').fill('Fudge Box');
    await page.getByLabel('Destination / Checkout URL').fill('https://example.com/fudge');
    await page.getByRole('button', { name: 'Save product' }).click();
    await expect(page.getByText('Fudge Box')).toBeVisible();

    // Verify My Page shows 2 categories and filtering works
    await page.goto('/dashboard/my-page');
    await expect(page.getByText('2 categories')).toBeVisible();
    await expect(page.getByText('Ribbon Heart Cake')).toBeVisible();
    await expect(page.getByText('Fudge Box')).toBeVisible();

    await page.getByRole('tab', { name: 'Chocolate' }).click();
    await expect(page.getByText('Ribbon Heart Cake')).toBeVisible();
    await expect(page.getByText('Fudge Box')).toHaveCount(0);

    await page.getByRole('tab', { name: 'All' }).click();
    await expect(page.getByText('Fudge Box')).toBeVisible();
  });
});
