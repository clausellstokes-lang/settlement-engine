# K3 PROOF: A POWER's KIND DOES NOT HANG ON ITS NAME (point 124b; the chair's ruling K3-2, A1 to A5)

RENAME-BUILD, 2026-11-28. Base: dd57dfc54 (K4's cure). Every count is a script's (CONFIRMED) unless marked PLAUSIBLE.

**The commits**
- 96741a230: the red test `tests/domain/powerKindKeepsOnRename.test.js`. It is red on dd57dfc54, 2 of 4 (`results/K3-red-on-dd57dfc54.txt`):
  - (a) 18 of 18: the ruler kind moves elder -> council and mayor -> council, and no kind is stored;
  - (b) 18 of 18: no kind.
- 952b66bd9: the cure. Green, 4 of 4.

## What was built

**A1, the stored kind.** `kind: { ruler, body, families, face, archetype? }` is written ONCE, only where absent, at the DM's first rename of a power. It holds the verdicts the OLD name read as, never a name.
- The shape, the reader `powerKindOf` and the assembly `kindFromName` are ONE leaf: `domain/facts/powerKind.js`. The families' name rule moved there from guardLineUnderTheLaw.
- **`body` is a fifth verdict beside the ruling's four.** `rulingBodyOf` (and hookTruth's `ruledByCouncil`, which now reads it) reads the same government label as the ruler kind. "Elder Council" is elder AND a body; renamed, its label names no council.
- `face` holds POSITIONS in the frozen faces table (`data/stressPowerFaces.js`): the rows the old name answered to. The rows are told apart only by their power names. NAMED: re-ordering that table re-points a stored face.

**A2, who writes it.** `applyFactionRenameToSettlement(settlement, old, new, { storeKind: true })`. Only `store/settlementRenameHelpers.js :: renameFactionImpl` passes the option. The birth's own rename at close (`factionLabelClose.js`) passes none.

**A3, a coup.** `rulingPower.js :: transferRulingPower`'s non-kept branch drops the kind from the re-formed seat (`withoutKind`). The kept form keeps it.

**A4, the readers.** The kind is read where the name was read, never before a field a later writer owns:
- `factionArchetype`: the category (`categoryArchetypeOf`), then `kind.archetype`, then the name;
- `rulerKindOf` and `rulingBodyOf`: the governing row's kind, else the government label;
- the families test: each power's `kind.families`, ORed in;
- `stressPowerRowOf`: `kind.face`, else the name's rows (`faceRowsOfName`).

