import fs from 'node:fs';
import path from 'node:path';

const stitchDir = 'design/stitch';
const entries = fs.readdirSync(stitchDir, { withFileTypes: true }).filter((d) => d.isDirectory());
const map = new Map();

for (const e of entries) {
  const f = path.join(stitchDir, e.name, 'code.html');
  if (!fs.existsSync(f)) continue;
  const html = fs.readFileSync(f, 'utf8');

  const imgRe = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let m;
  while ((m = imgRe.exec(html))) {
    const url = m[1];
    const altM = m[0].match(/alt=["']([^"']*)["']/i);
    const alt = altM ? altM[1] : '';
    if (!map.has(url)) map.set(url, { url, screens: new Set(), alts: new Set() });
    map.get(url).screens.add(e.name);
    if (alt) map.get(url).alts.add(alt);
  }

  const cssRe = /url\(["']?([^"')]+)["']?\)/gi;
  while ((m = cssRe.exec(html))) {
    const url = m[1];
    if (url.startsWith('data:')) continue;
    if (!map.has(url)) map.set(url, { url, screens: new Set(), alts: new Set() });
    map.get(url).screens.add(`${e.name} (CSS)`);
  }
}

console.log('Total unique URLs:', map.size);
for (const v of map.values()) {
  console.log(JSON.stringify({ url: v.url, screens: [...v.screens], alts: [...v.alts] }));
}
