-- 013_billing_subscriptions.sql
-- SaaS platform subscription plans, Razorpay subscriptions, idempotent webhook log, and invoices.

create table if not exists plans (
  key text primary key,
  name text not null,
  inr_monthly_paise integer not null default 0,
  usd_monthly_cents integer not null default 0,
  max_links integer,
  max_products integer,
  analytics_days integer not null default 7,
  allow_hide_branding boolean not null default false
);

insert into plans (key, name, inr_monthly_paise, usd_monthly_cents, max_links, max_products, analytics_days, allow_hide_branding)
values
  ('free', 'Free', 0, 0, 10, 3, 7, false),
  ('pro', 'Pro', 9900, 500, null, null, 90, true)
on conflict (key) do update set
  name = excluded.name,
  inr_monthly_paise = excluded.inr_monthly_paise,
  usd_monthly_cents = excluded.usd_monthly_cents,
  max_links = excluded.max_links,
  max_products = excluded.max_products,
  analytics_days = excluded.analytics_days,
  allow_hide_branding = excluded.allow_hide_branding;

create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null unique references tenants(id) on delete cascade,
  plan_key text not null references plans(key) default 'free',
  status text not null default 'active'
    check (status in ('active', 'trialing', 'past_due', 'canceled', 'expired')),
  provider text not null default 'razorpay',
  provider_subscription_id text,
  provider_order_id text,
  currency text not null default 'INR',
  amount_minor integer not null default 0,
  current_period_start timestamptz,
  current_period_end timestamptz,
  grace_until timestamptz,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists subscriptions_updated_at on subscriptions;
create trigger subscriptions_updated_at before update on subscriptions
  for each row execute function set_updated_at();

create table if not exists billing_events (
  id bigserial primary key,
  provider text not null,
  event_id text not null,
  event_type text not null,
  tenant_id uuid references tenants(id) on delete set null,
  payload jsonb not null,
  processed_at timestamptz not null default now(),
  unique (provider, event_id)
);

create table if not exists billing_invoices (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  subscription_id uuid references subscriptions(id) on delete set null,
  provider_payment_id text not null,
  amount_minor integer not null,
  currency text not null,
  status text not null check (status in ('paid', 'failed', 'refunded')),
  issued_at timestamptz not null default now()
);

create index if not exists billing_invoices_tenant_idx on billing_invoices (tenant_id, issued_at desc);

alter table subscriptions enable row level security;
alter table billing_invoices enable row level security;
do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'subscriptions' and policyname = 'subscriptions_owner'
  ) then
    create policy subscriptions_owner on subscriptions
      for all using (tenant_id = current_app_tenant()) with check (tenant_id = current_app_tenant());
  end if;
  if not exists (
    select 1 from pg_policies where tablename = 'billing_invoices' and policyname = 'billing_invoices_owner'
  ) then
    create policy billing_invoices_owner on billing_invoices
      for all using (tenant_id = current_app_tenant()) with check (tenant_id = current_app_tenant());
  end if;
end $$;
