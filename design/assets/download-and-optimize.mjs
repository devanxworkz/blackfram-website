import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ASSETS = [
  {
    slug: 'kyoto-video-thumb-alt',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrBi7exJnLcuHBULsaslLjjEuRL2S2CbcV53NDryfIqcsg6aNqnw0gb0R54gop8R1x1tZlMTMHgXntadNEVZyf3zp72z25hmL8fO478ioMqCbetRzegl7ntvjL1OspAZBGUZgvf7w2pu9LH2MeSMlf3gVIznXJiZX0BAbFZgU8hRF_cKf9eNVlyvr9LFNigyHaWRXuxHyOYDdUKW_5IhjTw-YMo1SAzJ3c7TpRlYRbz16MsZnSo0V8hHhmCKgg',
    use: 'video_thumb',
    alt: 'Kyoto at Dawn',
    screens: ['content_showcase', 'page_editor_ai_generator'],
  },
  {
    slug: 'analog-camera-gear',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrDImpQ5_h_uf3i7gdzHeWv66Llj5OinMKWJI5W36IZta-hqVOL9pNs2_C09XcRW2ZmFmCImABREm23hg1NSI2LyKvDmzlzZomnOtfzOYXazOvXSyF29KVEqOuUHiLv6T5nKqOpOye6lIpco-QiL26FEddfp4mIJatwJu8yAPwuUEpprN9Ps48QOqEgsp7sl5rpAnhji99FGtrjDP6AAg_vQezjRxzqdS3RQ1CNIvr5Z5Y9pFZmeWUewxQ',
    use: 'product',
    alt: 'Analog Camera Gear & Warm Film Presets',
    screens: ['content_showcase', 'products_storefront'],
  },
  {
    slug: 'ananya-avatar-alt',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrC2ZJ3KH16Q0f8V9zRHpYhJj_UUJz_qV2p-Woz6TUr7mCelPz7CJYFk0A8AqawSIz1M7OHtgKL3HaZSPyV-V6dWTCCkBS3CQvyC3WuWBhS7qTpmw2dQMOxdoswBwTX0c3TPiiafwlyCsDpmIpFqWhazbXNxWToY0RfXPm0fATadtl7Ecm3GmbkXfXNiOiIJYI8KTC1zsAg7yMc3CYCxmxrPv8DdwrHSEeUwIc3UXwPPcJFEhMKMag',
    use: 'avatar',
    alt: 'Ananya Rao',
    screens: ['creator_dashboard_overview', 'page_editor_ai_generator'],
  },
  {
    slug: 'ananya-avatar',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrD6g9va4tdXr5KChG2RuIeKGaStYXmUS5uo7iHw8p0DdGY80G20up_27MX-Vzo8QdKtCN55jFw-rG-bFaCba3COhOLzwXhN-xoWZ5IegU-aF-eB30JZQB5L7IBoy6ep7kdTidFS5tpV6h8XRxCOgXK4hz-_CnY1B5EpggSvaip2Djqd5z5mM9MLaiGlztx-RM-GPdtH5oyNSEEE0zDlJSXOHdJspaZwaU0Gv0wo-8KolstSbxfL7Q',
    use: 'avatar',
    alt: 'Ananya Rao portrait',
    screens: [
      'creator_dashboard_overview_dark',
      'marketing_landing_pricing',
      'my_page_share_quick_actions',
      'onboarding_step_1_creator_identity',
      'page_editor_ai_generator_dark',
      'public_creator_page_dark_u_ananya',
      'public_creator_page_u_ananya',
      'public_media_kit_u_ananya_media_kit',
      'themes_appearance_dark',
      'themes_templates_gallery',
    ],
  },
  {
    slug: 'kyoto-video-thumb',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrAbD2Rx8wX2DnSEVJKXq5nVCiZxqlgiC1jW3v3iURl0oU2r3OAzcCXT5Y2OdamPcseQCl6MgQfS7lebFH_I909YXXXibCyF4ka1nkRKTrgHmCHP4Zf3KxdAoerQUwxBB3j_gae5u40YI6UqwwB1J7EeX3sBOJKjb6I0LelPQWjKAS4ayCgnAQ5T79_VWXuZWXQpnmO-16IQjBh4O9FUgQcpLhCFq2el98SAkq13gKGQv_yle7K-20ZMrfe3kQ',
    use: 'video_thumb',
    alt: 'Kyoto at Dawn — 14 min film',
    screens: [
      'marketing_landing_pricing',
      'my_page_share_quick_actions',
      'page_editor_ai_generator_dark',
      'public_creator_page_dark_u_ananya',
      'public_creator_page_u_ananya',
    ],
  },
  {
    slug: 'vikram-avatar',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrAQGRNEIJ_oSclaHG_pIvBieBkJaniSFEm9JH8LRZl5JLYKnagAGxCabkNcpX_L0tK638iRXEUPNEIlGFm9EK--WHDe67JuANB8V276xLTaLiicHtTBwqRCj6a9ryCphKs67tF_HbOlGAC-UBgBGkchD3m04ByGq_dzgVWGljMioNhW7lAJSn7PsomfmgTIOWE4WhoHX4ygw2HvbnClsMsQf4hHnDuYocLfGjjepM48iWNKjsz-',
    use: 'avatar',
    alt: 'Vikram Nair portrait',
    screens: ['marketing_landing_pricing', 'public_creator_page_fitness_coach_u_vikramfit'],
  },
  {
    slug: 'kettlebell-session',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrCQ4Z_DqmQ6FsdUW0yfhACPzPGby8oqFe9ksFO-S3eI07Zxz8GmcDNh95pQv0k9wI_MG27-SrU5EEcCCvN6MlaSzLOKGZ6KENU921AMFYo-pFpk5UszjDZbl5mGLXucMMcZtAjFvVuypK8mvcxpNQwh8VUvIc-xvtjZYuP4IXN_zx8ldwrGgR_tZLXQX-tPVIxNCcy-t8R5BKcY4lEOfgas36u7LRelkd5aYrT-SaJGsDwrp6P_xXw--w',
    use: 'cover',
    alt: 'Kettlebell mobility session',
    screens: ['marketing_landing_pricing', 'public_creator_page_fitness_coach_u_vikramfit'],
  },
  {
    slug: 'meera-avatar',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrCAxEsOnZAmoRAiS0vKKueDY2F4UqEXIC67IcuC6-hl5F9PjCKQY1cKOrRCy3z1CiPJRm5KoZ1OmycjJknfgSN5NmX_bCJGNZ9sZ_-opsCmRpQ8VHUVJeZAl6SnAoXEkzIX1ZIiBXDStA-pOOwRgl6hd4DiqkJJvUrtKqf7ckfx5sny_nUslEdivXT2RZvm4N5JPUh9_GnQEN6qG34ZyXtz1zN0IoQYSjM8Typ5Epd0U1HaKh73',
    use: 'avatar',
    alt: 'Meera Sen portrait',
    screens: ['marketing_landing_pricing', 'public_creator_page_musician_u_meeraaudio'],
  },
  {
    slug: 'meera-studio',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrBQ-NBBh7fq9sSvnFnmKfHxV11oesfy72MPWwokiYYoGWtUl-ioothsecgl0U0KNvpPZ5PYwwWAw3qUBid_jxvYdWX1daMuhFqjRyIPHWRP1tiHNgEi5ScEOLJMRzkYbXyyxoGFoiw-BZBpJrcjVIPOTnwGK102Zy54LqML5z5c9RS2iExYAfjbm4qzkOMKzmrBtdTE1bep8DCmkiAyxbfbg4iFnaY_lx-x_mDCEBsowTb8HQdYU_W5vQ',
    use: 'cover',
    alt: 'Meera Sen studio session',
    screens: ['marketing_landing_pricing', 'public_creator_page_musician_u_meeraaudio'],
  },
  {
    slug: 'kabir-avatar',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrCiYbUGw9qYdj8v43nUqYWcM-lNFKzJ83MxV3jVZqlARcNWbdmg_cUryWblLdvHX4afsSaMauk8QAPHBD5dliCsmT6q9QPuXAdNOoESiQiWYj1oHDwXoeZj7fftZZycKvhGye7n2z1xHjh9tidCEVST6nax-gcH-NS8moh06_KD9ZHpCYuRvlUEv_q-23BhTSFz5V_yTAoUk5ilvVOgT9gAbPCSThfJo74Y6LRs4UQ_ai8d-3Y8',
    use: 'avatar',
    alt: 'Kabir Kapoor portrait',
    screens: ['marketing_landing_pricing', 'public_creator_page_food_creator_u_kabircooks'],
  },
  {
    slug: 'plated-dish',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrCgCZaC-N5FixCsfGEfmhAzviq_716mthrhc5_P6_C3svccpcObXRplUfsDovPU0pSg2tQc0M8SYeK6jZ2Dykv3sQFoAqL8jJCam8BmgrZysh60TmXUz3LnfnOCIius0pmOgJe-f24b-jb3BuqT8CdnFqUdODSS4a2kedK99a2OSVktlaTcWtHL156Su2TNkLdYpVBZ81e4MEJIRN8pBVG0RVPDQjQ3fxtxhNJycNz1HZrJ',
    use: 'cover',
    alt: 'Plated regional dish',
    screens: ['marketing_landing_pricing', 'public_creator_page_food_creator_u_kabircooks'],
  },
  {
    slug: 'rohan-portrait',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrD__qFojMR8sGoKN8B2zhmp1UFhfapym1qXyHtLfxbOW7lxVTlA0vyIytfM-o1SznJx-zh-Vv5kkN8wA-17KlZu3p6So7ZtISZ6HAi0zLjkQwGLukaasv5uZZXfLT5yHd0bvytNHlK8u4B20VSnrFZdi7j9Aa3-Myqjj6Z6H4pF5FYHROHMJ1vLMvzoYK-nCWn0DSOP-bbuU5o506tKeTaLZVoxsIcGql8yTpF7PVlf31LFDiDe',
    use: 'portrait',
    alt: 'Product Designer template portrait',
    screens: ['marketing_landing_pricing'],
  },
  {
    slug: 'diya-portrait',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrCzDL66w7EE85zzzobIJkHvr5GCLCPF7-laGSmGYNFOuH3mJmgXssP8ObgcqRmLQvCxDmM94gB3_5JohRXLgDRrgPorGwbsnc6HQXaK-x8mSOHLMsdF6Fj6k8zLgLuIODgFVkBTI9UAMsQJD2SsyvWz2PVNsSAWMPViTQtUkPouaAFwzof6AAGJ2ry6hjH486GOTS71Km69bN_et-LfUZNEl-cryuKJ31i6MF6CiXMM11JPxg',
    use: 'portrait',
    alt: 'Craft Studio template portrait',
    screens: ['marketing_landing_pricing'],
  },
  {
    slug: 'creator-field-zine',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrC7NEsF9eFhK-N4K7W2FZcm0fxFpMqx2PLe84qwH7hw8R3Q9KHbzeeW0i76avlGEFpZtPyazG4gi8Kbr3DSZ9Y-1wF5r7dslLtLvmtWCR8NlSvpeyHdKyKKZ__VNZuculZO-9i7R1jxTnZw7e7BhO8FYeYcLDpTMaeSdXoX-lEo44FLK2e_XWEVxyCcduFbjlgfqQQkYibpZBUeucv-nlcQst7eV7mc4KrKYHRKaQvk3lMmmt1-ag',
    use: 'product',
    alt: 'Creator Field Zine',
    screens: ['products_storefront', 'products_storefront_dark', 'products_storefront_mobile', 'products_storefront_mobile_dark'],
  },
  {
    slug: 'warm-film-presets',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrAxuABYu6XSmIrkJ0K6SgRkyEIU-YG4A7AET66LEMR4NF6_ipQlsQSjpXUTY1NgqvGciX2OLvSDhXKycGk3J0hN4408EEoH8P7UME7Hs5BVH8e4ZwVVMpUtxlqsKscjMLtITkdyImyPPwcgtQ9lHtbBqmnashVoLWT8ao_INgOaM3QkIFMUB7mtSEO1Ue8ZQlQhZpHgmEzIEjx4UVgK4HXeCIMziRR3S0P5TIe3hgLTvfA7WrJ9i9Lt6g',
    use: 'product',
    alt: '2026 Kyoto Analog Film Presets',
    screens: ['products_storefront_dark', 'products_storefront_mobile', 'products_storefront_mobile_dark', 'public_creator_page_dark_u_ananya', 'public_creator_page_u_ananya'],
  },
  {
    slug: 'gear-film-stocks',
    url: 'https://lh3.googleusercontent.com/aida/ALJJyrCMIrrmPv9ppgnCtxsIIQprHYbueEQHsNEZsOUHqGz5KhmkzsAHbTRGgR3UgHKxSwACM866oNYYCuVMPjqzEplD6vo_ADF1J5D6te1DX5uyIc42cSai3tYLrWO7563_aU72VK_WOBXCz3O9thOt5VppKpXk2JTPqJo7rnll5u7pxXSQsPvR__vTzQS5kdhog9qxkQm7nzl7UTre5UsBoZNm7qqBMUUVhc4Vmr8gD-84ShF5oas_nQ',
    use: 'product',
    alt: 'Gear & Film Stocks',
    screens: ['public_creator_page_dark_u_ananya', 'public_creator_page_food_creator_u_kabircooks', 'public_creator_page_u_ananya'],
  },
];

