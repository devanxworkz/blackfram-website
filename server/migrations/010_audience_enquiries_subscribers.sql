-- 010_audience_enquiries_subscribers.sql
-- Creator-level public enquiries/collaborations and newsletter subscribers.

create table if not exists creator_enquiries (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  email text not null,
  enquiry_type text not null default 'general'
    check (enquiry_type in ('general', 'collaboration', 'booking')),
  subject text not null,
  message text not null,
  company text,
  budget text,
  status text not null default 'new'
    check (status in ('new', 'read', 'replied', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists creator_enquiries_tenant_created_idx
  on creator_enquiries (tenant_id, created_at desc);

drop trigger if exists creator_enquiries_updated_at on creator_enquiries;
create trigger creator_enquiries_updated_at before update on creator_enquiries
  for each row execute function set_updated_at();

alter table creator_enquiries enable row level security;
do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'creator_enquiries' and policyname = 'creator_enquiries_owner'
  ) then
    create policy creator_enquiries_owner on creator_enquiries
      for all using (tenant_id = current_app_tenant()) with check (tenant_id = current_app_tenant());
  end if;
end $$;

create table if not exists audience_subscribers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  email text not null,
  email_lower text generated always as (lower(email)) stored,
  name text,
  consent_given boolean not null default true,
  consent_text text not null default 'I agree to receive updates from this creator.',
  status text not null default 'subscribed'
    check (status in ('subscribed', 'unsubscribed')),
  unsubscribe_token text not null unique,
  created_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create unique index if not exists audience_subscribers_tenant_email_key
  on audience_subscribers (tenant_id, email_lower);
create index if not exists audience_subscribers_tenant_status_idx
  on audience_subscribers (tenant_id, status);

alter table audience_subscribers enable row level security;
do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'audience_subscribers' and policyname = 'audience_subscribers_owner'
  ) then
    create policy audience_subscribers_owner on audience_subscribers
      for all using (tenant_id = current_app_tenant()) with check (tenant_id = current_app_tenant());
  end if;
end $$;
