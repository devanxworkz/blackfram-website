import type { FaqItem } from './comparePages';

export interface NichePageSpec {
  slug: string;
  label: string;
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  h1: string;
  subheadline: string;
  painPoints: { title: string; detail: string }[];
  workflowSteps: { step: string; title: string; detail: string }[];
  sampleHandle: string;
  sampleCategory: string;
  sampleItems: { title: string; meta: string }[];
  faqs: FaqItem[];
}

export const NICHE_PAGES: NichePageSpec[] = [
  {
    slug: 'instagram-shops',
    label: 'Instagram Shops',
    seoTitle: 'Link in Bio Storefront for Instagram Shops (UPI & WhatsApp) | BLACKFRAM',
    seoDescription:
      'Stop replying "DM for price" on every Reel. Show your product catalog, custom categories, UPI QR, and WhatsApp order button in one BLACKFRAM link.',
    eyebrow: 'For Instagram Shops',
    h1: 'Stop replying "DM for price." Turn your Instagram bio into a 24/7 storefront.',
    subheadline:
      'List your cakes, apparel, handmade crafts, or custom orders with clear prices, custom categories, UPI QR payments, and 1-tap WhatsApp checkout.',
    painPoints: [
      {
        title: 'Lost sales in unread DMs',
        detail: 'Buyers bounce when they have to message you and wait hours just to see prices or variants.',
      },
      {
        title: 'Messy Google Drive or WhatsApp catalogs',
        detail: 'Sharing unorganized PDFs or forwarding 20 photos kills trust on mobile.',
      },
      {
        title: 'Heavy Shopify or marketplace fees',
        detail: 'You do not need a ₹2,000/month ecommerce site just to sell 20–100 Instagram orders a month.',
      },
    ],
    workflowSteps: [
      {
        step: '01',
        title: 'Add products & custom categories',
        detail: 'Group items into your own categories like "Chocolate Cakes", "Gift Boxes", or "Custom Orders" with photos and INR/USD prices.',
      },
      {
        step: '02',
        title: 'Connect WhatsApp & UPI',
        detail: 'Let buyers tap "Order on WhatsApp" or pay directly via your UPI ID and QR code with 0% BLACKFRAM commission.',
      },
      {
        step: '03',
        title: 'Print your QR code for packaging',
        detail: 'Download a print-ready SVG/PNG QR code for box inserts and pop-up stalls so repeat customers reorder directly.',
      },
    ],
    sampleHandle: 'sweetnotes.bakery',
    sampleCategory: 'Cakes & Brownies',
    sampleItems: [
      { title: 'Ribbon Heart Cake', meta: '₹1,400 · Custom Made' },
      { title: 'Belgian Fudge Brownie Box', meta: '₹650 · Same-day dispatch' },
      { title: 'Order on WhatsApp', meta: 'Instant custom quote' },
    ],
    faqs: [
      {
        q: 'Can Instagram shop owners take orders without a full ecommerce website?',
        a: 'Yes. BLACKFRAM gives you a mobile-first catalog with categories, photos, prices, and direct WhatsApp + UPI checkout in under two minutes.',
      },
      {
        q: 'Does BLACKFRAM charge commission on WhatsApp or UPI orders?',
        a: 'No. BLACKFRAM takes 0% commission on your shop orders.',
      },
      {
        q: 'Can I organize my products into multiple categories?',
        a: 'Yes. You can create unlimited custom categories so shoppers can filter your catalog with one tap.',
      },
      {
        q: 'Can I print a QR code for my delivery boxes?',
        a: 'Yes. Every account includes a downloadable SVG and PNG QR code pointing straight to your storefront.',
      },
    ],
  },
  {
    slug: 'digital-product-creators',
    label: 'Digital Product Creators',
    seoTitle: 'Sell Ebooks, Presets & Templates from Your Bio | BLACKFRAM',
    seoDescription:
      'Sell Notion templates, Lightroom presets, PDFs, and guides from one clean link without paying 10% Gumroad fees or $29/mo Stan Store subscriptions.',
    eyebrow: 'For Digital Product Creators',
    h1: 'Sell ebooks, presets, and templates without losing 10% per sale.',
    subheadline:
      'Showcase your digital downloads, collect newsletter subscribers, and route buyers via UPI or global checkout—free to start on BLACKFRAM.',
    painPoints: [
      {
        title: 'Per-sale fees eat small-ticket products',
        detail: 'On a ₹299 template or ₹499 guide, Gumroad’s 10% + $0.50 fee takes nearly ₹94 every single order.',
      },
      {
        title: 'Separate tools for bio, shop, and email list',
        detail: 'Paying for Linktree + Gumroad + a form tool fragments your analytics and doubles your monthly bill.',
      },
      {
        title: 'Slow mobile checkout for Indian buyers',
        detail: 'International card-only checkouts cause high drop-offs when followers want to pay with UPI.',
      },
    ],
    workflowSteps: [
      {
        step: '01',
        title: 'Generate your storefront with AI',
        detail: 'Describe your niche and products once—BLACKFRAM drafts your headline, bio, links, and product cards.',
      },
      {
        step: '02',
        title: 'Publish your digital catalog',
        detail: 'Add custom CTA labels ("Get Presets", "Download Guide"), cover images, and multi-currency pricing.',
      },
      {
        step: '03',
        title: 'Track clicks & capture emails',
        detail: 'See which Reel or link drives product clicks and grow your subscriber list right from your bio page.',
      },
    ],
    sampleHandle: 'ananyarao.film',
    sampleCategory: 'Presets & Zines',
    sampleItems: [
      { title: 'Warm Film Lightroom Presets', meta: '₹799 · 12 DNG profiles' },
      { title: 'Kyoto 35mm Digital Zine', meta: '₹499 · 64-page PDF' },
      { title: 'Creator Gear & LUTs Guide', meta: 'Free · Newsletter lead magnet' },
    ],
    faqs: [
      {
        q: 'What digital products can I list on BLACKFRAM?',
        a: 'You can list ebooks, PDFs, Lightroom presets, Notion templates, Figma kits, courses, and coaching calls with custom CTA buttons.',
      },
      {
        q: 'How many products can I add on the free plan?',
        a: 'The Free Forever plan includes up to 3 active products and 10 links. Upgrading to Pro unlocks unlimited products and links.',
      },
      {
        q: 'Can I offer free lead magnets to grow my email list?',
        a: 'Yes. Leave the price blank for free resources and enable the built-in Newsletter Signup block on your page.',
      },
      {
        q: 'Does BLACKFRAM support USD as well as INR?',
        a: 'Yes. Each product can be priced in INR, USD, EUR, GBP, CAD, or AUD.',
      },
    ],
  },
  {
    slug: 'ugc-creators',
    label: 'UGC Creators',
    seoTitle: 'Free UGC Creator Portfolio & Live Media Kit Link | BLACKFRAM',
    seoDescription:
      'Put your UGC portfolio, brand collaborations, live Media Kit, and structured Brand Enquiry form in one clean BLACKFRAM link.',
    eyebrow: 'For UGC Creators',
    h1: 'One link for your UGC portfolio, live Media Kit, and brand deals.',
    subheadline:
      'Stop sending broken Canva links or static PDFs. Give marketing managers a live Media Kit and a structured Brand Enquiry form that lands straight in your inbox.',
    painPoints: [
      {
        title: 'Outdated PDF media kits',
        detail: 'Every time your views or rates change, you have to re-export and re-upload a PDF across every pitch.',
      },
      {
        title: 'Vague brand DMs with no budget',
        detail: 'Unstructured email or Instagram DMs waste hours of back-and-forth before you even know the deliverables.',
      },
      {
        title: 'Portfolio scattered across Drive folders',
        detail: 'Brand managers want to watch your sample Reels and check your niche in 15 seconds on mobile.',
      },
    ],
    workflowSteps: [
      {
        step: '01',
        title: 'Embed your best UGC reels & links',
        detail: 'Feature your top brand videos, case studies, and social profiles in a clean editorial layout.',
      },
      {
        step: '02',
        title: 'Share your live Media Kit URL',
        detail: 'Display your audience stats, past brand partners, and rate card at /u/yourname/media-kit—plus 1-click PDF export.',
      },
      {
        step: '03',
        title: 'Capture structured Brand Enquiries',
        detail: 'Brands submit campaign brief, timeline, and budget directly into your BLACKFRAM Audience & Enquiries inbox.',
      },
    ],
    sampleHandle: 'meerasen.ugc',
    sampleCategory: 'Media Kit & Packages',
    sampleItems: [
      { title: 'Skincare & Beauty UGC Reel', meta: 'Featured Video Showcase' },
      { title: 'Live Brand Media Kit', meta: 'Rates, demographics & PDF' },
      { title: 'Brand Enquiry Form', meta: 'Brief + budget intake' },
    ],
    faqs: [
      {
        q: 'What is included in BLACKFRAM’s Media Kit for UGC creators?',
        a: 'Your Media Kit includes your bio, niche, follower and view metrics, audience breakdown, rate packages, past brand collaborations, and a 1-click printable PDF.',
      },
      {
        q: 'Can brands contact me without leaving my portfolio page?',
        a: 'Yes. Every creator page includes a Brand Enquiry form that captures the brand’s name, email, message, and campaign details into your dashboard.',
      },
      {
        q: 'Can I turn off Brand Enquiries if I am booked out?',
        a: 'Yes. You can toggle the Enquiry / Contact section on or off anytime in Page Editor without deleting your profile.',
      },
      {
        q: 'Is BLACKFRAM better than a Canva link for UGC portfolios?',
        a: 'Yes. BLACKFRAM loads fast on mobile, tracks link clicks and page views, and connects your portfolio directly to a structured enquiry inbox.',
      },
    ],
  },
];
