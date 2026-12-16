import { getDb } from '../db/index.js';
import { notFound } from '../http/errors.js';
import { toContentDto } from './mappers.js';
import type { ContentRow } from './types.js';
import type { z } from 'zod';
import type { contentCreateSchema } from '../validation/schemas.js';

export type ContentInput = z.infer<typeof contentCreateSchema>;

export async function listContent(tenantId: string) {
  const db = await getDb();
  const { rows } = await db.query<ContentRow>(
    'select * from content_items where tenant_id = $1 order by position asc, created_at asc',
    [tenantId],
  );
  return rows.map(toContentDto);
}

export async function createContent(tenantId: string, input: ContentInput) {
  const db = await getDb();
  const { rows } = await db.query<ContentRow>(
    `insert into content_items (tenant_id, content_type, title, description, url, thumbnail_url, is_active, position)
     values ($1, $2, $3, $4, $5, $6, $7,
             (select coalesce(max(position), -1) + 1 from content_items where tenant_id = $1))
     returning *`,
    [
      tenantId,
      input.contentType,
      input.title,
      input.description ?? '',
      input.url,
      input.thumbnailUrl ?? null,
      input.isActive,
    ],
  );
  return toContentDto(rows[0]!);
}

export async function updateContent(tenantId: string, id: string, input: Partial<ContentInput>) {
  const db = await getDb();
  const current = await db.query<ContentRow>(
    'select * from content_items where id = $1 and tenant_id = $2',
    [id, tenantId],
  );
  if (!current.rows[0]) throw notFound('Content item not found.');
  const c = current.rows[0];
  const { rows } = await db.query<ContentRow>(
    `update content_items set
       content_type = $3, title = $4, description = $5, url = $6, thumbnail_url = $7, is_active = $8
     where id = $1 and tenant_id = $2 returning *`,
    [
      id,
      tenantId,
      input.contentType ?? c.content_type,
      input.title ?? c.title,
      input.description ?? c.description,
      input.url ?? c.url,
      input.thumbnailUrl === undefined ? c.thumbnail_url : input.thumbnailUrl,
      input.isActive ?? c.is_active,
    ],
  );
  return toContentDto(rows[0]!);
}

export async function deleteContent(tenantId: string, id: string): Promise<void> {
  const db = await getDb();
  const { rows } = await db.query<{ id: string }>(
    'delete from content_items where id = $1 and tenant_id = $2 returning id',
    [id, tenantId],
  );
  if (!rows[0]) throw notFound('Content item not found.');
}

export async function reorderContent(tenantId: string, ids: string[]) {
  const db = await getDb();
  for (let i = 0; i < ids.length; i++) {
    await db.query(
      'update content_items set position = $3 where id = $1 and tenant_id = $2',
      [ids[i], tenantId, i],
    );
  }
  return listContent(tenantId);
}
