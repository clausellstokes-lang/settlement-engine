# READER 127, SECOND SEAT: running notes (times from `date -u`; scratch outside the repository)

Seat: READER 127 (the culture titles), second seat, for the fourteenth chair (session_019yED1NvWK6am5kNmc2radA).
Brief: `docs/chair/2026-12-01/fourteenth/prompts/START-READER-127-DELTA.txt` on `lane/chair-2026-11-08` (read whole);
COMMON-FOURTEENTH.md read whole; the thirteenth chair's rulings 127-1 to 127-22 read with the entries around them.
Judged: `lane/culture-titles-127-2026-11-30` at exactly 1ef21e695001c610716652bc1a17a0803b88fa6f (checked on origin).
Predecessor's last read: e0b8bb8fa7ea21a8936c2e8d44a549ff5334a067. The line: `lane/join-2026-11-14` at 08bbea4e7.

## Setup (16:21 to 16:33 UTC on 2026-12-01)
- `git fetch --unshallow origin` exit 0; review-fixes-2026-07-08 fetched; the chair's record a detached worktree outside the tree.
- Worktrees outside the tree: w-line (08bbea4e7), w-e0b8 (e0b8bb8fa), w-tip (1ef21e695). `npm ci` in w-tip (exit 0); the
  three lockfiles and package.json are byte-equal (db637c28d…, 79f703a4…), so w-line and w-e0b8 got a copy of w-tip's
  node_modules. `npm ci` in this tree too (so the configured `.husky/_` hooks exist before any commit: no hook bypassed).
- Tools: the predecessor's (`tools/`) copied to scratch; births by `tools/births.jsx` bundled per tree
  (`tools/bundle.mjs`), plans `plan-C.json` / `plan-V.json` from the eleventh chair's `rmeasure/tools` (900 + 900).
- Births: tip 16:24:56 to 16:28:19, exits 0 0 0 0; e0b8 16:28:25 to 16:31:59, exits 0 0 0 0; line started 16:32.
- Births: line 16:32:03 to 16:35:25, exits 0 0 0 0. 1,800 per tree, 0 errors.

