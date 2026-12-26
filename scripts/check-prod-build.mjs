import fs from 'node:fs';
import path from 'node:path';

const isProd = process.env.NODE_ENV === 'production';

const FORBIDDEN_STRINGS = [
  '1,840',
  '99.9%',
  'Rohan Kulkarni',
  'Diya Menon',
  'lorem',
];

const REQUIRED_BUSINESS_FIELDS = [
  'legalName',
  'registeredAddress',
  'operatingAddress',
  'phone',
  'supportEmail',
  'grievanceOfficerName',
  'grievanceOfficerEmail',
  'domain',
];

const errors = [];

// 1. Check business.config.ts fields in production
if (isProd) {
  const cfgText = fs.readFileSync('business.config.ts', 'utf8');
  for (const field of REQUIRED_BUSINESS_FIELDS) {
    const m = cfgText.match(new RegExp(`${field}\\s*:\\s*['"\`]([^'"\`]*)['"\`]`));
    const val = (m?.[1] ?? '').trim();
    if (!val || val.includes('___')) {
      errors.push(`business.config.ts: "${field}" is empty or still a placeholder ("___").`);
    }
  }
}

// 2. Scan built output in web/dist and marketing/dist for forbidden strings
function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(html|js|css|svg|json)$/i.test(entry.name)) out.push(full);
  }
  return out;
}

const files = [...walk('web/dist'), ...walk('marketing/dist')];
for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  for (const needle of FORBIDDEN_STRINGS) {
    if (new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(content)) {
      errors.push(`Forbidden string "${needle}" found in built file: ${file}`);
    }
  }
}

if (errors.length > 0) {
  console.error('Production build check FAILED:');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`Build check passed (${files.length} built files scanned, NODE_ENV=${process.env.NODE_ENV ?? 'development'}).`);
