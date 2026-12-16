# OpenIQWeb — UI/UX Discovery & Implementation Audit (`UI/UX NEED`)

**Codebase:** `C:\Users\Umesh\OneDrive\Desktop\OpenIQWeb` (`web/`, `marketing/`, `server/`)
**Scope:** Strictly read-only discovery before designing the UI/UX in Google Stitch.

---

## 1. Product Feature Inventory

### A. Fully Implemented & Working (Frontend + Backend + DB)
- **Authentication**: Email/password registration, login, logout, email verification (`/verify-pending`, `/verify-email`), password reset (`/forgot-password`, `/reset-password`), `httpOnly` cookie sessions (`pehchaan_session`), Google OAuth (`/api/auth/google/url`, `/callback`).
- **Account Privacy & Security**: Change password, UI language preference (`en`, `hi` partial, `kn` partial), personal JSON data export (`GET /api/auth/export`), password-verified account deletion (`DELETE /api/auth/account`).
- **Creator Onboarding**: Guided 3-step skippable flow (`/dashboard/onboarding`, `PUT /api/profile/onboarding`) collecting name, username, photo URL, bio, country, language, 10 creator niches, primary goal, and social links.
- **Public Profile & Storefront (`/u/:username`)**: Display name, headline, bio, avatar, WhatsApp deep-link CTA, UPI ID & QR URL, custom SEO title/description (plus SSR meta injection in prod), publish/unpublish toggle, 15 theme templates + custom colors/gradients/fonts/buttons/cards with WCAG contrast auto-adjustment (`PublicView.tsx`).
- **Links & 15 Social Platforms**: CRUD + reorder + active toggle + featured flag + description + thumbnail + optional start/end schedule (`LinksManager.tsx`, `LinkIcon.tsx` auto-groups 15 social platforms into an icon row).
- **Content Showcase**: CRUD + reorder + active toggle for YouTube, Instagram, TikTok, Podcast, Spotify, Article, Photography, Portfolio, Music, Post (`ContentManager.tsx`).
- **Products & Monetisation**: CRUD + reorder + active toggle + multi-currency (`INR`, `USD`, `EUR`, `GBP`, `CAD`, `AUD`) + product type + custom CTA (`ProductsManager.tsx`, `formatMoney`).
- **Audience & Media Kit**: Enquiries inbox + status + CSV export, consented newsletter subscribers + CSV export (`Audience.tsx`), Media Kit builder (`MediaKit.tsx`) + public `/u/:username/media-kit` (`PublicMediaKit.tsx`) with manual-vs-verified stat badges and Print/PDF.
- **Analytics & QR Code**: Detailed analytics (`Analytics.tsx` — views, unique visitors, link/product/WhatsApp clicks, enquiries, CTR, devices, browsers, countries, referrers), pure-TS QR SVG/PNG generator (`QRCode.tsx`).
- **Admin Core**: Overview, Creators list/detail/suspend/reactivate, Storefronts, Moderation, Platform Analytics, Audit Log.

### B. Partially Implemented (Backend Ready, UI Incomplete or Needs Polish)
- **AI Page Generator (`AiPageGenerator.tsx`)**: Full UI & backend exist, but requires `GEMINI_API_KEY` or `OPENAI_API_KEY` in `server/.env`; currently shows manual-mode banner when unconfigured.
- **Subscription & Razorpay (`Subscription.tsx`)**: Full backend & dashboard UI exist (`₹99/mo` India, `$5/mo` Global gated), but requires Razorpay test/live keys in `server/.env` and Checkout JS script in `web/index.html`.
- **Public Visitor Forms**: Backend endpoints `POST /api/public/:username/enquiry`, `/subscribe`, and `/report` are implemented and tested, **but `PublicPage.tsx` / `PublicView.tsx` do not yet render inline Enquiry, Newsletter Signup, or Report Page UI modals/cards**.
- **Media Upload**: Backend `POST /api/media/upload` exists, **but `ProfileEditor.tsx`, `PageEditor.tsx`, and `ProductsManager.tsx` still use URL text inputs rather than an image upload picker**.
- **Admin New Endpoints**: Backend `GET /api/admin/reports`, `/contact-requests`, `/subscriptions` exist, **but Admin UI pages don't yet display these tables**.
- **i18n (`web/src/lib/i18n.ts`)**: English complete; `hi` and `kn` only cover marketing/public strings, not dashboard screens.

