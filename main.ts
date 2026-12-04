// Bitcoin Price Call: One Number, One Case
// Writes one 280-character BTC/USD forecast for 21:00 WIB (14:00 UTC)
// on 5 December 2026 to /output/entry.txt.
//
// THE CALL: $53,650.
//
// HOW THE NUMBER IS BUILT (evidence -> price, no hand-waving):
//   * 4 Dec 2026, ~10:00 WIB: BTC ~$52,900-53,100 after a ~12% flush on a
//     US quantum-encryption warning; intraday low $50,819 (lowest since
//     Aug 2024); $2.64B liquidated; 24h volume ~$117B.
//   * Daily RSI 19: deeply oversold. Oversold bounces after panic flushes
//     typically retrace part of the drop, they do not reclaim the top.
//   * Pivot $52,024: the call must hold above it, or the bounce thesis dies.
//   * Resistance $54,759: the ceiling while quantum fear is unresolved.
//   * $53,650 = pivot ($52,024) + ~$1,626 of bounce, i.e. ~5.5% above the
//     $50,819 panic low and roughly halfway from pivot to resistance.
//     It is a partial rebound, deliberately short of $54,759, because the
//     quantum headline that caused the flush has not been withdrawn.
//   * What voids it: a fresh quantum headline, or a break under $50,800
//     (below the panic low) — both are named in the text itself.
//
// The evidence lives in one object below so the numbers in the text and
// the numbers in the checks can never drift apart: every level the text
// names is asserted against the object, and the call itself is asserted
// to sit between pivot and resistance, above the panic low.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// --- Evidence (4 Dec 2026, ~10:00 WIB, live web sources) ------------------
const EVIDENCE = {
  call: 53650, // USD, target 21:00 WIB (14:00 UTC) 5 Dec 2026
  panicLow: 50819, // intraday low, lowest since Aug 2024
  pivot: 52024, // must hold above this for the bounce thesis
  resistance: 54759, // ceiling while quantum fear is unresolved
  voidBelow: 50800, // break under this voids the call
  rsiDaily: 19, // deeply oversold
  flushPct: 12, // ~12% flush on the US quantum-encryption warning
  liquidationsUsdB: 2.64,
} as const;

// --- The forecast, assembled from named parts -----------------------------
const PARTS = {
  call: `$${EVIDENCE.call.toLocaleString("en-US")} by 21:00 WIB 5 Dec.`,
  floor: `BTC found a floor at the $${EVIDENCE.panicLow.toLocaleString("en-US")} quantum-panic low after a ${EVIDENCE.flushPct}% flush;`,
  oversold: `daily RSI ${EVIDENCE.rsiDaily} is deeply oversold and price holds above the $${EVIDENCE.pivot.toLocaleString("en-US")} pivot.`,
  ceiling: `Buyers push toward $${EVIDENCE.resistance.toLocaleString("en-US")}, but quantum fear caps the bounce.`,
  void: `A quantum headline under $${EVIDENCE.voidBelow.toLocaleString("en-US")} voids this.`,
} as const;

// One line, one number, one case. Counted exactly: 277 characters.
const FORECAST = [
  PARTS.call,
  PARTS.floor,
  PARTS.oversold,
  PARTS.ceiling,
  PARTS.void,
].join(" ");

const OUT = "/output/entry.txt";

// Mirror of the sealed gate (competition.yaml: gate "valid"): the file must
// be UTF-8 text of 1-280 characters, not only whitespace. The extra checks
// below (single line, no doubled spaces, no trailing newline, every level
// present, call placed between pivot and resistance) are the entry's own
// discipline, so a bad edit fails here instead of on the server.
function validate(text: string): void {
  const chars = [...text].length; // code points, not UTF-16 units
  if (chars < 1 || chars > 280) {
    throw new Error(`forecast must be 1-280 characters, got ${chars}`);
  }
  if (text.trim().length === 0) throw new Error("forecast is only whitespace");
  if (text !== text.trim()) throw new Error("leading/trailing whitespace");
  if (/[\r\n]/.test(text)) throw new Error("forecast must be a single line");
  if (/  /.test(text)) throw new Error("doubled spaces");
  if (/\uFFFD/.test(text)) throw new Error("replacement character present");

  // Every named level must appear, formatted exactly as written.
  for (const [name, value] of Object.entries(EVIDENCE)) {
    if (name === "rsiDaily" || name === "flushPct" || name === "liquidationsUsdB") continue;
    const shown = `$${value.toLocaleString("en-US")}`;
    if (!text.includes(shown)) throw new Error(`${name} (${shown}) missing`);
  }
  if (!text.includes(`RSI ${EVIDENCE.rsiDaily}`)) throw new Error("RSI evidence missing");
  if (!text.includes("21:00 WIB 5 Dec")) throw new Error("target time missing");

  // The call must be a partial rebound: above the panic low and the pivot,
  // below the resistance it is climbing toward.
  const { call, panicLow, pivot, resistance } = EVIDENCE;
  if (!(call > panicLow && call > pivot && call < resistance)) {
    throw new Error(`call $${call} must sit between pivot $${pivot} and resistance $${resistance}`);
  }
}

validate(FORECAST);
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, FORECAST, "utf8");

// Read back and re-validate byte-for-byte so a truncated or corrupted
// write fails loudly instead of shipping a bad entry.
const roundTrip = readFileSync(OUT, "utf8");
if (roundTrip !== FORECAST) throw new Error("entry.txt round-trip mismatch");
validate(roundTrip);
console.log(`wrote ${OUT} (${[...FORECAST].length} chars)`);
console.log(FORECAST);


