import { getDb } from '../db/index.js';
import { conflict, notFound } from '../http/errors.js';
import { isUniqueViolation } from './account.js';
import { toContentDto, toLinkDto, toProductDto, toProfileDto } from './mappers.js';
import { getTenantEntitlements } from './billing.js';
import type { ContentRow, LinkRow, ProductRow, ProfileRow, ThemeKey, Layout } from './types.js';
import type { ProfileUpdateInput, ThemeInput, AppearanceInput } from '../validation/schemas.js';

export async function getProfileByTenant(tenantId: string): Promise<ProfileRow> {
  const db = await getDb();
  const { rows } = await db.query<ProfileRow>('select * from profiles where tenant_id = $1', [
    tenantId,
  ]);
  if (!rows[0]) throw notFound('Profile not found.');
  return rows[0];
}

export async function updateProfile(
  tenantId: string,
  input: ProfileUpdateInput,
): Promise<ProfileRow> {
  const db = await getDb();
  const { rows } = await db.query<ProfileRow>(
    `update profiles set
       display_name = $2,
       bio = $3,
       avatar_url = $4,
       whatsapp_number = $5,
       upi_id = $6,
       upi_qr_url = $7,
       meta_title = $8,
       meta_description = $9,
       headline = coalesce($10, headline),
       intro = coalesce($11, intro),
       sections_config = coalesce($12::jsonb, sections_config),
       hide_branding = coalesce($13, hide_branding)
     where tenant_id = $1
     returning *`,
    [
      tenantId,
      input.displayName,
      input.bio ?? '',
      input.avatarUrl,
      input.whatsappNumber,
      input.upiId,
      input.upiQrUrl,
      input.metaTitle,
      input.metaDescription,
      input.headline ?? null,
      input.intro ?? null,
      input.sectionsConfig ? JSON.stringify(input.sectionsConfig) : null,
      input.hideBranding ?? null,
    ],
  );
  return rows[0]!;
}

export async function updateUsername(tenantId: string, username: string): Promise<ProfileRow> {
  const db = await getDb();
  try {
    const { rows } = await db.query<ProfileRow>(
      'update profiles set username = $2 where tenant_id = $1 returning *',
      [tenantId, username],
    );
    return rows[0]!;
  } catch (err) {
    if (isUniqueViolation(err)) {
      throw conflict('That username is already taken.', { field: 'username' });
    }
    throw err;
  }
}

export async function updateTheme(tenantId: string, theme: ThemeInput): Promise<ProfileRow> {
  const db = await getDb();
  const { rows } = await db.query<ProfileRow>(
    'update profiles set theme = $2::jsonb where tenant_id = $1 returning *',
    [tenantId, JSON.stringify(theme)],
  );
  return rows[0]!;
}

export async function updateAppearance(
  tenantId: string,
  appearance: AppearanceInput,
): Promise<ProfileRow> {
  const db = await getDb();
  const { rows } = await db.query<ProfileRow>(
    'update profiles set appearance = $2::jsonb where tenant_id = $1 returning *',
    [tenantId, JSON.stringify(appearance)],
  );
  return rows[0]!;
}

export async function setPublished(tenantId: string, isPublished: boolean): Promise<ProfileRow> {
  const db = await getDb();
  const { rows } = await db.query<ProfileRow>(
    `update profiles
       set is_published = $2,
           published_at = case when $2 then coalesce(published_at, now()) else published_at end
     where tenant_id = $1
     returning *`,
    [tenantId, isPublished],
  );
  return rows[0]!;
}

export interface OnboardingInput {
  displayName?: string;
  username?: string;
  avatarUrl?: string | null;
  bio?: string;
  country?: string | null;
  preferredLanguage?: string;
  niche?: string | null;
  primaryGoal?: string | null;
  socialLinks?: { title: string; url: string; icon: string }[];
  skip?: boolean;
}

export async function completeOnboarding(tenantId: string, input: OnboardingInput): Promise<ProfileRow> {
  const db = await getDb();
  if (input.username) {
    try {
      await db.query('update profiles set username = $2 where tenant_id = $1', [tenantId, input.username]);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw conflict('That username is already taken.', { field: 'username' });
      }
      throw err;
    }
  }

  const { rows } = await db.query<ProfileRow>(
    `update profiles set
       display_name = coalesce($2, display_name),
       avatar_url = coalesce($3, avatar_url),
       bio = coalesce($4, bio),
       country = coalesce($5, country),
       preferred_language = coalesce($6, preferred_language),
       niche = coalesce($7, niche),
       primary_goal = coalesce($8, primary_goal),
       onboarding_completed_at = coalesce(onboarding_completed_at, now())
     where tenant_id = $1
     returning *`,
    [
      tenantId,
      input.displayName ?? null,
      input.avatarUrl ?? null,
      input.bio ?? null,
      input.country ?? null,
      input.preferredLanguage ?? null,
      input.niche ?? null,
      input.primaryGoal ?? null,
    ],
  );

  if (input.socialLinks && input.socialLinks.length > 0) {
    const existing = await db.query<{ max_pos: number | null }>(
      'select max(position) as max_pos from links where tenant_id = $1',
      [tenantId],
    );
    let pos = (existing.rows[0]?.max_pos ?? -1) + 1;
    for (const link of input.socialLinks) {
      await db.query(
        'insert into links (tenant_id, title, url, icon, position) values ($1, $2, $3, $4, $5)',
        [tenantId, link.title, link.url, link.icon || 'link', pos++],
      );
    }
  }

  return rows[0]!;
}

