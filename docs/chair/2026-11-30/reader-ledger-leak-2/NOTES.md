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

## THE BUILDER's CALLS, SO FAR BY READING (to be settled by runs)
- **The defence copy's name through `field(copy, 'name')`** (89225090c): the observed-shape gate grounds a receiver by a NAME
  PRIOR and reports a read whose key no run of the corpus shows. The bucket holds the house record itself at birth, so the key
  IS written. TO DO: restore the direct read in a scratch copy and read the gate's own report; count copies carrying a name.
- **The dropped `powerStructure.factions[].members` arm:** the ruling of PATCH 4 names both rosters; the veil's own card list
  (`CARD_KINDS.npc.lists`) and the NPC allow-list both still treat that home as possible; the carry no longer does. Fail-open
  on a shape no CURRENT generator writes. TO DO: births (expected 0); a hand-built record through both twins.
- **P6-V11 against M29:** this build's LL-8 is a fixed list of five paths (`veilWithheld.js :: COMPOSED_FIELDS`), not patch 6's
  walk, so "a row of a derived list" has no LL-8 counterpart here; M29 is LL-7's list row. TO DO: my own no-plant walk of every
  curate address closed alone (is any field outside the five holding hidden words?).
- **The chair's 2cea0bf04 (the edge bundles):** the diff of the three bundles is the source-hash header in each and
  `var SEED_ENTROPY_LEN = 6` to `13` in two; in the bundles that constant feeds `SEED_SUFFIX_LEN` and nothing reads either
  (by grep): the deployed functions behave the same with the old copy or the new. TO DO: the four bundle test files.
