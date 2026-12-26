import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const distDir = join(rootDir, 'dist');
const ssrDir = join(rootDir, 'dist-ssr');
const siteUrl = (process.env.MARKETING_URL ?? process.env.VITE_MARKETING_URL ?? 'https://blackfram.com').replace(/\/$/, '');

const ROUTES = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/features', priority: '0.8', changefreq: 'weekly' },
  { path: '/pricing', priority: '0.9', changefreq: 'weekly' },
  { path: '/tools/creator-fee-calculator', priority: '0.9', changefreq: 'monthly' },
  { path: '/compare/linktree-alternative', priority: '0.9', changefreq: 'monthly' },
  { path: '/compare/stan-store-alternative', priority: '0.9', changefreq: 'monthly' },
  { path: '/compare/gumroad-alternative-india', priority: '0.9', changefreq: 'monthly' },
  { path: '/compare/bento-alternative', priority: '0.9', changefreq: 'monthly' },
  { path: '/for/instagram-shops', priority: '0.8', changefreq: 'monthly' },
  { path: '/for/digital-product-creators', priority: '0.8', changefreq: 'monthly' },
  { path: '/for/ugc-creators', priority: '0.8', changefreq: 'monthly' },
  { path: '/about', priority: '0.5', changefreq: 'monthly' },
  { path: '/contact', priority: '0.5', changefreq: 'monthly' },
  { path: '/privacy', priority: '0.3', changefreq: 'yearly' },
  { path: '/terms', priority: '0.3', changefreq: 'yearly' },
  { path: '/refund-policy', priority: '0.3', changefreq: 'yearly' },
  { path: '/shipping-policy', priority: '0.3', changefreq: 'yearly' },
];

const template = readFileSync(join(distDir, 'index.html'), 'utf8');
const serverEntry = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);

for (const route of ROUTES) {
  const { html, head } = serverEntry.render(route.path);
  const pageHtml = template
    .replace('<!--app-head-->', head)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`);

  const outFile =
    route.path === '/'
      ? join(distDir, 'index.html')
      : join(distDir, route.path.slice(1), 'index.html');

  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, pageHtml, 'utf8');
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.map(
  (r) => `  <url>
    <loc>${siteUrl}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`,
).join('\n')}
</urlset>
`;
writeFileSync(join(distDir, 'sitemap.xml'), sitemap, 'utf8');
rmSync(ssrDir, { recursive: true, force: true });

console.log(`[prerender] Pre-rendered ${ROUTES.length} routes + generated sitemap.xml`);
