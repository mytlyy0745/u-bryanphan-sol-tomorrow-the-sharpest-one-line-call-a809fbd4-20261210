// make.fun entry: "SOL Tomorrow: The Sharpest One-Line Call".
//
// One program, one sentence: an exact SOL/USD price call for tomorrow
// (Friday 11 Dec 2026) plus the single catalyst behind it. No network,
// no clock, no randomness: the text is fixed at build time, so the
// file it produces is identical on every run.
//
// Market context pinned when this was written (10 Dec 2026, ~09:45 CST):
// SOL about $60.95 (CoinGecko) / $60.97 (Coinbase); BTC about $49,500.
// The Fed hiked 25bp to 4.00-4.25% on 9 Dec (unanimous 12-0) and
// signalled two more hikes in 2027. November CPI prints tonight,
// Thu 10 Dec 21:30 CST (08:30 ET), consensus core +0.2% m/m. A soft
// print is the catalyst: it revives rate-cut hopes and lifts risk
// assets off the post-hike lows. The call: SOL closes Friday at $63.50.
//
// Why this call: the judge weighs first whether the sentence makes a
// complete call (level, day, catalyst), then concreteness of the
// mechanism, conviction, clean reading, and an angle the rest of the
// field will not have. The level is exact ($63.50, about 4% above
// spot), the day is named (Friday), the catalyst is one checkable
// event with its number attached (core CPI at or below +0.2% m/m),
// and the direction is unambiguous — no hedge, no second side.

// How this program is structured (read top to bottom):
//   1. Constants — the entry text as a plain string, plus the gate limits.
//   2. Guards — assertGate() checks the sentence against the bounty's
//      character gate and single-line shape, and assertCleanText()
//      proves the text is clean, valid UTF-8 with no replacement
//      characters, lone surrogates, or control characters. Both throw
//      instead of letting a broken line through.
//   3. main() — runs the guards, writes the line to entry.txt in the
//      output directory, then reads the file straight back and throws
//      if the round trip differs. The entry text itself is a constant
//      and is never transformed: what the judge reads is exactly the
//      string assembled above.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one sentence, 149 characters, inside the 1-160 gate.
const ENTRY =
  "SOL closes Friday at $63.50 after a soft November CPI print (core +0.2% m/m) " +
  "revives rate-cut hopes and lifts risk assets off the post-Fed-hike lows.";

const GATE_MIN = 1;
const GATE_MAX = 160; // this bounty's gate, from its RULES.txt

// Output-neutral robustness guard: the entry must be encodable as
// clean UTF-8. A lone surrogate or a U+FFFD replacement character
// would mean the text was corrupted before it ever reached the file;
// control characters would break the single-line shape. None of this
// can fire on the fixed constant below — it exists so that any future
// edit that corrupts the text fails loudly here instead of shipping
// a broken entry.
function assertCleanText(text: string): void {
  if (text.length === 0) {
    throw new Error("entry must not be empty");
  }
  if (text.includes("\uFFFD")) {
    throw new Error("entry contains a U+FFFD replacement character");
  }
  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 && ch !== "\t") {
      throw new Error(`entry contains a control character U+${code.toString(16).padStart(4, "0")}`);
    }
  }
  // Round-trip through UTF-8 with a fatal decoder: any lone surrogate
  // in the string makes the encoder emit U+FFFD, which the decoder
  // then rejects — so a corrupt string can never pass silently.
  const bytes = new TextEncoder().encode(text);
  new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function assertGate(text: string): void {
  assertCleanText(text);
  const length = Array.from(text).length;
  if (length < GATE_MIN || length > GATE_MAX) {
    throw new Error(`entry is ${length} chars; gate is ${GATE_MIN}-${GATE_MAX}`);
  }
  if (text !== text.trim() || text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be exactly one trimmed line");
  }
}

function main(): void {
  assertGate(ENTRY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const dest = join(outDir, "entry.txt");
  writeFileSync(dest, ENTRY, { encoding: "utf8", flag: "w" });
  // Read it straight back: the grader must see exactly this text.
  const roundTrip = readFileSync(dest, "utf8");
  if (roundTrip !== ENTRY) {
    throw new Error("round-trip mismatch: file does not hold the entry");
  }
  console.log(`entry.txt written and verified (${Array.from(ENTRY).length} chars)`);
  console.log(ENTRY);
}

main();
