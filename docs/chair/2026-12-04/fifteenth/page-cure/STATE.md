# PAGE-CURE — STATE (builder seat of the fifteenth chair; branch `lane/page-cure-2026-12-04`)

Base: `lane/close-2026-12-02` at 9ef2cdc3a6aed8da40f7a829ccfc0c6bb493cd8b (checked 17:53 UTC 2026-12-04).
Order (the chair's messages of 18:07 and 18:10 UTC): AR-1, AR-4, AR-11, AR-12, AR-3's proposal. AR-2, AR-5 and AR-6 are
withdrawn to CLOSE 2 (none was started here).

## AR-1 (the chair's ruling on ACCEPT READ A's first stop)
WHAT MUST HOLD: on the players' page, every sentence that names who holds a seat, an office or a membership agrees
with the seat row and the people list of that same page; the owner's page is unmoved.

THE CURE (the chair's word of 18:07 UTC: `publicVeiledRecordOf`, that one function only):
- `src/domain/display/publicSafe.js :: publicVeiledRecordOf` — a card's `memberships` as the projection's card rule
  publishes them (the key only where the card's house is public, then only the entries the veil bit lets out:
  `isNpcKeyPublic` + `cardPowers.js :: publicMembershipsOf`). `toPublicSafe` untouched; no served twin (no SQL reads it).
- THE SWEEP'S SIBLING (same class: a players' sentence read off memberships the page does not show), found by the
  existing invariance pin: the organized-ring note. `publicProseCompose.js` reads it off the stripped record;
  `defenseDeskRead.js :: criminalRingNoteRead` does the same in the owner's player view (`DefenseTab.jsx` passes
  `playerView`), so the preview and the shared page print one line (`publicProseEquality.test.jsx`).
- THE PIN CHANGED BY RULING AR-1: `publicProseVeilInvariance.test.js` "the second path" (VEIL-FIX R2, 2026-11-10):
  the crafted face is no longer told by name; a positive control on the same record with the veil bit off added.

| step | state (hours from `date -u`) |
|---|---|
| measure before | 24 of 700 births at the Create page's dials; 0 of 700 at fixed sliders; 119 of 700 with the criminal slider raised |
| red first | `tests/components/partyPageSeatHolderAgrees.test.js` 5 of 5 red on the base (18:24) |
| cure | green (19:12); mutant (the strip removed) reds 6; the composer line reverted reds the invariance pin |
| births proof (2,100, base vs cure) | owner records byte-equal 2,100 of 2,100; players' page records (less the stamp) byte-equal; faults 24 → 0, 119 → 0, 0 → 0 |
| moved stored leaves | `power:governance.text` 25 + 124 + 0 towns; `defense:criminal.ringNote` 17 + 39 + 4 towns |
| gates | `tests/security` 2,291 passed (19:02); the neighbour set (116 files + `tests/domain/seat`, 120 files) 2,117 passed, 1 red = the close's known-red #60 `safetyReaderBytes` at 3,173 surfaces, the base's own figure (19:30); eslint clean on the changed files |

STORED FIGURES THE CURE MAY MOVE (named, NOT moved): `scripts/census/sameness-census.register.json` rows
`publicProse.blocks.power:governance.text` and `publicProse.blocks.defense:criminal.ringNote` (variant counts);
`scripts/census/page-census.register.json` where a counted town's players' page holds either line. No golden, no
generation figure: owner records are byte-equal.

NOT CHECKED: the server's SQL sanitizer (not touched; the page record is byte-equal); the census doors themselves
(the release's last close runs them).

AR-1 PUSHED: bc449d37b (19:37 UTC), reported.

## AR-4 (the chair's ruling: on a players' page no printed label tells the category of a person or a power whose role,
house or nature the same page's veil withholds; the veil's floor unchanged; the cure at the print)

PEOPLE (built): `src/domain/display/cardCategoryShown.js :: cardCategoryShownOf` is the print's one reader: a card that
carries no role prints no category. Asked by the People card (`npcComponents.jsx :: NPCInlineCard`: the archetype line
is never inferred from a withheld category; the card's category colour) and the Summary's Key Figures stripe
(`SummaryTab.jsx`). Imports ride an existing line, so no line a ratchet cites moves.
| measure (700 births each) | before | after |
|---|---|---|
| Create page dials: towns / cards printing "<Category> archetype" for a person with no role | 279 / 1,071 (all "Criminal") | 0 |
| criminal slider raised | 341 / 1,514 | 0 |
| a person shown with a role printing an archetype line | 0 | 0 |
| owner's cards with no role (where the reader could move the owner's page) | 0 of every card in 1,400 births | — |
Red first: `tests/components/playersCardCategoryWithheld.test.jsx` 5 of 5 red with the base's card, 7 of 7 green.
The card's colour is asserted through the reader only (not by a rendered style).
SWEEP (people): the dossier search indexes no person's category; the relationship cards print roles, not
categories; the group headings of the People tab are powers, not categories; the PDF is the owner's only.

