-- 012_analytics_events.sql
-- Privacy-conscious event tracking for views, unique visitors, clicks, devices, and countries.

create table if not exists analytics_events (
  id bigserial primary key,
  tenant_id uuid not null references tenants(id) on delete cascade,
  event_type text not null
    check (event_type in ('page_view', 'link_click', 'product_click', 'whatsapp_click', 'content_click', 'enquiry_submit')),
  target_id text,
  visitor_hash text,
  referrer text,
  country text,
  device_type text,
  browser text,
  created_at timestamptz not null default now()
);

create index if not exists analytics_events_tenant_created_idx
  on analytics_events (tenant_id, created_at desc);

create index if not exists analytics_events_tenant_type_idx
  on analytics_events (tenant_id, event_type, created_at desc);

alter table analytics_events enable row level security;
do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'analytics_events' and policyname = 'analytics_events_owner'
  ) then
    create policy analytics_events_owner on analytics_events
      for all using (tenant_id = current_app_tenant()) with check (tenant_id = current_app_tenant());
  end if;
end $$;
