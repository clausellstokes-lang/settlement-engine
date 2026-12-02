# The ledger-leak cure: what only you can do, in order

**From:** the ledger-leak rebuild (branch `lane/ledger-leak-rebuild-2026-11-30`, cut from master `db832c89`).
**What it fixes:** on the site today, words a DM replaced or hid can still be read by people who should not see them.
Players and gallery visitors can read the original text a DM typed over, and the time it was changed. They can read
a hidden house's name in the economy, and the criminal income line that is named after a hidden house (for example
"Thieves' Guild Revenue" when the thieves' guild is hidden). And after "Reveal DM-private content" has been switched on and then off, the
whole DM view of a frozen gallery copy is still sent to anyone. The cure is built, tested and committed on this
branch. Nothing has been merged, deployed or run against your database.

> **READ FIRST: ONE COMMIT OF THIS CURE GOES AGAINST YOUR OWN RULE X-21, ON PURPOSE (6h).** Your rule, in the code's
> words: "no defaults are imposed on a page the owner already published". So a gallery share made before the veil
> existed hides nothing by default on the public gallery page, until its DM opens Manage and saves. 6h does the
> opposite on two other pages, the **party link** and a settlement opened from a **shared campaign map**: there the
> houses a town hides by default (criminal houses and other secret houses) are now hidden, **including on links and
> maps shared before the veil existed**. The database cannot tell those two pages what a DM chose, so they can only
> show the default.
> **Why the chair recommends it anyway:** a campaign map's towns are public shares whose own curate screen already
> shows those houses closed; a DM who hid nothing by hand was showing his players the thieves' guild without knowing
> it; hiding errs on the safe side.
> **What a DM loses:** until the later share-veil work, he has no way to show such a house to his players on those
> two pages (he can still publish the town to the gallery and open the house there).
> **How to drop it:** see "IF YOU WANT TO DROP 6h" below (it is not one revert alone).

## The steps, in order

