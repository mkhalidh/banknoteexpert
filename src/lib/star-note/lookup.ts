/**
 * Star note lookup: match a star serial against real BEP print runs and
 * classify rarity by run size. Pure module, no React, no side effects. The
 * serial is parsed with the shared engine (src/lib/serial/parse.ts); no second
 * parser. All run data comes from src/data/star-notes/runs.ts.
 *
 * Matching is district-first: a serial is matched on denomination AND series
 * AND Federal Reserve district (the serial's district letter must equal the
 * run's frbLetter), then on the serial number falling inside the run's range.
 * The district letter is the LAST prefix letter, so a two-letter prefix such as
 * "RK" matches runs whose frbLetter is "K" (the series letter is the first).
 */

import { parseSerial } from "@/lib/serial/parse";
import {
  STAR_NOTE_RUNS,
  STAR_NOTE_COVERAGE,
  type StarNoteRun,
} from "@/data/star-notes/runs";

export type RarityTier = "Very Rare" | "Rare" | "Uncommon" | "Common";

export type StarNoteStatus =
  | "found"
  | "no-match"
  | "not-star"
  | "us-note-uncovered"
  | "series-unsupported"
  | "invalid-serial";

export interface StarNoteResult {
  found: boolean;
  status: StarNoteStatus;
  runs: StarNoteRun[];
  /** Rarity of the displayed (primary) matching run. Rarity tracks run size. */
  rarityTier?: RarityTier;
  /**
   * Total star notes printed for this denomination, series and district: the
   * sum of the stored runSize over every run in that district, duplicates and
   * overlaps kept exactly as transcribed (never recomputed or de-duplicated).
   */
  districtTotal?: number;
  /** Other runs for the same denomination, series and district (not matched). */
  otherRuns?: StarNoteRun[];
  message: string;
}

/** Classify a run size into a rarity tier. Smaller runs are rarer. */
export function rarityForRunSize(runSize: number): RarityTier {
  if (runSize <= 320_000) return "Very Rare";
  if (runSize <= 640_000) return "Rare";
  if (runSize <= 1_600_000) return "Uncommon";
  return "Common";
}

/** Denominations that have any data, ascending. */
export function coveredDenominations(): number[] {
  return Object.keys(STAR_NOTE_COVERAGE)
    .map(Number)
    .sort((a, b) => a - b);
}

/** Series covered for a denomination, in dataset order. Empty if none. */
export function seriesForDenomination(denomination: number): string[] {
  return STAR_NOTE_COVERAGE[String(denomination)] ?? [];
}

/**
 * US Note (Legal Tender) star notes carry the star as a PREFIX, followed by 8
 * digits and a suffix letter, e.g. *00665235A. That is a distinct format from a
 * Federal Reserve Note star (star at the end), and this dataset covers Federal
 * Reserve Notes only, so we detect the shape explicitly rather than returning a
 * generic format error.
 */
const US_NOTE_STAR = /^\*\d{8}[A-Z]$/;

function isUsNoteStarSerial(rawSerial: string): boolean {
  const cleaned = rawSerial.replace(/[\s-]/g, "").toUpperCase();
  return US_NOTE_STAR.test(cleaned);
}

function coverageMessage(denomination: number): string {
  const forDenom = seriesForDenomination(denomination);
  if (forDenom.length > 0) {
    return `We don't have that series yet. For $${denomination} the dataset covers series ${forDenom.join(", ")}.`;
  }
  const denoms = coveredDenominations()
    .map((d) => `$${d}`)
    .join(", ");
  return `We don't have data for the $${denomination} denomination. The dataset covers these denominations: ${denoms}.`;
}

/**
 * Look up a star note. Explicit branches, in order: a US Note star-prefix
 * serial (not covered), an invalid serial, a non-star serial, a
 * denomination+series not in the dataset, no matching run, and matches.
 */
export function lookupStarNote(
  denomination: number,
  series: string,
  rawSerial: string,
): StarNoteResult {
  // US Note branch runs before the series-coverage check so a Legal Tender star
  // serial gets a clear "not covered" message whatever series is selected.
  if (isUsNoteStarSerial(rawSerial)) {
    return {
      found: false,
      status: "us-note-uncovered",
      runs: [],
      message:
        "That looks like a US Note (Legal Tender) star note, with the star in front of the serial. This lookup covers Federal Reserve Notes only, so those are not covered yet.",
    };
  }

  const parsed = parseSerial(rawSerial);
  if (!parsed.ok) {
    return { found: false, status: "invalid-serial", runs: [], message: parsed.error };
  }

  if (!parsed.isStar) {
    return {
      found: false,
      status: "not-star",
      runs: [],
      message:
        "That serial has no star. Star notes end in a star (*) in place of the suffix letter, and this lookup is for star notes only.",
    };
  }

  if (!seriesForDenomination(denomination).includes(series)) {
    return {
      found: false,
      status: "series-unsupported",
      runs: [],
      message: coverageMessage(denomination),
    };
  }

  // District-first: the serial's district letter is the last prefix letter.
  const district = parsed.prefix.slice(-1);
  const serialValue = Number(parsed.digits);
  const matches = STAR_NOTE_RUNS.filter(
    (run) =>
      run.denomination === denomination &&
      run.series === series &&
      run.frbLetter === district &&
      serialValue >= run.rangeStart &&
      serialValue <= run.rangeEnd,
  );

  if (matches.length === 0) {
    return {
      found: false,
      status: "no-match",
      runs: [],
      message:
        "This star serial falls outside every printed star run recorded for that district and series. It may be from a run not in the BEP reports we have, or the serial may be mistyped.",
    };
  }

  // Total printed and sibling runs for this denomination, series and district.
  const districtRuns = STAR_NOTE_RUNS.filter(
    (run) =>
      run.denomination === denomination &&
      run.series === series &&
      run.frbLetter === district,
  );
  const districtTotal = districtRuns.reduce((sum, run) => sum + run.runSize, 0);
  const otherRuns = districtRuns.filter((run) => !matches.includes(run));

  // Rarity is computed from the displayed (primary) run, never recomputed from
  // the range: the stored runSize is authoritative even for partial printings.
  const primary = matches[0];

  return {
    found: true,
    status: "found",
    runs: matches,
    rarityTier: rarityForRunSize(primary.runSize),
    districtTotal,
    otherRuns,
    message: `Matched ${matches.length} print run${matches.length > 1 ? "s" : ""} for $${denomination} series ${series}, district ${district}.`,
  };
}