PEOPLE, AMENDED (the chair's word of 20:5x UTC): the line is withheld only on a READER's page (the players' page, the
owner's preview of it, a reader's search): `cardCategoryShownOf(card, reader)`; on the owner's page a card whose role is
merely empty keeps its line (arm: "the owner's page: a card whose role is merely empty keeps its category and its archetype
line"). No editor path saves an empty role (instant NPCs always carry one); 0 of 128 JSON fixtures hold a named card
without one. `SummaryTab.jsx` is dead code (no importer since X-5): its AR-4 edit is reverted to the base.

POWERS (the chair's rulings (A') and (A'') of 21:0x UTC, after (A) literal was measured and withdrawn: it moved 500 chips
in 345 of 700 towns, most of them ordinary powers made wrong):
- `factionArchetypes.js :: printedNameArchetypeOf` (the one export granted): the archetype of a printed name; a name the
  bought hall's table holds (`boughtHallNames.js :: boughtHallOldName`, read) reads as an unveiled power of that name and its
  civic category reads (government: the generator's own name law on the name's words); every other name by the name rules.
- `PowerStrata.jsx :: readerChipOf`: on a reader's page (`PowerTab` passes `publicDossier || playerView`) a row the veil
  classes as veiled (`cardVeil.js :: isVeiledPower`, read) prints that chip; every other row, and the owner's page, its own.
- `dossierSearch.js` (A''): a reader's index carries no category word for such a row.
| measure (700 births each) | Create page dials | criminal slider raised |
|---|---|---|
| players' chips that change (all on rows the veil classes as veiled) | 59 in 53 towns | 167 in 156 towns |
| chips that change on any other row | 0 | 0 |
| one printed name showing two chips, over all 1,400 births | 0 | |
THE CHIPS THAT CHANGE, for the owner's veto list, by old → new (players' page and the owner's preview only):
Criminal → Government: 25 (Create dials) / 124 (raised) — the bought hall's three names (Council of Notables 11 / 64,
Council of Syndics 9 / 29, Senate 5 / 31); Criminal → Other: 34 / 43 (The Hidden Hand 13 / 12, The Underground 12 / 11,
The Black Circle 9 / 20). Thieves' Guild keeps Criminal (its name reads so).
OWNER'S PAGE: Power tab and People tab rendered (innerHTML) byte-equal, base vs cure, 210 of 210 births (slider raised).
Red first / mutants: the ruler's chip arms red with the category read put back for a veiled row (6 red); (A'') red with
the index's category word put back.
AR-4 PUSHED: 08786afa49 (21:42 UTC), accepted.

## AR-4m (the chair's ruling: on the players' page a veiled row prints its name and nothing that classes it)
- `PowerTab.jsx :: RulingChainBlock`: on a reader's page (the players' page, the owner's preview) a ruler the veil classes
  as veiled (`cardVeil.js :: isVeiledPower`, read) prints no modifier chip; every other ruler, and the owner's page, as before.
| measure (700 births each) | Create page dials | slider raised |
|---|---|---|
| veiled rows carrying a modifier in the served row | 12 (all "corruption-riddled", all rulers) | 46 (same) |
| the players' page printing it, before → after | 0 → 0 (the crime family's words need the hall-capture state, which the page strips) | 0 → 0 |
| the owner's preview printing it ("criminal sway"), before → after | 12 → 0 | 46 → 0 |
OWNER'S PAGE: Power and People tabs byte-equal, base vs cure, 210 of 210 births. Mutant (the condition removed): 2 red.
THE SWEEP of a veiled row's other attributes on the players' page at rest (rendered by ACCEPT B's own player tool, three
towns, and read from `PowerStrata.jsx`): chip — withheld to the printed name's (AR-4); modifier — withheld (above);
description and crisis note — do not print (not in the served row); colour — does not print a class (by roster index);
sort order and group — do not (by power, the record's order); section heading — the ruler sits under "The Seat and Its
Contenders" as every ruler does; a veiled row that is not the ruler is never a contender (the coup model leaves criminal
powers out): NAMED for a ruling, not cured; aria-labels — the name, the power figure, holds/contests: no class; tooltip —
none; member line — none for a veiled row (the served memberships): the served side, not this unit; search index — the
category word withheld (A''), no other word of the row (description, crisis note) is in the payload.
OBSERVED, NOT A ROW ATTRIBUTE: the town's stability label ("Unstable (pervasive organized crime)") prints on the players'
page; it is the town's grade, the class of AR-3, named there.

`tests/lint` whole at AR-1 + AR-4 people (20:15 UTC): 8 files red; 7 of their reds are the base's own (run on
9ef2cdc3a: factLayers, presumedThings, proseComposed, proseCorpusBytes, siteCoherenceRatchet, the others' rows). NEW,
each a stored figure with its own door, NAMED and NOT moved:
- `tests/lint/sovereigntyLightingContract.walker.test.js` CENSUS.files 3,988 → 3,990 (the two new test files of AR-1
  and AR-4; the lighting census moves LAST, at the close).
- `docs/content/wiring-census.json` (`scripts/wiring-census.mjs --dry`): the STAMP alone; 0 rows, 0 bytes of rows.
The seed-loop walker's one new row (this unit's test) is cured in the test (collected), not recorded.