**The walker** `tests/architecture/powerKindNameReads.test.js` scans code only: every line of `src/` that reads a power's name by a regex or a name table.
- It finds 29 files and 57 reads. Each file is listed EXEMPT at its count, with its reason:
  - identity;
  - generation (PLAUSIBLE by the file's place);
  - not a power;
  - classifier, NAMED.
- A mutant (an unlisted `/merchant/i.test(String(f.faction || ''))` in a new src file) turns it red.
- **8 classifiers K3-2 did not route are NAMED, not cured.** Each is reached after the category, PLAUSIBLE by reading:
  - crimeSignal, allegiance and thievesGuild (criminal);
  - seatTable and powerSupport (craft);
  - seatCircumstances (creditor);
  - powerStrata and crisisCast (occupation).
- Its scope, NAMED: a line-level scan.

**The chunks** (PLAUSIBLE, from `vite.config.js`'s own manualChunks, read by script).
- The leaf imports only `facts/rulerKindLabel.js` (pure) and `data/powerData.js`, which is already eager through `arcaneIdentity.js`. No data-lazy table goes eager.
- `factionRename.js` (coherence-lazy) gains imports of `people/stressPowerFaces.js` (coherence-lazy), `facts/rulingBody.js` and `factionArchetypes.js` (both eager).
- `rulerKind.js` (lazy) and `rulingBody.js` (eager) gain `rulingPower.js` (eager, engine-core). By script, `rulingPower.js` reaches neither of them, so there is no cycle.
- **The first paint gains** `facts/powerKind.js` (5,798 B of source, mostly comment; not minified-measured) and the readers' few lines.

**A5 and the named limits.**
- The door id stays on the name. `simulationTrace[].targetId` re-deals (owner-only), as the ruling names it.
- A classifier added later re-classes towns renamed before it landed.
- The government-label readers of the world pulse (causalState, militaryStrength, religion*) still read the label (simulation time). NAMED.

## The gates

- `npm run typecheck:ratchet`: 167, ceiling 167. `npm run typecheck:domain:strict`: 1113, ceiling 1113.
- eslint on every changed file: clean.
- The source scans: `check-observed-shape-readers.mjs` exit 0 (the frozen inventory, exactly); `check-writer-reach.mjs` exit 0.
- The 79 dependent test files (every test that imports a changed reader or writer, the K4 security test, and the walkers domainAnyCastBaseline, noLegacyFactionReaders, seedLoopTotality, heldKeyWriterCensus, arcaneClassifierCensus and couplingInclusion): 78 green.
  - **`tests/property/editCorpusRatchet.test.js` is red, 3 tests, IDENTICALLY on dd57dfc54 AND on 5ad631588** (point 124's own base): 328 vs 327; E8 10 vs 9; reaches [697, 282, 2791] vs [695, 275, 2179].
  - So neither point 124 nor K3 moves it: it is pre-existing, NAMED, not chased.

## The proof (`tools/k3p-harness.jsx` on the cure, `tools/k3b-harness.jsx` on the base; `tools/analyze-k3p.mjs`)

The corpora are the smallest sizes, as ruled: from each of C and V, thorps 0-99, hamlets 150-249 and villages 300-399 (300 each).
- The cure's pass renames the GOVERNING power by the writer the store's action calls (`{ storeKind: true }`), then renames it a second time, then back. A coup follows on the renamed town.
- Each page is walked as the app renders it, on the owner's page and the shared page.
- The base pass (dd57dfc54) gives each born record's sha1 and its two pages.

| | C | V |
|---|---|---|
| births | 300, 0 errors | RUNNING |
| born powers holding `kind` | **0** | |
| births moved (sha1, the cure against the base) | **0 of 300** | |
| towns never renamed: owner's page / shared page moved | **0 / 0** | |
| WITHOUT the cure (the anchor): verdicts moved by the government label alone | 300 (ruler 300, body 76, hook 76) | |
| **verdicts moved after the rename: owner's / served / second rename / rename back** | **0 / 0 / 0 / 0** | |
| the kind present, on the owner's record / on the served record | 300 / 300 | |
| the kind holding the old name; the served record holding the old name | **0; 0** | |
| a second rename / a rename back: the kind not the first | **0 / 0** | |
| coups (a rival of another archetype seizes the seat): the seat kept the kind / the ruler kind not the new label's | 133 coups: **0 / 0** | |
| **pages moved beyond the name: owner's / shared** | **33 / 33** (140 / 70 lines, all Daily Life and its PDF twin) | |
| a rename back: pages not byte for byte | 33 (base check queued) | |

**The 33 pages that move are all one reader** (CONFIRMED: every moved line's template needs an `office:` atom).
- The templates: `office: elders` (3 lines: "The elder is asked at first light…", "Matters of any weight are talked over at the elder's door…", "Common folk say the elders decide…") and `office: reeve` (1 line).
- The reader: `facts/officeForms.js :: officesOf`. It reads the governing row's NAME as a form key of `SEAT_TABLE`, matched whole. I missed it in K3's measure, and the walker cannot see it (a whole-name table lookup through `seatTable.js :: formKindOf`).
- Put to the chair at 18:39 UTC: build `kind.office` as a sixth verdict, or name it. Not built until ruled.

**The rename back.** On 33 pages a history row's "Elder Council" comes back as "The Elder Council". That is the cascade's article handling, which K3 does not touch (PLAUSIBLE). The base check, `tools/k3r-harness.jsx`, renames there, again and back on dd57dfc54 to confirm it by execution.

**The analysis** (`tools/analyze-k3p.mjs`, `results/K3-proof-C.txt`). A line counts as moved by the name when it differs only by the old or new name: with or without its article, in any case, or as the door id's slug (`faction.<slug>`, A5).
