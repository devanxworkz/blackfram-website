import { Router } from 'express';
import { wrap } from '../http/async.js';
import { requireAuth, requireVerified } from '../middleware/auth.js';
import {
  createContent,
  deleteContent,
  listContent,
  reorderContent,
  updateContent,
} from '../services/content.js';
import { contentCreateSchema, contentUpdateSchema, reorderSchema } from '../validation/schemas.js';

export const contentRouter = Router();

contentRouter.use(requireAuth, requireVerified);

contentRouter.get(
  '/',
  wrap(async (req, res) => {
    res.json({ items: await listContent(req.auth!.tenantId) });
  }),
);

contentRouter.post(
  '/',
  wrap(async (req, res) => {
    const input = contentCreateSchema.parse(req.body);
    res.status(201).json({ item: await createContent(req.auth!.tenantId, input) });
  }),
);

contentRouter.put(
  '/reorder',
  wrap(async (req, res) => {
    const { ids } = reorderSchema.parse(req.body);
    res.json({ items: await reorderContent(req.auth!.tenantId, ids) });
  }),
);

contentRouter.put(
  '/:id',
  wrap(async (req, res) => {
    const input = contentUpdateSchema.parse(req.body);
    res.json({ item: await updateContent(req.auth!.tenantId, req.params.id!, input) });
  }),
);

contentRouter.delete(
  '/:id',
  wrap(async (req, res) => {
    await deleteContent(req.auth!.tenantId, req.params.id!);
    res.status(204).end();
  }),
);