## AR-17 (the chair's ruling: where the card in hand carries no sex, the players' print never defaults to the man's half)
It ends 127-15 (3)'s deferral for the PLAYERS' PRINT only. No field added to the players' payload; `toPublicSafe` and
`supabase/` untouched.
- `src/data/faceHonorifics.js :: honorificOfTitle`: with no sex in hand (`gender` undefined: a players' card) a gendered
  pick prints `sexlessHonorificOf` — the pool's own sex-neutral form (a plain word, or a pair whose halves are one word),
  by the same seed among those forms; with none, '' (withheld). The owner's print always holds the sex (0 owner cards
  without one in 1,400 births) and the table's own null keeps the first half, as before.
- `npcComponents.jsx`: where the honorific is so withheld, the card's role row prints the card's own role word, as
  production's players' card printed it; the Institutions "Connection:" row prints the name alone (`faceNameOf`).
| measure | before | after |
|---|---|---|
| 700 births (Create dials): players' cards printing a woman in the man's form | 217 towns, 277 cards (Landlord 131, Merchant Prince 109, Dairyman 26, King 9, Maharaja 1, Cunning-Man 1) | 0 |
| the woman's form for a man | 0 | 0 |
| 280 births, base vs cure: owner's printed honorific and Connection name | — | identical on 7,960 cards |
| 280 births: players' cards whose print moves | — | 198 cards, 110 towns (women and men alike, each to a neutral form) |
ACCEPT B's W4-4 "Al-mahal" re-rendered by its own birth tool (fingerprint 21c0e65ececd63b3 on both trees): owner's page
identical ("Queen Fatima al-Umayyad"); players' "King Fatima al-Umayyad" → "Sovereign Fatima al-Umayyad", "Landlord" →
"Host", "Merchant Prince" → "Merchant".
CHANGED PRINTED FORMS, old → new, for the owner's veto list (players' print, no sex in hand; by the table, every title):
Landlord / Landlady → Innkeeper or Host (the innkeeper, the coaching-inn keeper), Taverner or Host (the tavern keeper);
Merchant Prince / Princess → Merchant; Dairyman → Dairy Farmer; King / Queen → Sovereign; Cunning-Man / -Woman →
Hedge Wizard; Tollman → Toll-Keeper; Birth-Attendant / Midwife → Birth-Attendant; Maharaja / Maharani, Raja / Rani,
Lord / Lady (the circle's first) → withheld (the card's role word; the name alone in the Connection row).
`NAMED_GENDERED_FACES` (`cultureTrueGrid.sex.test.js`): no row is made stale — the list is the set of gendered pools whose
title holds no sex, a property of the tables, which this cure does not change; its arm compares the two pages, which
still differ for those faces (the owner's page holds the sex). Nothing removed, nothing added.
Red first / mutant: `tests/data/faceHonorificsGender.test.js` AR-17 arms, 3 red on the base's rule;
`tests/components/playersCardCategoryWithheld.test.jsx` AR-17 arm, red with the card's fallback removed.

AR-4m PUSHED: bb38210e46 (22:05 UTC).

## AR-3 (measure and propose; NOTHING BUILT) — sent as `PAGECURE AR-3 PROPOSAL` at about 22:2x UTC
The Foundations grades re-derive at view from the page's record. The players' page's veil removes one input of two rows
(Criminal opportunity, Law & order) on every page it serves; without it both read toward the calm end.
| set (700 births) | players' grade differs from the owner's (rows) | of those, beside a printed safety label it contradicts (towns) |
|---|---|---|
| this line, Create page dials | Criminal opportunity 266 (Elevated → Contained 262), Law & order 42 | 17 |
| this line, criminal slider raised | 442 / 80 | 35 |
| production 813e14228, Create page dials (its own births) | 342 / 62 | 29 (the class predates the release) |
Shapes put to the chair: (a) the grade follows the printed safety label (needs a new table); (b) RECOMMENDED: withhold
the two rows on a reader's page whose record lacks the input (uniform on every default share, so the absence marks
nothing a default share does not already say); (c) U2's shape reduces to today's fault (the page shows no stand-in);
(d) shipping the owner's grade at the save would tell what the veil withholds: rejected. Owner-side, not this unit: the
owner's page itself prints such a pair in 6 + 2 of 700 (production 11 + 15).

AR-3 RULED (22:22 UTC): BUILD (b). BUILT:
- `display/foundationInputShown.js :: foundationRowsWithheld(record, reader)` — the ONE reader: on a reader's page whose
  record lacks the input both rows read, the two rows (Criminal opportunity, Law & order) are withheld; none otherwise.
- `SubstrateTab.jsx` asks it (`reader` from `OutputContainer.jsx`: `publicDossier || playerView`). The row count, the
  columns and the order are read from the rows that print, so nothing is left empty or counted.
