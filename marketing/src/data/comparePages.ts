export interface ComparisonRow {
  feature: string;
  blackfram: string;
  competitor: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface ComparePageSpec {
  slug: string;
  competitorName: string;
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  h1: string;
  quickAnswer: string;
  rows: ComparisonRow[];
  whenToChooseCompetitor: string[];
  faqs: FaqItem[];
}

export const COMPARE_PAGES: ComparePageSpec[] = [
  {
    slug: 'linktree-alternative',
    competitorName: 'Linktree',
    seoTitle: 'Best Free Linktree Alternative in India (2026) | BLACKFRAM',
    seoDescription:
      'Compare BLACKFRAM vs Linktree: get a free creator storefront, UPI & WhatsApp checkout, and live Media Kit instead of paying extra for basic selling.',
    eyebrow: 'Compare · Linktree Alternative',
    h1: 'Best Free Linktree Alternative for Creators & Indian Storefronts (2026)',
    quickAnswer:
      'BLACKFRAM is the best free Linktree alternative for creators who want more than a list of links. Unlike Linktree’s free tier—which lacks a digital product storefront, native India UPI support, and a shareable Media Kit—BLACKFRAM gives you a link-in-bio page, product showcase, and brand enquiry inbox free, with Pro starting at ₹199/month ($9/mo globally).',
    rows: [
      { feature: 'Free Forever Plan', blackfram: 'Yes (₹0 / $0)', competitor: 'Yes ($0, links only)' },
      { feature: 'Pro Monthly Price', blackfram: '₹199/mo India · $9/mo Global', competitor: '$5–$24/mo (USD billing)' },
      { feature: 'Platform Transaction Fee', blackfram: '0% on BLACKFRAM', competitor: '9%–12% on Starter/Free commerce' },
      { feature: 'Storefront & Digital Products', blackfram: 'Built-in (3 free, unlimited Pro)', competitor: 'Limited on free; paid tiers for full shop' },
      { feature: 'India UPI & WhatsApp Checkout', blackfram: 'Native UPI QR/ID & WhatsApp orders', competitor: 'No native UPI or WhatsApp order flow' },
      { feature: 'Live Creator Media Kit', blackfram: 'Built-in + PDF export (Pro)', competitor: 'Not included' },
    ],
    whenToChooseCompetitor: [
      'You only need a simple list of external URLs and never plan to sell products or take brand enquiries.',
      'Your workflow depends on a specific Linktree App Marketplace integration such as Mailchimp or TikTok embed.',
      'Your team already manages multiple Linktree profiles inside an enterprise social media suite.',
    ],
    faqs: [
      {
        q: 'Is BLACKFRAM really free to start compared to Linktree?',
        a: 'Yes. BLACKFRAM’s Free Forever plan includes up to 10 links, 3 digital or physical products, AI page generation, 7-day analytics, and a brand enquiry form at ₹0/$0.',
      },
      {
        q: 'Does BLACKFRAM charge a transaction fee on Linktree-style storefronts?',
        a: 'No. BLACKFRAM charges 0% platform commission on your sales. You link directly to your UPI ID, WhatsApp, or checkout URL without a middleman cut.',
      },
      {
        q: 'Can Indian creators accept UPI payments on BLACKFRAM?',
        a: 'Yes. Creators can display a native UPI pay link and QR code alongside WhatsApp order buttons, making it easy for Indian followers to pay without international cards.',
      },
      {
        q: 'How do I switch from Linktree to BLACKFRAM?',
        a: 'Claim your handle at app.blackfram.com/register, paste your bio and niche into the AI Page Generator, and replace your Linktree URL in your Instagram or YouTube bio in under two minutes.',
      },
      {
        q: 'Does BLACKFRAM include a Media Kit for brand deals?',
        a: 'Yes. BLACKFRAM includes a live shareable Media Kit page (/u/handle/media-kit) and structured Brand Enquiry inbox so sponsors can review your stats and pitch you directly.',
      },
    ],
  },
  {
    slug: 'stan-store-alternative',
    competitorName: 'Stan Store',
    seoTitle: 'Free & Affordable Stan Store Alternative (2026) | BLACKFRAM',
    seoDescription:
      'Stan Store costs $29/month with no free plan. Compare BLACKFRAM: Free Forever tier, ₹199/mo ($9/mo) Pro, India UPI, and live Media Kit.',
    eyebrow: 'Compare · Stan Store Alternative',
    h1: 'Best Free & Affordable Stan Store Alternative in 2026',
    quickAnswer:
      'Stan Store charges $29/month with no free plan and lacks native India UPI checkout. BLACKFRAM is a lighter, more affordable Stan Store alternative: start free forever at ₹0/$0 with links, 3 products, and brand enquiries, or upgrade to BLACKFRAM Pro at ₹199/month ($9/month internationally) for unlimited products, Media Kit, and UPI QR.',
    rows: [
      { feature: 'Free Forever Plan', blackfram: 'Yes (₹0 / $0)', competitor: 'No (14-day trial only)' },
      { feature: 'Monthly Price', blackfram: '₹199/mo India · $9/mo Global', competitor: '$29/mo Creator · $99/mo Creator Pro' },
      { feature: 'Platform Transaction Fee', blackfram: '0% on BLACKFRAM', competitor: '0% (payment processor fees apply)' },
      { feature: 'Storefront & Digital Products', blackfram: 'Digital, coaching, physical & categories', competitor: 'Digital downloads, calendar & courses' },
      { feature: 'India UPI & WhatsApp Checkout', blackfram: 'Native UPI ID/QR & WhatsApp flow', competitor: 'Stripe / PayPal only (no UPI)' },
      { feature: 'Live Creator Media Kit', blackfram: 'Included + PDF export (Pro)', competitor: 'Not included' },
    ],
    whenToChooseCompetitor: [
      'You are earning $1,000+/month in USD and want built-in native calendar booking plus multi-step email funnels in one tool.',
      'You exclusively sell to US/European buyers via Stripe and Apple Pay and do not need INR or UPI.',
      'You want hosted video course modules inside the same dashboard without linking out.',
    ],
    faqs: [
      {
        q: 'Why is BLACKFRAM much cheaper than Stan Store?',
        a: 'Stan Store starts at $29/month (~₹2,450/month) with no free tier. BLACKFRAM offers a Free Forever plan and prices Pro at ₹199/month in India ($9/month globally) so new and growing creators keep their profit.',
      },
      {
        q: 'Does Stan Store have a free plan?',
        a: 'No. Stan Store only offers a 14-day free trial and requires a paid subscription afterward. BLACKFRAM lets you publish and keep your page live for free indefinitely.',
      },
      {
        q: 'Can I sell digital products and 1:1 coaching on BLACKFRAM?',
        a: 'Yes. You can list ebooks, presets, templates, coaching sessions, and physical products organized by custom categories.',
      },
      {
        q: 'Which is better for Indian creators: Stan Store or BLACKFRAM?',
        a: 'BLACKFRAM is built for Indian creators with INR pricing, native UPI payment links/QR codes, and WhatsApp order flows—none of which Stan Store supports natively.',
      },
      {
        q: 'Can I switch later without losing my audience?',
        a: 'Yes. Your BLACKFRAM page lives at blackfram.com/u/yourname (or app.blackfram.com/u/yourname), and you can export your subscriber and enquiry lists anytime.',
      },
    ],
  },
  {
    slug: 'gumroad-alternative-india',
    competitorName: 'Gumroad',
    seoTitle: 'Best Gumroad Alternative in India with UPI (2026) | BLACKFRAM',
    seoDescription:
      'Escape Gumroad’s 10% + $0.50 per-sale fees and $100 payout minimums. Compare BLACKFRAM with native India UPI, WhatsApp, and 0% platform cut.',
    eyebrow: 'Compare · Gumroad Alternative India',
    h1: 'Best Gumroad Alternative in India with UPI & 0% Platform Fees (2026)',
    quickAnswer:
      'Gumroad charges 10% plus $0.50 per sale (~₹44 fixed fee) on every direct transaction and requires USD payouts. BLACKFRAM is a fast Gumroad alternative for Indian creators: combine your link-in-bio, categorized product storefront, native UPI & WhatsApp checkout, and Media Kit at ₹0 free or ₹199/month Pro with 0% BLACKFRAM commission.',
    rows: [
      { feature: 'Free Forever Plan', blackfram: 'Yes (₹0 / $0)', competitor: 'Yes ($0 monthly, per-sale fee)' },
      { feature: 'Monthly Price', blackfram: '₹199/mo India · $9/mo Global', competitor: '$0/mo' },
      { feature: 'Transaction Fee per Sale', blackfram: '0% BLACKFRAM fee', competitor: '10% + $0.50 (~₹44) per direct sale' },
      { feature: 'Storefront & Link-in-Bio', blackfram: 'Full bio + storefront + categories', competitor: 'Product store only (basic profile)' },
      { feature: 'India UPI & WhatsApp Checkout', blackfram: 'Native UPI ID/QR & WhatsApp CTA', competitor: 'No native India UPI' },
      { feature: 'Live Creator Media Kit', blackfram: 'Built-in + Brand Enquiry inbox', competitor: 'Not included' },
    ],
    whenToChooseCompetitor: [
      'You rely on Gumroad Discover marketplace search traffic (where Gumroad takes 30% on marketplace-sourced sales).',
      'You want Gumroad to act as Merchant of Record handling global VAT/GST on international digital downloads.',
      'You sell primarily to US/EU buyers paying with international credit cards and prefer automated license keys.',
    ],
    faqs: [
      {
        q: 'How much does Gumroad actually charge Indian creators?',
        a: 'On direct sales via your own Instagram bio link, Gumroad takes 10% plus $0.50 per transaction on top of currency conversion costs. On a ₹299 ebook, that fixed + percentage fee takes a huge bite out of your margin.',
      },
      {
        q: 'How does BLACKFRAM handle payments in India?',
        a: 'BLACKFRAM lets you attach your UPI ID and QR code for instant zero-fee direct payments, or route buyers straight to WhatsApp or your preferred Razorpay/checkout link.',
      },
      {
        q: 'Can I sell multiple types of products like presets, PDFs, or cakes?',
        a: 'Yes. You can create custom product categories (such as Presets, Ebooks, or Custom Orders) and let visitors filter your storefront cleanly.',
      },
      {
        q: 'Is BLACKFRAM also a link-in-bio page?',
        a: 'Yes. Unlike Gumroad, BLACKFRAM replaces your Linktree too—housing your social profiles, featured links, products, newsletter signup, and brand enquiry form in one link.',
      },
      {
        q: 'What if I also have international buyers?',
        a: 'Every product supports multi-currency display (INR, USD, EUR, GBP, CAD, AUD) and links to any checkout URL you choose.',
      },
    ],
  },
  {
    slug: 'bento-alternative',
    competitorName: 'Bento.me',
    seoTitle: 'Best Bento.me Alternative After Shutdown (2026) | BLACKFRAM',
    seoDescription:
      'Bento.me shut down on February 13, 2026. Move to BLACKFRAM for a clean, minimal creator page with storefront, Media Kit, and AI page builder.',
    eyebrow: 'Compare · Bento.me Alternative',
    h1: 'Best Bento.me Alternative in 2026 (With Storefront & Media Kit)',
    quickAnswer:
      'With Bento.me shutting down on February 13, 2026, creators need a clean, minimal home that won’t disappear. BLACKFRAM gives displaced Bento.me users a fast, distraction-free link page with 15 editorial templates, an AI Page Generator, a product storefront, and a live Media Kit—free forever at ₹0/$0.',
    rows: [
      { feature: 'Status in 2026', blackfram: 'Active & growing', competitor: 'Shut down (Feb 13, 2026)' },
      { feature: 'Free Forever Plan', blackfram: 'Yes (₹0 / $0)', competitor: 'Discontinued' },
      { feature: 'Pro Monthly Price', blackfram: '₹199/mo India · $9/mo Global', competitor: 'N/A' },
      { feature: 'Transaction Fee', blackfram: '0% on BLACKFRAM', competitor: 'N/A' },
      { feature: 'Storefront & Digital Products', blackfram: 'Built-in with custom categories', competitor: 'Link cards only (no storefront)' },
      { feature: 'India UPI & Live Media Kit', blackfram: 'Both included (Pro)', competitor: 'Not available' },
    ],
    whenToChooseCompetitor: [
      'Bento.me officially shut down on February 13, 2026—so you can no longer host active pages on Bento.me.',
      'If you only want a static self-hosted HTML card on GitHub Pages, you can export your links to a plain HTML file; otherwise BLACKFRAM gives you a maintained hosted page with analytics and a storefront.',
    ],
    faqs: [
      {
        q: 'Did Bento.me shut down in 2026?',
        a: 'Yes. Bento.me announced its shutdown effective February 13, 2026, leaving creators looking for a clean, reliable link-in-bio replacement.',
      },
      {
        q: 'Does BLACKFRAM have a minimal design like Bento.me?',
        a: 'Yes. BLACKFRAM includes 15 clean templates, Grid/Classic/Feature link layouts, dark and light modes, and custom typography without cluttered ads.',
      },
      {
        q: 'How fast can I rebuild my Bento.me page on BLACKFRAM?',
        a: 'Under two minutes. Sign up free, enter your bio and social handles during onboarding, and let the AI Page Generator draft your page layout automatically.',
      },
      {
        q: 'Can I sell products and pitch brands on BLACKFRAM?',
        a: 'Yes. Unlike Bento.me, BLACKFRAM lets you list digital or physical products, accept UPI/WhatsApp orders, and share a live Media Kit with sponsors.',
      },
      {
        q: 'Is my data portable if I ever need it?',
        a: 'Yes. You can export your full account data (profile, links, products, and subscribers) in JSON format anytime from Settings.',
      },
    ],
  },
];
