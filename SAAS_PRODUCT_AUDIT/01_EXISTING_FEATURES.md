# 01 — Existing Features Inventory

**Product:** Pehchaan / BLACKFRAM (`@pehchaan/server`, `@pehchaan/web`, `@blackfram/marketing`)
**Scope:** Existing Linktree/Beacons-style link-in-bio SaaS inside `OpenIQWeb/` (`server/`, `web/`, `marketing/`, `e2e/`, `replica/`).
**Note:** The directory `LINKTREE-landing/` is empty. Root-level `*.html`, `css/`, `js/` belong to a separate legacy "ChatIQ" static site, and `HistoryExplained/`, `WarExplained/`, `youtube-production/` are unrelated video production folders.

---

## Feature Inventory by Category

| # | Category | Current Status | Evidence / Source Paths |
|---|---|---|---|
| 1 | **User registration & login** | **FULLY WORKING** (email/password + email verification + password reset + Google OAuth) | `server/src/routes/auth.ts`, `server/src/services/account.ts`, `server/src/services/oauth-google.ts`, `server/src/services/verification.ts`, `server/src/services/password-reset.ts`, `web/src/pages/auth/Register.tsx`, `Login.tsx`, `VerifyEmail.tsx`, `ForgotPassword.tsx`, `ResetPassword.tsx` |
| 2 | **User onboarding** | **PARTIALLY WORKING** (auto-creates tenant + profile with slugified username at signup; no guided onboarding checklist/wizard) | `server/src/services/account.ts` (`createAccount`), `web/src/pages/auth/Register.tsx`, `web/src/pages/dashboard/Overview.tsx` |
| 3 | **Public profile creation** | **FULLY WORKING** (display name, bio, avatar URL, WhatsApp number, UPI ID, UPI QR URL, publish/unpublish toggle) | `server/src/routes/profile.ts`, `server/src/services/profile.ts`, `web/src/pages/dashboard/ProfileEditor.tsx`, `PreviewPublish.tsx`, `PublicPage.tsx` |
| 4 | **Username & custom URL management** | **FULLY WORKING** (format + reserved-word validation, case-insensitive uniqueness, `/u/<username>` routing, editable in dashboard) | `server/src/validation/schemas.ts` (`usernameSchema`), `server/migrations/001_init.sql` (`profiles_username_format`, `profiles_username_reserved`), `server/src/routes/profile.ts` (`PUT /api/profile/username`) |
| 5 | **Link creation, editing, deletion, reordering** | **FULLY WORKING** (CRUD + drag/button reorder + active/inactive toggle) | `server/src/routes/links.ts`, `server/src/services/links.ts`, `web/src/pages/dashboard/LinksManager.tsx`, `links` table |
| 6 | **Social media links** | **FULLY WORKING** (links matching social platforms auto-render as an icon row on the public page) | `web/src/components/LinkIcon.tsx` (`socialIconFor`), `web/src/components/PublicView.tsx` |
| 7 | **Profile themes & customization** | **FULLY WORKING** (5 legacy themes + 6 appearance templates with live preview) | `server/src/validation/schemas.ts` (`THEME_KEYS`, `APPEARANCE_TEMPLATES`), `web/src/lib/appearance.ts`, `web/src/pages/dashboard/Appearance.tsx` |
| 8 | **Background & color customization** | **FULLY WORKING** (solid hex, linear gradient + angle, background image URL, section surface, button colors) | `server/migrations/003_appearance.sql` (`profiles.appearance` jsonb), `web/src/pages/dashboard/Appearance.tsx`, `web/src/components/PublicView.tsx` |
| 9 | **Profile images & branding** | **PARTIALLY WORKING** (URL-only `avatar_url`, `upi_qr_url`, `image_url`; **no file upload**; hardcoded BLACKFRAM footer badge cannot be removed) | `server/src/validation/schemas.ts` (`optionalHttpUrl`), `web/src/components/PublicView.tsx` |
| 10 | **Custom fonts & layouts** | **FULLY WORKING** (4 font stacks: `sans`, `serif`, `rounded`, `display`; 3 profile layouts: `classic`, `grid`, `feature`; product list/grid layouts) | `web/src/lib/appearance.ts` (`FONT_STACKS`), `web/src/components/PublicView.tsx` |
| 11 | **QR code generation** | **NOT IMPLEMENTED** (only accepts an external `upi_qr_url` image link; no QR generator for `/u/<username>` or UPI) | `server/migrations/001_init.sql` (`upi_qr_url`), `web/src/pages/dashboard/ProfileEditor.tsx` |
| 12 | **Link scheduling** | **NOT IMPLEMENTED** (no `starts_at`/`ends_at` columns or UI) | `server/migrations/001_init.sql` (`links` table), `server/src/validation/schemas.ts` (`linkCreateSchema`) |
| 13 | **Link analytics** | **PARTIALLY WORKING** (total `click_count` integer per link; no time-series clicks, no CTR, no product clicks) | `server/src/services/analytics.ts`, `links.click_count` |
| 14 | **Click tracking** | **PARTIALLY WORKING** (records clicks on standard links; **skips WhatsApp button clicks** and **has no product click tracking**) | `web/src/pages/PublicPage.tsx` (`if (linkId === 'whatsapp') return;`), `server/src/routes/public.ts` |
| 15 | **Visitor analytics** | **PARTIALLY WORKING** (total views, 7-day views, 14-day daily view series; no unique visitors or bounce/session metrics) | `server/src/services/analytics.ts` (`getOwnerStats`), `page_views` table |
| 16 | **Device & location analytics** | **NOT IMPLEMENTED** (`page_views` stores only `tenant_id`, `path`, `referrer`, `created_at` — no IP, country, city, OS, or browser) | `server/migrations/001_init.sql` (`page_views` table) |
| 17 | **SEO & social sharing metadata** | **PARTIALLY WORKING** (stores `meta_title` & `meta_description` and sets `document.title` client-side; **no SSR/bot OpenGraph tags** for social link previews) | `web/src/pages/PublicPage.tsx` (lines 74–80), `server/migrations/001_init.sql` |
| 18 | **Custom domains** | **NOT IMPLEMENTED** | N/A |
| 19 | **Email notifications** | **PARTIALLY WORKING** (transactional emails for verification, password reset, and contact-form notifications/acks via Resend or SMTP; no creator activity/billing emails) | `server/src/services/email.ts`, `server/src/services/contact.ts`, `server/src/services/verification.ts` |
| 20 | **Contact forms & lead collection** | **PARTIALLY WORKING** (platform marketing contact form works & saves to `contact_submissions`; **no creator-level lead/email capture block** on `/u/:username`) | `server/src/routes/contact.ts`, `marketing/src/pages/marketing/Contact.tsx` |
| 21 | **Payment & subscription management** | **NOT IMPLEMENTED** (explicitly disabled; no Stripe/Razorpay, no subscriptions table, no checkout/webhooks) | `web/src/pages/admin/AdminBilling.tsx` ("Billing is not enabled"), `server/migrations/` |
| 22 | **Free & paid plans** | **UI ONLY** (marketing site advertises Free `₹0` and Pro `₹299/mo` with limits; backend has **no `plan` column and enforces zero limits**) | `marketing/src/pages/marketing/Pricing.tsx` |
| 23 | **Admin management** | **PARTIALLY WORKING** (Overview, Creators list/detail/suspend/reactivate, Storefronts, Moderation, Analytics, Audit Log work; **Themes, Content, Announcements, Settings are placeholder `AdminPlanned` pages**) | `server/src/routes/admin.ts`, `web/src/App.tsx` (lines 90–160), `web/src/pages/admin/*` |
| 24 | **User account settings** | **PARTIALLY WORKING** (view email/role, change password, select UI language `en`/`hi`/`kn`, sign out; no active sessions list or profile/billing settings) | `web/src/pages/dashboard/Account.tsx`, `web/src/lib/i18n.ts` (`hi`/`kn` partially translated) |
| 25 | **Data export & account deletion** | **NOT IMPLEMENTED** (no self-serve account deletion endpoint/button, no GDPR/DPDP data export) | `server/src/routes/auth.ts`, `web/src/pages/dashboard/Account.tsx` |
| 26 | **Mobile experience** | **PARTIALLY WORKING** (responsive Tailwind layouts + drawer nav + mobile-first `PublicView`; not verified in real browser/Playwright during this read-only audit) | `web/src/components/AppShell.tsx`, `web/src/components/PublicView.tsx` |
| 27 | **Performance & accessibility** | **PARTIALLY WORKING** (automated WCAG contrast helper `ensureContrastAll`, semantic labels/roles; no SSR/CDN caching for public pages, no image optimization) | `web/src/lib/appearance.ts`, `web/src/components/PublicView.tsx` |

### Additional Implemented Features Not in the Above List
- **Digital Product Showcase (`products`)**: Creators can add, edit, reorder, toggle, and delete products with title, description, image URL, price in paise (`₹` formatted), and external destination URL (`server/src/routes/products.ts`, `web/src/pages/dashboard/ProductsManager.tsx`).
- **WhatsApp Deep-Link CTA**: Automatic `https://wa.me/<number>` button on public profiles (`web/src/lib/format.ts`, `PublicView.tsx`).
- **UPI Direct Pay Link**: Generates `upi://pay?pa=...&pn=...` deep link + optional `upi_qr_url` image (`PublicView.tsx`).
- **Marketing Website (`marketing/`)**: Standalone React + Vite marketing app with Landing, Features, Pricing, Contact, and legal/static pages (`marketing/src/pages/marketing/`).
