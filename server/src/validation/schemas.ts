import { z } from 'zod';

const httpUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((v) => /^https?:\/\//i.test(v), 'Must start with http:// or https://');

const mediaUrl = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (v) => /^https?:\/\//i.test(v) || /^\/uploads\/[a-zA-Z0-9/_.-]+$/.test(v),
    'Must be an uploaded /uploads/... path or start with http:// or https://',
  );

const optionalMediaUrl = z
  .union([mediaUrl, z.literal(''), z.null()])
  .optional()
  .transform((v) => (v === '' || v === null || v === undefined ? null : v));

const RESERVED_USERNAMES = new Set([
  'admin', 'administrator', 'api', 'login', 'register', 'dashboard', 'u',
  'support', 'help', 'about', 'pricing', 'features', 'terms', 'privacy',
  'forgot', 'settings', 'root', 'www', 'null', 'undefined',
]);

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Username must be at least 3 characters.')
  .max(30, 'Username must be at most 30 characters.')
  .regex(
    /^[a-z0-9](?:[a-z0-9_-]{1,28}[a-z0-9])$/,
    'Use 3–30 letters, numbers, dashes or underscores; start and end with a letter or number.',
  )
  .refine((v) => !RESERVED_USERNAMES.has(v), 'That username is reserved.');

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(254),
  password: z.string().min(8, 'Your password must contain at least 8 characters.').max(200),
  displayName: z.string().trim().min(1, 'Enter your name.').max(80),
  username: usernameSchema,
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1, 'Enter your password.').max(200),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(200),
});

export const deleteAccountSchema = z.object({
  confirmation: z.literal('DELETE', {
    errorMap: () => ({ message: 'Type DELETE to confirm account deletion.' }),
  }),
  password: z.string().max(200).optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(254),
});

export const resendVerificationSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(254),
});

export const CONTACT_CATEGORIES = [
  'account',
  'customization',
  'billing',
  'technical',
  'sales',
  'press',
  'other',
] as const;
export type ContactCategory = (typeof CONTACT_CATEGORIES)[number];

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(1, 'Please enter your name.').max(120),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(254),
  category: z.enum(CONTACT_CATEGORIES, { errorMap: () => ({ message: 'Please choose a reason.' }) }),
  subject: z.string().trim().min(3, 'Please enter a subject.').max(200),
  message: z.string().trim().min(10, 'Please enter a message of at least 10 characters.').max(5000),
  creatorPageUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal(''))
    .refine((v) => v === undefined || v === '' || /^https?:\/\/.+/i.test(v), 'Please enter a valid URL.'),
  // Honeypot: should be empty; any value is treated as spam (handled in route).
  website: z.string().max(500).optional().or(z.literal('')),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8, 'Your password must contain at least 8 characters.').max(200),
});

export const sectionConfigItemSchema = z.object({
  key: z.enum(['hero', 'socials', 'links', 'content', 'products', 'contact', 'newsletter']),
  label: z.string().trim().min(1).max(60),
  visible: z.boolean(),
});

export const profileUpdateSchema = z.object({
  displayName: z.string().trim().min(1, 'Enter a display name.').max(80),
  bio: z.string().trim().max(500).default(''),
  avatarUrl: optionalMediaUrl,
  whatsappNumber: z
    .union([z.string().trim().max(20), z.literal('')])
    .optional()
    .transform((v) => (v ? v : null))
    .refine(
      (v) => v === null || /^[0-9+\-\s()]{7,20}$/.test(v),
      'Enter a valid phone number, digits only with an optional country code.',
    ),
  upiId: z
    .union([z.string().trim().max(80), z.literal('')])
    .optional()
    .transform((v) => (v ? v : null))
    .refine(
      (v) => v === null || /^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(v),
      'Enter a valid UPI id, for example name@bank.',
    ),
  upiQrUrl: optionalMediaUrl,
  metaTitle: z
    .union([z.string().trim().max(70), z.literal('')])
    .optional()
    .transform((v) => (v ? v : null)),
  metaDescription: z
    .union([z.string().trim().max(160), z.literal('')])
    .optional()
    .transform((v) => (v ? v : null)),
  headline: z
    .union([z.string().trim().max(120), z.literal(''), z.null()])
    .transform((v) => (v ? v : null))
    .optional(),
  intro: z
    .union([z.string().trim().max(800), z.literal(''), z.null()])
    .transform((v) => (v ? v : null))
    .optional(),
  sectionsConfig: z.array(sectionConfigItemSchema).max(12).optional(),
  hideBranding: z.boolean().optional(),
});

