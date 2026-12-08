/**
 * Dependency-free QR code encoder: byte mode (UTF-8), error correction level M,
 * versions 1-10 (up to 213 bytes, enough for long URLs or a short paragraph).
 *
 * Standard pipeline (ISO/IEC 18004): data encoding + padding, Reed-Solomon ECC,
 * block interleaving, matrix placement, function patterns, format/version info,
 * and mask selection with the four penalty rules.
 */

/** Encoded QR matrix plus the parameters chosen for it. */
export type QrCode = {
  size: number; // side length in modules (finder patterns included)
  modules: boolean[][]; // row-major; true = dark
  version: number; // QR version (1-10)
  ecc: "M"; // error correction level
};

// --- Tables (index = version; index 0 is unused) ----------------------------

/** Total codewords (data + ECC) per version. */
const TOTAL_CODEWORDS = [-1, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
/** ECC codewords per block at level M. */
const ECC_PER_BLOCK = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
/** Number of ECC blocks at level M. */
const NUM_BLOCKS = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
/** Alignment pattern centre coordinates per version. */
const ALIGNMENT: number[][] = [
  [], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
  [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
];

// --- Galois field GF(256) arithmetic (primitive polynomial 0x11D) ----------

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  GF_EXP[i] = x;
  GF_LOG[x] = i;
  x <<= 1;
  if (x & 0x100) x ^= 0x11d;
}
for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];

function gfMul(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

/**
 * Reed-Solomon error correction codewords for one data block.
 * Generator polynomial: g(x) = (x - a^0)(x - a^1)...(x - a^(ecLen-1)).
 */
function reedSolomon(data: number[], ecLen: number): number[] {
  // Build g(x), highest-degree coefficient first.
  let gen = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array<number>(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], GF_EXP[i]);
    }
    gen = next;
  }
  // Remainder of data(x) * x^ecLen divided by g(x).
  const rem = new Array<number>(ecLen).fill(0);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    rem.shift();
    rem.push(0);
    for (let i = 0; i < ecLen; i++) rem[i] ^= gfMul(gen[i + 1], factor);
  }
  return rem;
}

// --- Data encoding ---------------------------------------------------------

/** UTF-8 bytes of the payload (TextEncoder exists in browsers and Node). */
function utf8(text: string): number[] {
  return Array.from(new TextEncoder().encode(text));
}

/** Number of data codewords available at level M for a version. */
function dataCodewords(version: number): number {
  return TOTAL_CODEWORDS[version] - ECC_PER_BLOCK[version] * NUM_BLOCKS[version];
}

/** Character-count indicator width: 8 bits for v1-9, 16 bits for v10+. */
function charCountBits(version: number): number {
  return version < 10 ? 8 : 16;
}

/** Smallest version that fits the payload, or throw when nothing fits. */
function pickVersion(byteLength: number): number {
  for (let version = 1; version <= 10; version++) {
    const needed = 4 + charCountBits(version) + byteLength * 8;
    if (needed <= dataCodewords(version) * 8) return version;
  }
  throw new Error(`QR payload too long: ${byteLength} bytes (max 213 at version 10, level M)`);
}

/** Build the data codewords: mode header, bytes, terminator and padding. */
function encodeData(bytes: number[], version: number): number[] {
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  push(0b0100, 4); // byte mode
  push(bytes.length, charCountBits(version));
  for (const byte of bytes) push(byte, 8);

  const capacity = dataCodewords(version) * 8;
  push(0, Math.min(4, capacity - bits.length)); // terminator
  push(0, (8 - (bits.length % 8)) % 8); // pad to a byte boundary

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let value = 0;
    for (let j = 0; j < 8; j++) value = (value << 1) | bits[i + j];
    codewords.push(value);
  }
  // Remaining capacity is filled with the alternating pad bytes 0xEC, 0x11.
  for (let pad = 0xec; codewords.length < dataCodewords(version); pad ^= 0xfd) {
    codewords.push(pad);
  }
  return codewords;
}

/** Split data into blocks, compute ECC, then interleave everything. */
function interleave(data: number[], version: number): number[] {
  const blocks = NUM_BLOCKS[version];
  const ecLen = ECC_PER_BLOCK[version];
  const total = TOTAL_CODEWORDS[version];
  const shortLen = Math.floor(total / blocks); // data + ECC per short block
  const shortCount = blocks - (total % blocks); // number of short blocks
  const shortDataLen = shortLen - ecLen;

  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;
  for (let i = 0; i < blocks; i++) {
    const len = shortDataLen + (i < shortCount ? 0 : 1);
    const block = data.slice(offset, offset + len);
    offset += len;
    dataBlocks.push(block);
    ecBlocks.push(reedSolomon(block, ecLen));
  }

  const result: number[] = [];
  const maxDataLen = shortDataLen + (shortCount < blocks ? 1 : 0);
  for (let i = 0; i < maxDataLen; i++) {
    for (const block of dataBlocks) if (i < block.length) result.push(block[i]);
  }
  for (let i = 0; i < ecLen; i++) {
    for (const block of ecBlocks) result.push(block[i]);
  }
  return result;
}

