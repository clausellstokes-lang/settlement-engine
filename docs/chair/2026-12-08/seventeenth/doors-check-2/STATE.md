# DOORS CHECK 2 — STATE (closed: `DC2 AMEND`)

Reader seat of the seventeenth chair. Read at the join `1aeee92d6a89164e7519ff5687c34e28f90cf152`
(`git rev-parse HEAD` at the start), against the doors' base `d7cff3c6d4`. Started 17:25 UTC, closed
about 18:35 UTC, 2026-12-08 (every hour from `date -u`). No source and no test changed. CONFIRMED means
executed by this seat; READ means read in the code, not run.

## The words

| guarantee | word | in one line |
|---|---|---|
| 1. Nothing stored is touched | **DC2 AMEND** | Every executed part stands; the wording must except the take-down's confirmed act, and "nothing is added later" holds for the record, not for what a town shows. |
| 2. The draw | **DC2 AMEND** | Birth and whole-town re-roll stand byte for byte, closed and opened; seven readers the walker classes DISPLAY draw on the live library for what a town shows. |
| 3. The take-down on the Account page | **DC2 STANDS** | Chain, component, diff and the build's own module list all hold. |
| 4. The walkers and pins at full strength | **DC2 AMEND** | Every arm reds on its plain fault and the build carries no opener; 19 plants written in habitual forms are not seen. |
| The measure | figures below | Nothing ruled. |

## 1. Nothing stored is touched — DC2 AMEND

What stands (CONFIRMED):
- A recorded browser session on each tree (dev server in the e2e local-data mode, where auth, saves, the
  library and campaigns live in the browser's own storage, so the storage is the backend double), from
  one seeded account (premium; one library institution; one campaign; the switch on; a stored patron):
  26 routes on each, 133 controls clicked on the base and 87 on the join (the Gallery stopped at its
  150 s budget on both). Every write to localStorage, sessionStorage, IndexedDB and cookies recorded by
  key and by JSON shape; every non-asset request recorded.
  - The join made NO write to a key the base did not write, and no new persisted field. One join write
    differs in shape from every base write: the same blob (`settlementforge`) with its per-dial
    `configExplicitFields` map empty at that moment (which dials the crawl had touched); the projection's
    code is unchanged since the base (`git diff` of `persistProjection.js`, `persistMerge.js`, `saves.js`,
    the local library ledger and the campaign store is empty).
  - Requests: no join-only request (35 on the join, 37 on the base).
  - The base made five writes the join does not (the Realm's tour flag and map state, a sample fork's
    marker, a preset, a command receipt from the open custom content page): each is a closed page's.
  - Stored values on the join, before against after the whole session: the switch (census row 12) and the
    stored patron byte-equal; the library and its ledger byte-equal; the campaign's pin (its
    `contentBinding`) byte-equal (the one change in that key is the UI's own `collapsed` flag, clicked by
    the crawl, the same on the base).
  - Census row 23: its stored value does not exist on either tree. The section reads `productPrefs` and
    calls `setProductPref`, and the store defines neither, at the base and at the join (not a door's
    doing; READ and CONFIRMED in the seed run: `setProductPref is not a function`).
- Saves, both ways (CONFIRMED, through the app's own `saves.list()` on the dev servers): a save written
  on the join with the doors closed reads back byte-equal with the doors opened (the e2e double's own
  technique) and closed; a save written on the base (it carries the stored patron) reads back byte-equal
  on the join with the doors closed, the patron kept.
- A town made while the custom content page is closed, when the page reopens: its record holds the
  vanilla stamp (`system:vanilla`, standalone, no materialized definition), no patron and no custom
  definition, and nothing is added to the RECORD (the save above, read with the doors opened). Its
  config echoes the account's stored switch (`useCustomContent: true` where it was set).

What must change, as a guarantee:
- (a) The take-down's revoke (`revoke_map_unlisted`) is a write no base session can make (no client of
  it at the base; the base had `unpublish_map` only). It is the act W-140 (B) orders, made only on a
  person's confirmed choice. The guarantee should say: no write but the take-down's confirmed act.
- (b) "Nothing is added to it later in silence" holds for what the town stores, not for what it shows:
  one place where the closed page's content still reaches what a town shows was found by execution
  (guarantee 2) and SENT TO THE CHAIR BY MESSAGE.
- Not a door's doing, named once (prompt point 5): no write or shape differed by a non-doors lane's commit.

## 2. The draw — DC2 AMEND

