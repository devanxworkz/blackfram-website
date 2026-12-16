# Blackfram UI Redesign — Final QA & Parity Report

**Branch:** `ui-redesign`
**Design Source:** `design/stitch/blackfram_ink_saffron_design_system.md` + `design/stitch/*/code.html`

---

## 1. Screens & Capabilities Completed

### Phase 1 — Foundation
- **Design Tokens & Tailwind (`web/src/styles/tokens.css`, `web/tailwind.config.js`, `web/index.html`)**: Compiled Tailwind with `darkMode: 'class'`, complete Light & Dark Ink & Saffron variables, Fraunces/Inter/JetBrains Mono fonts, zero Tailwind CDN.
- **Dark Mode (`web/src/lib/colorMode.ts`, `web/src/components/ThemeToggle.tsx`, `web/src/main.tsx`)**: Follows system preference by default, persists user override in `localStorage` (`try/catch`), toggles `class="dark"` on `<html>`.
- **AppShell & Primitives (`AppShell.tsx`, `UpgradeGate.tsx`, `States.tsx`, `LinkIcon.tsx`)**: `240px` sidebar, `44px` mobile menu button, `<ThemeToggle />`, `UpgradeGate`, `ErrorState`, `SuccessState`, `lucide-react` UI icons, and official Simple Icons SVG paths for all 15 social platforms.

### Phase 2 — Public Pages & Visitor Modals
- **`PublicView.tsx` & `PublicPage.tsx`**: Renders headline, intro, Content Showcase, multi-currency products (`formatMoney`), WhatsApp/UPI actions, `hideBranding` & `sectionsConfig` visibility, plus accessible `Dialog` modals for **Enquiry** (`POST /api/public/:username/enquiry`), **Newsletter Subscribe** (`POST /api/public/:username/subscribe`), and **Report Page** (`POST /api/public/:username/report`).
- **`PublicMediaKit.tsx`**: Public `/u/:username/media-kit` with self-reported vs verified labels and Print/PDF export.

### Phase 3 — Marketing Site
- **`marketing/src/lib/pricing.ts` & `marketing/src/pages/marketing/Pricing.tsx`**: Centralized pricing config with India (`₹`) / Global (`$`) toggle, zero fake stats, zero hotlinked images, and explicit `"Sample page"` labels on `Landing.tsx`.

### Phase 4 — Auth & Onboarding
- **`AuthLayout.tsx`**, `auth/*`, and `Onboarding.tsx`: Dark-mode-safe `bg-contrast-panel` editorial panel, `<ThemeToggle />`, `bg-danger-soft` error banners, and 3-step skippable onboarding.

### Phase 5 — Dashboard & Admin Enhancements
- **Image Uploader (`web/src/components/ImageUploader.tsx`)**: Wired to `POST /api/media/upload` in `PageEditor.tsx` and `ProductsManager.tsx`.
- **Link Scheduling (`LinksManager.tsx`)**: Added `description`, `startsAt`, `endsAt`, and `isFeatured` fields.
- **Product Currency & Type (`ProductsManager.tsx`)**: Added `currency` (`INR`, `USD`, `EUR`, `GBP`, `CAD`, `AUD`), `productType`, `ctaLabel`, and `formatMoney()`.
- **Analytics (`Analytics.tsx`)**: Added `UpgradeGate` for 30/90-day ranges, `Skeleton` loading states, Countries, and Referrers tables.
- **Admin Tables (`AdminModeration.tsx`, `AdminBilling.tsx`)**: Wired Abuse Reports (`GET/PUT /api/admin/reports`), Contact Requests (`GET /api/admin/contact-requests`), and real Subscriptions (`GET /api/admin/subscriptions`).

### Phase 6 — Dark Mode & Accessibility Pass
- Replaced hardcoded `bg-red-50` and `hover:bg-[#fbf7f0]` across all auth, admin, and dashboard pages with semantic `bg-danger-soft` and `hover:bg-surface` tokens.
- Verified `@media (prefers-reduced-motion: reduce)` rules in `web/src/styles/index.css` and `44px` minimum touch targets on primary interactive controls.

---

## 2. Public Creator Page Template Mapping (5 Stitch Screens -> `web/src/lib/appearance.ts`)

| Stitch Screen | Mapped Template Key | Rationale |
|---|---|---|
| `public_creator_page_u_ananya` | `minimal-luxe` | Warm ivory/parchment editorial minimalism |
| `public_creator_page_dark_u_ananya` | `midnight-pro` | Dark obsidian canvas with elevated dark cards |
| `public_creator_page_fitness_coach_u_vikramfit` | `coach` | Clean navy/sky coaching layout |
| `public_creator_page_food_creator_u_kabircooks` | `indian-boutique` | Warm ivory & saffron/burgundy creator storefront |
| `public_creator_page_musician_u_meeraaudio` | `musician` | Obsidian stage with emerald audio accents |

---

## 3. Conflicts & Gaps Documented

1. **Pricing Conflict (`₹99` vs `₹199` & 3rd Tier)**:
   - Stitch `marketing_landing_pricing/code.html` showed 3 plans and conflicting rupee prices (`₹99` in hero vs `₹199` in pricing cards) plus an annual toggle.
   - Per Hard Rule 10, `marketing/src/lib/pricing.ts` uses the **actual backend plan values** from `013_billing_subscriptions.sql`: **Free (`₹0` / `$0`)** and **Pro (`₹99/mo` India, `$5/mo` Global)**, leaving any 3rd tier or annual billing for an explicit product decision.
2. **Removed Fake Stats & Hotlinked Images**:
   - Removed `"Trusted by 1,840+ creators"`, `"99.9% uptime"`, and `lh3.googleusercontent.com` hotlinked images from `marketing/` and `web/`, using local assets and initials-based `Avatar` fallbacks instead.
3. **Missing `screen.png` Files in Uploaded Zip**:
   - The uploaded `stitch_openiqweb_creator_saas_design_system.zip` contained `code.html` for all 32 screens and `blackfram_ink_saffron_design_system.md`, **without `screen.png` screenshots**. Therefore, visual screenshot-by-screenshot comparison against `screen.png` at `390px`/`768px`/`1280px` could not be performed; all layouts and tokens were matched against `code.html` and the design system specification.
