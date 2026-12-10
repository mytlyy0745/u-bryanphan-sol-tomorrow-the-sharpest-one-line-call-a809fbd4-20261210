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

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one sentence, 149 characters, inside the 1-160 gate.
const ENTRY =
  "SOL closes Friday at $63.50 after a soft November CPI print (core +0.2% m/m) " +
  "revives rate-cut hopes and lifts risk assets off the post-Fed-hike lows.";

const GATE_MIN = 1;
const GATE_MAX = 160; // this bounty's gate, from its RULES.txt

function assertGate(text: string): void {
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
