import { Router } from 'express';
import { z } from 'zod';
import { wrap } from '../http/async.js';
import { badRequest } from '../http/errors.js';
import { requireAuth, requireVerified } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rate-limit.js';
import { getMediaStorageStatus, saveUploadedImage } from '../services/media.js';

export const mediaRouter = Router();

mediaRouter.use(requireAuth, requireVerified);

mediaRouter.get(
  '/status',
  wrap(async (_req, res) => {
    res.json(getMediaStorageStatus());
  }),
);

const uploadSchema = z.object({
  filename: z.string().trim().min(1).max(120),
  mimeType: z.string().trim().min(1).max(60),
  base64Data: z.string().min(16).max(3_200_000),
});

mediaRouter.post(
  '/upload',
  rateLimit({ windowMs: 15 * 60 * 1000, max: 30, keyPrefix: 'media-upload' }),
  wrap(async (req, res) => {
    if (!req.body || typeof req.body !== 'object' || Object.keys(req.body).length === 0) {
      throw badRequest('Missing upload payload. Send JSON { filename, mimeType, base64Data } with Content-Type: application/json.');
    }
    const input = uploadSchema.parse(req.body);
    const asset = await saveUploadedImage(req.auth!.tenantId, input);
    res.status(201).json({ asset });
  }),
);
