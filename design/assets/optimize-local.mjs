import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const UPLOAD_DIR = 'C:/Users/Umesh/.gemini/antigravity/brain/dede4961-1e68-494f-80c4-b0449c281955/.user_uploaded';

const ITEMS = [
  { file: 'media_1797344527082_03bfa77a.jpg', slug: 'plated-dish', use: 'cover' },
  { file: 'media_1797344527085_d4c28daa.jpg', slug: 'kettlebell-session', use: 'cover' },
  { file: 'media_1797344527090_42cd6ae2.jpg', slug: 'meera-avatar', use: 'avatar' },
  { file: 'media_1797344527116_a450ac2d.jpg', slug: 'ananya-avatar', use: 'avatar' },
  { file: 'media_1797344527134_62caad5f.jpg', slug: 'vikram-avatar', use: 'avatar' },
  { file: 'media_1797344527154_1a2ee185.jpg', slug: 'warm-film-presets', use: 'product' },
  { file: 'media_1797344527166_582fa484.jpg', slug: 'kabir-avatar', use: 'avatar' },
  { file: 'media_1797344527184_ed5795bf.jpg', slug: 'meera-studio', use: 'cover' },
  { file: 'media_1797344527197_27785cc8.jpg', slug: 'creator-field-zine', use: 'product' },
  { file: 'media_1797344527211_86e6f5a7.jpg', slug: 'gear-film-stocks', use: 'product' },
  { file: 'media_1797344527235_bd3d09af.jpg', slug: 'kyoto-video-thumb', use: 'video_thumb' },
];

const origDir = 'design/assets/original';
const webOutDir = 'web/public/samples';
const mktOutDir = 'marketing/public/samples';

fs.mkdirSync(origDir, { recursive: true });
fs.mkdirSync(webOutDir, { recursive: true });
fs.mkdirSync(mktOutDir, { recursive: true });

const manifest = [];

for (const item of ITEMS) {
  const srcPath = path.join(UPLOAD_DIR, item.file);
  const origPath = path.join(origDir, `${item.slug}.jpg`);
  fs.copyFileSync(srcPath, origPath);
  const buf = fs.readFileSync(origPath);

  const outputs = [];
  if (item.use === 'avatar') {
    for (const w of [256, 512]) {
      const outName = `${item.slug}-${w}.webp`;
      const outBuf = await sharp(buf)
        .resize(w, w, { fit: 'cover', position: 'attention' })
        .webp({ quality: 82 })
        .toBuffer();
      fs.writeFileSync(path.join(webOutDir, outName), outBuf);
      fs.writeFileSync(path.join(mktOutDir, outName), outBuf);
      outputs.push({ width: w, path: `/samples/${outName}`, bytes: outBuf.length });
    }
  } else {
    for (const w of [800, 1280]) {
      const outName = `${item.slug}-${w}.webp`;
      const outBuf = await sharp(buf)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
      fs.writeFileSync(path.join(webOutDir, outName), outBuf);
      fs.writeFileSync(path.join(mktOutDir, outName), outBuf);
      outputs.push({ width: w, path: `/samples/${outName}`, bytes: outBuf.length });
    }
  }

  manifest.push({
    slug: item.slug,
    use: item.use,
    status: 'OK',
    source: 'User-supplied Google Flow image',
    originalFile: origPath.replace(/\\/g, '/'),
    outputs,
  });
  console.log(`OK: ${item.slug} -> ${outputs.map((o) => `${o.width}w:${Math.round(o.bytes / 1024)}KB`).join(', ')}`);
}

fs.writeFileSync('design/assets/manifest.json', JSON.stringify(manifest, null, 2));
const credits = [
  '# Design Sample Image Credits',
  '',
  '| Slug | Intended Use | Status | Source |',
  '|---|---|---|---|',
  ...manifest.map((m) => `| \`${m.slug}\` | ${m.use} | ${m.status} | ${m.source} |`),
  '',
];
fs.writeFileSync('design/assets/CREDITS.md', credits.join('\n'));
console.log('All 11 images optimized and manifest updated.');
