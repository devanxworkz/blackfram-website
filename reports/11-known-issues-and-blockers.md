# 11 — Known Issues and Blockers

## External Credential / Configuration Blockers
1. **AI Provider Key (`GEMINI_API_KEY` or `OPENAI_API_KEY`)**: Not present in `server/.env`. AI generation endpoints return `503 ai_not_configured` and the UI guides users to manual editing until a key is added.
2. **Razorpay Credentials (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`)**: Not present in `server/.env`. Billing architecture and tests are complete; live/test-mode checkout requires your Razorpay keys and `RAZORPAY_INTL_ENABLED=true` for USD.
3. **External Object Storage (`S3_*`)**: Local validated disk storage (`MEDIA_STORAGE_PROVIDER=local`) works in dev; production multi-instance hosting should configure an S3/R2 bucket.

## Known Minor Gaps / Next Polish Items
- **Playwright E2E Specs**: Existing `e2e/` specs cover auth, admin, appearance, and happy path; new Playwright specs for Onboarding, AI, Media Kit, and Subscription UI can be added after credentials are configured.
- **PublicPage UI Forms**: Backend endpoints for visitor enquiry (`POST /api/public/:username/enquiry`), newsletter subscribe (`POST /api/public/:username/subscribe`), and abuse report (`POST /api/public/:username/report`) are live and tested; adding inline modal/card forms for them on `PublicPage.tsx` is straightforward.
- **Session Purge Scheduler**: `purgeExpiredSessions()` exists in `server/src/services/sessions.ts` and should be called on a timer in `server/src/index.ts` or via a cron job in production.
