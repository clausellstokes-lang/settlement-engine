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
