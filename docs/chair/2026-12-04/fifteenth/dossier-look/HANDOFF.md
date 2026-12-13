# DOSSIER LOOK: handoff at the owner's stop (2026-12-05 21:13 UTC)
Branches: `lane/dossier-look-2026-12-05` = the ACCEPTED foundation 38a5a6a41 (pushed). `lane/dossier-look-f2-2026-12-05` =
that plus F2 as far as it got (ba558e1c6, 33d21e304, 384c0a8fa "WIP, not gated") and this file. NO LIVE TAB MOVES before the owner answers.

## The foundation (F1, accepted)
- Devices: `src/components/organic/Devices.jsx` (+ `src/styles/organicDevices.css`, not eager), one describe each in
  `tests/ui/organicDevices.test.jsx`. Choices: `src/design/organic/deviceChoices.js :: DEVICE_CHOICES` (one place).
- Counter: `tests/design/dossierDeviceCeilings.test.jsx` + `.base.json` (a rise fails; a fall fails until banked).
- Proofs at 38a5a6a41: 18 sample bodies byte-identical, 36 screens pixel-identical, five approved pages identical, dist
  byte-identical (1,504 files, first paint 0 B), tests/design green, tests/lint = the base's 19 reds by name.
- Samples: `docs/samples/organic-craft/look-*.html` (24; look-f1-* carry L1-L4). Verbs table (L6): `FOUNDATION-NOTES.md` here.

## The chair's rulings on F2 (20:57 UTC), in full
- The Economics tab rebuilt BESIDE the live one, unrouted, in the PROVING DIRECTORY `src/components/organic/proving/`;
  `EconomicsTab.jsx` not edited; the switch is one later line in the lazy-tab table, on the owner's word.
- Mount law (`tests/lint/dossierMountRegistry.walker.test.js`): REACHABILITY's one-site rule holds everywhere EXCEPT that
  directory; a new arm, THE PROVING TWIN: (i) nothing outside it imports from it except the samples registry; (ii) each
  proving file declares its live twin's files (`PROVING_TWIN`) and spells EXACTLY their mount ids, each once; (iii) a
  proving file whose twin is gone convicts. FOLD joins the first-paint hosts (routed and proving alike); a desk sentence
  behind a shut fold convicts now. No baseline loosened; no DOSSIER_MOUNTS row changed. Way 3 (ids by lookup) refused.
- Six census walkers (economyReadModelCoverage, chainPrintSites, houseDescReader, institutionLabelSeam, resourceLabelSeam,
  proseNumerics): rows for the twin AUTHORISED with the live tab's classification for the same read; no exemption.
- The live tab's ~8 inline derivations mirrored in `proving/economicsView.js` for the ledger only: "exists until the switch".
- Guards on the two fixture towns (look-city, look-thorp) in both states, plus a 60-birth corpus arm: (a1) the visible
  first-paint words and (a2) every fold open, each EQUAL to the live tab's less a named PENDING list; (b) the twin census;
  (c) the arithmetic check (written new); (d) the counter at or below the live tab's record (banked only at routing).
- The tab COMPUTES NO SHARE: the players' page prints the shares the record carries (the FIGURES lane joins later).
- L1, L2 as on the F1 pages; the transit key a choice (default today's "Blue = re-exported transit goods"); total 'none'
  pending; every fold, the "?" pill, every verb kept; phone floors 14/12; four sample pages (look-f2-economics[-players]-{city,thorp}).

## What of F2 exists (NONE of it run as a guard, gated or looked at)
- ba558e1c6: the walker's proving directory and twin arm (per its own message; re-run it first).
- 33d21e304: `SectionFold`, TOTALS gains 'none', `transitKey` choice, with device tests.
- 384c0a8fa (WIP): `proving/EconomicsLedger.jsx`, `proving/economicsView.js`, its CSS, `tests/ui/economicsLedgerProves.test.jsx`
  (begun). The flows' filter words use the Button primitive (the hook refused a raw <button>); guard (d) will judge its box.
- NOT yet: the census rows, guard results, the corpus arm, the fixture extension for F2 pages, the F2 sample pages, bytes.

## Two Timeline notes (the chair, 21:07), each with a test
1. End labels to the text edge: the line starts at the text edge with "FOUNDED" start-aligned, ends at "NOW" end-aligned.
2. Close ages never overprint (plant 20y and 22y on ~100 years at 390): merge the labels ("22y, 20y") or drop one a line.

## Owner-pending (untouched; defaults = today's forms)
L5 the terrain word's place; L7 Food Security's labels and colons; the timeline's kind words; accents (A/B/C); the
rating's measure (none/boxes/rule); the head's order; sentence case; "Total"; the transit key's wording.

## Resume
git fetch origin lane/dossier-look-f2-2026-12-05 && git checkout -b <seat> FETCH_HEAD && npm ci
GATE_MUTEX_TIER=shared sh scripts/gate-tail.sh sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 tests/lint/dossierMountRegistry.walker.test.js tests/ui/organicDevices.test.jsx tests/ui/economicsLedgerProves.test.jsx
UPDATE_ORGANIC_SAMPLES=1 npx vitest run --maxWorkers=2 tests/design/organicSamples.test.js   (re-mint samples)
Capture: `tools/look-capture.mjs` (header gives usage; copy to the repo root; dev server on :5173); live tabs: `tools/look-live-town.cjs`.
