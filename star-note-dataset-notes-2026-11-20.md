# Star Note Print-Run Dataset — Build Notes (2026-11-20)

Companion to:
- `star-note-runs-dataset-2026-11-20.csv`
- `star-note-runs-dataset-2026-11-20.json`

Purpose: a complete replacement dataset for the Star Note Lookup on banknoteexpert.com,
built to mirror the data behind My Currency Collection's lookup, so the owner can hand
it to his coding agent for integration.

## Source statement

- **Source of record:** BEP Monthly Production Reports (Bureau of Engraving and Printing, bep.gov).
- **Transcription source:** My Currency Collection's published production tables
  (index: https://www.mycurrencycollection.com/reference/star-notes/tables — one page per
  denomination). Those tables are themselves transcriptions of the BEP monthly reports;
  every run row in the CSV/JSON was parsed from those seven pages on 2026-11-20:
  - $1 https://www.mycurrencycollection.com/reference/star-notes/1-dollar-star-note-tables
  - $2 https://www.mycurrencycollection.com/reference/star-notes/2-dollar-star-note-tables
  - $5 https://www.mycurrencycollection.com/reference/star-notes/5-dollar-star-note-tables
  - $10 https://www.mycurrencycollection.com/reference/star-notes/10-dollar-star-note-tables
  - $20 https://www.mycurrencycollection.com/reference/star-notes/20-dollar-star-note-tables
  - $50 https://www.mycurrencycollection.com/reference/star-notes/50-dollar-star-note-tables
  - $100 https://www.mycurrencycollection.com/reference/star-notes/100-dollar-star-note-tables
- No run, size, range or date was invented. Where the tables are ambiguous or internally
  inconsistent, the published values were kept verbatim and the case was logged in the
  anomaly section below.

## Row counts

**Total: 1,198 run rows** (the old in-page dataset had 450).

| Denomination | Rows | Series covered |
|---|---|---|
| $1 | 357 | 1981A, 1985, 1988, 1988A, 1993, 1995, 1999, 2001, 2003, 2003A, 2006, 2009, 2013, 2017, 2017A, 2021 |
| $2 | 68 | 1976, 1995, 2003, 2003A, 2009, 2013, 2017A, 2021 |
| $5 | 131 | 1981A, 1985, 1988, 1988A, 1993, 1995, 1999, 2001, 2003, 2003A, 2006, 2009, 2013, 2017A, 2021 |
| $10 | 112 | 1981A, 1985, 1988A, 1990, 1993, 1995, 1999, 2001, 2003, 2004A, 2006, 2009, 2013, 2017, 2017A, 2021 |
| $20 | 225 | 1981A, 1985, 1988A, 1990, 1993, 1995, 1996, 1999, 2001, 2004, 2004A, 2006, 2009, 2013, 2017, 2017A, 2025 |
| $50 | 63 | 1981A, 1985, 1988, 1990, 1993, 1996, 2001, 2004, 2004A, 2006, 2009, 2013, 2017A, 2021 |
| $100 | 242 | 1981A, 1985, 1988, 1990, 1993, 1996, 1999, 2001, 2003, 2003A, 2006, 2006A, 2009, 2009A, 2013, 2017A, 2021, 2025 |

Per-series row counts ($2, the owner's focus): 1976=12, 1995=15, 2003=14, 2003A=2,
2009=3, 2013=4, 2017A=13, 2021=5.

Coverage: series 1976 ($2 only) and 1981A–2025 (other denominations); print dates
01/1976 through 10/2026. Replacement types: PACK 660 rows, SHEET 382, unknown 156
(the tables print "n/a" for those, mostly pre-1996 series). 17 rows have estimated
run sizes (marked "est" in the tables). 586 rows have two-letter serial prefixes
(e.g. "RK" on $100 2025: first letter = series letter, second letter = FRB letter).

Updated series map for the tool's series selector (drop-in replacement for the
existing map object, same shape — denomination → sorted series list):

