# 09 — Payment Integration Status

## Architecture Implemented
- **Database**: `plans` (`free`, `pro`), `subscriptions`, `billing_events` (unique `(provider, event_id)` for idempotency), and `billing_invoices` (`server/migrations/013_billing_subscriptions.sql`).
- **Pricing**:
  - **Free**: ₹0 / $0 — 10 links, 3 products, 7-day analytics, platform branding.
  - **Pro (India)**: ₹99/month (`9900` paise).
  - **Pro (International)**: $5/month (`500` cents) — gated behind `RAZORPAY_INTL_ENABLED=true`.
- **Security**:
  - Checkout orders created server-side via Razorpay Orders API (`POST /api/billing/checkout`).
  - Payment verification checks `HMAC-SHA256(orderId + "|" + paymentId, RAZORPAY_KEY_SECRET)` via `timingSafeEqual` (`POST /api/billing/verify`).
  - Webhooks verify `X-Razorpay-Signature` with `HMAC-SHA256(rawBody, RAZORPAY_WEBHOOK_SECRET)` (`POST /api/billing/webhook`) and deduplicate via `billing_events`.
  - Server-side plan enforcement on `createLink`, `createProduct`, and `GET /api/stats/detailed`.

## External Blockers (Credentials & Approval Required)
1. **Razorpay Test/Live Credentials Missing**: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` are not yet set in `server/.env`. Until set, `/api/billing/checkout` returns `503 billing_not_configured` and `Subscription.tsx` disables the upgrade button.
2. **International USD ($5/mo) Approval**: Requires Razorpay international payments & USD settlement approval on your merchant account; once approved, set `RAZORPAY_INTL_ENABLED=true`.
3. **Razorpay Checkout JS SDK**: Add `<script src="https://checkout.razorpay.com/v1/checkout.js"></script>` to `web/index.html` when ready to open the live/test Razorpay modal in the browser.
