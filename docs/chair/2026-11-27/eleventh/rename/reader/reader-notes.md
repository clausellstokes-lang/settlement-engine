# READER 124 — running notes (independent reader of point 124, "A RENAME KEEPS THE PAGE")

Own cloud container. Scratch: /home/user/r124 (outside the repository). Every number below is from my own scripts
(`/home/user/r124/tools`) unless a line says otherwise. Hours from `date -u`.

## 0. Setup (2026-11-28, from 14:27 UTC)
- `npm ci` exit 0 (in /home/user/settlement-engine, detached at the tip); `git fetch --unshallow origin` exit 0;
  `review-fixes-2026-07-08` fetched as a local ref.
- CHAIR'S RECORD: `lane/chair-2026-11-08` at e8eb313d358c0aa262b94844f1faa6f6e8563f02 (worktree /home/user/r124/chair, read-only).
- THE TIP: `lane/stack-124-rename-wip-2026-11-28` at 71620fe4d6fddbce1dd39445933cfbfc963d24cc (origin's tip at 14:28; /home/user/r124/tip).
- THE BASE: 5ad63158859fdb8ba8d8d7f6acae6d007d995929 (/home/user/r124/base).
- THE LINE: `lane/stack-123-wip-2026-11-28` at a03ba93593464a61447d259211a246eb2c8079cf (/home/user/r124/line).
- node_modules linked into each worktree; `npx husky` run once in each (exit 0). package.json / package-lock.json: identical base, tip, line.
- `git log 5ad631588..71620fe4d`: 36 commits; `git diff --stat`: 160 files, +10,901 −306: 29 under src (+192 −72), 46 under tests
  (+917 −234), the rest docs under docs/chair (the builder's proofs).
- Plan sent to the chair at 14:30 UTC.

## Method
- Corpora C and V (`rmeasure/tools/plan-C.json`, `plan-V.json`: 900 births each, 150 a size), re-born by me on every tree.
- `tools/h124.jsx` (bundled per tree by `build124.mjs`, run under jsdom by `boot124.mjs`, four interleaved workers by `run124.sh`):
  per birth, the SAVED town (stamped by the tree's own `composePublicProse`, then a JSON round trip); OWNER page (OutputContainer,
  every group / tab / disclosure walked: rmeasure's walkDossier); a FRESH SHARED PAGE (`projectShareVeil(toPublicSafe(saved, { full:
  false, memberOverrides: null }), writeShareVeil(null, []))`: the default veil a fresh export writes; rendered readOnly + playerView
  as PublicDossierView does); SITES: the PDF (SettlementPDF with generateSettlementPDF's own props, react-pdf mocked as DOM: one
  <Text> a line, per <Page>), Foundry's journal pages (generateFoundryModule's vm + buildFoundryModuleFiles, the module id too),
  TableView and SessionMode rendered as components (each carries the TonightSheet), the search's rows (`enumerateDossierObjects`:
  owner, player, and the served record as the public dossier). A warm-up page rendered and discarded in every process.

## LANDING-STOPPER SENT 14:50 UTC (K2): CONFIRMED on the tip, through the store's real actions (`tools/q4.probe.test.js`; out/q4-tip.json; base out/q4-base.json)
- (A) the DM's own words in the two editable homes (arrivalScene, pressureSentence: EDITABLE_FIELDS.settlement) are rewritten in the
  field while `_userEdits[path].value` and `.originalValue` keep the old name; a revert prints the old name again. Base: untouched.
- (B) the AI narrative (applyCosmeticRename -> applyRenameToAiData): no shield, no do-nothing rule: "Ana Ford" -> "Ana Quillmarsh",
  "Ford Abbey" -> "Quillmarsh Abbey" (npcs[].name, institutions[].name of aiSettlement), a house named "Ford" -> "Quillmarsh". Base: untouched.
- Also (K2 hazards, same probe): sub-word, inside a person's / house's / power's / quarter's name, equal to one (do nothing), multi-word,
  possessive (', ’), lower-case: all as the rules say. NOT byte for byte: a rename TO a word already in the sentence and back
  ("Ana keeps the Ford gate; Ana Smith…" -> Ana -> Ford: "Ford keeps the Ford gate" — the person's first name rewritten); a rename to a
  name equal to a stored house ("Mill", the born village has a house "Mill") strands it: Ford -> Mill rewrote the sentences to "Mill",
  then Mill -> Quillmarsh and Mill -> Ford do NOTHING (the do-nothing rule), so the old name "Mill" stays and the rename back is not
  byte for byte. Born town renamed and back: byte for byte.
- 15:02 UTC: THE CHAIR RULED K2-3 on the stopper (its record 14aa9afcd): (A) a home the ledger marks edited is not rewritten; the
  ledger's originalValue follows the rename through the ledger's own writer; (B) the AI copy's town rename takes the cascade's
  shields and do-nothing rule and never touches the AI copy's name fields. The builder cures it after 71620fe4d; a short delta read
  of the new tip follows. ASKED OF ME: the counts of (A) and (B) on the 1,800 births.

## (1) NOTHING ELSE MOVED — C (in progress)
- base C rendered 14:38-15:04 (900/900, 0 errors); tip C from 15:05. PARTIAL (771 births): records moved 0 (recordHash, sha256 of the
  born record); the saved stamp moved on 771 of 771 (the stamp's picks are K1's keys too); every page moved (771 of 771): lines gone
  95,153 / came 95,296 over all surfaces (Traditions and the search rows carry the count difference: K1b re-founds the set, its count
  drawn on the new seed). By surface (towns): Economics, Defense, Daily Life, Traditions, PDF, Search: 771; Overview 765; Power 751;
  Resources 698; History 681; Magic 643; Outlook 396; Foundry Viability 385, NPC Quick Reference 326 (the people headline, A28),
  Overview 242, Tonight 202; TableView 202; SessionMode 202; Services 40. Examples: same pool, another member (a re-deal).
- THE Ö / Á TOWNS (C: dp-thorp-21 Ögedeidavan, dp-hamlet-49 Ögedeikum, dp-village-21 Ásaker, dp-town-22 Ögedeishari,
  dp-city-29 Ögedeibalik, dp-city-31 Ögedeidavan, dp-city-116 Ögedeiger): the cause by reading: `properFill` returns undefined unless
  `/^[A-Z]/` (ASCII) at economyStateProse.js:354, generalStateProse.js:172, powerStateProse.js:190, stressorsStateProse.js:153 (from
  92cbce449, 2026-09-04; defenseStateProse.js:166 already reads "a capital in any script"): a `{settlement}` fill refused, its variants
  silent. The four files are byte-identical on base and tip: NOT THIS POINT's. (Executed: the rename runs, below.)

## (3) K1b AND THE SHARED PAGE (first 12 births; the full 90 queued)
- `tools/q3.probe.test.js`: per birth, the owner's set (deriveFoundingTraditions of the saved town), the stamped rows, and the set
  derived from the served record under EVERY veil state: nothing hidden, every address shown, the default veil, each address of
  `curateModelFor` on the record AND on its projection hidden one at a time, all hidden, each class alone.
  TIP: 12 births, 4,368 addresses, 4,521 states: derived set != default-veil derivation 0; != owner's set (names) 0; (full JSON) 0;
  stamped rows != owner's shown names 0; served rows != stamped 0. BASE: derived != owner's 4,521 of 4,521 (expected: `_seed` keyed).
- A22 (the served id is a fast hash of the seed): the same born record under ANOTHER `_seed` (and config._seed), stamped and served by
  the party link: TIP: the served document differs 0 of 12, the stamp 0 of 12, the owner's founding set 0 of 12 — nothing a reader is
  served depends on `_seed` any more. BASE: 12 of 12 (the stamp's `_seed`-keyed picks: a seed oracle). The served JSON holds the seed
  string 0 / its slug 0 (both trees). So the point makes the seed HARDER to recover, not easier; the id itself (idFromSeed: two
  32-bit FNV passes, 's_' + 16 hex) is unchanged and served as before; seeds are `<base36 ms><3 seq><6 WebCrypto chars>`.
- The shared page itself never derives a set: TraditionsTab prints `publicProseOf(settlement, 'traditions')` when publicDossier
  (= readOnly && !saveId); the search's public rows read `sharedTraditionsOf`; Tonight / TableView / SessionMode / Daily Life read no
  tradition. The derivation from the served id is what an IMPORTED COPY's owner page makes, and what a reader could run by hand.
- C FULL (15:31): 900 of 900 births: RECORDS MOVED 0 (sha256 of the born record). The saved stamp moved 900 (its picks are keyed
  too); every page moved 900 of 900; all surfaces: lines gone 116,491 / came 116,800 (the +309 are traditions rows: Traditions tab
  +117, Search +25 x3; K1b re-founds each 0.10.0 town's set, its COUNT drawn on the new seed). Towns per surface: Economics, Defense,
  Daily Life, Traditions, PDF, Search 900; Overview 894; Power 879 (share 873); Resources 821; History 801; Magic 738; Outlook 479;
  Foundry Viability 468, NPC Quick Reference 391, Overview 274, Tonight 225; TableView 225; SessionMode 225; Services 42 (share 33).
- (A) and (B) EXPOSURE, C (`tools/an-homes.mjs` over the 900 SAVED records): the town's name stands in an EDITABLE home in 896 of 900
  (arrivalScene 889, pressureSentence 246): every such town whose DM edits that home and keeps the name meets (A). The town's name
  inside another stored name (person, house, power, quarter): 0 of 900; equal to one: 0 of 900: (B) needs a DM-made or renamed name
  in C. STORED HOMES THE CASCADE MISSES (outside `name`, the four homes and the stamp, which the save re-composes): 1 town,
  `generationCoherenceReceipt.judgments[].findings[].evidence` (dp-village-73, "The council hall of Kallipolis"): the receipt's
  quote, history, left as ruled (K2-1 (ii)).

## (6) THE SECURITY FILE's 0.10.0 TWIN under a mutant (executed 15:37)
- MUTANT M4 (/home/user/r124/m4: `genesis.js` heldBy reads `factsOf(settlement)`, the FULL record, not `traditionFloorOf`): the
  security file 61 of 63 green; RED only PLANT 2 at 0.10.0 THE PROPERTY and UNIT 4b at 0.10.0 THE PROPERTY. THE CTR9 0.10.0 TWIN
  STAYS GREEN: its veil arm (hidden whole, the function eye, each class) cannot tell a draw that reads hidden houses from one that
  does not, on its town (trad-shared-ctr9: no hidden house bears on a need the draw asks). So the twin proves the KEY (the served
  id founds the owner's set; T1 reds it), not the veil; the veil's independence rests on PLANT 2 / 4b. Its comment ("equal because
  the key survives and the draw asks only the floor ... not because the floor removes what the veil removes") is half true here:
  on this town the floor plays no part at all.
- THE COUNTERFACTUAL T0 (/home/user/r124/t0: the tip with `pickKeyOf` returning its fallback, so every K1 and K1b key is the site's
  own key again; K2, the vm's `identity.id` and every other line of the diff kept): PARTIAL 481 births of C: records 0, stamp 0,
  served document 0, printed lines 0 against the BASE, on every surface. So every printed line the tip moves is moved by a key the
  point turned to the id; the PDF view model's new `identity.id` prints nowhere; nothing of K2 reaches a birth.
- C FULL, T0 (16:00): 900 of 900: base against T0: records 0, saved stamp 0, served document 0, printed lines 0 on EVERY surface
  (owner tabs, fresh share, PDF pages, Foundry pages and module id, TableView, SessionMode, search owner / player / public).
  T0 against the tip = base against the tip exactly (lines gone 116,491 / came 116,800). LINES NO UNIT EXPLAINS ON C: 0.
  (The K1 / K1b split waits for T1, the tip with K1b's gate alone neutralized: queued last.)

## (2) A RENAME KEEPS THE PAGE — C (in progress; `tools/h124r.jsx`, 200 towns: 34 thorps, 34 hamlets, 33 of each other size)
- BY THE PRODUCT's ACTIONS: a store from the tree's real `createSettlementSlice` + `createAiSlice` (zustand + immer; lib/saves.js
  stubbed) holding the saved town as the active row: T = `renameSettlement('save-1', 'Quillmarsh')`; P = `renameNPC(0, <new name of
  the same token count>)` (npcs[0]; the store's writer = the library's, `applyNpcRenameToSettlement`); TP = T then P. Each renamed
  record RE-SAVED as the save path writes it (stamped by `composePublicProse`, JSON round trip), then every surface. "Moved beyond
  the name" = after the new name's own occurrences are put back (substring: the new names are made-up tokens; slug and upper case
  too; Foundry's `&#39;` unescaped on both sides). NOSEED = the saved town with `_seed` dropped (the JSON import / share / gallery
  import drop it), re-stamped. TBEFORE = the renamed record served with the stamp composed BEFORE the rename.
