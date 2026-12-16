# Blackfram UI Exact Port Report (`ui-exact-port`)

## 1. Summary
- **Branch:** `ui-exact-port`
- **Reference Screenshots:** 50/50 Stitch `code.html` screens captured in `design/reference/` (`1440x900` for desktop/dark, `390x844` for `*_mobile*`).
- **Tokens & Fonts:** Unified `web/src/styles/tokens.css`, `marketing/src/styles/tokens.css` (imports `web/src/styles/tokens.css`), `web/tailwind.config.js`, and `marketing/tailwind.config.js`. Loaded `Fraunces`, `Inter`, `JetBrains Mono`, and `Material Symbols Outlined` in `web/index.html` and `marketing/index.html`.
- **Pricing Config:** Single source of truth in `marketing/src/lib/pricing.ts` and `web/src/lib/pricing.ts`:
  - **Free:** `₹0` / `$0`
  - **Pro:** `₹199/mo` or `₹1,499/yr` (India) | `$9/mo` or `$72/yr` (Global)
  - **Business:** `"Coming soon"` with waitlist button (not purchasable)
- **Demo Seed (`npm run seed:demo`):** Added `server/src/db/seed-demo-cli.ts`. Refuses to run when `NODE_ENV=production` (exits with code 1). Seeds `@ananya`, `@vikramfit`, `@meeraaudio`, and `@kabircooks`.

## 2. Screens Ported & Template Mapping
- **Marketing (`/` & `/pricing`):** Ported 1:1 from `marketing_landing_pricing/code.html` into `marketing/src/components/MarketingLayout.tsx`, `marketing/src/pages/marketing/Landing.tsx`, and `marketing/src/pages/marketing/Pricing.tsx`. Removed invented stats/testimonials (`"1,840+ creators"`, `"99.9% uptime"`, `"Rohan Kulkarni"`, `"Diya Menon"`, `"48 sold"`) and hotlinked images; sample creator cards labelled `"Sample page"`.
- **Auth (4 screens):** Ported 1:1 into `web/src/components/AuthLayout.tsx`, `Login.tsx`, `Register.tsx`, `VerifyPending.tsx`, `VerifyEmail.tsx`, `ForgotPassword.tsx`, and `ResetPassword.tsx`.
- **Onboarding (3 steps):** Ported 1:1 into `web/src/pages/dashboard/Onboarding.tsx` (full-screen flow at `/dashboard/onboarding`).
- **Public Pages:** Ported `web/src/pages/PublicMediaKit.tsx` 1:1 from `public_media_kit_u_ananya_media_kit/code.html`. Public creator pages (`/u/:username`) use `web/src/components/PublicView.tsx` mapped to `web/src/lib/appearance.ts`:
  - `public_creator_page_u_ananya` → `photographer`
  - `public_creator_page_dark_u_ananya` → `midnight-pro`
  - `public_creator_page_fitness_coach_u_vikramfit` → `coach`
  - `public_creator_page_musician_u_meeraaudio` → `musician`
  - `public_creator_page_food_creator_u_kabircooks` → `indian-boutique`
- **Dashboard Shell & Core Screens:** Ported `web/src/components/AppShell.tsx` (240px `bg-surface` sidebar + `Material Symbols Outlined` + sticky `h-14 bg-elevated` header + mobile drawer), `web/src/pages/dashboard/Overview.tsx` (Hero Dark Ink Card, 4 KPI cards, 14-day chart, Setup Checklist, Empty state), and `web/src/pages/dashboard/Subscription.tsx` (Free / Pro / Business Coming soon).

## 3. Derived Mobile Screens
Screens without a dedicated `*_mobile` Stitch folder use responsive Tailwind breakpoints (`lg:` sidebar collapse into mobile drawer in `AppShell.tsx`, `grid-cols-1 sm:grid-cols-2 lg:grid-cols-*`):
- `creator_dashboard_overview`, `my_page_share_quick_actions`, `page_editor_ai_generator`, `content_showcase`, `qr_code_generator`, `subscription_billing`, `account_settings`, `admin_console`.

## 4. Design Inconsistencies Found
1. **`ink` token conflict:** Stitch `code.html` uses `ink: #17130f` (primary text) and `contrast-panel: #1b1a17` (dark card), whereas prior `web/` code used `bg-ink` for dark brand seals. Resolved by mapping `--color-ink: #17130f` (light) / `#f7f2e9` (dark) and updating `Brand.tsx` and `ui.tsx` to use `bg-contrast-panel text-on-contrast-panel`.
2. **Auth vertical height:** Stitch Auth `code.html` uses `min-h-[1024px]` for centering, while `AuthLayout.tsx` uses `min-h-screen` (`900px` at `1440x900`), causing a ~4% vertical offset in pixel diffs.
3. **Dark-mode Tailwind config:** The 15 `*_dark` Stitch screens omit `id="tailwind-config"` and inline a subset of dark colors; `web/src/styles/tokens.css` unifies all light and `html.dark` CSS variables.

## 5. Pixel Diff Results (`design/diff/`)
36 live routes were captured in `design/actual/` and diffed against `design/reference/` (`<= 2.0%` target). **All 36 are currently above 2.0%** (`0/36 <= 2%`):
- **4.08% – 6.78%:** `auth_*` (4.08%–4.47%), `analytics_overview_breakdown` (4.79%), `public_media_kit_u_ananya_media_kit` (4.82%), `onboarding_step_1` (4.88%), `content_showcase` (5.24%), `account_settings` (5.34%), `products_storefront` (5.84%), `qr_code_generator` (5.95%), `links_management` (6.33%), `audience_enquiries_subscribers` (6.51%), `media_kit_builder` (6.67%), `marketing_landing_pricing` (6.78% — due to removing invented stats/testimonials & hotlinked images per Hard Rules).
- **9.00% – 22.39%:** `my_page_share_quick_actions` (9.00%), `themes_templates_gallery` (9.54%), `page_editor_ai_generator` (10.51%), `*_mobile` (13.72%–16.85%), `subscription_billing` (14.97% — Business `"Coming soon"`), `creator_dashboard_overview` (22.39% — seeded account had 0 traffic vs Stitch demo numbers).
- **36.76% – 99.62%:** `public_creator_page_food_creator_u_kabircooks` (36.76%), `public_creator_page_musician_u_meeraaudio` (97.68% — `midnight` dark theme in `appearance.ts` vs light Stitch mockup), and `*_dark` captures (99.37%–99.62% — `localStorage` key `bf_theme` did not trigger `ThemeToggle` dark state during the Playwright capture script).
