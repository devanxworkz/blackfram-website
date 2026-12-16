# 06 — User Experience (UX) Audit

Evaluated across the three core SaaS personas based on the actual routes, components, and flows in `web/` and `marketing/`.

---

## Persona 1: New Customer Registering for the First Time
**Flow:** Marketing `Landing` / `Pricing` -> `/register` -> `/verify-pending` -> `/verify-email` -> `/login` -> `/dashboard`

### Pain Points & Friction
1. **Broken Pricing-to-Signup Continuity**: Clicking "Start with Pro" on `marketing/src/pages/marketing/Pricing.tsx` navigates to `/register?plan=pro`, but `web/src/pages/auth/Register.tsx` completely ignores the `plan` query parameter. There is no plan acknowledgment or checkout.
2. **Email Verification Dead-End Risk**: Registration creates the account in `profiles` (`is_published = false`), sends a verification email, and redirects to `/verify-pending` without logging the user in. If SMTP/Resend fails or lands in spam, the user cannot access `/dashboard` at all.
3. **No Guided Onboarding**: After verifying and logging in, the user lands on `Overview.tsx` with `0` links, `0` products, and an unpublished (`Draft`) page. There is no 3-step onboarding wizard (e.g., *1. Add bio & avatar -> 2. Add first link -> 3. Publish*).
4. **Inconsistent Brand Identity**: Marketing & public pages say **BLACKFRAM**, while `package.json`, `README.md`, and cookies say **Pehchaan**.

---

## Persona 2: Creator Managing Their Public Link-in-Bio Page
**Flow:** `Overview` -> `Profile` -> `Links` -> `Products` -> `Appearance` -> `Preview & publish`

### Pain Points & Friction
1. **No Image Upload**: In `ProfileEditor.tsx`, `ProductsManager.tsx`, and `Appearance.tsx`, creators must paste raw `https://...` image URLs for their avatar, product thumbnails, UPI QR code, and background image. Most non-technical creators expect a file picker/drag-and-drop uploader.
2. **No QR Code Generator for Their Page**: Creators cannot generate or download a QR code pointing to `/u/<username>` (essential for offline/Instagram/storefront sharing).
3. **Split Customization UX**: Legacy `theme` (`classic` / `grid` / `feature` layout) and newer `appearance` (`templates`, colors, buttons) are edited separately, which can confuse users about what controls what.
4. **India-Locked Assumptions**:
   - `ProductsManager.tsx` forces all prices into INR (`₹`, `pricePaise`). International creators cannot list products in USD/EUR.
   - `PublicView.tsx` treats WhatsApp and UPI as primary profile features without a toggle or international payment alternatives.
5. **Incomplete Analytics**: `Overview.tsx` shows total views and total link clicks, but creators cannot see:
   - Which country/city or device their visitors came from.
   - Which referrer (Instagram, YouTube, X) drove traffic.
   - How many people clicked their WhatsApp button or individual products.
6. **Hardcoded Branding Badge**: `PublicView.tsx` always shows the `BLACKFRAM` footer badge with no way to hide it (even though `Pricing.tsx` advertises "Remove BLACKFRAM badge").

---

## Persona 3: Paying Customer Managing Their Subscription
**Flow:** `Account` (`web/src/pages/dashboard/Account.tsx`) or `Pricing`

### Pain Points & Gaps
1. **Zero Billing UI in Dashboard**: `Account.tsx` only contains:
   - Sign-in details (email + role)
   - Change password
   - Language selector (`English`, `हिन्दी`, `ಕನ್ನಡ` — where Hindi and Kannada are largely untranslated inside the dashboard)
   - Log out
2. **No Plan Status, Upgrade Button, or Invoices**: A user has no way to see what plan they are on, upgrade to Pro (`₹99/mo` or `$5/mo`), update a card/UPI mandate, download a GST/tax invoice, or cancel.
3. **No Self-Serve Account Deletion or Data Export**: Users cannot delete their account or export their links/analytics; they must contact support manually.
4. **No In-App Support Link**: There is no help/support widget or link from the creator dashboard to `/contact`.

---

## Public Profile Visitor Experience (`/u/:username`)
- **Strengths**: Clean mobile-first layout, fast visual hierarchy, automatic social icon row, automatic WCAG text contrast adjustment (`ensureContrastAll`), and direct WhatsApp/UPI actions.
- **Weaknesses**:
  - **Broken Social Link Previews**: Because `PublicPage.tsx` renders client-side only, sharing `domain.com/u/creator` on WhatsApp, Instagram, or X will show generic site metadata instead of the creator's name, bio, and avatar.
  - **No "Report Page" Button**: Visitors cannot report spam/scam pages.
