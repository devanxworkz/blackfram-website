import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { wrap } from '../http/async.js';
import { forbidden } from '../http/errors.js';
import { requireAdmin, requireAuth, requireVerified } from '../middleware/auth.js';
import {
  activateProFromVerifiedPayment,
  cancelTenantSubscription,
  createCheckoutOrder,
  getBillingInvoiceHtml,
  getBillingStatus,
  joinBusinessWaitlist,
  processRazorpayWebhook,
  runSubscriptionExpirySweep,
} from '../services/billing.js';

export const billingRouter = Router();

billingRouter.get(
  '/status',
  requireAuth,
  requireVerified,
  wrap(async (req, res) => {
    res.json(await getBillingStatus(req.auth!.tenantId));
  }),
);

const checkoutSchema = z
  .object({
    planId: z.literal('pro').default('pro'),
    currency: z.enum(['INR', 'USD']).default('INR'),
    interval: z.enum(['monthly', 'annual']).default('monthly'),
  })
  .strict();

billingRouter.post(
  '/checkout',
  requireAuth,
  requireVerified,
  wrap(async (req, res) => {
    const { currency, interval } = checkoutSchema.parse(req.body);
    res.json(await createCheckoutOrder(req.auth!.tenantId, currency, interval));
  }),
);

const verifySchema = z
  .object({
    planId: z.literal('pro').default('pro'),
    orderId: z.string().min(1),
    paymentId: z.string().min(1),
    signature: z.string().min(1),
    currency: z.enum(['INR', 'USD']).default('INR'),
    interval: z.enum(['monthly', 'annual']).default('monthly'),
  })
  .strict();

billingRouter.post(
  '/verify',
  requireAuth,
  requireVerified,
  wrap(async (req, res) => {
    const input = verifySchema.parse(req.body);
    res.json(await activateProFromVerifiedPayment(req.auth!.tenantId, input));
  }),
);

billingRouter.get(
  '/invoices/:id',
  requireAuth,
  requireVerified,
  wrap(async (req, res) => {
    const html = await getBillingInvoiceHtml(req.auth!.tenantId, String(req.params.id ?? ''));
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  }),
);

billingRouter.post(
  '/cancel',
  requireAuth,
  requireVerified,
  wrap(async (req, res) => {
    res.json(await cancelTenantSubscription(req.auth!.tenantId));
  }),
);

const waitlistSchema = z.object({
  email: z.string().trim().email().max(254).optional(),
});

billingRouter.post(
  '/waitlist',
  requireAuth,
  wrap(async (req, res) => {
    const body = waitlistSchema.parse(req.body ?? {});
    const email = body.email ?? req.auth!.user.email;
    res.json(await joinBusinessWaitlist(email, req.auth!.tenantId));
  }),
);

billingRouter.post(
  '/expiry-sweep',
  wrap(async (req, res) => {
    const cronHeader = req.get('x-cron-secret') ?? '';
    const cronOk = Boolean(config.cronSecret && cronHeader === config.cronSecret);
    const adminOk = req.auth?.user.role === 'admin';
    if (!cronOk && !adminOk) {
      throw forbidden('Cron secret or admin role required.');
    }
    res.json(await runSubscriptionExpirySweep());
  }),
);

billingRouter.post(
  '/webhook',
  wrap(async (req, res) => {
    const signature = String(req.get('x-razorpay-signature') ?? '');
    const eventId = req.get('x-razorpay-event-id');
    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {});
    const result = await processRazorpayWebhook(rawBody, signature, eventId);
    res.json(result);
  }),
);
