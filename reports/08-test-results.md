# 08 — Test Results

## Automated Verification Summary
- **TypeScript Typecheck (`npm run typecheck`)**: **PASSED** (`@pehchaan/server` + `@pehchaan/web`, exit code 0).
- **Marketing Typecheck (`npm --workspace marketing run typecheck`)**: **PASSED** (`@blackfram/marketing`, exit code 0).
- **Server Vitest Suite (`npm test`)**: **PASSED — 12/12 test files, 73/73 tests passed** (Duration: 70.08s).

## Test Suite Breakdown
| Test File | Tests | Status | Coverage |
|---|---|---|---|
| `tests/auth.test.ts` | 9 | Passed | Registration, login, suspended user, password change |
| `tests/verification.test.ts` | 11 | Passed | Email verification token, reuse/expiry, rate limits |
| `tests/isolation.test.ts` | 5 | Passed | Cross-tenant privacy for links, products, stats, admin |
| `tests/isolation-3accounts.test.ts` | 1 | Passed | 3-account isolation, JSON data export, password-verified account deletion |
| `tests/onboarding-ai.test.ts` | 3 | Passed | Onboarding preferences, `503 ai_not_configured`, AI generate/regenerate/apply-draft |
| `tests/workflows-full.test.ts` | 3 | Passed | Content showcase, enquiries, newsletter, media kit, detailed analytics, SEO/sitemap, Free limits, Razorpay checkout/verify/webhook idempotency/cancel, CSRF, media magic-bytes, health DB check, abuse report |
| `tests/public.test.ts` | 4 | Passed | Draft 404, published 200, unpublish |
| `tests/appearance.test.ts` | 9 | Passed | Appearance templates, tenant isolation, publish gating |
| `tests/validation.test.ts` | 6 | Passed | Zod input validation |
| `tests/admin.test.ts` | 11 | Passed | Admin overview, user search, suspend/reactivate, audit log |
| `tests/contact.test.ts` | 8 | Passed | Contact form DB persistence, rate limits |
| `tests/rls.test.ts` | 3 | Passed | Postgres Row-Level Security policies |
