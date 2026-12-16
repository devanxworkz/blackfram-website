alter table subscriptions
  add column if not exists reminder_7d_sent_at timestamptz,
  add column if not exists reminder_3d_sent_at timestamptz,
  add column if not exists reminder_1d_sent_at timestamptz;

create table if not exists business_waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  email_lower text generated always as (lower(email)) stored,
  tenant_id uuid references tenants(id) on delete set null,
  created_at timestamptz not null default now()
);

create unique index if not exists business_waitlist_email_lower_key on business_waitlist (email_lower);
