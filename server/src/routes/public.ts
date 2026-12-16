import { z } from 'zod';
import { Router } from 'express';
import { joinBusinessWaitlist } from '../services/billing.js';
import { wrap } from '../http/async.js';
import { notFound } from '../http/errors.js';
import { rateLimit } from '../middleware/rate-limit.js';
import { getPublicPage } from '../services/profile.js';
import {
  recordLinkClickByUsername,
  recordProductClickByUsername,
  recordViewByUsername,
  recordWhatsappClickByUsername,
} from '../services/analytics.js';
import { subscribeAudience, submitCreatorEnquiry, unsubscribeByToken } from '../services/audience.js';
import { getPublicMediaKit } from '../services/mediakit.js';
import { getCreatorSeoMeta } from '../services/seo.js';
import { audienceSubscribeSchema, creatorEnquirySchema, viewSchema } from '../validation/schemas.js';

export const publicRouter = Router();

const publicWaitlistSchema = z.object({
  email: z.string().trim().email().max(254),
});

publicRouter.post(
  '/waitlist',
  rateLimit({ windowMs: 15 * 60 * 1000, max: 10, keyPrefix: 'pub-waitlist' }),
  wrap(async (req, res) => {
    const { email } = publicWaitlistSchema.parse(req.body);
    res.json(await joinBusinessWaitlist(email, null));
  }),
);

publicRouter.get(
  '/:username',
  wrap(async (req, res) => {
    const page = await getPublicPage(req.params.username!);
    if (!page) throw notFound('That creator page does not exist.');
    res.json({ page });
  }),
);

publicRouter.post(
  '/:username/view',
  rateLimit({ windowMs: 60 * 1000, max: 60, keyPrefix: 'pub-view' }),
  wrap(async (req, res) => {
    const { referrer } = viewSchema.parse(req.body ?? {});
    await recordViewByUsername(req.params.username!, `/u/${req.params.username}`, referrer, req);
    res.status(204).end();
  }),
);

publicRouter.post(
  '/:username/click/:linkId',
  rateLimit({ windowMs: 60 * 1000, max: 120, keyPrefix: 'pub-click' }),
  wrap(async (req, res) => {
    await recordLinkClickByUsername(req.params.username!, req.params.linkId!, req);
    res.status(204).end();
  }),
);

publicRouter.post(
  '/:username/product-click/:productId',
  rateLimit({ windowMs: 60 * 1000, max: 120, keyPrefix: 'pub-prod-click' }),
  wrap(async (req, res) => {
    await recordProductClickByUsername(req.params.username!, req.params.productId!, req);
    res.status(204).end();
  }),
);

publicRouter.post(
  '/:username/whatsapp-click',
  rateLimit({ windowMs: 60 * 1000, max: 60, keyPrefix: 'pub-wa-click' }),
  wrap(async (req, res) => {
    await recordWhatsappClickByUsername(req.params.username!, req);
    res.status(204).end();
  }),
);

publicRouter.get(
  '/:username/meta',
  wrap(async (req, res) => {
    const meta = await getCreatorSeoMeta(req.params.username!, false);
    if (!meta) throw notFound('That creator page does not exist.');
    res.json({ meta });
  }),
);

publicRouter.post(
  '/:username/enquiry',
  rateLimit({ windowMs: 15 * 60 * 1000, max: 5, keyPrefix: 'pub-enquiry' }),
  wrap(async (req, res) => {
    const input = creatorEnquirySchema.parse(req.body);
    if (input.website && input.website.trim() !== '') {
      res.status(200).json({ ok: true });
      return;
    }
    const created = await submitCreatorEnquiry(req.params.username!, input);
    if (!created) throw notFound('That creator page does not exist.');
    res.status(201).json({ ok: true, id: created.id });
  }),
);

publicRouter.post(
  '/:username/subscribe',
  rateLimit({ windowMs: 15 * 60 * 1000, max: 10, keyPrefix: 'pub-sub' }),
  wrap(async (req, res) => {
    const input = audienceSubscribeSchema.parse(req.body);
    if (input.website && input.website.trim() !== '') {
      res.status(200).json({ ok: true });
      return;
    }
    const result = await subscribeAudience(req.params.username!, input);
    if (!result) throw notFound('That creator page does not exist.');
    res.status(201).json({ ok: true });
  }),
);

publicRouter.get(
  '/unsubscribe/:token',
  wrap(async (req, res) => {
    const ok = await unsubscribeByToken(req.params.token!);
    if (!ok) throw notFound('Invalid unsubscribe link.');
    res.json({ ok: true });
  }),
);

publicRouter.get(
  '/:username/media-kit',
  wrap(async (req, res) => {
    const mediaKit = await getPublicMediaKit(req.params.username!);
    if (!mediaKit) throw notFound('Media kit not available.');
    res.json({ mediaKit });
  }),
);

publicRouter.post(
  '/:username/report',
  rateLimit({ windowMs: 15 * 60 * 1000, max: 5, keyPrefix: 'pub-report' }),
  wrap(async (req, res) => {
    const { z } = await import('zod');
    const schema = z.object({
      reason: z.string().trim().min(2).max(120),
      details: z.string().trim().max(1000).default(''),
      reporterEmail: z.string().trim().email().max(254).optional(),
    });
    const input = schema.parse(req.body);
    const { getDb } = await import('../db/index.js');
    const db = await getDb();
    const { rows } = await db.query<{ tenant_id: string; username: string }>(
      'select tenant_id, username from public_pages where lower(username) = lower($1)',
      [req.params.username!],
    );
    if (!rows[0]) throw notFound('That creator page does not exist.');
    await db.query(
      'insert into page_reports (tenant_id, username, reason, details, reporter_email) values ($1, $2, $3, $4, $5)',
      [rows[0].tenant_id, rows[0].username, input.reason, input.details, input.reporterEmail ?? null],
    );
    res.status(201).json({ ok: true });
  }),
);
