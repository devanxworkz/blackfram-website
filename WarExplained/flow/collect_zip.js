// WarExplained: run with the browser's javascript tool ON THE FLOW PROJECT PAGE, after the user says all images are generated.
// It works in the BACKGROUND (a long javascript call would time out): this call only starts the job and returns at once.
// The job scrolls the gallery to load every image, reads each tile's title, fetches every image with the user's own session
// (ORIGINAL files, no conversion in the browser: ~250 KB each, so 300 images ≈ 75 MB), adds archive photos (public-domain URLs that allow
// cross-origin download, e.g. upload.wikimedia.org / thumb.wikimedia.org), writes titles.json (file -> Flow title), packs everything into
// ONE zip and starts ONE download. The user clicks "Save" once. unpack_images.py converts everything to PNG afterwards.
//
// Usage: set CFG, paste the whole file as the code to run. Then poll every ~15 s with:   window.__warZip
//   -> {state: 'scanning' | 'fetching' | 'zipping' | 'saved-window-opened' | 'error', done, total, zipMB, untitled, photoFail, error}
// When state is 'saved-window-opened', tell the user to click Save.
//
//   CFG.zipName  file name of the zip, e.g. "Pearl_Harbor_images.zip"
//   CFG.photos   [{name: "P01_Arizona_burning", url: "https://upload.wikimedia.org/..."}]  (optional)
//   CFG.dry      true = build the zip but do not download it (a test)
var CFG = {zipName: 'VIDEO_images.zip', photos: [], dry: false};
window.__warZip = {state: 'scanning', done: 0, total: 0};
(async () => {
  const S = window.__warZip;
  try {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const got = new Map();
    const grab = () => {
      for (const i of document.querySelectorAll('img')) {
        if (i.naturalWidth > 800 && !got.has(i.src)) got.set(i.src, i.closest('[aria-label]')?.getAttribute('aria-label') || '');
      }
    };
    const sc = [...document.querySelectorAll('*')]
      .filter((e) => e.scrollHeight > e.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(e).overflowY))
      .sort((a, b) => b.scrollHeight - a.scrollHeight)[0];
    for (let k = 0; k < 600; k++) {
      grab(); S.total = got.size;
      if (!sc) break;
      const before = sc.scrollTop;
      sc.scrollTop += 600;
      await sleep(300);
      if (sc.scrollTop === before) { await sleep(800); grab(); if (sc.scrollTop === before) break; }
    }
    if (sc) sc.scrollTop = 0;
    S.state = 'fetching'; S.total = got.size + CFG.photos.length;
    const ext = (t) => (/png/.test(t) ? 'png' : /jpe?g/.test(t) ? 'jpg' : /webp/.test(t) ? 'webp' : 'img');
    const clean = (s) => s.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_').slice(0, 60) || 'image';
    const files = [], titles = {}, untitled = [], used = new Set();
    let n = 0;
    for (const [src, label] of got) {
      n++;
      const m = label.match(/\bS\s?(\d{1,4})\b/i);
      let name = m ? `S${m[1].padStart(3, '0')}` : `U${String(n).padStart(3, '0')}`;
      if (used.has(name)) name += `_dup${n}`;
      used.add(name);
      const r = await fetch(src, {credentials: 'include'});
      const b = await r.blob();
      const file = `images/${name}.${ext(b.type)}`;
      files.push({name: file, data: new Uint8Array(await b.arrayBuffer())});
      titles[file] = label;
      if (!m) untitled.push(file);
      S.done++;
    }
    const photoFail = [];
    for (const p of CFG.photos) {
      try {
        const r = await fetch(p.url, {mode: 'cors'});
        if (!r.ok) throw new Error(r.status);
        const b = await r.blob();
        files.push({name: `photos/${clean(p.name)}.${ext(b.type)}`, data: new Uint8Array(await b.arrayBuffer())});
      } catch (e) { photoFail.push(p.name + ' (' + e.message + ')'); }
      S.done++;
    }
    files.push({name: 'titles.json', data: new TextEncoder().encode(JSON.stringify(titles, null, 1))});
    S.state = 'zipping';
    // minimal ZIP writer (stored: images are already compressed)
    const crcT = new Uint32Array(256).map((_, k) => { let c = k; for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
    const crc = (b) => { let c = ~0; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
    const enc = new TextEncoder();
    const parts = [], cd = [];
    let off = 0;
    for (const f of files) {
      const nm = enc.encode(f.name), c32 = crc(f.data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint32(14, c32, true); h.setUint32(18, f.data.length, true); h.setUint32(22, f.data.length, true); h.setUint16(26, nm.length, true);
      parts.push(h.buffer, nm, f.data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint32(16, c32, true); c.setUint32(20, f.data.length, true); c.setUint32(24, f.data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      cd.push(c.buffer, nm);
      off += 30 + nm.length + f.data.length;
      await sleep(0);
    }
    const cdSize = cd.reduce((s, x) => s + (x.byteLength ?? x.length), 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
    const zip = new Blob([...parts, ...cd, e.buffer], {type: 'application/zip'});
    Object.assign(S, {zipMB: +(zip.size / 1e6).toFixed(1), images: got.size, untitled, photoFail, zipName: CFG.zipName});
    if (!CFG.dry) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(zip); a.download = CFG.zipName; document.body.append(a); a.click(); a.remove();
      S.state = 'saved-window-opened';
    } else S.state = 'dry-done';
  } catch (err) { S.state = 'error'; S.error = String(err && err.message || err); }
})();
'started: poll window.__warZip';
