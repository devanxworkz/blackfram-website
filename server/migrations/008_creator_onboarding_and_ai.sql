-- 008_creator_onboarding_and_ai.sql
-- Creator onboarding fields, section ordering, branding toggle, and AI generation log.

alter table profiles
  add column if not exists country text,
  add column if not exists preferred_language text not null default 'en',
  add column if not exists category_type text not null default 'creator',
  add column if not exists niche text,
  add column if not exists primary_goal text,
  add column if not exists headline text,
  add column if not exists intro text,
  add column if not exists sections_config jsonb,
  add column if not exists hide_branding boolean not null default false,
  add column if not exists onboarding_completed_at timestamptz;

create or replace view public_pages
  with (security_invoker = false) as
select
  p.username, p.display_name, p.bio, p.avatar_url,
  p.whatsapp_number, p.upi_id, p.upi_qr_url,
  p.meta_title, p.meta_description, p.theme, p.tenant_id,
  p.appearance,
  p.country, p.category_type, p.niche, p.headline, p.intro,
  p.sections_config, p.hide_branding
from profiles p
where p.is_published = true;

create table if not exists ai_generations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  provider text not null,
  model text not null,
  prompt_summary text not null,
  status text not null check (status in ('generated', 'applied', 'failed')),
  tokens_used integer not null default 0,
  result_json jsonb,
  created_at timestamptz not null default now()
);

create index if not exists ai_generations_tenant_created_idx
  on ai_generations (tenant_id, created_at desc);

alter table ai_generations enable row level security;
do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'ai_generations' and policyname = 'ai_generations_owner'
  ) then
    create policy ai_generations_owner on ai_generations
      for all using (tenant_id = current_app_tenant()) with check (tenant_id = current_app_tenant());
  end if;
end $$;
