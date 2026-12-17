import { Router } from 'express';
import { config } from '../config.js';
import { wrap } from '../http/async.js';
import { ApiError } from '../http/errors.js';
import { requireAuth, requireVerified } from '../middleware/auth.js';
import { getTenantEntitlements } from '../services/billing.js';
import { toProfileDto } from '../services/mappers.js';
import {
  completeOnboarding,
  getProfileByTenant,
  setPublished,
  updateAppearance,
  updateProfile,
  updateTheme,
  updateUsername,
} from '../services/profile.js';
import {
  appearanceSchema,
  onboardingSchema,
  profileUpdateSchema,
  publishSchema,
  themeSchema,
  usernameUpdateSchema,
} from '../validation/schemas.js';
import type { ProfileRow } from '../services/types.js';

export const profileRouter = Router();

function withUrl(p: ProfileRow) {
  return { ...toProfileDto(p), publicUrl: `${config.publicBaseUrl}/u/${p.username}` };
}

profileRouter.use(requireAuth, requireVerified);

profileRouter.get(
  '/',
  wrap(async (req, res) => {
    const profile = await getProfileByTenant(req.auth!.tenantId);
    res.json({ profile: withUrl(profile) });
  }),
);

profileRouter.put(
  '/',
  wrap(async (req, res) => {
    const input = profileUpdateSchema.parse(req.body);
    const ent = await getTenantEntitlements(req.auth!.tenantId);
    if (!ent.allowUpi) {
      const existing = await getProfileByTenant(req.auth!.tenantId);
      const changingUpiId = Boolean(input.upiId) && input.upiId !== existing.upi_id;
      const changingUpiQr = Boolean(input.upiQrUrl) && input.upiQrUrl !== existing.upi_qr_url;
      if (changingUpiId || changingUpiQr) {
        throw new ApiError(
          403,
          'plan_limit_reached',
          'UPI pay link & QR is a Pro feature. Upgrade to Pro to add UPI on your page.',
        );
      }
    }
    if (!ent.allowHideBranding && input.hideBranding === true) {
      throw new ApiError(
        403,
        'plan_limit_reached',
        'Hiding the "Made with Blackfram" badge is a Pro feature. Upgrade to Pro to remove it.',
      );
    }
    const profile = await updateProfile(req.auth!.tenantId, input);
    res.json({ profile: withUrl(profile) });
  }),
);

profileRouter.put(
  '/username',
  wrap(async (req, res) => {
    const { username } = usernameUpdateSchema.parse(req.body);
    const profile = await updateUsername(req.auth!.tenantId, username);
    res.json({ profile: withUrl(profile) });
  }),
);

profileRouter.put(
  '/theme',
  wrap(async (req, res) => {
    const input = themeSchema.parse(req.body);
    const profile = await updateTheme(req.auth!.tenantId, input);
    res.json({ profile: withUrl(profile) });
  }),
);

profileRouter.put(
  '/appearance',
  wrap(async (req, res) => {
    const input = appearanceSchema.parse(req.body);
    const profile = await updateAppearance(req.auth!.tenantId, input);
    res.json({ profile: withUrl(profile) });
  }),
);

profileRouter.post(
  '/publish',
  wrap(async (req, res) => {
    const { isPublished } = publishSchema.parse(req.body);
    const profile = await setPublished(req.auth!.tenantId, isPublished);
    res.json({ profile: withUrl(profile) });
  }),
);

profileRouter.put(
  '/onboarding',
  wrap(async (req, res) => {
    const input = onboardingSchema.parse(req.body);
    const profile = await completeOnboarding(req.auth!.tenantId, input);
    res.json({ profile: withUrl(profile) });
  }),
);