- PARTIAL 40 towns: T moved beyond the name 0 (+1: dp-thorp-21 Ögedeidavan, the older ASCII defect: an ASCII name lights its desk
  blocks); old name still printing after T: 0 towns on every surface (owner, share re-saved, PDF, Foundry, Table, Session, search);
  the live record == the saved row 40/40; the rename back (same action) restores the record byte for byte 40/40.
  P moved 0; TP moved 0 (+1, the same Ö town); NOSEED moved 0 (the imported copy prints its original's page).
  P: the person's OLD name still prints on 14 of 40 (relationship descriptions, the overview's pressure line, PDF/Foundry relationship
  rows, search): stored prose about a person, which no person-rename lane rewrites (factionRename.js's own ledger; the file is
  unchanged by this point): NOT THIS POINT's.
  TBEFORE: the stale-stamp share prints the OLD name in every stamped block on 40 of 40 (Overview, Economics, Resources, Power,
  Defense, Outlook, Traditions, History), and, beyond the name, the view-time repeat-name rule stands down (it reads the CURRENT
  name): "Farofundus keeps few institutions" where the re-saved page says "The thorp keeps few institutions" (39 of 40 towns,
  204 lines). The save path re-stamps on every persist (lib/saves.js :: mutationRow), so a live share is re-saved; a SNAPSHOT share
  is frozen whole (old name throughout).
- AN ID-LESS, SEED-LESS RECORD (legacy / imported / mock; `tools/q2b.probe.test.js`, 3 births with `id` and `_seed` deleted):
  `normalizeSettlement :: contentId` mints the id from {name, tier, population, fingerprint}: renamed BEFORE that id is saved, the id
  moves (3 of 3: s_314f0f5e… -> s_9fee57d4…) and Daily Life re-deals (3 of 3); once the minted id is carried (a save after the first
  normalize), the rename keeps it and the page (3 of 3). The point's `pickKey.js` header ("prints exactly what it printed") holds
  only where no normalize runs: a narrow, rare residue (named, not a stopper).

## THE CURE OF THE STOPPER (K2-3): the tip of point 124 is now 864b6e493 (code delta 71620fe4d..864b6e493; docs to 91a2a825f)
- Read: `townRename.js :: townNameRewrite` (the one rule, also handed to the AI copy), `renameTownInRecord` (an EDITED home:
  `isEdited` -> the field and the ledger value kept, `userEdits.js :: rekeyUserEditOriginal` moves `originalValue`; JSON copy of the
  record taken only then); `narrativeMutations.js :: applyTownRenameToAiData` (the rule's rewrite; a list entry's `name` / `faction`
  never touched; with the do-nothing rule only the copy's own top-level `name`); `aiSlice.js :: applyCosmeticRename` takes it for
  `kind: 'town'` only (renameSettlementImpl passes it; the person's and the power's callers pass no kind: their old path);
  `isEdited` reads the ledger once (same result). Tests: the (iv) case re-pointed to the ledger's own writer (applyUserEdit), the
  cascade's call now with `kind: 'town'`, a new file `tests/store/townRenameKeepsEditsAndShields.test.js`.
- MY TWO PROBES RE-RUN on 864b6e493 (`tools/q4.probe.test.js` -> out/q4-tip2.json): Rathcombe: field after the rename = the DM's words,
  ledger value = the same, originalValue "…the middle of Quillmarsh…", after the revert "Awnings of every colour cover the middle
  of Quillmarsh…" (pressureSentence alike). Ford: the saved aiData AND the session's aiSettlement "Quillmarsh is ruled from Ford
  Abbey, and Ana Ford keeps its keys.", npcs[0] "Ana Ford" (role "Keeper of Ford Abbey"), institutions[0] "Ford Abbey" (desc "The
  abbey above Quillmarsh."), aiDailyLife "Quillmarsh wakes to the Ford Abbey bell."; where the old name IS a house ("Ford") the AI
  copy is untouched. Every other case of the probe: the SAME as on 71620fe4d (18 of 18), the two not-byte-for-byte ones included.
- (A) AND (B) ON C's 900 SAVED BIRTHS, BY THE STORE's OWN ACTIONS (`tools/q4cure.probe.test.js`: per town, a fresh store; (A) the
  DM edits BOTH editable homes through applyUserEditAction with words naming the town, renameSettlement, then revertUserEditAction
  on both; (B) a saved aiData whose aiSettlement is the town's whole record and whose aiDailyLife names the town and its first three
  people, renameSettlement). ON 864b6e493: (A) the DM's words rewritten 0; field != ledger value 0; a revert prints the old name 0,
  the new name 896 (the engine's sentence held the town's name in 896 of 900). (B) the AI copy's list-entry name fields moved 0;
  a shielding name broken 0; the old name left outside the shields 0; the session copy != the saved 0; exposure (the town's name
  inside / equal to another stored name) 0 / 0. ON 71620fe4d (BEFORE): (A) the DM's words rewritten 900 of 900; field != ledger
  value 900; a revert prints the old name 896 (the new 0); (B) 0 / 0 / 0 / 0 (C's births hold no name with the town's inside: (B)
  needs a DM-made or a renamed name; my plant shows it). HASHES of all 900 towns, 71620fe4d against 864b6e493: (A) differs 900 of
  900 (the cure); (B) 0; (R) the cascade with no edit 0; (P) the person's rename (record + narrative) 0; (F) the power's (record +
  narrative) 0:
  NOTHING ELSE THE CURE TOUCHES MOVED, and the rename runs made on 71620fe4d stand for 864b6e493.
- (2) C FULL (200 towns, 16:35; tools/an-ren.mjs -> out/an-ren-C.json): T (the town renamed by renameSettlement): lines moved beyond
  the name 0 on 195 of 195 ASCII-initial towns, on EVERY surface; the 5 non-ASCII-initial (dp-thorp-21 Ögedeidavan, dp-village-21
  Ásaker, dp-town-22 Ögedeishari, dp-city-29 Ögedeibalik, dp-city-31 Ögedeidavan) move: the ASCII name lights the desk blocks
  `properFill` refuses under Ö / Á (203 lines: Overview "There is no market at …", Economics "Ask where … gets its salt", Power
  "The shape of authority", History, PDF chapters, search): the older defect. The OLD NAME still printing after T: 0 of 200 on
  every surface (owner, the re-saved share, PDF, Foundry, Table, Session, search). The record back by the same action: byte for
  byte 200 of 200; the live record = the saved row 200 of 200.
  P (npcs[0] renamed by renameNPC): moved beyond the name 0 of 200. The person's OLD name still prints on 169 of 200 (other people's
  goals "Keep Stephanos Alexios from …", relationship descriptions, the Overview's pressure line, PDF / Foundry relationship rows,
  search): stored prose about a person, which no person-rename lane rewrites (factionRename.js: unchanged by the point; P hashes
  identical across the cure): NOT THIS POINT's. TP: moved 0 (+ the same 5 non-ASCII towns).
  NOSEED (the imported copy: `_seed` dropped): 0 lines moved, 200 of 200 (owner page and every site).
  TBEFORE (a page stamped before the rename): the old name prints in the stamped blocks on 200 of 200 (Economics, Resources, Power,
  Defense, Outlook, Traditions 200; Overview, History 195), and beyond the name, 195 of 200: the repeat-name rule (it reads the
  current name) stands down, so the stale paragraph names the town twice ("Farofundus keeps few institutions" for "The thorp …").
- A RENAME AND THE VEIL (`tools/q3b.probe.test.js`, on 864b6e493; 24 births of C, 4 a size; 9,397 addresses): every address the curate
  model offers hidden (the deltas a DM stores, by address), then the town renamed (renameTownInRecord) and, apart, npcs[0] renamed
  (applyNpcRenameToSettlement), each re-stamped and served under the SAME stored veil: a card served after the rename that was not
  before: town 0 of 24, person 0 of 24 (the card ids the addresses carry do not move). (A POWER's rename is K3 / K4's ground: the
  builder's own K4 measure says it lifts the hide; not this point's units.)

## (3) FULL (sideA, 16:35-16:44): 90 births (60 C + 30 V, 10 / 5 a size), 35,448 addresses, 36,592 veil states
- 864b6e493: the set derived from the served record != the default-veil derivation 0 of 36,592; != the owner's set (names) 0, (full
  JSON) 0; the stamped rows == the owner's shown names 90 of 90; the served rows == the stamped 90 of 90; A22: the served document
  under another `_seed` differs 0 of 90 (the stamp 0, the owner's set 0); the served JSON holds the seed 0, its slug 0.
- BASE 5ad631588: derived != owner's 36,592 of 36,592; the served document depends on `_seed` 90 of 90 (the stamp's picks).
- MUTANT M4 (the draw asks the FULL record): also 0 of 36,592 on the 90 births: no born town has a hidden house that bears on a need
  the founding draw asks, so the floor's protection is exercised only by DM-made plants (the security file's PLANT 2 / 4b).

## (5) THE TWO REDS (sideA, `tests/domain/faithObservationFloorWf0.test.js`, each tree alone)
- base 15 of 15; 864b6e493 13 of 15 — RED (e) "the patron host holds a qualifying grand observance…" (`plan.preconditionsMet` false,
  line 389) and (f) "the bearing case OPENS the gate…" (the minted set's drawsPilgrims count 0, line 430); T1b (864b6e493 with K1b's
  gate alone neutralized: K1 and K2 kept) 15 of 15; T0b (every key off) 15 of 15. CAUSED BY K1b ALONE. True: the soak's own plan says
  its precondition fails, and the founding set the first lit tick mints holds no grand observance that draws pilgrims.

