import { Router } from 'express';
import { wrap } from '../http/async.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import {
  adminAnalytics,
  adminAuditActions,
  adminDeleteUser,
  adminListAudit,
  adminListUsers,
  adminOverview,
  adminSetUserStatus,
  adminStorefronts,
  adminUserDetail,
} from '../services/admin.js';
import {
  adminAuditQuerySchema,
  adminStatusSchema,
  adminStorefrontQuerySchema,
  adminUserQuerySchema,
} from '../validation/schemas.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireAdmin);

adminRouter.get(
  '/overview',
  wrap(async (_req, res) => {
    res.json(await adminOverview());
  }),
);

adminRouter.get(
  '/users',
  wrap(async (req, res) => {
    const { q, status, role, published, page } = adminUserQuerySchema.parse(req.query);
    res.json(
      await adminListUsers({
        q,
        status,
        role,
        published: published === undefined ? undefined : published === 'true',
        page,
      }),
    );
  }),
);

adminRouter.get(
  '/users/:id',
  wrap(async (req, res) => {
    res.json({ user: await adminUserDetail(req.params.id!) });
  }),
);

adminRouter.put(
  '/users/:id/status',
  wrap(async (req, res) => {
    const { status, reason } = adminStatusSchema.parse(req.body);
    const user = await adminSetUserStatus(
      { id: req.auth!.user.id, email: req.auth!.user.email },
      req.params.id!,
      status,
      reason,
    );
    res.json({ user });
  }),
);

adminRouter.delete(
  '/users/:id',
  wrap(async (req, res) => {
    const result = await adminDeleteUser(
      { id: req.auth!.user.id, email: req.auth!.user.email },
      req.params.id!,
    );
    res.json(result);
  }),
);

adminRouter.get(
  '/storefronts',
  wrap(async (req, res) => {
    const { q, published, page } = adminStorefrontQuerySchema.parse(req.query);
    res.json(
      await adminStorefronts({
        q,
        published: published === undefined ? undefined : published === 'true',
        page,
      }),
    );
  }),
);

adminRouter.get(
  '/analytics',
  wrap(async (_req, res) => {
    res.json(await adminAnalytics());
  }),
);

adminRouter.get(
  '/audit/actions',
  wrap(async (_req, res) => {
    res.json({ actions: await adminAuditActions() });
  }),
);

adminRouter.get(
  '/audit',
  wrap(async (req, res) => {
    const { q, action, page } = adminAuditQuerySchema.parse(req.query);
    res.json(await adminListAudit({ q, action, page }));
  }),
);

// Backwards-compatible alias: the former "usage" view is now Storefronts.
adminRouter.get(
  '/stats',
  wrap(async (req, res) => {
    const { q, published, page } = adminStorefrontQuerySchema.parse(req.query);
    const result = await adminStorefronts({
      q,
      published: published === undefined ? undefined : published === 'true',
      page,
    });
    res.json({ tenants: result.rows });
  }),
);

adminRouter.get(
  '/reports',
  wrap(async (_req, res) => {
    const { getDb } = await import('../db/index.js');
    const db = await getDb();
    const { rows } = await db.query(
      'select id, tenant_id, username, reason, details, reporter_email, status, created_at from page_reports order by created_at desc limit 100',
    );
    res.json({ reports: rows });
  }),
);

adminRouter.put(
  '/reports/:id',
  wrap(async (req, res) => {
    const { z } = await import('zod');
    const { status } = z.object({ status: z.enum(['open', 'reviewed', 'dismissed']) }).parse(req.body);
    const { getDb } = await import('../db/index.js');
    const db = await getDb();
    const { rows } = await db.query(
      'update page_reports set status = $2 where id = $1 returning *',
      [req.params.id!, status],
    );
    res.json({ report: rows[0] ?? null });
  }),
);

adminRouter.get(
  '/contact-requests',
  wrap(async (_req, res) => {
    const { getDb } = await import('../db/index.js');
    const db = await getDb();
    const { rows } = await db.query(
      'select id, name, email, category, subject, message, creator_page_url, status, created_at from contact_submissions order by created_at desc limit 100',
    );
    res.json({ requests: rows });
  }),
);

adminRouter.get(
  '/subscriptions',
  wrap(async (_req, res) => {
    const { getDb } = await import('../db/index.js');
    const db = await getDb();
    const { rows } = await db.query(
      `select s.id, s.tenant_id, s.plan_key, s.status, s.currency, s.amount_minor, s.current_period_end, s.updated_at,
              p.username
         from subscriptions s
         left join profiles p on p.tenant_id = s.tenant_id
        order by s.updated_at desc
        limit 100`,
    );
    res.json({ subscriptions: rows });
  }),
);
