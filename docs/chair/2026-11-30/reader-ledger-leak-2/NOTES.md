# READER LEDGER-LEAK 2: notes (the independent reader of the rebuilt cure; a seat of the thirteenth chair)

**Judged:** `lane/ledger-leak-rebuild-2026-11-30` at f0bbb6b49dcc978d6e5576ef879bfb7aa6ea1ccd (19 commits) against master
db832c8926e9b7784c607a38929629b1dbe15110, each in a DETACHED worktree (`/home/user/cure`, `/home/user/master`), `node_modules`
linked from this checkout (the three lockfiles are byte-identical). Nothing judged was changed; no test command ran inside a hook;
nothing was pushed from those trees. Every hour below is from `date -u`.

**The towns are my own:** the product's generator and its config sweep (`scripts/deep-profile-generations.mjs ::
configForIndex`, read out of the tree), index i = 11 + 53k, seed `r2-<i>` (the builder and the first reader both used
i = 3 + 37k, seed `rd-<i>`). 96 towns edited (16 of each tier), 300 unedited or edited where said (50 of each tier).
**The tools are beside these notes** (`tools/`); each names what it asks at its head. Scratch outputs are not committed; the
figures are here.

CONFIRMED = executed by me in this session. PLAUSIBLE = by reading only; the settling run is named.

## 11:20 UTC on 2026-11-30: WHERE THIS STANDS (the interim; the whole word is not written)

| # | what | status |
|---|---|---|
| S1 | A hidden guild still named on the reader's Economics tab by the criminal income row, where no power carries the name | CONFIRMED, 1 of 300 towns (r2-8279); sent to the chair alone at 11:12 UTC; its ruling awaited |
| F1 | OWNER-REQUEST.md step 2, query (b), does not run: `ERROR: JSON object does not contain key "goal"` on any normal public frozen copy | CONFIRMED (PostgreSQL 18.3 under PGlite); a corrected form is below |
| F2 | The account's "two generated fields" still showing the old words is short by at least two printed ones (`npcs[].title`, `history.siegeNarrative`) | CONFIRMED, 124 and 34 of 300 towns |
| H1 | Every default client channel: 0 originals, 0 dates, 0 typed words in a ledger; the owner's record, Revert, `full: true`, the DM share equal to master | CONFIRMED, 96 towns, 13,896 plants, three roads |
| H2 | 204 as a migration: three bodies re-stated, seven helpers new, no table, column, policy or trigger moved | CONFIRMED on master's whole chain under PGlite |
| H3 | The resting veil: every house hidden whole by default is off the page (467 of 467); nothing-hidden towns byte-equal (166 of 166); every house opened equal to master (300 of 300) | CONFIRMED, 300 towns |
| -- | NOT YET RUN: the SQL as anon on hostile shapes and every definer answer key by key; the screen roads (curate Done through the hook); the import; the mutants; the rendered page and the phone; LL-7 (5); the gates; the reversal of 204 | next |

## 10:44 to 10:50 UTC: set-up, and the hazard checked before anything ran
- This checkout is on `lane/reader-ledger-leak-2026-11-29` (a2bf74b0f), the line's tree: its `.husky/pre-push` is the LANE-AWARE
  hook (a push whose every ref is `refs/heads/lane/*` runs the type ratchet, the strict-domain gate and the linter, no test).
  Master's hook (in the cure's and master's trees) is `npm run check`, the whole suite: nothing is pushed or committed from those
  trees, and they hold no husky shims (`.husky/_` exists only here, made by `npm ci`).
- `git fetch --unshallow origin` exit 0; `review-fixes-2026-07-08` fetched; worktrees: `/home/user/chair` (67616e50f),
  `/home/user/cure` (f0bbb6b49), `/home/user/master` (db832c892). `package.json` and `package-lock.json`: master = cure, byte for byte.
- READ WHOLE: `COMMON-THIRTEENTH.md`; `RULING-LEDGER-LEAK.md` on the chair's record (369 lines; this branch's copy is its first
  138); `ledger-leak-rebuild/RULINGS.md`; `SEED-ORACLE.md`; the first reader's `READER-NOTES.md` (826 lines); the builder's
  `STATE.md`, `OWNER-REQUEST.md`, `tools/measure.mjs`, `tools/mutants.mjs`; every source file of the cure
  (`publicSafe.js`, `galleryVeil.js`, `veilWithheld.js`, `userEdits.js`, `importScrub.js`, `ShareToGallery.jsx`,
  `useGalleryShareControls.js`, 204 and its backfill whole).

## 10:52 UTC: F1, THE OWNER's SECOND COUNT QUERY DOES NOT RUN (tool `q-owner-counts-bare.mjs`)
The two queries are PARSED OUT OF `OWNER-REQUEST.md` (not retyped) and run under PGlite (PostgreSQL 18.3) on twelve hand-built
rows of the shapes production holds.
- **(a)** (`strict $.**._userEdits.*.originalValue`) runs on every shape and counts 1 where one row holds a whole ledger. Right.
- **(b)** (`strict $.npcs[*].goal`) raises **`ERROR: JSON object does not contain key "goal"`** on a public frozen copy whose
  people have no goal, which is every ordinary snapshot share (snapshot is the default mode), and `… key "npcs"` on a copy with
  no people. It answers only where EVERY person of EVERY candidate row carries a goal. With all twelve rows together: ERROR.
  In strict mode a missing key is an error, and `jsonb_path_exists(target, path)` does not silence it (`silent` defaults false);
  (a) is spared because `.**` makes the accessors after it ignore structure.
- So at steps 2 and 5 a tired owner gets an error where the note promises a number. NOT a leak; the note is not true as written.
- A FORM THAT RUNS (lax mode, the default): `jsonb_path_exists(gallery_member_overrides #> '{$veil,snapshot}', '$.npcs[*].goal')`.
  TO DO: run it on the same twelve rows and on the chain's rows, and say what it counts.

## 10:57 to 11:07 UTC: H1, THE CLIENT CHANNELS (tool `a1-channels.mjs`; 96 towns, 13,896 plants, 9,349 over generated words)
The plant: the generated words MARKED in place on the born object (so a by-reference copy carries the mark), then every address
the store's registry offers typed over by `applyUserEdit`, by three roads (`immer`: one Immer producer per edit, as
`settlementSlice.js :: applyUserEditAction`; `saved`: saved first, then edited; `shared`: the born object edited in place).
`immer` and `saved` give the same bytes. My copy of the store's resolver table matches both trees' text; my spelling of the
reader's page (`lib/gallery.js :: sanitizeDossier`) matches both trees' text. Births: master's = the cure's, 96 of 96 (7a moves
no stream).

| channel (road immer = saved) | entries | master: originalValue / editedAt / value | master: marks in a ledger + outside | cure: all four | cure: entries bare |
|---|---|---|---|---|---|
| 1 `toPublicSafe` (anon result, preview, player screens) | 9,156 | 4,881 / 9,156 / 9,156 | 4,881 + 4,634 | 0 / 0 / 0 / 0 + 0 | 9,156 |
| 2 `galleryPayloadFor` (the copy a snapshot share stores) | 9,156 | the same | 4,881 + 4,634 | 0 | 9,156 |
| 3 a fresh share, the veil at rest (the reader's page) | 8,828 (cure 8,801) | 4,717 / 8,828 / 8,828 | 4,717 + 4,441 | 0 | 8,801 |
| 4 every person revealed per member | 12,552 | 8,133 / 12,552 / 12,552 | 10,787 + 4,634 | 0 | 12,552 |
| 5 the party link / a pre-veil share | 9,156 | as 1 | 4,881 + 4,634 | 0 | 9,156 |
| 6 the reader's page of a snapshot share this client froze | 8,828 (8,801) | as 3 | 4,717 + 4,441 | 0 | 8,801 |
| 7 the reader's page of a PUBLIC copy stored by MASTER's client (stopper 6) | 8,828 (8,801) | as 3 | 4,717 + 4,441 | 0 | 8,801 |
| 8 the reader's page of a DM-WIDE copy stored by master, the switch now off (stopper D, the page) | 8,828 (8,801) | as 3 | 4,717 + 4,441 | 0 | 8,801 |
| 9 the held DM-wide copy as the details save now sends it (the clamp) | 13,896 (cure 9,156) | 9,446 / 13,896 / 13,896 | 11,907 + 6,236 | 0 | 9,156 |
| the owner's record; `full: true` | 13,896 | whole | whole | whole, EQUAL | 0 |

- The owner's record made by each tree's own edit module: equal 96 of 96 on each road. Every edit reverted by each tree's own
  Revert: equal 96 of 96. `toPublicSafe(…, { full: true })` and `galleryPayloadFor(…, { shareDm: true })`: equal 96 of 96.
- `secret` keys: 0 on channels 1 to 3 and 5 to 9 on the cure (channel 9: master 1,650, the cure 0); channel 4 carries the
  849 of the people revealed on purpose, on both trees.
- An unedited town, master against the cure, byte for byte: `toPublicSafe` 96, the snapshot 96, the per-member reveal 96,
  `full` 96, the DM share 96; a fresh share at rest 52 of 96 (the other 44 hide a house: LL-7 and LL-11 act; see H3).
- Road `shared`: master leaves 0 marks outside ledgers (the copies are edited with their entity); the cure 0 everywhere.
**So the builder's first claim holds on births that are not its own.**

## 11:07 UTC: H2, 204 AS A MIGRATION (tool `b0-catalogue.mjs`, kit `sqlkit.mjs`)
My own splitter and my own scaffold, which models a Supabase project's DEFAULT PRIVILEGES (every table, function and sequence
a migration creates in `public` is granted to anon, authenticated and service_role), so row level security and explicit revokes
are the only gates, as on production. (The builder's `migrationChainPglite.js` scaffold grants nothing, so there anon is refused
every table outright, which proves nothing about production.)
- Master's whole chain 001 to 203: 2,840 statements applied, 30 failed, ALL the environment's (`pgcrypto`, `pg_cron`, the
  `storage` schema: files 008, 024, 028, 034, 035, 039, 044, 054, 066, 079, 086, 115, 122, 125, 156, 166, 195); none in the
  gallery chain. Then 204 AS A FILE: 22 statements, 0 failed.
- WHAT 204 MOVES IN THE CATALOGUE (every `public` function compared before and after: body, definer, volatility, config, who
  may execute):

| function | change |
|---|---|
| `_gallery_sanitize_public_json(jsonb, text[])` | body only |
| `_gallery_apply_member_overrides(jsonb, jsonb, jsonb, boolean, boolean, boolean)` | body; **search_path: none before, `public, pg_temp` now** |
| `get_gallery_dossier(text)` | body; search_path `public` to `public, pg_temp`; definer, result and grants the same |
| the seven helpers (`_gallery_bare_user_edits`, `_gallery_only_match`, `_gallery_carry_key`, `_gallery_carry_roster`, `_gallery_carry_tie_role`, `_gallery_carry_canonical_words`, `_gallery_public_member_overrides`) | NEW: immutable, not definers, `public, pg_temp`; anon NO, authenticated NO, service_role yes |

  Tables, columns, policies, triggers: the same before and after. 410 functions, 324 definers.
- THE WAVE's ACCOUNT (6w, `migrationRehearsalCore.mjs`): three re-stated functions and seven helpers, no table, column, policy
  or row: TRUE. One thing it does not say: `_gallery_apply_member_overrides` also gains a pinned search_path (it says so for
  `get_gallery_dossier` alone). 189, 093 and 147 ARE the last files that define the three (by grep of master's files); one
  earlier `alter function` (111) touches the sanitizer and is before 189. THE REVERSAL IS NOT YET EXECUTED (to do).
- THE TABLE ITSELF, under default privileges: no table of `public` is without row level security (0 of 93); the four policies
  on `settlements` are the owner's (`auth.uid() = user_id`); the five analytics views are not selectable by anon or
  authenticated (migration 100). So a non-owner reaches a settlement's record only through definer functions.
- 48 definer functions open to anon or authenticated name `settlements`. The ones that return a settlement's record to a
  non-owner, by reading their bodies: `get_gallery_dossier`, `import_gallery_dossier`, `get_unlisted_dossier` (the sanitizer
  only: no overrides, no snapshot, no DM share), `get_gallery_map` (every ACTIVE member settlement of a shared campaign, by the
  sanitizer, whether or not that member is itself public). TO DO: each called as anon and as a non-owner, key by key.

## 11:09 UTC: H3, THE RESTING VEIL ON 300 TOWNS NOBODY EDITED (tool `c1-veil-rest.mjs`)
- 134 towns hide a house; 467 houses are hidden whole by default. SHOULD-BE-HIDDEN against IS-HIDDEN: 467 of 467 are off the
  page on master and on the cure. (I looked for this because `applyVeil` re-checks `isHideableHouse` AFTER the default
  `function` eye has deleted `tags`, `facets` and `serviceKeys`, which `facetOf` reads: a house hidden only by a DECLARED facet
  would stay on the page by name. REFUTED on births: 0 of 467. A hand-built custom house is still to try: PLAUSIBLE, master's.)
- A HIDDEN HOUSE's NAME ANYWHERE ON THE READER's PAGE AT REST (every string leaf; whole words; any case; the name and the name
  less its tier parenthesis): master 467 of 467 houses still named; the cure 13, ALL `Thieves' guild (powerful)`:
  the power `Thieves' Guild` and what names it (the named limit), and the income row `Thieves' Guild Revenue` (S1).
- THE HIDDEN HOUSE's OWN WORDS (its description, 12 characters or more) anywhere else on the page: 0 on both.
- WHAT THE CURE WITHHOLDS AT REST THAT MASTER SERVES, by path: `economicState.compound.inst.names[]` and its
  `safetyProfile` twin (467 each), 189 chains whole, 266 processor entries, 21 income rows, 5 people's `role`, 3 roster roles,
  28 tie roles, 6 levers and their 6 `stressors` twins. Nothing outside LL-7's and LL-11's own fields. Master withholds nothing
  the cure serves.
- Every hideable house OPENED by the DM: the cure equals master, 300 of 300. Nothing hidden: equal 166 of 166.

## 11:12 UTC: S1, SENT TO THE CHAIR ALONE (tool `c3-criminal-income-row.mjs`)
`src/generators/economy/economicState.js` writes ONE income row for the criminal economy and LABELS IT FROM THE CRIMINAL HOUSES
ON THE ROSTER: a guild gives `Thieves' Guild Revenue`; smuggling or fronts `Smuggling Network Revenue`; a guild and a market
`Criminal Syndicate Revenue`; else `Shadow Economy (untaxed)` or `Black Market Revenue`. Its sentence states the black-market
share (a number the default veil hides at `safetyProfile.blackMarketCapture`).

| the row, 300 unedited towns | born | master serves at rest | the cure serves at rest |
|---|---|---|---|
| `Thieves' Guild Revenue` | 2 | 2 | 2 |
| `Smuggling Network Revenue` | 26 | 26 | 9 (17 withheld: the name of a hidden `Smuggling network`) |
| `Criminal Syndicate Revenue` | 25 | 25 | 21 |
| `Black Market Revenue`, `Shadow Economy (untaxed)` | 31 | 31 | 31 |

- **r2-8279 (metropolis Eldfoss):** hidden whole: `Thieves' guild (powerful)`, `Whisper market`. No power is named Thieves'
  Guild (Military/Guard, Grand Military Council, Arcane Orders, War Council, Noble Houses, Merchant Guilds, Craft Guilds). The
  cure's reader page serves `economicState.incomeSources[3]` = `Thieves' Guild Revenue`, 10 percent, `isCriminal`. Master's page
  held five mentions of the guild; the cure removed four; this row is the one left, and `EconomicsTab.jsx` ("Income Sources")
  prints `source` (by reading; my render is to follow).
- r2-3827: the same row beside the visible power `Thieves' Guild` (the chair's LL-11 (2): not in this cure).
- WHY IT IS NOT MATCHED: Q2 (economy rows match the roster name exactly, the tier parenthesis kept).
- The other labels name no roster house; they tell a reader that crime exists (the chair's "a tell, not a secret").

## 11:16 UTC: F2, THE WORDS A DM REPLACED, STILL SERVED BY VALUE (tool `a2-by-value.mjs`; 300 towns, 42,466 edits, 36,614 generated strings)
Nothing marked: every editable field typed over by the store's road; the generated words of each then looked for in what a
non-owner is served (a leaf equal to them, 4 characters or more; or containing them, 12 or more). The same on the reader's page
at rest, on `toPublicSafe` and on the per-member reveal.

| the DM rewrote | the generated words are still at | towns of 300 (occurrences) | master / cure | printed? |
|---|---|---|---|---|
| a person's `role` | `npcs[].title` (and its roster copy) | 124 (125 + 125) | alike | YES: `npcComponents.jsx` line 329, `EngineSections.jsx` line 349, the PDF's Notable NPCs (by reading) |
| a tension's `description` | inside `history.siegeNarrative` | 34 (34) | alike | by `historyBeats.js` (by reading) |
| the pressure sentence | `powerStructure.recentConflict` | 45 | alike | named in OWNER-REQUEST.md (LL-9 (a)) |
| the phrasing / the pressure sentence | `relationships[].tension` | 42 / 22 | alike | named (LL-9 (a)) |
| a person's `personality` | `presentation.disposition` (one stock word, e.g. "cautious") | 29 (32 + 30) | alike | to check |
| a person's `role` | inside the person's own `name` ("Watch Captain …"), and so inside ties and the cast that quote the name | 63 (68) | alike | the name is the DM's to rename: not a copy |

- WHAT THE CURE DID CURE BY VALUE (master to the cure): tie roles 10,912 to 0; roster roles 2,467 to 0; roster personality
  10,074 to 0; defence descriptions 1,087 to 0; `prominentRelationship.tension` 44 to 0 (LL-9 (b)).
- THE READING: these are LL-9 (a)'s class (an edit that reaches one home; the other field has no editor). The chair ruled that
  class out of the patch AND that the account says it. `OWNER-REQUEST.md` says "two generated fields"; by execution there are
  at least four printed ones. `title` after a role rewrite is the commonest of all (41 percent of towns). Not a stopper by the
  stop rule (not a secret); the account is short.

## 11:26 to 11:43 UTC: (2)+(3) WHAT A NON-OWNER IS ANSWERED, WHOLE (tool `b1-rpc.mjs`; 10 towns, 140 rows, one shared campaign map over all 140)
Rows written BY THE PRODUCT's OWN ROUTE AS THE OWNER (role authenticated, through row level security: the insert, the gallery
update that `lib/gallery.js :: updateGalleryMetadata` sends, `publish_settlement`, `share_settlement_unlisted`), in the shapes
master's client stores today, with sentinels in every DM-only place (notes, hooks, compass, AI blobs, seed, `version_history`,
the event log). Read three times: on 203, after the cure's 204 AS A FILE on the live rows, after the optional backfill.

| the row (10 of each) | answer to anon | 203: originalValue / marks / `secret` keys / DM sentinels | after 204 |
|---|---|---|---|
| A live share; B pre-veil share; J narrated share (base `ai_data.aiSettlement`); K importable | `get_gallery_dossier.data` | 551 / 1,121 / 0 / 0 | 0 / 0 / 0 / 0; 1,034 entries all bare |
| C a public frozen copy stored by master; K | `.gallery_member_overrides` | 551 / 1,121 / 0 / 0 | 0 / 0 / 0 / 0 |
| **D a DM-wide frozen copy, the switch turned OFF by master's own save** | `.gallery_member_overrides` | **1,098 / 1,979 / 208 / 580** (and 208 typed secrets and goals; 130 keys off the allow-list) | **0 / 0 / 0 / 0**, 1,034 entries bare |
| F, G, H one person revealed per member (live; in a public copy; in a DM-wide copy with the switch off) | both columns | 591 / 1,195 / 10 / 30 | 0 / 0 / 10 / 30: the ONE person revealed on purpose (his secret, goal, hooks), his ledger bare |
| E, I, L the owner's DM share | both columns, the import | whole | whole, as stored (by rule) |
| K a premium non-owner's import | `import_gallery_dossier.data` | 551 / 1,121 | 0 / 0 |
| M the party link | `get_unlisted_dossier` | 551 / 1,121 | 0 / 0 |
| every row, as a member of the shared campaign (a PRIVATE row among them) | `get_gallery_map.members[].settlement` | 7,163 / 14,573 | 0 / 0; 13,442 entries bare |

- THE NEGATIVE CONTROL IS THE LEAK ITSELF: on 203, by the product's own route, row D answers anon with the whole DM view.
- AFTER 204 THE SQL EQUALS THE CURE's CLIENT ON EVERY ROW: `data` = `toPublicSafe(base, { memberOverrides })` 10 of 10 on each of
  nine non-DM variants; the overrides column = `clampHeldSnapshot(stored, false)` 10 of 10 on each; the DM share's overrides as
  stored 30 of 30; the party link = `toPublicSafe` 10 of 10; map members = `toPublicSafe(the row's data)` 140 of 140.
- A signed-in NON-OWNER is answered exactly as anon (40 of 40). A FREE non-owner and anon get no import row. THE TABLE ITSELF
  under default privileges: 0 rows to anon and to a non-owner, every row.
- Every other column of `get_gallery_dossier`: no mark, no sentinel. The map's `chronicle` carries the event log's
  `narrativeSummary` (the public chronicle's own line) and none of the planted `dmNote`, `event.secret`, `event.title`.
- THE BACKFILL (its two statements parsed out of its file): before, `snapshots_to_rewrite` 50 and `public_dm_wide_snapshots` 20
  (exactly rows D and H); it rewrites 50 rows (C, D, G, H, K); `updated_at` moves on those 50; no other column moves; after,
  0 and 0; a second run rewrites 0. At rest afterwards: no original, no secret but the revealed person's (G, H); E untouched.
- ONE THING FOUND BY THE WAY, master's, NOT the cure's: on the owner's DM share the server's `_gallery_dm_full_json` still
  answers `dmLayer` and `decrees` (the settlement editor's working state), which the client's `full: true` strips.

## 11:43 UTC: (5) 204's OWN @rollback NOTE, EXECUTED (tool `b3-reversal.mjs`)
To the letter on master's chain: the three `create or replace function` statements taken verbatim out of master's 189, 093 and
147, then the seven helpers dropped. THE CATALOGUE IS THEN THE CATALOGUE AT 203 in every function (body, config, definer,
volatility, access list) BUT TWO COMMENTS: `comment on function` of the sanitizer and of `get_gallery_dossier` stay 204's
text and then describe a cure that is gone. The answers are 203's again (the original and the frozen secret return). THE
WRONG ORDER (the helpers dropped first): Postgres lets the drops through and every gallery read then fails
(`function public._gallery_carry_canonical_words(jsonb, jsonb) does not exist`): the note says "then", rightly; it could say
"in that order". **The wave's account (6w) is TRUE and the note is RIGHT.** Two small things unsaid: the two comments, and
that `_gallery_apply_member_overrides` gains a pinned search_path (093's had none; re-applying 093 restores none).

## 11:30 UTC: (1) EVERY ROAD BY WHICH THE SCREEN WRITES A FROZEN COPY (tool `screen-roads.test.jsx`, run in scratch copies of both trees; the real `ShareToGallery.jsx` and the real hook)

| road (11 of 11 recorded on each tree) | master sends | the cure sends |
|---|---|---|
| R1 curate "Done"; the row's switch off; a DM-wide copy held | the copy as held: 2 secrets | CLAMPED: 0 secrets; `at` kept; the frozen town, not today's |
| R2 the switch turned off in the dialog (not saved), then Done | 2 secrets | 0 (the switch itself is not written by this road) |
| R3 the switch turned on (not saved), then Done; a public copy held | as held | as held |
| **R4 the switch turned ON (not saved), then "Refresh snapshot now"** | a DM-WIDE copy of today's town; the switch NOT written | **THE SAME: 2 secrets stored under a row whose switch is off** |
| R5 … then off again and "Save gallery details" | 2 secrets, switch false (THE LEAK) | 0 |
| R6 the switch off, Refresh | a public copy of today | the same |
| R7 mode to live, then back to snapshot | no copy; a public copy of today | the same |
| R8 the switch off + Save details, then Done in the same dialog | 2, then 2 | 0, then 0 |
| R9 Save details on a mount with a thin town record | 2 | 0, from the held copy |
| R10 Done with one person revealed per member | 2 | 1 (the revealed person) |
| R11 the first export with the switch on | DM-wide, switch true | the same |

- **THE CURATE "DONE" ROAD THROUGH THE HOOK IS RIGHT** (R1, R2, R8, R10). No test of the builder drives it (see the mutants).
- **R4 IS A ROAD THAT STILL STORES A DM-WIDE COPY UNDER A SWITCH THAT IS OFF**, on the cure as on master: the box ticked and not
  saved, then Refresh (or the mode back to snapshot): `useGalleryShareControls.js :: modeRecord` freezes with the DIALOG's
  switch and `persistShare` writes the copy at once without the switch. After 204 no reader is answered it (row D above is
  this state). Before 204 (the window between the owner's steps 3 and 4) anon is. The backfill's second count will find such
  rows again after it has run. Not a stopper; to be said; the line's cure is to freeze with the row's saved switch.

## 11:43 to 11:46 UTC: (2) THE SQL TWIN AGAINST THE CLIENT ON SHAPES NOBODY BIRTHED (tool `b2-hostile.mjs`; 1,200 seeded hostile records and 1,200 hostile overrides)
No ledger, half a ledger, a ledger that is not a record, odd ledger paths, second homes with no twin or two, numeric ids, people
with no name, lists where a record should be, `stress` and `stressors` in either shape, the root ledger, a roster under
`powerStructure`. Every ORIGINAL is marked and every DM-only word is marked, so the first judgement needs no twin.
- **ABSOLUTE: no DM-only word in either answer (0 and 0); no ledger entry other than `{}` in either (0 and 0).**
- ORIGINALS LEFT, and ALL of them in three shapes the carry does not know, on BOTH twins alike:
  A the roster under `powerStructure.factions[].members[]` (the arm the builder dropped): 616 SQL, 532 client;
  B `defenseProfile.institutions` as a LIST: 202 / 177; C a defence bucket as a RECORD: 17 / 14. In every home the carry
  does know (the defence buckets, `factions[].members[]`, the ties, `stressors`, LL-9 (b)): 0.
- THE TWO ANSWERS, whole document: equal 519, differ 506, the client throws on 175 (a null among `npcs`: master's client too).
  EVERY difference is one of three kinds: (1) a ledger path that is a JS prototype name (`constructor`, `toString`): the
  client keeps a bare `{}` for it (and the card's `_authored`), the SQL drops it (`publicSafe.js :: valueAtPath` reads an
  inherited property): NEW with the cure, harmless, no product path writes such a key; (2) `npcs` a RECORD: the client serves
  it without the allow-list, the SQL empties it: master alike; (3) a person with no name and no role: the client drops him,
  the SQL keeps him: master alike.
- THE SNAPSHOT READ on hostile overrides: equal to `clampHeldSnapshot` 1,006, differ 152 (the three kinds above), SQL throws 0.
  What the read returns AS STORED under a switch that is not on: a top-level key other than `$veil`, `$veil` as a list, a
  snapshot that is a list or a string. `lib/gallery.js :: clampMemberOverrides` lets the product write none of them.

## 11:46 to 11:48 UTC: (2) TRUE LEGACY SAVES (tool `a3-legacy.mjs`)
Four HISTORICAL generators of master, each in a scratch worktree of its commit (cfb39fb76 of 2026-05-19, two days after the
gallery's first migration; 83c3d9985 of 06-17; d024286ee of 07-05; 81f1cd963 of 10-17), 24 births each by that generator.
- THE SHAPE, all four: every person has an id; every roster copy has a person's id; every tie has both ids; **no roster under
  `powerStructure.factions[].members` (0 of 96 towns)**; `defenseProfile.institutions` is a record of lists; `schemaVersion` 1.
- UNEDITED: the cure = master byte for byte, 96 of 96. EDITED by today's store road: 0 originalValue, 0 marks anywhere on
  `toPublicSafe`, the reader's page at rest and the per-member reveal; the SQL sanitizer the same. SQL = client 192 of 192.
**So the cure loses nothing on an old town, and nothing an old generator wrote escapes it.**

## 11:49 UTC: (4) THE BUILDER's TWO CALLS, SETTLED (tools `d1-shape-counts.mjs`, the gate itself)
- **(i) THE DEFENCE COPY's NAME THROUGH `field(copy, 'name')`: A FALSE POSITIVE, NOT A DEAD READ.** In a scratch copy with the
  direct read restored, `node scripts/check-observed-shape-readers.mjs` exits 1 with "NEW name on defenseProfile, 1 read(s)":
  it grounds the receiver `copy` as the `defenseProfile` RECORD, which has no `name`. The receiver is a house filed in a
  defence bucket: on 300 births 1,087 of 1,087 such records carry a name, all 1,087 are the very object of `institutions[]`,
  and each name answers to exactly one house (no town has two houses of one name). As built the gate exits 0. The read was
  routed round the detector (the helper hides it), and the commit says so; the register's only door (the explained-writer
  bank) is for a writer the corpus never runs, which is not this case. No weight on the cure. FOR THE LINE: the detector's
  grounding of an element of `defenseProfile.institutions.<bucket>[]`.
- **(ii) THE DROPPED `powerStructure.factions[].members` ARM: ACCEPTABLE, AND IT SHOULD BE SAID.** No generator since the
  gallery opened writes that home: 0 of 96 legacy towns, 0 of 1,544 powers on 300 of today's. On a hand-built record that
  has it both twins serve its stale role and personality (b2, class A). The veil's own card list
  (`galleryVeil.js :: CARD_KINDS.npc.lists`) and the NPC allow-list still name that home: the cure is not of one mind
  about it. It departs from the letter of PATCH 4's ruling (both rosters) and of LL-10 ("always").
- (iii) P6-V11 against M29: after the mutants and my closed-eye walk (below).

## 11:53 to 12:00 UTC: (8) LL-7 (5) RE-MEASURED; (1) THE IMPORT; THE TWO MIXED WINDOWS (tools `c4-rename-then-hide.mjs`, `c5-import-and-windows.mjs`)
- **CAN A DM RENAME A HOUSE ON PRODUCTION? NO.** `src/domain/institutionRename.js` (the cascade) has NO caller outside its own
  module on master or on the cure (a walk of `src/`); the names editor renames people and powers
  (`SettlementDetailEditNames.jsx`); nothing in the store or the components assigns a house's name. The owner's "named
  limit 2" describes what his site cannot do today (the line's editor can).
- BY THAT CASCADE all the same (467 houses hidden whole on 300 births, each renamed, still hidden 467 of 467): the BORN name
  is left on the cure's reader page for 467 of 467 (the builder: 444 of 456): `economicState.compound.inst.names[]` and its
  `safetyProfile` twin (496 each), 4 chain processor entries (master 276), and for 23 houses a PRINTED income row (`source`
  19, `desc` 4; the builder: 18 and 2). THE NEW NAME is served nowhere on the cure (master: 34 chain labels, 12 levers).
- THE IMPORT ON THE CURE (48 edited towns, 4,446 served entries): each entry of the importer's copy is
  `{ value, originalValue }` = its field, 4,446 of 4,446; Revert keeps the field 4,446 (destroys 0); no original; an unedited
  record comes back the very object 48 of 48; the DM share imports as on master 48 of 48; re-shared by the importer, bare.
- THE TWO READERS with VALID lines (1,797 houses spoken for, 25 casts): the cure's `houseBacksOf` and `effectiveCastOf` on
  the cure's served record = master's on master's, 48 of 48 each; on the owner's record 48 of 48.
- **NEW SERVER, OLD CLIENT (the migration before the site, or a tab left open):** master's `houseBacksOf` moves in 48 of 48
  towns and its `effectiveCastOf` in 25 of 25 (a bare record has no `value`), and an importer's Revert WIPES THE FIELD on
  4,446 of 4,446 entries. **OLD SERVER, NEW CLIENT (the site first, as the note orders):** the reader's page is clean at
  once (0 originals), the wire, the import (2,376 originals in 48 towns), the map and row D leak as today until step 4.
  So the note's order is the right one AND IT IS LOAD-BEARING: the note should say "never step 4 before step 3".

## FOUND BY READING THE CURE's CHANGES TO EXISTING TESTS: TWO REGISTER MOVES THE BUILDER's RECORD DOES NOT NAME
- `tests/lint/ruinFilterRoster.walker.test.js`: a NEW exemption row (`publicSafe.js`, "name-lookup") and its pin 99 to 100.
  Its two neighbours in that list say "RULED EXEMPT BY THE CHAIR". The reason given is true (`carryCanonicalWords` reads
  `served.institutions` to match a copy by name; it credits nothing). `STATE.md` names the wiring census, the writer reach,
  the lighting census and the one `labelJoins` site; not this.
- `scripts/mutation-coverage-manifest.json`: a rationale row exempts the cure's three test files from the mutation sweep on
  the strength of the builder's own battery. True only as far as that battery is (see the mutants).
- Shrinks, in the right direction: `get_gallery_dossier` leaves the unpinned-search_path baseline. No assertion of an existing
  test is loosened that I can find (the migration-train pins move 203 to 204 and 82 to 83; the sanitizer loaders load the helpers).

## THE CHAIR's 2cea0bf04 (THE EDGE BUNDLES), SO FAR BY READING
The diff of the three bundles is the source-hash header in each and `var SEED_ENTROPY_LEN = 6` to `13` in two; in the bundles
that constant feeds `SEED_SUFFIX_LEN` and nothing reads either (by grep): the deployed functions behave the same with the old
copy or the new, so the note's "changes nothing a user can see" is true. R24k 4a (the tenth chair) is about the line's end;
the twelfth chair had ruled this rebuild "the landing's step, the owner's". TO DO: the four bundle test files.

## 12:10 UTC: F3, A HOUSE HIDDEN WHOLE ONLY BY A DECLARED FACET IS SHOWN CLOSED ON THE SCREEN AND SERVED BY NAME (master and the cure alike; sent to the chair 12:13; tool `c6-custom-facet-house.mjs`)
`galleryVeil.js :: applyVeil` decides which houses go whole BEFORE the card loop (`goneIds`), removes them AFTER it, and asks
`isHideableHouse` AGAIN at the removal (master line 726; the cure lines 771 and 775). The default set closes the `function`
eye of every hideable house, and that eye deletes `tags`, `facets` and `serviceKeys`: the fields two of the three tests of
`isHideableHouse` read. A BORN house stays hideable by its criminal category (c1: 467 of 467 gone; every catalog row that
declares a facet is `priorityCategory: 'criminal'` or sits in the criminal category). A CUSTOM institution has a free
category and free tags (`schema/custom-content.manifest.json`: `tags` a string list, 160 characters an item, no charset
rule enforced), and `assembleInstitutions.js` materializes it with its tags as typed. `clandestineFacet.js` documents the
declaration for customs: the tag `facet:institutionFunction:clandestine`, or the catalog's kind `facet:clandestine:…`.

| the house, added to 12 births in the materialized shape, category Economy | card in the default set | the curate eye shows closed | on the reader's page at rest, master / cure | its description served |
|---|---|---|---|---|
| tag `facet:clandestine:clandestine` | 12 | 12 | **12 / 12** | 0 |
| tag `facet:institutionFunction:clandestine` | 12 | 12 | **12 / 12** | 0 |
| `facets: { clandestine: 'clandestine' }` | 12 | 12 | **12 / 12** | 0 |
| category `Criminal` (the control) | 12 | 12 | 0 / 0 | 0 |

Served of it: `{ category, name, required, isCustom, source, localUid, customDefinitionCategory }`: its name and that it
exists; its description and tags are gone. LL-7 and LL-11 pass it by as well (the same re-check feeds `hiddenHouses`).
NOT the cure's (the cure keeps master's order), NOT a ledger; no birth makes one; no screen of the product suggests the tag.
Whether a live town holds one is the owner's query (a public row whose `data->'institutions'` holds a tag `facet:clandestine%`
or `facet:institutionFunction:clandestine`). The line's cure is one word wide: remove by `goneIds` alone (the class was
decided before the eyes acted). My lean, sent: for the line, and one line in the owner's "not cured".
