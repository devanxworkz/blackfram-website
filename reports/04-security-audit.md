# 04 — Security Audit

## 1. Existing Security Strengths
- `scrypt` password hashing with random 16-byte salt & `timingSafeEqual` (`server/src/auth/password.ts`).
- 32-byte random session tokens stored as SHA-256 hashes in `sessions` (`server/src/services/sessions.ts`).
- Parameterized SQL queries (`$1, $2, ...`) across all services.
- Zod validation on inputs, `http(s)://` URL allowlist blocking `javascript:`/`data:` XSS.
- Security headers (`nosniff`, `DENY`, `strict-origin-when-cross-origin`, `Permissions-Policy`).

## 2. Vulnerabilities & Gaps to Fix in This Implementation
1. **CSRF Protection Missing (`CRITICAL`)**:
   - `config.sessionCookieSameSite` defaults to `'none'` in production (`server/src/config.ts`).
   - **Fix**: Add origin/referer verification + custom CSRF header (`X-Requested-With` / double-submit CSRF token cookie) on all cookie-authenticated state-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`), while exempting signed external webhooks (`/api/billing/webhook`).
2. **RLS Runtime Context & Policy Bug (`HIGH`)**:
   - `server/migrations/002_rls.sql` defines `current_app_user()` / `current_app_tenant()`, but `server/src/` never sets `app.user_id`.
   - `007_contact_submissions.sql` line 32 checks `current_app_user() is not null` instead of admin role.
   - **Fix**: Fix the `contact_submissions` RLS policy in a new migration and ensure tenant-scoped DB helper / ownership checks are enforced consistently.
3. **Database TLS Verification Disabled (`HIGH`)**:
   - `server/src/db/index.ts` line 60 uses `ssl: { rejectUnauthorized: false }`.
   - **Fix**: Default to `rejectUnauthorized: true` (configurable via `DB_SSL_REJECT_UNAUTHORIZED=false` only when explicitly required by a self-signed provider).
4. **Unprotected Public & Auth Endpoints (`HIGH`)**:
   - `POST /api/public/:username/view`, `click`, enquiry, and subscribe endpoints need IP rate limiting.
   - `POST /api/auth/reset-password` and `change-password` need rate limiting.
   - `rate-limit.ts` needs expired-bucket cleanup to prevent unbounded memory growth.
5. **Health Check & Session Purge (`MEDIUM`)**:
   - `/api/health` does not test DB connectivity (`SELECT 1`).
   - `purgeExpiredSessions()` is never invoked periodically.
6. **Google OAuth Email Verification Check (`MEDIUM`)**:
   - Assert `profile.email_verified === true` before auto-linking an existing account by email in `server/src/routes/auth.ts`.
7. **Account Deletion & Data Export (`HIGH — Privacy`)**:
   - Implement `GET /api/account/export` and `DELETE /api/account` (with password/confirmation check and cascade cleanup).
