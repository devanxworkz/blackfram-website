# 01 — Existing Project Audit

**Workspace:** `C:\Users\Umesh\OneDrive\Desktop\OpenIQWeb`
**Existing Product:** Pehchaan / BLACKFRAM (`@pehchaan/server`, `@pehchaan/web`, `@blackfram/marketing`)
**Verification Baseline:** `npm run typecheck` (passed), `npm --workspace marketing run typecheck` (passed), `npm test` (9 files, 66/66 Vitest tests passed).

## 1. Architecture Summary
- **Backend (`server/`)**: Node 20+, Express 4.21, TypeScript, Zod 3.23, `cookie-parser`, `google-auth-library`, `nodemailer`. Dual DB driver (`server/src/db/index.ts`): `@electric-sql/pglite` locally and `pg` in production.
- **Frontend (`web/`)**: React 18, TypeScript, Vite 5, Tailwind CSS 3, `react-router-dom` 6. Context providers: `I18nProvider` -> `ToastProvider` -> `AuthProvider`.
- **Marketing (`marketing/`)**: Separate React + Vite SPA (`@blackfram/marketing`) with Landing, Features, Pricing, Contact, and legal pages.
- **E2E (`e2e/`)**: Playwright specs (`admin`, `appearance`, `happy-path`, `product-form`, `product-form-focus`, `social-icons`).

## 2. Database Schema (Migrations `001`–`007`)
- `users`: `id`, `email`, `email_lower`, `password_hash` (`scrypt`), `role` (`creator`|`admin`), `status` (`active`|`suspended`), `last_login_at`, `email_verified_at`, `google_id`.
- `tenants`: `id`, `owner_user_id`, `name` (1:1 with user).
- `profiles`: `id`, `tenant_id`, `username`, `username_lower`, `display_name`, `bio`, `avatar_url`, `whatsapp_number`, `upi_id`, `upi_qr_url`, `meta_title`, `meta_description`, `theme` (jsonb), `appearance` (jsonb), `is_published`, `published_at`.
- `links`: `id`, `tenant_id`, `title`, `url`, `icon`, `position`, `is_active`, `click_count`.
- `products`: `id`, `tenant_id`, `title`, `description`, `image_url`, `price_paise`, `currency` (default `'INR'`), `destination_url`, `position`, `is_active`.
- `sessions`, `password_reset_tokens`, `email_verification_tokens`.
- `page_views`: `id`, `tenant_id`, `path`, `referrer`, `created_at`.
- `admin_audit_log`, `contact_submissions`.
- Views: `public_pages`, `public_links`, `public_products`.

## 3. Existing Working Features
- Email/password auth, email verification, password reset, Google OAuth, `httpOnly` cookie sessions.
- Profile editor, username management, publish/unpublish toggle.
- Links CRUD + reorder + social icon auto-grouping (`LinkIcon.tsx`).
- Products CRUD + reorder (INR-formatted).
- Appearance customizer (6 templates, colors, gradients, fonts, button styles, WCAG contrast auto-adjustment).
- Basic stats (`views`, `views_7d`, `clicks`, 14-day view series).
- Core Admin console (Overview, Creators, Storefronts, Moderation, Analytics, Audit Log) + platform Contact form.

## 4. Environment Variables Present in `server/.env` (Keys Only)
- Core: `NODE_ENV`, `PORT`, `DATABASE_URL`, `PGLITE_DATA_DIR`, `SESSION_COOKIE_NAME`, `SESSION_TTL_MS`, `PUBLIC_BASE_URL`, `CORS_ORIGINS`, `TRUST_PROXY`, `APP_BASE_URL`.
- Admin: `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
- Email: `MAILER_TRANSPORT`, `RESEND_API_KEY`, `SMTP_FROM`.
- OAuth: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`.
- **Missing**: AI provider keys (`GEMINI_API_KEY` / `OPENAI_API_KEY`), Razorpay keys (`RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `RAZORPAY_WEBHOOK_SECRET`), Media storage keys (`S3_*` / `CLOUDINARY_*`).
