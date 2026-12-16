# OpenIQ — Google Stitch UI/UX Design Brief

Use this brief directly in **Google Stitch** to design the complete UI/UX for **OpenIQ**, an AI-powered Creator & Influencer SaaS platform (Beacons/Linktree-style link-in-bio + media kit + monetisation + analytics).

---

## 1. Product Overview & Brand Direction
- **Product Name**: **OpenIQ** (Creator & Influencer Platform)
- **Target Users**: Content creators & influencers (Instagram, YouTube, Photographers, Artists, Podcasters, Authors, Musicians, Coaches, Affiliate & Digital Creators) globally and in India.
- **Core Value Proposition**: Describe your brand -> AI builds a structured creator page draft -> Customize links, content, products, media kit, & QR code -> Share one fast `/u/<username>` link -> Track analytics & convert brand enquiries.
- **Pricing Tiers**:
  - **Free**: ₹0 / $0 forever (10 links, 3 products, 7-day analytics, platform branding)
  - **Pro**: **₹99/month (India)** and **$5/month (International)** (Unlimited links/products, 90-day analytics, CSV exports, remove branding, premium templates)

---

## 2. Visual Design System (Preserve Existing "Ink & Saffron" Tokens)
Design with a warm, editorial, high-contrast creator aesthetic—avoid generic purple-on-white SaaS boilerplate.
- **Colors**:
  - Page Background: `#fbf8f3` (`bg-bg`)
  - Secondary Surface: `#f4efe6` (`bg-surface`)
  - Elevated Card: `#fffdfa` (`bg-elevated`)
  - Primary Ink: `#17130f` (`text-text`) | Muted Ink: `#6b6156` (`text-text-muted`)
  - Dark Contrast Panel: `#1b1a17` (`bg-ink`) with `#f7f2e9` text
  - Primary Accent: `#c2410c` (`bg-accent`), hover `#a8370a`, soft `#faede3`
  - Hairline Borders: `#e6dccd` (`border-border`)
  - Status: Success `#1f6b45`, Warning `#a65a12`, Danger `#b3261e`, Info `#26467f`
- **Typography**:
  - Display / Headings: `Fraunces` (serif, tight tracking `-0.02em`)
  - Body / UI: `Inter` (sans-serif)
  - Labels / Metrics / URLs: `JetBrains Mono` (`tabular-nums`, uppercase mono kickers)
- **Radii & Elevation**: `10px` inputs/buttons, `16px` cards, `24px` phone frames; crisp `1px` borders with subtle warm shadows.

---

## 3. Information Architecture & Navigation

### Desktop Shell
- **Left Sidebar (`240px` fixed)**:
  - **Workspace**: `Overview`, `My Page`, `Page Editor`
  - **Content & Offer**: `Links`, `Content`, `Products`
  - **Growth & Brand**: `Audience`, `Media Kit`, `Analytics`, `QR Code`
  - **Billing & Settings**: `Subscription`, `Settings`
  - **Footer**: Live public page link (`/u/<username>`) + User Avatar/Email + Logout
- **Top Bar**: Breadcrumb (`OpenIQ / <Current Page>`) + Quick Publish Status Pill + User Profile Menu.
- **Mobile (`< 1024px`)**: Top header with hamburger -> Slide-over navigation drawer; sticky bottom Save/Publish bar on editor screens.

---

## 4. Screens to Design (Complete Set)

### Group A: Marketing & Auth
1. **Marketing Landing, Features, Pricing & Contact**: Hero with live creator phone mockup, feature bento grid, regional pricing toggle (**India ₹99/mo** vs **Global $5/mo**), FAQ, Contact form.
2. **Auth Screens (`/login`, `/register`, `/verify-pending`, `/forgot-password`, `/reset-password`)**: Split or centered clean card with Google OAuth button, inline field validation, password visibility toggle.

### Group B: Creator Onboarding & AI Generator
3. **3-Step Onboarding (`/dashboard/onboarding`)**: Step 1 (Name, Username, Photo Upload, Bio) -> Step 2 (10 Creator Niche cards, Country, Language, Primary Goal) -> Step 3 (Main Social Handles) with persistent **Skip for now** button.
4. **AI Page Generator (`PageEditor` drawer/panel)**: Prompt inputs (identity, niche, audience, content, products, socials, goal) + remaining daily quota badge -> Editable structured draft output (Headline, Bio, SEO, Links, Products) with per-section **Regenerate** buttons + **Save as Draft** + manual fallback state.

