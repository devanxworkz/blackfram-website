/**
 * Single source of truth for Blackfram marketing pricing.
 * Free: ₹0 / $0
 * Pro: ₹199/mo or ₹1,499/yr (India) | $9/mo or $72/yr (Global)
 * Business: Coming soon (waitlist, not purchasable)
 */

export type BillingRegion = 'IN' | 'GL';
export type BillingInterval = 'monthly' | 'annual';

export interface PlanSpec {
  key: 'free' | 'pro' | 'business';
  name: string;
  badge: string;
  blurb: string;
  highlight?: boolean;
  comingSoon?: boolean;
  price: Record<BillingRegion, Record<BillingInterval, string>>;
  cta: string;
  features: string[];
}

export const PRICING_PLANS: PlanSpec[] = [
  {
    key: 'free',
    name: 'Free',
    badge: 'Starter',
    blurb: 'Everything you need to launch a calm creator page and start collecting clicks.',
    price: {
      IN: { monthly: '₹0', annual: '₹0' },
      GL: { monthly: '$0', annual: '$0' },
    },
    cta: 'Start free',
    features: [
      'Up to 10 links & 3 digital products',
      'AI page draft generator (10 drafts/day)',
      '7-day traffic & click analytics',
      'Brand enquiry form',
    ],
  },
  {
    key: 'pro',
    name: 'Pro',
    badge: 'Most popular',
    blurb: 'For active creators selling products, pitching brands, and tracking growth.',
    highlight: true,
    price: {
      IN: { monthly: '₹199', annual: '₹1,499' },
      GL: { monthly: '$9', annual: '$72' },
    },
    cta: 'Upgrade to Pro',
    features: [
      'Unlimited links & products',
      'Media Kit + PDF export',
      'UPI pay link & QR on your page',
      '90-day analytics & hide Blackfram badge',
    ],
  },
  {
    key: 'business',
    name: 'Business',
    badge: 'Coming soon',
    blurb: 'For creator studios, talent managers, and multi-brand storefronts.',
    comingSoon: true,
    price: {
      IN: { monthly: 'Coming soon', annual: 'Coming soon' },
      GL: { monthly: 'Coming soon', annual: 'Coming soon' },
    },
    cta: 'Join waitlist',
    features: [
      'Custom domain (studio.com) with SSL',
      'Up to 3 team seats & shared inbox',
      '1-year analytics history & CSV exports',
      'Priority enquiry routing & support',
    ],
  },
];

export interface ComparisonGroup {
  group: string;
  rows: {
    feature: string;
    free: string | boolean;
    pro: string | boolean;
    business: string | boolean;
  }[];
}

export const PRO_MINOR_PRICES: Record<BillingRegion, { monthly: number; annual: number }> = {
  IN: { monthly: 19900, annual: 149900 },
  GL: { monthly: 900, annual: 7200 },
};

export function annualSavingsLabel(region: BillingRegion): string {
  const { monthly, annual } = PRO_MINOR_PRICES[region];
  const pct = Math.round((1 - annual / (monthly * 12)) * 100);
  return `Save ${pct}%`;
}

export const PRICING_COMPARISON_GROUPS: ComparisonGroup[] = [
  {
    group: 'Page',
    rows: [
      { feature: 'Links & content blocks', free: 'Up to 10', pro: 'Unlimited', business: 'Unlimited' },
      { feature: 'AI page draft generator', free: '10 drafts/day', pro: '10 drafts/day', business: '10 drafts/day' },
      { feature: 'Media Kit (/media-kit)', free: false, pro: true, business: true },
    ],
  },
  {
    group: 'Products',
    rows: [
      { feature: 'Digital products & downloads', free: 'Up to 3', pro: 'Unlimited', business: 'Unlimited' },
      { feature: 'UPI pay link & QR on your page', free: true, pro: true, business: true },
    ],
  },
  {
    group: 'Analytics',
    rows: [
      { feature: 'Traffic & click retention', free: '7 days', pro: '90 days', business: '365 days' },
      { feature: 'CSV audience & order exports', free: false, pro: true, business: true },
    ],
  },
  {
    group: 'Branding',
    rows: [
      { feature: 'Hide "Made with Blackfram" badge', free: false, pro: true, business: true },
      { feature: 'Custom domain with SSL', free: false, pro: false, business: true },
    ],
  },
  {
    group: 'Support',
    rows: [
      { feature: 'Email & onboarding support', free: true, pro: true, business: true },
      { feature: 'Team seats & priority routing', free: false, pro: false, business: true },
    ],
  },
];
