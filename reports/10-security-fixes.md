# 10 — Security Fixes Applied

1. **CSRF Origin Protection (`server/src/app.ts`)**: Blocks cross-origin mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`) when `Origin` is not in `CORS_ORIGINS` / `APP_BASE_URL` (while exempting signed Razorpay webhooks and public visitor endpoints).
2. **Database TLS Verification (`server/src/db/index.ts`)**: Changed production `pg` SSL default from `rejectUnauthorized: false` to `rejectUnauthorized: true` (overridable via `DB_SSL_REJECT_UNAUTHORIZED=false` if required).
3. **Contact Submissions RLS Policy Fix (`014_moderation_reports_and_media.sql`)**: Restricted `contact_submissions_admin_read` policy to active `role = 'admin'` users instead of any authenticated user.
4. **Rate Limiting Hardening (`server/src/middleware/rate-limit.ts`, `server/src/routes/public.ts`)**: Added expired-bucket pruning to prevent unbounded memory growth, and added rate limits to public view, link click, product click, WhatsApp click, enquiry, subscribe, and report endpoints.
5. **Health Check DB Verification (`server/src/app.ts`)**: `GET /api/health` now runs `SELECT 1` against the database and returns `503` if unreachable.
6. **Media Upload Validation (`server/src/services/media.ts`)**: Enforces MIME allowlist (`image/jpeg`, `image/png`, `image/webp`), magic-byte inspection, `2MB` size cap, and sanitized storage keys.
7. **Privacy & Data Rights (`server/src/routes/auth.ts`)**: Added `GET /api/auth/export` (JSON data export) and `DELETE /api/auth/account` (password-verified cascade deletion).
