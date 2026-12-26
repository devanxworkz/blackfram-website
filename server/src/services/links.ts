import { getDb } from '../db/index.js';
import { ApiError, notFound } from '../http/errors.js';
import { getTenantEntitlements } from './billing.js';
import { toLinkDto } from './mappers.js';
import type { LinkRow } from './types.js';
import type { LinkInput } from '../validation/schemas.js';

export async function listLinks(tenantId: string) {
  const db = await getDb();
  const { rows } = await db.query<LinkRow>(
    `select * from links where tenant_id = $1 order by position asc, created_at asc`,
    [tenantId],
  );
  return rows.map(toLinkDto);
}

export async function createLink(
  tenantId: string,
  input: Pick<LinkInput, 'title' | 'url'> & Partial<LinkInput>,
) {
  const ent = await getTenantEntitlements(tenantId);
  const db = await getDb();
  if (ent.maxLinks !== null) {
    const { rows: countRows } = await db.query<{ count: string }>(
      'select count(*)::text as count from links where tenant_id = $1',
      [tenantId],
    );
    if (Number(countRows[0]?.count ?? 0) >= ent.maxLinks) {
      throw new ApiError(403, 'plan_limit_reached', `Free plan allows up to ${ent.maxLinks} links. Upgrade to Pro for unlimited links.`);
    }
  }
  const { rows } = await db.query<LinkRow>(
    `insert into links (tenant_id, title, url, icon, description, thumbnail_url, is_featured, starts_at, ends_at, is_active, position)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
             (select coalesce(max(position), -1) + 1 from links where tenant_id = $1))
     returning *`,
    [
      tenantId,
      input.title,
      input.url,
      input.icon ?? 'link',
      input.description ?? '',
      input.thumbnailUrl ?? null,
      Boolean(input.isFeatured),
      input.startsAt ?? null,
      input.endsAt ?? null,
      input.isActive ?? true,
    ],
  );
  return toLinkDto(rows[0]!);
}

export async function updateLink(
  tenantId: string,
  id: string,
  input: Partial<LinkInput>,
) {
  const db = await getDb();
  const current = await db.query<LinkRow>(
    'select * from links where id = $1 and tenant_id = $2',
    [id, tenantId],
  );
  if (!current.rows[0]) throw notFound('Link not found.');
  const c = current.rows[0];
  const { rows } = await db.query<LinkRow>(
    `update links set
       title = $3, url = $4, icon = $5, is_active = $6,
       description = $7, thumbnail_url = $8, is_featured = $9,
       starts_at = $10, ends_at = $11
     where id = $1 and tenant_id = $2 returning *`,
    [
      id,
      tenantId,
      input.title ?? c.title,
      input.url ?? c.url,
      input.icon ?? c.icon,
      input.isActive ?? c.is_active,
      input.description ?? c.description ?? '',
      input.thumbnailUrl === undefined ? (c.thumbnail_url ?? null) : input.thumbnailUrl,
      input.isFeatured ?? c.is_featured ?? false,
      input.startsAt === undefined ? (c.starts_at ?? null) : input.startsAt,
      input.endsAt === undefined ? (c.ends_at ?? null) : input.endsAt,
    ],
  );
  return toLinkDto(rows[0]!);
}

export async function deleteLink(tenantId: string, id: string): Promise<void> {
  const db = await getDb();
  const { rows } = await db.query<{ id: string }>(
    'delete from links where id = $1 and tenant_id = $2 returning id',
    [id, tenantId],
  );
  if (!rows[0]) throw notFound('Link not found.');
}

export async function reorderLinks(tenantId: string, ids: string[]) {
  const db = await getDb();
  const existing = await db.query<{ id: string }>('select id from links where tenant_id = $1', [
    tenantId,
  ]);
  const owned = new Set(existing.rows.map((r) => r.id));
  let pos = 0;
  for (const id of ids) {
    if (!owned.has(id)) continue;
    await db.query('update links set position = $3 where id = $1 and tenant_id = $2', [
      id,
      tenantId,
      pos++,
    ]);
  }
  return listLinks(tenantId);
}

export async function incrementLinkClick(tenantId: string, id: string): Promise<void> {
  const db = await getDb();
  await db.query(
    'update links set click_count = click_count + 1 where id = $1 and tenant_id = $2',
    [id, tenantId],
  );
}
