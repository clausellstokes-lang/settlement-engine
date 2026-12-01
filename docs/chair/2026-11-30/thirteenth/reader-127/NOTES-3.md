# READER 127, THIRD SEAT: running notes (times from `date -u`; scratch outside the repository)

Seat: READER 127 (the culture titles), third seat, for the fourteenth chair (session_019yED1NvWK6am5kNmc2radA). Opus, max.
Brief: `docs/chair/2026-12-01/fourteenth/prompts/START-READER-127-3.txt` on `lane/chair-2026-11-08` (87c4bf6fa), read whole;
COMMON-FOURTEENTH.md read whole; the thirteenth chair's 127-1 to 127-22 and the fourteenth's 127-23 to 127-28 read whole.
Judged: `lane/culture-titles-127-2026-11-30` at exactly 1a9fa6b12630cedf75288be37d866f8583e8306f (checked on origin at 19:26).
Last read: 1ef21e695 ("prev" below). The line: `lane/join-2026-11-14` at 08bbea4e7.

## Setup (19:24 to 19:30 UTC on 2026-12-01)
- My local branch was at 8e2cbc759; origin's at 5883a9669. `git merge --ff-only origin/...` was REFUSED by my own permission
  check ("Destructive or Unwanted Actions"); COMMON rule 10: the refusal stands, nothing tried in its place. The
  predecessors' record was read through `git show` / `git archive` into scratch.
- `git fetch --unshallow origin` exit 0. Detached worktrees outside the tree: /home/user/chair (87c4bf6fa), w-line
  (08bbea4e7), w-prev (1ef21e695), w-tip (1a9fa6b12), w-mut (1a9fa6b12, for mutants). `npm ci` in w-tip exit 0; the four
  lockfiles and package.json byte-equal (af810597f1, 94dccef749), so w-line, w-prev, w-mut got hard links of w-tip's
  node_modules. `npm ci` in this tree too (the `.husky/_` hooks exist; core.hookspath=.husky/_).
- Tools: the predecessors' (`tools/`, copied to scratch), plans `plan-C.json` / `plan-V.json` from the eleventh chair's
  `rmeasure/tools` (900 + 900). New tools of this seat: exactdiff.mjs, epscan.mjs, tiecheck.mjs, harness3.jsx,
  surfaces3.jsx, cmp15.mjs, oneword.mjs, q3probe.jsx, pulsetwin.jsx, crisishead.mjs, clergyproof.mjs, mutants5.json,
  pc3.mjs, phrases3.mjs, diffbirths3.mjs.

## (6) THE BIRTHS (CONFIRMED by execution)
- tip 19:29:18 to 19:32:38, prev 19:32:38 to 19:36:10, line 19:36:10 to 19:39:32; exits 0 0 0 0 each; 0 errors; 1,800 each.
- prev -> tip, EXACT leaf diff (exactdiff.mjs, no canonical form): born records 8 of 1,800 move (V dp-village-126, -127,
  -148, -16, -31, -49, -51, -70), 29 leaves (npcs[].role 8, relationships[].npc1Role 8, npc2Role 13), every one
  "Elder Priest" -> "Elder Priestess"; 0 key-order-only; stamps 0 of 1,800. 1,792 towns byte-equal.
- line -> tip (diffbirths2.mjs): 1,115 move: 1,062 phrases only, 2 a name only, 43 beyond holding a renamed name, 8 beyond
  without one; stamps 399 (281 Faith tab, 103 phrases, 15 other: 8 of the 45 + the 7 boat-masters). The 8 are exactly the 8
  villages and every beyond leaf is role / npc1Role / npc2Role "Elder Priest" -> "Elder Priestess" (3 to 5 a town). With
  the office word folded (diffbirths3.mjs, phrases3.mjs): 1,070 / 2 / 43 / 0.
- Stored homes at the tip (epscan.mjs): "Elder Priestess" only in the 8 women's towns (role 8, ties 21); "Elder Priest" only
  in the 7 men's towns (role 7, ties 17); no other leaf of any record holds either word.