| 700 births, Create page dials | before | after |
|---|---|---|
| players' rows whose grade differs from the owner's | 308 (Criminal opportunity 266, Law & order 42) | 1 (the one "Strength of the powers" row, seen before the cure too; not these two rows) |
| players' rows contradicting the page's printed safety label | 17 towns | 0 |
| owner's Foundations rows | — | identical on 700 of 700 |
| other players' rows moved | — | 0 |
| players' pages withholding the two rows | — | 700 of 700 (every default party-link page) |
SWEEP: the Foundations tab is the one print of either row on a reader's page; the PDF's System State chapter is the
owner's only; the search index, Table View and the Foundry export carry neither row. NAMED, NOT CHANGED (bound 3): the
Viability Outlook's "keeps order" fact reads the law row's band (`dossierViewModel.js :: outlookFactsOf`).
VETO LIST (wording): "Criminal opportunity" and "Law & order" are withheld on every default party-link page (700 of 700).
Red first and mutant: `tests/components/bandPolarityDisplay.test.jsx` AR-3 arms, 5 red with the reader removed.
ONE MEASURE ASKED: "Unstable (pervasive organized crime)" (the Power tab's stability label) prints on 35 of the 700
players' pages (27 alone, 8 with "monsters on the roads"); production prints it on 32 of 700, all 32 on the same seeds.

AR-3b (the chair's conditional ruling of 22:49 UTC; MEASURED, NOTHING TO BUILD): the Viability Outlook a players' page
prints is the text shipped at the owner's save (`viewModel:viability`, composed from the owner's record), so its
"keeps order" fact never differs from the owner's page: 700 births (Create page dials), the Outlook differs on 0 pages;
the fact prints on 13 owner pages and the same 13 players' pages; it stands beside a printed "Unsafe" label on 1 page,
the same on both pages (an owner-side limit, named). Production 813e14228: differs 0, prints the fact on 0 of 700.

## THE VETO LIST (the owner's), from this seat
- AR-4 chips (players' page and the owner's preview), old → new, Create dials / slider raised: Criminal → Government
  25 / 124 (Council of Notables 11 / 64, Council of Syndics 9 / 29, Senate 5 / 31); Criminal → Other 34 / 43 (The Hidden
  Hand 13 / 12, The Underground 12 / 11, The Black Circle 9 / 20).
- AR-17 forms (players' print, no sex in hand), old → new, with counts over 280 births (women and men): Landlord → Host or
  Innkeeper 92; Merchant Prince → Merchant 81; Dairyman → Dairy Farmer 18; King → Sovereign 5; Cunning-Man → Hedge Wizard
  2; withheld (the card's role word, the name alone in the Connection row): Maharaja / Maharani, Raja / Rani, Lord / Lady
  (the circle's first). The full table rule is in the AR-17 section above.
- AR-1: the players' paragraph's seat sentence becomes "No one is named to its seat." where the page names no holder; the
  ring note's general form where the guild's head is not shown.

## STORED FIGURES NAMED, NOT MOVED (the release's last close refreshes them, under the owner's signature)
- `tests/lint/sovereigntyLightingContract.walker.test.js` CENSUS.files 3,988 → 3,990 (two new test files).
- `docs/content/wiring-census.json`: the stamp alone (0 rows).
- `scripts/census/sameness-census.register.json`: rows `publicProse.blocks.power:governance.text` and
  `publicProse.blocks.defense:criminal.ringNote`; `scripts/census/page-census.register.json` where its towns carry either
  line, a players' chip, a players' honorific or an archetype line.

## CL-5 (the chair's ruling of 23:31 UTC; branch `lane/tie-veil-2026-12-04`, from d4380d2d2 with the close at 8c207b559 merged)
THE GUARANTEE: a tie with a withheld end is served without its description and its tension.
- `supabase/migrations/214_close_ledger_leak_cure_over_line_sanitizer.sql` (unapplied anywhere, edited in place, no new
  head): the root pass's tie block, where a veiled end already loses its role, also takes `description` and `tension` off
  a tie with a withheld end.
- `src/domain/display/publicSafe.js :: publicVeilPass` (the client twin, one line, row for row).
- `src/components/new/npcComponents.jsx :: NPCRelCard2`: a tie with neither sentence prints its header and offers nothing
  to open (no empty body, no chevron); a tie with them, as before.
| measure, 700 births, default party link | figure |
|---|---|
| ties with a withheld end (m1) | 1,908 in 284 towns; of 19,364 tie lines the players' pages print, 9.9% lose their sentences |
| of those, sentences holding the withheld role (m2), before → after | 394 in 188 towns (description 252, tension 142) → 0 |
| a tie with neither sentence on the players' page (m3) | header and role line only; nothing opens (arm in `tests/ui/dossierEntityLink.test.jsx`) |
OLD CLIENT ON THE NEW SQL: the deployed card prints the tie's header and, when opened, an empty paragraph (no error).
Red first and mutants: `tests/security/closeHead214.pglite.test.js` CL-5 arm (the chain cut at 213 serves both fields;
214 and the client do not); the SQL line removed reds 2 (the arm and server == client), the client line removed reds 2.
The card arm reds on the base's card.
VETO LIST: "a relationship line whose other party's role the page withholds prints without its sentence(s)": 1,908 tie
lines in 284 of 700 towns.
PROOF, 700 births, base (the merge 287be76eb) vs cure: owner records byte-equal 700/700; the owner's Relationships tab
rendered byte-equal 700/700; the stored players' prose: 0 leaves moved; m2 after 0.
STORED FIGURES NAMED, NOT REFRESHED: 214's two function fingerprints, md5 of the net-current bodies on the whole chain:
`_gallery_sanitize_public_json` 1b7bf55c6a997047fc22a08ecfb7696b (the merge) → 25bce40044cc66bbb2533f6d5405ca66 (this tip);
`_gallery_carry_tie_role` 380c4460cd4815f24c832f015e2fc5d3 (unchanged); any register or census row hashing 214 or
`publicSafe.js`. The m4 sweep's findings went to the chair by message.

CL-5 PUSHED: a6922c753 (00:16 UTC on 2026-12-05), accepted.

## CL-5b (the chair's rulings of 00:20 and 00:28 UTC on 2026-12-05)
(1) BUILT. THE GUARANTEE: where the relationship a page leads with has a withheld end, it is served without its prose
(`full`, `phrasing`, `tension`), matched by the veiled faces' served names, on both twins (214's root pass, after the
carries; `publicSafe.js :: publicVeilPass`, one line, row for row).
| measure, 700 births, default party link | figure |
|---|---|
| pages whose lead has a withheld end | 37 (under the 100 the ruling allows) |
| what those pages lead with afterwards | nothing: the Overview's "Notable Connection" falls away by its own guard; no shipped line refers to it (0 of 37); the pressure sentence it suppressed: 0 of 37 |
| the ruling's measure of the lead's prose, before → after | 6 → 0 |
Red first and mutants: `closeHead214.pglite.test.js` CL-5b arm (the chain cut at 213 serves the lead's prose); each
side's line removed reds 2 (the arm and server == client).
VETO ROW: "the notable connection is withheld where one of its two people is a face the page withholds": 37 of 700 pages.
(2) NOT BUILT, by the ruling's own condition (the record the stamp is composed from does not carry a condition that
suffices). The detail went to the chair by message.

## CL-5c (the chair's ruling of 00:28 UTC on 2026-12-05): a correctness guard
THE GUARANTEE: the notable connection is drawn only from ties that carry their description and their tension.
- `src/generators/power/settlementNarrative.js :: genRelNarrative`: such a tie is no candidate (the test sits in the pick,
  after the scoring, so no draw moves).
- SWEEP of every other reader of a tie's description or tension: the card's tie lines (print neither), the dossier search
  (tolerates absence), the PDF's Relationships chapter (guarded), the rename follow (`factionRename.js :: followTitles`,
  guarded), the people profile (`npcProfile.js`, guarded), the relationship card (CL-5's guard). None needs a change.
Red first and mutant: `tests/domain/prominentTieNotCovert.test.js` CL-5c arm, 780 draws over 26 public towns holding
prose-less ties: no throw, no "undefined" (the base's pick threw and wrote "undefined").

CL-5b/CL-5c PROOF: 700 fresh births, the CL-5 tip a6922c753 vs this tree: owner records byte-equal 700/700 (the guard moves
no birth); players' page records differ on the 37 lead pages only; stored players' prose: 0 leaves moved.
THE FINAL m4 SWEEP (700 births, the whole served page): the figures went to the chair by message.
STORED FIGURES NAMED, NOT REFRESHED: 214's fingerprints at this tip: `_gallery_sanitize_public_json`
2c19b94ab082b77d0a9af0792600c5ce (CL-5: 25bce400...; the merge: 1b7bf55c...); `_gallery_carry_tie_role`
380c4460cd4815f24c832f015e2fc5d3 (unchanged).
GATES (01:08 UTC): `tests/security` 2,331 passed, 1 skipped; the neighbour set (142 files, with the line-keyed walkers)
2,881 passed, 6 red, every one red at the CL-5 tip a6922c753 with the same figures (the roster's 41 golden rows, the
golden master's 525, the driven corpus 2d9a48fb..., the prose-wiring census's two arms) save one: the writer-reach
register, whose frozen surface map gains reach on three rows of the lead (`npc1`, `npc2`, `phrasing` on
`prominentRelationship`: the twin's new read). Re-frozen by its own door (`--write`, shrink-only: cohort 1365 -> 1365,
0 folded), its own commit; the walker green (52 passed).

CL-5b/CL-5c/register PUSHED: 0a47aa8e6 (01:40 UTC on 2026-12-05).

## AR-4r (the chair's ruling of 01:05 UTC on 2026-12-05): the chip's row read by the key its producer writes
THE GUARANTEE: `PowerStrata.jsx :: readerChipOf` finds a power's row by `faction`, the key the producer writes; the
dead arm is gone (no exemption, no list widened; the observed-shape walker red first, then green, 47 passed).
| measure | figure |
|---|---|
| power rows over 700 births, owner's record / players' page (default) | 2,706 / 2,705: `faction` a non-empty string on every one; `name` on 330, always equal to `faction` |
| the same, Create page dials | 2,484 / 2,475; `name` on 344 / 343, always equal |
| the arm `|| f.name` taken | 0: it was never reached, so AR-4's guarantee held by the `faction` road |
| chips, this tree vs the CL-5 tip, 1,400 births (create, criminal dial) | byte-identical: 59 and 167 veiled chips, 0 names with two chips |
The owner's page is unmoved by construction (the chip returns its own archetype before any row is read).

AR-4r PUSHED: 3f263f5d4 (accepted); the branch fast-forwarded to the second join (dfdb3eceda, 05:00 UTC on 2026-12-05).

## D-10b(i) (the chair's ruling of 2026-12-05, with READER CLOSE's addition): a disguised power's row on the wire
THE GUARANTEE: a power the veil classes as veiled (`cardVeil.js :: isVeiledPower`) is served without its character word
(`modifier`) and with the presence of its contested niche alone (`contestsNiche: true`, never the niche's name); every
other row as before; `modifiers` stays (the page reads the seat's vacancy from it). Both twins: 214's root pass (the
row map that already drops `captureState`) and `publicSafe.js :: publicVeilPass` (the same line).
| proof | figure |
|---|---|
| red first / mutants | `closeHead214` D-10b(i) arm red before the cure; each twin's cut removed, the niche rule removed on each side, the client's predicate set false: each reds 2 (the arm and server == client) |
| server == client, whole record (PGlite, the full chain) | 180 of 180 born towns (60 each: defaults, Create dials, criminal dial), 52 veiled rows |
| the served page moves only those two leaves, only on veiled rows (base dfdb3eceda vs this tree, 900 births) | 106 pages move (modifier 68, contestsNiche 46 leaves); 0 other leaves; 0 rows not veiled |
| the players' Power and People tabs, rendered | byte-identical, 900 of 900 |
| a veiled ruler's character word in any served string outside its row | 0 (29 rulers) |
STORED FIGURES NAMED, NOT REFRESHED: `_gallery_sanitize_public_json` 2c19b94ab082b77d0a9af0792600c5ce (the join) ->
bae3bb6f0ed04bbcb97b54020b0ec536; `_gallery_carry_tie_role` 380c4460cd4815f24c832f015e2fc5d3 (unchanged).
REGISTER BY ITS DOOR (its own commit): writer-reach (`--write`, shrink-only: cohort 1365 -> 1365, 0 folded); the twin now
reads the veil's own test, so `publicSafe.js`'s closure takes `cardVeil.js` and its imports (all already in the app's
first-paint graph: no bundle grows) and identities gain `json-export` reach.
GATES: `tests/security` 2,336 passed, 1 skipped (CL-4 and the pending heads among them); `tests/lint` 231 files green,
7 red, each red at dfdb3eceda with the same tests (proseComposed, proseCorpusBytes, proseDrawnAnchors, proseWiringCensus
x2, siteCoherenceRatchet, sovereigntyLightingContract, tuningRegister x2); factLayers, observedShapeReaders and
writerReach green on the cure.
STAMP SWEEP (READER CLOSE's condition, 900 births): stamped public prose saying a veiled row's character word, or naming
its contested niche beside it: 0 (29 rows with the word, 46 with a niche).

D-10b(i) PUSHED: c8d4e105f + 1ac1b3d4c (accepted; read by READER CLOSE: stands).

## D-10a (the chair's ruling of 2026-12-05, with READER CLOSE's order condition): a card's two title homes and a role rewrite
THE GUARANTEE: where a DM rewrote a card's role and the card's title or its house's title held the replaced words, the
players' page serves both title homes in the role's current words; a born dual-hat holder (its titles are its house's
own), a title the DM edited, an unedited card and a veiled face are served as before. Rule R runs BEFORE the carries
(so before any ledger is bared), reading the role's ledger from the card's own record by id (204's `_gallery_only_match`,
`publicSafe.js :: onlyMatch`). Three roads: 214's sanitizer, `publicSafe.js :: toPublicSafe` (the client twin) and
`publicVeiledRecordOf` (the record the public prose is stamped from); the owner's preview of the players' page reads
the same record (`OutputContainer.jsx`, `recordWithRoleTitlesFollowed`), so the preview prints what is served.
| proof (300 births: 100 each at defaults, Create dials, criminal dial; every role rewritten; born words planted) | figure |
|---|---|
| (a) server == client, whole record (PGlite) | 300 of 300 |
| (b) only the two title homes move, only where the replaced role was the title or the house's title | 7,974 cards follow; 234 born dual-hats and 548 cards with no served role byte-equal; 0 otherwise |
| (c) planted born words in a title home, by road (server, client, preview, stamp record) | 0 |
| (d) a veiled face: role, title, house or ledger served | 0 of 548 |
| (f) the preview's title homes against the players' page | equal on 8,208 of 8,208 cards |
| the stamps: a card named by the honorific its born title gave, where R serves the current words (900 births) | 0 |
Arms in `closeHead214`: the constructed town (a copy, a gendered house title, a born dual-hat, a DM-edited title, a veiled
face, an unedited card; the chain cut at 213 as the control) and two born towns with every role rewritten.
MUTANTS (each red): R removed on the server, on the client, in the preview; R reading bared ledgers (server); the dual-hat
guard removed (server, client); a DM's title overwritten; R taking the role from the owner's record (before the root
pass, and after it). EQUIVALENT, NAMED: the client's `typeof card.title` guard alone (R already returns on a card with no
served role). CL-4: 4 of 4 with R in place, and its bare-only-before mutant still red.
VETO ROW (the players' card of an edited card): its honorific prints the DM's words (it printed the house's), and a card
the owner's page reads as two hats (the DM's role beside the house's title) reads as one: 7,974 cards of 8,208 in the
proof corpus. Examples by message.
NAMED, NOT REACHED: the generated sentences that name the person by the born role (ties, house descriptions, traditions).
GATES: `tests/security` and 150 neighbour files 4,936 passed, 2 red, both red at dfdb3eceda (personRenameReachesSentences
K12-S1; safetyReaderBytes, the close's known red); `tests/lint` 231 green, the base's 7 red files only, after one cure of
mine (the domain any-cast ratchet: a typed cast in place of `any`).

D-10a PUSHED: 64636211c.

## D-10b(i) amend (READER CLOSE's, ruled BUILD): the twins fold a category's case alike
THE GUARANTEE: the server's test of a veiled row folds case on ASCII letters only (`lower(... collate "C")`), as the
client's `toLowerCase` answers, so the twins agree on a category written with a non-ASCII capital. Red first: a U+0130
row in `closeHead214`'s constructed town (server == client red); the mutant (collate removed) is that red. The other
case-folding comparison in 214's functions is the sanitizer's key denylist (`key ~* '(secret|…)'`), not this unit's: named
to the reader, unchanged.
STORED FIGURES NAMED, NOT REFRESHED (final, after D-10b(i), D-10a and this amend): `_gallery_sanitize_public_json`
2c19b94ab082b77d0a9af0792600c5ce (the join) -> 7934c69469043364c271ba97fa8ed4a4; `_gallery_carry_tie_role`
380c4460cd4815f24c832f015e2fc5d3 (unchanged). SIGNATURES UNCHANGED: `_gallery_sanitize_public_json(value jsonb, path
text[] DEFAULT '{}'::text[]) -> jsonb`; `_gallery_apply_member_overrides(base jsonb, dm_full jsonb, overrides jsonb,
settlement_share_dm boolean, settlement_importable boolean, for_import boolean) -> jsonb` (md5 3d3152f71cc1272eae281fd8fdf21099,
unchanged). GATE: `tests/security` 2,338 passed, 1 skipped.

D-10b(i) amend PUSHED: 34d91d501 (READER CLOSE: stands).

## D-11 (the chair's measure, by the readers' register walker): the veil's own tests against the crime home's
MEASURED, 2,100 births (700 each at defaults, Create dials, criminal dial): houses the crime home calls criminal and the
veil's test does not, or the reverse: 0 of 78,795; power rows criminal by the home's reading and not by the veil's: 0 of
7,866 (the veil's own extra rows are its `hidden` branch, by design). A registered debt with no page effect; detail by
message.

## D-12 (the chair's ruling of 2026-12-05): a tie card's role line
THE GUARANTEE: the role line under a tie's names joins only the parts it prints (`npcComponents.jsx :: NPCRelCard2`, one
line): a withheld role leaves no separator behind, and each role keeps its side of the strength word, which every line
carries. Measured, players' pages (700 each at defaults, Create dials, criminal dial): lines with a dangling separator
2,300 / 1,908 / 2,701 -> 0; the owner's Relationships tab byte-equal 700/700 in each. Red first and mutant (the join's
filter taken out): `tests/ui/dossierEntityLink.test.jsx` D-12 arm. REGISTER (shrink, reviewed): prose numerics, the one
row `{rel.strength}` (npcComponents.jsx 167) leaves the baseline, 183 -> 182, floatInterpolation 124 -> 123.
GATES: tests/ui, tests/components and the walkers (observedShapeReaders, writerReach, factLayers, negative-assertion,
proseNumerics, seed-loop) green, but `safetyReaderBytes`, the close's known red.

D-12 PUSHED: 7b85e73d2.

## D-10a AMEND 2 (READER CLOSE's amend, ruled BUILD): the role rule's cost and one shape of the twins
THE GUARANTEE: rule R's cost grows with the town in a straight line, and the twins agree. 214 matches the record's cards
in ONE grouped join (the carries' exactly-one rule, by id); the client twin reads the owner's cards by id in one pass. A
title or house-title ledger entry that is JSON null reads as unedited on both twins.
| proof | figure |
|---|---|
| R after the amend against R before it, 240 births (80 each at defaults, Create dials, criminal dial; every role rewritten; the born words planted) | server output byte-equal 240/240; client output byte-equal 240/240; server == client 240/240; planted words served 0; preview == page 240/240 |
| the sanitizer's cost against the join's body without R (PGlite, a town of N cards, median of 5) | before the amend 1.26 / 2.0 / 2.7 / 10.6x at 182 / 500 / 1,000 / 2,000 cards; after 0.91 / 1.01 / 1.03 / 1.08x |
| the null ledger entry | `closeHead214`'s constructed card (e7) follows on both twins; the server's old key test restored reds 2 |
| CL-4 | 4 of 4; its bare-only-before order mutant still red |
| the collation twins | agree (the U+0130 row under server == client) |
STORED FIGURES NAMED, NOT REFRESHED: `_gallery_sanitize_public_json` 7934c69469043364c271ba97fa8ed4a4 ->
359dc047d706cbcc610b43432be09e93; `_gallery_carry_tie_role` 380c4460cd4815f24c832f015e2fc5d3 (unchanged);
`_gallery_apply_member_overrides` 3d3152f71cc1272eae281fd8fdf21099 (unchanged); no function added; signatures unchanged.
GATE: `tests/security` whole plus observedShapeReaders, writerReach, factLayers, domainAnyCastBaseline, proseNumerics, the negative-assertion and seed-loop walkers: 2,518 passed, 1 skipped, exit 0.

D-10a AMEND 2 PUSHED: b22475e24.

## D-10c (the chair's ruling of 2026-12-05): a successor seated in an ousted card's place
THE GUARANTEE: a successor is stored with its house title as the ousted card's page served it: where the ousted card's
role carried a DM rewrite whose replaced words were its title or its house's title, the successor's house title is the
role's current words; a DM-edited house title, and every card with no rewrite, pass on as before. The successor carries
no ledger. One rule, one core: `domain/people/roleTitlesFollowed.js` (moved from `publicSafe.js`, which now imports it),
called at the copy by `worldPulse/successorNpc.js :: successorNpc` (the only writer that copies a card's house; reached by
`successorNpc.js :: replaceOustedNpcs` and the DM's expose event, `events/mutateEntities.js`). 214 does not move.
| proof | figure |
|---|---|
| red first, then green: `closeHead214` D-10c arms (the reader's case at the server through the chain, the client, the preview and the party link at the resting veil; a card with no rewrite passes its house on as the same object; a DM-edited house title passes unchanged) | 2 red before, 12/12 after |
| mutant: the house copied raw | red (it is the state the arms were red on) |
| draws: every card of 300 births ousted with a seeded generator (100 each at defaults, Create dials, criminal dial), base dfdb3eceda against this tree | successor rosters byte-equal 300/300; the generator's next draw equal 300/300 |
NAMED: the successor's other copied lines (its goal's long line, a generated sentence) keep the engine's words, as D-10a's
limit names; a town already stored with such a successor keeps its stored house title (no ledger is left to read).
GATES: `tests/security` and the 13 files touching successors 2,409 passed, 1 skipped; `tests/lint` the base's 7 red files
only after one cure of mine (the domain any-cast ratchet: the new core's guard typed without `any`); the type check clean.

## GUARD-LINE (the fifteenth chair's ruling A of 2026-12-05): the defence card's lines on a players' page
Branch `lane/guard-line-2026-12-05`, cut from the line's code tip 449d54a17e.
THE GUARANTEE: on a players' page, the sentences of the defence card that are written for the game master are answered on
the houses the page itself shows; the owner's page and the owner's PDF print them as stored; births are byte-equal.
- Every wording branch of the two descriptions was read; four are chosen by a house a page may withhold and all four are
  answered on the page's own houses. Three are newly answered there (the guard line's gate clause, the Very Safe line's gate
  clause, the criminal-governance subject); the fourth (the Safe line's foothold clause) was already answered on a stamped
  page by the page's crime key, and is now housed with them and answered on a page saved without its stamp too.
- ONE HOME for the four wordings: `src/domain/facts/beneathTheWalls.js` (moved from `generators/safetyLineTruth.js`, which
  re-exports it; the birth calls the same functions; no new domain → generators edge). The page's answer:
  `src/domain/display/hiddenHouseClauses.js`, called by `defenseDisplay.js :: guardLineAsPrinted` and `deriveSafetyLine`.
  The foothold clause read on a roster: `src/domain/facts/criminalStructureKey.js :: footholdHouseOn`.
- THE THREE STATES OF A READER'S PAGE: a stamp marking the field the game master's own: printed as written; a stamp that
  does not: the view-time re-reads, then the leaf; no stamp: the stored line with the leaf only. The leaf only ever
  replaces a clause the generator wrote, exactly, by its twin, so it can only make a page say less (a property arm holds it).
- Test: `tests/security/houseChosenClausesOnPlayersPage.test.jsx` (the four clauses, lift and hide again, the owner's page and
  PDF, the census of every players' tab stamped and unstamped, the shadow-economy block at rest, the leaf's property).

| measure (600 births: 200 default, 200 randomised dials, 200 criminal dial) | figure |
|---|---|
| births, base vs this tree | byte-equal 600 of 600 |
| owner's Defense and Overview tabs, the owner's PDF guard line | byte-equal 600 of 600 |
| players' page at rest, a clause printed that the page's houses do not choose (stamped / unstamped) | 0 / 0 |
| the players' Defense tab, base vs this tree | changed only in the answered clauses |

LIMITS (named for the PR):
- A game master's own edited line prints as written on every page (his words, his choice). On a page saved without its
  stamp, an edit that kept the generator's exact clause word for word is answered too.
- A save written without its stamp prints the two descriptions as stored, answered only for the four clauses; the later
  view-time re-reads do not run on it.
- The guarantee covers the two descriptions of the defence card; other lines of the players' page are outside this unit (named to the chair).
