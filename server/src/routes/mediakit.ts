import { Router } from 'express';
import { wrap } from '../http/async.js';
import { ApiError } from '../http/errors.js';
import { requireAuth, requireVerified } from '../middleware/auth.js';
import { getTenantEntitlements } from '../services/billing.js';
import { getMediaKit, upsertMediaKit } from '../services/mediakit.js';
import { mediaKitUpdateSchema } from '../validation/schemas.js';

export const mediaKitRouter = Router();

mediaKitRouter.use(requireAuth, requireVerified);

mediaKitRouter.get(
  '/',
  wrap(async (req, res) => {
    res.json({ mediaKit: await getMediaKit(req.auth!.tenantId) });
  }),
);

mediaKitRouter.put(
  '/',
  wrap(async (req, res) => {
    const ent = await getTenantEntitlements(req.auth!.tenantId);
    if (!ent.allowMediaKit) {
      throw new ApiError(
        403,
        'plan_limit_reached',
        'Media Kit + PDF export is a Pro feature. Upgrade to Pro to publish your media kit.',
      );
    }
    const input = mediaKitUpdateSchema.parse(req.body);
    res.json({ mediaKit: await upsertMediaKit(req.auth!.tenantId, input) });
  }),
);