const origDir = 'design/assets/original';
const webOutDir = 'web/public/samples';
const mktOutDir = 'marketing/public/samples';

fs.mkdirSync(origDir, { recursive: true });
fs.mkdirSync(webOutDir, { recursive: true });
fs.mkdirSync(mktOutDir, { recursive: true });

const manifest = [];

for (const item of ASSETS) {
  const entry = {
    slug: item.slug,
    url: item.url,
    use: item.use,
    alt: item.alt,
    screens: item.screens,
    status: 'OK',
    originalFile: null,
    outputs: [],
  };

  try {
    const res = await fetch(item.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) {
      throw new Error(`Expected image/*, got ${contentType || 'unknown'} (redirected to ${res.url.slice(0, 60)})`);
    }
    const ext = contentType.includes('png') ? 'png' : contentType.includes('webp') ? 'webp' : 'jpg';
    const origPath = path.join(origDir, `${item.slug}.${ext}`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(origPath, buf);
    entry.originalFile = origPath.replace(/\\/g, '/');

    const widths = item.use === 'avatar' || item.use === 'portrait' ? [256, 512] : [800, 1280];
    for (const w of widths) {
      const fileName = `${item.slug}-${w}.webp`;
      const outBuf = await sharp(buf)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
      fs.writeFileSync(path.join(webOutDir, fileName), outBuf);
      fs.writeFileSync(path.join(mktOutDir, fileName), outBuf);
      entry.outputs.push({ width: w, path: `/samples/${fileName}`, bytes: outBuf.length });
    }
    console.log(`OK: ${item.slug} (${buf.length} bytes -> ${entry.outputs.map((o) => `${o.width}w:${o.bytes}B`).join(', ')})`);
  } catch (err) {
    entry.status = 'MISSING';
    entry.error = String(err?.message || err);
    console.warn(`MISSING: ${item.slug} -> ${entry.error}`);
  }
  manifest.push(entry);
}

fs.writeFileSync('design/assets/manifest.json', JSON.stringify(manifest, null, 2));

const creditsLines = [
  '# Design Sample Image Credits',
  '',
  'All images below were extracted from the approved Google Stitch design exports (`design/stitch/**/code.html`) and converted to local WebP assets for development/sample previews.',
  '',
  '| Slug | Intended Use | Status | Source | License / Notes |',
  '|---|---|---|---|---|',
  ...manifest.map(
    (m) =>
      `| \`${m.slug}\` | ${m.use} | ${m.status} | Stitch export (\`${m.screens[0]}\`) | Project-supplied Google Stitch design asset; replace with creator-uploaded or licensed photography before commercial launch if required. |`,
  ),
  '',
];
fs.writeFileSync('design/assets/CREDITS.md', creditsLines.join('\n'));
console.log(`\nManifest written: ${manifest.filter((m) => m.status === 'OK').length}/${manifest.length} downloaded.`);
