import { describe, it, expect } from "vitest";
import {
  lookupStarNote,
  rarityForRunSize,
  coveredDenominations,
  seriesForDenomination,
} from "@/lib/star-note/lookup";

describe("rarityForRunSize — tier thresholds", () => {
  it("classifies each tier at and around its boundary", () => {
    expect(rarityForRunSize(320_000)).toBe("Very Rare");
    expect(rarityForRunSize(320_001)).toBe("Rare");
    expect(rarityForRunSize(640_000)).toBe("Rare");
    expect(rarityForRunSize(640_001)).toBe("Uncommon");
    expect(rarityForRunSize(1_600_000)).toBe("Uncommon");
    expect(rarityForRunSize(1_600_001)).toBe("Common");
  });
});

describe("coverage", () => {
  it("covers all seven denominations", () => {
    expect(coveredDenominations()).toEqual([1, 2, 5, 10, 20, 50, 100]);
  });

  it("lists $2 series including 2003", () => {
    expect(seriesForDenomination(2)).toContain("2003");
  });

  it("returns an empty list for an unknown denomination", () => {
    expect(seriesForDenomination(3)).toEqual([]);
  });
});

describe("lookupStarNote — district-first matching", () => {
  // Replaces the former "8,000-note run" test. That test matched a district-less
  // serial ("00000500*") and asserted an 8,000-note run, both of which encoded
  // the old wrong-district behaviour and the old February-2004 figure. The
  // transcribed $2 2003 district runs are 16,000 notes (MCC / August 2003).
  it("matches a $2 2003 serial in its own district only", () => {
    const r = lookupStarNote(2, "2003", "A00000500*");
    expect(r.found).toBe(true);
    expect(r.runs).toHaveLength(1);
    expect(r.runs[0].frbLetter).toBe("A");
    expect(r.runs[0].frbName).toBe("Boston");
    expect(r.runs[0].runSize).toBe(16_000);
    expect(r.rarityTier).toBe("Very Rare");
  });

  it("uses the LAST prefix letter as the district for two-letter prefixes", () => {
    const r = lookupStarNote(100, "2025", "RK00000001*");
    expect(r.found).toBe(true);
    expect(r.runs[0].frbLetter).toBe("K");
    expect(r.runs[0].prefixLetters).toBe("RK");
  });

  it("reports the stored runSize for a partial printing, not the span", () => {
    // $2 2003 I-1.2: range 16,001-3,200,000 (span 3,183,999) but stored size 3,200,000.
    const r = lookupStarNote(2, "2003", "I00055052*");
    expect(r.found).toBe(true);
    expect(r.runs[0].runNumber).toBe("1.2");
    expect(r.runs[0].runSize).toBe(3_200_000);
  });

  it("flags an estimated run size", () => {
    const r = lookupStarNote(2, "2013", "L04323781*");
    expect(r.found).toBe(true);
    expect(r.runs[0].sizeEstimated).toBe(true);
  });

  it("sums the district total over the stored runSizes, duplicates kept", () => {
    // $2 2003 district I: I-1.1 (16,000) + I-1.2 (3,200,000) + I-2 (640,000).
    const r = lookupStarNote(2, "2003", "I00012922*");
    expect(r.found).toBe(true);
    expect(r.districtTotal).toBe(16_000 + 3_200_000 + 640_000);
    expect(r.otherRuns).toHaveLength(2);
  });

  it("shows all matches when a serial falls in overlapping/duplicate runs", () => {
    // $2 2021 J-1 is transcribed twice (two print dates, identical range).
    const r = lookupStarNote(2, "2021", "J00000100*");
    expect(r.found).toBe(true);
    expect(r.runs.length).toBeGreaterThan(1);
    for (const run of r.runs) expect(run.frbLetter).toBe("J");
  });
});

describe("lookupStarNote — new dataset facts", () => {
  // Replaces the former "every matched run carries a BEP source URL" test. The
  // transcribed tables link no per-row PDF, so sourcePdfUrl is blank on every
  // row; the source label is retained.
  it("carries the BEP source label and a blank per-row PDF link", () => {
    const r = lookupStarNote(2, "2003", "A00000500*");
    expect(r.runs.length).toBeGreaterThan(0);
    for (const run of r.runs) {
      expect(run.source).toBe("BEP Monthly Production Report");
      expect(run.sourcePdfUrl).toBe("");
    }
  });
});

describe("lookupStarNote — US Note and rejections", () => {
  it("messages US Note (Legal Tender) star-prefix serials as not covered", () => {
    const r = lookupStarNote(2, "2003", "*00665235A");
    expect(r.status).toBe("us-note-uncovered");
    expect(r.found).toBe(false);
  });

  it("messages a US Note serial before the series-coverage check", () => {
    const r = lookupStarNote(2, "1999", "*00665235A");
    expect(r.status).toBe("us-note-uncovered");
  });

  it("still rejects a 9-digit serial as invalid, not as a US Note", () => {
    const r = lookupStarNote(2, "1976", "J000668397*");
    expect(r.status).toBe("invalid-serial");
  });

  it("rejects an out-of-coverage denomination + series", () => {
    const r = lookupStarNote(2, "1999", "A00000500*");
    expect(r.status).toBe("series-unsupported");
    expect(r.message).toContain("2003");
  });

  it("rejects a denomination with no data at all", () => {
    const r = lookupStarNote(3, "2003", "A00000500*");
    expect(r.status).toBe("series-unsupported");
  });

  it("rejects a non-star serial", () => {
    const r = lookupStarNote(2, "2003", "A00000500");
    expect(r.status).toBe("not-star");
  });

  it("rejects an invalid serial", () => {
    const r = lookupStarNote(2, "2003", "12");
    expect(r.status).toBe("invalid-serial");
  });

  it("returns no-match for a star serial outside every recorded run", () => {
    const r = lookupStarNote(2, "2003", "L09999999*");
    expect(r.status).toBe("no-match");
    expect(r.found).toBe(false);
  });
});