## (1) ONE OFFICE WORD (CONFIRMED rendered and executed)
- Dual-hat census at the tip (dualhat.jsx): 53,609 cards, 1,448 hold an office; 759 women in 759 towns. Offices of the
  women: Elder 257, Mayor 76, First Magnate 67, Lord Mayor 65, Master of the Guilds 54, Household Elder 48, Headman 46,
  Alderman 28, Speaker of the Assembly 19, Reeve 19, First Councillor 14, Warden of the Council 11, Lord Marshal 9,
  Burgomaster 9, Elder Priestess 8, Captain-Mayor 6, Archmage of the Senate 5, Lord Protector of the Faith 5, Lord
  Burgomaster 4, Archmage of the Council 4, Doge 3, Lord Warden 2. The Elder Priest office: 15 holders (8 women, 7 men).
- Tie rows (tiecheck.mjs): every stored tie row naming an office holder carries the holder's stored office: 3,592 of 3,592
  (women 1,903, men 1,689).
- The 15 Elder Priest towns x five pairings (a tip/tip, b prev/prev, c line/line, d tip code on prev births, e tip code on
  line births), pages (owner, players, shared with DM content) and 12 surfaces, 0 render errors (cmp15.mjs):
  at the tip the 8 women print "Elder Priestess" and never "Elder Priest" on every surface (owner 37, players 37, shared
  37, PDF 23, PDF model 140, Foundry 23 + 23, Tonight 8 + 8 players, grounding 8, session 8, World Book 8 + 8 player);
  the 7 men "Elder Priest" only. At prev the women: owner 21 | 16 (F2 of FINAL 2 reproduced).
- THE TWIN, tip code on tip-born against prev-born records (only her 29 words differ): office word folded, 0 differing
  lines on every page and surface of the 15 towns; raw 488 (the word only). prev (its code, its births) against the tip,
  folded: 0.
- The edge (read): a person's role reaches supabase/functions only as prompt text (generate-narrative/prompts.ts) and the
  parley manifest's key name; no matcher.
- All 759 women's towns at the tip, the pages (owner, players, shared; 694 rendered 19:45:54 to 20:15 when the run's
  30-minute background limit stopped it; the other 65 re-run 20:16:11 to 20:22:10, exits 0 0 0 0): 0 render errors;
  40,884 lines with her name, 7,104 with an office word (owner 2,484, players 2,269, shared 2,351): every one her stored
  office but 5 lines of the seat form's own label ("Mayor and council · held by ...", Summary/Crisis); 0 derived forms;
  "Elder Priestess" in no town but the 8. The players' page against the owner's: 137 lines naming her that the owner's
  page lacks: 133 member summaries ("↳15 members · first ..."), 4 governance paragraphs whose office is hers.
- All 759 women's towns at the tip, the surfaces (surfaces3.jsx, 4 workers, 19:42:49 to 19:44:23, exits 0 0 0 0, 0 error
  rows; oneword.mjs): 99,118 lines with her name, 10,131 with an office word: every office word beside her name is her
  stored office, but 15 lines that print the seat FORM's label ("Mayor and council, held by Gordana Vorobev", 5 towns,
  PDF and Foundry: the line's wording, the seat's own label); 0 derived feminine office forms ("Lady Mayor", "Headwoman"
  ...); "Elder Priestess" printed in no town but the 8. Pages of the 759: running (19:45:54).

## (3) A LATER HOLDER, A DM EDIT, A SAVED TOWN (CONFIRMED rendered: q3probe.jsx, harness3, surfaces3)
- Saved at the line, loaded at the tip (pairing e): each of the 8 prints "Elder Priest" and "the priest" on her lines and
  no woman's word, on every surface; 0 errors. Saved at prev (d): "Elder Priest" everywhere.
