# Star note print run data

`runs.ts` holds real Bureau of Engraving and Printing star note production figures.
Nothing in it is estimated, interpolated, merged or invented. Values are kept exactly
as published, including the documented anomalies.

## Where it came from

- **Source of record:** BEP Monthly Production Reports (bep.gov).
- **Transcription source:** My Currency Collection production tables (one page per
  denomination), themselves transcriptions of the BEP monthly reports. Every row was
  parsed from those seven pages on 2026-11-20.

Full build notes, validation and anomaly log:
`star-note-dataset-notes-2026-11-20.md` at the repository root.

## What is in it

| | |
|---|---|
| Rows | 1,198 |
| Denominations | $1, $2, $5, $10, $20, $50, $100 |
| Series | 1976 ($2) and 1981A to 2025 (other denominations) |
| Parsed | 2026-11-20 |

`STAR_NOTE_COVERAGE` lists which series exist for each denomination. The UI must build
its denomination and series selects from it so a user cannot pick a combination the
dataset cannot answer.

## Field meanings

| Field | Meaning |
|---|---|
| `denomination` | Face value in dollars |
| `series` | Collector-facing series, e.g. `2017`, `2017A` |
| `frbLetter` / `frbName` | Federal Reserve district letter and name. For a two-letter serial prefix, `frbLetter` is the SECOND letter |
| `rangeStart` / `rangeEnd` | First and last serial in the run, inclusive |
| `runSize` | As published. NOT always `rangeEnd - rangeStart + 1`: 142 rows are partial printings or boundary overlaps. Report it as stored; never recompute it from the range |
| `isFullRun` | Derived: `runSize >= 3,200,000`, the standard full star run |
| `sourcePdfUrl` | Blank on every row: the tables do not link a per-row BEP PDF |
| `source` | `BEP Monthly Production Report` |
| `runNumber` | Run label as printed, e.g. `1`, `2`, `1.1`, `1.2` |
| `prefixLetters` | Full serial prefix as printed (1 or 2 letters); `frbLetter` is its last letter |
| `sizeEstimated` | `true` where the source table marks the size "est" (17 rows) |
| `replacementType` | `PACK`, `SHEET`, or `unknown` |
| `printDate` | `MM/YYYY` as printed |
| `facility` | Blank on every row: the tables have no facility column |
| `transcriptionSource` | URL of the MCC table page the row was parsed from |

## Lookup rule

Matching is district-first: denomination AND series AND district (the serial's district
letter must equal `frbLetter`), then the serial number must fall inside the range. Report
the stored `runSize` exactly; the rarity tier is computed from the displayed run.

## Refreshing the data

When BEP posts a new Monthly Production Report, append one row per star run following the
monthly update instructions in `star-note-dataset-notes-2026-11-20.md`, add any new series
to `STAR_NOTE_COVERAGE`, bump `STAR_NOTE_DATA_UPDATED`, and re-run the 39-case validation
(district-first) plus `npm run preflight`. Values are kept verbatim; do not merge, round or
"fix" rows, including the documented anomalies.
