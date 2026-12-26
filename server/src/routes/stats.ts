import { Router } from 'express';
import { wrap } from '../http/async.js';
import { requireAuth, requireVerified } from '../middleware/auth.js';
import { getDetailedAnalytics, getOwnerStats } from '../services/analytics.js';
import { getTenantEntitlements } from '../services/billing.js';

export const statsRouter = Router();

statsRouter.get(
  '/',
  requireAuth,
  requireVerified,
  wrap(async (req, res) => {
    res.json({ stats: await getOwnerStats(req.auth!.tenantId) });
  }),
);

statsRouter.get(
  '/detailed',
  requireAuth,
  requireVerified,
  wrap(async (req, res) => {
    const ent = await getTenantEntitlements(req.auth!.tenantId);
    const requested = Number(req.query.days ?? 30);
    const days = Math.min(ent.analyticsDays, Number.isFinite(requested) && requested > 0 ? requested : 7);
    res.json({ analytics: await getDetailedAnalytics(req.auth!.tenantId, days), maxDays: ent.analyticsDays });
  }),
);