## (3) THE BIRTHS (CONFIRMED by execution, 16:36 UTC; `tools/diffbirths2.mjs`, `tools/stampdiff.mjs`)
- e0b8bb8fa -> tip: born records (publicProse dropped) 0 of 1,800 move. Stamps: 15 move, each in ONE leaf,
  `blocks.power:governance.text`, the seat phrase alone: the 8 women priests ("…, the priestess and Elder Priest, holds its
  seat." -> "…, the priestess, holds its seat."; V dp-village-126, -127, -148, -16, -31, -49, -51, -70) and the 7 women
  boat-headmen ("the boat-master and Headman" -> "the boat-master"; V dp-hamlet-3, -27, -41, -80, -148, dp-village-33, -141).
- line -> tip: born 1,115 move: 1,070 phrases only, 2 a name only, 43 beyond the phrases (all 43 hold a renamed name),
  0 beyond without one. Stamps 399: 281 the Faith tab's words, 103 phrases, 15 other (8 of the 45 + the 7 boat-master towns).

## (1) THE DOUBLED OFFICE (CONFIRMED rendered, 16:42 to 16:50 UTC)
- Dual-hat census (`tools/dualhat.jsx`, each tree's own code on its own births): 1,448 cards on every tree. e0b8 -> tip:
  exactly 15 cards in 15 towns move (the 8 + 7 above), on both pages, in the seat row, the governance sentence and (the 8
  priests only) the Connection row. Women holders of a 127 form holding an office: the 8 priests (Elder Priest) and 18
  deans (Warden of the Council 11, Lord Protector of the Faith 5, Lord Warden 2: no shared word, unmoved). No dean, bishop
  or elder priestess holds Elder Priest in C or V.
- Pages: every town holding a dual-hat card whose title is a holder's form (138 towns), owner + players, rendered on the
  line, e0b8 and the tip (`tools/harness127.jsx`), 0 errors. Doubled-office lines: line 14 | 14 (the boat-masters, the
  line's own), e0b8 30 | 30, tip 0 | 0. e0b8 -> tip the pages move in exactly the 15 towns, and only in: the Power seat
  row, the governance sentence, the Institutions Connection row ("Elder Priest X, the priestess" -> "Elder Priestess X,
  the priestess") and the NPC card's power line ("Elder Priest, first of Priestly Guidance" -> "Elder Priestess, …");
  the other 123 towns' pages are identical on both pages.
- In the 8 villages, "Elder Priest" (the man's form) per page: line 37, e0b8 53, tip 21; "Elder Priestess": tip 16.
  The 21 left at the tip are ALL Relationships tie rows ("Elder Priest · lifelong · the quarry master", V dp-village-126),
  on both pages: stored at birth (`generateSettlementPipeline.js:260/262`, `people/ties.js:208-209`, `styledTitleOf(role,
  gender)`, which holds no form for an office). Other surfaces (`tools/surfaces.jsx`, 15 towns): Tonight / People to voice
  ("Elder Priest · Holds the seat": session screen, PDF, Foundry, 8 each) and the AI grounding's role (8) print the man's
  form; the PDF and Foundry also print "Elder Priestess" (15 each). FINDING: her office prints two ways on one page.

## (2) 127-22 AT THE TIP (CONFIRMED by running the four files, 16:51:28 to 16:53:11 UTC: 2 files fail, 3 of 106 tests)
- landingFixtureFreshness 3 of 3 GREEN; the lighting census (sovereigntyLightingContract.walker) 34 of 34 GREEN.
- presumptionClasses.walker: BOTH arms STILL RED, unanswered: the stale row `governanceNarrative.js office
  8fa89dc0e712482f` and the undeclared hit `office 557f43187b373379`: one span the walker's scanner reads as a literal,
  from a backtick in buildGovernanceLabels' JSDoc (line 663) into the code below; 127-18's edit there (13a2e58f4, the
  RELIGIOUS test through governmentMatchName) moved its hash. The register was never moved by 127.
- writerReach.walker: STILL RED; at the tip the first mismatch is `gender on npcs` (frozen R on all six surfaces; live
  campaign-pdf=N, web-transitive=N, world-book=N). Every mismatch on the three trees: measuring.
- writerReach, every mismatch (`tools/wr.mjs`, the walker's own `measure` on each tree, 16:54 to 16:57 UTC; 12,726
  identities each): the line 0; e0b8 1 (`input on supplyShipments`, LIT-NAME: frozen "dossier-pdf=N foundry=N
  web-transitive=N", live adds "campaign-pdf=N" and "world-book=N"); the tip 2 (that one, and `gender on npcs`, LIT:
  frozen "campaign-pdf=N dossier-pdf=R foundry=R web-display=R web-transitive=N world-book=N", live R on all six).
  (Vitest prints "expected <frozen> to be <live>".) The register was never moved by 127, so no register moved before a cause.
- The causes, both 127's (`tools/wr2.mjs`: the identities' reader lists per tree): (a) `src/domain/facts/sovereign.js`
  joins the readers of `input` at e0b8: cc71a3d83 (127's first-paint fix) reads `CULTURE_TRUE_127_SOVEREIGN_FACE.exec(
  text(n?.institution?.title))?.input`; the scanner takes a RegExp match's `.input` for the key `input`, and sovereign.js
  sits in the campaign-pdf and world-book closures. A false read, written by 127. (b) at the tip `holderTitleForms.js`
  becomes a PRINTED (R) reader of `gender on npcs`: 127-21's `officeFormOf` (f7e06ce61), now called by viewModel.js,
  npcComponents.jsx and seatKeeperDisplay.js, calls `honorificSexOf`, whose fallback reads `c?.gender` (never reached for
  127's faces, which officeFormOf checks first; a static scan cannot see that). The closures did not change e0b8 -> tip;
  line -> e0b8 they gained only governmentNameAliases.js and incomeDisplayName.js.
- The builder's TIP-127.md (127-16 row) says writerReach is "green at the tip": false at e0b8bb8fa and at 1ef21e695.
- 127-22 NOT finished: the landing fixture and the census done; presumptionClasses and writerReach not touched after
  e0b8bb8fa (no commit names them); their causes are not in the builder's record.

## The rest (17:05 to 17:30 UTC)
- 17:05 pushed c5d409ca3 (the lane hook's three gates, exit 0; remote = HEAD after). 17:06 STOPPER sent (127-22 unfinished).
- Mutants at the tip (`tools/runmut3.mjs`, `mutants3.json`, `mutants4.json`; each alone on /home/user/w-mut, restored byte
  for byte): control C0 13 files / 64 tests green; GC1 killed (classifier guard), GC2 killed (governmentRenameStores127's
  127-19/127-21 (2) test), GG1 killed (the sex guard); siblings GC1b (a helper given `governing`) and GG1b (`const {
  gender: holderSex } = c`) SURVIVE (5 and 42 tests green).
- Recount (`tools/recount.mjs`): 140 saved women priests; 69 Vicar -> Priest (both pages), 8 Gydja -> Godi (owner's page;
  the players' page printed Godi at the line), 63 keep their culture's word. Boat-master 73 in 73 V towns; woman headman 7.
  C dp-town-14 Floria Strabo, title edited: line "Dean", tip "Senior Priest" both pages.
- The DM's card editor declares no title field on any card (`tools/dmfields.mjs`): the stated way out is not a DM's path.
- 127-20's edge (`tools/dmedit.mjs`): a title changed to "the lamp-warden" keeps "and Elder Priest"/"and Headman" at the
  line, drops it at the tip; 23 born cards of that kind (priest + Elder Priest 15, boat-headman + Headman 8).
- Probes: (a) classifiers 54 of 54 agree; the door's case differs on a lower-case input at e0b8 and the tip alike; (b) born
  owner != players 702, all on the named list, the line 1,855; saved owner moves 1,201; (c) factLayers.walker 15 of 15.
- Builds (vite only, the sitemap and prerender hooks skipped; exits 0): first paint line 1,211,785 / 386,830 / 324,619;
  e0b8 1,212,777 / 387,212 / 325,058; tip 1,212,760 / 387,238 / 325,034 (raw / gzip-9 / Brotli-11).
- FINAL-2-READER-127.md written: DOES NOT STAND on 1ef21e695.
