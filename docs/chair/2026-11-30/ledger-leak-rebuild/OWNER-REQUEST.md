# The ledger-leak cure: what only you can do, in order

**From:** the ledger-leak rebuild (branch `lane/ledger-leak-rebuild-2026-11-30`, cut from master `db832c89`).
**What it fixes:** on the site today, words a DM replaced or hid can still be read by people who should not see them.
Players and gallery visitors can read the original text a DM typed over, and the time it was changed. They can read
a hidden house's name in the economy, and the criminal income line that is named after a hidden house (for example
"Thieves' Guild Revenue" when the thieves' guild is hidden). And after "Reveal DM-private content" has been switched on and then off, the
whole DM view of a frozen gallery copy is still sent to anyone. The cure is built, tested and committed on this
branch. Nothing has been merged, deployed or run against your database.

## The steps, in order

1. **Merge the branch into master.** Its commits, oldest first:
   unit 6 (the cure), its follow-up fix, three register refreshes (each by its own script), 6c (one more kind of
   economy line hidden), its census refresh, 7a (longer random seeds), the measure, and 6d (the criminal income line
   named after a hidden house), with its register refreshes.
   6c and 7a are separate commits, so either one can be left out if you choose. Leaving out 6c leaves 9 economy
   lines in 272 test towns that still point at a hidden house. Leaving out 6d leaves 57 criminal income lines in 572
   test towns that are named after a hidden house ("Criminal Syndicate Revenue" 36, "Smuggling Network Revenue" 20,
   "Thieves' Guild Revenue" 1). With 6d, players no longer see that line, and the other income lines keep their own
   percentages, so the lines shown add up to less than 100% (72% to 95% in those towns).

2. **Before you deploy, count what is stored today.** Run these two read-only queries on the production database
   (the Supabase SQL editor is fine). Write the two numbers down.

   ```sql
   -- (a) public gallery rows whose stored frozen copy still holds the words a DM replaced
   select count(*) from public.settlements
   where is_public and jsonb_path_exists(gallery_member_overrides #> '{$veil,snapshot}',
     'strict $.**._userEdits.*.originalValue');

   -- (b) public gallery rows, "Reveal DM-private content" OFF, whose frozen copy holds a person's goal
   --     (a copy frozen while the switch was on, or a person you revealed on purpose)
   select count(*) from public.settlements
   where is_public and gallery_share_dm is not true
     and jsonb_typeof(gallery_member_overrides #> '{$veil,snapshot}') = 'object'
     and jsonb_path_exists(gallery_member_overrides #> '{$veil,snapshot}', 'strict $.npcs[*].goal');
   ```

3. **Deploy the site** (the usual build and deploy from the merged master).

4. **Apply the database migration `204_bare_user_edit_ledgers_public.sql`** with `supabase db push` from a clean
   checkout of the merged master. It is number 204 because production's last applied migration is 203. It only
   replaces read functions; it changes no table and no stored data. Then set `appliedHead` to 204 in
   `supabase/applied-head.json` in the same pull request, as the file's note says.
   - **About the other line of work:** the integration line already uses the numbers 204 to 211 for other
     migrations. If you apply this 204 to production, that line must renumber its 204 to 211 as 205 to 212 and
     carry its own copy of this cure at 213 (the chair's ruling). If you do not apply it, the line takes the cure at
     its own head instead. This is your choice.

5. **Run the same two queries again.** From this point every reader is served the clean version even though
   the stored rows have not changed yet, because the migration cleans them as they are read. The two numbers will
   be the same as in step 2.

6. **Optional: clean the stored rows themselves.** Run `supabase/backfills/204_bare_user_edit_snapshots.backfill.sql`
   as the database owner. Its first query prints two counts. Its update rewrites only the public rows that
   need it. Then run its first query again: both counts should be 0. Running it a second time changes nothing.
   - **Side effect:** each rewritten row's `updated_at` changes, so those gallery tiles move up in "recently updated".

7. **Deploy the three AI edge functions' shared bundles.** Three AI edge-function bundles include a copy of the seed
   code (`src/kernel/prng.js`): `supabase/functions/_shared/aiCharterBundle.js`, `aiGroundingBundle.js` and
   `aiOutputSchemaBundle.js`. They are ALREADY REBUILT on this branch (the chair's order of 2026-11-30, once, at the
   branch's end, in one build window with `npm run build:edge-shared`; the four bundle test files pass, 87 of 87), so
   the branch's tests are green and nothing is left for you to build. Your step is only the deploy of the edge
   functions that use them, when you next deploy edge functions. Until then the deployed AI functions keep the old
   copy of the seed code, which changes nothing a user can see: they mint no seeds.

## TWO NAMED LIMITS OF THIS CURE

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

## Also not cured here (said plainly)

- The server applies no veil. Anyone who calls the gallery database function directly still gets the hidden
  descriptions. The page itself hides them. Hiding them on the server is planned for the integration line.
- Your own "Reveal DM-private content" share still sends every original, because that is what the switch is for.
- After you rewrite the pressure sentence or a relationship's wording, two generated fields that you have no
  editor for still show the old generated sentence: `powerStructure.recentConflict` and `relationships[].tension`.
- A visible power with the same name as a hidden house is still shown (for example "Thieves' Guild").
- When a visible power carries that name, the criminal income line named after it ("Thieves' Guild Revenue") is still shown
  too: 3 of 572 test towns.
- If a seed can be guessed, a reader can regenerate the town and see the original text. 7a makes newly created
  seeds impossible to guess. Towns already public with a typed or guessable seed are not protected.