### C. Planned (Placeholder UI Only)
- Admin `/admin/themes`, `/admin/content`, `/admin/announcements`, `/admin/settings` render `AdminPlanned` placeholder panels.

### D. Missing / Out of Scope for Current Phase
- Drag-and-drop visual block canvas (intentionally kept simple with Up/Down reorder).
- Custom domains (CNAME + SSL provisioning).
- In-app help/support drawer linking dashboard to `/contact`.

---

## 2. Complete Application Page Inventory

*(Notation: **[EXISTING]** = route & file exist today; **[RECOMMENDED]** = missing screen/surface needed for Stitch design.)*

### 2.1 Authentication (`web/src/pages/auth/`)
1. **Login** **[EXISTING]** — `/login` (`Login.tsx`) | Public | Email, Password, Google OAuth button, Forgot Password link, Register link | States: loading, inline error (`suspended`, `email_not_verified`, `google`), validation.
2. **Register** **[EXISTING]** — `/register` (`Register.tsx`) | Public | Display name, Auto-slugified Username, Email, Password, Google OAuth | States: field-level validation, 409 conflict guidance, redirects to `/verify-pending`.
3. **Verify Pending / Verify Email** **[EXISTING]** — `/verify-pending`, `/verify-email` | Public | Resend verification email button, token verification status | States: loading, verified CTA to login, expired/invalid token error.
4. **Forgot / Reset Password** **[EXISTING]** — `/forgot-password`, `/reset-password` | Public | Email input -> Reset link -> New password form | States: generic success (anti-enumeration), expired token error.

### 2.2 Creator Onboarding (`web/src/pages/dashboard/`)
5. **Creator Onboarding Wizard** **[EXISTING]** — `/dashboard/onboarding` (`Onboarding.tsx`) | Authenticated Creator | 3-step skippable wizard: (1) Name, Username, Avatar URL, Bio; (2) Niche (10 types), Country, Language, Primary Goal; (3) Social URLs | Actions: Continue, Back, Skip for now, Finish setup.

### 2.3 Main Dashboard & Page Management (`web/src/pages/dashboard/`)
6. **Overview** **[EXISTING]** — `/dashboard` (`Overview.tsx`) | Creator | Public URL card + Copy + Open, Publish/Hide toggle, Views/7d Views/Clicks/Links/Products stats, 14-day view chart | **Gap**: Add setup checklist, recent enquiries summary, and current plan badge.
7. **My Page** **[EXISTING]** — `/dashboard/my-page` (`MyPage.tsx`) | Creator | Public URL + Media Kit URL + Copy, Quick-action grid (6 shortcuts), Live compact `PublicView` preview, Publish/Unpublish.
8. **Page Editor** **[EXISTING]** — `/dashboard/editor` (`PageEditor.tsx`) | Creator | Collapsible **AI Page Generator** (`AiPageGenerator.tsx`), Display Name, Headline, Bio, Intro, Avatar, WhatsApp, Section Manager (toggle/Up/Down for 7 sections), SEO title/description, Sticky Mobile/Desktop preview | Actions: Generate with AI, Save Draft, Publish/Unpublish, Unsaved-changes badge & `beforeunload` warning.
9. **Legacy Profile Editor & Preview** **[EXISTING]** — `/dashboard/profile` (`ProfileEditor.tsx`), `/dashboard/preview` (`PreviewPublish.tsx`) | Creator | Dedicated profile/UPI/WhatsApp/SEO form & full preview page (consolidated in `PageEditor.tsx`, kept for backwards compatibility).

### 2.4 Themes & Templates
10. **Appearance & Templates** **[EXISTING]** — `/dashboard/appearance` (`Appearance.tsx`) | Creator | 15 template gallery cards (10 creator niches + 5 base), Background (solid/gradient/image), Avatar (size/shape/align), Typography (4 fonts, colors, scale), Buttons (color/text/shape/border/shadow/gap), Product card layout, Section surface, Live sticky preview.