// --- Matrix construction ---------------------------------------------------

type Canvas = {
  size: number;
  modules: boolean[][];
  /** Modules belonging to function patterns (never masked or written). */
  reserved: boolean[][];
};

function bitOf(value: number, index: number): boolean {
  return ((value >>> index) & 1) !== 0;
}

function setFunction(c: Canvas, row: number, col: number, dark: boolean): void {
  c.modules[row][col] = dark;
  c.reserved[row][col] = true;
}

/** 7x7 finder pattern plus its one-module white separator. */
function drawFinder(c: Canvas, row: number, col: number): void {
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r = row + dr;
      const cc = col + dc;
      if (r < 0 || r >= c.size || cc < 0 || cc >= c.size) continue;
      const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const ring = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const core = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      setFunction(c, r, cc, inside && (ring || core));
    }
  }
}

/** 5x5 alignment pattern centred on (row, col). */
function drawAlignment(c: Canvas, row: number, col: number): void {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      setFunction(c, row + dr, col + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
  }
}

/**
 * 15-bit format info: 2 EC-level bits (M = 00), 3 mask bits, BCH(15,5)
 * remainder, XORed with 0x5412. Drawn in both reserved locations.
 */
function drawFormatBits(c: Canvas, mask: number): void {
  const data = (0b00 << 3) | mask; // level M is 00
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;

  // First copy around the top-left finder.
  for (let i = 0; i <= 5; i++) setFunction(c, i, 8, bitOf(bits, i));
  setFunction(c, 7, 8, bitOf(bits, 6));
  setFunction(c, 8, 8, bitOf(bits, 7));
  setFunction(c, 8, 7, bitOf(bits, 8));
  for (let i = 9; i < 15; i++) setFunction(c, 8, 14 - i, bitOf(bits, i));

  // Second copy: top-right (horizontal) and bottom-left (vertical).
  for (let i = 0; i < 8; i++) setFunction(c, 8, c.size - 1 - i, bitOf(bits, i));
  for (let i = 8; i < 15; i++) setFunction(c, c.size - 15 + i, 8, bitOf(bits, i));
  setFunction(c, c.size - 8, 8, true); // dark module
}

/** 18-bit version info (v7+): 6 version bits + 12 BCH bits, no XOR mask. */
function drawVersionBits(c: Canvas, version: number): void {
  let rem = version;
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  const bits = (version << 12) | rem;
  for (let i = 0; i < 18; i++) {
    const a = c.size - 11 + (i % 3);
    const b = Math.floor(i / 3);
    setFunction(c, a, b, bitOf(bits, i)); // bottom-left block
    setFunction(c, b, a, bitOf(bits, i)); // top-right block
  }
}

/** Matrix with all function patterns drawn and reserved. */
function createCanvas(version: number): Canvas {
  const size = version * 4 + 17;
  const modules = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const reserved = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const c: Canvas = { size, modules, reserved };

  drawFinder(c, 0, 0);
  drawFinder(c, 0, size - 7);
  drawFinder(c, size - 7, 0);

  // Timing patterns run between the separators on row/column 6.
  for (let i = 8; i < size - 8; i++) {
    setFunction(c, 6, i, i % 2 === 0);
    setFunction(c, i, 6, i % 2 === 0);
  }

  const positions = ALIGNMENT[version];
  if (positions.length > 0) {
    const last = positions[positions.length - 1];
    for (const row of positions) {
      for (const col of positions) {
        // Skip the three patterns that would collide with finder patterns.
        if ((row === 6 && (col === 6 || col === last)) || (row === last && col === 6)) continue;
        drawAlignment(c, row, col);
      }
    }
  }

  drawFormatBits(c, 0); // reserve the format areas (redrawn with the real mask)
  if (version >= 7) drawVersionBits(c, version);
  return c;
}

/** Place codeword bits in the two-module-wide zig-zag, skipping functions. */
function placeData(c: Canvas, codewords: number[]): void {
  const totalBits = codewords.length * 8;
  let bit = 0;
  for (let right = c.size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5; // skip the vertical timing column
    for (let vert = 0; vert < c.size; vert++) {
      for (let j = 0; j < 2; j++) {
        const col = right - j;
        const upward = ((right + 1) & 2) === 0;
        const row = upward ? c.size - 1 - vert : vert;
        if (!c.reserved[row][col] && bit < totalBits) {
          c.modules[row][col] = bitOf(codewords[bit >>> 3], 7 - (bit & 7));
          bit++;
        }
        // Remainder bits stay light here and get masked like everything else.
      }
    }
  }
}

