/**
 * Central business & legal identity configuration for Blackfram.
 * Production builds fail if any required field is empty or still "___".
 */
export const BUSINESS_CONFIG = {
  brandName: 'Blackfram',
  legalName: 'Devanna Ramdurg',
  registeredAddress: 'Radhapur Pet, Opposite New Banashankari Temple, Ramdurg, Belagavi District, Karnataka - 591123, India',
  operatingAddress: 'Radhapur Pet, Opposite New Banashankari Temple, Ramdurg, Belagavi District, Karnataka - 591123, India',
  phone: '+91 9986396847',
  supportEmail: 'support@blackfram.com',
  gstin: '',
  gstIncludedInPrice: false,
  grievanceOfficerName: 'Blackfram',
  grievanceOfficerEmail: 'support@blackfram.com',
  domain: 'blackfram.com',
  yearStarted: '2026',
  supportHours: 'Monday – Friday, 10:00 AM – 6:00 PM IST',
  responseTime: 'Within 1–2 business days',
  lastUpdated: '2026-12-15',
  refundPolicy: {
    firstPurchaseWindowDays: 14,
    processingBusinessDays: '5–7 business days',
  },
} as const;

export const REQUIRED_BUSINESS_FIELDS = [
  'legalName',
  'registeredAddress',
  'operatingAddress',
  'phone',
  'supportEmail',
  'grievanceOfficerName',
  'grievanceOfficerEmail',
  'domain',
] as const;
