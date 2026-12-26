import { createHmac } from 'node:crypto';
import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { config } from '../src/config.js';
import { getDb } from '../src/db/index.js';
import { migrate } from '../src/db/migrate.js';
import { setRazorpayTestAdapter } from '../src/services/billing.js';

describe('Launch fixes (items 4, 6, 7, 8, 9)', () => {
  const app = createApp();

  beforeAll(async () => {
    await migrate();
  });

  async function registerAndVerify(suffix: string) {
    const agent = request.agent(app);
    const email = `lf_${suffix}_${Date.now()}@test.local`;
    const username = `lf_${suffix}_${Date.now().toString().slice(-6)}`;
    const reg = await agent
      .post('/api/auth/register')
      .send({ email, password: 'Password@123', username, displayName: 'Launch Fix User' })
      .expect(201);
    const db = await getDb();
    await db.query('update users set email_verified_at = now() where email = $1', [email]);
    const { rows: pRows } = await db.query<{ tenant_id: string }>(
      'select tenant_id from profiles where lower(username) = lower($1)',
      [username],
    );
    return { agent, email, username, tenantId: pRows[0]!.tenant_id };
  }

  it('Item 4 & 6: disables USD checkout when RAZORPAY_INTL_ENABLED is false and rejects client-sent amount', async () => {
    const prevIntl = config.razorpayIntlEnabled;
    config.razorpayIntlEnabled = false;
    try {
      const { agent } = await registerAndVerify('price');
      setRazorpayTestAdapter({
        async createOrder(opts) {
          return { id: `order_${opts.amount}`, amount: opts.amount, currency: opts.currency };
        },
      });

      const statusRes = await agent.get('/api/billing/status').expect(200);
      expect(statusRes.body.internationalEnabled).toBe(false);

      // Item 4: USD checkout rejected when internationalEnabled is false
      const usdRes = await agent.post('/api/billing/checkout').send({ currency: 'USD' }).expect(400);
      expect(usdRes.body.error.code).toBe('international_not_enabled');

      // Item 6: client-sent amount is rejected (strict schema -> 422)
      await agent.post('/api/billing/checkout').send({ currency: 'INR', amount: 1 }).expect(422);

      // Item 6: server computes annual INR price (149900)
      const annualRes = await agent
        .post('/api/billing/checkout')
        .send({ planId: 'pro', currency: 'INR', interval: 'annual' })
        .expect(200);
      expect(annualRes.body.amount).toBe(149900);
    } finally {
      config.razorpayIntlEnabled = prevIntl;
      setRazorpayTestAdapter(null);
    }
  });

  it('Item 7 & 8: expiry sweep sends idempotent reminders, downgrades Pro without deleting data, and hides excess items publicly', async () => {
    const { agent, username, tenantId } = await registerAndVerify('downgrade');
    setRazorpayTestAdapter({
      async createOrder(opts) {
        return { id: 'order_dg_1', amount: opts.amount, currency: opts.currency };
      },
    });

    await agent.post('/api/billing/checkout').send({ currency: 'INR' }).expect(200);
    const keySecret = config.razorpayKeySecret || 'test_secret';
    const sig = createHmac('sha256', keySecret).update('order_dg_1|pay_dg_1').digest('hex');
    await agent
      .post('/api/billing/verify')
      .send({ orderId: 'order_dg_1', paymentId: 'pay_dg_1', signature: sig, currency: 'INR' })
      .expect(200);

    // Publish and create 4 products while Pro
    await agent.post('/api/profile/publish').send({ isPublished: true }).expect(200);
    for (let i = 1; i <= 4; i++) {
      await agent
        .post('/api/products')
        .send({ title: `Pro Product ${i}`, destinationUrl: `https://example.com/p${i}` })
        .expect(201);
    }

    // Item 7: unprotected sweep is rejected
    await request(app).post('/api/billing/expiry-sweep').expect(403);

    // Simulate 5 days left -> 7d reminder sent once (idempotent)
    const db = await getDb();
    await db.query(
      `update subscriptions set current_period_end = now() + interval '5 days' where tenant_id = $1`,
      [tenantId],
    );
    config.cronSecret = 'test_cron_secret_123';
    const sweep1 = await request(app)
      .post('/api/billing/expiry-sweep')
      .set('x-cron-secret', 'test_cron_secret_123')
      .expect(200);
    expect(sweep1.body.remindersSent).toBeGreaterThanOrEqual(1);

    const sweep2 = await request(app)
      .post('/api/billing/expiry-sweep')
      .set('x-cron-secret', 'test_cron_secret_123')
      .expect(200);
    expect(sweep2.body.remindersSent).toBe(0);

    // Simulate expired beyond 3-day grace period -> downgraded to Free
    await db.query(
      `update subscriptions set current_period_end = now() - interval '5 days', grace_until = null where tenant_id = $1`,
      [tenantId],
    );
    const sweep3 = await request(app)
      .post('/api/billing/expiry-sweep')
      .set('x-cron-secret', 'test_cron_secret_123')
      .expect(200);
    expect(sweep3.body.downgraded).toBeGreaterThanOrEqual(1);

    // Item 8: Dashboard still keeps all 4 products with maxProducts = 3 (none deleted)
    const dashProds = await agent.get('/api/products').expect(200);
    expect(dashProds.body.products).toHaveLength(4);
    expect(dashProds.body.maxProducts).toBe(3);

    // Item 8: Public page hides excess items beyond Free limit (3)
    const pubRes = await request(app).get(`/api/public/${username}`).expect(200);
    expect(pubRes.body.page.products).toHaveLength(3);

    setRazorpayTestAdapter(null);
  });

  it('Item 9: waitlist saves email, handles duplicates, and rejects invalid emails', async () => {
    const { agent } = await registerAndVerify('waitlist');
    const wl1 = await agent.post('/api/billing/waitlist').send({}).expect(200);
    expect(wl1.body).toEqual({ ok: true, alreadyJoined: false });

    const wl2 = await agent.post('/api/billing/waitlist').send({}).expect(200);
    expect(wl2.body).toEqual({ ok: true, alreadyJoined: true });

    const pubEmail = `biz_${Date.now()}@test.local`;
    const pub1 = await request(app).post('/api/public/waitlist').send({ email: pubEmail }).expect(200);
    expect(pub1.body).toEqual({ ok: true, alreadyJoined: false });

    const pub2 = await request(app).post('/api/public/waitlist').send({ email: pubEmail }).expect(200);
    expect(pub2.body).toEqual({ ok: true, alreadyJoined: true });

    await request(app).post('/api/public/waitlist').send({ email: 'not-an-email' }).expect(422);
  });
});
