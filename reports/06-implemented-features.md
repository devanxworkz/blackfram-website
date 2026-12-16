# 06 — Implemented Features

All features below are implemented end-to-end inside `OpenIQWeb/` (`server/`, `web/`):

## Phase 2 — Multi-User SaaS Foundation
- **Personal Data Export**: `GET /api/auth/export` + `Download data export (.json)` in `web/src/pages/dashboard/Account.tsx`.
- **Self-Serve Account Deletion**: `DELETE /api/auth/account` (requires `"DELETE"` confirmation + password verification, prevents deleting last active admin) + UI in `Account.tsx`.
- **3-Account Tenant Isolation**: Verified in `server/tests/isolation-3accounts.test.ts`.

## Phase 3 — Creator Onboarding & AI Page Generator
- **Guided Creator Onboarding**: `/dashboard/onboarding` (`Onboarding.tsx`) + `PUT /api/profile/onboarding` (collects name, username, photo URL, bio, country, language, 10 creator niches, primary goal, social links; skippable).
- **AI Creator Page Generator**: `server/src/services/ai.ts`, `server/src/routes/ai.ts`, `web/src/components/AiPageGenerator.tsx`. Supports Gemini & OpenAI via backend env keys, strict Zod validation (`aiGeneratedPageSchema`), daily rate/cost limit (`ai_generations` table), per-section regeneration, draft saving (`is_published` stays false), and manual fallback (`503 ai_not_configured`) when no key is set.

## Phase 4 — Page Editor, 10 Creator Themes & Public Pages
- **15 Templates (10 Creator Categories + 5 Base)**: `web/src/lib/appearance.ts` + `server/src/validation/schemas.ts` (`minimal-luxe`, `instagram-influencer`, `youtube-creator`, `photographer`, `artist`, `podcaster`, `author`, `musician`, `coach`, `affiliate-creator`, plus `midnight-pro`, `soft-pastel`, `editorial-fashion`, `vibrant-creator`, `indian-boutique`).
- **Unified Visual Page Editor**: `web/src/pages/dashboard/PageEditor.tsx` (AI generator toggle, headline/intro/bio, section reordering & show/hide, Mobile/Desktop preview toggle, unsaved-change warning, Save Draft, Publish/Unpublish) + `web/src/pages/dashboard/MyPage.tsx`.

## Phase 5 — Links, Social Profiles, Content Showcase & Products
- **Enhanced Links**: `description`, `thumbnailUrl`, `isFeatured`, `startsAt`/`endsAt` scheduling (`009_links_content_products_enhancements.sql`).
- **15 Social Platforms**: `web/src/components/LinkIcon.tsx` (`instagram`, `youtube`, `facebook`, `tiktok`, `x`, `linkedin`, `pinterest`, `threads`, `snapchat`, `twitch`, `spotify`, `applemusic`, `whatsapp`, `telegram`, `discord`).
- **Content Showcase**: `content_items` table, `server/src/routes/content.ts`, `web/src/pages/dashboard/ContentManager.tsx`.
- **Multi-Currency Products**: `productType`, `ctaLabel`, `currency` (`INR`, `USD`, `EUR`, `GBP`, `CAD`, `AUD`), `formatMoney()` in `web/src/lib/format.ts`.

## Phase 6 — Enquiries, Audience Leads & Creator Media Kit
- **Creator Enquiries & Newsletter**: `creator_enquiries` + `audience_subscribers` (`010_audience_enquiries_subscribers.sql`), public submission endpoints with rate limiting & honeypot, `GET/PUT /api/audience/*`, CSV exports, and `web/src/pages/dashboard/Audience.tsx`.
- **Creator Media Kit**: `media_kits` (`011_media_kit.sql`), `web/src/pages/dashboard/MediaKit.tsx`, public `web/src/pages/PublicMediaKit.tsx` (`/u/:username/media-kit`) with manual-vs-verified stat labels and Print/PDF export.

## Phase 7 — Analytics, SSR SEO, Sharing & QR Code
- **Detailed Analytics**: `analytics_events` (`012_analytics_events.sql`), `getDetailedAnalytics()` (views, unique visitors via daily salted hash, link/product/WhatsApp clicks, enquiries, CTR, devices, browsers, countries, referrers), `web/src/pages/dashboard/Analytics.tsx`.
- **SSR SEO & Sitemap**: `server/src/services/seo.ts`, dynamic `<meta>` / OpenGraph / Twitter Card injection for `/u/:username` and `/u/:username/media-kit`, `GET /sitemap.xml`.
- **Built-in QR Code Generator**: Pure TS ISO/IEC 18004 QR generator (`web/src/lib/qr.ts`) + `web/src/pages/dashboard/QRCode.tsx` (SVG + PNG download).
- **12-Item Creator Sidebar**: Updated in `web/src/components/AppShell.tsx`.

## Phase 8 — Subscriptions & Razorpay Test-Mode Integration
- **Plans, Subscriptions, Invoices & Webhooks**: `013_billing_subscriptions.sql`, `server/src/services/billing.ts`, `server/src/routes/billing.ts`, `web/src/pages/dashboard/Subscription.tsx`.
- **Server-Side Plan Gating**: Free (`10` links, `3` products, `7d` analytics) vs Pro (`₹99/mo` India, `$5/mo` international when `RAZORPAY_INTL_ENABLED=true`).

## Phase 9 — Admin, Media Storage & Security Hardening
- **Abuse Reports & Admin Endpoints**: `page_reports` (`014_moderation_reports_and_media.sql`), `POST /api/public/:username/report`, `GET/PUT /api/admin/reports`, `GET /api/admin/contact-requests`, `GET /api/admin/subscriptions`.
- **Media Storage Abstraction**: `server/src/services/media.ts`, `POST /api/media/upload` (JPEG/PNG/WebP magic-byte & 2MB validation).
- **Security Hardening**: CSRF Origin check, DB connectivity check in `/api/health`, Postgres TLS `rejectUnauthorized: true` default, `contact_submissions` RLS policy fix, rate-limit bucket pruning.
