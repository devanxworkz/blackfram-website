import { createHmac, timingSafeEqual } from 'node:crypto';
import { config } from '../config.js';
import { getDb } from '../db/index.js';
import { ApiError, badRequest, notFound } from '../http/errors.js';
import { getEmailLogoUrl, sendEmail, wrapEmailHtml } from './email.js';
import { getBusinessInfo } from '../lib/business.js';

export interface TenantEntitlements {
  planKey: 'free' | 'pro';
  status: string;
  maxLinks: number | null;
  maxProducts: number | null;
  analyticsDays: number;
  allowHideBranding: boolean;
  allowUpi: boolean;
  allowMediaKit: boolean;
}

export interface RazorpayClientAdapter {
  createOrder(opts: { amount: number; currency: string; receipt: string; notes: Record<string, string> }): Promise<{
    id: string;
    amount: number;
    currency: string;
  }>;
}

let testRazorpayAdapter: RazorpayClientAdapter | null = null;
export function setRazorpayTestAdapter(adapter: RazorpayClientAdapter | null): void {
  testRazorpayAdapter = adapter;
}

function getRazorpaySecrets() {
  return {
    keyId: config.razorpayKeyId,
    keySecret: config.razorpayKeySecret,
    webhookSecret: config.razorpayWebhookSecret,
  };
}

export function isRazorpayConfigured(): boolean {
  if (testRazorpayAdapter) return true;
  const { keyId, keySecret } = getRazorpaySecrets();
  return Boolean(keyId && keySecret);
}

export async function getTenantEntitlements(tenantId: string): Promise<TenantEntitlements> {
  const db = await getDb();
  const { rows } = await db.query<{
    plan_key: 'free' | 'pro';
    status: string;
    current_period_end: Date | string | null;
    grace_until: Date | string | null;
    max_links: number | null;
    max_products: number | null;
    analytics_days: number;
    allow_hide_branding: boolean;
  }>(
    `select s.plan_key, s.status, s.current_period_end, s.grace_until,
            p.max_links, p.max_products, p.analytics_days, p.allow_hide_branding
       from subscriptions s
       join plans p on p.key = s.plan_key
      where s.tenant_id = $1`,
    [tenantId],
  );
  const row = rows[0];
  if (!row) {
    return {
      planKey: 'free',
      status: 'active',
      maxLinks: 10,
      maxProducts: 3,
      analyticsDays: 7,
      allowHideBranding: false,
      allowUpi: false,
      allowMediaKit: false,
    };
  }

  const now = Date.now();
  const periodValid = !row.current_period_end || new Date(row.current_period_end).getTime() >= now;
  const graceValid = Boolean(row.grace_until && new Date(row.grace_until).getTime() >= now);
  const proActive =
    row.plan_key === 'pro' &&
    ((row.status === 'active' && periodValid) || (row.status === 'past_due' && graceValid) || (row.status === 'canceled' && periodValid));

  if (!proActive) {
    return {
      planKey: 'free',
      status: row.status,
      maxLinks: 10,
      maxProducts: 3,
      analyticsDays: 7,
      allowHideBranding: false,
      allowUpi: false,
      allowMediaKit: false,
    };
  }

  return {
    planKey: 'pro',
    status: row.status,
    maxLinks: row.max_links,
    maxProducts: row.max_products,
    analyticsDays: row.analytics_days,
    allowHideBranding: row.allow_hide_branding,
    allowUpi: true,
    allowMediaKit: true,
  };
}

export async function getBillingStatus(tenantId: string) {
  const db = await getDb();
  const [entitlements, subRes, invRes] = await Promise.all([
    getTenantEntitlements(tenantId),
    db.query('select * from subscriptions where tenant_id = $1', [tenantId]),
    db.query('select id, provider_payment_id, amount_minor, currency, status, issued_at from billing_invoices where tenant_id = $1 order by issued_at desc limit 20', [tenantId]),
  ]);

  return {
    razorpayConfigured: isRazorpayConfigured(),
    internationalEnabled: config.razorpayIntlEnabled,
    plans: {
      free: { key: 'free', name: 'Free', inrMonthlyPaise: 0, usdMonthlyCents: 0 },
      pro: { key: 'pro', name: 'Pro', inrMonthlyPaise: 19900, usdMonthlyCents: 900 },
    },
    entitlements,
    subscription: subRes.rows[0] ?? null,
    invoices: invRes.rows,
  };
}

