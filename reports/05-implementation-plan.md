# 05 — Implementation Plan (Phases 2–10)

All work executes sequentially inside `OpenIQWeb/` (`server/`, `web/`, `e2e/`), running `npm run typecheck` and `npm test` after each phase.

1. **Phase 2 — Multi-User SaaS Foundation & Tenant Isolation**
   - Add `GET /api/account/export` (JSON download of user, profile, links, content, products, enquiries, subscribers) and `DELETE /api/account` (password-verified cascade delete + session clear).
   - Wire Account UI in `web/` (`Settings` / `Account`).
   - Add 3-creator tenant-isolation test suite (`server/tests/isolation-3accounts.test.ts`).

2. **Phase 3 — Creator Onboarding & AI Page Generator**
   - Migration `008_creator_profile_onboarding.sql` + `011_media_kit_and_ai.sql` (`ai_generations`).
   - Guided onboarding flow (`/onboarding`) collecting name, username, photo URL/upload, bio, country, language, creator niche (10 types), social links, and goal—all skippable.
   - Server-side AI Page Generator (`server/src/services/ai.ts`, `POST /api/ai/generate-page`, `POST /api/ai/regenerate-section`, `POST /api/ai/apply-draft`) supporting Gemini / OpenAI via env keys, strict Zod schema validation, daily usage limits, draft saving, and graceful manual-creation fallback when unconfigured.

3. **Phase 4 — Page Editor, 10 Creator Themes & Public Pages**
   - Reusable 10-template creator theme engine (`web/src/lib/appearance.ts`, `PublicView.tsx`) preserving user content across theme switches.
   - Unified Page Editor (`PageEditor.tsx`) with section add/remove/reorder/hide, desktop/mobile preview toggle, save status, and unsaved-changes guard.
   - New `MyPage.tsx` summary + `Settings` integration.

4. **Phase 5 — Links, Social Profiles, Content Showcase & Products**
   - Migration `009_links_content_products_enhancements.sql`.
   - Enhance Links (description, thumbnail, featured toggle, optional schedule, 15 social platforms in `LinkIcon.tsx`).
   - Build Content Showcase (`content_items` CRUD + reorder + safe embeds/cards on `PublicView`).
   - Enhance Products (category/type, custom CTA, multi-currency `INR`/`USD`/`EUR`/`GBP` formatting—remove hardcoded INR).

5. **Phase 6 — Enquiries, Audience Leads & Creator Media Kit**
   - Migration `010_audience_enquiries_subscribers.sql` + `media_kits` table.
   - Public enquiry/collaboration form & newsletter consent signup on `/u/:username`.
   - Dashboard `Audience` page (enquiries status/details/CSV export + subscribers list/unsubscribe/CSV export).
   - Creator `MediaKit` editor, public `/u/:username/media-kit` page, manual-vs-verified stats badge, and print-to-PDF export.

6. **Phase 7 — Analytics, SSR SEO, Sharing & QR Code**
   - Migration `012_analytics_events.sql`.
   - Track page views, unique visitors (`visitor_hash`), link/product/WhatsApp clicks, enquiry submissions, device/browser/country, referrer, and timezone-aware date ranges.
   - Server-side OpenGraph/meta tag injection for `/u/:username` & `/u/:username/media-kit`, `/sitemap.xml`, share sheet, and built-in SVG/PNG QR code generator (`QRCode.tsx`).
   - Complete 12-item creator sidebar navigation in `AppShell.tsx`.

7. **Phase 8 — Subscriptions & Razorpay Test-Mode Integration**
   - Migration `013_billing_subscriptions.sql`.
   - Implement `plans` (Free vs Pro `₹99/mo` India, `$5/mo` international gated by gateway capability), Razorpay order/subscription checkout, HMAC-SHA256 payment & webhook verification, idempotent `billing_events`, invoices, cancellation/expiry, and backend feature gating.
   - Document any missing Razorpay credentials clearly.

8. **Phase 9 — Admin Dashboard, Media Storage, Security & Production Hardening**
   - Migration `014_moderation_reports_and_media.sql`.
   - Wire public "Report page" -> Admin Moderation queue, Admin Contact/Support requests viewer, and Subscription overview.
   - Implement Media Storage abstraction (`server/src/services/media.ts`) + CSRF protection + rate-limit hardening + DB `/api/health` check + TLS config fix + scheduled session purge.

9. **Phase 10 — Full Workflow Testing & Launch Readiness**
   - Run full Vitest suite (including Workflows A–G), TypeScript typecheck, production build, and Playwright tests (where available).
   - Update `reports/06` through `reports/12` with verified results and blockers.
