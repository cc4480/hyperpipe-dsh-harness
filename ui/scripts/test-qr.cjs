#!/usr/bin/env node
/**
 * Self-tests for src/lib/qr.ts.
 *
 * qr.ts is TypeScript, but Node >= 22.6 can import it directly thanks to type
 * stripping (enabled by default since 22.18). No build step, no network.
 *
 * Run: node scripts/test-qr.cjs
 */
"use strict";

const path = require("node:path");
const { pathToFileURL } = require("node:url");

const qrPath = path.join(__dirname, "..", "src", "lib", "qr.ts");

let passed = 0;
let failed = 0;
function check(name, condition, detail) {
  if (condition) {
    passed++;
    console.log(`PASS ${name}`);
  } else {
    failed++;
    console.log(`FAIL ${name}${detail ? ` - ${detail}` : ""}`);
  }
}

/** Read the 15 format-info bits back from the matrix (both copies). */
function readFormatBits(qr) {
  const { modules: m, size } = qr;
  const copy1 = [];
  const copy2 = [];
  for (let i = 0; i <= 5; i++) copy1[i] = m[i][8];
  copy1[6] = m[7][8];
  copy1[7] = m[8][8];
  copy1[8] = m[8][7];
  for (let i = 9; i < 15; i++) copy1[i] = m[8][14 - i];
  for (let i = 0; i < 8; i++) copy2[i] = m[8][size - 1 - i];
  for (let i = 8; i < 15; i++) copy2[i] = m[size - 15 + i][8];
  return { copy1, copy2 };
}

/** Assemble a 15-bit value from LSB-first format bits. */
function bitsToValue(bits) {
  return bits.reduce((value, bit, i) => value | (bit ? 1 << i : 0), 0);
}

/** Validate the BCH(15,5) format code; returns { level, mask } or null. */
function parseFormat(bits) {
  const value = bitsToValue(bits) ^ 0x5412;
  const data = value >> 10;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  if (((data << 10) | rem) !== value) return null;
  return { level: data >> 3, mask: data & 0b111 };
}

/** Read + validate the 18-bit version info block (v7+). */
function versionInfoOk(qr) {
  let value = 0;
  for (let i = 0; i < 18; i++) {
    const bit = qr.modules[qr.size - 11 + (i % 3)][Math.floor(i / 3)];
    if (bit) value |= 1 << i;
  }
  const version = value >> 12;
  let rem = version;
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  return version === qr.version && ((version << 12) | rem) === value;
}

/** True when the 7x7 finder pattern sits with its top-left corner at (r, c). */
function hasFinder(qr, r, c) {
  for (let dr = 0; dr < 7; dr++) {
    for (let dc = 0; dc < 7; dc++) {
      const ring = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const core = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      if (qr.modules[r + dr][c + dc] !== (ring || core)) return false;
    }
  }
  return true;
}

async function main() {
  const qr = await import(pathToFileURL(qrPath).href);
  const { encodeQr } = qr;

  // --- Version / size selection for known byte lengths ----------------------
  const hello = encodeQr("HELLO WORLD"); // 11 bytes -> v1 (capacity 14)
  check("'HELLO WORLD' uses version 1", hello.version === 1, `got v${hello.version}`);
  check("'HELLO WORLD' matrix is 21x21", hello.size === 21, `got ${hello.size}`);
  check("ECC level is M", hello.ecc === "M", `got ${hello.ecc}`);

  const hello15 = encodeQr("HELLO WORLD!!!!"); // 15 bytes -> v2 (capacity 26)
  check("15-byte payload uses version 2", hello15.version === 2, `got v${hello15.version}`);
  check("15-byte payload matrix is 25x25", hello15.size === 25, `got ${hello15.size}`);

  const url = encodeQr("https://example.com/path/to/page?x=1"); // 36 bytes -> v3
  check("36-byte URL uses version 3", url.version === 3, `got v${url.version}`);
  check("36-byte URL matrix is 29x29", url.size === 29, `got ${url.size}`);

  const big = encodeQr("a".repeat(100)); // v6 capacity is 106
  check("100-byte payload uses version 6", big.version === 6, `got v${big.version}`);
  check("100-byte payload matrix is 41x41", big.size === 41, `got ${big.size}`);

  const max = encodeQr("a".repeat(200)); // only v10 (capacity 213) fits
  check("200-byte payload uses version 10", max.version === 10, `got v${max.version}`);
  check("200-byte payload matrix is 57x57", max.size === 57, `got ${max.size}`);

  // --- Structural checks ---------------------------------------------------
  for (const [name, code] of [["v1", hello], ["v3", url], ["v10", max]]) {
    check(
      `${name}: finder patterns at all three corners`,
      hasFinder(code, 0, 0) &&
        hasFinder(code, 0, code.size - 7) &&
        hasFinder(code, code.size - 7, 0),
    );

    const { copy1, copy2 } = readFormatBits(code);
    check(`${name}: format bits are not all zero`, copy1.some(Boolean) && copy2.some(Boolean));
    check(
      `${name}: both format copies agree`,
      copy1.every((bit, i) => bit === copy2[i]),
    );
    const format = parseFormat(copy1);
    check(`${name}: format info is a valid BCH codeword`, format !== null);
    check(
      `${name}: format info says level M`,
      format !== null && format.level === 0b00,
      format ? `level bits ${format.level.toString(2).padStart(2, "0")}` : "invalid",
    );
    check(`${name}: mask index is 0-7`, format !== null && format.mask >= 0 && format.mask <= 7);

    let timing = true;
    for (let i = 8; i < code.size - 8; i++) {
      if (code.modules[6][i] !== (i % 2 === 0)) timing = false;
      if (code.modules[i][6] !== (i % 2 === 0)) timing = false;
    }
    check(`${name}: timing patterns alternate`, timing);

    check(`${name}: dark module is set`, code.modules[code.size - 8][8] === true);

    const rowsOk =
      code.modules.length === code.size &&
      code.modules.every((row) => row.length === code.size);
    check(`${name}: matrix is square and complete`, rowsOk);
  }

  // --- UTF-8, determinism, overflow ---------------------------------------
  check("v10: version info block is a valid BCH codeword", versionInfoOk(max));

  const unicode = encodeQr("h\u00e9llo \u2192 world"); // multi-byte UTF-8
  check("UTF-8 payload encodes", unicode.size > 0);

  const a = encodeQr("https://example.com/path/to/page?x=1");
  const b = encodeQr("https://example.com/path/to/page?x=1");
  check(
    "re-encoding is deterministic",
    a.version === b.version && JSON.stringify(a.modules) === JSON.stringify(b.modules),
  );

  let threw = false;
  try {
    encodeQr("a".repeat(214));
  } catch {
    threw = true;
  }
  check("over-capacity payload throws", threw);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error("Test run failed:", error);
  process.exit(1);
});
