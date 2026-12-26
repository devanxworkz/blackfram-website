// template, needs lawyer review
import { Link, useLocation } from 'react-router-dom';
import { BUSINESS_CONFIG } from '../../lib/business';
import { useSeo } from '../../lib/seo';

interface Section {
  heading: string;
  body: string[];
}

interface Doc {
  eyebrow: string;
  title: string;
  intro: string;
  sections: Section[];
}

function buildDocs(): Record<string, Doc> {
  const b = BUSINESS_CONFIG;
  const refundDays = b.refundPolicy.firstPurchaseWindowDays;
  const refundProc = b.refundPolicy.processingBusinessDays;

  return {
    '/about': {
      eyebrow: 'Company',
      title: `About ${b.brandName}`,
      intro: `${b.brandName} is a creator storefront, link-in-bio, media kit, and digital product platform built for independent creators in India and globally.`,
      sections: [
        {
          heading: 'What Blackfram is',
          body: [
            `${b.brandName} gives creators one fast, mobile-first page to share links, showcase videos and releases, sell digital products via external checkout or UPI, collect brand enquiries, and share a print-ready media kit.`,
            `Built to stay calm and lightweight even on slower mobile connections, with zero intrusive ads.`,
          ],
        },
        {
          heading: 'Business details',
          body: [
            `Legal / registered name: ${b.legalName}`,
            `Brand name: ${b.brandName}`,
            `Year started: ${b.yearStarted}`,
            `Registered address: ${b.registeredAddress}`,
            `Operating address: ${b.operatingAddress}`,
            ...(b.gstin ? [`GSTIN: ${b.gstin}`] : []),
          ],
        },
        {
          heading: 'Contact',
          body: [
            `Support email: ${b.supportEmail}`,
            `Phone: ${b.phone}`,
            `Support hours: ${b.supportHours}`,
          ],
        },
      ],
    },
    '/privacy': {
      eyebrow: 'Legal & Privacy',
      title: 'Privacy Policy',
      intro: `This policy explains what personal data ${b.legalName} ("${b.brandName}") collects, why we collect it, how long we keep it, and how you can export or delete your data.`,
      sections: [
        {
          heading: '1. Data we collect',
          body: [
            'Account data: email address, hashed password (never stored in plain text), username, and verification status.',
            'Profile & page content: display name, bio, avatar image, links, content embeds, product listings, media kit details, and appearance settings.',
            'Audience & enquiry data: brand enquiry submissions and newsletter subscriber emails (with explicit consent) submitted on your public creator page.',
            'Analytics: privacy-conscious page views and link/product clicks aggregated using a daily salted hash rather than persistent third-party tracking cookies.',
            'Billing records: subscription plan, order ID, payment ID, currency, amount, and invoice records when you subscribe to Pro.',
          ],
        },
        {
          heading: '2. Why we use this data',
          body: [
            'To host your public creator page, process enquiries, display your analytics, deliver transactional emails, and manage Pro subscriptions.',
            'We do not sell your personal data or audience lists to third parties.',
          ],
        },
        {
          heading: '3. Service providers (processors)',
          body: [
            'Razorpay: processes subscription payments and billing webhooks.',
            'Resend: delivers transactional emails (verification, password reset, receipts, and enquiry notifications).',
            'AI provider: generates optional page drafts from your creator brief when you click Generate.',
            'Cloud hosting & storage: stores application data and uploaded creator images.',
          ],
        },
        {
          heading: '4. Cookies',
          body: [
            'We use a single httpOnly, SameSite session cookie to keep you signed in. We do not use third-party advertising cookies.',
          ],
        },
        {
          heading: '5. Retention & your rights',
          body: [
            'You can export a copy of your personal data or permanently delete your account at any time from Dashboard -> Account Settings.',
            'Upon account deletion, your profile, links, products, and enquiries are removed, except billing records required by applicable tax and accounting laws.',
          ],
        },
        {
          heading: '6. Children & security',
          body: [
            `${b.brandName} is not intended for children under 13 (or the minimum age required in your jurisdiction).`,
            'We protect data using TLS in transit, hashed passwords, tenant-isolated database queries, and signed webhook verification.',
          ],
        },
        {
          heading: '7. Grievance Officer & contact',
          body: [
            `Grievance Officer: ${b.grievanceOfficerName} (${b.grievanceOfficerEmail})`,
            `Support: ${b.supportEmail} · ${b.registeredAddress}`,
          ],
        },
      ],
    },
    '/terms': {
      eyebrow: 'Legal',
      title: 'Terms of Service',
      intro: `These Terms govern your use of ${b.brandName}, operated by ${b.legalName}. By creating an account or subscribing to a paid plan, you agree to these Terms.`,
      sections: [
        {
          heading: '1. Service & accounts',
          body: [
            `${b.brandName} provides tools to build a creator page, share links and digital products, collect enquiries, and publish a media kit.`,
            'You must provide accurate registration details, verify your email, and keep your login credentials secure.',
          ],
        },
        {
          heading: '2. Acceptable use & moderation',
          body: [
            'You may not publish or link to illegal, phishing, malware, fraud, non-consensual, sexually explicit, or hateful content.',
            'Visitors can report abusive pages via the Report page link on any public profile. Our moderation team reviews reports and may unpublish or suspend violating accounts.',
          ],
        },
        {
          heading: '3. Content ownership',
          body: [
            'You retain full ownership of all text, images, links, and media you upload. You grant us a limited license solely to host, optimize, and display your published page.',
          ],
        },
        {
          heading: '4. Plan limits & payments',
          body: [
            'Free accounts include core storefront features within published Free plan limits. Pro subscriptions unlock extended limits, badge removal, and 90-day analytics.',
            'Pro is billed as a prepaid monthly or annual subscription via Razorpay. Renewal reminders are sent before expiry; if a subscription expires without renewal, the account reverts to Free after any applicable grace period.',
          ],
        },
        {
          heading: '5. Cancellation & suspension',
          body: [
            'You may cancel your Pro subscription at any time from Dashboard -> Subscription. Access remains active until the end of your current paid period.',
            'We may suspend accounts that violate these Terms or engage in payment fraud.',
          ],
        },
        {
          heading: '6. Liability, governing law & changes',
          body: [
            'To the maximum extent permitted by law, our aggregate liability is limited to the subscription fees paid by you in the 12 months preceding a claim.',
            'These Terms are governed by the laws of India, and disputes are subject to the courts having jurisdiction over our registered office.',
            'We will notify registered users by email or dashboard notice before material changes to these Terms take effect.',
          ],
        },
        {
          heading: '7. Contact',
          body: [`Questions about these Terms: ${b.supportEmail} · ${b.legalName}, ${b.registeredAddress}`],
        },
      ],
    },
    '/refund-policy': {
      eyebrow: 'Billing Policy',
      title: 'Cancellation & Refund Policy',
      intro: `Clear rules for Pro subscription cancellations, refunds, and failed or duplicate payments on ${b.brandName}.`,
      sections: [
        {
          heading: '1. 14-day first-purchase refund',
          body: [
            `We offer a ${refundDays}-day full refund on your first paid purchase of ${b.brandName} Pro.`,
            `To request a refund within ${refundDays} days of your first Pro payment, email ${b.supportEmail} with your registered email and Razorpay payment ID.`,
          ],
        },
        {
          heading: '2. Refund timeline & method',
          body: [
            `Approved refunds are processed back to your original payment method within ${refundProc}.`,
          ],
        },
        {
          heading: '3. Subscription cancellation',
          body: [
            'You can cancel your Pro subscription anytime from Dashboard -> Subscription.',
            'Cancellation stops future renewals immediately, and your Pro features remain active until the end of your current paid billing period.',
          ],
        },
        {
          heading: '4. Failed or duplicate payments',
          body: [
            'If a payment fails, your plan is not charged or upgraded. If your account is debited twice or charged in error due to a gateway timeout, the duplicate charge is refunded automatically or within 5–7 business days upon verification.',
          ],
        },
      ],
    },
    '/shipping-policy': {
      eyebrow: 'Fulfillment',
      title: 'Delivery Policy',
      intro: `${b.brandName} is a 100% digital software-as-a-service (SaaS) platform. We do not ship physical goods.`,
      sections: [
        {
          heading: '1. Digital products & subscriptions only',
          body: [
            'All subscriptions (Blackfram Pro) and platform features are delivered digitally online. No physical shipping, courier, or logistics apply.',
          ],
        },
        {
          heading: '2. Instant online activation',
          body: [
            'Once your payment is verified by Razorpay, Pro entitlements (unlimited links/products, 90-day analytics, badge removal) activate immediately on your account.',
          ],
        },
        {
          heading: '3. If access does not activate',
          body: [
            `If your payment succeeded and Pro features are not visible within a few minutes, refresh your Subscription page or email ${b.supportEmail} with your payment ID for immediate manual verification.`,
          ],
        },
      ],
    },
  };
}