> **WARNING: do not deploy the site without the database migration (step 4), and do not leave a gap between
> them.** Some gallery copies stored today hold the whole DM view (secrets, people's goals) under a row whose
> "Reveal DM-private content" switch is off. Two roads made them: a copy frozen while the switch was on and then
> switched off, and (until 6e) a "Refresh snapshot now" pressed after ticking the switch without saving it. The
> new site no longer makes such copies, but it cannot change the ones already stored: only migration 204 does,
> by cleaning every copy as it is read. A site deployed WITHOUT 204 leaves those stored copies readable by anyone
> who calls the gallery database function. Step 4 must not be skipped or delayed.

> **THE ORDER: THE SITE FIRST (step 3), THEN MIGRATION 204 (step 4), BACK TO BACK. NEVER THE REVERSE.**
> Why: the NEW site on the OLD database functions is never worse than today. The OLD site on the NEW functions
> cannot read the bare edit records 204 serves, so it prints the ENGINE's words where the DM typed his own: the
> "backed by" line (48 of 48 test towns that had one), the crisis cast (25 of 25), and an importer's "Revert" wipes an
> imported edited field (4,446 of 4,446). Nothing leaks in that state; it reads wrong. A browser tab left open from
> before the deploy is the old site: it may show those lines wrong until it is reloaded. This window is NAMED, NOT
> CURED (the reader tried three record shapes; the only one that helps an old tab puts the replaced words back on
> every channel). The backfill (step 6) changes nothing a reader sees.

> **DO NOT PUSH MASTER FROM A LOCAL CHECKOUT THROUGH ITS PRE-PUSH HOOK until pull request #74 is merged.** That hook
> runs the whole test suite inside the hook, and some fixture tests then write into the real repository (it happened
> to the chair on 2026-11-30). Merging with the pull request's button is not affected.

1. **Merge the branch into master.** HOW: no pull request exists for this branch yet (the chair opens none unasked).
   Open a pull request from `lane/ledger-leak-rebuild-2026-11-30` into `master` on GitHub and press Merge, or tell the
   chair to open it for you to merge. Use the same door (a pull request and its Merge button) for step 4's follow-up
   commit. Its commits, oldest first:
   unit 6 (the cure), its follow-up fix, three register refreshes (each by its own script), 6c (one more kind of
   economy line hidden), its census refresh, 7a (longer random seeds), the measure, the edge-bundle rebuild, 6w and 6p
   (the migration train and a test helper), 6d (the criminal income line named after a hidden house), 6e (a snapshot
   refresh freezes by the switch you saved), 6g (a house you declared secret by its own tags is hidden whole too),
   6h (the party link and the shared campaign map hide what the gallery hides by default; see "WHAT YOUR PLAYERS SEE
   CHANGES" below), 6i (no criminal income line at rest), 6m (the curate "Done" button clamps by the switch you saved;
   tests), 6k (the cure's bytes moved off the first page load), 6n (the public chronicle, in two commits: the gallery
   page, then the campaign map's page), 6f (this note), and 6s (size limits re-recorded; see "THIS CURE MAKES THE
   SITE SLIGHTLY LARGER" below), each with its register refreshes.
   **No unit can simply be left out any more.** Each later unit is built on the earlier ones (6d to 6n change the same
   files as 6c), and the edge-bundle rebuild carries 7a's seed code, so leaving out 7a also means rebuilding the three
   AI bundles. If you want a unit out, ask the chair for that cut; do not revert it by hand. The one unit with a tested
   way out is 6h, below.
   What the units do, in numbers: without 6c, 9 economy lines in 272 test towns still point at a hidden house. With 6d
   and 6i, at rest a shared page shows NO criminal income line at all (see "WHAT 6d, 6e, 6g, 6i, 6m AND 6n CHANGE").

2. **Before you deploy, count what is stored today.** Run these four read-only queries on the production database
   (the Supabase SQL editor is fine). Write the four numbers down.

   ```sql
   -- All four queries were RUN AS WRITTEN HERE (parsed out of this file) under PGlite on the whole migration chain,
   -- over rows of the shapes production holds (tools/owner-queries.mjs, tools/owner-queries.json): each counted
   -- exactly the rows built to be counted, and none raised an error. An earlier version of (b) used 'strict ...',
   -- which STOPS WITH AN ERROR ("JSON object does not contain key goal") on any ordinary frozen copy; it is fixed.
   -- (a) public gallery rows whose stored FROZEN copy still holds the words a DM replaced
   select count(*) from public.settlements
   where is_public and jsonb_path_exists(gallery_member_overrides #> '{$veil,snapshot}',
     'strict $.**._userEdits.*.originalValue');

   -- (b) public gallery rows, "Reveal DM-private content" OFF, whose frozen copy holds a person's goal
   --     (a copy frozen while the switch was on, or a person you revealed on purpose)
   select count(*) from public.settlements
   where is_public and gallery_share_dm is not true
     and jsonb_typeof(gallery_member_overrides #> '{$veil,snapshot}') = 'object'
     and jsonb_path_exists(gallery_member_overrides #> '{$veil,snapshot}', '$.npcs[*].goal');

   -- (c) public rows whose SAVED town (live shares included) still holds the words a DM replaced
   --     (larger than (a): (a) counts no live share)
   select count(*) from public.settlements
   where is_public and jsonb_path_exists(data, 'strict $.**._userEdits.*.originalValue');

   -- (d) public gallery shares made BEFORE the veil existed: they hide nothing by default (your rule X-21)
   select count(*) from public.settlements where is_public and not (gallery_member_overrides ? '$veil');
   ```

3. **Deploy the site** (the usual build and deploy from the merged master). Then step 4 at once.

4. **Apply the database migration `204_bare_user_edit_ledgers_public.sql`** with `supabase db push` from a clean
   checkout of the merged master. It is number 204 because production's last applied migration is 203. It only
   replaces read functions; it changes no table and no stored data.
   - **Then, in ONE NEW commit made after the migration is applied:** set `appliedHead` to 204 in
     `supabase/applied-head.json` AND move the head sentence in `docs/CURRENT_STATE.md` to 204. Changing
     `applied-head.json` alone turns the docs test `tests/docs/architectureFreshness.test.js` red ("expected 203 to be
     204"). Both files, one commit, after the push.
   - **About the other line of work:** the integration line already uses the numbers 204 to 211 for other
     migrations. If you apply this 204 to production, that line must renumber its 204 to 211 as 205 to 212 and
     carry its own copy of this cure at 213 (the chair's ruling). If you do not apply it, the line takes the cure at
     its own head instead. This is your choice.

5. **Run the same four queries again.** From this point every reader is served the clean version even though
   the stored rows have not changed yet, because the migration cleans them as they are read. The numbers will
   be the same as in step 2.

6. **Optional: clean the stored rows themselves.** Run `supabase/backfills/204_bare_user_edit_snapshots.backfill.sql`
   as the database owner. Its first query prints two counts. Its update rewrites only the public rows that
   need it. Then run its first query again: both counts should be 0. Running it a second time changes nothing.
   - **Side effect:** each rewritten row's `updated_at` changes, so those gallery tiles move up in "recently updated".

7. **Deploy the three AI edge functions' shared bundles.** Three AI edge-function bundles include a copy of the seed
   code (`src/kernel/prng.js`): `supabase/functions/_shared/aiCharterBundle.js`, `aiGroundingBundle.js` and
   `aiOutputSchemaBundle.js`. They were rebuilt on this branch once (the chair's order); 6k later moved two functions
   out of `src/domain/userEdits.js`, an input of `aiGroundingBundle.js`, so the chair rebuilt the
   bundles once more at the end of the branch (commit a168a5919, `npm run build:edge-shared`); the freshness tests are
   green in the whole check. Nothing is left for you to build. Your step is only the deploy of the edge functions that use them, when you next deploy
   edge functions. Until then the deployed AI functions keep the old copy, which changes nothing a user can see.

## IF SOMETHING MUST BE UNDONE

- **To undo the SITE:** redeploy the previous build and LEAVE 204 WHERE IT IS. Nothing breaks: every gallery read
  works. Readers see the two lines wrong (the "backed by" line and the crisis cast; an importer's Revert) until the
  cure's site is back. The wire stays clean.
- **To undo 204 itself** (only if one of its functions fails): follow its `@rollback` note exactly: re-apply the three
  old function bodies (from migrations 189, 093 and 147) FIRST, and drop the seven helper functions LAST. Never the
  reverse: with the helpers dropped first, the gallery's sanitizer and `get_gallery_dossier` fail on every call
  ("function public._gallery_carry_canonical_words(jsonb, jsonb) does not exist"). After this undo the frozen DM-wide
  copies are readable again.

## IF YOU WANT TO DROP 6h

6h cannot be dropped by reverting one commit: the test-count register (the lighting census) moved with it, and two
later files lean on it. The recipe, PROVEN on a scratch copy of the branch's final tip (see STATE.md):

Run from a clean checkout of the merged branch (the commit numbers are this branch's; ask the chair if they moved):

```sh
git revert --no-edit e6f51cc11               # FIRST: the chair's census row (493 -> 494) that 6h's sentence caused
git revert --no-edit a4c2b3cad 7399f1b54     # then 6n's campaign-page commit, then 6h itself
```

Git stops on three small conflicts; resolve them so: in `src/lib/gallery.js`, keep the import line WITH
`veilChronicle` and WITHOUT `writeShareVeil`; in `scripts/mutation-coverage-manifest.json`, keep the 6i and 6n entries and
drop the 6h entry and the two lines naming `ledgerLeakPartyAndCampaign` and `ledgerLeakCriminalIncomeRoads`; in this
folder's `STATE.md`, keep the branch's own text (`git checkout --ours`). Then:

```sh
git rm tests/security/ledgerLeakCriminalIncomeRoads.test.jsx   # 6i's cases on 6h's two pages
git add src/lib/gallery.js scripts/mutation-coverage-manifest.json && git revert --continue
LIGHTING_CENSUS_REFREEZE='<who>' LIGHTING_CENSUS_NOTE='6h dropped' npx vitest run tests/lint/sovereigntyLightingContract.walker.test.js
git commit -am "chore(registers): lighting census refrozen by its own door after 6h dropped"
npx vitest run tests/security tests/lint tests/components/gallery tests/components/galleryPostingFree.test.jsx tests/components/phoneChromeFloor.census.test.js
```

Two things to know. The lighting-census refreeze line above EXITS WITH A FAILURE BY DESIGN on the run that rewrites
the register; the commit after it is what records it, and the last line is the real check. And the first revert
(e6f51cc11) was added to this recipe AFTER the reader ran it: the reader's run of the recipe without it left exactly
one test red (`phoneChromeFloor.census`, "/realm floored 494 -> 493", "/map" the same), which that revert answers;
it undoes a commit that changes only those two numbers. The recipe WITH it has not been run end to end.

The share screen's two 6h sentences leave with it. The chronicle's rule on the gallery page (6n) stays.

## THIS CURE MAKES THE SITE SLIGHTLY LARGER (6s; signed by the chair under his grant, ruling LL-SIZE-1; you veto it by not merging)

Two size limits the tests hold are raised, each to the exact size measured at the branch's tip, every byte traced to
the unit that added it (a fresh build of each step):

- **The first page load** (the code every visitor downloads before the site appears): **1,042,033 -> 1,042,140 bytes,
  +107 bytes** (about 0.01%). The cure first added 2,250 bytes there (units 6 to 6i); 6k moved 2,143 of them to code that
  loads only when needed. The compressed sizes (gzip, Brotli) stay under their limits and are not moved.
- **The generation worker** (the code that builds a new town, loaded when a town is generated): **1,574,838 ->
  1,575,029 bytes, +191 bytes**: 1 byte for 7a's longer seeds, 190 for 6d's one rule that names the criminal income line.

No other size limit is touched. Nothing a user sees is slower by a measurable amount.

## WHAT YOUR PLAYERS SEE CHANGES (6h)

**Before this cure**, two pages showed every reader the houses a town hides by default (criminal houses and other
clandestine houses), WITH their descriptions: the **party link** (the unlisted link you hand your players) and a
**shared campaign map**, when a visitor opens one of its settlements. A DM who had hidden nothing by hand was showing
his players the thieves' guild without knowing it, while his own curate screen showed it closed. Counted on 121 test
towns: 54 of them hide such a house (212 houses in all); on master and on this branch before 6h, both pages printed all
212 by name and by description, and every other part the gallery hides by default (plot hooks, a criminal faction's
goals and members, the criminal blocks). In the cure reader's own town r2-8279, both pages named "Thieves' guild
(powerful)" and "Whisper market".

**After this cure**, both pages show exactly what a gallery share shows when its DM has touched no eye: the houses
hidden by default are not shown, nor their descriptions, nor the other parts hidden by default (criminal services,
the shadow economy, a criminal faction's depth). On the 121 towns each page is now byte for byte the gallery page at
rest. Also gained: the campaign map's settlement page now passes through the site's public filter (`toPublicSafe`),
so it no longer prints the database's answer raw before 204 is applied.

**The trade, plainly:** after this cure NO party-link reader and no campaign-map reader can see such a house, by any
setting, until the later share-veil work gives the party link and the campaign share their own curate door and makes
the two database functions (`get_unlisted_dossier`, `get_gallery_map`) answer the town's own veil record. A DM who WANTS
his players to see such a house can publish the town to the gallery and open that house there.

**Still not cured on those two pages** (for the later share-veil work):
- Houses you opened or closed BY HAND on a town's gallery share do not reach those two pages (the database does not
  send your choices there), so both pages always show the default.
- A campaign map shows each settlement's LIVE record, never a frozen copy.
- A campaign map shows every active settlement of the shared campaign, whether or not that settlement is itself
  published (`get_gallery_map`).
- An import of a shared town or map carries the record without the gallery's veil, as the share screen already says:
  "An import copies the public dossier as the server sends it, which still includes what you hide from visitors."
- The server applies no veil on these two roads either: someone who calls the database functions directly still gets
  the hidden houses (as on the gallery page; see "Also not cured here").

A gallery share made before the veil existed (it carries no veil record) is unchanged on the gallery page: it still
shows what it showed before, byte for byte on the 121 test towns (query (d) of step 2 counts them). Your own views
(your campaign map, your own town) never pass through this page and are unchanged.

## NEW WORDS ON THE SHARE SCREEN (yours to veto)

The screen where a DM makes each share now says more, in the screen's own small italic note. Exactly as they print:

1. The party link bar, after "Only people with this exact link can open it. It never appears in the public gallery.
   Rotate the link to revoke every copy you've shared.": **"Players who open this link do not see the houses the town
   hides by default, such as criminal houses."** (6h)
2. "Map and campaign", under its old helper: **"Anyone who opens the shared map can open the public page of every
   settlement on it, including ones you have not published."** (6h: a fact the option did not say)
3. Right after it: **"Visitors who open a settlement on the shared map do not see the houses it hides by default,
   such as criminal houses."** (6h)
4. The import box of a gallery share, right after "An import copies the public dossier as the server sends it, which
   still includes what you hide from visitors.": **"It copies the town as it is today, not the frozen copy."** (6n.
   The screen offers import only on a frozen page, so every import the product allows is of a frozen page, and every
   import receives today's town; see "Also not cured here".)

## WHAT 6d, 6e, 6g, 6i, 6m AND 6n CHANGE (said truthfully)

- **6d and 6i, the criminal income line.** At rest a shared page now shows NO criminal income line at all: on master,
  every one of the 160 of 572 test towns born with such a line showed it; now 0. Every such line quotes the
  black-market share that the page already hides ("An estimated N% ... unofficial channels"), so it goes with that
  hidden part. When you OPEN the criminal underside on your share, the lines come back, except a line named after a
  house that is still hidden ("Thieves' Guild Revenue" while the thieves' guild stays hidden; but where a VISIBLE
  power carries that same name the line does come back, as in test town r2-3827), or a line whose name only
  hidden houses give (6i's "mixed case": 107 such lines in 185 test openings, now 0). Nothing is recomputed: where a
  line is withheld, the remaining lines no longer add up to 100% (70% to 95% in those towns, 85.5% on average), and that
  is what a reader sees. The bars keep their own widths.
- **6e and 6m, the "Reveal DM-private content" switch you SAVED.** "Refresh snapshot now" (6e) and the curate
  "Done" button (6m) now both freeze the copy by the switch you SAVED, never by a tick you have not saved. Measured on
  24 test towns with the switch saved off and ticked on: before 6e a refresh stored 400 secrets and 400 goals; after
  it 0 and 0. For "Done" (6m), the reader's road "untick, save details, then Done" on a DM share, in a place where the
  saved switch would not reach the dialog: 0 secrets stored before 6m, 2 after. All three real places that open the
  dialog pass the saved switch along as it changes, so it holds today; and after migration 204 the server clamps the
  copy when it is read, so a copy stored too wide is not served too wide. Not cured here (filed for the working line):
  the share hook should hold the saved switch itself; and the dialog ignores the store's refusal of a whole change
  that names an unknown key.
- **6g, a house you declared secret by its own tags.** A custom house marked clandestine by its tags (not in the
  Criminal category) is now hidden whole by default, as a criminal house is. No generated town changes (572 of 572
  byte-equal); it changes only hand-built houses.
- **6n, the public chronicle** (the Notes/Chronicle tab: the newest 50 lines of the town's event log, sent by the
  database beside the town). A line that names a house the page hides is now withheld (on 121 test towns with every
  hidden house damaged: 212 lines naming one, now 0, on the gallery page and on the campaign map's page). A frozen
  page no longer prints lines that happened after it was frozen, nor a line with no date at all (none of the 333 test
  lines lacked one). A share made before the veil, and a share with nothing hidden and no freeze, print the chronicle
  exactly as before. Only houses: a closed person or power keeps its name on the page, so no line is withheld for
  naming one. Still: the database sends the live chronicle to anyone who calls its function directly (it is public
  and meant for DMs, by its own register's word). The party link sends no chronicle at all.

## THREE NAMED LIMITS OF THIS CURE

1. **A role that sounds like a hidden house is hidden, even when it may mean something else (ruling Q1).** If a
   criminal house is hidden, any person's role that contains its name is hidden too, and so are the matching tie
   roles. This is checked with and without the house's rank in brackets. Some of those roles really belong to a
   visible faction with a similar name. One example is "Thieves' Guild Master" in towns that hide a
   "Thieves' guild (powerful)" house. Those players see no role for that person. This is a loss for players, not
   a leak. The real fix is to recognise houses by their id instead of their name (the ids work). The account
   lists how many roles this hides.

2. **A house renamed and then hidden can still show its old name (LL-7 (5)).** If a DM renames a criminal house
   and then hides it, the new name is shown nowhere. But the name it was born with can still appear in two income
   lines on the Economics page, and in two internal name lists that no page shows. Point 124e (the rename now
   carries into the income source) cures most of this. The ids work cures the rest.

3. **The chronicle hides a line by the hidden house's name as the event list prints it (6n).** The event list prints
   a house's name cut at its last full stop ("St. Ives smugglers" prints as "Ives smugglers"), so the page withholds
   any line holding either form. A house whose name, so cut, is a common word ("Guild of the Rose. Black" prints as
   "Black") also withholds every other line holding that word. A loss for readers, not a leak; no generated house name
   holds a full stop (0 of 212).

## Also not cured here (said plainly)

- A frozen share whose stored record holds NO freeze time prints every later chronicle line. The reader found this
  on hand-built rows only; no share made by the product was found without its time.

- The server applies no veil. Anyone who calls the gallery database function directly still gets the hidden
  descriptions. The page itself hides them, EXCEPT on a public gallery share made before the veil existed: that page
  hides nothing by default (your rule X-21; query (d) counts them). Hiding them on the server is planned for the
  integration line.
- **Hiding a house removes its card and the lines the engine writes about it. It does not read your prose: if you, or
  a narration you chose to share, wrote that house's name into another card's text, visitors still read it.** (The
  narration half is UNVERIFIED on a real narration; filed for the working line.)
- **A share you FROZE still shows TODAY's town on its gallery tile and as its page's title.** The share screen says
  "Snapshot: the gallery page shows the copy taken at export", but the tile prints the live name, population,
  government and stability, the page's title is the live name, and `get_gallery_dossier` still returns the live
  record beside the frozen copy (public-safe; bare after 204). Example: a DM froze the town before a coup; every
  visitor of the gallery list reads the new name, the new government and the new stability on the tile.
  **And anyone who may import the frozen page receives TODAY's town, not the frozen one** (`import_gallery_dossier`
  reads the live record, never the copy: the reader froze "Vatanhan, 77,800, Arcane Senate"; the importer received the
  renamed town, 99,999, the junta). The fourth new sentence above tells the DM so. The later unit on the working line
  takes the tile, the dossier function and the import together.
- Your own "Reveal DM-private content" share still sends every original, because that is what the switch is for.
- After you rewrite some words, at least FOUR generated fields that you have no editor for still show the old
  generated words. After a rewrite of the pressure sentence or a relationship's wording: `powerStructure.recentConflict`
  and `relationships[].tension`. After a rewrite of a person's role: that person's `title` (`npcs[].title`), which is
  printed on the people pages (124 of the cure's reader's 300 test towns). After a rewrite of a tension's description:
  the siege story (`history.siegeNarrative`), which still holds the old tension text (34 of those 300 towns).
- A visible power with the same name as a hidden house is still shown (for example "Thieves' Guild").
- "Refresh snapshot now" after ticking "Reveal DM-private content" WITHOUT saving it: until 6e this froze the whole
  DM view under a row whose switch is off. With 6e a refresh freezes by the switch you have SAVED, so this road makes
  no new such copy. Copies already stored that way are closed only by migration 204 (see the warning at the top).
- The old-site window of the ORDER box above (an open tab from before the deploy) is named, not cured.
- If a seed can be guessed, a reader can regenerate the town and see the original text. 7a makes newly created
  seeds impossible to guess. Towns already public with a typed or guessable seed are not protected.

## What the cure's reader judged of earlier calls

- The observed-shape gate's complaint about a house's copy in the defence lists ("the name may be missing") was a
  FALSE ALARM: the reader counted 1,087 of 1,087 such copies carrying a name. The builder's change there is harmless.
- People listed under the power structure's own factions (`powerStructure.factions[].members`) are no longer given
  the DM's current words. No generator since May writes that list (0 of 396 towns); on hand-built records that have
  it, both the site and the database serve its old words. The reader judged this acceptable, and it is said here.
- The chair's edge-bundle rebuild was right (87 of 87 bundle tests; the seed code inside the bundles is never run).
- The migration train's text for 204 (6w) now also says that `_gallery_apply_member_overrides` gets a pinned
  `search_path` (it had none); the migration rehearsal's tests pass after it.
