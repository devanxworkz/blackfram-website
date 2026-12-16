# 02 — Feature Functionality Audit

Verification performed by inspecting database migrations, backend routes/services/schemas, frontend components, and running `npm run typecheck` (passed), `npm --workspace marketing run typecheck` (passed), and `npm test` (66/66 Vitest tests in `server/tests/` passed).

---

## Classification Summary

### 1. FULLY WORKING (Verified end-to-end across DB, API, UI, and tests)
- **Email/Password Registration & Login**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`. Uses `scrypt` password hashing (`server/src/auth/password.ts`), SHA-256 hashed session tokens in `sessions` table, and httpOnly cookies. Verified by `server/tests/auth.test.ts`.
- **Email Verification**: `GET /api/auth/verify-email`, `POST /api/auth/resend-verification`, `email_verification_tokens` table, enforced by `requireVerified` middleware on all creator dashboard APIs. Verified by `server/tests/verification.test.ts`.
- **Password Reset**: `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, single-use hashed tokens in `password_reset_tokens`, invalidates all sessions on reset.
- **Public Creator Page (`/u/:username`)**: `GET /api/public/:username` reads from `public_pages`, `public_links`, `public_products` views (returns 404 until `is_published = true`). Verified by `server/tests/public.test.ts`.
- **Profile & Username Management**: `GET/PUT /api/profile`, `PUT /api/profile/username`, `POST /api/profile/publish`. Enforces regex + reserved username list + unique index.
- **Links CRUD & Reordering**: `GET/POST/PUT/DELETE /api/links`, `PUT /api/links/reorder`, tenant-scoped. Verified by `server/tests/isolation.test.ts`.
- **Products CRUD & Reordering**: `GET/POST/PUT/DELETE /api/products`, `PUT /api/products/reorder`, tenant-scoped.
- **Appearance & Theme Customization**: `PUT /api/profile/theme`, `PUT /api/profile/appearance`, 6 templates, custom colors/gradients/fonts/buttons/product cards, WCAG contrast auto-adjustment in `PublicView.tsx`. Verified by `server/tests/appearance.test.ts`.
- **Social Link Icon Row**: `socialIconFor()` in `web/src/components/LinkIcon.tsx` detects social platforms and groups them into an icon strip.
- **Admin Core Console**: `GET /api/admin/overview`, `/users`, `/users/:id`, `PUT /api/admin/users/:id/status` (with audit logging & session revocation), `/storefronts`, `/analytics`, `/audit`. Verified by `server/tests/admin.test.ts`.
- **Platform Contact Form**: `POST /api/contact` with Zod validation, honeypot spam trap, rate limit, DB persistence (`contact_submissions`), and email routing. Verified by `server/tests/contact.test.ts`.

---

### 2. PARTIALLY WORKING (Incomplete implementation)
- **Google OAuth (`server/src/routes/auth.ts`, `oauth-google.ts`)**: Backend flow exists, but requires `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`/`GOOGLE_REDIRECT_URI` env vars; no automated test coverage in `server/tests/`.
- **Creator Analytics (`server/src/services/analytics.ts`, `Overview.tsx`)**:
  - Works: Total views, 7-day views, 14-day daily view counts, total link clicks.
  - Missing: Product click tracking, WhatsApp click tracking (explicitly skipped in `PublicPage.tsx` line 83), per-link click history over time, device/OS/browser/country/city breakdown, and creator timezone alignment (uses DB UTC `created_at::date`).
- **SEO & Social Sharing Metadata (`PublicPage.tsx`)**: Stores `meta_title` & `meta_description` in DB and updates `document.title` in browser JS, **but** because the SPA serves a static `index.html`, WhatsApp/Instagram/X/LinkedIn link-preview crawlers do not see creator-specific `<meta property="og:...">` tags.
- **Profile & Product Media (`schemas.ts`)**: Accepts external `http(s)://` URLs only (`avatarUrl`, `upiQrUrl`, `imageUrl`, `background.imageUrl`). No image upload or media storage exists.
- **Multi-language i18n (`web/src/lib/i18n.ts`)**: `en` is complete; `hi` and `kn` only translate a small subset of marketing/public keys and do not translate the creator dashboard or admin panel.
- **Admin Moderation (`AdminModeration.tsx`)**: Lists suspended users and draft storefronts and allows reactivation, but has **no user-facing "Report this page" workflow** or content-flagging table.

---

### 3. UI ONLY (Visible in interface, not wired to backend/enforcement)
- **Pricing Plans & Feature Gating (`marketing/src/pages/marketing/Pricing.tsx`)**:
  - Displays **Free (`₹0`)** (10 links, 3 products, 7-day analytics) vs **Pro (`₹299/month`)** (unlimited links/products, custom accent, 90-day analytics, remove BLACKFRAM badge, priority support) and links to `/register?plan=pro`.
  - **Reality**: `Register.tsx` ignores `?plan=pro`; `users`/`tenants` tables have no `plan` column; `links.ts` and `products.ts` enforce no caps; `analytics.ts` has no 7-day vs 90-day gating; `PublicView.tsx` always renders the footer badge.
- **Admin Planned Sections (`web/src/App.tsx` lines 101–159, `AdminPlanned.tsx`)**:
  - `/admin/themes` ("Templates & Themes"), `/admin/content` ("Products & Content"), `/admin/announcements` ("Announcements"), and `/admin/settings` ("Settings") render static "Planned · Phase 2" placeholder cards with no backend routes.

---

### 4. MOCK DATA
- **None found in production dashboards**: Notably, `AdminBilling.tsx` explicitly avoids mock revenue/invoice data and displays `"Billing is not enabled"` with `0` paid subscriptions.
- **Demo Seed Data (`server/src/db/seed.ts`)**: Seeds sample creators (`/u/aarti`, `/u/cafe-mocha`) for local development.

---

### 5. BACKEND ONLY
- **Row-Level Security (`server/migrations/002_rls.sql`, `006`, `007`)**: Postgres RLS policies exist and pass `server/tests/rls.test.ts`, **but** the Express API never sets `app.user_id` on DB connections at runtime; isolation is instead enforced by `where tenant_id = $1` in service functions.

---

### 6. BROKEN / INCONSISTENT
- **Branding & Repository Hygiene**:
  - `README.md` line 1 contains an unresolved git merge conflict marker (`<<<<<<< HEAD`).
  - Product branding is split between **Pehchaan** (`package.json`, `README.md`, `pehchaan_session` cookie) and **BLACKFRAM** (`PublicPage.tsx`, `AdminBilling.tsx`, `email.ts`, `marketing/`).
- **Contact Submissions RLS Policy (`007_contact_submissions.sql` line 32)**: Policy checks `current_app_user() is not null` rather than `role = 'admin'`, which would allow any authenticated user if RLS were active with `app.user_id`.

---

### 7. NOT IMPLEMENTED
- Subscription billing, payment gateways (Stripe / Razorpay / Cashfree), webhooks, invoices, tax/GST, trial/grace periods.
- Country-based pricing (`$5/month` international vs `₹99/month` India) and multi-currency UI/checkout.
- QR code generator for creator URLs or UPI.
- Link scheduling (start/end dates) & link animations/featured embeds.
- Custom domains & SSL provisioning.
- Creator-side lead/email capture block & creator-side contact forms.
- File/image uploads (S3/R2/Cloudinary).
- Self-serve account deletion & GDPR/DPDP data export.
- Page-level abuse reporting ("Report page").