// --- Masking ---------------------------------------------------------------

/** The eight mask predicates from the spec (true = invert this module). */
function maskBit(mask: number, row: number, col: number): boolean {
  switch (mask) {
    case 0: return (row + col) % 2 === 0;
    case 1: return row % 2 === 0;
    case 2: return col % 3 === 0;
    case 3: return (row + col) % 3 === 0;
    case 4: return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
    case 5: return ((row * col) % 2) + ((row * col) % 3) === 0;
    case 6: return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
    default: return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
  }
}

/** XOR the mask over every non-function module (applying twice undoes it). */
function applyMask(c: Canvas, mask: number): void {
  for (let row = 0; row < c.size; row++) {
    for (let col = 0; col < c.size; col++) {
      if (!c.reserved[row][col] && maskBit(mask, row, col)) c.modules[row][col] = !c.modules[row][col];
    }
  }
}

/** Finder-like 1:1:3:1:1 pattern with four light modules on either side. */
const FINDER_A = [true, false, true, true, true, false, true, false, false, false, false];
const FINDER_B = [false, false, false, false, true, false, true, true, true, false, true];
function matchesPattern(get: (index: number) => boolean, start: number, pattern: boolean[]): boolean {
  for (let k = 0; k < pattern.length; k++) if (get(start + k) !== pattern[k]) return false;
  return true;
}

/** Score a masked matrix with the four penalty rules; lower is better. */
function penaltyScore(modules: boolean[][], size: number): number {
  let score = 0;
  // Rules 1 (runs >= 5) and 3 (finder-like patterns), on rows and columns.
  for (let i = 0; i < size; i++) {
    let rowRun = 1;
    let colRun = 1;
    for (let j = 1; j < size; j++) {
      if (modules[i][j] === modules[i][j - 1]) rowRun++;
      else { if (rowRun >= 5) score += 3 + rowRun - 5; rowRun = 1; }
      if (modules[j][i] === modules[j - 1][i]) colRun++;
      else { if (colRun >= 5) score += 3 + colRun - 5; colRun = 1; }
    }
    if (rowRun >= 5) score += 3 + rowRun - 5;
    if (colRun >= 5) score += 3 + colRun - 5;
    for (let j = 0; j + 11 <= size; j++) {
      const rowAt = (k: number) => modules[i][k];
      const colAt = (k: number) => modules[k][i];
      if (matchesPattern(rowAt, j, FINDER_A) || matchesPattern(rowAt, j, FINDER_B)) score += 40;
      if (matchesPattern(colAt, j, FINDER_A) || matchesPattern(colAt, j, FINDER_B)) score += 40;
    }
  }

  // Rule 2: 2x2 blocks of one colour.
  for (let row = 0; row < size - 1; row++) {
    for (let col = 0; col < size - 1; col++) {
      const color = modules[row][col];
      if (color === modules[row][col + 1] && color === modules[row + 1][col] &&
          color === modules[row + 1][col + 1]) score += 3;
    }
  }

  // Rule 4: deviation of the dark-module ratio from 50%.
  let dark = 0;
  for (const row of modules) for (const module of row) if (module) dark++;
  const percent = (dark * 100) / (size * size);
  const low = Math.floor(percent / 5) * 5;
  score += Math.min(Math.abs(low - 50) / 5, Math.abs(low + 5 - 50) / 5) * 10;

  return score;
}

/** Try all eight masks (format bits included) and return the best one. */
function chooseMask(c: Canvas): number {
  let best = 0;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    applyMask(c, mask);
    drawFormatBits(c, mask);
    const score = penaltyScore(c.modules, c.size);
    if (score < bestScore) {
      bestScore = score;
      best = mask;
    }
    applyMask(c, mask); // undo (XOR is its own inverse)
  }
  return best;}

// --- Public API ------------------------------------------------------------

/**
 * Encode `text` as a QR code (byte mode, UTF-8, error correction level M).
 * Throws when the payload does not fit in version 10 (213 bytes).
 */
export function encodeQr(text: string): QrCode {
  const bytes = utf8(text);
  const version = pickVersion(bytes.length);
  const codewords = interleave(encodeData(bytes, version), version);

  const canvas = createCanvas(version);
  placeData(canvas, codewords);
  const mask = chooseMask(canvas);
  applyMask(canvas, mask);
  drawFormatBits(canvas, mask);

  return { size: canvas.size, modules: canvas.modules, version, ecc: "M" };
}