export async function createCheckoutOrder(
  tenantId: string,
  currency: 'INR' | 'USD',
  interval: 'monthly' | 'annual' = 'monthly',
) {
  if (!isRazorpayConfigured()) {
    throw new ApiError(
      503,
      'billing_not_configured',
      'Razorpay test/live credentials are not configured on the server.',
    );
  }
  if (currency === 'USD' && !config.razorpayIntlEnabled) {
    throw new ApiError(
      400,
      'international_not_enabled',
      'International USD billing requires Razorpay international account approval (set RAZORPAY_INTL_ENABLED=true once approved).',
    );
  }

  const amount =
    currency === 'USD'
      ? interval === 'annual'
        ? 7200
        : 900
      : interval === 'annual'
        ? 149900
        : 19900;
  const receipt = `pro_${tenantId.slice(0, 8)}_${Date.now()}`;

  let order: { id: string; amount: number; currency: string };
  if (testRazorpayAdapter) {
    order = await testRazorpayAdapter.createOrder({
      amount,
      currency,
      receipt,
      notes: { tenantId, planKey: 'pro' },
    });
  } else {
    const auth = Buffer.from(`${config.razorpayKeyId}:${config.razorpayKeySecret}`).toString('base64');
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount, currency, receipt, notes: { tenantId, planKey: 'pro' } }),
    });
    if (!res.ok) {
      throw new ApiError(502, 'razorpay_error', `Razorpay order creation failed (${res.status}).`);
    }
    order = (await res.json()) as { id: string; amount: number; currency: string };
  }

  const db = await getDb();
  await db.query(
    `insert into subscriptions (tenant_id, plan_key, status, provider_order_id, currency, amount_minor)
     values ($1, 'free', 'active', $2, $3, $4)
     on conflict (tenant_id) do update set
       provider_order_id = excluded.provider_order_id,
       currency = excluded.currency,
       amount_minor = excluded.amount_minor`,
    [tenantId, order.id, currency, amount],
  );

  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: config.razorpayKeyId || 'rzp_test_placeholder',
  };
}

