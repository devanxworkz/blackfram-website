# 05 — Security & Production Readiness Audit

## 1. Security Controls — What Is Done Well
- **Password Hashing (`server/src/auth/password.ts`)**: Uses Node's built-in `scrypt` (`N=16384, r=8, p=1, keylen=64`) with a 16-byte random salt and `timingSafeEqual`.
- **Session Tokens (`server/src/services/sessions.ts`)**: Cryptographically random 32-byte tokens (`tokens.ts`), stored only as SHA-256 hashes in `sessions`, sent via `httpOnly` cookie (`pehchaan_session`). Password change invalidates other sessions; password reset and admin suspension invalidate all sessions.
- **SQL Injection Protection**: All database queries across `server/src/services/` use parameterized `$1, $2, ...` bindings.
- **Input Validation**: Centralized Zod schemas (`server/src/validation/schemas.ts`) validate URLs (`http(s)://` only, blocking `javascript:`/`data:` XSS vectors), hex colors, usernames, and payload sizes (`express.json({ limit: '256kb' })`).
- **Tenant Isolation**: Service queries scope reads/writes by `tenant_id` from `req.auth.tenantId` (verified by `server/tests/isolation.test.ts`).
- **HTTP Security Headers (`server/src/app.ts`)**: Sets `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`, and disables `x-powered-by`.

---

## 2. Critical & High-Severity Production Risks

### CRITICAL: No CSRF Protection with `SameSite=None` Cookies
- **Evidence**: `server/src/config.ts` (lines 28–29) defaults `sessionCookieSameSite` to `'none'` in production (`NODE_ENV === 'production'`), and `app.ts` enables `Access-Control-Allow-Credentials: true`.
- **Risk**: Because `SameSite=None` cookies are sent on cross-site requests and there is **no CSRF token** (nor custom-header requirement) on mutating `POST`/`PUT`/`DELETE` endpoints, a malicious third-party site can trigger state-changing requests (e.g., changing links, unpublishing pages, changing UPI IDs) from a logged-in creator's browser.
- **Note**: Strict CORS `Origin` header checks alone do not block simple `POST` form submissions unless `Content-Type: application/json` is strictly enforced or CSRF tokens / same-origin proxy are used.

### HIGH: In-Memory Rate Limiting Only
- **Evidence**: `server/src/middleware/rate-limit.ts` stores buckets in an in-memory `Map`.
- **Risk**:
  1. Resets on every server restart/deploy.
  2. Fails across multiple horizontal instances.
  3. **No rate limiting** on `POST /api/public/:username/view`, `POST /api/public/:username/click/:linkId` (allows analytics inflation), `POST /api/auth/reset-password`, or `POST /api/auth/change-password`.
  4. `resetRateLimits()`/`buckets` have no periodic eviction, creating slow memory growth under IP-rotation traffic.

### HIGH: RLS Policies Defined in SQL but Bypassed at Runtime
- **Evidence**: `server/migrations/002_rls.sql` defines RLS policies using `current_setting('app.user_id', true)`, **but** `server/src/` never executes `SET LOCAL app.user_id`.
- **Also**: In `007_contact_submissions.sql` (line 32), the RLS policy `contact_submissions_admin_read` checks `current_app_user() is not null` instead of `role = 'admin'`, which would expose all contact submissions to any logged-in user if RLS were ever activated.

### HIGH: Database TLS Verification Disabled
- **Evidence**: `server/src/db/index.ts` (line 60) sets `ssl: { rejectUnauthorized: false }` for production Postgres connections.
- **Risk**: Vulnerable to MITM attacks on DB traffic if the host/network is compromised.

### MEDIUM: Public Profile Abuse & Enumeration Risks
- **No "Report Abuse" mechanism** for visitors to flag phishing, scam, or illegal links/UPI IDs.
- **No URL safety / domain blocklist** beyond `^https?://`.
- **No CAPTCHA / bot protection** on registration or public view/click endpoints (only a honeypot on `/api/contact`).
- **Google OAuth account linking (`server/src/routes/auth.ts` lines 259–263)**: Links `google_id` to an existing user by email without verifying if `profile.email_verified` is true (relies on Google's `id_token` payload, should explicitly assert `email_verified === true`).

### MEDIUM: Secrets, Logging & Operational Hygiene
- **Secret Handling**: `.env` and `server/.env` are present locally and excluded in `.gitignore` (checked; no secret values exposed here). However, during `npm test`, `server/.env` caused tests to attempt live Resend API calls, logging 422 errors to stderr.
- **Logging & Monitoring**: Only `console.error` / `console.warn` — no structured JSON logging, no request IDs, no APM/Sentry error tracking, and no health check verifying DB connectivity (`/api/health` in `app.ts` only returns `{ ok: true, time }` without querying Postgres).
- **Session Cleanup**: `purgeExpiredSessions()` exists in `server/src/services/sessions.ts` (line 78) but is never scheduled or called.
- **Backups & Recovery**: Local `server/.data/` already contains multiple `pgdata.corrupt-*` folders from past PGlite version mismatches; production needs automated Postgres backups (PITR).

---

## 3. Performance & Scalability Bottlenecks
1. **No Caching on Public Pages**: `GET /api/public/:username` hits Postgres on every single visitor load with 3 queries (profile, links, products) and no `Cache-Control` / Redis / CDN layer.
2. **Client-Side Rendering Only (No SSR)**: Visitors on mobile networks must download and execute the full React bundle before seeing a creator's links, hurting First Contentful Paint (FCP) and SEO/OpenGraph previews.
3. **Unbounded `page_views` Table**: Every page view inserts a row; with high-traffic creators, `count(*)` queries in `getOwnerStats` and `adminAnalytics` will degrade without partitioning or pre-aggregated daily rollups.
