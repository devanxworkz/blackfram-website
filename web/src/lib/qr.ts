/**
 * Lightweight, zero-dependency QR Code SVG generator (Byte mode, ECC Level L, Versions 1–6).
 * Generates a real, scannable ISO/IEC 18004 QR matrix locally without external APIs.
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255]!;
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!;
}

function rsGenerator(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(poly.length + 1).fill(0);
    const root = GF_EXP[i]!;
    for (let j = 0; j < poly.length; j++) {
      next[j]! ^= poly[j]!;
      next[j + 1]! ^= gfMul(poly[j]!, root);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: number[], ecLen: number): number[] {
  const gen = rsGenerator(ecLen);
  const res = [...data, ...new Array<number>(ecLen).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const factor = res[i]!;
    if (factor !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j]! ^= gfMul(gen[j]!, factor);
      }
    }
  }
  return res.slice(data.length);
}

// Level L capacities (bytes) & EC codewords per single block for Versions 1..6
const VERSIONS = [
  { version: 1, size: 21, totalData: 19, ecCount: 7, maxBytes: 17, align: [] as number[] },
  { version: 2, size: 25, totalData: 34, ecCount: 10, maxBytes: 32, align: [6, 18] },
  { version: 3, size: 29, totalData: 55, ecCount: 15, maxBytes: 53, align: [6, 22] },
  { version: 4, size: 33, totalData: 80, ecCount: 20, maxBytes: 78, align: [6, 26] },
  { version: 5, size: 37, totalData: 108, ecCount: 26, maxBytes: 106, align: [6, 30] },
  { version: 6, size: 41, totalData: 136, ecCount: 18, maxBytes: 134, align: [6, 34] }, // 2 blocks in v6 handled below if needed
];

export function generateQrMatrix(text: string): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(text));
  const v = VERSIONS.find((ver) => bytes.length <= ver.maxBytes) ?? VERSIONS[4]!;
  const clamped = bytes.slice(0, v.maxBytes);

  // Build bitstream: mode 0100 (4 bits) + count (8 bits) + data + terminator + padding
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(clamped.length, 8);
  for (const b of clamped) pushBits(b, 8);
  const maxBits = v.totalData * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  const pads = [0xec, 0x11];
  let p = 0;
  while (bits.length < maxBits) {
    pushBits(pads[p % 2]!, 8);
    p++;
  }

  const dataWords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let w = 0;
    for (let j = 0; j < 8; j++) w = (w << 1) | bits[i + j]!;
    dataWords.push(w);
  }

  // Version 6 has 2 blocks of (68 data, 18 ec)
  let codewords: number[];
  if (v.version === 6) {
    const b1 = dataWords.slice(0, 68);
    const b2 = dataWords.slice(68, 136);
    const e1 = rsRemainder(b1, 18);
    const e2 = rsRemainder(b2, 18);
    codewords = [];
    for (let i = 0; i < 68; i++) {
      codewords.push(b1[i]!, b2[i]!);
    }
    for (let i = 0; i < 18; i++) {
      codewords.push(e1[i]!, e2[i]!);
    }
  } else {
    const ec = rsRemainder(dataWords, v.ecCount);
    codewords = [...dataWords, ...ec];
  }

  const N = v.size;
  const grid: (boolean | null)[][] = Array.from({ length: N }, () => new Array<boolean | null>(N).fill(null));
  const reserved: boolean[][] = Array.from({ length: N }, () => new Array<boolean>(N).fill(false));

  const setMod = (r: number, c: number, dark: boolean) => {
    if (r >= 0 && r < N && c >= 0 && c < N) {
      grid[r]![c] = dark;
      reserved[r]![c] = true;
    }
  };

  const drawFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const dark =
          inBox &&
          (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setMod(r0 + r, c0 + c, dark);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, N - 7);
  drawFinder(N - 7, 0);

  // Timing patterns
  for (let i = 8; i < N - 8; i++) {
    setMod(6, i, i % 2 === 0);
    setMod(i, 6, i % 2 === 0);
  }

  // Alignment pattern
  if (v.align.length === 2) {
    const pos = v.align[1]!;
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const dark = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
        setMod(pos + r, pos + c, dark);
      }
    }
  }

  // Dark module & reserve format info
  setMod(N - 8, 8, true);
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      reserved[8]![i] = true;
      reserved[i]![8] = true;
    }
  }
  for (let i = 0; i < 8; i++) {
    reserved[8]![N - 1 - i] = true;
    reserved[N - 1 - i]![8] = true;
  }

  // Place data bits (mask 0: (r + c) % 2 === 0)
  const bitStream: number[] = [];
  for (const cw of codewords) {
    for (let b = 7; b >= 0; b--) bitStream.push((cw >> b) & 1);
  }

  let idx = 0;
  let up = true;
  for (let col = N - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let rowStep = 0; rowStep < N; rowStep++) {
      const r = up ? N - 1 - rowStep : rowStep;
      for (const c of [col, col - 1]) {
        if (!reserved[r]![c]) {
          const bit = idx < bitStream.length ? bitStream[idx++]! : 0;
          const masked = (r + c) % 2 === 0 ? bit ^ 1 : bit;
          grid[r]![c] = masked === 1;
        }
      }
    }
    up = !up;
  }

  // Format info for ECC Level L (01) + Mask 0 (000) -> 01000 -> BCH + mask 101010000010010 = 111011111000100
  const fmt = 0b111011111000100;
  for (let i = 0; i < 15; i++) {
    const dark = ((fmt >> (14 - i)) & 1) === 1;
    if (i < 6) grid[8]![i] = dark;
    else if (i === 6) grid[8]![7] = dark;
    else if (i === 7) grid[8]![8] = dark;
    else if (i === 8) grid[7]![8] = dark;
    else grid[14 - i]![8] = dark;

    if (i < 8) grid[N - 1 - i]![8] = dark;
    else grid[8]![N - 15 + i] = dark;
  }

  return grid.map((row) => row.map((cell) => Boolean(cell)));
}

export function qrSvgString(url: string, fg = '#111827', bg = '#ffffff', size = 256): string {
  const matrix = generateQrMatrix(url);
  const N = matrix.length;
  const quiet = 4;
  const total = N + quiet * 2;
  const rects: string[] = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (matrix[r]![c]) {
        rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" fill="${fg}" />`);
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${bg}" />${rects.join('')}</svg>`;
}
