-- 011_media_kit.sql
-- Creator media kit for brand collaborations.

create table if not exists media_kits (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null unique references tenants(id) on delete cascade,
  is_published boolean not null default false,
  headline text not null default '',
  summary text not null default '',
  audience_stats jsonb not null default '[]'::jsonb,
  services jsonb not null default '[]'::jsonb,
  past_brands jsonb not null default '[]'::jsonb,
  contact_email text,
  updated_at timestamptz not null default now()
);

drop trigger if exists media_kits_updated_at on media_kits;
create trigger media_kits_updated_at before update on media_kits
  for each row execute function set_updated_at();

alter table media_kits enable row level security;
do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'media_kits' and policyname = 'media_kits_owner'
  ) then
    create policy media_kits_owner on media_kits
      for all using (tenant_id = current_app_tenant()) with check (tenant_id = current_app_tenant());
  end if;
end $$;