What stands (CONFIRMED, my own accounts and seeds, through the REAL store's `generateSettlement`, a birth
then a whole-town re-roll; seeds `dc2-weir-0417` and `dc2-ashford-88`, tiers city and village; nine
account states: nothing held with the switch unset, on, off; a library and reviewed environment with
tunables, with the switch on, unset, off; with a stored patron (switch on, unset); with an active
campaign pinned to content; 88 towns per mode, three modes):
- Controls: the same state run twice is byte-equal in every mode (6 controls, 48 towns): no volatile field.
- Closed: a library and the switch on or unset gives the town an account holding nothing gives, byte for
  byte, the vanilla stamp included (5 comparisons × 8, all equal); the stored patron is not given; the
  campaign's pin is not read; the switch off answers as on the base (8 of 8 equal to the base); an
  account holding nothing answers as on the base.
- Opened (the shared double opens custom content only): all nine states equal the base, byte for byte
  (9 × 8). Anti-vacuity: on the base the library, the patron and the pin each change the town.
- The stored switch, library, environment, pins and patron byte-equal before and after every run (264
  of 264).
- The pickers after generation: the builders' tests by name, 10 files, 58 of 58 green at the join (the
  composer's offers, the closeout's patron, the switch, the deity panel, the Place in Region card, the
  apply flow, the runtime, the entries, the remote, the readers' walker).
- The readers' walker: a new reader reds it (plain form), and the classes CLOSED and MEASURED are right
  (every CLOSED reader mounts only behind a door: READ).

What must change, as a guarantee:
- (a) The byte-for-byte clause should name the stored switch: a town's config echoes it, so an account
  with the switch set on and one holding nothing with the switch unset differ in that one key
  (`config.useCustomContent`, `_config.useCustomContent`), at the base too.
- (b) Seven readers the walker classes DISPLAY draw on the account's live library for what a town
  shows, asking no door and no switch (CONFIRMED by execution on a town made with the page closed).
  Which, and how: SENT TO THE CHAIR BY MESSAGE. The guarantee should hold that no open page shows a
  custom thing as a town's own that the town does not carry, or the chair rules that display as DISPLAY
  and the walker says so.

## 3. The take-down on the Account page — DC2 STANDS

- The chain (CONFIRMED, my own scenario in pglite on the lane's own boot, each function as its latest
  definition stands: 168, 059, 148; and 212's guard on server-owned columns added and executed): two
  persons and a visitor; one person's campaign party link, its map both listed and linked, the other
  person's map listed and linked. The other person and the visitor are refused by both functions and
  nothing of the first person's changes; each sees none of the first person's shares. The owner's revoke
  makes the party link resolve to nothing and leaves the row private (not listed, no slug), its name and
  map data kept; the owner's unlisting removes the gallery listing and leaves that row's link standing
  until its own revoke; the other person's shares untouched. Every definition of the six functions was
  searched across all migrations: none is redefined after 168; 171's moderation trigger is READ, not run.
- No migration and no server function was written for it: `git diff d7cff3c6d4 HEAD -- supabase/` is empty.
- The section: the builders' tests by name, 3 files, 23 of 23 green. READ: the calls it imports are the
  listing and revoking ones only; the unlisting call is imported when a removal is first confirmed, inside
  the act's own try, so a failed import says the existing failure sentence and calls nothing (T-14, T-23:
  stand); no rotate or share call anywhere in it.
- The Account page loads none of the gallery's reading closure (CONFIRMED on the build's own module list,
  source maps of a production build): the Account page's chunk's static closure is 40 chunks and none
  holds `src/lib/gallery.js` (one chunk holds it in the whole build); opening `/account` fetches no chunk
  that holds it.

## 4. The walkers and pins — DC2 AMEND

- 54 plants in a plant worktree outside the checkout, each restored byte for byte (sha256 equal, 54 of
  54; the plant tree clean after). By walker: sites 14, mounts 17, the registry's door tests 5, the draw
  helper's tests 4, the readers' walker 14.
- Arms: 28 plants of a plain fault, one per arm or more; 27 red. The one not seen is a purity plant of
  the mounts walker (the registry reading a stored value by a global the arm does not name).
- Forms (W-124 points 1 and 2, one plant per form per walker): 26 plants, 8 seen, 18 not seen (sites 7 of
  10 not seen, mounts 6 of 7, readers 5 of 9). The forms not seen, and the purity plant: SENT TO THE
  CHAIR BY MESSAGE. The plant runner stays in scratch (it is the recipe).
