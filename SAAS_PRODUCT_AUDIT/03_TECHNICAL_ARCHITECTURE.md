# 03 — Technical Architecture Audit

## 1. Monorepo & Workspace Layout
Defined in root [package.json](file:///c:/Users/Umesh/OneDrive/Desktop/OpenIQWeb/package.json):
- `server/` (`@pehchaan/server`) — Express REST API + PostgreSQL/PGlite data layer + Vitest suite.
- `web/` (`@pehchaan/web`) — React 18 SPA (Auth, Creator Dashboard, Admin Console, Public `/u/:username` page).
- `marketing/` (`@blackfram/marketing`) — Separate React 18 SPA for marketing pages (`/`, `/features`, `/pricing`, `/contact`, legal pages).
- `e2e/` — Playwright end-to-end test suite (`playwright.config.ts`).
- `replica/` — Clean-room specification, SQL reference, and design tokens.

> **Workspace Contamination Risk:** The root directory also contains unrelated static HTML/CSS/JS files for "ChatIQ" (`index.html`, `css/`, `js/`) and three untracked video production folders (`HistoryExplained/`, `WarExplained/`, `youtube-production/`).

---

## 2. Frontend Architecture (`web/` & `marketing/`)
- **Stack**: React 18.3, TypeScript 5.6, Vite 5.4, Tailwind CSS 3.4, `react-router-dom` 6.26. Zero third-party UI component or state-management libraries.
- **State Management**: Context providers in `web/src/`: `I18nProvider` -> `ToastProvider` -> `AuthProvider` (fetches `GET /api/auth/me` on mount).
- **API Client (`web/src/lib/api.ts`)**: `fetch` wrapper with `credentials: 'include'`, JSON serialization, and structured `ApiError` parsing (`status`, `code`, `message`, `details`). Supports `VITE_API_BASE_URL` or same-origin proxy.
- **Public Storefront Renderer (`web/src/components/PublicView.tsx`)**: Shared component used both by `PublicPage.tsx` (`/u/:username`) and dashboard live previews (`Appearance.tsx`, `PreviewPublish.tsx`). Computes WCAG contrast adjustments client-side (`ensureContrastAll`).

---

## 3. Backend Architecture (`server/`)
- **Stack**: Node.js >=20, Express 4.21, TypeScript, Zod 3.23, `cookie-parser`, `google-auth-library`, `nodemailer`.
- **Entry & App Factory**: `server/src/index.ts` -> `server/src/app.ts` (`createApp()`).
- **Middleware Pipeline**:
  1. `trust proxy` (if `TRUST_PROXY=1`).
  2. Custom CORS allowlist (`config.corsOrigins`).
  3. Security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`).
  4. `express.json({ limit: '256kb' })` & `cookieParser()`.
  5. `attachAuth` (resolves session cookie -> `req.auth = { user, tenantId, token }`).
  6. Route mounts (`/api/auth`, `/api/profile`, `/api/links`, `/api/products`, `/api/stats`, `/api/admin`, `/api/public`, `/api/contact`).
  7. Production static SPA fallback (`web/dist/index.html`) + `notFoundHandler` + `errorHandler`.

---

## 4. Database & Schema (`server/migrations/`)
Dual-mode Postgres driver (`server/src/db/index.ts`):
- **Local Dev / Tests**: `@electric-sql/pglite` (embedded Postgres WASM stored in `.data/pgdata` or `:memory:`).
- **Production**: `pg` connection pool when `DATABASE_URL` starts with `postgres`.

**Tables (7 migrations):**
1. `users` (`id`, `email`, `email_lower`, `password_hash`, `role` [`creator`|`admin`], `status` [`active`|`suspended`], `last_login_at`, `email_verified_at`, `google_id`).
2. `tenants` (`id`, `owner_user_id`, `name`). 1:1 with user currently.
3. `profiles` (`id`, `tenant_id`, `username`, `username_lower`, `display_name`, `bio`, `avatar_url`, `whatsapp_number`, `upi_id`, `upi_qr_url`, `meta_title`, `meta_description`, `theme` jsonb, `appearance` jsonb, `is_published`, `published_at`).
4. `links` (`id`, `tenant_id`, `title`, `url`, `icon`, `position`, `is_active`, `click_count`).
5. `products` (`id`, `tenant_id`, `title`, `description`, `image_url`, `price_paise`, `currency` default `'INR'`, `destination_url`, `position`, `is_active`).
6. `sessions` (`id`, `user_id`, `token_hash`, `user_agent`, `expires_at`).
7. `page_views` (`id`, `tenant_id`, `path`, `referrer`, `created_at`).
8. `admin_audit_log` (`id`, `actor_user_id`, `actor_email`, `action`, `target_type`, `target_id`, `target_label`, `metadata`, `created_at`).
9. `password_reset_tokens` & `email_verification_tokens`.
10. `contact_submissions` (`id`, `name`, `email`, `category`, `subject`, `message`, `creator_page_url`, `status`, `email_delivery_status`).

**Views:** `public_pages`, `public_links`, `public_products` (filter `is_published = true` and `is_active = true`).

---

## 5. Authentication & Integrations
- **Password Hashing**: `scrypt` (`N=16384, r=8, p=1, keylen=64`) with 16-byte random salt and `timingSafeEqual` (`server/src/auth/password.ts`).
- **Sessions**: 32-byte random token, SHA-256 hashed in `sessions`, stored in `httpOnly` cookie (`pehchaan_session`), 30-day TTL.
- **Email (`server/src/services/email.ts`)**: Supports Resend HTTP API (`MAILER_TRANSPORT=resend`) or Nodemailer SMTP.
- **Google OAuth (`server/src/services/oauth-google.ts`)**: Authorization code flow with `oauth_state` CSRF cookie and `google_id` / email linking.
- **Deployment (`web/vercel.json`, `DEPLOYMENT.md`)**: Vercel frontend rewrites `/api/:path*` to `https://linktreeclone-ynml.onrender.com/api/:path*` (Render backend) + managed Postgres.