export const usernameUpdateSchema = z.object({ username: usernameSchema });

export const THEME_KEYS = ['saffron', 'indigo', 'emerald', 'midnight', 'rose'] as const;
export const LAYOUTS = ['classic', 'grid', 'feature'] as const;

export const themeSchema = z.object({
  themeKey: z.enum(THEME_KEYS).default('saffron'),
  layout: z.enum(LAYOUTS).default('classic'),
  accent: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Pick a colour as a 6-digit hex value.')
    .default('#c2410c'),
});

export const publishSchema = z.object({ isPublished: z.boolean() });

/* -------------------------------------------------------------------------- */
/* Public storefront design settings (profiles.appearance jsonb).             */
/* Mirrors web/src/lib/appearance.ts — change both together.                  */
/* -------------------------------------------------------------------------- */

const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Pick a colour as a 6-digit hex value.');

const hexColorOrEmpty = z.union([hexColor, z.literal('')]);
const inRange = (min: number, max: number) => z.number().min(min).max(max);

export const APPEARANCE_TEMPLATES = [
  'minimal-luxe',
  'midnight-pro',
  'soft-pastel',
  'editorial-fashion',
  'vibrant-creator',
  'indian-boutique',
  'instagram-influencer',
  'youtube-creator',
  'photographer',
  'artist',
  'podcaster',
  'author',
  'musician',
  'coach',
  'food-creator',
  'affiliate-creator',
] as const;
export const APPEARANCE_COLOR_MODES = ['light', 'dark', 'auto'] as const;
export const APPEARANCE_FONTS = ['sans', 'serif', 'rounded', 'display'] as const;
export const APPEARANCE_AVATAR_SHAPES = ['circle', 'rounded', 'square'] as const;
export const APPEARANCE_AVATAR_ALIGNS = ['center', 'left'] as const;
export const APPEARANCE_BUTTON_SHAPES = ['pill', 'rounded', 'square'] as const;
export const APPEARANCE_BUTTON_BORDERS = ['none', 'thin', 'strong'] as const;
export const APPEARANCE_BUTTON_SHADOWS = ['none', 'soft', 'bold'] as const;
export const APPEARANCE_PRODUCT_LAYOUTS = ['list', 'grid'] as const;
export const APPEARANCE_PRODUCT_ASPECTS = ['square', 'portrait', 'landscape'] as const;
export const APPEARANCE_PRODUCT_CARDS = ['soft', 'outlined', 'flat'] as const;

export const appearanceSchema = z.object({
  template: z.enum(APPEARANCE_TEMPLATES),
  colorMode: z.enum(APPEARANCE_COLOR_MODES).optional(),
  background: z.object({
    kind: z.enum(['solid', 'gradient', 'image']),
    color: hexColor,
    gradientFrom: hexColor,
    gradientTo: hexColor,
    gradientAngle: inRange(0, 360),
    imageUrl: z.union([mediaUrl, z.literal('')]),
  }),
  avatar: z.object({
    size: inRange(64, 160),
    shape: z.enum(APPEARANCE_AVATAR_SHAPES),
    align: z.enum(APPEARANCE_AVATAR_ALIGNS),
  }),
  typography: z.object({
    font: z.enum(APPEARANCE_FONTS),
    headingColor: hexColor,
    bodyColor: hexColor,
    headingScale: inRange(0.85, 1.35),
  }),
  button: z.object({
    color: hexColor,
    textColor: hexColor,
    shape: z.enum(APPEARANCE_BUTTON_SHAPES),
    border: z.enum(APPEARANCE_BUTTON_BORDERS),
    shadow: z.enum(APPEARANCE_BUTTON_SHADOWS),
    gap: inRange(6, 32),
  }),
  products: z.object({
    layout: z.enum(APPEARANCE_PRODUCT_LAYOUTS),
    aspect: z.enum(APPEARANCE_PRODUCT_ASPECTS),
    card: z.enum(APPEARANCE_PRODUCT_CARDS),
    imageRadius: inRange(0, 28),
  }),
  section: z.object({
    surface: hexColorOrEmpty,
    radius: inRange(0, 32),
    padding: inRange(8, 32),
    gap: inRange(6, 32),
  }),
});

