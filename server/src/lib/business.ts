import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export interface ServerBusinessInfo {
  brandName: string;
  legalName: string;
  registeredAddress: string;
  operatingAddress: string;
  phone: string;
  supportEmail: string;
  domain: string;
  gstin: string;
  gstIncludedInPrice: boolean;
}

function extractString(src: string, key: string, fallback: string): string {
  const m = src.match(new RegExp(`${key}\\s*:\\s*['"\`]([^'"\`]*)['"\`]`));
  return m?.[1] ?? fallback;
}

export function getBusinessInfo(): ServerBusinessInfo {
  const candidates = [
    resolve(process.cwd(), 'business.config.ts'),
    resolve(process.cwd(), '..', 'business.config.ts'),
  ];
  const file = candidates.find((p) => existsSync(p));
  if (!file) {
    return {
      brandName: 'Blackfram',
      legalName: 'Devanna Ramdurg',
      registeredAddress: '',
      operatingAddress: '',
      phone: '',
      supportEmail: 'support@blackfram.com',
      domain: 'blackfram.com',
      gstin: '',
      gstIncludedInPrice: false,
    };
  }
  const src = readFileSync(file, 'utf8');
  return {
    brandName: extractString(src, 'brandName', 'Blackfram'),
    legalName: extractString(src, 'legalName', 'Devanna Ramdurg'),
    registeredAddress: extractString(src, 'registeredAddress', ''),
    operatingAddress: extractString(src, 'operatingAddress', ''),
    phone: extractString(src, 'phone', ''),
    supportEmail: extractString(src, 'supportEmail', 'support@blackfram.com'),
    domain: extractString(src, 'domain', 'blackfram.com'),
    gstin: extractString(src, 'gstin', ''),
    gstIncludedInPrice: /gstIncludedInPrice\s*:\s*true/.test(src),
  };
}
