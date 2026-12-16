# 07 — Missing Features & Required Improvements

Grouped by commercial necessity for launching a global + Indian Linktree-style SaaS at **$5/month (International)** and **₹99/month (India)**.

---

## 1. Completely Missing (Must-Build for Commercial Launch)

### Billing, Pricing & Payments
- **Payment Gateway Integration**:
  - **India (`₹99/month`)**: Razorpay Subscriptions / UPI Autopay / Cards (or Cashfree).
  - **International (`$5/month`)**: Stripe Subscriptions (or Paddle/LemonSqueezy as Merchant of Record to simplify global VAT/sales tax).
- **Geo-Pricing & Currency Engine**: Country detection (with billing-country confirmation) to serve `INR` (`₹99/mo`) vs `USD` (`$5/mo`) consistently across marketing, checkout, and dashboard.
- **Subscription Lifecycle & Webhooks**: `plans` & `subscriptions` DB tables, idempotent webhook handlers, renewal/grace-period/cancellation/refund handling, and automatic downgrade on expiration.
- **Plan Enforcement Middleware**: Backend enforcement of Free vs Pro limits (e.g., max links, max products, analytics retention window, badge removal, custom themes/domains).
- **Billing Portal & Invoicing**: Self-serve upgrade/downgrade/cancel UI in `Account.tsx`, downloadable PDF invoices, and GST/VAT tax calculation.

### Core Link-in-Bio Product Gaps
- **Media Upload & Storage**: Direct image upload (S3 / Cloudflare R2 / Cloudinary) with file-type/size validation and image optimization for avatars, product thumbnails, and backgrounds.
- **QR Code Generator**: Built-in downloadable QR code (PNG/SVG) for `/u/<username>` and UPI.
- **Server-Side OpenGraph / SEO Tags**: Dynamic HTML `<meta>` injection (SSR or edge middleware) for `/u/:username` so social shares on WhatsApp/Instagram/X show the creator's title, bio, and avatar.
- **Self-Serve Account Deletion & Data Export**: Required for GDPR (EU/global) and India DPDP Act compliance.

---

## 2. Features Requiring Major Improvement

| Feature | Current State | Required Improvement |
|---|---|---|
| **Analytics** | Total views, 7d views, 14d UTC series, link `click_count` only | Track product clicks & WhatsApp clicks; capture device/OS/browser, country (privacy-safe), referrer breakdown, and creator-timezone grouping; enforce 7d vs 90d plan gating. |
| **Products Currency** | Hardcoded `INR` (`price_paise` + `formatINR`) | Support creator-selectable currency (`INR`, `USD`, `EUR`, `GBP`, etc.) using existing `products.currency` column. |
| **Security (CSRF & Rate Limiting)** | No CSRF protection with `SameSite=None`; in-memory rate limits | Add CSRF token or same-origin proxy architecture; move rate limiting to Redis/Upstash; rate-limit public view/click endpoints. |
| **Admin Console** | 4 routes are `AdminPlanned` placeholders | Implement `/admin/content` (link/product moderation), `/admin/themes`, `/admin/announcements`, `/admin/settings`, and a user-facing "Report page" queue. |
| **i18n** | `hi`/`kn` only partially cover marketing/public strings | Complete dashboard translations or cleanly scope supported languages before launch. |
| **Database Health & RLS** | `/api/health` doesn't check DB; `rejectUnauthorized: false`; unused RLS | Add `SELECT 1` to `/api/health`, enforce TLS cert verification, and either wire `app.user_id` per transaction or document service-layer isolation. |

---

## 3. High-Value Commercial Differentiators (Phase 2)
- **Link Scheduling** (`starts_at` / `ends_at` timestamps on links).
- **Custom Domains** (`links.creator.com` via CNAME + automated TLS).
- **Creator Lead Capture / Email Signup Block** (collect visitor emails/leads directly on `/u/:username` with CSV export).
- **Rich Embeds** (YouTube, Spotify, Instagram Reels preview cards).
- **Team / Agency Seats** (multi-user access per tenant).
