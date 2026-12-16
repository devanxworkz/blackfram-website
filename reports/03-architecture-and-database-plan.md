# 03 — Architecture & Database Plan

## 1. Shared Foundation for Future Categories
To support **Creators** now and **Small Businesses** / **Educators** later without rewrites:
- **Shared Core Services (`server/src/services/`)**: `account`, `sessions`, `profile`, `links`, `products`, `analytics`, `media`, `billing`, `ai`, `email`, `qr`, `seo`.
- **Category-Aware Profile**: Add `category_type` (`'creator'` default) and `creator_niche` on `profiles` so onboarding, AI prompts, templates, and section schemas are cleanly parameterized by category.

## 2. Additive SQL Migrations Plan (Non-Destructive)
All migrations use `CREATE TABLE IF NOT EXISTS` and `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`:

1. **`008_creator_profile_onboarding.sql`**:
   - Extend `profiles`: `country`, `preferred_language`, `category_type` (`'creator'`), `niche`, `primary_goal`, `onboarding_completed_at`, `sections_config` (jsonb for section order/visibility), `hide_branding` (boolean), `headline` (text), `intro` (text).
2. **`009_links_content_products_enhancements.sql`**:
   - Extend `links`: `description`, `thumbnail_url`, `is_featured`, `starts_at`, `ends_at`.
   - Extend `products`: `product_type`, `cta_label`, `click_count` (currency already exists; stop hardcoding INR).
   - Create `content_items`: `id`, `tenant_id`, `content_type`, `title`, `description`, `url`, `embed_url`, `thumbnail_url`, `position`, `is_active`, `click_count`, `created_at`, `updated_at`.
3. **`010_audience_enquiries_subscribers.sql`**:
   - Create `creator_enquiries`: `id`, `tenant_id`, `name`, `email`, `enquiry_type` (`'general'|'collaboration'|'booking'`), `subject`, `message`, `company`, `budget`, `status` (`'new'|'read'|'replied'|'archived'`), `created_at`, `updated_at`.
   - Create `audience_subscribers`: `id`, `tenant_id`, `email`, `email_lower`, `name`, `consent_given`, `consent_text`, `status` (`'subscribed'|'unsubscribed'`), `unsubscribe_token`, `created_at`, `unsubscribed_at`.
4. **`011_media_kit_and_ai.sql`**:
   - Create `media_kits`: `id`, `tenant_id`, `is_published`, `headline`, `summary`, `audience_stats` (jsonb — explicitly marked manual vs verified), `services` (jsonb), `past_brands` (jsonb), `contact_email`, `updated_at`.
   - Create `ai_generations`: `id`, `tenant_id`, `prompt_summary`, `provider`, `model`, `status`, `tokens_used`, `result_json` (jsonb), `created_at` (enforces daily/monthly rate & cost limits).
5. **`012_analytics_events.sql`**:
   - Create `analytics_events`: `id`, `tenant_id`, `event_type` (`'page_view'|'link_click'|'product_click'|'whatsapp_click'|'enquiry_submit'`), `target_id`, `visitor_hash` (daily salted hash for unique visitors), `referrer`, `country`, `device_type`, `browser`, `created_at`.
6. **`013_billing_subscriptions.sql`**:
   - Create `plans` (`free`, `pro` with INR `9900` paise & USD `500` cents metadata).
   - Create `subscriptions` (`id`, `tenant_id`, `plan_key`, `status`, `provider` `'razorpay'`, `provider_customer_id`, `provider_subscription_id`, `currency`, `amount_minor`, `current_period_start`, `current_period_end`, `grace_until`, `cancel_at_period_end`, `canceled_at`, `created_at`, `updated_at`).
   - Create `billing_events` (`id`, `provider`, `event_id` unique for idempotency, `event_type`, `tenant_id`, `payload`, `processed_at`).
   - Create `billing_invoices` (`id`, `tenant_id`, `subscription_id`, `provider_payment_id`, `amount_minor`, `currency`, `status`, `issued_at`).
7. **`014_moderation_reports_and_media.sql`**:
   - Create `page_reports`: `id`, `tenant_id`, `username`, `reason`, `details`, `reporter_email`, `status` (`'open'|'reviewed'|'dismissed'`), `created_at`.
   - Create `media_assets`: `id`, `tenant_id`, `filename`, `mime_type`, `size_bytes`, `storage_key`, `public_url`, `created_at`.

## 3. Server-Side SEO & QR Architecture
- **SSR Metadata (`server/src/app.ts` + `server/src/services/seo.ts`)**: For `GET /u/:username` and `GET /u/:username/media-kit`, intercept HTML response in Express, fetch published `public_pages` metadata, and inject `<title>`, `<meta name="description">`, `<link rel="canonical">`, `og:title`, `og:description`, `og:image`, and `twitter:card` directly into `index.html` before sending.
- **Sitemap (`GET /sitemap.xml`)**: Dynamically lists marketing pages and published `/u/:username` pages.
- **QR Code (`GET /api/qr` or client/server SVG)**: Deterministic QR matrix generator returning crisp SVG/PNG for `/u/:username` and UPI without external tracking services.