## GOLDENS on 864b6e493 (53 files; sideA): 296 passed, 9 failed in 5 files: dmLayerGoldenIsolation (525 rows), dossierProseManifest
  (the DRIFT corpus: 1,050 rows' composed prose moved; the mixed-pool audience arm 213 vs 214), generatorGoldenMaster (525),
  generatorGoldenMasterLit (no lit manifest: "recorded only through the signed door"), heraldKnowledgeDeskGolden (hash). Base /
  T0b / T1b runs of these five follow. NONE re-recorded on the branch (`git diff --stat 5ad631588 864b6e493 -- tests/fixtures
  '*.snap'` empty).

## tests/lint on 864b6e493 (sideA, 839 files): 3,402 passed, 12 failed in 11 files
- THE 7 NAMED REGISTERS (K-REG): newsHeadlineContract.walker, newsVoiceContract.walker (file-level), observedShapeReaders.walker
  (executed corpus), proseFamilyContract.walker (scalarRows 38,587 vs 38,197), proseWiringCensus.walker (2: the holder census, the
  committed JSON stale), sovereigntyLightingContract.walker (files 3,832 vs 3,827: the cure's new test file is the 5th), writerReach
  .walker (2: shapesDigest, the lit-dial arm).
- OTHERS: proseComposed.walker (SHRINK-ONLY: 20 vs <= 19), proseCorpusBytes (RAW exact 6, GZIP band 4), siteCoherenceRatchet (the
  contradiction inventory moved): base runs follow (the builder named "3 base reds").
- NEW AT THE CURE: deepCloneHotPath ("no bare JSON.parse(JSON.stringify) in src/store or src/domain (except clone.js)"): offender
  src/domain/townRename.js (0e0ca449c); GREEN on 71620fe4d, RED on 864b6e493 (each run alone). `domain/clone.js :: deepClone`
  is the sanctioned seam and takes Immer drafts (structuredClone, then JSON on DataCloneError). Sent to the chair at 17:13 UTC.

## (6) THE TESTS, by reading (`tools/test-cases.mjs`, `tools/pair-titles.mjs`: every it()/test() of each changed file, base 5ad631588
## against 864b6e493, by title, body, expect count and matcher multiset)
- 47 test files (5 new: renameKeepsThePage, foundingTraditionsKeepTheId, townRename, townRenameCascade, townRenameKeepsEditsAndShields).
  Cases 498 -> 522, `expect(` 1,471 -> 1,556. skip / only / todo on the tip: 0. TITLES GONE 13: each paired with its renamed twin
  (a seed in the title, "names" -> "ids", the 0.9.0 form's template title): 13 of 13 the SAME matchers and the SAME expect count.
  Bodies changed under an unchanged title: 14; matcher multiset changes among them: 0. No case dropped, no matcher loosened.
- The security file: cases 61 -> 62, expects 160 -> 166. CTR9 line 144 kept VERBATIM over 0.9.0 and stampless (`saved` -> `savedOld`
  the only edit) + its 0.10.0 TWIN (served rows byte for byte; derived == owner under hidden whole, the function eye, each class).
  The re-keyed blocks (PLANT 2 / 4b -1, 122-T-5 village-0 / town-34 / city-1, DEAD'S CAUSE arabic-2 / latin-6 / metropolis-latin-2,
  UNIT 7 (1) greek-27, UNIT 7 (2) trad-curate-town-84): every expect word for word (by the diff).
- READ, a sample of twenty re-points (their ledger rows `K1-REPOINTS.md` / `K1b-REKEYS.md` checked against the diff): fortuneLasting /
  fortuneMerit "each wording reached" (names -> ids: the arm's purpose kept), dailyLifeFoodResentments (the test's re-derivation spells
  the product's key), defenseWordsFindings G6 #9 (-126 -> -121), faultsWatch FR19 item 6 (vid 1 -> 2: the same declaration),
  corpusEcoTailGuards (`prints` re-pointed, `[8, 2]` = two slots exactly, `toEqual([g.prints].flat())`: not a loosening),
  generalDeskTabFlow (fixture ids = their seeds; line 1176's `saveId: 'steinmark'` left: the file passes), governanceAccount (id = the
  seed), traditionDescription THE DRAW KEY, close7Mirror (frostdale-36, ashfield-18), crisisSummaryVantage (the key handed as every
  surface hands it), dailyLife dp-thorp-24 (K2 -> K1 of the same pool, the no-imminent expect unchanged), viabilityTruePage (SS5,
  dp-town-99), occupiedSeatReads ("Nandamala is governed by…": the same fact), tailDisplayCivicBatch1 (each pair moved together),
  defenseRingNoteProjection (-41 -> -35; the unstamped arm now the owner's vantage), publicProseVeilInvariance (-15 -> -12),
  smallPlaceTierNoun (the walk re-run: two villages and a thorp), bar4SafetyKinds (-21 -> -2, -23 -> -0), PLANT 2 at 0.10.0
  (-0 -> -1, the 0.9.0 form keeps -0), traditionsSameWindowChain (5441 -> 3478), repeatOnceTonightTraditions (48 -> 53): 20 of 20
  keep their meaning by reading. Which of them red under each unit's mutant: below (sideB).
- 17:20 UTC: THE CHAIR RULED K2-4 (on my 17:13 note, confirmed by its own read of 864b6e493:114 and domain/clone.js): the cascade's
  copy goes through `deepClone`; one commit on `lane/stack-124-cure2-2026-11-28` cut from 91a2a825f. ASKED: name K2-4; say whether any
  OTHER red of the 12 in tests/lint is the change's own rather than the base's, each by name, base against tip (sideC runs them).

## (8) THE MERGE (scratch: /home/user/r124/merge2 = 864b6e493 + `git merge --no-commit --no-ff a03ba9359`; the 71620fe4d merge alike)
- TEXTUALLY CLEAN: no conflict; 4 files changed on both sides and auto-merged: src/domain/display/dossierViewModel.js (the line a
  comment; 124 viabilitySeed's key), tests/components/dossierPhoneFloorAllViews.test.jsx (the line's Systems/Economics 44 -> 43;
  124's World/Traditions 5 -> 7: different rows), tests/domain/dailyLife.test.js (the line's new cases on hand-built 'Ashford'
  records with no id: the name key, as before), tests/domain/viabilityTruePage.test.js. The line's source adds NO pick, key, seed
  or hash (grep of its src diff): no site is keyed two ways.
- tests/lint whole on the merge: 3,400 passed, 14 failed in 11 files = 864b6e493's 12 + observedShapeReaders' live scan ("violations:
  1") and A1/A7 (reads 2,207 vs 2,206). THE DOOR (`node scripts/check-observed-shape-readers.mjs`, check mode, on the merge): exit 1,
  "src/domain/userEdits.js: OVER _userEdits on settlement — 3 read(s); frozen ceiling is 2". The row's ceiling: 4 at 5ad631588 and
  at 864b6e493 (not re-taken), 2 at a03ba9359 (the line's --write shrank it). The cure's userEdits.js reads it 3 times. SHRINK-ONLY:
  the landing's re-take cannot raise it. Sent to the chair 17:29 UTC. Also the lighting census on the merge: 3,834 against the line's
  3,829 (124's five new test files).
- 17:30 UTC: THE CHAIR RULED K2-5 (rulings at c70811204): on `lane/stack-124-cure2-2026-11-28` RENAME-BUILD does K2-4 (deepClone), MERGES
  the line 14f4acfd7, brings userEdits.js's ledger reads to the line's ceiling 2 (the door at 0 against the line's baseline
  unchanged), the join's registers by their doors, tests/lint whole (the line's four expected), then "TIP? 124 (join)": a SHORT last
  word of mine on that delta will be asked. Meanwhile: finish the report on 864b6e493 and its merge (V, the touched tests, (9)).

## THE MACHINE REBOOTED at ~18:00 UTC (uptime 0 at 18:00:31): files and worktrees kept; every background batch killed (sideB in
## its T1b mutant run, whose output had stopped at 17:36; sideC and queue2 waiting). Restarted 18:02 with skip-if-done and vitest's
## workers capped at 2; T1b's run kept as it stood (every traditions file had finished).

## (6) THE MUTANTS (sideB; the point's 47 test files of 864b6e493)
- 864b6e493 itself: 744 passed, 0 failed.
- T0b (every key back on its old key: K1 and K1b off): 122 tests RED in 28 files: renameKeepsThePage 4 (its helper's own unit test
  among them), corpusEcoTailGuards 72, close7Mirror 5, tailDefeconDisplayLines 6, tailCrisisBatch1/2/5/6 1/2/1/2, the security file
  9, dossierPhoneFloorAllViews 2, defenseRingNoteProjection, publicProseVeilInvariance, repeatOnceTonightTraditions,
  traditionsSameWindowChain, tailDisplayCivicBatch1 / 3 / 3V1, bar4SafetyKinds, dailyLife (dp-thorp-24), defenseWordsFindings,
  dossierSearchTraditions, fortuneLasting / fortuneMerit ("each wording reached"), foundingTraditionsKeepTheId, viabilityTruePage,
  bar3PowersLines, faultsWatch, occupiedSeatReads: 1 each. GREEN under T0b (their claim does not hang on which key draws, or the
  test reads the key through the product's own `pickKeyOf`, so it agrees by construction): crisisSummaryVantage, r3c10FoodLinesTrue,
  r3cRekeyedLinesTrue, tonightFamineLineReadsGrain, dailyLifeFoodResentments / NoRepeat / OutsiderUnspokenRecent, governanceAccount,
  traditionDescription, smallPlaceTierNoun, servicesImpairedHouseLine, statePrintParity, the three ui flows, and K2's files.
- T1b (K1b's gate alone off), the 31 files that ran before the reboot: 15 RED in 6 files: the security file 9 (the CTR9 0.10.0 TWIN,
  PLANT 2's 0.10.0 CONTROL, 122-T-5's CONTROL, THE DEAD'S CAUSE NOT VACUOUS / CONTROL / born-kind, UNIT 7 (1) NOT VACUOUS and both
  CONTROLs), dossierPhoneFloorAllViews 2, foundingTraditionsKeepTheId 1 ("the drawn set, the shown set and the shared rows are the
  owner's"), repeatOnceTonightTraditions (soak1k-53), traditionsSameWindowChain (soak1k-3478), dossierSearchTraditions (the 0.10.0
  TWIN): every K1b re-key reds under K1b off. traditionDescription 57 of 57 green under T1b (its five added towns stand BESIDE the
  eight, which still print under the old chain).
- THE K2 MUTANTS (sideB, 18:02-18:04; on K2's own files: tests/domain/townRename, tests/store/townRenameCascade,
  tests/store/townRenameKeepsEditsAndShields, tests/domain/renameKeepsThePage, tests/lint/ruinFilterRoster.walker): 864b6e493 32 of 32
  green. M2x (the cascade off): 10 RED (townRenameCascade 3, townRename 6, KeepsEditsAndShields 1). M2bx (the AI call off): 3 RED
  ("asks the narrative's own writer ... once", the two AI-copy cases). M2cx (shields + do-nothing off): 4 RED ("Ford Abbey" / "Ana
  Ford" masked; "a house called Ford" in the record and in the AI copy). M3a (the edited-home branch off): 2 RED (the DM-typed case,
  the applyUserEdit + revert case). M3b (the town's AI rule off): 2 RED (the two AI-copy cases). EVERY K2 UNIT HAS A RED.

## THE CONTAINER WAS SUSPENDED AGAIN (writes stop 18:07:02; uptime 0 at 18:24:15), ~4 minutes after my turn ended: every batch
## killed again (sideB in build-tip2). Restarted 18:28-18:29 detached; build-tip2 re-run whole. Order now: sideB (the tip2 build,
## the boot smoke, the merge's touched tests) -> sideC (goldens + tests/lint reds on the base and T0b; the doors on 864b6e493 and the
## base) -> queue2 (tip2-C120, base-V, tip2-V with its records, (A)/(B) on V before and after the cure, t0b-V, ren2-V, t1-C) ->
## sideD (the same reds on T1b and M2x). From here my turns end with a 1-minute wake, so the container is not left idle.

## (7) COST (sideB 18:04-18:29: `npm run build` on 5ad631588, 71620fe4d, 864b6e493; `tools/an-dist.mjs`; the repo's own contract)
- BOOT SMOKE (`VERIFY_DIST=1 npx vitest run tests/build/bootSmoke.test.js`): exit 0 on all three.
- GENERATION WORKER: byte-identical on all three (generation.worker-9WZMNtSE.js, 2,744,088 B: the same content hash).
- FIRST PAINT (index.html's module script + modulepreloads + stylesheets; my tool): base 1,216,169 raw / 386,446 gzip / 324,704 br
  (9 files) -> 71620fe4d 1,218,633 / 387,555 / 325,597 (10) -> 864b6e493 1,220,085 / 388,005 / 325,910 (10): +3,916 / +1,559 / +1,206.
  THE ADDED FILE: assets/narrative-mutations-*.js (724 B at 71620fe4d, 1,299 B at the cure: applyTownRenameToAiData) — modulepreloads
  7 -> 8. Cause: src/domain/townRename.js:25 `import { substituteWholeWord } from '../lib/narrativeMutations.js'`, townRename.js
  imported statically by the eager store (settlementRenameHelpers.js:45, settlementPendingEdits.js:29, aiSlice.js) and
  components/settlements/helpers.js. On the base narrativeMutations.js is reached only lazily (aiSlice's `await import`, the engine,
  factionRename's lazy door).
- index chunk +2,402 raw (+941 gzip, +754 br); engine chunk +301 raw (+81 gzip, -160 br); PDF render worker +275 raw (+202 / +457);
  advanceInterval worker +148 raw.
- THE REPO's OWN FIRST-PAINT CONTRACT (`VERIFY_DIST=1 npx vitest run tests/build/vendorPdfLazy.test.js`, each tree's fresh dist,
  out/vd/): base 4 failed / 51 passed; 71620fe4d 5 / 50; 864b6e493 5 / 50. THE POINT's RED (red on both tips, green on the base):
  "the FIX-B2 anchored-leaf chunks are ABSENT from the entry transitive static closure" — "a FIX-B2 lazy chunk reached first paint via
  the static graph: narrative-mutations-BNFKr9MZ.js" (UNGATED absence arm: a stale dist passes it, so the builder's runs could not see
  it). THE BASE's FOUR (red on 5ad631588 too): the engine chunk 937,247 < 909,928 expected; first paint raw 1,196,447 / gzip 381,474 /
  Brotli 320,301 over the budgets 1,175,492 / 373,999 / 313,994 (tips: 1,198,911 / 382,583 / 321,194 and 1,200,363 / 383,033 /
  321,507). Sent to the chair at once (the message said "18:44 UTC": WRONG, it went at ~18:33 by `date -u`; corrected next message).

## (8) THE MERGE's TOUCHED TESTS (sideB 18:29-18:34, merge2; the 52 test files either side changed — the line changed 11, all in it)
- 859 passed, 1 FAILED: tests/domain/viabilityTruePage.test.js :: "the edge: C dp-thorp-19 (nothing laid by alone) still prints
  MODERATE v1": expected [false, true, ['MODERATE', 1]], received [false, true, ['MODERATE', 4]]. The case is THE LINE's (RULING
  122-B-2 batch; absent at 5ad631588 and 864b6e493), pinned under the old key; under 124's K1 (the pick keyed on the id) the same town
  prints the same rung MODERATE in variant 4. A FIGHT BETWEEN A LINE PIN AND K1's KEY: the meaning (the rung) holds; the variant pin
  needs K1's re-point in the join (as 124's own re-points of the file, d1ad508bf). (On the line alone and on the tip alone: running.)
- (8) cont.: the same 52 files on 864b6e493 ALONE: 828 passed, 0 failed (50 files: the line's two new files absent). On the line
  alone (a03ba9359): exit 0, every case green (sideB 18:39-18:44). SO THE dp-thorp-19 RED IS THE MERGE's ALONE.

## (9) THE CHAIR's RULINGS (read at e78749673, RULINGS-RENAME-BUILD.md), against what I executed
- K1b-1 (a): the 0.10.0 TWIN is TOO NARROW: under M4 (the draw asks the FULL record, not the floor) it stays green (61/63: only
  PLANT 2 / 4b red), and on 90 births x 36,592 veil states M4 moves nothing; the twin proves the key (T1b reds it), not that the floor
  is what the draw reads. Its comment's "equal only because the floor removes what the veil removes" is half true on its town (no
  hidden house bears on a need the draw asks). (b), (c): the 20 re-points I sampled keep their meaning; no case dropped, no matcher
  loosened (`tools/pair-titles.mjs`). Goldens: none re-recorded.
- K2-1: RULED A PROPERTY ITS RULES CANNOT DELIVER: "a rename back is byte for byte" fails where the new name already stood in a home
  ("Ana keeps the Ford gate" -> Ana -> Ford -> back: "Ford keeps the Ford gate"; Ford -> Mill -> back strands "Mill"). BLIND to the
  DM's edited homes and to the AI copy's shields (both cured by K2-3 after my stopper). (i)-(iv) hold on C by my runs (V: queued).
- K2-2 (the EXEMPT row): right (the shields must stay ruin-agnostic; M2cx reds 4 cases).
- K-REG: right, and the reader's part (every moved count explained by K1, K1b or K2) is answered by the doors and the T0b split
  (sideC, running). TOO NARROW for the join: a SHRINK-ONLY row cannot be re-taken (K2-5 then ruled it).
- K1b-4: RIGHT. (e) and (f) are true and caused by K1b alone (base 15/15, 864b6e493 13/15, T1b 15/15, T0b 15/15).
- "TIP? 124 71620fe4d" ACCEPTED's size line ("the first paint gains pickKey.js and townRename.js, about 7 kB unminified"): BLIND to
  narrativeMutations.js joining first paint (K2-6 then ruled it): +3,916 raw / +1,559 gzip / +1,206 Brotli on the real build.
- K2-3: right; executed on C (A 900 -> 0; B 0 -> 0; R/P/F byte-identical). K2-4: right (deepClone handles the draft).
- K2-5 (4) "expect the line's four reds and nothing else": BLIND to the line's pin under K1's key (viabilityTruePage dp-thorp-19,
  red on the merge, green on each side alone). K2-6: right; its rule (a build test read on a fresh dist) is the one I applied.
- CURES AGAINST KEYS (sideC 18:47-18:48): the line's 9 changed test files on ltb (/home/user/r124/ltb: a03ba9359 with
  `git checkout 5ad631588 -- src`: the base's src, the line's tests) and on ltt (864b6e493 + merge2's versions of those 9 files:
  124's src, no line cure). ltb 173 passed / 16 failed; ltt 170 / 17. RED ON BOTH (16): every line red-first case (122-B-2's
  place-debt tiles dp-thorp-0 / dp-thorp-29 / dp-metropolis-138 / dp-town-83; 122-B-4 / B-5's dp-thorp-8, dp-town-48, dp-thorp-42,
  dp-thorp-105; 122-B-3's slash label V dp-town-16, V dp-thorp-18, historyTab's three; 123-C2-1's V dp-hamlet-102 and V dp-city-21;
  helperCarriesNoDesk's two; dossierPhoneFloorAllViews' two baselines): EACH STILL REDS WITHOUT ITS CURE UNDER 124's KEYS: no proof
  lost. GREEN ON ltb, RED ON ltt (1): dp-thorp-19 "the edge … MODERATE v1" (v4 under the id key): the merge's one red is the key's,
  not a cure's. (functionEyeCopy: ltt lacks the line's leaf functionEye.js, a file error; the dp-town-120 / dp-town-99 pair is one
  case under two titles: 124's K1 re-point of a base case, which the merge keeps.) Sent to the chair 18:49 UTC.
- THE MERGE's AND THE LINE's REAL BUILDS (sideC 18:48-18:50; vendorPdfLazy, VERIFY_DIST=1, each fresh dist): a03ba9359 4 failed / 51
  passed = THE BASE's FOUR (engine 937,247; first paint raw 1,196,447, gzip 381,470, Brotli 320,296); the merge 5 / 50 = those four
  + the FIX-B2 absence arm ("narrative-mutations-BNFKr9MZ.js"; raw 1,200,363, gzip 383,053, Brotli 321,545). So on the join, after
  K2-6, the file should show the line's four and nothing else.
- tests/build WHOLE, VERIFY_DIST=1, FRESH dists (sideC 18:50-18:58): 5ad631588 609 passed / 13 failed / 6 skipped (69 files);
  864b6e493 607 / 15 / 6. THE POINT's TWO (green on the base), ONE FAULT (K2-6's): vendorPdfLazy :: the FIX-B2 absence arm, and
  engineChunkLazy :: "no FIX-B2 chunk is pulled into first paint by a modulepreload hint". THE BASE's 13 (red on both): engineBundleReplay
  x3, engineServiceCore x1, engineServiceStoreParity x4, generationWorkerLazy's ceiling x1, vendorPdfLazy's engine-size arm and its
  three first-paint budgets x4. Sent to the chair 18:59 UTC (K2-6's proof should name the second arm).

## (6) ATTRIBUTION OF EVERY RED, BY NAME (sideC 18:58-19:08: the same files on 5ad631588; 864b6e493's runs from sideA)
- GOLDENS (the 5 red files): base 9 failed = 864b6e493's 9, title for title: dmLayerGoldenIsolation A7, dossierProseManifest x3 (four
  seeds; the drift arm; the mixed-pool audience arm), generatorGoldenMaster, generatorGoldenMasterLit x3 (no manifest: "the owner's
  signed capture"), heraldKnowledgeDeskGolden. ALL THE BASE's: the point turns no golden from green to red (content moves inside
  already-red goldens are not visible by status). None re-recorded.
- tests/lint (the 11 red files): THE BASE's 4 (red on 5ad631588 too): proseComposed (the shipped corpus reading, shrink-only),
  proseCorpusBytes RAW and GZIP, siteCoherenceRatchet C1. THE POINT's 10: the seven named registers (newsHeadlineContract and
  newsVoiceContract file-level; observedShapeReaders "the producers ran"; proseFamilyContract A1; proseWiringCensus x2;
  sovereigntyLightingContract; writerReach x2 (shapesDigest, the lit arm)) and the cure's deepCloneHotPath (K2-4). Their split by
  unit: T0b (keys off) running.
- THE POINT's 10 LINT REDS BY UNIT (lintred-t0b, sideC 19:13-19:16; T0b = 864b6e493 with `pickKeyOf` returning its fallback: K1 and
  K1b draw on the old keys, every line of code kept): STILL RED with the keys off (4: the code, not the draws): deepCloneHotPath (the
  cure's, K2-4), proseWiringCensus x2 (K1's holder census: the call sites exist in T0b too), sovereigntyLightingContract (the census
  counts 124's new test files). GREEN with the keys off (6: the draws): newsHeadlineContract, newsVoiceContract, observedShapeReaders
  ("the producers ran"), proseFamilyContract A1, writerReach x2 — the executed-corpus registers, as K-REG names them (K1b's, by the
  ruling; T1b's run in sideD splits K1 from K1b). THE BASE's 4 stay red under T0b.
- THE DOORS IN CHECK MODE (sideC 19:16-19:20), 864b6e493 / 5ad631588: `node scripts/check-writer-reach.mjs` exit 0 / 0 (both "judged
  12726 · LIT 705 · LIT-NAME 10615 · DARK 1406 (reviewable 396)"); `check-observed-shape-readers.mjs` 0 / 0 (both "2208 finding(s),
  exactly matching the frozen inventory"); `wiring-census.mjs --check` 1 / 0 ("docs/content/wiring-census.json is stale": K1's holder
  census, as K-REG names it); `generate-dossier-state-prose.mjs --check` 0 / 0 (69 state blocks / 3,183 variants); `stable-pick-ids-door
  .mjs` 0 / 0 (160 scopes, 819 ids: K1 moves no stable pick id). Every door's figure is the base's except the wiring census; the
  registers' reds live in their walkers (the executed corpus), as K-REGISTERS.md says. 864b6e493's worktree unchanged after every job.
- FIRST PAINT BY UNIT (queue2 19:20-19:27: fresh `npm run build` at each unit's boundary commit, read by vendorPdfLazy's own arms,
  VERIFY_DIST=1; raw / gzip / Brotli; modulepreloads):
  base 5ad631588                         1,196,447 / 381,474 / 320,301   7
  K1 (52d8d175a)                         1,196,559 / 381,503 / 320,204   7    K1   +112 / +29 / -97
  + K2's cascade and AI rename (f7649f61e) 1,199,002 / 382,605 / 321,128   8    K2   +2,443 / +1,102 / +924 (narrative-mutations joins)
  + K1b (beaa3c707)                      1,199,002 / 382,602 / 321,124   8    K1b  0 / -3 / -4 (its code is in the lazy genesis chunk)
  71620fe4d (+ K2's typing / reads fixes) 1,198,911 / 382,583 / 321,194   8    K2 fixes -91 / -19 / +70
  864b6e493 (K2-3)                       1,200,363 / 383,033 / 321,507   8    K2-3 +1,452 / +450 / +313
  TOTAL +3,916 / +1,559 / +1,206 = K1 112 + K2 2,352 + K1b 0 + K2-3 1,452 (raw). The FIX-B2 absence arm reds from f7649f61e on (K2's).
- THE CURE MOVED NO PAGE (queue2 19:28-19:32: 864b6e493 on C120, 20 births a size, against 71620fe4d's C run; tools/an-diff.mjs ->
  out/an-tip2C120-tip-C.json): births 120, records moved 0, saved (stamped) 0, stamp 0, served 0, towns with any printed line moved 0
  (lines gone 0 / came 0) on EVERY surface. So 71620fe4d's C page runs stand for 864b6e493 (a never-renamed town's page).

## THE JOIN, READ AHEAD (lane/stack-124-cure2-2026-11-28 at a1e52d761, fetched 20:00; not yet "TIP?")
- K2-4 9bccdbe4b: townRename.js `out = deepClone(out)` (domain/clone.js). K2-6 d15169715: `lib/wholeWord.js` (zero imports) holds
  substituteWholeWord; townRename.js imports the leaf; narrativeMutations.js re-exports it; vite.config.js pins wholeWord.js to the
  eager 'kernel' chunk BEFORE the narrative-mutations rule (a manual chunk absorbs its unassigned imports). The merge 9e06e5832 (the
  line at 14f4acfd7): --cc shows dailyLife.test.js's auto-merged hunk only. K2-5 c540f4e62: userEdits.js `ledgerOf(entity)` read once;
  `rekeyUserEditOriginal` goes through `isEdited` then `ledgerOf` (was `getEditRecord`). K2-7 a1e52d761: the line's case re-pointed by
  meaning to C dp-thorp-13 (nothing laid by alone, MODERATE v1 under the id key), with a mutant (SOLVENT_LINES' MODERATE v1 row
  widened to ['owes', 'nothingLaidBy']) said to red it. Nit: K1-REPOINTS.md repeats its new heading.
- My check when "TIP?" comes (tools/join-check.sh): the observed-shape door; deepCloneHotPath; a FRESH build + vendorPdfLazy,
  engineChunkLazy and the boot smoke; the cure probe on C's 900 births, hashes against 864b6e493's; the touched tests; tests/lint whole;
  and K2-7's mutant on a separate worktree.

## (1) V (queue2: base-V 19:32-20:00, tip2-V 20:00-20:25 with its records; tools/an-diff.mjs -> out/an-base-tip2-V.json)
- 864b6e493 against 5ad631588, V's 900 births: records moved 0; the saved stamp, the stamp and the served document moved 900 (the
  stamp's picks are K1's keys); every page moved 900 of 900: lines gone 117,911 / came 118,177. By surface (towns): Economics,
  Defense, Daily Life, Traditions (owner and share), PDF, search 900; Overview 894; Power 886 / 878; Resources 835; History 803;
  Magic 712; Outlook 487; Foundry Viability 453, NPC Quick Reference 377, Overview 268, Tonight 212; TableView 212; SessionMode 212;
  Services 67 / 61; Faith 45. (T0b-V, the keys off, for "unexplained": queued.)
- (4) MISSED HOMES, V (tools/an-homes.mjs on rec-tip2-V): 900 births; a town's name standing in a stored string outside `name` and the
  homes: 0 (C: 1, the receipt's evidence, ruled); the homes holding it 893; the editable homes holding it: arrivalScene 883,
  pressureSentence 293, either 892 (the (A) exposure); the town's name inside another stored name 0, equal to one 0 (the (B)
  exposure, as on C: 0).
- (A) AND (B) ON V's 900 SAVED BIRTHS, BY THE STORE's OWN ACTIONS (queue2 20:25-20:30; tools/q4cure.probe.test.js on rec-tip2-V, the
  same records on both trees): ON 71620fe4d (BEFORE): (A) the DM's words rewritten 900 of 900; field != ledger value 900; a revert
  prints the old name 892 (the new 0); (B) 0 / 0 / 0 / 0, exposure 0 / 0. ON 864b6e493: (A) 0; 0; a revert prints the old name 0,
  the new name 892; (B) 0 across. HASHES 71620fe4d against 864b6e493: A differs 900 (the cure); B, R, P, F identical 900 of 900.
  THE 1,800 (C + V): DM words rewritten 1,800 -> 0; ledger disagrees 1,800 -> 0; a revert prints the old name 1,788 -> 0 (the new
  name 0 -> 1,788); (B) 0 -> 0 on births (my plant shows it).
- V KEYS OFF (t0b-V, 20:30-20:56; an-diff base-V against t0b-V): records 0, saved 0, stamp 0, served 0, printed lines 0 on every
  surface: LINES NO UNIT EXPLAINS ON V: 0.

## PAUSED BY THE OWNER (the chair's message of 20:53 UTC): every batch stopped at 20:57:09 (queue2 in ren2-V's first chunk; t1-C and
## sideD not started). The report is filed PARTIAL; PAUSE-STATE.md holds the runs owed and what the join's reader must check.

# THE SECOND SEAT (the join's reader; a new container on a new account; from 22:05 UTC, 2026-11-28, by `date -u`)

NOT IN THE REPOSITORY: my first commit of these notes was refused by my permission check at 22:30 UTC (reported to the chair
at once; nothing tried in its place). This file is the notes' only home until a commit is permitted.

Scratch: /home/user/r124b (outside the repository). Every number below is from MY OWN runs in this container; nothing is
carried from the first seat. Tools rebuilt from `rmeasure/tools/` on the chair's record and from the first seat's notes
(`/home/user/r124b/tools`: build124.mjs, boot124.mjs, lib124.jsx, h124.jsx, hq.jsx, h124r.jsx, run124.sh, an-diff.mjs,
an-dist.mjs, an-lighting.mjs, an-titles.mjs, q.sh: a serial queue, one heavy run at a time, each job's own exit code kept).

## 0'. Setup (22:05-22:12)
- `git fetch --unshallow origin` exit 0; `npm ci` exit 0; package.json / package-lock.json identical on every tree.
- THE CHAIR'S RECORD: lane/chair-2026-11-08 at 19de1b8f1 (worktree /home/user/r124b/chair, read-only).
- THE JOIN: lane/stack-124-cure2-2026-11-28 at 1fd9cf0de (/home/user/r124b/join). THE LINE: lane/join-2026-11-14 at 14f4acfd7
  (= a03ba9359 + one docs commit; /home/user/r124b/line). THE BASE: 5ad631588. THE CURE TIP: 864b6e493 (tip2).
- node_modules linked into each worktree; `npx husky` once in each.
- READ WHOLE: the join's source diff against the line (33 files, +347 -109: `git diff 14f4acfd7 1fd9cf0de -- src`).
- COUNTERFACTUAL TREES ON THE JOIN: T0j (`pickKey.js :: pickKeyOf` returns its fallback), T1j (`genesis.js ::
  deriveFoundingTraditions`, `seed = before`: K1b's gate off), m7j (K2-7's mutant), jr / t1jr / t0jr (the join, T1j and T0j
  each carrying THE LINE's nine register files of the news, prose-family, observed-shape-walker and writer-reach family).

## (A) THE JOIN, BY EXECUTION ON 1fd9cf0de
- K2-4: `townRename.js :: renameTownInRecord` copies through `domain/clone.js :: deepClone` (read);
  `npx vitest run tests/lint/deepCloneHotPath.test.js`: 3 passed, exit 0.
- K2-5: `node scripts/check-observed-shape-readers.mjs` on the join: exit 0, "2206 finding(s), exactly matching the frozen
  inventory" (the line: the same line, exit 0); `scripts/.observed-shape-readers-baseline.json` is byte-identical line to join
  (userEdits.js "_userEdits on settlement": 2). K2-3's cases with K2's other files (townRename, townRenameCascade,
  townRenameKeepsEditsAndShields, renameKeepsThePage, viabilityTruePage, ruinFilterRoster.walker): 60 passed in 6 files.
- THE MERGE 9e06e5832 IS A CLEAN AUTO-MERGE, NO HAND EDIT: my own `git merge --no-commit --no-ff 14f4acfd7` on d15169715
  writes the tree 3324125f7ff6, the commit's own tree; four files auto-merged (dossierViewModel.js,
  dossierPhoneFloorAllViews.test.jsx, dailyLife.test.js, viabilityTruePage.test.js), 0 conflicts.
- K2-6 ON FRESH DISTS (`rm -rf dist && npm run build`, then `VERIFY_DIST=1 npx vitest run tests/build`, each tree alone):
  join 609 passed / 13 failed / 6 skipped; line 609 / 13 / 6; base 609 / 13 / 6. THE JOIN's 13 = THE LINE's 13 = THE BASE's 13,
  TITLE FOR TITLE (engineBundleReplay x3, engineServiceCore x1, engineServiceStoreParity x4, generationWorkerLazy's ceiling,
  vendorPdfLazy's engine-size arm and three first-paint budgets). The FIX-B2 absence arm and engineChunkLazy's modulepreload
  arm: GREEN on the join. modulepreloads 7 on all three (index.html).
- THE SIZES, MY OWN FRESH BUILDS (first paint by the repo's own arms, raw / gzip / Brotli; the rest by tools/an-dist.mjs, raw /
  Brotli): first paint join 1,199,052 / 382,496 / 321,232; line 1,196,447 / 381,470 / 320,296; base 1,196,447 / 381,474 /
  320,301: +2,605 / +1,026 / +936 against the line, +2,605 / +1,022 / +931 against the base. By chunk against the line:
  index +2,028 raw, engine-core +345, kernel +232 (the leaf), the other five 0. Generation worker 2,744,088 / 648,617,
  byte-identical on all three (generation.worker-9WZMNtSE.js). Engine chunk 937,182 / 249,477 (-65 / -320 line; -65 / -195
  base). PDF render worker 3,150,676 / 830,082 (+305 / +324 line; +273 / +40 base). Advance worker 3,007,219 / 757,415
  (+148 / +101 line; -47,685 / -10,852 base: the line's own shrink). narrative-mutations is lazy again (1,156 B, not
  preloaded). EVERY SIZE JOIN.md STATES IS REPRODUCED (raw and Brotli exactly; its gzip is the contract's level).
- THE LIGHTING CENSUS's FALL, TRACED BY THE WALKER's OWN CLASSIFIER (a scratch copy of each tree's walker, outside the tree,
  dumping per file its park reasons, live titles and suite titles; tools/an-lighting.mjs): line 3,829 / 509 / 3,320 / 32,170
  / 8,949; cure tip 3,832 / 511 / 3,321 / 32,102 / 8,935; join 3,834 / 511 / 3,323 / 32,123 / 8,942 (the committed register).
  TITLES CREDITED AT THE LINE OR THE CURE TIP AND NOT AT THE JOIN: 77, all the line's: 69 in the two files point 124 PARKS
  (tests/security/traditionDescriptionSharedPage.test.js 61, tests/domain/dossierSearchTraditions.test.js 8: a `for … of`
  over the 0.9.0 and stampless forms registers an `it` in a loop: TEST_UNREGISTERED, SUITE_NOT_STRAIGHT_LINE) and 8
  re-titled one for one in seven files. -47 = -77 + 8 + 22 (the five new files' titles); suite titles -7 = -21 + 14.
  BY EXECUTION (vitest's JSON reporter on the nine files, tools/an-titles.mjs): line 171 of 171 passed, join 175 of 175;
  the two parked files 69 of 69 at the line, 73 of 73 at the join; 67 of the 69 run under the SAME full name and pass; the
  other two ("…not one derived from id"; "…the id-derived set holds but the owner's set does not finds nothing") each run
  under two forms (0.9.0, stampless) beside a 0.10.0 twin; the 8 re-titled run and pass. BY THE DIFF (line to join, both
  files whole): no `expect` changes outside those two cases; the seven re-keyed blocks change their town constants only.
  The two files are byte-identical at the cure tip and the join. THE 77-TITLE TRACE HOLDS: no case dropped, no matcher loosened.
  NOTE: the census now credits NO title of the security file (61 titles, 19 suite titles): the loop parks the whole file.
- THE WIRING CENSUS's +2 (c5bf2d887 says "which two … is not traced"): TRACED. `wiring-census.mjs :: producerCitations` walks
  src/generators and src/domain only: 1,470 files at the line, 1,472 at the join: + src/domain/display/pickKey.js and
  src/domain/townRename.js (src/lib/wholeWord.js is outside the walk).
- WRITER-REACH's RE-TAKE (0b7ddf8c0), leaf by leaf: 156 leaves moved: frozenAtSha, shapesDigest, six closureSizes (+1 / +2),
  seven scanStats (files 1,916 to 1,919; inOp 21 to 24: townRename.js's three `in` tests) and 141 `darkUnregistered[i].rows`
  COUNTS (42 up, 99 down); no identity in or out, no surfaceReach row, no cohort, register or verdict digest moved.
- THE LINE's SOURCE ADDS NO PICK, HASH, SEED OR KEY (grep of `git diff 5ad631588 14f4acfd7 -- src`, 8 files): by reading, no
  site is keyed two ways. By execution: the pages (below).

## 22:30 UTC: MY PERMISSION CHECK REFUSED THE FIRST COMMIT (the notes on lane/reader-124-2026-11-28). Reported to the chair
## by message at once. Nothing tried in its place. The branch stays at e06e626f2.

## (A) cont. (written 22:36 UTC)
- K2-7: on the join the case "the edge: C dp-thorp-13 (nothing laid by alone) still prints MODERATE v1" is green (in the 60/60
  above). ITS MUTANT (m7j: `economyStateProse.js :: SOLVENT_LINES`' DS-ECO-8 MODERATE v1 row widened from ['owes'] to
  ['owes', 'nothingLaidBy']): viabilityTruePage 27 passed / 1 FAILED, the one red that case: expected [false, true,
  ['MODERATE', 1]], received [false, true, ['MODERATE', 4]]. CONFIRMED.
- THE CURE PROBE ON C's 900 BIRTHS, THE JOIN, BY THE STORE's OWN ACTIONS (tools/hq.jsx; a fresh store per act, the saved town
  the active row): born with an id 900 of 900. R (no edit): live record = saved row 900; the two homes still holding the old
  name 0; ANY string leaf of the renamed record still holding it as a whole word: 1 town (dp-village-73 Kallipolis, the
  receipt's evidence, ruled K2-1 (ii)); the rename back byte for byte 900 of 900. A (both homes edited through
  applyUserEditAction, renameSettlement, revertUserEditAction): homes edited 1,800; the DM's words rewritten 0 (live) / 0
  (row); field != ledger value 0; the ledger's original still holding the old name 0; a revert prints the old name 0, the new
  896 (the engine's sentence held the name in 896). B (the AI copy = the whole record + a daily life naming the town and three
  people): list-entry name fields moved 0; a shielding name broken 0; the old name left 0; session != saved 0. The town's
  name inside another stored name 0, equal to one 0. THE SAME COUNTS ON 864b6e493, one for one.
  HASHES, THE JOIN AGAINST 864b6e493 (C): born record 0 differ; R 0; R back 0; B 0; P 0; F 0. (My A hash held the ledger's
  `editedAt`, the clock's: 900 "differ" by the clock alone; the probe is corrected and A re-run: q2-join-C / q2-tip2-C.)
- MY PLANTS (tools/hp.jsx, hp2.jsx; C dp-thorp-0 Linyuan), each on the join and on 864b6e493 with the same result:
  P1 an UNSAVED town renamed by the product's own queueEdit('rename-settlement') + commitPendingEdits, one home edited first:
     applied 1; the edited home kept as typed; the unedited home and the crisis summary under the new name. (An unsaved town
     holds no AI narrative: `aiSlice.js :: requestNarrative` refuses without a save.)
  P3 an edited home renamed, renamed again, renamed back: the ledger's original follows each time; back byte for byte.
  P4 `components/settlements/helpers.js :: renameDetailSettlement`: the detail's two copies alike; the edited home kept, its
     original follows; the input untouched.
  P2 A DIGIT NAME BREAKS THE SHIELD's PLACEHOLDER (`townRename.js :: rewrite` masks a shielding name as U+E000 <index>
     U+E000, and the index is itself a whole word of digits): a town "1" with people "Lot 1" and "Gate 1", renamed to Ford:
     "1 stands where Lot 1 meets Gate 1, and 1 is proud of both." -> "Ford stands where Lot 1 meets Ford, and Ford is
     proud of both." (the second shield, index 1, IS REPLACED BY THE NEW NAME: "Gate 1" is gone); a town "0" with "Fort 0":
     "0 stands by Fort 0." -> "Ford stands by Ford." A rename rewrites a word it must not, but only for a town named by a
     bare number that another stored name holds: a DM-made case, no birth (0 of 1,800 hold a name inside another).
  P6 THE AI NARRATIVE LOSES A RENAME WHEN TWO LAND TOGETHER (`aiSlice.js :: applyCosmeticRename` reads the saved row, THEN
     awaits its imports, then writes what it computed from the row it read; `settlementRenameHelpers.js ::
     renameSettlementImpl` fires it un-awaited). BY THE PRODUCT's OWN COMMIT: a saved town with a narrative, two town renames
     staged (queueEdit('rename-settlement') Quillmarsh, then Harrowmere), commitPendingEdits: applied 2, failed 0; the
     record and the row say Harrowmere; the saved aiData AND the session's copy still say "Linyuan lies quiet; the Elder
     Council keeps Linyuan." / "Linyuan wakes under the Elder Council.", name "Linyuan". P8, by the store's two actions in
     one tick (renameSettlement, then renameFaction): the AI copy takes the power's new name and keeps the OLD town name.
     P5 / P5b, the commit of [town, power] in either order: both land (2 of 2) under node; in a browser the two lazy chunks
     load over the network (PLAUSIBLE that the same loss occurs, NOT executed). The same on 864b6e493. On the line and the
     base the town's rename never reaches the AI copy at all (every case prints "Linyuan"), so the join is nowhere worse.

## 22:31 / 22:33 UTC: THE CHAIR's MESSAGES (read 22:37): the join's branch gains test-only commits (42b662dd2 K1b-5: the security
## file's 0.10.0 twin gains a floor arm; K1b-6 to come); my last word is on the tip after K1b-6; ADDED TO (A): M4 by my own hand
## on both arms, and whether any other veil case of a 0.10.0 town in tests/security survives M4. The refusal stands; my notes
## go to the chair by message (sent 22:40: the census answer, K2-7, the cure probe on C, the plants).

## THE CENSUS AND THE PARKED SECURITY FILE (the chair's question, answered 22:40): a loss of one register's SIGHT, not of running
- ONE case deleted from the security file in a scratch copy of each tree ("every key under the drawn traditions is clear of the
  private-key denylist…"), then `npx vitest run tests/lint/sovereigntyLightingContract.walker.test.js`: LINE: 1 failed / 33
  passed ("THE CENSUS IS AN ASSERTION…: expected 32169 to be 32170"); JOIN: 34 passed. No other register holds its titles:
  the mutation-coverage manifest names the file; the test ratchet's baseline holds a total with a ratio floor.
- AVOIDABLE (a scratch experiment on 42b662dd2, tree cj2): each loop unrolled into two literal `it`s over one helper, the
  expects word for word: the walker's classifier credits both files (security 64 titles / 19 suites; search 10 / 2), parked
  511 -> 509, titles 32,123 -> 32,197, suiteTitles 8,942 -> 8,963; the two files pass 74 of 74.
- C, THE JOIN AGAINST THE LINE (hq.jsx): born records 0 of 900 differ; P 0 and F 0 differ; R, A, B differ 900 (K2 itself; on
  the line the old name stays in 1,730 string leaves and a revert prints it 896 times).

## 22:38 UTC: THE CHAIR RULED MY TWO FINDS (read 22:42). K2-9: the placeholder is cured ON THE JOIN before it lands (one
## SOURCE commit to come, `townRename.js` and its helper, beside the two test-only ones); my last word is on that final tip;
## for the delta I re-run my plants and variants, K2's files, the cure probe's hashes on the 1,800 births, the first paint on a
## fresh dist. K2-10: the two renames committed together are a unit of 124b (measure first); the chair asks whether I agree
## it does not stop the landing. THE RENAME RUN ON V (ren-join-V) IS HELD FOR THE FINAL TIP (the rename's code changes).

## THE PLACEHOLDER, MY VARIANTS, ON 1fd9cf0de BEFORE K2-9 (tools/hp3.jsx, 27 cases; written 22:44 UTC): the baseline for the delta
- FAULTY (12): my two plants; a town named "0", "1", "2", "3", "5", "9", "10", "11", "12" with N+2 shielded names in one
  sentence (the name at index N is replaced by the new town name between two U+E000; the AI copy alike; the rename back is not
  byte for byte); and A TOWN "5" AMONG SEVEN BORN HOUSE NAMES ("Taverns (5-20)", "Bakers (5-15)", "Carpenters (5-15)", "Craft
  guilds (5-15)", "District markets (5-10)", "Dwellings (5-25)", "Major monasteries (5-10)"): "…its District markets (5-10), its
  <U+E000>Ford<U+E000>, its Major monasteries (5-10)…" ("Dwellings (5-25)" gone).
- ALSO: a sentence that already holds U+E000 0 U+E000 has it replaced by the first shielded name ("Ford <U+E000>0<U+E000> lies by
  Ford Abbey." -> "Quillmarsh Ford Abbey lies by Ford Abbey."); a NEW name holding that sequence is rewritten too ("QuFord
  Abbeyill"). A stored name holding one U+E000 is kept right.
- RIGHT (13): letter names ("a", "I", "A", "x", "E000", "U", "e", "E") with 30 shielded names; a new name that is a digit;
  overlapping shields; "Ford" with "Ana Ford" / "Ford Abbey" / "Fordham" / a possessive; "Ögedeidavan".

## THE CURE PROBE ON V AND THE 1,800 (written 22:48 UTC; sent to the chair 22:49)
- V's 900 on the join: born with an id 900; R: live = row 900, any leaf still holding the old name 0, back byte for byte 900;
  A: edited 1,800, rewritten 0 / 0, field != ledger 0, a revert prints the old name 0, the new 892; B: 0 across.
- HASHES (the clock's `editedAt` held out): join against 864b6e493 on V: born record 0, R 0, R-back 0, A 0, B 0, P 0, F 0.
  Join against the line: records 0 of 900 on C and 0 of 900 on V; P 0 and F 0 on both; R / A differ 900 (C) and 893 (V), B 900.
- THE 1,800: the DM's words rewritten 0 of 3,600 edited homes; a revert prints the old name 0, the new 1,788; back byte for
  byte 1,800; a home the cascade misses: C 1 (the receipt's evidence), V 0.
- THE TESTS, LINE AGAINST 8bc227d65, COUNTED (49 changed test files; static): expect( 1,813 -> 1,912; it( / test( 651 -> 682;
  a file where an expect count, a case count or a matcher's count fell: 0; skip / only / todo arrived: 0.
- 22:47: the join's branch is at 8bc227d65 (K1b-5 42b662dd2, K1b-6 8bc227d65: test-only); K2-9 (source) is to come.
  MY MUTANTS: M4 on the line (m4l) and on 8bc227d65 (m4j), M5 (the farmland atom over the full record) on 8bc227d65 (m5j).

## (A) cont. (written 22:52 UTC)
- THE MERGE's TOUCHED TESTS ON THE JOIN 1fd9cf0de (the 55 test files either side or the join changed, one run): 55 files
  passed, 927 tests passed, 0 failed, exit 0.
- THE CHAIR's RECORD AT 1fb72263a (read 22:50): my three messages are filed under docs/chair/2026-11-28/twelfth/received/
  (checked against what I sent: every number the same; the forms differ: in INTERIM-2230 my two paragraphs on the refusal
  are condensed into one; the first and last lines of each message are dropped; one heading reworded). The twelfth chair's
  rulings read whole: K1b-5, K2-8, K5, K6, (10), K1b-6, K2-9, K2-10, K1b-7. THE JOIN's FINAL TIP: after K1b-6, K1b-7 (the
  two looped files unrolled, the census by its door) and K2-9 (the placeholder).
- A VEIL PROBE FOR THE JOIN (tools/hv.jsx, rebuilt from the first seat's q3): the owner's founding set against the set derived
  from the public record under every veil state (nothing hidden; the default veil; all hidden; all shown; each class; each
  address alone), A22 (another seed), AND MY PLANT ON EVERY BIRTH: the town's markets replaced by one hideable catalogue market
  (shown, hidden whole, stamped, served; the control a non-hideable market). Smoke (2 births): the join 0 differ; M4 sees the
  plant on C dp-thorp-0 (hidden, stamped and served each differ). Queued on 60 C + 30 V births: join, line, M4.

## A FIND: A DM-NAMED TOWN's TWO UNKNOWN HOMES, ONE SERVED (written 23:01 UTC; sent to the chair 23:01)
- tools/hc.jsx, plan-custom.json: 12 births with `config.customName` set ("Fordwick" on C's config, "Port Varn" on V's, one a
  size; seeds r124b-custom-<size>-0 / r124b-customv-<size>-0), renamed to Quillmarsh by the store's renameSettlement, re-saved.
  THE JOIN: the saved record still holds the old name in `config.customName` and `_config.customName` 12 of 12 (2 leaves each,
  nothing else); THE SERVED DOCUMENT holds `config.customName` 12 of 12; a rendered surface printing it 0 of 12.
  THE LINE: served 12 of 12 alike; a surface printing the old name 12 of 12; 48 leaves in all.
- The product's own lifecycle rename (`settlementLifecycleFirstClass.js`) writes the new name to `config.customName` and
  `_config` ("regen-surviving"); `assembleSettlement.js` names a town from `effectiveConfig.customName` first (by reading).
- K2-1 (ii) and (iii) are blind to a DM-named town: the printed page is clean, the served JSON is not.

## A MISS OF MINE IN THE SET-UP, FOUND 23:06 AND REPAIRED: the brief's `git fetch origin review-fixes-2026-07-08:review-fixes-2026-07-08`
## (the ledger branch as a LOCAL ref) was not run at 22:06. tests/lint/ledgerCitationIntegrity.test.js needs it ("fatal: Not a
## valid object name refs/heads/review-fixes-2026-07-08": the file collected 0 tests in my j-lint run). The ref is fetched now
## (235efce1a984); that one file is re-run alone on the join (j-ledger); l-lint starts after the repair. No other run so far
## read the ref (tests/build 609 / 13 / 6 on all three trees, as the first seat's base).

## tests/lint WHOLE ON THE JOIN 1fd9cf0de (one run, 22:51-23:09; written 23:13 UTC)
- Test Files 4 failed | 227 passed (231); Tests 4 failed | 3,416 passed (3,420).
- THE FOUR RED TESTS, in three files: siteCoherenceRatchet C1; proseCorpusBytes RAW and GZIP; proseComposed.walker "THE SHIPPED
  CORPUS READING, printed and held SHRINK-ONLY". The fourth failed FILE is ledgerCitationIntegrity.test.js: MY set-up's miss
  (the ledger branch's local ref; 0 tests collected), re-run alone below. Every one of point 124's seven named registers and
  deepCloneHotPath: green. The line's own run for the title-for-title comparison: l-lint (running).

## tests/lint WHOLE, JOIN AGAINST LINE, TITLE FOR TITLE (written 23:27 UTC)
- THE LINE 14f4acfd7 (23:09-23:27, after the ref's repair): Test Files 3 failed | 228 passed (231); Tests 4 failed | 3,426
  passed (3,430): proseComposed.walker "THE SHIPPED CORPUS READING…"; proseCorpusBytes RAW and GZIP; siteCoherenceRatchet C1.
- THE JOIN 1fd9cf0de: the same four tests in the same three files, and ledgerCitationIntegrity.test.js re-run alone with the
  ref present: 10 passed. So the join is 3 failed | 228 passed (231) files; 4 failed | 3,426 passed (3,430) tests: THE LINE's
  FOUR AND NOTHING ELSE, title for title (diff of the two FAIL lists: empty but for my environment's file).

## M4 AND M5 BY MY OWN HAND (written 23:32 UTC; sent to the chair 23:33)
- M4 = `genesis.js :: deriveFoundingTraditions`, `heldBy` over `factsOf(settlement)`; M5 = `genesis.js :: fieldRiteRefused`, the
  farmland atom over the full record. The four files of tests/security that can reach the founding draw
  (traditionDescriptionSharedPage, functionEyeCopy, publicPayloadVeilTotality, traditionsPublicProse.pglite), JSON reporter.
- 8bc227d65 clean 96 of 96 (the security file 64); the line clean 93 of 93.
- M4 on 8bc227d65: 4 red of 96 (the security file 60 green / 4 red): the FLOOR ARM (K1b-5); PLANT 2 at 0.10.0 THE PROPERTY; UNIT
  4b at 0.10.0 THE PROPERTY; RULING 122-T-2 "…one set…" (K1b-6). M5 on 8bc227d65: 1 red (RULING 122-T-5 THE PROPERTY).
- M4 ON THE LINE: 4 red of 93: PLANT 2 at 0.10.0; UNIT 4b at 0.10.0; RULING 122-T-2; AND "TRAD-3 UNIT 4, THE SET (the chair's
  cure B) … > the drawn rows are byte-identical with the house's tags present, hidden by applyVeil, and removed by hand".
- THE FIND: that case is RED under M4 at the line and GREEN under M4 at 8bc227d65 (its block still on trad-plant2-town-latin-0).
  tools/setb.probe.test.js, the case's two expects over trad-plant2-town-latin-0..15: clean 16 of 16 on both trees; under M4 at
  the LINE it breaks on N = 0,1,2,4,5,9,10,12,13,15; under M4 at the TIP on N = 1,3,5,6,7,9,10,13,15 and cannot break on
  N = 0,2,4,8,11,12,14. The block's first case pins the -0 town's motifs under the OLD draw, so only the second case moves.
- The other 29 floor / veil-invariance cases of the security file: the same state under M4 at the tip as at the line.

## K1b AND THE SHARED PAGE ON THE JOIN (tools/hv.jsx; 60 C + 30 V births; written 23:32 UTC)
- THE JOIN 1fd9cf0de: 35,448 addresses, 36,592 veil states (nothing hidden; the default veil; all hidden; all shown; each class;
  each address alone, on the projection and on the record): the set derived from the public record != the owner's set: 0
  (names), 0 (full JSON); the served rows = the stamped rows 90 of 90; the owner's count = the stamped count 90 of 90. A22
  (the same born record under another seed): served document 0 differ, stamp 0, owner's set 0; the served JSON holds the seed 0.
- MY PLANT ON EVERY BIRTH (the markets replaced by ONE hideable catalogue market, "Weekly market", criminal): the derived set
  with every hideable house hidden whole != shown: 0 of 90; the stamped set != : 0; derived from the served document != : 0.
  The CONTROL (a non-hideable market in its place) moves the set in 54 of 90 (C 34, V 20): the plant reaches the draw there.
- M4 (the draw over the full record) on the same births: born towns 0 of the veil states differ (no born town exposes it, as the
  first seat found); MY PLANT: hidden != shown in C 34 of 60, the stamped set != in 35, the served derivation != in 34.
- THE LINE: derived != owner's on 36,592 of 36,592 (the seed-keyed draw; A22 90 / 90 / 90): K1b's change, seen whole.
- M4 on V's 30: MY PLANT: hidden != shown 20, stamped 20, served 20. SO M4 IS SEEN ON 54 OF 90 BIRTHS (C 34, V 20), the same
  54 where the control reaches the draw; the join holds on 90 of 90.
- (my 23:33 message's hour was written before `date -u` was taken: the clock said 23:32. Corrected in the next message.)

## 23:31 UTC: THE CHAIR SENT THE JOIN's FINAL TIP 37cb31dfb (read 23:33): 58f3a1595 K2-9 (the one source change), 3ab1f477c (my
## two fail-closed plants as expects), 55d2f0462 K1b-7 (the loops unrolled), 31c45dbfb (the lighting census by its door),
## 37cb31dfb (JOIN.md). K2-11 (my config.customName find) ruled for 124b. My (A) is on 37cb31dfb. The long page runs are moved
## behind the final tip's batch (batchF), then batchP.

## K-REG-2 (1) BY MY OWN MEASURE (tools/news-measure.mjs, shapes-measure.mjs: the trees' own libraries, one corpus build each; written 23:39 UTC)
- THE LINE: introductions 419, retirements 2, final 417, homes 42; applied|tradition 18; scalarRows 38,197; accumulated 2,627;
  unique 419; headline rows digest bac0f58d; family rows digest 85f41b79, totals 64 / 1,525 / 5,308; writer-reach shapesDigest
  08f7da56 (= its committed baseline).
- THE JOIN (1fd9cf0de's source): 424 / 2 / 422 / 42; applied|tradition 23; 38,587; 2,661; 424; headline 5a1e97cf; family rows
  85f41b79 and totals unchanged; shapesDigest 76c3328f (= the join's committed baseline). EVERY FIGURE OF edc9dae70 AND
  0b7ddf8c0's DIGEST REPRODUCED.
- THE JOIN WITH K1b's GATE OFF (T1j): 419 / 2 / 417 / 42; 38,197; 2,627; 419; headline bac0f58d; scalarMeta equal; introductions
  out 0, in 0 against the line; shapesDigest 08f7da56. THE LINE's CORPUS EXACTLY: K1b IS THE ONLY CAUSE (K1, K2, the merge: none).
- "FIVE INTRODUCTIONS, ALL INTO applied|tradition": TRUE AS COUNTS BY HOME (the one home whose count moves, 18 -> 23; the two
  address rows that differ are applied|tradition headline and summary 18/18 -> 23/23). UNDER THE COUNTS, by the entries'
  own fields: 103 introductions leave and 108 come: applied|tradition 18 out, 23 in (every one re-dealt), and applied|roads
  85 out, 85 in (the road departures re-deal one for one: "Gregor Schäfer departs Hartstadt on the Achilmagnum road" ->
  "Hildegard Walter departs Hartstadt on the Grímvicus road"): the year's travel follows the towns that now hold the rites.

## THE PLACEHOLDER ON THE FINAL TIP 37cb31dfb (K2-9; tools/hp3.jsx, 38 cases = my 27 + 11 more)
- Every fixed expectation met: 34 of 34 (on 1fd9cf0de: 18 of 34). The 11 more: 600 shielded names in one sentence (the index
  past 255, two private-use digits), 300 different shields, the range's edges (a sentence holding U+E0FF is left as it is; one
  holding U+E100 is rewritten), a sentence holding U+E050 with no shield (left), an old name holding U+E0FF and a new name
  holding U+E001 (no home rewritten), regex characters and an astral letter in a shield, "$&" in the new name, a two-word town
  inside a longer stored name, the pressure sentence and the crisis summary with shields. The 4 with no fixed expectation: a
  sentence already holding U+E000 0 U+E000, a stored name holding U+E000, a new name holding it: each left byte for byte (fail
  closed); overlapping shields right. The rename back byte for byte on every case.
- READ: 58f3a1595 whole (`townRename.js`: MASK_RANGE U+E000-U+E0FF; `maskDigits` / `unmaskDigits` base 255 in U+E001-U+E0FF;
  `rewrite` returns a sentence holding the range untouched, before the no-shield path; `townNameRewrite` gives null where the
  old or the new name holds it).

## THE LIGHTING CENSUS ON THE FINAL TIP (my dump of the walker's own classifier)
- files 3,834; parked 509; credited 3,325; titles 32,201; suiteTitles 8,964 = the committed register (31c45dbfb). The security
  file credited 64 titles / 19 suites; the search file 10 / 2; townRename.test.js 12 / 2. Titles credited at the LINE and not
  at the final tip: 8, the eight K1 re-titled; the other 69 of the 77 stand again under the line's own names (K1b-7: the 0.9.0
  case carries the line's title, the stampless case its suffix; the helper's body is the loop's, every expect word for word).

## 23:42 UTC (the chair's hour): K1b-8 RULED on my M4 find: the second case of "TRAD-3 UNIT 4, THE SET" takes its own 0.10.0
## town, test only, on the join: ONE MORE test-only commit on 37cb31dfb; THE LANDING's TIP IS THAT COMMIT. For it I re-run the
## security file whole, M4, M5 and the lighting walker; my batch on 37cb31dfb stands for the source.

## (A) cont. (written 23:43 UTC)
- C's HASHES WITH THE CLOCK HELD OUT (q2): the join 1fd9cf0de against 864b6e493: born record 0, R 0, R-back 0, A 0, B 0, P 0, F 0
  of 900. SO ON THE 1,800 EVERY HASH IS THE SAME: K2-4, K2-5 and K2-6 moved no byte of any rename.
- THE DOORS IN CHECK MODE, join | line: `node scripts/wiring-census.mjs --check` exit 0 | 0 ("verified 861 pools / 3183
  variants / 169 relation rows against 7 stamped files"); `check-writer-reach.mjs` 0 | 0 (both "judged 12726 · LIT 705 ·
  LIT-NAME 10615 · DARK 1406 (reviewable 396) · pending-surface debt: none"); `check-observed-shape-readers.mjs` 0 | 0 (2,206
  findings, the frozen inventory); `generate-dossier-state-prose.mjs --check` 0 on the join (69 state blocks / 3,183 variants);
  `stable-pick-ids-door.mjs` 0 | 0 ("the baseline matches the tree (160 scopes, 819 ids)": K1 moves no stable pick id).
- THE LINE's CURES AGAINST POINT 124's KEYS (the line's nine changed test files, JSON reporter): on the join 189 of 189; on the
  join's tests over point 124's source WITHOUT the line's cures (jt2: `git checkout 864b6e493 -- src`) 173 passed / 16 FAILED,
  the sixteen red-first cases of the line by name: helperCarriesNoDesk x2; dossierPhoneFloorAllViews x2; historyTab x3 (V
  dp-city-21, the slash label, the DM-typed sentence); tailDefeconCatalogueCommodities V dp-hamlet-102; economyStateProseDesk
  x2 (V dp-town-16, V dp-thorp-18); viabilityTruePage x6 (C dp-thorp-42, C dp-thorp-105, the four place-debt towns, dp-thorp-8
  x2, dp-town-48). EVERY CURE's PROOF STILL BITES UNDER THE ID KEY; K2-7's dp-thorp-13 is green on both, as an edge should be.

## THE FINAL TIP 37cb31dfb, batchF (read 23:51 to 23:54 UTC)
- THE JOIN BRANCH FETCHED 23:53 UTC: still at 37cb31dfb (K1b-8's commit not there yet).
- THE 55 TOUCHED TEST FILES on 37cb31dfb (the same list as on 1fd9cf0de): 55 files, 932 of 932 (1fd9cf0de: 927 of 927; +5 =
  the security file 60 -> 64, the rename's own file 11 -> 12). By file: tests/domain/townRename.test.js 12 of 12; the security
  file 64 of 64; dossierSearchTraditions 10 of 10; townRenameCascade 4 of 4; townRenameKeepsEditsAndShields 3 of 3;
  renameKeepsThePage 5 of 5; viabilityTruePage 28 of 28. THE BUILDER's "64 of 64 and 10 of 10" REPRODUCED.
- THE CURE PROBE ON THE 1,800 BIRTHS, the final tip 37cb31dfb against the join 1fd9cf0de (tools/hq.jsx; tools/an-qf.mjs):
  C 900: born record 0, R 0, R-back 0, A 0, B 0, P 0, F 0 differ; V 900: the same seven, 0. NO BORN TOWN's RENAME DIFFERS BY
  ONE BYTE ACROSS K2-9 (and none of K1b-5..7's test commits could). On the final tip, the 1,800: name inside another stored
  name 0; rename back byte for byte 1,800; DM words rewritten 0 of 3,600 edited homes; ledger against field 0; revert prints
  the old name 0, the new 1,788; shields broken 0; old name left in the AI copy 0; AI name follows 1,800; missed home C 1
  (dp-village-73, the receipt evidence, as on the join), V 0.
- THE FINAL TIP's FRESH BUILD (my own `rm -rf dist && npm run build` on 37cb31dfb, exit 0) AND `tests/build` WHOLE UNDER
  VERIFY_DIST=1: 5 files failed | 64 passed; 13 failed | 609 passed | 6 skipped (628): THE BASE's 13, THE LINE's 13 AND THE
  JOIN's 13 TITLE FOR TITLE (the four red lists are one list, sha 3b50030dd9). First paint by the repo's own arms
  (vendorPdfLazy): 1,199,290 raw / 382,633 gzip / 321,364 Brotli; preloads 7: THE BUILDER's FIGURES EXACTLY. Against my join
  build +238 / +137 / +132; against my line build +2,843 / +1,163 / +1,068; against my base build +2,843 / +1,159 / +1,063.
  Of 1,492 built files ONE stem's size differs from the join's build: `assets/index-*.js` (the entry chunk that holds
  townRename.js) 487,202 -> 487,440, +238; every other file the same size (685 names re-hashed by the cascade, sizes equal).
  Generation worker `generation.worker-9WZMNtSE.js` 2,744,088 / 648,617: THE SAME FILE NAME ON BASE, LINE, JOIN AND FINAL TIP
  (byte-identical); engine `engine-4n4YmOlM.js` 937,182 / 249,522; PDF worker `pdfRender.worker-1tRWVDpS.js` 3,150,676 /
  830,082 and advance worker `advanceInterval.worker-C1kC9w-F.js` 3,007,219 / 757,415 (both the join's files, names equal).
  `results/JOIN-sizes-final.json`: every figure and every file name equals my build's.
- THE DELTA 1fd9cf0de..37cb31dfb, commit by commit against its message (git show --stat): 42b662dd2 the security file +37;
  8bc227d65 the security file +12/-1 and K1-REPOINTS.md; 58f3a1595 `src/domain/townRename.js` +19/-2 and its test +59 (THE
  ONE SOURCE FILE OF THE DELTA); 55d2f0462 the two parked test files; 31c45dbfb the lighting register alone; 3ab1f477c the
  rename's test alone; 37cb31dfb JOIN.md and JOIN-sizes-final.json. No commit changes a file its message does not name.
- THE CHAIR's RECORD re-read at 036306a8e (23:57 UTC): K2-11 and K7 for 124b; the final tip taken; K1b-8 ruled (the second
  case alone, its own 0.10.0 town -1; M4 five red); K3-4 withdrawn; K8.
- THE SECURITY FILES ON 37cb31dfb (my four: traditionDescriptionSharedPage, functionEyeCopy, publicPayloadVeilTotality,
  traditionsPublicProse.pglite; JSON reporter): CLEAN 96 of 96 (the security file 64 of 64). UNDER M4 (m4j at 37cb31dfb,
  `genesis.js :: heldBy` over `factsOf(settlement)`): 4 red of 96, all in the security file: "0.10.0 TWIN, THE FLOOR ARM"
  ("every hideable house hidden whole"), "PLANT 2 at 0.10.0 ... THE PROPERTY" (Aquaforum: the owner's set holds 'The Fair of
  the Founding' and one more), "UNIT 4b at 0.10.0 ... THE PROPERTY", "RULING 122-T-2 ... one set" (rows [1, 3, 3] against
  [1, 1, 1]). UNDER M5 (`fieldRiteRefused`'s farmland atom over the full record): 1 red, "RULING 122-T-5 ... THE PROPERTY"
  (3 of 3 towns). THE BUILDER's "4 red and 1 red" REPRODUCED. Of the line's four M4 reds, three are red on the final tip and
  ONE IS STILL GREEN THERE: "TRAD-3 UNIT 4, THE SET ... the drawn rows are byte-identical ..." (K1b-8, its commit to come).
- THE LIGHTING CENSUS's SIGHT ON 37cb31dfb: with ONE case of the security file deleted (cfin: "every key under the drawn
  traditions is clear of the private-key denylist") the walker is RED: "expected 32200 to be 32201" (1 failed | 33 passed);
  clean, walker and deepCloneHotPath 37 of 37. K1b-7 DOES WHAT IT SAYS: a deleted case of the parked file is seen again.
- THE OBSERVED-SHAPE DOOR ON 37cb31dfb: exit 0. THE VEIL PROBE ON 37cb31dfb (tools/hv.jsx, 60 C + 30 V births): 35,448
  addresses, 36,592 veil states: derived founding set against the owner's 0 (names and whole rows); A22 (another seed on the
  same record) served 0, stamp 0, owner's set 0; the seed in the served JSON 0; the hideable-market plant on every birth:
  hidden against shown 0, stamped 0, served 0 of 90; the control reaches the draw on 54. EVERY TOTAL EQUALS THE JOIN's.
- STATIC, the 49 test files changed line..37cb31dfb (5 new): `expect(` 1,813 -> 1,929; no file holds fewer expects or cases.
- (A) SENT 00:05 UTC, in its own message (496 words; scratch copy A-JOIN-READER-124.txt): "READER 124 JOIN: 6 findings; the
  join stands; branch lane/reader-124-2026-11-28 at e06e626f2". Not in it because still running: `tests/lint` whole on
  37cb31dfb; the pages 37cb31dfb against 1fd9cf0de on 120 C births; the renames on V on the final tip.

## TOWARDS (C) AND (D) (written 00:07 UTC on 2026-11-29, by `date -u`)
- K2-9's FAIL-CLOSED LIMIT, MEASURED: (i) no file of the tree outside docs holds a character of U+E000..U+F8FF (grep over src,
  public, tests, scripts, data: 0 files), and no `\uE0xx` escape stands in src outside townRename.js: NO BORN RECORD CAN HOLD
  THE MASKED RANGE; the fail-closed road is reached only by text a DM types or imports (or an AI copy). (ii) On that road (my
  variants on 37cb31dfb): the record's `name` takes the new name and the home that holds the character KEEPS THE OLD NAME
  ("Ford <U+E0FF> lies by Ford Abbey." under name "Quillmarsh"); where the NEW name holds the range ("Qu<U+E001>ill") the name
  is set and NO home is rewritten; nothing tells the DM; the rename back is byte for byte. Right as ruled (refusal over
  cleaning), the limit is: silent.
- THE SERVED DOCUMENT HOLDS THE TOWN's id (90 of 90 on join and final tip) and not the seed (0 of 90). The id is
  `normalizeSettlement.js :: idFromSeed(_seed)` (two FNV-1a 32-bit rounds); that file and the public projection are byte-equal
  on the line and the join: POINT 124 ADDS NOTHING TO WHAT IS SERVED; it keys the draw on a value that already travelled.
- A WIDER MUTANT COMPARISON QUEUED (batchF's tail, xc/x4/x5/x6/x7 on the line and on 37cb31dfb, the 21 test files that read
  the tradition draw; 19 exist on the line): M4, M5, M6 (`traditionDescription.js :: compose`, the rotation never learns a
  printed sentence: TRAD-4 unit 10 off), M7 (`traditionFloor.js :: traditionFloorOf` returns the full record). THE QUESTION:
  is any case red under a mutant on the line and green under it on the final tip (a proof K1 or K1b emptied), beyond K1b-8's?

## THE PAGES, THE FINAL TIP 37cb31dfb AGAINST THE JOIN 1fd9cf0de (tools/h124.jsx on 120 C births; read 00:11 UTC on 2026-11-29)
- 120 births, 7,744 surfaces (owner tabs, the fresh share, the PDF's pages, Foundry's, the table view, session mode, the search
  rows), 602,349 lines: records moved 0, saved 0, stamp 0, served 0; lines gone 0, come 0. K2-9 MOVES NO PAGE OF A BORN TOWN.

## 00:09 UTC on 2026-11-29: THE CHAIR's MESSAGE (queued 23:57 UTC on 2026-11-28) READ: the owner permits the commit my permission
## check refused at 22:30 UTC. ONE more try, in the plain form (the two paths staged by a plain `git add`, a plain `git commit`,
## then `git push`); if my permission check refuses again, THAT STANDS and I keep reporting by message.

## 00:12 UTC on 2026-11-29: THE ONE PLAIN TRY PASSED: `git add` of the two paths, `git commit`: 732c9e077 (JOIN-READER-124.txt = (A)
## as sent; reader-notes.md "THE SECOND SEAT" = these notes to this point). The lane pre-push hook runs three gates (about four
## minutes): the queue is gated (gate1 at the head of batchP; f-lint and the mutant comparison moved behind it) so the push
## runs alone after ren-fin-V. No pull request.

## (C) DRAFT, THE CHAIR's RULINGS AGAINST WHAT I EXECUTED (written 00:16 UTC on 2026-11-29; K1b-8 waits for its commit)
- K2-4 RIGHT: deepCloneHotPath 3 of 3; no rename hash of the 1,800 births moved against 864b6e493.
- K2-5 RIGHT: the observed-shape door exit 0 on line, join and final tip; the frozen inventory byte-identical.
- K2-6 RIGHT: preloads 7; every size reproduced on my builds (first paint, the four workers, the engine).
- K2-7 RIGHT: the mutant reds the re-pointed case (27 passed, 1 failed); dp-thorp-13 is green with and without the line's cures.
- K-REG-2 (1) RIGHT in its acceptance (every figure by its own library; K1b the only cause); its sentence too short: by entry
  103 introductions leave and 108 come (roads 85 for 85). K-REG-2 (2) RIGHT on the cases, BLIND to the census's sight (K1b-7).
- K1b-5 RIGHT: the floor arm is red under M4. K1b-6 TOO NARROW by one case (THE SET's second), as K1b-8 now says.
- K1b-7 RIGHT: one deleted case reds the walker on 37cb31dfb (32200 against 32201); the register equals my dump.
- K2-9 RIGHT: 34 of 34; (b)'s limit is that it is silent (the name changes, a home holding the range keeps the old name) and
  no born record can reach it (0 files of the tree hold the range).
- K2-10 RIGHT that it stops no landing (on the line no rename reaches the AI copy: executed). K2-11 RIGHT (on the line the old
  name is served 12 of 12 AND printed 12 of 12; on the join served 12 of 12, printed 0).

## THE QUEUE FROM 00:13 UTC on 2026-11-29 (how the rest runs; one heavy run at a time)
- batchF ends with ren-fin-V (the renames on 200 V towns, final tip). The push's own gates then run ALONE (the queue holds at
  gate1). After the push: tools/q2.sh on tools/batchQ.jobs (the same serial queue with a priority file, tools/prio.jobs, read
  afresh before every job: the landing's tip jumps the line when its commit comes; tools/land.sh <sha> makes its four trees
  and queues sec, M4, M5, the walker and the deleted case). The order: the pages of 120 C births on the line, T0j (every K1
  and K1b key off) and T1j (K1b off); the wider mutant comparison; `tests/lint` whole on 37cb31dfb; K1b off on the 55 touched
  test files (t1f = 37cb31dfb with the gate off); the five draw walkers with K1b off on the line's registers; the renames on
  V on the LINE (the same harness, for what is new and what is old); then the pages of all 900 C births on the four trees.
- A HARNESS ARTIFACT FOUND IN MY RENAME RUN (not a finding): a person whose name holds an apostrophe ("Caoilfhinn O'Brien")
  shows 4 lines "moved" on Foundry's pages because my put-back wrote the apostrophe raw where Foundry prints `&#39;`. Fixed in
  tools/h124r2.jsx (both sides unescaped, as the first seat did); those towns are re-run with it.

## A QUESTION NO ONE HAS EXECUTED (raised 00:23 UTC on 2026-11-29): A TOWN THAT HAS LIVED
- `build/M3-K2-stored.md` is titled "WHERE A BORN TOWN STORES ITS OWN NAME": K2's homes and its hazards (the name inside
  another stored name: 0 of 1,800) were measured on BORN records, as K2-11's custom name showed for the config. The first
  seat's runs and mine rename born towns too. A town at canon that the world pulse has advanced holds event prose no birth
  holds. tools/adv-measure.mjs (plain node, the tree's own modules): the executed corpus's own producer 2
  (`scripts/lib/observed-shape-corpus.mjs`: its CONFIGS x SEEDS = 16 towns at canon, every simulation flag lit but the epoch,
  `simulateCampaignWorldPulse` one month x 12), then per advanced record: the leaves holding the town's own name, born
  against advanced, by path; after `renameTownInRecord`: the leaves that still hold the old name, any stored name rewritten
  inside a home, the rename back; and the campaign's own stores (wizardNews, worldState, the regional graph, the save's
  campaignState). Queued first after the push, on the final tip and on the line.

## (D) DRAFT: WHAT THE JOIN's COMMITS CHANGE THAT THEIR MESSAGES DO NOT SAY (written 00:28 UTC on 2026-11-29)
- c5bf2d887 (the wiring census): "which two the producer index counts is not traced". TRACED: `producerCitations` walks
  src/generators and src/domain: + `domain/display/pickKey.js` and `domain/townRename.js` (`lib/wholeWord.js` is outside it).
- 06e333035 (the lighting census): names the five new test files for `files` 3,829 -> 3,834 and leaves "the other figures" to
  the diff. They were: parked 509 -> 511 and titles 32,170 -> 32,123: TWO FILES' CASES LEFT THE CENSUS (K1b-7's subject;
  cured at 31c45dbfb: 509 and 32,201).
- 0b7ddf8c0 (writer-reach): says the six surface reaches and the scan stats; of its 156 moved leaves 141 are
  `darkUnregistered[i].rows` COUNTS (42 up, 99 down), not said (no identity in or out; no verdict digest moved).
- edc9dae70 (K-REG-2): "five introductions, all into one standing home": by entry 103 leave, 108 come (roads 85 for 85).
- The delta 1fd9cf0de..37cb31dfb: no commit changes a file its message does not name.

## THE LANDING's TIP IS ON THE JOIN BRANCH: 6c270dcfb (fetched 00:28 UTC on 2026-11-29; committed 00:15; parent 37cb31dfb)
- READ WHOLE: six files: the security test (+20), JOIN.md (+8: my word on the re-record, the roads' 85), K1-REPOINTS.md (+13),
  three results files. `git rev-parse <sha>:src` 7df2a41c40f2 on both, `:scripts` 95fec81255d3 on both: THE SOURCE IS
  37cb31dfb's TO THE BYTE. The test change: THE SET's SECOND case reads trad-plant2-town-latin-1 with the same plant (its
  own `t1`, `stripped1`, `veiled1`, bound to the case's old names inside it), its title unchanged, its three old lines
  (the rows; applyVeil; by hand) word for word; four premise expects added (0.10.0; the full record holds the market; the
  floor does not; a catalogue market in the plant's place draws a rite on the market). The first case untouched.
- MY TREES AT 6c270dcfb: land (clean), l4 (+ M4), l5 (+ M5), lc (the denylist case deleted); their five runs are the first
  priority jobs of the queue (the security files; M4; M5; the lighting walker with deepClone, the search file and the rename's
  file; the walker with one case deleted).
- THE QUEUED COMPARISONS NOW READ THE LANDING's TIP on their final side: the mutant comparison's clean, M4 and M5 runs on
  land / l4 / l5, M6 and M7 on x6f / x7f moved to 6c270dcfb (the one-line patches kept); `tests/lint` whole on land
  (6c270dcfb); K1b off on the 55 touched files on t1f moved to 6c270dcfb.

## THE RENAMES ON V, PARTIAL (179 of 200 towns read at 00:32 UTC on 2026-11-29; final tip; tools/h124r.jsx)
- T: beyond the name 0 on the ASCII-initial towns; the two non-ASCII-initial (dp-town-27 Ögedeiabad, dp-metropolis-1
  Ögedeibash) gain their desk blocks (the older ASCII defect, K5). The old name printing 0; live = row 179; back 179.
- P "moved" on 8 towns: 7 are my put-back's artifact (an apostrophe in the name against Foundry's `&#39;`); the eighth, V
  dp-city-21 Yurtkul, is a born person NAMED "Senggum Chagatai (the senior guild master)": Foundry escapes the brackets (my
  artifact again), AND on the owner's Institutions and Power tabs, the shared Institutions tab and the PDF the renamed person
  gains ", the senior guild master" ("Head · <name>, the senior guild master"): the view leaves the role out while the name
  itself holds it. A view's rule on the name's own words, not a pick. To be read on the line too (ren-line-V).
- NOSEED 0 of 179. TBEFORE: the old name on the stale stamp 179 of 179; beyond the name 176 (the share lane's (10)).