export const linkCreateSchema = z.object({
  title: z.string().trim().min(1, 'Give the link a title.').max(80),
  url: httpUrl,
  icon: z.string().trim().max(40).default('link'),
  description: z.string().trim().max(200).default(''),
  thumbnailUrl: optionalMediaUrl,
  isFeatured: z.boolean().default(false),
  startsAt: z.string().datetime().nullable().optional(),
  endsAt: z.string().datetime().nullable().optional(),
  isActive: z.boolean().default(true),
});

export const linkUpdateSchema = linkCreateSchema.partial();

export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'CAD', 'AUD'] as const;
export const PRODUCT_TYPES = [
  'ebook',
  'digital',
  'affiliate',
  'merch',
  'physical',
  'course',
  'coaching',
  'consultation',
  'service',
  'other',
] as const;

export const productCreateSchema = z.object({
  title: z.string().trim().min(1, 'Give the product a title.').max(120),
  description: z.string().trim().max(1000).default(''),
  imageUrl: optionalMediaUrl,
  pricePaise: z
    .union([z.number().int().min(0).max(100_000_000), z.null()])
    .optional()
    .transform((v) => v ?? null),
  currency: z.enum(CURRENCIES).default('INR'),
  productType: z.enum(PRODUCT_TYPES).default('digital'),
  category: z
    .string()
    .trim()
    .max(40, 'Category must be 40 characters or fewer.')
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  ctaLabel: z.string().trim().min(1).max(40).default('View'),
  destinationUrl: httpUrl,
  isActive: z.boolean().default(true),
});

export const productUpdateSchema = productCreateSchema.partial();

export const CONTENT_TYPES = [
  'youtube',
  'instagram',
  'tiktok',
  'podcast',
  'spotify',
  'article',
  'photography',
  'portfolio',
  'music',
  'post',
] as const;

export const contentCreateSchema = z.object({
  contentType: z.enum(CONTENT_TYPES).default('youtube'),
  title: z.string().trim().min(1, 'Give this content a title.').max(120),
  description: z.string().trim().max(500).default(''),
  url: httpUrl,
  thumbnailUrl: optionalMediaUrl,
  isActive: z.boolean().default(true),
});

export const contentUpdateSchema = contentCreateSchema.partial();

export const reorderSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(200),
});

export const adminStatusSchema = z.object({
  status: z.enum(['active', 'suspended']),
  reason: z
    .union([z.string().trim().max(300), z.literal('')])
    .optional()
    .transform((v) => (v ? v : undefined)),
});

export const adminUserQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  status: z.enum(['active', 'suspended']).optional(),
  role: z.enum(['creator', 'admin']).optional(),
  published: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export const adminAuditQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  action: z.string().trim().max(60).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export const adminStorefrontQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  published: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export const CREATOR_NICHES = [
  'instagram',
  'youtube',
  'photographer',
  'artist',
  'author',
  'podcaster',
  'musician',
  'coach',
  'affiliate',
  'digital-creator',
] as const;

export const onboardingSchema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  username: usernameSchema.optional(),
  avatarUrl: optionalMediaUrl,
  bio: z.string().trim().max(500).optional(),
  country: z.string().trim().max(80).optional().transform((v) => (v ? v : null)),
  preferredLanguage: z.enum(['en', 'hi', 'kn']).optional().default('en'),
  niche: z.string().trim().max(60).optional().transform((v) => (v ? v : null)),
  primaryGoal: z.string().trim().max(120).optional().transform((v) => (v ? v : null)),
  socialLinks: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        url: httpUrl,
        icon: z.string().trim().max(40).default('link'),
      }),
    )
    .max(10)
    .optional(),
  skip: z.boolean().optional(),
});

