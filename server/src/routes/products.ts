import { Router } from 'express';
import { wrap } from '../http/async.js';
import { requireAuth, requireVerified } from '../middleware/auth.js';
import {
  createProduct,
  deleteProduct,
  listProducts,
  reorderProducts,
  updateProduct,
} from '../services/products.js';
import {
  productCreateSchema,
  productUpdateSchema,
  reorderSchema,
} from '../validation/schemas.js';
import { getTenantEntitlements } from '../services/billing.js';

export const productsRouter = Router();

productsRouter.use(requireAuth, requireVerified);

productsRouter.get(
  '/',
  wrap(async (req, res) => {
    const [products, ent] = await Promise.all([
      listProducts(req.auth!.tenantId),
      getTenantEntitlements(req.auth!.tenantId),
    ]);
    res.json({ products, maxProducts: ent.maxProducts });
  }),
);

productsRouter.post(
  '/',
  wrap(async (req, res) => {
    const input = productCreateSchema.parse(req.body);
    res.status(201).json({ product: await createProduct(req.auth!.tenantId, input) });
  }),
);

productsRouter.put(
  '/reorder',
  wrap(async (req, res) => {
    const { ids } = reorderSchema.parse(req.body);
    res.json({ products: await reorderProducts(req.auth!.tenantId, ids) });
  }),
);

productsRouter.put(
  '/:id',
  wrap(async (req, res) => {
    const input = productUpdateSchema.parse(req.body);
    res.json({ product: await updateProduct(req.auth!.tenantId, req.params.id!, input) });
  }),
);

productsRouter.delete(
  '/:id',
  wrap(async (req, res) => {
    await deleteProduct(req.auth!.tenantId, req.params.id!);
    res.status(204).end();
  }),
);
