import { getDb } from '../db/index.js';
import { getTenantEntitlements } from './billing.js';
import type { z } from 'zod';
import type { mediaKitUpdateSchema } from '../validation/schemas.js';

export type MediaKitInput = z.infer<typeof mediaKitUpdateSchema>;

export async function getMediaKit(tenantId: string) {
  const db = await getDb();
  const { rows } = await db.query(
    'select id, is_published, headline, summary, audience_stats, services, past_brands, contact_email, updated_at from media_kits where tenant_id = $1',
    [tenantId],
  );
  if (!rows[0]) {
    return {
      isPublished: false,
      headline: '',
      summary: '',
      audienceStats: [],
      services: [],
      pastBrands: [],
      contactEmail: null,
      updatedAt: null,
    };
  }
  const r = rows[0] as Record<string, unknown>;
  return {
    isPublished: Boolean(r.is_published),
    headline: String(r.headline ?? ''),
    summary: String(r.summary ?? ''),
    audienceStats: (r.audience_stats as unknown[]) ?? [],
    services: (r.services as unknown[]) ?? [],
    pastBrands: (r.past_brands as unknown[]) ?? [],
    contactEmail: (r.contact_email as string | null) ?? null,
    updatedAt: r.updated_at,
  };
}

export async function upsertMediaKit(tenantId: string, input: MediaKitInput) {
  const db = await getDb();
  await db.query(
    `insert into media_kits (tenant_id, is_published, headline, summary, audience_stats, services, past_brands, contact_email)
     values ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7::jsonb, $8)
     on conflict (tenant_id) do update set
       is_published = excluded.is_published,
       headline = excluded.headline,
       summary = excluded.summary,
       audience_stats = excluded.audience_stats,
       services = excluded.services,
       past_brands = excluded.past_brands,
       contact_email = excluded.contact_email`,
    [
      tenantId,
      input.isPublished,
      input.headline,
      input.summary,
      JSON.stringify(input.audienceStats),
      JSON.stringify(input.services),
      JSON.stringify(input.pastBrands),
      input.contactEmail ?? null,
    ],
  );
  return getMediaKit(tenantId);
}

export async function getPublicMediaKit(username: string) {
  const db = await getDb();
  const { rows } = await db.query<Record<string, unknown>>(
    `select p.tenant_id, p.username, p.display_name, p.bio, p.avatar_url, p.niche, p.country,
            mk.is_published as mk_published, mk.headline, mk.summary, mk.audience_stats,
            mk.services, mk.past_brands, mk.contact_email
       from public_pages p
       join media_kits mk on mk.tenant_id = p.tenant_id
      where lower(p.username) = lower($1) and mk.is_published = true`,
    [username],
  );
  const r = rows[0];
  if (!r) return null;

  const ent = await getTenantEntitlements(String(r.tenant_id));
  if (!ent.allowMediaKit) return null;

  const [linksRes, contentRes] = await Promise.all([
    db.query('select id, title, url, icon from public_links where tenant_id = $1 order by position asc', [r.tenant_id]),
    db.query('select id, content_type, title, url, thumbnail_url from public_content where tenant_id = $1 order by position asc limit 6', [r.tenant_id]),
  ]);

  return {
    username: r.username,
    displayName: r.display_name,
    bio: r.bio,
    avatarUrl: r.avatar_url,
    niche: r.niche,
    country: r.country,
    headline: r.headline,
    summary: r.summary,
    audienceStats: r.audience_stats ?? [],
    services: r.services ?? [],
    pastBrands: r.past_brands ?? [],
    contactEmail: r.contact_email,
    links: linksRes.rows,
    content: contentRes.rows,
  };
}
