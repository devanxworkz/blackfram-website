# 02 — Feature Gap Analysis

Comparing the existing codebase against the **OpenIQWeb Creator SaaS** requirements.

| Area | Existing State | Gap to Target SaaS |
|---|---|---|
| **Multi-User & Account** | Auth, verification, reset, Google OAuth, change password work. | Missing **account deletion**, **personal data export (JSON/CSV)**, and 3-account tenant-isolation test coverage. |
| **Creator Onboarding** | Signup auto-creates blank profile; lands on Overview. | Missing **guided onboarding** (category/niche, country, language, primary goal, social handles, skippable steps). |
| **AI Creator Page Generator** | None. | Missing **server-side AI generator** (structured JSON + Zod validation, usage/cost limits, draft saving, section regeneration, manual fallback). |
| **Page Builder & Editor** | Separate `ProfileEditor`, `LinksManager`, `ProductsManager`, `Appearance`, `PreviewPublish`. | Missing unified **section management** (add/remove/reorder/show-hide sections), **desktop + mobile preview toggle**, unsaved-change warnings, and **My Page** overview. |
| **Creator Themes & Templates** | 6 generic appearance templates + 3 legacy layouts. | Need **10 creator-category templates** (Minimal, Instagram, YouTube, Photographer, Artist, Podcaster, Author, Musician, Coach, Affiliate) preserving content on switch. |
| **Links & Social Media** | Title, URL, icon, active, position, click_count. | Missing **link description**, **thumbnail**, **featured flag**, **scheduled links** (optional Pro), and expanded 15-platform social icons (`TikTok`, `Threads`, `Snapchat`, `Twitch`, `Spotify`, `Apple Music`, `Telegram`, `Discord`, etc.). |
| **Content Showcase** | None. | Missing dedicated **Content Showcase** (`content_items` table) for YouTube, Instagram, TikTok, Podcast, Spotify, Articles, Portfolio, Music, Featured posts. |
| **Products & Monetisation** | Basic products with `price_paise` hardcoded to `INR` (`formatINR`). | Need **product category/type**, **custom CTA label**, **multi-currency** (`INR`, `USD`, `EUR`, `GBP`, etc.) without hardcoding INR. |
| **Enquiries & Audience Leads** | Only platform-wide `/api/contact`. | Missing **creator-level enquiry/collaboration form** on `/u/:username`, **Enquiry dashboard** (status, details, CSV export), and **Audience newsletter subscribers** (consent, unsubscribe, CSV export). |
| **Creator Media Kit** | None. | Missing **Media Kit** builder, public `/u/:username/media-kit` view, manual-vs-verified stats labeling, services/packages, and printable/downloadable PDF. |
| **Analytics** | `page_views` (path, referrer) + `links.click_count`. | Missing **unique visitors** (privacy-safe hash), **product clicks**, **WhatsApp clicks**, **enquiry counts**, **device/browser/country**, **CTR**, **top links**, **date-range comparisons**, and timezone support. |
| **Public Pages, SEO & QR** | Client-side `document.title` only; no QR generator; no sitemap. | Missing **server-side OpenGraph/meta injection** for crawlers, **QR code generator** (SVG/PNG download), share sheet, and dynamic sitemap. |
| **Dashboard Navigation** | 7 creator items (`Overview`, `Profile`, `Links`, `Products`, `Appearance`, `Preview`, `Account`). | Reorganize into the 12-item creator navigation (`Overview`, `My Page`, `Page Editor`, `Links`, `Content`, `Products`, `Audience`, `Media Kit`, `Analytics`, `QR Code`, `Subscription`, `Settings`). |
| **Subscriptions & Razorpay** | None (`AdminBilling` says disabled; `Pricing.tsx` is UI-only). | Missing `plans`, `subscriptions`, `billing_events`, Razorpay test-mode checkout, signature/webhook verification, server-side plan gating, invoices/receipts. |
| **Admin Dashboard** | Users, Storefronts, Moderation, Analytics, Audit work; 4 routes are placeholders. | Wire **Reported pages** queue and **Support/Contact requests** viewer; ensure all visible admin links work cleanly. |
| **Media Storage** | URL-only inputs (`httpUrl`). | Add **storage abstraction** (validated upload endpoint + local/S3-R2-Cloudinary provider, MIME/size checks, no fake uploads when unconfigured). |