export default function StaticPage() {
  const { pathname } = useLocation();
  const docs = buildDocs();
  const doc = docs[pathname] ?? docs['/about']!;

  useSeo({
    title: `${doc.title} | ${BUSINESS_CONFIG.brandName}`,
    description: doc.intro.slice(0, 155),
    path: pathname,
  });

  return (
    <div className="bg-bg text-ink">
      <div className="mx-auto max-w-4xl px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">

        <header className="flex flex-col gap-gutter-sm border-b border-border pb-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-mono-sm text-accent uppercase">{doc.eyebrow}</span>
            <span className="font-mono text-mono-sm text-ink-muted">
              Last updated: {BUSINESS_CONFIG.lastUpdated}
            </span>
          </div>
          <h1 className="font-headline text-display-md-mobile sm:text-display-md text-ink">{doc.title}</h1>
          <p className="font-body text-body-lg text-ink-muted max-w-2xl">{doc.intro}</p>
        </header>

        <div className="flex flex-col gap-gutter-lg">
          {doc.sections.map((s) => (
            <section
              key={s.heading}
              className="rounded-lg border border-border bg-elevated p-gutter-lg flex flex-col gap-gutter-sm"
            >
              <h2 className="font-headline text-headline-sm text-ink">{s.heading}</h2>
              <div className="flex flex-col gap-2">
                {s.body.map((p, i) => (
                  <p key={i} className="font-body text-body-md text-ink-muted leading-relaxed">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <footer className="pt-gutter-md border-t border-border flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-mono-sm text-ink-muted">
            {BUSINESS_CONFIG.legalName} · {BUSINESS_CONFIG.brandName}
          </span>
          <div className="flex flex-wrap gap-4 font-label text-label-sm">
            <Link to="/about" className="text-ink-muted hover:text-ink">About</Link>
            <Link to="/contact" className="text-ink-muted hover:text-ink">Contact</Link>
            <Link to="/pricing" className="text-ink-muted hover:text-ink">Pricing</Link>
            <Link to="/terms" className="text-ink-muted hover:text-ink">Terms</Link>
            <Link to="/privacy" className="text-ink-muted hover:text-ink">Privacy</Link>
            <Link to="/refund-policy" className="text-ink-muted hover:text-ink">Refunds</Link>
            <Link to="/shipping-policy" className="text-ink-muted hover:text-ink">Delivery</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