- The guarantee as it should stand: the three walkers read code as the engine reads it and follow a name
  through the habitual forms (W-124's rule, ruled for every walker of this kind); the purity arm names
  every global that holds a stored value or an address.
- Nothing a production build carries opens a door (CONFIRMED on the build's own module list, 2,814 source
  modules): no source path under `tests/` or `e2e/` and none named `openDoors`; the registry sits in the
  entry chunk as a leaf and reads nothing (READ).
- The door's stylesheet as it stands: `src/styles/underDevelopment.css`, 596 bytes of source, built as
  one CSS file of 57 raw / 69 gzip / 59 Brotli with the door's lazy chunk, off first paint. It is leaving
  (the owner's square panel, 2026-12-08).

## THE MEASURE (nothing ruled)

A production build of the join (`vite build --sourcemap`, the project's own config), each chunk's bytes
attributed to its source modules by its source map. Raw is the file without its source-map line; gzip at
level 9; Brotli at quality 11. A closed feature's code = the mounts walker's own list of the closed
features' files, plus the custom content page's own files (the readers' walker's CLOSED class, its domain
code excluded). The fetch log: each page opened fresh in a production preview, at rest and on a click.

| what | chunks | raw | gzip | Brotli | closed code in them |
|---|---|---|---|---|---|
| first paint (index.html's script, preloads, CSS) | 9 JS + 1 CSS | 1,221,314 + 19,742 | 390,800 + 4,986 | 327,432 + 4,417 | 0 B |
| the whole build | 627 JS | 26,714,629 | | | 558,346 B |
| chunks holding closed code, whole | 53 | 955,212 | 326,359 | 282,084 | realm 420,424; custom content 94,494; share campaign 25,020; share maps 18,408 |
| landing, at rest | 0 | | | | |
| Gallery, at rest (a click on Maps or Campaigns fetches nothing more) | 1 (GalleryPage) | 91,951 | 26,730 | 22,363 | 34,158 B (both share tabs) |
| Compendium, and its custom content address, at rest | 2 (CompendiumPanel, ContentSampleReceipt) | 166,420 | 50,068 | 42,337 | 75,863 B (custom content) |
| Library, at rest | 2 (heraldRegister, useRealmInspector) | 12,210 | 5,072 | 4,516 | 8,600 B (realm) |
| Realm and Map (the door), Account | 0 | | | | |

What the closed features' code costs first paint: nothing (0 bytes in the first-paint chunks). What it
costs an open page: the Gallery and the Compendium fetch their closed tabs' code with the page's own
chunk at rest; the Library fetches two small realm chunks.

## METHOD AND COUNTS

- Setup per COMMON-FOURTEENTH point 4; the chair's record read in a worktree outside the tree; three run
  worktrees outside the checkout (`dc2-join`, `dc2-base`, `dc2-plant`), node_modules shared (the lock is
  the same at both shas).
- Runs: the draw harness 3 runs (264 towns); a display check 1; the builders' test files by name 13
  files (81 tests); the pglite chain scenario 1; plants 54 walker runs; browser: a seed, two sessions,
  four save reads; one production build; one fetch log of 10 page opens. No whole directory, no size gate,
  no hosted database, never the `supabase` command.
- Tools under `tools/` (each states its command): `draw.dc2.harness.js` (copy to `tests/dc2/draw.dc2.test.js`
  in a run worktree; `DC2_MODE=closed|opened|base DC2_OUT=<file> npx vitest run tests/dc2/draw.dc2.test.js`),
  `drawCompare.mjs`, `storeSession.cjs`, `sessionCompare.mjs`, `saveLoad.cjs`, `shareEnd.dc2.harness.js`
  (copy into `tests/dc2/` the same way; `DC2_OUT3=<file>`), `buildMeasure.mjs`, `fetchLog.cjs`,
  `fetchCross.mjs`. In scratch only, by rule 13: the plant runner and the display check.

## RULINGS JUDGED

- T-14 and T-23 (the lazy import, the failure sentence): stand. T-17, T-24, T-26: not contradicted by
  anything run here. W-144's "neither side stamps" for the switch off: CONFIRMED.
- W-136 (A), W-144: the "byte for byte" wording needs the stored switch named (2 (a)).
- W-161, accepting the readers' walker's four classes: wrong for seven DISPLAY rows (2 (b), by message).
- W-127 ruling 1 as this read states it: needs the take-down's exception (1 (a)).
- The doors' walkers were accepted (W-136, W-137, W-150, W-161) without W-124's walkers' rule being
  planted against them; on these plants they do not meet it (4).

## RUN TIMES (for a successor re-running any part; this container, 4 cores)

The draw harness about 25 s per mode (three modes); the builders' test files by name under 1 min; the
pglite chain scenario under 1 min; the 54 plants about 6 min in all; the browser seed about 1 min; each
recorded session about 10 min (26 routes, 150 s budget a route); each save write or read about 30 s;
the production build with source maps 63 s and its analysis about 1 min; the fetch log about 2 min; the
push hook (type ratchet and lint) about 4 min.

## RESUME

Nothing is NOT READ: all four guarantees and the measure were read by execution before the chair's
close order of 18:25 UTC reached this seat (it arrived at 18:33, after the report was sent). Re-run any
part with the tools above at `1aeee92d6a`.