### 2.5 Links, Socials, Content & Products
11. **Links & Social Profiles** **[EXISTING]** — `/dashboard/links` (`LinksManager.tsx`) | Creator | Add/edit/delete/reorder/toggle links, icon selector (15 social platforms + generic), URL validation, click count badge | **Gap**: Expose `description`, `thumbnailUrl`, `isFeatured`, and `startsAt`/`endsAt` schedule fields in the UI form (currently backend-only).
12. **Content Showcase** **[EXISTING]** — `/dashboard/content` (`ContentManager.tsx`) | Creator | Add/delete/toggle YouTube, Instagram, TikTok, Podcast, Spotify, Article, Photography, Portfolio, Music, Post cards.
13. **Products & Monetisation** **[EXISTING]** — `/dashboard/products` (`ProductsManager.tsx`) | Creator | Add/edit/delete/reorder/toggle products | **Gap**: Expose `currency` selector (`INR`, `USD`, `EUR`, `GBP`, etc.), `productType`, and `ctaLabel` in the UI form (currently backend-ready, UI defaults to INR).

### 2.6 Media Kit, Audience, Enquiries, Analytics, QR, Billing, Settings
14. **Media Kit Builder** **[EXISTING]** — `/dashboard/media-kit` (`MediaKit.tsx`) | Creator | Publish toggle, Headline, Summary, Collaboration Email, Past Brands, Dynamic Self-Reported Stats rows, Services/Rates rows, Copy Link, Open Public Media Kit.
15. **Public Media Kit** **[EXISTING]** — `/u/:username/media-kit` (`PublicMediaKit.tsx`) | Public | Print/Download PDF button, Creator header, Niche/Country badges, Self-reported vs Verified stat cards, Packages, Past Brands, Contact Email.
16. **Audience (Enquiries & Subscribers)** **[EXISTING]** — `/dashboard/audience` (`Audience.tsx`) | Creator | Tabs: Enquiries (type badge, sender/company/budget, status dropdown `new`/`read`/`replied`/`archived`, CSV export) & Subscribers (email, name, status badge, CSV export).
17. **Analytics** **[EXISTING]** — `/dashboard/analytics` (`Analytics.tsx`) | Creator | Date-range selector (`7`/`30`/`90` days), 6 KPI stats (Views, Unique Visitors, Link Clicks, Product Clicks, WhatsApp Clicks, CTR + Enquiries), Top Links list, Devices & Browsers breakdown | **Gap**: Add Countries, Referrers, and Daily Views/Clicks chart panels (data already returned by `/api/stats/detailed`).
18. **QR Code & Sharing** **[EXISTING]** — `/dashboard/qr` (`QRCode.tsx`) | Creator | Live QR preview, Foreground/Background color pickers, Download PNG, Download SVG, Copy URL.
19. **Subscription & Billing** **[EXISTING]** — `/dashboard/subscription` (`Subscription.tsx`) | Creator | Free vs Pro plan comparison, India (`₹99/mo`) vs Global (`$5/mo`) toggle, Upgrade button (Razorpay checkout), Cancel at period end, Billing History/Invoices.
20. **Account Settings** **[EXISTING]** — `/dashboard/account` (`Account.tsx`) | Creator | Sign-in identity, Change Password, UI Language (`en`/`hi`/`kn`), Log out, Download Personal Data (`.json`), Danger Zone Account Deletion (`DELETE` + password).

### 2.7 Public Creator Page & Marketing
21. **Public Creator Page** **[EXISTING]** — `/u/:username` (`PublicPage.tsx` + `PublicView.tsx`) | Public | Avatar, Display Name, Bio, Social Icon Row, Link Buttons, Product Cards, WhatsApp CTA, UPI Pay/QR | **Gap**: Render `Content Showcase` section, inline `Enquiry Form` modal, `Newsletter Signup` card, and `Report Page` modal (all backend APIs exist).
22. **Marketing Site** **[EXISTING]** — `marketing/` (`/`, `/features`, `/pricing`, `/contact`, `/about`, `/privacy`, `/terms`) | Public | **Gap**: Align `Pricing.tsx` (`₹299/mo`) to the actual `₹99/mo` India & `$5/mo` Global pricing.

