# 07 — API & Database Documentation

## Database Migrations (`server/migrations/`)
- `001`–`007`: Core `users`, `tenants`, `profiles`, `links`, `products`, `sessions`, `page_views`, `admin_audit_log`, `password_reset_tokens`, `email_verification_tokens`, `contact_submissions`.
- `008_creator_onboarding_and_ai.sql`: Onboarding columns on `profiles`, updated `public_pages` view, `ai_generations` table.
- `009_links_content_products_enhancements.sql`: Link scheduling/featured/thumbnail columns, product type/CTA/clicks, `content_items` table + `public_content` view.
- `010_audience_enquiries_subscribers.sql`: `creator_enquiries` & `audience_subscribers` tables.
- `011_media_kit.sql`: `media_kits` table.
- `012_analytics_events.sql`: `analytics_events` table.
- `013_billing_subscriptions.sql`: `plans`, `subscriptions`, `billing_events`, `billing_invoices`.
- `014_moderation_reports_and_media.sql`: `page_reports`, `media_assets`, fixed `contact_submissions` RLS policy.

## Key API Endpoints Added / Updated
- **Auth & Account (`/api/auth`)**:
  - `GET /api/auth/export` — Download personal data JSON.
  - `DELETE /api/auth/account` — Password-verified account deletion.
- **Profile & Onboarding (`/api/profile`)**:
  - `PUT /api/profile/onboarding` — Save onboarding steps & social links.
- **AI Generator (`/api/ai`)**:
  - `GET /api/ai/status`, `POST /api/ai/generate-page`, `POST /api/ai/regenerate-section`, `POST /api/ai/apply-draft`.
- **Content Showcase (`/api/content`)**:
  - `GET / POST / PUT /:id / DELETE /:id / PUT /reorder`.
- **Audience & Media Kit (`/api/audience`, `/api/media-kit`)**:
  - `GET /api/audience/enquiries`, `PUT /api/audience/enquiries/:id/status`, `GET /api/audience/enquiries/export.csv`.
  - `GET /api/audience/subscribers`, `GET /api/audience/subscribers/export.csv`.
  - `GET / PUT /api/media-kit`.
- **Analytics (`/api/stats`)**:
  - `GET /api/stats/detailed?days=7|30|90` (plan-capped).
- **Billing (`/api/billing`)**:
  - `GET /api/billing/status`, `POST /api/billing/checkout`, `POST /api/billing/verify`, `POST /api/billing/cancel`, `POST /api/billing/webhook`.
- **Media (`/api/media`)**:
  - `GET /api/media/status`, `POST /api/media/upload`.
- **Public & SEO (`/api/public`, `/sitemap.xml`)**:
  - `POST /api/public/:username/product-click/:productId`, `POST /api/public/:username/whatsapp-click`.
  - `POST /api/public/:username/enquiry`, `POST /api/public/:username/subscribe`, `GET /api/public/unsubscribe/:token`.
  - `GET /api/public/:username/media-kit`, `GET /api/public/:username/meta`, `POST /api/public/:username/report`.
  - `GET /sitemap.xml`.
- **Admin (`/api/admin`)**:
  - `GET /api/admin/reports`, `PUT /api/admin/reports/:id`, `GET /api/admin/contact-requests`, `GET /api/admin/subscriptions`.
