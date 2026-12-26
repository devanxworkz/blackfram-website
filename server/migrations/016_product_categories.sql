-- 016_product_categories.sql
-- Optional user-defined category per product, exposed on public_products.

alter table products
  add column if not exists category text;

create or replace view public_products
  with (security_invoker = false) as
select
  pr.tenant_id, pr.id, pr.title, pr.description, pr.image_url,
  pr.price_paise, pr.currency, pr.destination_url, pr.position,
  pr.product_type, pr.cta_label, pr.category
from products pr
join profiles p on p.tenant_id = pr.tenant_id
where p.is_published = true and pr.is_active = true;
