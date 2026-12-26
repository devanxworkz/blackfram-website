import { Router } from 'express';
import { wrap } from '../http/async.js';
import { requireAuth, requireVerified } from '../middleware/auth.js';
import {
  exportEnquiriesCsv,
  exportSubscribersCsv,
  listEnquiries,
  listSubscribers,
  updateEnquiryStatus,
} from '../services/audience.js';
import { enquiryStatusSchema } from '../validation/schemas.js';

export const audienceRouter = Router();

audienceRouter.use(requireAuth, requireVerified);

audienceRouter.get(
  '/enquiries',
  wrap(async (req, res) => {
    res.json({ enquiries: await listEnquiries(req.auth!.tenantId) });
  }),
);

audienceRouter.put(
  '/enquiries/:id/status',
  wrap(async (req, res) => {
    const { status } = enquiryStatusSchema.parse(req.body);
    res.json({ enquiry: await updateEnquiryStatus(req.auth!.tenantId, req.params.id!, status) });
  }),
);

audienceRouter.get(
  '/enquiries/export.csv',
  wrap(async (req, res) => {
    const csv = await exportEnquiriesCsv(req.auth!.tenantId);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="enquiries.csv"');
    res.send(csv);
  }),
);

audienceRouter.get(
  '/subscribers',
  wrap(async (req, res) => {
    res.json({ subscribers: await listSubscribers(req.auth!.tenantId) });
  }),
);

audienceRouter.get(
  '/subscribers/export.csv',
  wrap(async (req, res) => {
    const csv = await exportSubscribersCsv(req.auth!.tenantId);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="subscribers.csv"');
    res.send(csv);
  }),
);