export interface PublicPage {
  username: string;
  displayName: string;
  bio: string;
  headline: string | null;
  intro: string | null;
  sectionsConfig: { key: string; label: string; visible: boolean }[] | null;
  hideBranding: boolean;
  allowMediaKit: boolean;
  avatarUrl: string | null;
  whatsappNumber: string | null;
  upiId: string | null;
  upiQrUrl: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  theme: { themeKey: ThemeKey; layout: Layout; accent: string };
  appearance: AppearanceInput | null;
  links: ReturnType<typeof toLinkDto>[];
  products: ReturnType<typeof toProductDto>[];
  content: ReturnType<typeof toContentDto>[];
}

export async function getPublicPage(username: string): Promise<PublicPage | null> {
  const db = await getDb();
  const { rows } = await db.query<{
    username: string;
    display_name: string;
    bio: string;
    headline: string | null;
    intro: string | null;
    sections_config: { key: string; label: string; visible: boolean }[] | null;
    hide_branding: boolean | null;
    avatar_url: string | null;
    whatsapp_number: string | null;
    upi_id: string | null;
    upi_qr_url: string | null;
    meta_title: string | null;
    meta_description: string | null;
    theme: { themeKey: ThemeKey; layout: Layout; accent: string };
    appearance: AppearanceInput | null;
    tenant_id: string;
  }>('select * from public_pages where lower(username) = lower($1)', [username]);

  const page = rows[0];
  if (!page) return null;

  const [links, products, content] = await Promise.all([
    db.query<Pick<LinkRow, 'id' | 'title' | 'url' | 'icon' | 'position' | 'description' | 'thumbnail_url' | 'is_featured'>>(
      `select id, title, url, icon, position, description, thumbnail_url, is_featured
       from public_links where tenant_id = $1 order by is_featured desc, position asc`,
      [page.tenant_id],
    ),
    db.query<
      Pick<
        ProductRow,
        'id' | 'title' | 'description' | 'image_url' | 'price_paise' | 'currency' | 'destination_url' | 'position' | 'product_type' | 'category' | 'cta_label'
      >
    >(
      `select id, title, description, image_url, price_paise, currency, destination_url, position, product_type, category, cta_label
       from public_products where tenant_id = $1 order by position asc`,
      [page.tenant_id],
    ),
    db.query<Pick<ContentRow, 'id' | 'content_type' | 'title' | 'description' | 'url' | 'thumbnail_url' | 'position'>>(
      `select id, content_type, title, description, url, thumbnail_url, position
       from public_content where tenant_id = $1 order by position asc`,
      [page.tenant_id],
    ),
  ]);

  const ent = await getTenantEntitlements(page.tenant_id);
  const visibleLinks = ent.maxLinks !== null ? links.rows.slice(0, ent.maxLinks) : links.rows;
  const visibleProducts = ent.maxProducts !== null ? products.rows.slice(0, ent.maxProducts) : products.rows;

  return {
    username: page.username,
    displayName: page.display_name,
    bio: page.bio,
    headline: page.headline ?? null,
    intro: page.intro ?? null,
    sectionsConfig: page.sections_config ?? null,
    hideBranding: Boolean(page.hide_branding) && ent.allowHideBranding,
    allowMediaKit: ent.allowMediaKit,
    avatarUrl: page.avatar_url,
    whatsappNumber: page.whatsapp_number,
    upiId: ent.allowUpi ? page.upi_id : null,
    upiQrUrl: ent.allowUpi ? page.upi_qr_url : null,
    metaTitle: page.meta_title,
    metaDescription: page.meta_description,
    theme: page.theme,
    appearance: page.appearance ?? null,
    links: visibleLinks.map((l) =>
      toLinkDto({ ...l, tenant_id: page.tenant_id, is_active: true, click_count: 0, created_at: '', updated_at: '' }),
    ),
    products: visibleProducts.map((p) =>
      toProductDto({ ...p, tenant_id: page.tenant_id, is_active: true, created_at: '', updated_at: '' }),
    ),
    content: content.rows.map((c) =>
      toContentDto({ ...c, tenant_id: page.tenant_id, is_active: true, click_count: 0, created_at: '', updated_at: '' }),
    ),
  };
}

export { toProfileDto };
