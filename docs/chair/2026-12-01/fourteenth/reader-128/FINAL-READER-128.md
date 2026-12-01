# READER 128 FINAL on 0ec4cf5fe (PAGE TRUTH)

Base B = `lane/join-2026-11-14` at 08bbea4e7. Tip T = `lane/page-truth-128-2026-11-30` at 0ec4cf5fe. The evidence for every
line is in NOTES.md (N1–N14) and the tools in `tools/`. CONFIRMED = executed or rendered by this seat; READ = by reading the
source; UNVERIFIED otherwise.

## VERDICT: DRAFT (Q1, Q3, Q4's corpus figures and Q7 are still running)

## The ten questions

### (5) U3, U5, U6 (CONFIRMED)
- The season: on the owner's tab, the player view, the shared page, the session sheet and search, on 6 born towns × lit and unlit
  × 4 libraries, run identically on B and T: every generated row is byte-identical B against T; only the DM's rites change, from
  an invented "Kept in Deepwinter, the fourth week." (B) to no calendar line (T). No "Kept in" for a DM's rite on any surface at T.
  A generated rite never named a DM's rite at B either (the DM's rows come after the generated ones in the set).
- The frozen PDF (the card's real click, every live value planted): the bag is EXACTLY `{ phase, customTraditions }`, the rites
  the store's own array; none of the planted values crosses (identity and text, deep). Through the real exporter a planted
  unauthored field on a rite reaches nothing in the document, and the library moves no quote on a non-rite card (8 towns).
- After freezing: the frozen PDF follows the library at the click (a rite renamed prints the new name; deleted, the chapter goes).
  The card says only "Frozen until …. Reactivate or export." and "Export this settlement as a PDF, yours to keep even while
  frozen". Nothing tells the DM the rites are read live. (READ: a lapsed DM's custom-content view is read-only, so in the
  product the change needs a DM who can still edit the library; the library is this browser's, as loaded at the click.)
- The players' and shared pages: the shared page shows no DM rite in any of 168 readings (B and T); the players' page reads the
  save's drawn rows (READ: `TraditionsTab` with `publicDossier`). The DM's own "player view" shows them (B and T alike).
- No library, an empty one, a non-array, null or string rows, empty names, a bad motif: no surface crashes (tab, session,
  search, the exporter, the frozen click); a nameless row prints as "Custom tradition" (B and T; admission requires a name).
- A NAMED LIMIT the claims omit: the DM's rites reach the PDF only in a CANON export (`canon_dossier` or `campaign_state`);
  every draft export, and so a frozen draft save, prints none (variants.js `traditions: 'if-canon'`; 72efaa5fb's sister
  e066ed859 says so, the STATE and U5's message do not).
- U6: both memos' mutants are killed (M24, M25).

### (6) The registers and the tests (CONFIRMED)
- Each register by its own door: `node scripts/wiring-census.mjs --check` and `node scripts/check-observed-shape-readers.mjs`
  exit 0 on T; the 14 register walkers 432 of 432 on T; on B the same walkers green (presumedThings 43 of 43 alone), so each hand
  re-keyed row (128-S2 rows 4 and 5, 128-S3's three) holds at both ends. `createPRNG(` sites 36/47 on B, 35/46 on T.
- The tests' diff: no case dropped, no matcher loosened, no pin moved to a seed that cannot fail (each moved pin is exact and
  each new birth case is red on its base). BUT one test the change breaks was not moved: `tests/domain/contentSamplePreview.test.js`
  (the STOPPER, N1).
- 27 mutants of the new rules: 25 killed by the branch's own tests; 2 survive: M13b (the compromised overlay mode unguarded:
  U4's three births never draw it) and M18 (every field of a rite handed to the PDF document: no branch test plants one; my
  probe kills it).

### (8) 128-S1's departure in form (CONFIRMED)
The three lists' union is the WIP's 16 non-record paths. U4's archive rebuilt from b340f50a0: red 3 of 6, green 9 of 9, mutant 3
of 6. The stored golden rows give the builder's table on all four corpora; my own x46 rows on b340f50a0 and on the U4 archive
equal the stored ones 60 of 60, U4 alone moving the same four. The per-cause attribution holds (for the WIP-era tree it was
taken on; the final tip adds no birth move of its own: Q1).

### (9) What the commits change that their messages do not say (CONFIRMED)
The merge 39e025732 is plain (equal to `git merge-tree` of its parents but the two conflicted registers, each the line's side).
Every code commit's files match its message, except: 72efaa5fb breaks `contentSamplePreview.test.js` and leaves
`habitForkRegistry.js` row HBF-101 describing a seeded week that no longer exists; e066ed859 leaves two comments saying a dark
town prints no chapter (`src/pdf/variants.js`, `src/pdf/SettlementPDF.jsx`); 82e20ba4e folds `TRAIT_PRESENCE_DISTRIBUTION`'s
import into the grouped import (harmless).

### (10) The chair's rulings
- 06:26 U5 option (a): right as far as it goes; blind to what the DM sees after freezing (N5): the card's words promise a copy
  "yours to keep", and the rites chapter is read live.
- 06:30 U1 scope (ii): TOO NARROW in its census, which was the walker's regex: a 15th faction seed of the class ("…bidding
  for any party willing to…", N8) and the second-person arrival family (N9) were never counted. The occupied line's accepted
  wording adds a fact (Q2).
- 06:42 U3 (a)–(e): right; (a) was blind to the Content Studio's test (the stopper) and its registry row.
- 128-S1: holds (proof reproduced). 128b-1: the 26 wordings read well in place; F3 and F13 as amended are good.
- 128-S2, 128-S3: hold (both ends proven). T-6: right that the arrival line is OWED; after 128b the two OWED rows have no slot.