### 2.8 Admin Dashboard (`web/src/pages/admin/`)
23. **Admin Console** **[EXISTING]** — `/admin` (`Overview`), `/admin/creators` (`Users` + suspend/reactivate), `/admin/storefronts`, `/admin/moderation` (Suspended + Drafts), `/admin/billing`, `/admin/analytics`, `/admin/roles` (`Audit Log`) | Admin only | **Gap**: Wire UI tables for `/api/admin/reports` (Abuse Reports), `/api/admin/contact-requests`, and `/api/admin/subscriptions`.

---

## 3. Navigation Structure

- **Creator Desktop Sidebar (`AppShell.tsx`)**: Fixed `240px` left rail grouped into 4 sections (12 items):
  1. *Workspace*: `Overview` (`/dashboard`), `My Page` (`/dashboard/my-page`), `Page Editor` (`/dashboard/editor`)
  2. *Content & Offer*: `Links` (`/dashboard/links`), `Content` (`/dashboard/content`), `Products` (`/dashboard/products`)
  3. *Growth & Brand*: `Audience` (`/dashboard/audience`), `Media Kit` (`/dashboard/media-kit`), `Analytics` (`/dashboard/analytics`), `QR Code` (`/dashboard/qr`)
  4. *Billing & Settings*: `Subscription` (`/dashboard/subscription`), `Settings` (`/dashboard/account`)
  - Bottom footer: `Your page` external link (`/u/:username`) + user avatar/email + Logout icon button.
  - Admin users also see an `Admin console` (`/admin`) link.
- **Top Bar (`AppShell.tsx`)**: Breadcrumb (`BLACKFRAM / <Segment>`) on desktop; hamburger menu + brand on mobile (`< lg`).
- **Mobile Navigation**: Slide-over drawer (`animate-drawer-in`) with `Escape` key & backdrop close, mirroring the full sidebar.
- **Missing Navigation**: User profile dropdown menu in top-right (currently footer-only), and quick "Onboarding" / "Help" link in sidebar.

---

## 4. User Journeys

1. **Registration -> Onboarding**: `/register` -> `/verify-pending` -> click email link (`/verify-email`) -> `/login` -> `/dashboard` -> `/dashboard/onboarding` (3 steps or Skip) -> `/dashboard`.
2. **Onboarding -> AI Page Generation -> Edit -> Publish**: `/dashboard/onboarding` -> `/dashboard/editor` -> click *Generate with AI* -> fill prompt -> *Generate page draft* -> edit/regenerate sections -> *Save as Draft* -> preview Mobile/Desktop -> click *Publish* -> live at `/u/:username`.
3. **Managing Links, Socials, Content & Products**: `/dashboard/links` (add social/custom links, reorder) -> `/dashboard/content` (add YouTube/podcast/portfolio) -> `/dashboard/products` (add product with price/currency/URL) -> auto-reflected on `/u/:username`.
4. **Receiving Enquiries & Leads**: Visitor opens `/u/:username` -> submits enquiry/newsletter *(needs public UI form wired to existing `/api/public/:username/enquiry` & `/subscribe`)* -> creator views in `/dashboard/audience` -> updates status / exports CSV.
5. **Viewing Analytics**: Visitor views `/u/:username` & clicks links/products/WhatsApp -> creator views KPIs, CTR, Top Links, Devices, Browsers in `/dashboard/analytics`.
6. **Upgrading & Managing Subscription**: Free creator hits 3-product or 10-link limit -> goes to `/dashboard/subscription` -> picks `India (₹99)` or `Global ($5)` -> Razorpay checkout -> backend verifies HMAC signature -> Pro unlocked -> manage/cancel or view invoices in `/dashboard/subscription`.
7. **Account Settings**: `/dashboard/account` -> change password (invalidates other sessions), switch language, download `.json` export, or type `DELETE` + password to permanently delete account.

---

## 5. Component Inventory (`web/src/components/ui.tsx` & custom)

