-- 014_moderation_reports_and_media.sql
-- Public page abuse reports, media asset metadata, and contact_submissions RLS fix.

create table if not exists page_reports (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  username text not null,
  reason text not null,
  details text not null default '',
  reporter_email text,
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed')),
  created_at timestamptz not null default now()
);

create index if not exists page_reports_status_idx on page_reports (status, created_at desc);

create table if not exists media_assets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  filename text not null,
  mime_type text not null,
  size_bytes integer not null,
  storage_key text not null,
  public_url text not null,
  created_at timestamptz not null default now()
);

create index if not exists media_assets_tenant_idx on media_assets (tenant_id, created_at desc);

alter table media_assets enable row level security;
do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'media_assets' and policyname = 'media_assets_owner'
  ) then
    create policy media_assets_owner on media_assets
      for all using (tenant_id = current_app_tenant()) with check (tenant_id = current_app_tenant());
  end if;
end $$;

-- Fix contact_submissions RLS policy so only admin users can select.
drop policy if exists contact_submissions_admin_read on contact_submissions;
create policy contact_submissions_admin_read on contact_submissions
  for select using (
    exists (
      select 1 from users u
      where u.id = current_app_user() and u.role = 'admin' and u.status = 'active'
    )
  );
