import { randomBytes } from 'node:crypto';
import { getDb } from '../db/index.js';
import { notFound } from '../http/errors.js';

export interface EnquiryInput {
  name: string;
  email: string;
  enquiryType: 'general' | 'collaboration' | 'booking';
  subject: string;
  message: string;
  company?: string;
  budget?: string;
}

function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  return `"${s.replace(/"/g, '""')}"`;
}

export async function submitCreatorEnquiry(username: string, input: EnquiryInput): Promise<{ id: string } | null> {
  const db = await getDb();
  const { rows: pageRows } = await db.query<{ tenant_id: string }>(
    'select tenant_id from public_pages where lower(username) = lower($1)',
    [username],
  );
  const page = pageRows[0];
  if (!page) return null;

  const { rows } = await db.query<{ id: string }>(
    `insert into creator_enquiries (tenant_id, name, email, enquiry_type, subject, message, company, budget)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     returning id`,
    [
      page.tenant_id,
      input.name,
      input.email,
      input.enquiryType,
      input.subject,
      input.message,
      input.company ?? null,
      input.budget ?? null,
    ],
  );
  return { id: rows[0]!.id };
}

export async function listEnquiries(tenantId: string) {
  const db = await getDb();
  const { rows } = await db.query(
    `select id, name, email, enquiry_type, subject, message, company, budget, status, created_at
       from creator_enquiries
      where tenant_id = $1
      order by created_at desc`,
    [tenantId],
  );
  return rows;
}

export async function updateEnquiryStatus(tenantId: string, id: string, status: string) {
  const db = await getDb();
  const { rows } = await db.query(
    `update creator_enquiries set status = $3 where id = $1 and tenant_id = $2
     returning id, name, email, enquiry_type, subject, message, company, budget, status, created_at`,
    [id, tenantId, status],
  );
  if (!rows[0]) throw notFound('Enquiry not found.');
  return rows[0];
}

export async function exportEnquiriesCsv(tenantId: string): Promise<string> {
  const rows = (await listEnquiries(tenantId)) as Record<string, unknown>[];
  const header = ['id', 'name', 'email', 'enquiry_type', 'subject', 'message', 'company', 'budget', 'status', 'created_at'].join(',');
  const lines = rows.map((r) =>
    [r.id, r.name, r.email, r.enquiry_type, r.subject, r.message, r.company, r.budget, r.status, r.created_at]
      .map(csvCell)
      .join(','),
  );
  return [header, ...lines].join('\n');
}

export async function subscribeAudience(username: string, input: { email: string; name?: string }) {
  const db = await getDb();
  const { rows: pageRows } = await db.query<{ tenant_id: string }>(
    'select tenant_id from public_pages where lower(username) = lower($1)',
    [username],
  );
  const page = pageRows[0];
  if (!page) return null;

  const token = randomBytes(24).toString('hex');
  await db.query(
    `insert into audience_subscribers (tenant_id, email, name, consent_given, status, unsubscribe_token)
     values ($1, $2, $3, true, 'subscribed', $4)
     on conflict (tenant_id, email_lower) do update set
       name = coalesce(excluded.name, audience_subscribers.name),
       consent_given = true,
       status = 'subscribed',
       unsubscribed_at = null`,
    [page.tenant_id, input.email, input.name ?? null, token],
  );
  return { ok: true };
}

export async function unsubscribeByToken(token: string): Promise<boolean> {
  const db = await getDb();
  const { rows } = await db.query<{ id: string }>(
    `update audience_subscribers
        set status = 'unsubscribed', unsubscribed_at = now()
      where unsubscribe_token = $1
      returning id`,
    [token],
  );
  return rows.length > 0;
}

export async function listSubscribers(tenantId: string) {
  const db = await getDb();
  const { rows } = await db.query(
    `select id, email, name, consent_given, status, created_at, unsubscribed_at
       from audience_subscribers
      where tenant_id = $1
      order by created_at desc`,
    [tenantId],
  );
  return rows;
}

export async function exportSubscribersCsv(tenantId: string): Promise<string> {
  const rows = (await listSubscribers(tenantId)) as Record<string, unknown>[];
  const header = ['id', 'email', 'name', 'consent_given', 'status', 'created_at', 'unsubscribed_at'].join(',');
  const lines = rows.map((r) =>
    [r.id, r.email, r.name, r.consent_given, r.status, r.created_at, r.unsubscribed_at]
      .map(csvCell)
      .join(','),
  );
  return [header, ...lines].join('\n');
}
