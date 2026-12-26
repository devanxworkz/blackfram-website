import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getApp, registerUser, resetDb } from './helpers.js';
import { getDb } from '../src/db/index.js';
import { setRazorpayTestAdapter } from '../src/services/billing.js';
import { config } from '../src/config.js';

beforeEach(resetDb);
afterEach(() => {
  setRazorpayTestAdapter(null);
});

describe('Full Creator SaaS Workflows (Content, Audience, MediaKit, Analytics, Billing, Security)', () => {
  it('supports content showcase, enquiries, newsletter, media kit, analytics, SEO, and sitemap', async () => {
    const app = await getApp();
    const { agent, user } = await registerUser(app, { email: 'creator1@test.local', username: 'creator-one' });

    // Publish profile
    await agent.post('/api/profile/publish').send({ isPublished: true }).expect(200);

    // Add content showcase item
    const contentRes = await agent
      .post('/api/content')
      .send({ contentType: 'youtube', title: 'Studio Tour', url: 'https://youtube.com/watch?v=abc123' })
      .expect(201);
    expect(contentRes.body.item.contentType).toBe('youtube');

    // Add link and product
    const linkRes = await agent.post('/api/links').send({ title: 'Portfolio', url: 'https://example.com/work' }).expect(201);
    const prodRes = await agent
      .post('/api/products')
      .send({ title: 'Preset Pack', destinationUrl: 'https://example.com/buy', pricePaise: 500, currency: 'USD' })
      .expect(201);

    // Public visitor views & clicks
    await agent.post('/api/public/creator-one/view').set('user-agent', 'Mozilla/5.0 (iPhone)').send({ referrer: 'https://instagram.com' }).expect(204);
    await agent.post(`/api/public/creator-one/click/${linkRes.body.link.id}`).expect(204);
    await agent.post(`/api/public/creator-one/product-click/${prodRes.body.product.id}`).expect(204);
    await agent.post('/api/public/creator-one/whatsapp-click').expect(204);

    // Visitor submits enquiry & subscribes
    await agent
      .post('/api/public/creator-one/enquiry')
      .send({
        name: 'Brand Co',
        email: 'brand@company.com',
        enquiryType: 'collaboration',
        subject: 'Sponsored Reel',
        message: 'Would love to collaborate next month.',
      })
      .expect(201);

    await agent
      .post('/api/public/creator-one/subscribe')
      .send({ email: 'fan@example.com', name: 'Fan', consentGiven: true })
      .expect(201);

    // Creator checks enquiries, subscribers, and CSV exports
    const enqList = await agent.get('/api/audience/enquiries').expect(200);
    expect(enqList.body.enquiries).toHaveLength(1);
    await agent.put(`/api/audience/enquiries/${enqList.body.enquiries[0].id}/status`).send({ status: 'replied' }).expect(200);
    const csvRes = await agent.get('/api/audience/enquiries/export.csv').expect(200);
    expect(csvRes.text).toContain('Sponsored Reel');

    const subList = await agent.get('/api/audience/subscribers').expect(200);
    expect(subList.body.subscribers).toHaveLength(1);

    // Free plan blocks Media Kit & UPI
    await agent
      .put('/api/media-kit')
      .send({
        isPublished: true,
        headline: 'Tech & Design Creator',
        summary: 'Honest reviews and tutorials.',
        audienceStats: [],
        services: [],
        pastBrands: [],
      })
      .expect(403);

    // Activate Pro subscription for this tenant
    const db = await getDb();
    await db.query(
      `insert into subscriptions (tenant_id, plan_key, status, current_period_start, current_period_end)
       values ($1, 'pro', 'active', now(), now() + interval '30 days')`,
      [user.tenantId],
    );

    // Creator publishes Media Kit and sets UPI on Pro
    await agent.put('/api/profile').send({ displayName: 'Creator One', upiId: 'creator@okicici' }).expect(200);
    await agent
      .put('/api/media-kit')
      .send({
        isPublished: true,
        headline: 'Tech & Design Creator',
        summary: 'Honest reviews and tutorials.',
        audienceStats: [{ platform: 'YouTube', metric: 'Subscribers', value: '25K', source: 'manual' }],
        services: [{ title: 'Dedicated Video', description: '60s integration', rate: '$500' }],
        pastBrands: ['Acme'],
      })
      .expect(200);

    const pubMk = await agent.get('/api/public/creator-one/media-kit').expect(200);
    expect(pubMk.body.mediaKit.headline).toBe('Tech & Design Creator');
    const pubPage = await agent.get('/api/public/creator-one').expect(200);
    expect(pubPage.body.page.upiId).toBe('creator@okicici');
    expect(pubPage.body.page.allowMediaKit).toBe(true);

    // Detailed analytics
    const analytics = await agent.get('/api/stats/detailed?days=7').expect(200);
    expect(analytics.body.analytics.summary.views).toBe(1);
    expect(analytics.body.analytics.summary.uniqueVisitors).toBe(1);
    expect(analytics.body.analytics.summary.linkClicks).toBe(1);
    expect(analytics.body.analytics.summary.productClicks).toBe(1);
    expect(analytics.body.analytics.summary.whatsappClicks).toBe(1);
    expect(analytics.body.analytics.summary.enquiries).toBe(1);

    // SEO metadata & sitemap
    const seoRes = await agent.get('/api/public/creator-one/meta').expect(200);
    expect(seoRes.body.meta.canonicalUrl).toContain('/u/creator-one');
    const sitemap = await agent.get('/sitemap.xml').expect(200);
    expect(sitemap.text).toContain('/u/creator-one');
  });

  it('enforces Free plan limits, verifies Razorpay checkout & webhooks idempotently, and handles cancellation', async () => {
    setRazorpayTestAdapter({
      async createOrder(opts) {
        return { id: 'order_test_123', amount: opts.amount, currency: opts.currency };
      },
    });

    const app = await getApp();
    const { agent, tenantId } = await registerUser(app, { email: 'pro@test.local', username: 'pro-creator' });

    // Free plan caps products at 3
    for (let i = 1; i <= 3; i++) {
      await agent
        .post('/api/products')
        .send({ title: `Prod ${i}`, destinationUrl: 'https://example.com/p' })
        .expect(201);
    }
    const overLimit = await agent
      .post('/api/products')
      .send({ title: 'Prod 4', destinationUrl: 'https://example.com/p4' })
      .expect(403);
    expect(overLimit.body.error.code).toBe('plan_limit_reached');

    // Checkout order creation (INR 19900 paise)
    const orderRes = await agent.post('/api/billing/checkout').send({ currency: 'INR' }).expect(200);
    expect(orderRes.body.amount).toBe(19900);
    expect(orderRes.body.orderId).toBe('order_test_123');

    // Invalid signature must fail and NOT activate Pro
    await agent
      .post('/api/billing/verify')
      .send({ orderId: 'order_test_123', paymentId: 'pay_test_1', signature: 'bad_sig', currency: 'INR' })
      .expect(400);

    const statusBefore = await agent.get('/api/billing/status').expect(200);
    expect(statusBefore.body.entitlements.planKey).toBe('free');

    // Valid HMAC-SHA256 signature activates Pro
    const keySecret = config.razorpayKeySecret || 'test_secret';
    const validSig = createHmac('sha256', keySecret).update('order_test_123|pay_test_1').digest('hex');
    const verified = await agent
      .post('/api/billing/verify')
      .send({ orderId: 'order_test_123', paymentId: 'pay_test_1', signature: validSig, currency: 'INR' })
      .expect(200);
    expect(verified.body.entitlements.planKey).toBe('pro');
    expect(verified.body.invoices).toHaveLength(1);

    // Downloadable legal invoice / bill of supply
    const invId = verified.body.invoices[0].id as string;
    const invRes = await agent.get(`/api/billing/invoices/${invId}`).expect(200);
    expect(invRes.headers['content-type']).toContain('text/html');
    expect(invRes.text).toContain('Devanna Ramdurg');
    expect(invRes.text).toContain('pay_test_1');
    expect(invRes.text).toContain('199.00');
    expect(invRes.text).toContain('998314');

    // Pro user can now add a 4th product
    await agent
      .post('/api/products')
      .send({ title: 'Prod 4', destinationUrl: 'https://example.com/p4' })
      .expect(201);

    // Webhook idempotency
    const whPayload = JSON.stringify({
      event: 'payment.captured',
      payload: { payment: { entity: { id: 'pay_wh_1', notes: { tenantId } } } },
    });
    const whSecret = config.razorpayWebhookSecret || 'test_webhook_secret';
    const whSig = createHmac('sha256', whSecret).update(whPayload).digest('hex');
    const wh1 = await agent
      .post('/api/billing/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', whSig)
      .set('x-razorpay-event-id', 'evt_1')
      .send(whPayload)
      .expect(200);
    expect(wh1.body.duplicate).toBe(false);

    const wh2 = await agent
      .post('/api/billing/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', whSig)
      .set('x-razorpay-event-id', 'evt_1')
      .send(whPayload)
      .expect(200);
    expect(wh2.body.duplicate).toBe(true);

    // Cancel subscription
    const canceled = await agent.post('/api/billing/cancel').expect(200);
    expect(canceled.body.subscription.cancel_at_period_end).toBe(true);
  });

  it('enforces CSRF origin checks, media upload validation, health DB check, and abuse reports', async () => {
    const app = await getApp();
    const { agent } = await registerUser(app, { email: 'sec@test.local', username: 'sec-creator' });

    // Health check verifies DB
    const health = await agent.get('/api/health').expect(200);
    expect(health.body.db).toBe('ok');

    // CSRF blocks disallowed Origin on state-changing routes
    await agent
      .post('/api/links')
      .set('Origin', 'https://evil-attacker.example')
      .send({ title: 'CSRF', url: 'https://example.com' })
      .expect(403);

    // Media upload rejects invalid magic bytes
    await agent
      .post('/api/media/upload')
      .send({
        filename: 'fake.png',
        mimeType: 'image/png',
        base64Data: Buffer.from('not-actually-a-png-file-123456').toString('base64'),
      })
      .expect(400);

    // Public abuse report works
    await agent.post('/api/profile/publish').send({ isPublished: true }).expect(200);
    await agent
      .post('/api/public/sec-creator/report')
      .send({ reason: 'Spam link', details: 'Suspicious URL' })
      .expect(201);
  });
});
