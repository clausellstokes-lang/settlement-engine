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
