import { createHash } from 'node:crypto';
import type { Request } from 'express';
import { getDb } from '../db/index.js';

export type AnalyticsEventType =
  | 'page_view'
  | 'link_click'
  | 'product_click'
  | 'whatsapp_click'
  | 'content_click'
  | 'enquiry_submit';

export interface RequestMeta {
  visitorHash: string;
  deviceType: string;
  browser: string;
  country: string;
}

export function extractRequestMeta(req?: Request): RequestMeta {
  if (!req) {
    return { visitorHash: 'unknown', deviceType: 'unknown', browser: 'unknown', country: 'Unknown' };
  }
  const ip = req.ip || req.socket?.remoteAddress || '0.0.0.0';
  const ua = req.get('user-agent') || '';
  const day = new Date().toISOString().slice(0, 10);
  const visitorHash = createHash('sha256').update(`${ip}|${ua}|${day}`).digest('hex').slice(0, 24);

  const lowerUa = ua.toLowerCase();
  const deviceType = /ipad|tablet/.test(lowerUa)
    ? 'tablet'
    : /mobile|iphone|android/.test(lowerUa)
      ? 'mobile'
      : ua
        ? 'desktop'
        : 'unknown';

  const browser = /edg\//.test(lowerUa)
    ? 'Edge'
    : /chrome\//.test(lowerUa) && !/edg\//.test(lowerUa)
      ? 'Chrome'
      : /safari\//.test(lowerUa) && !/chrome\//.test(lowerUa)
        ? 'Safari'
        : /firefox\//.test(lowerUa)
          ? 'Firefox'
          : ua
            ? 'Other'
            : 'Unknown';

  const rawCountry =
    req.get('cf-ipcountry') ||
    req.get('x-vercel-ip-country') ||
    req.get('x-country') ||
    '';
  const country = rawCountry && /^[A-Za-z]{2}$/.test(rawCountry.trim())
    ? rawCountry.trim().toUpperCase()
    : 'Unknown';

  return { visitorHash, deviceType, browser, country };
}