```json
{"1":["1981A","1985","1988","1988A","1993","1995","1999","2001","2003","2003A","2006","2009","2013","2017","2017A","2021"],
 "2":["1976","1995","2003","2003A","2009","2013","2017A","2021"],
 "5":["1981A","1985","1988","1988A","1993","1995","1999","2001","2003","2003A","2006","2009","2013","2017A","2021"],
 "10":["1981A","1985","1988A","1990","1993","1995","1999","2001","2003","2004A","2006","2009","2013","2017","2017A","2021"],
 "20":["1981A","1985","1988A","1990","1993","1995","1996","1999","2001","2004","2004A","2006","2009","2013","2017","2017A","2025"],
 "50":["1981A","1985","1988","1990","1993","1996","2001","2004","2004A","2006","2009","2013","2017A","2021"],
 "100":["1981A","1985","1988","1990","1993","1996","1999","2001","2003","2003A","2006","2006A","2009","2009A","2013","2017A","2021","2025"]}
```

## Schema: old fields → new dataset

The old dataset (extracted live from the site's JS chunk on 2026-11-20, 450 rows) used
exactly these fields on every row: `denomination` (number), `series` (string),
`frbLetter` (string, single letter A–L), `frbName` (string), `rangeStart` (number),
`rangeEnd` (number), `runSize` (number), `isFullRun` (boolean), `sourcePdfUrl` (string),
`source` (string, always "BEP Monthly Production Report"). Example old row:

```json
{"denomination":1,"series":"1999","frbLetter":"L","frbName":"San Francisco",
 "rangeStart":12800001,"rangeEnd":19200000,"runSize":6400000,"isFullRun":true,
 "sourcePdfUrl":"https://www.bep.gov/media/1606/download?inline",
 "source":"BEP Monthly Production Report"}
```

The JSON file keeps **all old field names with the same types**, and adds new fields:

| Field | Type | Notes |
|---|---|---|
| denomination | number | unchanged |
| series | string | unchanged |
| frbLetter | string | unchanged — always the single FRB letter (A–L). For two-letter serial prefixes it is the **second** letter, matching the old dataset's convention (verified on its $100 2025 / $20 2017A rows). |
| frbName | string | unchanged — standard FRB name for the letter |
| rangeStart / rangeEnd | number | unchanged — numeric serial bounds, inclusive |
| runSize | number | unchanged — as published in the tables (see anomaly A1: not always equal to rangeEnd−rangeStart+1) |
| isFullRun | boolean | **derived**: `runSize >= 3,200,000`. This rule reproduces the flag on all 450 old rows exactly (smallest true = 3,200,000; largest false = 2,560,000), so it is the old dataset's own convention. |
| sourcePdfUrl | string | **blank ("") in all new rows** — the tables do not link a per-row BEP PDF. (Note: many old rows' bep.gov/media URLs now return 404 since bep.gov rebuilt its site; current reports live under bep.gov/sites/default/files/… and bep.gov/system/files/documents/….) |
| source | string | "BEP Monthly Production Report" (source of record), unchanged |
| **runNumber** | string | NEW — run label as printed, e.g. "1", "2", "1.1", "1.2" (sub-runs stay separate rows) |
| **prefixLetters** | string | NEW — full serial prefix as printed (1 or 2 letters); needed to match two-letter serials. `frbLetter` is its last letter. |
| **sizeEstimated** | boolean | NEW — true where the table marks the size "est" (17 rows) |
| **replacementType** | string | NEW — "PACK", "SHEET", or "unknown" (table prints "n/a") |
| **printDate** | string | NEW — "MM/YYYY" as printed in the tables |
| **facility** | string | NEW — **blank in all rows**: the tables have no facility column (see gap G3) |
| **transcriptionSource** | string | NEW — URL of the MCC table page the row was parsed from |

The CSV carries the Step-2 columns in this order: denomination, series, frbLetter,
prefixLetters, runNumber, rangeStart, rangeEnd, runSize, sizeEstimated,
replacementType, printDate, facility. (prefixLetters is the one column beyond the
original Step-2 list; it is required to match two-letter serials correctly.)

## Validation against the 39-case test sheet

Method: district-first logic — denomination $2 + series + `frbLetter` equal to the
serial's prefix letter, then `rangeStart <= serial number <= rangeEnd` — run over the
new dataset for all 39 cases from "BanknoteExpert Star Note Tool Test Cases"
(1_R5gaumtQMT0xm5uQHjTb9nKqTV0cwx8EcZ83xSNEOM).

**Result: all 33 FRN cases resolve to exactly one run, in the correct district, with a
run size identical to My Currency Collection's live lookup answers — 33/33 exact.**
No case produced multiple matches. The 6 remaining cases have no match, as expected
(see gaps G1/G2).

| Case | Serial / Series | Matched run | Size | vs MCC live |
|---|---|---|---|---|
| T01 | I00012922* / 2003 | I-1.1 | 16,000 | exact |
| T02 | E00002670* / 2003 | E-1 | 16,000 | exact |
| T03 | B00010708* / 2003 | B-1 | 16,000 | exact |
| T04 | I00011924* / 2003 | I-1.1 | 16,000 | exact |
| T05 | J00011816* / 2003 | J-1 | 16,000 | exact |
| T06 | J00011815* / 2003 | J-1 | 16,000 | exact |
| T07–T11 | B0823495x* / 2017A | B-2 | 3,200,000 | exact |
| T12 | K00013671* / 2003 | K-1 | 16,000 | exact |
| T13 | I00012763* / 1976 | I-1 | 640,000 | exact |
| T14 | A20001247* / 1995 | A-2 | 9,999 | exact |
| T15 | *00665235A / 1963A | — | — | no match (US Note, gap G1) |
| T16 | *03541645A / 1953 | — | — | no match (US Note, gap G1) |
| T17 | B07657737* / 2017A | B-2 | 3,200,000 | exact |
| T18 | I00055052* / 2003 | I-1.2 | 3,200,000 | exact |
| T19 | J000668397* / 1976 | — | — | no match (9-digit serial, gap G2) |
| T20 | A00034223* / 1976 | A-1 | 1,280,000 | exact |
| T21 | C20006008* / 1995 | C-2 | 9,999 | exact |
| T22 | *00200381A / 1963 | — | — | no match (US Note, gap G1) |
| T23 | L04323781* / 2013 | L-2 | 1,280,000 (est) | exact |
| T24 | B00114477* / 2009 | B-1 | 128,000 | exact |
| T25 | G00678782* / 1976 | G-1 | 1,280,000 | exact |
| T26 | L00000002* / 1976 | L-1 | 1,920,000 | exact |
| T27 | *00954617A / 1928B | — | — | no match (US Note, gap G1) |
| T28 | *03236520A / 1928F | — | — | no match (US Note, gap G1) |
| T29 | C00000003* / 1976 | C-1 | 1,280,000 | exact |
| T30 | L00000007* / 2003 | L-1 | 16,000 | exact |
| T31 | L00000004* / 2003 | L-1 | 16,000 | exact |
| T32 | H01241488* / 1976 | H-1 | 1,280,000 | exact |
| T33 | F00000077* / 1995 | F-1.1 | 512,000 | exact |
| T34 | K00000020* / 1976 | K-1 | 1,280,000 | exact |
| T35 | F00049119* / 2003A | F-1 | 320,000 | exact |
| T36 | D00010001* / 2003 | D-1 | 16,000 | exact |
| T37 | A00600600* / 1976 | A-1 | 1,280,000 | exact |
| T38 | I00007777* / 2003 | I-1.1 | 16,000 | exact |
| T39 | J00007777* / 2003 | J-1 | 16,000 | exact |

## BEP spot-verifications (against actual BEP report PDFs)

1. **$100 Series 2025, district K, run 1 — PASS, exact.**
   BEP October 2026 Monthly Production Report (downloaded from bep.gov:
   https://www.bep.gov/sites/default/files/100/October%202026%20Monthly%20Production%20Report.pdf),
   Washington DC Facility, "Star Notes Printed": $100, series 2025, series letter R,
   bank letter K, serials 1* to 320,000*, 10,000 sheets (= 320,000 notes).
   Dataset row: RK-1, range 1–320,000, runSize 320,000, SHEET, 10/2026. Exact match.
2. **$2 Series 2003, 16,000-note district runs — NOT confirmed; conflicting BEP document found.**
   MCC's tables date these runs 08/2003 (1–16,000 for every district). The August 2003
   report itself could not be retrieved from bep.gov (the rebuilt site serves only
   recent reports; the old /media/ URLs return 404). The closest BEP report that could
   be retrieved — the February 2004 report (Fiscal Year 2004, Fiscal Month February,
   Eastern Currency Facility; the owner's own cited source for his $2 2003 "A" row,
   bep.gov/media/1241, read via its archived copy) — lists $2 2003 star notes for
   districts A–H and J–L at serials **1\* to 8,000\*, 8,000 notes each**, i.e. a second,
   overlapping printing of the 1–8,000 range, distinct from the August 2003 printing MCC
   transcribed. Physical evidence favours MCC's ranges existing: sold test notes
   B00010708* (10,708), J00011816* (11,816) and K00013671* (13,671) all sit above 8,000
   and inside 1–16,000. The dataset keeps MCC's published values; the owner should be
   aware the two BEP reports overlap on serials 1–8,000 for these districts (a
   duplicate-serial situation), and that the old dataset's 8,000-note stubs came from
   the February 2004 report alone.
3. **$2 Series 1976 run (e.g. I-1, 640,000) — could not access.**
   bep.gov publishes no 1976 monthly production report PDF (its online archive covers
   recent years only). The 1976 rows rest on MCC's tables, which compile historical BEP
   production figures; they are internally consistent (one run per district, sizes
   640,000–2,560,000) but were not independently verified against a BEP PDF here.

## Anomaly log (all values kept exactly as published — nothing merged, guessed or fixed)

**A1. runSize ≠ range span on 142 rows.** Three classes:
- **A1a. Partial printings inside a full serial block (123 rows).** The range is a full
  3,200,000-wide block but the run size is smaller — the BEP printed fewer stars than
  the block holds. Concentrated in series 1995 and earlier (e.g. $1 1993 B-1: range
  1–3,200,000, size 2,560,000), with scattered modern cases ($2 2017A C-2: 1,920,000
  over 3,200,001–6,400,000; $5 2021 QA-2: 1,920,000; $10/$20 2017A PL-1: 1,280,000 /
  1,600,000). Lookup code must therefore match on the **range** but report the
  **runSize** as the rarity figure — the two are deliberately different here.
- **A1b. Off-by-one boundary overlaps (14 rows).** Ranges written starting/ending on
  the round boundary, so the span is size ± 1: $1 2021 K-6; $1 2017A A-3; $2 2017A L-4
  (9,600,000–9,664,000, size 64,000); $100 2009A LA-2, LD-2; $100 2009 JL-5 through
  JL-12; $100 2006 HK-2. Neighbouring runs overlap by exactly one serial at the seam.
- **A1c. Five residual mismatches** that fit neither class, kept verbatim:
  $1 2006 B-3 (range 6,400,001–7,100,000, size 320,000); $1 1995 B-1 (range 1–640,000,
  size 1,280,000 — size larger than the range, likely a source-table error); $1 1981A
  B-4 (range 9,600,000–12,800,000, size 128,000); $2 2003 I-1.2 (range 16,001–3,200,000,
  span 3,184,000, size listed 3,200,000 — the parent run's size; MCC's live lookup also
  reports 3,200,000 for this run, and validation case T18 matches it); $100 2006 HL-3
  (range 6,400,001–7,752,000, span 1,352,000, size 1,552,000 — 200,000 gap, possible
  typo in the source table).

**A2. Repeated runs kept as separate rows (as instructed).**
- $2 2021 J-1 (1–500,000, SHEET) and J-2 (3,200,001–6,400,000, PACK) each appear twice
  with different print dates (03/2025 and 08/2025), identical ranges and sizes.
- $2 1995 F-2 is used for two different ranges: 20,000,001–20,009,999 (08/1996, PACK)
  and 3,200,001–3,840,000 (10/1996, unknown).
- This is also why the $2 page yields 68 rows rather than the 67 counted in the earlier
  teardown: the two 2021 J runs are each printed in two rows.

**A3. Sub-runs.** Run numbers with decimal suffixes (1.1 / 1.2) are facility- or
segment-split parts of one parent run, kept as separate rows: e.g. $2 2003 I-1.1
(1–16,000) + I-1.2 (16,001–3,200,000); $2 1995 F-1.1 (1–512,000) + F-1.2
(512,001–640,000). MCC's live lookup counts sub-runs individually in its "Run N of M"
ordinal, so its ordinal can differ from the table's run label (e.g. the $2 2017A B run
6,400,001–9,600,000 is "Run 3 of 3" in the lookup, labelled B-2 in the table); ranges
and sizes agree.

**A4. The $2 2003 overlap between two BEP reports** — see spot-verification 2 above.
Serials 1–8,000 for districts A–H and J–L appear in both the August 2003 printing
(1–16,000, per MCC) and the February 2004 report (1–8,000). Not resolvable from the
tables alone; flagged for the owner rather than silently resolved.

**A5. Print dates on the $2 2021 J rows (2025)** are later than the series year by
several years — as published; late printings of Series 2021 $2 stars did occur in 2025
per the tables (the $2 2021 table also lists an E run and a J run dated 2025).

## Gaps (honest — not padded)

- **G1. US Notes / Legal Tender star notes are not in this dataset at all.** MCC's
  tables cover Federal Reserve Notes only, so the star-prefix serials in test cases
  T15 (1963A), T16 (1953), T22 (1963), T27 (1928B) and T28 (1928F) have no match. This
  remains the open gap neither tool covers; filling it needs historical Legal Tender
  production data from another source (e.g. uspapermoney.info / standard references),
  deliberately not invented here.
- **G2. Malformed serials** (T19, 9 digits) have no match by design — the tool should
  keep rejecting them with its format message.
- **G3. Facility is blank on every row.** The tables have no facility column. MCC's
  lookup distinguishes the famous duplicate-serial $1 2013 B runs (Washington DC vs
  Fort Worth) by asking the user; that split is not recoverable from the table pages.
  If facility-level matching is ever needed, it must come from the BEP PDFs directly.
- **G4. sourcePdfUrl is blank on every new row** (see schema table). Per-row BEP PDF
  links would have to be rebuilt from bep.gov's new file layout month by month.
- **G5. Coverage floors:** nothing before 1976 ($2) / 1981A (other denominations), and
  no denominations beyond $1–$100, because that is what the source tables publish.

## Monthly update instructions (mirroring the competitor's ritual)

1. When BEP posts a new Monthly Production Report (bep.gov — MCC's lookup page links
   the latest PDF each month; reports appear a few weeks after month-end), download it
   and open the "Star Notes Printed" section of each facility (Washington DC and
   Western Currency Facility).
2. For every star row, append one dataset row: denomination; series (the report's
   series, e.g. "2025"); prefixLetters = the report's Series Letter + Bank Letter
   (e.g. "RK"); frbLetter = Bank Letter; frbName from the letter; rangeStart/rangeEnd =
   the From/To serial numbers (strip the trailing "*"); runSize = Quantity of Notes
   (if only sheets are given, notes = sheets × 32); sizeEstimated = false unless BEP
   itself flags uncertainty; replacementType = SHEET if the row is a sheet run
   (small note count = sheets × 32 with the report's sheet quantity shown) else PACK —
   when in doubt, cross-check the row against MCC's table page for that denomination,
   which they update from the same report; runNumber = next number for that
   denomination+series+district (use a .1/.2 sub-run only if the same range is split);
   printDate = the report's month/year ("MM/YYYY"); facility = "" (or the facility
   name if the integration later starts using it — the report names the facility on
   every page); sourcePdfUrl = the new report's bep.gov URL; source stays
   "BEP Monthly Production Report".
3. Add any brand-new series to the series map.
4. Re-run the 39-case validation (district-first logic) as a smoke test — the 33 FRN
   cases must still match exactly.
5. Bump the page's "last updated" stamp to "Last updated [today's date] with [report
   month] production numbers" and link the BEP PDF, exactly as the competitor does.