export const aiGenerateInputSchema = z.object({
  identity: z.string().trim().min(2, 'Describe who you are.').max(300),
  niche: z.string().trim().max(80).default('digital-creator'),
  audience: z.string().trim().max(200).default(''),
  contentSummary: z.string().trim().max(400).default(''),
  productsSummary: z.string().trim().max(400).default(''),
  socialAccounts: z.string().trim().max(300).default(''),
  goal: z.string().trim().max(200).default('Grow audience and enquiries'),
});

export const aiRegenerateSectionSchema = aiGenerateInputSchema.extend({
  section: z.enum(['headline_bio', 'links', 'products', 'seo', 'theme']),
});

export const aiGeneratedPageSchema = z.object({
  headline: z.string().trim().min(1).max(120),
  bio: z.string().trim().min(1).max(500),
  intro: z.string().trim().max(800).default(''),
  metaTitle: z.string().trim().min(1).max(70),
  metaDescription: z.string().trim().min(1).max(160),
  themeKey: z.enum(THEME_KEYS).default('saffron'),
  layout: z.enum(LAYOUTS).default('classic'),
  accent: hexColor.default('#e8590c'),
  featuredLinks: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        url: httpUrl,
        description: z.string().trim().max(160).default(''),
        icon: z.string().trim().max(40).default('link'),
      }),
    )
    .max(8)
    .default([]),
  products: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(120),
        description: z.string().trim().max(500).default(''),
        priceMinor: z.number().int().min(0).max(100_000_000).nullable().default(null),
        currency: z.string().trim().min(3).max(3).default('USD'),
        destinationUrl: httpUrl,
        ctaLabel: z.string().trim().max(40).default('View'),
      }),
    )
    .max(6)
    .default([]),
  contactCta: z.string().trim().max(80).default('Work with me'),
});

export const aiApplyDraftSchema = aiGeneratedPageSchema;

export const creatorEnquirySchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(120),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(254),
  enquiryType: z.enum(['general', 'collaboration', 'booking']).default('general'),
  subject: z.string().trim().min(2, 'Enter a subject.').max(200),
  message: z.string().trim().min(5, 'Enter your message.').max(4000),
  company: z.string().trim().max(120).optional(),
  budget: z.string().trim().max(80).optional(),
  website: z.string().max(500).optional().or(z.literal('')),
});

export const enquiryStatusSchema = z.object({
  status: z.enum(['new', 'read', 'replied', 'archived']),
});

export const audienceSubscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(254),
  name: z.string().trim().max(120).optional(),
  consentGiven: z.literal(true, {
    errorMap: () => ({ message: 'Consent is required to subscribe.' }),
  }),
  website: z.string().max(500).optional().or(z.literal('')),
});

export const mediaKitUpdateSchema = z.object({
  isPublished: z.boolean().default(false),
  headline: z.string().trim().max(160).default(''),
  summary: z.string().trim().max(2000).default(''),
  contactEmail: z.union([z.string().trim().email().max(254), z.literal('')]).optional().transform((v) => (v ? v : null)),
  audienceStats: z
    .array(
      z.object({
        platform: z.string().trim().min(1).max(40),
        metric: z.string().trim().min(1).max(40),
        value: z.string().trim().min(1).max(40),
        source: z.enum(['manual', 'verified']).default('manual'),
      }),
    )
    .max(12)
    .default([]),
  services: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(100),
        description: z.string().trim().max(400).default(''),
        rate: z.string().trim().max(60).default(''),
      }),
    )
    .max(12)
    .default([]),
  pastBrands: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
});

export const viewSchema = z.object({
  referrer: z.string().trim().max(500).optional(),
});

export const listQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type ThemeInput = z.infer<typeof themeSchema>;
export type AppearanceInput = z.infer<typeof appearanceSchema>;
export type LinkInput = z.infer<typeof linkCreateSchema>;
export type ProductInput = z.infer<typeof productCreateSchema>;