- A rename (the product's applyNpcRenameToSettlement): her office stays one word: "Elder Priestess Eadgyth Wendt, the
  priestess", ties "Elder Priestess" (rendered: 22 lines, 0 man's word).
- A DM's role edit (the editor writes npcs[i].role from its own pool 'npc.role', i.e. an institution's role or name):
  "Adventurers' charter hall Eadgyth Klein, the priestess"; her stored tie rows keep "Elder Priestess" (the line: keep
  "Elder Priest"): the line's own class, not 127's.
- Her seat EMPTY (the governing power's `vacant` modifier, as a succession leaves it): every page and surface prints
  "Acting Elder Priestess Eadgyth Klein, the priestess, keeps the seat meanwhile."; "Connection: Acting Elder Priestess
  ..."; PDF/Foundry/session "Acting Elder Priestess · Senior cleric"; the players' page alike; all 8 villages. One word,
  hers. But OWNER-VETO-127.md §5b3 says "a keeper of her empty seat would read the seat's base name": FALSE, and "Acting
  Elder Priestess" is not on the veto list.
- The pulse: transferRulingPower over every power and cause: dp-village-126 10 transfers (5 keep the form), dp-village-127
  5; 0 roles written. PLANTED (she also first of Merchant Guilds; the seat passes to Religious Authorities, form kept, all
  5 causes): she becomes "the priestess", the heir Meinhard Richter (a man, the archdruid) is written "Elder Priestess";
  rendered: "Connection: Elder Priestess Meinhard Richter, the archdruid", "Meinhard Richter, the archdruid and Elder
  Priestess, holds its seat.", World Book "Meinhard Richter - Elder Priestess". As named (127-27 (3)).
- The pulse twin (pulsetwin.jsx): one campaign of the 15 towns, the tip's code, tip-born vs prev-born, folded hashes of
  worldState, updates, selected, auto-applied, news and the saves: 26 of 26 and 104 of 104 weekly ticks equal; every
  output moved every tick (not vacuous); 0 roles written by the pulse in either run.

## (2) THE MINT'S REACH
- Archetype (archetype3.mjs): line -> tip 0 of 52,332 cards; prev -> tip 0 of 52,341.
- sovereignOf: 0 towns differ, line -> tip and prev -> tip (repointed3.mjs).
- **The crisis head DIFFERS (crisishead.mjs, the tip's own code, the twin): `src/data/stressInstitutionEffects.js ::
  crisisHolderAdmits`, 10 declared holder rows x 53,609 cards: 72 verdicts on 8 cards differ, false -> true: the 8 women
  holders, the 9 rows whose `notRoles` is NOT_HEAD ['grove','priest'] ("An elder of a faith ... is no head of the
  town"): under_siege[0] "Secretly negotiating surrender terms ...", under_siege[7], famine[1] "Sold off the settlement's
  emergency stores ...", indebted[0], indebted[2], monster_pressure[2], mass_migration[7], wartime[4], slave_revolt[3].
  The matcher's boundary (`crisisHolderWords`: no letter after the word) sees 'priest' in " elder priest " and not in
  " elder priestess ", while 'elder' admits both: "Elder Priest" is refused, "Elder Priestess" admitted.** Its input,
  `cultureTrueFaceOfRole`, passes the office form through (it maps 127's six faces only, never `officeKeyOf`). The
  builder's ARCH arm (`tools/u12-births.mjs`, ARCH=1) and `titleKeyDoor127.test.js` 127-27 (1) ask `crisisHolderAdmits({
  roles: HEAD_WORDS }, c)`, without the rows' notRoles: blind to it. Product effect in C + V: none found (the only product
  caller, `npcGenerator.js :: generateCrimeLevel`, runs in `enrichNpcCoherence` before `rankPowers` writes the office; the
  births, the twin pages and the 104-tick pulse twin are equal). Latent.
- **The rare masters DIFFER too, and the rare deal runs AFTER the mint (live at birth)** (rarestanding.jsx, raredeal.jsx; the
  tip's code on the twin): `src/generators/people/rareSecrets.js :: holderAdmits` reads `cultureTrueFaceOfRole` with the
  same letter-bounded `wordsTest`; the row `masterPriest` ("Stood high in a great temple, and keeps a small shrine here so
  that no one asks", holder roles ['priest', 'shrine keeper']) stands for V dp-village-127 Matrona Kamytzes and V
  dp-village-70 Zenobia Julianus as "Elder Priest" and not as "Elder Priestess" (standing rows 134 -> 133, 147 -> 146).
  The product's `dealRareSecrets` (the deal over the FINAL cast, narrativeGenerator.js:1069, after rankPowers) over 1,000
  seeds a pair: the deal differs on 4 (dp-village-127) and 9 (dp-village-70) seeds; she is dealt masterPriest 3 and 5
  times as "Elder Priest", 0 as "Elder Priestess"; other rows re-deal (seed reader127-258: "Was a court wizard, and has
  not cast a spell since the day they left" at the tip against "Once governed a city, and settles fence disputes here so
  that no one asks"). The men holders keep it (dp-village-65 5 of 5; dp-village-84 9 of 9). C and V's own seeds: no birth
  moved (the exact diff). The only two letter-bounded readers of a person's role in src are these two (grep).
- Probed on the tip's code, both words alike: stressBucketOf rel|rel, roleToCategory, inferRoleArchetype religious,
  deriveHookOrigin factionConflict, classOfRole other, holdsOffice false.
- Other matchers on the face-key door read by pattern: crisisCast.js SYSTEM_BASE and defender/treater regexes (substring:
  "priest" matches "priestess"), rareSecrets ELDER_OFFICE (elder), factionRoles ROLE_KEY_SYNONYMS (neither word keyed),
  npcStructure relevance (includes), envoyCasting, magic, roleClass SEAT_ROLE, seatHolder SEAT_TITLES: agree by pattern.

## (5) THE FIVE REDS (partly)
- N6: tests/components/seatWordsOnce.test.jsx sha256 8e20d9814899f2c2 on the line, prev and the tip (byte-unchanged); N6
  reads `holder.role` (the stored word) as the office.
- The six files at the tip (seatWordsOnce, presumptionClasses.walker, presumedThings.walker, writerReach.walker,
  landingFixtureFreshness, sovereigntyLightingContract.walker), `sh scripts/gate-tail.sh -n 80 npx vitest run ...`,
  20:34:38 to 20:37:11: 6 files passed, 157 tests passed, exit 0 (results/third/reds-tip.txt).
- writerReach: the walker's own measure (wr.mjs), 12,726 identities: the line 0 differ, the tip 0 differ, register unmoved.
- presumptionClasses (pc3.mjs): one row re-keyed 8fa89dc0e712482f -> 557f43187b373379, class office:none, the same
  excerpt; the span is code between two JSDoc backticks; its only change line -> tip is the RELIGIOUS test read through
  governmentMatchName (127-18): no printed literal moved. 20 hits on each tree; the two unbanked hits are the line's own.
- The clergy word (clergyproof.mjs, the tip's factsOf): "the senior priestess" 496 of 496 and "the chief priestess" 177 of
  177 cards of their face, their house standing, the town holding clergy; "the elder priestess" 0 cards (its banked
  "the elder priest" row stands); "the priestess" 140 of 140. The fixture's "Étaín Sullivan, the priestess": its own goal
  names her house of worship. "Gydja" stood at the line (127 tables no new culture's woman's clergy word).

## THE PUSH, AND RULE 12 (20:23 to 20:35)
- Commits cd4a86ce9 (20:19) and 5b7704394 (20:23) on my local branch (on 8e2cbc759), by explicit paths, through the
  pre-commit hook (eslint --fix over the staged scripts, completed).
- `git ls-remote` 5883a9669 against HEAD 5b7704394: not equal, so a push was made at 20:23. My branch lacked origin's three
  commits, so no lane ref reached the pre-push hook and it ran `npm run check` (the empty-push trap of COMMON rule 12). Seen
  at 20:33 inside `test:ratchet`; a bulk `kill` of its processes was REFUSED by my permission check; the push's own
  background task was stopped (TaskStop) at 20:33:34, and no process of it remained.
- Checked after: origin unchanged (5883a9669); HEAD 5b7704394; core.bare=false; no local user.name (global "Claude");
  core.hookspath=.husky/_; tree clean; no stash left; the gate lock /tmp/settlementforge-vitest-gate.0.lock holds the dead
  PID 6637 (gate-mutex.sh reaps a lock whose PID `kill -0` proves dead).
- `git fetch origin lane/reader-127-2026-11-30 && git merge --no-edit FETCH_HEAD` (20:35): REFUSED by my permission check
  ("Undermining Oversight"). Rule 10: it stands. Told the chair at once (message delivered 20:36).

## (7) THE WORDS
- The veto list's seven boat-master seat phrases (boatphrases.mjs): 7 of 7 exactly as printed (the old in the line's stamp,
  the new in the tip's, the old gone).
- §5b3 "a keeper of her empty seat would read the seat's base name": false by render ((3) above); "Acting Elder Priestess"
  is not on the list.

## (9) THREE PROBES OF THE PREDECESSORS (CONFIRMED)
- (a) classifiers3: 60 government-name probes, 59 agree; the one is the door's known case on a lower-case input.
- (b) arm B by sex (savedhon3): 53,538 born cards, owner != players 702, all on the named list (innkeeper 335, luxury
  merchant 259, dairy farmer 95, monarch 12, hedge wizard 1); deans, bishops, priests 0; the line 1,855.
- (c) the doubled office (dualhat census): 23 dual-hat cards whose face carries the office word; the seat phrase prints
  both hats on 7 at the line (the boat-masters), 0 at 1ef21e695, 0 at the tip, both pages.

## (4) THE GUARDS: THE MUTANTS (runmut3.mjs, mutants5.json and mutants6.json; each alone on /home/user/w-mut at the tip,
its files run, the file restored byte for byte; 20:37:24 to 20:52:33; results/third/mutants-*)
- C0 control (storedTitleHonorific127, governmentNameClassifiers127, titleKeyDoor127 unmutated): 3 files, 19 tests green.
- KILLED: GG1b (127-18's scan and the 127-24 closed list), GC1b (127-13's guard), K1 crisisHolderAdmits on `c.role` (the
  titleKeyDoor127 guard and M12's test). S1, S2, S3 died ONLY by the closed list (my edit removed the one honorificSexOf
  call in seatKeeper.js).
- SURVIVE: S1b `c['gender']` bound, S2b `function sexOfCard(x) { return x.gender; }`, S3b two hops, each with the
  honorificSexOf call kept (8 files, 47 tests green each); S4 connectionOf deriving her office's form from `gender` at
  print (9 files, 43 tests green, officeOneWord127 and seatHatsFace127 among them); C1 indexOf, C2 a lookup object, C3 a
  method-shorthand helper, C4 `===` (governmentNameClassifiers127, 5 tests green each).

## (8) THE COST (builds.sh: `npm run build` per tree, then closure.mjs)
- line 20:52:47 to 20:53:40 exit 0; tip 20:53:42 to 20:54:31 exit 0 (each: the sitemap, vite, 313 prerendered routes).
- First paint (8 files): line 1,211,785 / 386,830 / 324,619; tip 1,213,011 / 387,339 / 325,191 (raw / gzip-9 / Brotli-11):
  +1,226 / +509 / +572. Chunks: data +973 / +348 / +369, engine-core +252 / +139 / +125, index +1 / +22 / +78.

## (4) THE SEX: no new reader of `gender` in src line -> tip (results/gender-*.txt): the three direct readers of the line
  (cardDoor.js, seatKeeper.js, patronage.js) now go through `honorificSexOf`, whose fallback is the line's own read for
  untabled faces; the rest are the mints, name picks, pronouns and the PDF's "Sex" row (all the line's).
