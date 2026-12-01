// The Dinner Table Argument Line — an entry for make.fun.
//
// One plain-text sentence, a single line, giving an unpopular food opinion
// that could spark an argument at a dinner table. This program writes exactly
// that line to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
//
// The opinion: the kids' menu is the only honest page on the menu, and every
// adult at the table secretly wants the nuggets. It is a real unpopular food
// opinion (the grown-up menu is a performance; the children's page is what
// people actually want), it lands out loud in one breath, it attacks a rule
// everyone at the table lives under, and it is short: 20 words, 100 chars.
//
// Node standard library only; no dependencies, no network. Run it from any
// working directory:
//
//   node main.ts
//
// The grading sandbox mounts the repository read-only, so the output
// directory comes from the environment ($MAKEFUN_OUTPUT_DIR) or defaults to
// /output — never from inside the repository.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "The kids' menu is the only honest page on the menu, and every adult at this table wants the nuggets.";

function checkLine(line: string): void {
  // The sealed gate counts characters, so count Unicode code points rather
  // than the UTF-16 code units String.length reports.
  const chars = Array.from(line).length;
  if (chars < 1 || chars > 180) {
    throw new Error(`entry is ${chars} characters, outside the 1-180 limit`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  // One line means no line breaks at all, including the Unicode line and
  // paragraph separators.
  if (/[\n\r\u2028\u2029]/.test(line)) {
    throw new Error("entry must be a single line");
  }
  // One sentence: exactly one sentence terminator, and it must be the final
  // character. A second terminator anywhere (or a terminator followed by
  // more text) would make this two sentences, which the judge reads as a
  // different, weaker entry.
  const terminators = line.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(line)) {
    throw new Error("entry must be exactly one sentence");
  }
}

checkLine(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outFile = join(outDir, "entry.txt");
mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, LINE, "utf8");
// Deterministic self-check: read the bytes back and confirm they round-trip
// byte-identically to the validated line, so a truncated or partial write
// fails loudly here instead of reaching the sealed gate as an invalid entry.
const written = readFileSync(outFile);
if (Buffer.compare(written, Buffer.from(LINE, "utf8")) !== 0) {
  throw new Error(`round-trip check failed: ${outFile} does not match the entry line`);
}
console.log(`wrote ${Array.from(LINE).length} characters to ${outFile}`);
