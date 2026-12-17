// Fast bulk IBAN checksum validator (ISO 13616 mod-97), pure Node.
//
// One pass over the raw input bytes. Spaces are skipped and a-z is
// upper-cased as bytes arrive; nothing is split, decoded or allocated
// per line. The first four characters are folded analytically: the
// rearranged number is body * 10^6 + head, and 10^6 mod 97 = 27, so
// only the body (characters 5..end) needs a running remainder. That
// remainder is reduced mod 97 only once it passes 10^7, which keeps
// every intermediate under 2^31 while cutting most divisions (local
// timing: this beat reducing every character, every third or fourth
// character, and a table-driven body). A line that is already decided — no
// two leading letters, a non-digit in the check positions, a bad
// character, or more than 34 characters — is abandoned by scanning
// straight to its line feed.

import { chmodSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + "/" + name);
const n = buf.length;

let out = Buffer.allocUnsafe(n > 1024 ? n : 1024);
let op = 0;
let i = 0;

while (i < n) {
  if (op + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2);
    out.copy(bigger, 0, 0, op);
    out = bigger;
  }

  // First non-space byte: must be an ASCII letter.
  while (i < n && buf[i] === 32) i++;
  let b = i < n ? buf[i] : 10;
  let c0 = b;
  if (c0 >= 97 && c0 <= 122) c0 -= 32;
  if (c0 < 65 || c0 > 90) {
    out[op++] = 88; // X
    out[op++] = 88; // X
    out[op++] = 32;
    out[op++] = 73; // I
    out[op++] = 78; // N
    out[op++] = 86; // V
    out[op++] = 65; // A
    out[op++] = 76; // L
    out[op++] = 73; // I
    out[op++] = 68; // D
    out[op++] = 10;
    while (i < n && buf[i] !== 10) i++;
    if (i < n) i++;
    continue;
  }
  i++;

  // Second non-space byte: must be an ASCII letter too.
  while (i < n && buf[i] === 32) i++;
  b = i < n ? buf[i] : 10;
  let c1 = b;
  if (c1 >= 97 && c1 <= 122) c1 -= 32;
  if (c1 < 65 || c1 > 90) {
    out[op++] = 88;
    out[op++] = 88;
    out[op++] = 32;
    out[op++] = 73;
    out[op++] = 78;
    out[op++] = 86;
    out[op++] = 65;
    out[op++] = 76;
    out[op++] = 73;
    out[op++] = 68;
    out[op++] = 10;
    while (i < n && buf[i] !== 10) i++;
    if (i < n) i++;
    continue;
  }
  i++;

  // Check digits: two ASCII digits, spaces allowed between them.
  while (i < n && buf[i] === 32) i++;
  b = i < n ? buf[i] : 10;
  const d2 = b - 48;
  if (b !== 10) i++;
  while (i < n && buf[i] === 32) i++;
  b = i < n ? buf[i] : 10;
  const d3 = b - 48;
  if (b !== 10) i++;

  let valid = 0;
  if (d2 >= 0 && d2 <= 9 && d3 >= 0 && d3 <= 9) {
    // Body: alphanumeric only, 11..30 more characters (15..34 total).
    let r = 0;
    let cnt = 4;
    let bad = 0;
    while (i < n) {
      b = buf[i++];
      if (b === 10) break;
      if (b === 32) continue;
      cnt++;
      if (cnt > 34) {
        bad = 1;
        break;
      }
      if (b >= 48 && b <= 57) {
        r = r * 10 + (b - 48);
      } else if (b >= 65 && b <= 90) {
        r = r * 100 + (b - 55);
      } else if (b >= 97 && b <= 122) {
        r = r * 100 + (b - 87);
      } else {
        bad = 1;
        break;
      }
      if (r > 10000000) r %= 97;
    }
    if (bad) {
      while (i < n && buf[i] !== 10) i++;
      if (i < n) i++;
    } else if (cnt >= 15) {
      const head = (c0 - 55) * 10000 + (c1 - 55) * 100 + d2 * 10 + d3;
      if (((r % 97) * 27 + head) % 97 === 1) valid = 1;
    }
  } else {
    while (i < n && buf[i] !== 10) i++;
    if (i < n) i++;
  }

  out[op++] = c0;
  out[op++] = c1;
  out[op++] = 32;
  if (valid) {
    out[op++] = 86; // V
    out[op++] = 65; // A
    out[op++] = 76; // L
    out[op++] = 73; // I
    out[op++] = 68; // D
  } else {
    out[op++] = 73; // I
    out[op++] = 78; // N
    out[op++] = 86; // V
    out[op++] = 65; // A
    out[op++] = 76; // L
    out[op++] = 73; // I
    out[op++] = 68; // D
  }
  out[op++] = 10;
}

const outPath = outDir + "/" + name.slice(0, -3) + ".out";
writeFileSync(outPath, out.subarray(0, op));
try {
  chmodSync(outPath, 0o644);
} catch {}