export async function recordAnalyticsEvent(
  tenantId: string,
  eventType: AnalyticsEventType,
  opts: { targetId?: string | null; referrer?: string | null; req?: Request } = {},
): Promise<void> {
  const db = await getDb();
  const meta = extractRequestMeta(opts.req);
  await db.query(
    `insert into analytics_events (tenant_id, event_type, target_id, visitor_hash, referrer, country, device_type, browser)
     values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      tenantId,
      eventType,
      opts.targetId ?? null,
      meta.visitorHash,
      opts.referrer ?? null,
      meta.country,
      meta.deviceType,
      meta.browser,
    ],
  );
}

export async function recordView(tenantId: string, path: string, referrer?: string, req?: Request): Promise<void> {
  const db = await getDb();
  await db.query(
    'insert into page_views (tenant_id, path, referrer) values ($1, $2, $3)',
    [tenantId, path, referrer ?? null],
  );
  await recordAnalyticsEvent(tenantId, 'page_view', { referrer: referrer ?? null, req });
}

export async function recordViewByUsername(
  username: string,
  path: string,
  referrer?: string,
  req?: Request,
): Promise<boolean> {
  const db = await getDb();
  const { rows } = await db.query<{ tenant_id: string }>(
    'select tenant_id from public_pages where lower(username) = lower($1)',
    [username],
  );
  const page = rows[0];
  if (!page) return false;
  await recordView(page.tenant_id, path, referrer, req);
  return true;
}

export async function recordLinkClickByUsername(
  username: string,
  linkId: string,
  req?: Request,
): Promise<boolean> {
  const db = await getDb();
  const { rows } = await db.query<{ tenant_id: string }>(
    `select pl.tenant_id
       from public_links pl
       join public_pages pp on pp.tenant_id = pl.tenant_id
      where lower(pp.username) = lower($1) and pl.id = $2`,
    [username, linkId],
  );
  const link = rows[0];
  if (!link) return false;
  await db.query(
    'update links set click_count = click_count + 1 where id = $1 and tenant_id = $2',
    [linkId, link.tenant_id],
  );
  await recordAnalyticsEvent(link.tenant_id, 'link_click', { targetId: linkId, req });
  return true;
}

export async function recordProductClickByUsername(
  username: string,
  productId: string,
  req?: Request,
): Promise<boolean> {
  const db = await getDb();
  const { rows } = await db.query<{ tenant_id: string }>(
    `select pr.tenant_id
       from public_products pr
       join public_pages pp on pp.tenant_id = pr.tenant_id
      where lower(pp.username) = lower($1) and pr.id = $2`,
    [username, productId],
  );
  const prod = rows[0];
  if (!prod) return false;
  await db.query(
    'update products set click_count = click_count + 1 where id = $1 and tenant_id = $2',
    [productId, prod.tenant_id],
  );
  await recordAnalyticsEvent(prod.tenant_id, 'product_click', { targetId: productId, req });
  return true;
}

export async function recordWhatsappClickByUsername(username: string, req?: Request): Promise<boolean> {
  const db = await getDb();
  const { rows } = await db.query<{ tenant_id: string }>(
    'select tenant_id from public_pages where lower(username) = lower($1)',
    [username],
  );
  const page = rows[0];
  if (!page) return false;
  await recordAnalyticsEvent(page.tenant_id, 'whatsapp_click', { req });
  return true;
}

export async function getOwnerStats(tenantId: string) {
  const db = await getDb();
  const totals = await db.query<{
    views: number;
    views_7d: number;
    clicks: number;
    links: number;
    products: number;
  }>(
    `select
       (select count(*)::int from page_views where tenant_id = $1) as views,
       (select count(*)::int from page_views
          where tenant_id = $1 and created_at >= now() - interval '7 days') as views_7d,
       (select coalesce(sum(click_count), 0)::int from links where tenant_id = $1) as clicks,
       (select count(*)::int from links where tenant_id = $1) as links,
       (select count(*)::int from products where tenant_id = $1) as products`,
    [tenantId],
  );
  const series = await db.query<{ day: string; count: number }>(
    `select to_char(created_at::date, 'YYYY-MM-DD') as day, count(*)::int as count
     from page_views
     where tenant_id = $1 and created_at >= now() - interval '13 days'
     group by 1 order by 1`,
    [tenantId],
  );
  return { ...totals.rows[0]!, series: series.rows };
}

export async function getDetailedAnalytics(tenantId: string, days = 30) {
  const db = await getDb();
  const safeDays = Math.min(90, Math.max(1, Math.floor(days)));

  const [summaryRes, topLinksRes, deviceRes, browserRes, countryRes, referrerRes, dailyRes] = await Promise.all([
    db.query<{
      views: number;
      unique_visitors: number;
      link_clicks: number;
      product_clicks: number;
      whatsapp_clicks: number;
      enquiries: number;
    }>(
      `select
         (select count(*)::int from analytics_events where tenant_id = $1 and event_type = 'page_view' and created_at >= now() - ($2 || ' days')::interval) as views,
         (select count(distinct visitor_hash)::int from analytics_events where tenant_id = $1 and event_type = 'page_view' and created_at >= now() - ($2 || ' days')::interval) as unique_visitors,
         (select count(*)::int from analytics_events where tenant_id = $1 and event_type = 'link_click' and created_at >= now() - ($2 || ' days')::interval) as link_clicks,
         (select count(*)::int from analytics_events where tenant_id = $1 and event_type = 'product_click' and created_at >= now() - ($2 || ' days')::interval) as product_clicks,
         (select count(*)::int from analytics_events where tenant_id = $1 and event_type = 'whatsapp_click' and created_at >= now() - ($2 || ' days')::interval) as whatsapp_clicks,
         (select count(*)::int from creator_enquiries where tenant_id = $1 and created_at >= now() - ($2 || ' days')::interval) as enquiries`,
      [tenantId, safeDays],
    ),
    db.query<{ id: string; title: string; url: string; click_count: number }>(
      `select id, title, url, click_count::int
         from links
        where tenant_id = $1
        order by click_count desc, position asc
        limit 10`,
      [tenantId],
    ),
    db.query<{ name: string; count: number }>(
      `select coalesce(device_type, 'unknown') as name, count(*)::int as count
         from analytics_events
        where tenant_id = $1 and event_type = 'page_view' and created_at >= now() - ($2 || ' days')::interval
        group by 1 order by 2 desc`,
      [tenantId, safeDays],
    ),
    db.query<{ name: string; count: number }>(
      `select coalesce(browser, 'Unknown') as name, count(*)::int as count
         from analytics_events
        where tenant_id = $1 and event_type = 'page_view' and created_at >= now() - ($2 || ' days')::interval
        group by 1 order by 2 desc`,
      [tenantId, safeDays],
    ),
    db.query<{ name: string; count: number }>(
      `select coalesce(country, 'Unknown') as name, count(*)::int as count
         from analytics_events
        where tenant_id = $1 and event_type = 'page_view' and created_at >= now() - ($2 || ' days')::interval
        group by 1 order by 2 desc limit 10`,
      [tenantId, safeDays],
    ),
    db.query<{ name: string; count: number }>(
      `select coalesce(nullif(referrer, ''), 'Direct') as name, count(*)::int as count
         from analytics_events
        where tenant_id = $1 and event_type = 'page_view' and created_at >= now() - ($2 || ' days')::interval
        group by 1 order by 2 desc limit 10`,
      [tenantId, safeDays],
    ),
    db.query<{ day: string; views: number; clicks: number }>(
      `select to_char(created_at::date, 'YYYY-MM-DD') as day,
              count(*) filter (where event_type = 'page_view')::int as views,
              count(*) filter (where event_type in ('link_click', 'product_click', 'whatsapp_click'))::int as clicks
         from analytics_events
        where tenant_id = $1 and created_at >= now() - ($2 || ' days')::interval
        group by 1 order by 1 asc`,
      [tenantId, safeDays],
    ),
  ]);

  const s = summaryRes.rows[0]!;
  const ctr = s.views > 0 ? Number((((s.link_clicks + s.product_clicks + s.whatsapp_clicks) / s.views) * 100).toFixed(1)) : 0;

  return {
    days: safeDays,
    summary: {
      views: s.views,
      uniqueVisitors: s.unique_visitors,
      linkClicks: s.link_clicks,
      productClicks: s.product_clicks,
      whatsappClicks: s.whatsapp_clicks,
      enquiries: s.enquiries,
      ctr,
    },
    topLinks: topLinksRes.rows,
    devices: deviceRes.rows,
    browsers: browserRes.rows,
    countries: countryRes.rows,
    referrers: referrerRes.rows,
    daily: dailyRes.rows,
  };
}
