# 04 — Payment, Subscription & Global Readiness Audit

## 1. Executive Summary
**Commercial payment & subscription support is 0% implemented.**
While the marketing site ([Pricing.tsx](file:///c:/Users/Umesh/OneDrive/Desktop/OpenIQWeb/marketing/src/pages/marketing/Pricing.tsx)) advertises a Free (`₹0`) and Pro (`₹299/month`) tier, the backend, database, and creator dashboard have **no billing system, no plan enforcement, and no payment gateway**. The admin billing page ([AdminBilling.tsx](file:///c:/Users/Umesh/OneDrive/Desktop/OpenIQWeb/web/src/pages/admin/AdminBilling.tsx)) explicitly confirms: *"BLACKFRAM does not currently collect payments. Every creator is on the single free plan."*

> Note: The existing `upi_id` and `upi_qr_url` fields are **creator-to-visitor** payment links (`upi://pay?...`) on public pages, not SaaS subscription billing for the platform.

---

## 2. Subscription & Pricing Requirements Gap Analysis

Target pricing model:
- **India:** `₹99/month` (INR)
- **International:** `$5/month` (USD)

| Requirement | Current Status | Evidence / Technical Gap |
|---|---|---|
| **Country-based pricing (India vs International)** | **NOT IMPLEMENTED** | No geo-IP detection, no billing country selector, no price matrix. `Pricing.tsx` hardcodes `₹0` and `₹299`. |
| **INR and USD currencies** | **NOT IMPLEMENTED** | `Pricing.tsx` says *"Prices in rupees"*. `products.price_paise` and `formatINR()` in `web/src/lib/format.ts` are INR-only. |
| **Monthly subscriptions** | **NOT IMPLEMENTED** | No `plans`, `subscriptions`, or `billing_customers` tables in `server/migrations/`. |
| **Payment gateways (Stripe / Razorpay / etc.)** | **NOT IMPLEMENTED** | Zero payment SDKs in `package.json`; zero gateway keys in `server/src/config.ts`. |
| **Recurring payments & renewals** | **NOT IMPLEMENTED** | No subscription lifecycle state machine (`trialing`, `active`, `past_due`, `canceled`, `expired`). |
| **Failed payment handling (dunning)** | **NOT IMPLEMENTED** | No grace period, retry tracking, or account downgrade logic. |
| **Payment confirmation & webhooks** | **NOT IMPLEMENTED** | No `/api/webhooks/stripe` or `/api/webhooks/razorpay` endpoint, no signature verification, no idempotency log. |
| **Cancellation, upgrades & downgrades** | **NOT IMPLEMENTED** | No customer billing portal or self-serve plan change UI in `Account.tsx`. |
| **Refund handling** | **NOT IMPLEMENTED** | No admin or automated refund workflow. |
| **Free trial** | **NOT IMPLEMENTED** | No `trial_ends_at` column or trial gating. |
| **Invoice generation** | **NOT IMPLEMENTED** | No PDF/HTML invoice generation or billing history table. |
| **Tax / GST handling** | **NOT IMPLEMENTED** | No GSTIN capture, SAC code, VAT/sales tax calculation, or tax-inclusive/exclusive breakdown. |
| **Subscription expiration & access control** | **NOT IMPLEMENTED** | No middleware or service checks restricting Pro features (link limits, product limits, analytics window, badge removal). |

---

## 3. Global & India Readiness Assessment

| Dimension | Current Readiness | Findings |
|---|---|---|
| **Indian users** | **HIGH (for MVP)** | Built specifically for India: UPI deep links (`upi://pay`), WhatsApp (`wa.me`), INR formatting (`₹`), and `hi`/`kn` i18n scaffolding. |
| **International users** | **LOW** | Copy, pricing (`₹299`), product pricing (`price_paise` + `formatINR`), and UPI-centric CTAs are India-locked. Global users cannot price products in USD/EUR/GBP. |
| **Time zones** | **POOR** | Analytics (`getOwnerStats` in `analytics.ts`) groups `page_views` by DB server date (`created_at::date` in UTC) rather than creator's local timezone. |
| **International mobile devices** | **MODERATE** | Mobile-first Tailwind CSS layout works across viewports, though UPI deep links (`upi://pay`) only work on Indian banking apps and should be hidden or optional for non-Indian creators. |
| **Global website performance** | **LOW–MODERATE** | Single Render backend (`web/vercel.json`) with no edge/CDN caching for `GET /api/public/:username` and no SSR for `/u/:username`. |
| **Privacy & data protection (GDPR / India DPDP)** | **NOT READY** | No cookie consent banner, no self-serve data export, no account deletion, and marketing legal pages are static without operational data-subject workflows. |
