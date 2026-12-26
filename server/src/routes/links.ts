import { Router } from 'express';
import { wrap } from '../http/async.js';
import { requireAuth, requireVerified } from '../middleware/auth.js';
import {
  createLink,
  deleteLink,
  listLinks,
  reorderLinks,
  updateLink,
} from '../services/links.js';
import { linkCreateSchema, linkUpdateSchema, reorderSchema } from '../validation/schemas.js';
import { getTenantEntitlements } from '../services/billing.js';

export const linksRouter = Router();

linksRouter.use(requireAuth, requireVerified);

linksRouter.get(
  '/',
  wrap(async (req, res) => {
    const [links, ent] = await Promise.all([
      listLinks(req.auth!.tenantId),
      getTenantEntitlements(req.auth!.tenantId),
    ]);
    res.json({ links, maxLinks: ent.maxLinks });
  }),
);

linksRouter.post(
  '/',
  wrap(async (req, res) => {
    const input = linkCreateSchema.parse(req.body);
    res.status(201).json({ link: await createLink(req.auth!.tenantId, input) });
  }),
);

linksRouter.put(
  '/reorder',
  wrap(async (req, res) => {
    const { ids } = reorderSchema.parse(req.body);
    res.json({ links: await reorderLinks(req.auth!.tenantId, ids) });
  }),
);

linksRouter.put(
  '/:id',
  wrap(async (req, res) => {
    const input = linkUpdateSchema.parse(req.body);
    res.json({ link: await updateLink(req.auth!.tenantId, req.params.id!, input) });
  }),
);

linksRouter.delete(
  '/:id',
  wrap(async (req, res) => {
    await deleteLink(req.auth!.tenantId, req.params.id!);
    res.status(204).end();
  }),
);
