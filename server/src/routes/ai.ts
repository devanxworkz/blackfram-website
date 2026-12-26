import { Router } from 'express';
import { config } from '../config.js';
import { wrap } from '../http/async.js';
import { requireAuth, requireVerified } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rate-limit.js';
import {
  applyAiDraftToTenant,
  generateCreatorPageDraft,
  getActiveAiProvider,
  getAiUsageToday,
} from '../services/ai.js';
import { getProfileByTenant } from '../services/profile.js';
import { toProfileDto } from '../services/mappers.js';
import {
  aiApplyDraftSchema,
  aiGenerateInputSchema,
  aiRegenerateSectionSchema,
} from '../validation/schemas.js';
import { z } from 'zod';

export const aiRouter = Router();

aiRouter.use(requireAuth, requireVerified);

aiRouter.get(
  '/status',
  wrap(async (req, res) => {
    const active = getActiveAiProvider();
    const usedToday = await getAiUsageToday(req.auth!.tenantId);
    res.json({
      configured: active !== null,
      provider: active?.provider ?? null,
      model: active?.model ?? null,
      usedToday,
      dailyLimit: config.aiDailyLimit,
      remainingToday: Math.max(0, config.aiDailyLimit - usedToday),
    });
  }),
);

aiRouter.post(
  '/generate-page',
  rateLimit({ windowMs: 15 * 60 * 1000, max: 15, keyPrefix: 'ai-gen' }),
  wrap(async (req, res) => {
    const input = aiGenerateInputSchema.parse(req.body);
    const result = await generateCreatorPageDraft(req.auth!.tenantId, input);
    res.json(result);
  }),
);

aiRouter.post(
  '/regenerate-section',
  rateLimit({ windowMs: 15 * 60 * 1000, max: 20, keyPrefix: 'ai-regen' }),
  wrap(async (req, res) => {
    const { section, ...input } = aiRegenerateSectionSchema.parse(req.body);
    const result = await generateCreatorPageDraft(req.auth!.tenantId, input, section);
    res.json({ ...result, section });
  }),
);

const applyBodySchema = z.object({
  generationId: z.string().uuid().optional(),
  draft: aiApplyDraftSchema,
});

aiRouter.post(
  '/apply-draft',
  wrap(async (req, res) => {
    const { generationId, draft } = applyBodySchema.parse(req.body);
    await applyAiDraftToTenant(req.auth!.tenantId, draft, generationId);
    const profile = await getProfileByTenant(req.auth!.tenantId);
    res.json({ profile: toProfileDto(profile) });
  }),
);