- **Existing Primitives**: `Button` (`primary`, `secondary`, `ghost`, `danger`, `subtle`, `link`; `sm`/`md`/`lg`/`icon`), `IconButton`, `Spinner`, `Field`, `Input`, `Textarea`, `Select`, `Panel`, `Card`, `PageHeader`, `SectionHeader`, `Badge` (`muted`, `success`, `warning`, `danger`, `info`), `Stat`, `StatCard`, `Alert`, `Toggle`, `Skeleton`, `EmptyState`, `Dialog`, `Avatar`, `ToastProvider` (`Toast.tsx`), `LinkIcon` (`LinkIcon.tsx`), `PublicView` (`PublicView.tsx`).
- **Missing / Needed Components for Stitch**:
  - `Tabs` (reusable tab bar, currently ad-hoc buttons in `Audience.tsx`)
  - `DropdownMenu` (user profile menu, action menus)
  - `ImageUploader` (drag-and-drop/file picker wired to `POST /api/media/upload`)
  - `Charts` (Bar/Area chart component for 14–90 day views/clicks in `Overview` and `Analytics`)
  - `Tooltip` & `CopyButton` (standardized copy-with-feedback pill)
  - `ConfirmDialog` (standardized destructive confirmation wrapper around `Dialog`)

---

## 6. Responsive Design Inventory

- **Desktop (`>= 1024px` / `lg`)**: Persistent `240px` left sidebar + top breadcrumb bar + 2-column editor/preview split (`PageEditor`, `Appearance`, `MyPage`) with sticky `360px–420px` live preview.
- **Tablet (`640px–1023px`)**: Collapsible drawer navigation; 2-column stat grids (`grid-cols-2`); stacked editor above preview.
- **Mobile (`< 640px`)**: Full-width single-column forms, slide-over nav drawer, `44px+` touch targets on public page buttons, `min-w-0` / `truncate` to prevent horizontal overflow.
- **Mobile-Specific Needs**: Sticky bottom "Save / Publish" action bar in `PageEditor` on mobile so creators don't scroll past long forms; full-screen mobile preview modal/tab instead of side-by-side preview.

---

## 7. Design-to-Code Integration

- **Framework**: React 18.3 + TypeScript 5.6 + Vite 5.4 (`web/` and `marketing/`).
- **Routing**: `react-router-dom` 6.26 (`BrowserRouter` in `web/src/App.tsx`).
- **Styling System**: Tailwind CSS 3.4 + CSS custom properties in [tokens.css](file:///c:/Users/Umesh/OneDrive/Desktop/OpenIQWeb/web/src/styles/tokens.css) mapped in [tailwind.config.js](file:///c:/Users/Umesh/OneDrive/Desktop/OpenIQWeb/web/tailwind.config.js) (**"Ink & Saffron"** palette: `--color-bg: #fbf8f3`, `--color-surface: #f4efe6`, `--color-elevated: #fffdfa`, `--color-text: #17130f`, `--color-accent: #c2410c`, `Fraunces` display + `Inter` sans + `JetBrains Mono`).
- **Component Library**: Custom zero-dependency primitives in `web/src/components/ui.tsx` (no Radix/MUI/Chakra).
- **Recommended Stitch Integration**: Export Stitch designs as clean HTML/Tailwind using semantic token classes (`bg-bg`, `bg-surface`, `bg-elevated`, `text-text`, `text-text-muted`, `bg-accent`, `border-border`), map directly into existing `ui.tsx` primitives and `AppShell.tsx`, and preserve all existing `api.*` calls and Zod-validated payloads.

---

## 8. Missing Design Requirements (Gaps to Design in Stitch)

1. **Public Page Visitor Interactions**: Inline Enquiry modal, Newsletter Consent card, Content Showcase cards, and Report Abuse modal on `/u/:username`.
2. **Image Uploader UI**: Drag-and-drop image upload component wired to `POST /api/media/upload` across Profile, Products, and Appearance.
3. **Enhanced Link & Product Forms**: Expose link description, thumbnail, featured toggle, schedule dates (`startsAt`/`endsAt`), and product currency/type/CTA in `LinksManager` and `ProductsManager`.
4. **Full Analytics Visualizations**: Charts for daily views vs clicks, Countries table, and Referrers table in `Analytics.tsx`.
5. **Admin Queues**: UI tables for Abuse Reports (`/api/admin/reports`), Contact Requests (`/api/admin/contact-requests`), and Subscriptions (`/api/admin/subscriptions`).
6. **Marketing Pricing Alignment**: Update `marketing/Pricing.tsx` from `₹299/mo` to `₹99/mo` (India) & `$5/mo` (Global) and unify brand naming (`OpenIQ` vs `BLACKFRAM` / `Pehchaan`).
