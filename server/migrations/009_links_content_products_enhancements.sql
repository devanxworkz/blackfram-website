-- 009_links_content_products_enhancements.sql
-- Enhanced links (description, thumbnail, featured, scheduling),
-- multi-currency products (type, CTA, clicks), and content showcase items.

alter table links
  add column if not exists description text not null default '',
  add column if not exists thumbnail_url text,
  add column if not exists is_featured boolean not null default false,
  add column if not exists starts_at timestamptz,
  add column if not exists ends_at timestamptz;

alter table products
  add column if not exists product_type text not null default 'digital',
  add column if not exists cta_label text not null default 'View',
  add column if not exists click_count integer not null default 0;

create table if not exists content_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  content_type text not null default 'youtube',
  title text not null,
  description text not null default '',
  url text not null,
  thumbnail_url text,
  position integer not null default 0,
  is_active boolean not null default true,
  click_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists content_items_tenant_position_idx
  on content_items (tenant_id, position);

drop trigger if exists content_items_updated_at on content_items;
create trigger content_items_updated_at before update on content_items
  for each row execute function set_updated_at();

alter table content_items enable row level security;
do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'content_items' and policyname = 'content_items_owner'
  ) then
    create policy content_items_owner on content_items
      for all using (tenant_id = current_app_tenant()) with check (tenant_id = current_app_tenant());
  end if;
end $$;

create or replace view public_links
  with (security_invoker = false) as
select
  l.tenant_id, l.id, l.title, l.url, l.icon, l.position,
  l.description, l.thumbnail_url, l.is_featured, l.starts_at, l.ends_at
from links l
join profiles p on p.tenant_id = l.tenant_id
where p.is_published = true
  and l.is_active = true
  and (l.starts_at is null or l.starts_at <= now())
  and (l.ends_at is null or l.ends_at >= now());

create or replace view public_products
  with (security_invoker = false) as
select
  pr.tenant_id, pr.id, pr.title, pr.description, pr.image_url,
  pr.price_paise, pr.currency, pr.destination_url, pr.position,
  pr.product_type, pr.cta_label
from products pr
join profiles p on p.tenant_id = pr.tenant_id
where p.is_published = true and pr.is_active = true;

create or replace view public_content
  with (security_invoker = false) as
select
  c.tenant_id, c.id, c.content_type, c.title, c.description,
  c.url, c.thumbnail_url, c.position
from content_items c
join profiles p on p.tenant_id = c.tenant_id
where p.is_published = true and c.is_active = true;