### Group C: Page Builder, Themes & Public Storefront
5. **Overview (`/dashboard`)**: Hero dark-ink card with `/u/username` + Copy + Open + Live/Draft badge, Setup Checklist (if incomplete), 4 KPI cards (Views, Unique Visitors, Clicks, Enquiries), 14-day Views/Clicks chart.
6. **My Page (`/dashboard/my-page`)**: Shareable URLs (`/u/username` + `/u/username/media-kit`), 6 quick-action tiles, embedded Mobile Live Preview.
7. **Page Editor (`/dashboard/editor`)**: Left column (Header/Copy, Section Manager with toggle + Up/Down reorder for 7 sections, SEO metadata) + Right sticky column (**Mobile / Desktop** preview toggle, Save status badge, Save Draft + Publish/Unpublish).
8. **Themes & Templates (`/dashboard/appearance`)**: Gallery of **15 templates** (10 creator niches: Minimal, Instagram, YouTube, Photographer, Artist, Podcaster, Author, Musician, Coach, Affiliate + 5 presets) + Background/Typography/Button/Card controls + Live sticky preview.
9. **Public Creator Page (`/u/:username`)**: Mobile-first `max-w-xl` canvas rendering Avatar, Headline, Bio, Social Icon Row (15 platforms), Featured & Standard Links, **Content Showcase cards**, **Multi-currency Product cards**, WhatsApp CTA, UPI Pay/QR (optional), **Newsletter Consent signup**, **Enquiry Modal trigger**, and subtle **Report Page** footer link.

### Group D: Content, Offer, Audience & Growth
10. **Links (`/dashboard/links`)**: Add/Edit form with Title, URL, Platform Icon picker (15 platforms), Description, Thumbnail Upload, Featured toggle, Schedule (`Starts At` / `Ends At`), drag/arrow reorder list with click counts.
11. **Content Showcase (`/dashboard/content`)**: Type selector (YouTube, Instagram, TikTok, Podcast, Spotify, Article, Photography, Portfolio, Music, Post), Title, URL, Thumbnail Upload, Visibility toggle.
12. **Products (`/dashboard/products`)**: Product Type selector (Ebook, Digital, Affiliate, Merch, Course, Coaching, Consultation, Service), Title, Description, Image Upload, Price + **Currency Selector (`INR`, `USD`, `EUR`, `GBP`, `CAD`, `AUD`)**, Custom CTA Label, Destination URL.
13. **Audience (`/dashboard/audience`)**: Tabbed **Enquiries** (inbox with status filter `new`/`read`/`replied`/`archived`, company/budget tags, CSV Export) and **Subscribers** (consent badge, status, CSV Export).
14. **Media Kit (`/dashboard/media-kit` & `/u/:username/media-kit`)**: Builder for Headline, Summary, Collaboration Email, Past Brands, Self-Reported vs Verified Stat cards, Service Packages/Rates, Publish toggle, and clean **Print / Download PDF** public view.
15. **Analytics (`/dashboard/analytics`)**: `7d / 30d / 90d` range selector (with Pro badge on 30d/90d), 6 KPIs (Views, Unique Visitors, Link Clicks, Product Clicks, WhatsApp Clicks, CTR), Views vs Clicks area chart, Top Links, Devices, Browsers, Countries, and Referrers tables.
16. **QR Code (`/dashboard/qr`)**: Live high-contrast QR preview for `/u/<username>`, Foreground/Background color pickers, Download PNG & SVG buttons, Copy URL.

### Group E: Billing, Settings & Admin
17. **Subscription (`/dashboard/subscription`)**: Current Plan badge, Free vs Pro cards with **India (₹99/mo)** / **Global ($5/mo)** switch, Razorpay Checkout trigger, Cancel at period end, Invoices table.
18. **Settings (`/dashboard/account`)**: Identity card, Change Password, Language selector (`English`, `हिन्दी`, `ಕನ್ನಡ`), **Download Data Export (.json)**, Danger Zone **Delete Account** (`DELETE` + password confirmation).
19. **Admin Console (`/admin/*`)**: Platform Overview, Creators & Users (search, suspend/reactivate), Storefronts, **Abuse Reports queue**, **Contact Requests**, **Subscriptions**, Platform Analytics, Audit Log.

---

## 5. UX States & Technical Constraints
- Every data screen must include **Loading** (skeleton), **Empty** (illustration/message + primary CTA), **Error** (inline alert + retry), and **Populated** states.
- Target implementation is **React 18 + TypeScript + Tailwind CSS 3** (`web/src/components/ui.tsx`), so design all components using clean, modular Tailwind-compatible layouts and accessible `44px+` mobile tap targets.