export function verifyRazorpaySignature(payload: string, signature: string, secret: string): boolean {
  if (!secret || !signature) return false;
  const expected = createHmac('sha256', secret).update(payload).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signature, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function activateProFromVerifiedPayment(
  tenantId: string,
  opts: { orderId: string; paymentId: string; signature: string; currency: 'INR' | 'USD'; interval?: 'monthly' | 'annual' },
) {
  const secret = config.razorpayKeySecret || (testRazorpayAdapter ? 'test_secret' : '');
  if (!verifyRazorpaySignature(`${opts.orderId}|${opts.paymentId}`, opts.signature, secret)) {
    throw badRequest('Invalid Razorpay payment signature.');
  }

  const interval = opts.interval ?? 'monthly';
  const db = await getDb();
  const amountMinor =
    opts.currency === 'USD'
      ? interval === 'annual'
        ? 7200
        : 900
      : interval === 'annual'
        ? 149900
        : 19900;
  const periodDays = interval === 'annual' ? 365 : 30;
  const periodStart = new Date();
  const periodEnd = new Date(Date.now() + periodDays * 24 * 60 * 60 * 1000);

  const { rows: subRows } = await db.query<{ id: string }>(
    `insert into subscriptions (tenant_id, plan_key, status, provider_order_id, currency, amount_minor, current_period_start, current_period_end, cancel_at_period_end, canceled_at, grace_until, reminder_7d_sent_at, reminder_3d_sent_at, reminder_1d_sent_at)
     values ($1, 'pro', 'active', $2, $3, $4, $5, $6, false, null, null, null, null, null)
     on conflict (tenant_id) do update set
       plan_key = 'pro',
       status = 'active',
       provider_order_id = excluded.provider_order_id,
       currency = excluded.currency,
       amount_minor = excluded.amount_minor,
       current_period_start = excluded.current_period_start,
       current_period_end = excluded.current_period_end,
       cancel_at_period_end = false,
       canceled_at = null,
       grace_until = null,
       reminder_7d_sent_at = null,
       reminder_3d_sent_at = null,
       reminder_1d_sent_at = null
     returning id`,
    [tenantId, opts.orderId, opts.currency, amountMinor, periodStart, periodEnd],
  );

  await db.query(
    `insert into billing_invoices (tenant_id, subscription_id, provider_payment_id, amount_minor, currency, status)
     values ($1, $2, $3, $4, $5, 'paid')`,
    [tenantId, subRows[0]!.id, opts.paymentId, amountMinor, opts.currency],
  );

  return getBillingStatus(tenantId);
}

export async function processRazorpayWebhook(rawBody: string, signature: string, eventIdHeader?: string) {
  const secret = config.razorpayWebhookSecret || (testRazorpayAdapter ? 'test_webhook_secret' : '');
  if (!verifyRazorpaySignature(rawBody, signature, secret)) {
    throw badRequest('Invalid webhook signature.');
  }

  const payload = JSON.parse(rawBody) as {
    event?: string;
    payload?: {
      payment?: { entity?: { id?: string; order_id?: string; notes?: { tenantId?: string }; amount?: number; currency?: string } };
      subscription?: { entity?: { id?: string; notes?: { tenantId?: string } } };
    };
  };

  const eventType = payload.event ?? 'unknown';
  const paymentEntity = payload.payload?.payment?.entity;
  const subEntity = payload.payload?.subscription?.entity;
  const eventId = eventIdHeader || `${eventType}:${paymentEntity?.id || subEntity?.id || Date.now()}`;
  const tenantId = paymentEntity?.notes?.tenantId || subEntity?.notes?.tenantId || null;

  const db = await getDb();
  const inserted = await db.query<{ id: number }>(
    `insert into billing_events (provider, event_id, event_type, tenant_id, payload)
     values ('razorpay', $1, $2, $3, $4::jsonb)
     on conflict (provider, event_id) do nothing
     returning id`,
    [eventId, eventType, tenantId, rawBody],
  );

  // Idempotent duplicate check
  if (inserted.rows.length === 0) {
    return { ok: true, duplicate: true };
  }

  if (tenantId) {
    if (eventType === 'payment.captured' || eventType === 'subscription.activated' || eventType === 'subscription.charged') {
      const periodStart = new Date();
      const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await db.query(
        `insert into subscriptions (tenant_id, plan_key, status, current_period_start, current_period_end, grace_until)
         values ($1, 'pro', 'active', $2, $3, null)
         on conflict (tenant_id) do update set
           plan_key = 'pro', status = 'active', current_period_start = $2, current_period_end = $3, grace_until = null`,
        [tenantId, periodStart, periodEnd],
      );
    } else if (eventType === 'payment.failed') {
      const graceUntil = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
      await db.query(
        `update subscriptions set status = 'past_due', grace_until = $2 where tenant_id = $1`,
        [tenantId, graceUntil],
      );
    } else if (eventType === 'subscription.cancelled' || eventType === 'subscription.halted') {
      await db.query(
        `update subscriptions set status = 'canceled', cancel_at_period_end = true, canceled_at = now() where tenant_id = $1`,
        [tenantId],
      );
    }
  }

  return { ok: true, duplicate: false };
}

export async function cancelTenantSubscription(tenantId: string) {
  const db = await getDb();
  await db.query(
    `update subscriptions
        set cancel_at_period_end = true,
            canceled_at = coalesce(canceled_at, now()),
            status = 'canceled'
      where tenant_id = $1`,
    [tenantId],
  );
  return getBillingStatus(tenantId);
}

export async function getBillingInvoiceHtml(tenantId: string, invoiceId: string): Promise<string> {
  const db = await getDb();
  const { rows } = await db.query<{
    id: string;
    provider_payment_id: string;
    amount_minor: number;
    currency: string;
    status: string;
    issued_at: Date | string;
    email: string | null;
    display_name: string | null;
    username: string | null;
    country: string | null;
    provider_order_id: string | null;
    current_period_start: Date | string | null;
    current_period_end: Date | string | null;
  }>(
    `select bi.id, bi.provider_payment_id, bi.amount_minor, bi.currency, bi.status, bi.issued_at,
            u.email, p.display_name, p.username, p.country,
            s.provider_order_id, s.current_period_start, s.current_period_end
       from billing_invoices bi
       left join tenants t on t.id = bi.tenant_id
       left join users u on u.id = t.owner_user_id
       left join profiles p on p.tenant_id = bi.tenant_id
       left join subscriptions s on s.id = bi.subscription_id
      where bi.id = $1 and bi.tenant_id = $2
      limit 1`,
    [invoiceId, tenantId],
  );
  const inv = rows[0];
  if (!inv) throw notFound('Invoice not found.');

  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const major = (inv.amount_minor / 100).toFixed(2);
  const sym = inv.currency === 'USD' ? '$' : '₹';
  const BUSINESS_CONFIG = getBusinessInfo();
  const issuedDate = new Date(inv.issued_at).toISOString().slice(0, 10);
  const invoiceNo = `BF-${issuedDate.slice(0, 4)}-${inv.id.slice(0, 8).toUpperCase()}`;
  const isGstRegistered = Boolean(BUSINESS_CONFIG.gstin);
  const docTitle = isGstRegistered ? 'TAX INVOICE' : 'BILL OF SUPPLY / PAYMENT RECEIPT';
  const taxNote = isGstRegistered
    ? BUSINESS_CONFIG.gstIncludedInPrice
      ? 'GST (18% inclusive)'
      : 'GST (extra as applicable)'
    : 'Not GST registered (below threshold — no GST charged)';
  const planPeriod =
    inv.current_period_start && inv.current_period_end
      ? `${new Date(inv.current_period_start).toISOString().slice(0, 10)} to ${new Date(inv.current_period_end).toISOString().slice(0, 10)}`
      : 'Prepaid subscription period';
  const isAnnual = inv.amount_minor >= 7200;
  const planDesc = `${BUSINESS_CONFIG.brandName} Pro Subscription (${isAnnual ? 'Annual' : 'Monthly'})`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${esc(invoiceNo)} — ${esc(BUSINESS_CONFIG.brandName)}</title>
  <style>
    body { font-family: Inter, system-ui, -apple-system, sans-serif; background: #fbf8f3; color: #17130f; padding: 32px; margin: 0; }
    .card { max-width: 740px; margin: 0 auto; background: #fffdfa; border: 1px solid #e6dccd; border-radius: 16px; padding: 32px; }
    .row { display: flex; justify-content: space-between; gap: 24px; flex-wrap: wrap; }
    .muted { color: #6b6156; font-size: 13px; line-height: 1.5; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 999px; background: #e6f4ec; color: #13442b; font-weight: 600; font-size: 11px; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; margin-top: 24px; }
    th, td { text-align: left; padding: 12px 8px; border-bottom: 1px solid #e6dccd; font-size: 14px; }
    th { font-size: 11px; text-transform: uppercase; color: #6b6156; letter-spacing: 0.05em; }
    .right { text-align: right; }
    @media print { body { background: #fff; padding: 0; } .card { border: none; padding: 0; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="row">
      <div>
        <img src="${getEmailLogoUrl()}" alt="Blackfram" width="150" style="display:block;height:auto;max-width:150px;margin-bottom:10px;border:0;" />
        <div class="mono" style="color:#c2410c;font-weight:600;margin-bottom:4px;">${esc(docTitle)}</div>
        <h1 style="margin:0;font-size:24px;">${esc(BUSINESS_CONFIG.brandName)}</h1>
        <p class="muted" style="margin:6px 0 0;">
          <strong>${esc(BUSINESS_CONFIG.legalName)}</strong> (Proprietor)<br/>
          ${esc(BUSINESS_CONFIG.registeredAddress)}<br/>
          ${esc(BUSINESS_CONFIG.supportEmail)}${BUSINESS_CONFIG.phone ? ` · ${esc(BUSINESS_CONFIG.phone)}` : ''}
        </p>
        ${BUSINESS_CONFIG.gstin ? `<p class="mono" style="margin:6px 0 0;">GSTIN: ${esc(BUSINESS_CONFIG.gstin)}</p>` : ''}
      </div>
      <div class="right">
        <p class="mono" style="margin:0;font-weight:600;">${esc(invoiceNo)}</p>
        <p class="muted" style="margin:4px 0;">Date of Issue: ${esc(issuedDate)}</p>
        <span class="badge">${esc(inv.status)}</span>
      </div>
    </div>

    <hr style="border:none;border-top:1px solid #e6dccd;margin:20px 0;" />

    <div class="row">
      <div>
        <div class="mono" style="color:#6b6156;text-transform:uppercase;">Billed To</div>
        <p style="margin:4px 0 0;font-size:14px;">
          <strong>${esc(inv.display_name || inv.email || 'Creator')}</strong>
          ${inv.username ? ` <span class="mono" style="color:#6b6156;">(@${esc(inv.username)})</span>` : ''}<br/>
          <span class="muted">${esc(inv.email || '')}${inv.country ? ` · ${esc(inv.country)}` : ''}</span>
        </p>
      </div>
      <div class="right">
        <div class="mono" style="color:#6b6156;text-transform:uppercase;">Payment Details</div>
        <p class="mono" style="margin:4px 0 0;">
          Gateway: Razorpay<br/>
          Payment ID: ${esc(inv.provider_payment_id)}
          ${inv.provider_order_id ? `<br/>Order ID: ${esc(inv.provider_order_id)}` : ''}
        </p>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Description &amp; Billing Period</th>
          <th>SAC</th>
          <th class="right">Qty</th>
          <th class="right">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <strong>${esc(planDesc)}</strong><br/>
            <span class="muted">Service Period: ${esc(planPeriod)}</span>
          </td>
          <td class="mono">998314</td>
          <td class="right mono">1</td>
          <td class="right mono">${sym}${major} ${esc(inv.currency)}</td>
        </tr>
        <tr>
          <td colspan="3" class="muted">${esc(taxNote)}</td>
          <td class="right mono muted">${sym}0.00</td>
        </tr>
        <tr>
          <td colspan="3"><strong>Total Paid</strong></td>
          <td class="right mono"><strong>${sym}${major} ${esc(inv.currency)}</strong></td>
        </tr>
      </tbody>
    </table>

    <p class="muted" style="margin-top:24px;border-top:1px solid #e6dccd;padding-top:16px;">
      This is a computer-generated ${isGstRegistered ? 'invoice' : 'bill of supply'} and does not require a physical signature.
      Subject to ${esc(BUSINESS_CONFIG.brandName)} Terms (${esc(BUSINESS_CONFIG.domain)}/terms) and Cancellation &amp; Refund Policy (${esc(BUSINESS_CONFIG.domain)}/refund-policy).
    </p>
    <p class="no-print" style="margin-top:16px;">
      <button onclick="window.print()" style="padding:10px 18px;border-radius:8px;border:none;background:#c2410c;color:#fff;font-weight:600;cursor:pointer;">Print / Save PDF</button>
    </p>
  </div>
</body>
</html>`;
}

export async function runSubscriptionExpirySweep(): Promise<{ remindersSent: number; downgraded: number }> {
  const BUSINESS_CONFIG = getBusinessInfo();
  const db = await getDb();

  const now = new Date();
  let remindersSent = 0;

  const { rows: expiring } = await db.query<{
    tenant_id: string;
    email: string;
    current_period_end: Date | string;
    reminder_7d_sent_at: Date | string | null;
    reminder_3d_sent_at: Date | string | null;
    reminder_1d_sent_at: Date | string | null;
  }>(
    `select s.tenant_id, u.email, s.current_period_end,
            s.reminder_7d_sent_at, s.reminder_3d_sent_at, s.reminder_1d_sent_at
       from subscriptions s
       join tenants t on t.id = s.tenant_id
       join users u on u.id = t.owner_user_id
      where s.plan_key = 'pro' and s.status = 'active' and s.current_period_end is not null`,
  );

  for (const row of expiring) {
    const daysLeft = Math.ceil((new Date(row.current_period_end).getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
    let col: 'reminder_7d_sent_at' | 'reminder_3d_sent_at' | 'reminder_1d_sent_at' | null = null;
    if (daysLeft <= 7 && daysLeft > 3 && !row.reminder_7d_sent_at) col = 'reminder_7d_sent_at';
    else if (daysLeft <= 3 && daysLeft > 1 && !row.reminder_3d_sent_at) col = 'reminder_3d_sent_at';
    else if (daysLeft <= 1 && daysLeft >= 0 && !row.reminder_1d_sent_at) col = 'reminder_1d_sent_at';

    if (col) {
      await db.query(`update subscriptions set ${col} = now() where tenant_id = $1`, [row.tenant_id]);
      await sendEmail({
        to: row.email,
        subject: `Your ${BUSINESS_CONFIG.brandName} Pro plan renews/expires in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`,
        text: `Your ${BUSINESS_CONFIG.brandName} Pro subscription period ends on ${new Date(row.current_period_end).toISOString().slice(0, 10)}. Visit your Subscription page to renew.`,
        html: wrapEmailHtml(
          `<p>Your <strong>${BUSINESS_CONFIG.brandName} Pro</strong> period ends on <strong>${new Date(row.current_period_end).toISOString().slice(0, 10)}</strong> (${daysLeft} day${daysLeft === 1 ? '' : 's'} left).</p>
           <p style="margin-top:16px;">Visit your Subscription page to renew and keep your Pro features active.</p>`,
        ),
      }).catch(() => undefined);
      remindersSent += 1;
    }
  }

  const { rows: downgradedRows } = await db.query<{ tenant_id: string }>(
    `update subscriptions
        set plan_key = 'free', status = 'expired'
      where plan_key = 'pro'
        and current_period_end is not null
        and current_period_end < now() - interval '3 days'
        and (grace_until is null or grace_until < now())
      returning tenant_id`,
  );

  return { remindersSent, downgraded: downgradedRows.length };
}

export async function joinBusinessWaitlist(
  email: string,
  tenantId?: string | null,
): Promise<{ ok: true; alreadyJoined: boolean }> {
  const db = await getDb();
  const { rows } = await db.query<{ id: string }>(
    `insert into business_waitlist (email, tenant_id)
     values ($1, $2)
     on conflict (email_lower) do nothing
     returning id`,
    [email.trim(), tenantId ?? null],
  );
  return { ok: true, alreadyJoined: rows.length === 0 };
}
