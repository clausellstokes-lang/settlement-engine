# EDIT MODE 1: STATE

Seat: EDIT MODE 1, a builder (security class) of the twenty-second chair (session_01FbPLbfjrq77mcznY6dmY6W).
Branch: `lane/edit-mode-2026-12-17`, made at THE TWELFTH MERGE `3dec08d4758393696e4a9768750d8d9b81c29c67`.
Start file: `docs/chair/2026-12-17/twenty-second/prompts/START-EDIT-MODE-1.txt` on the chair's record (sha256
`253f4bd8d1b10a7abbe6fcd421d7f2cdab9926d68528c75f15523455ce8105f8`, matched at seating).

## Where the lane stands

- U0 MEASURE: done. The one U0 message went to the chair at about 02:40 UTC on 2026-12-17: the stored shape, the cases for
  E1 to E10, the drafts of WORDS (c) and (d), and my reading of the secrets switch. NO RULING HAS COME BACK YET. Nothing of
  WORDS (c) or (d) is built.
- U1 THE DATA HALF: begun, AND THE LANE IS RED: migration 225 and its own case are green (below), but 62 cases in 9 other
  security files that read a shared page are red at 225 (the list below). Not yet done: those, then E3 by each secret
  kind by name, E6, E8, E9 at 225, E10.
- U2 to U6: not begun.

## The stored shapes (migration 225, `supabase/migrations/225_edit_mode_shared_copy.sql`), in plain words

All on the saved settlements table. Written, not applied: the owner applies it after 224.
1. `dossier_edits`: a list of the maker's own words. Each entry names the part of the dossier it replaces by its place in
   the saved record, and carries the words (the Description's markup alone) and a font, a size and an ink from fixed sets.
   The list is also the mark of which parts were edited. The saved record itself is not changed by an edit. Every write is
   checked by the server.
2. `shared_copy`: what the shared pages serve, as it stood at the last press. Written only by the new server function
   `update_shared_page`; no client write reaches it.
3. `shared_at`: the time of the last press.
The maker's hides keep the store they have today; no column is added for them.

THE FIRST SHARE IS A PRESS: a row that comes to be shared with no copy takes its copy in that same write, on every path.

THE READS: the Gallery's page, the players' page, the import read and the Gallery's list read a shared row through one
function, `_shared_row`, which lays the copy over the row; every projection, the sanitizer and the veil then run on the
copy as they ran on the row. A row with no copy serves nothing and is listed nowhere. An edit is served only where the
same read serves the part it replaces, unchanged, and never within a person the maker hid whole. The players' live stamp
now moves at a press, not at a save.

## Cases (`tests/security/editModeSharedCopy.pglite.test.js`, the whole chain through 225)

| case | holds | red first on the base | plant |
|---|---|---|---|
| PRESENCE | the chain applied 225 | red (225 absent) | - |
| E5 | only the maker presses; no client writes the copy; another account writes no edit | red | - |
| E2 | the first share is a press; a save and an edit after a press are not served until the next; on both pages | red | `_shared_row` made to lay the live record instead of the copy: red ("a save and an edit after the press"); sha256 equal after |
| E1 E3 E7 | a secret, the notes, an edit of either, and an edit within a closed eye are never sent, on the Gallery page, the players' page and the import read | red | the closed-eye clause of `_served_edits` taken out: red ("the listed read"); sha256 equal after |
| E4 | markup outside the Description's, any attribute or style, a font, size or ink outside the sets, an empty place, an over-long text: refused on the maker's write and the server's own | red | - |

The reads' own "no copy, nothing served" conditions are fences behind the first-share rule and cannot be reached by a
shared row; a plant on them alone stays green. Named, not hardened.

A FINDING WAS SENT TO THE CHAIR BY MESSAGE (security class); E1 is not claimed whole until the chair rules on it.

## Open, named, not built

- The shared campaign map's members are read from the live row, not the copy (the Realm map is tabled and closed).
- The Gallery's facet columns are written by the page at share time; E10 (only generated, visible facts) is not yet
  checked.
- THE WHOLE CHAIN RUN (the 16 security files that boot the whole chain, one worker, 02:48 to 03:04 UTC): with the
  helper's press and the first-share rule, 62 cases red in 9 files, all caused by 225 (the twelfth merge's run was red
  on two other files only): servedVeilWhole 35, partyLiveVersion 12, servedVeilAddresses 4, servedStaleAddresses 3,
  ledgerLeakSql 3, servedHeldCopies 2, hiddenPowerAnyCase 1, capturedHiddenPowerIds 1, servedUnmarkedShare 1.
  galleryMakerIdentity and closeCarryLikeWithLike went green with the first-share rule. The red ones change a shared
  row and read it again at once; under the owner's order a change shows only after a press. THE CURE FOR ALL BUT
  partyLiveVersion is a press in each fixture after its change (the guarantees they check unchanged). partyLiveVersion
  pins that a save moves the players' stamp; under 225 a press moves it: a change of guarantee, put to the chair.

## SIGNED BY THE SEAT (N-96)

- `tests/security/servedRecordPglite.js`: after it shares a row, it presses (`update_shared_page`) when the chain holds
  225. Cause: under 225 a shared page serves only a pressed copy; the guarantees its readers check are unchanged.

## CHOICES MADE, FOR STRIKING

- Edits are kept in their own column, not inside the saved record, so the server checks every write of them.
- The press writes the copy; publishing and the private link do not. The page's Share press calls both.

## FOR THE OWNER'S SIGNING

Nothing yet.

## THE CHAIR'S RULINGS ON U0 (received by message at the seat's close, 02:55 and 03:08 UTC; build them)

1. The stored shape ACCEPTED, on five conditions: (a) 225 adds only; what retires (the Live and Snapshot field, the
   players' live stamp) stays in place unused, named here for a cleanup the owner may order: `$veil.mode`, `$veil.at`,
   `$veil.snapshot` in gallery_member_overrides, and `party_live` with `settlement_party_live`. (b) 225 fills the copy for
   every town shared before it (done, section 10). (c) What the maker types in Sharing is kept on the row as typed and
   reaches readers only at the press. (d) Stop sharing acts at once, with no press (true today: the reads key on the way
   itself). (e) PREFERRED: the copy holds only what readers may be sent, made at the press by the reads' own code, the
   reads still applying it; if the whole record stays in the copy, say why in one line. NOT YET WEIGHED.
2. E11, NEW: where a part is edited, a shared page is sent the maker's words IN PLACE OF the generated words, never both;
   the generated words leave as a closed eye's would (names and the top card's facts stay). NOT BUILT: today 225 serves
   the edits beside the record.
3. THE SWITCH: Yes is today's player projection; No is today's reveal less the closed eyes. Opening one secret sends that
   secret alone; a secret has its own eye only where the server can send it alone (a person's); others go only with No
   pressed by hand. The switch reads Yes exactly when no secret is sent. Add case E3b: one secret opened, sent alone,
   every other withheld, each kind by name.
4. WORDS (c) RULED: the Guide and Home drafts as sent (see the U0 message); add to BOTH Wanderer feature lists in
   `src/copy/en.js`, right after the saves line: 'Edit mode: rewrite or hide parts of a saved dossier'; the bookmark's
   paid line "Edit dossier" reads "Full editor", hints and hiding as today, "Stop Editing" stays.
5. WORDS (d) RULED: closed eye "Hidden from readers", gold quill "Edited: readers see your words"; on a shared town whose
   page does not yet show that hide or edit, each adds " once you update your shared page"; a tooltip says the same.
6. Send the chair each security unit's sha the moment it is pushed; nothing joins until the chair has read it whole.
7. YOURS (03:08): `e2e/edit-mode-verbs-in-the-box.spec.js` is red at its positive control at both widths, on the base
   too; cure it where its cause lies when the bookmark is rebuilt, re-aimed to the owner's ruled form; none loosened.

## THE GENERATOR

`gen225.py`, `head225.sql` and `tail225.sql` beside this file build 225 from the current bodies (run from the repository
root: `python3 -I docs/chair/2026-12-17/twenty-second/edit-mode/gen225.py`); each change is asserted to land once.

## RESUME PLAN (for a successor on another account, holding none of this account's sessions)

1. Read THE CHAIR'S RULINGS ON U0 above, then fetch the chair's record and read `CHAIR-HANDOFF-TWENTY-SECOND.md` for
   newer entries naming EDIT MODE (the stamp's guarantee in partyLiveVersion and the finding sent by message are open).
2. Check out this branch at its tip. `npm ci`. Run `sh scripts/gate-tail.sh npx vitest run
   tests/security/editModeSharedCopy.pglite.test.js`: 5 of 5 green.
3. 225 is built by the generator above: change `head225.sql`, `tail225.sql` or `gen225.py`, run it, read 225 whole.
4. FIRST: the 62 red cases (the list above): a press after each fixture's change, one file at a time, run by name;
   partyLiveVersion only as the chair rules. Then the rest of U1 (E3 by kind, E6, E8, E9 at 225, E10);
   U2 Sharing in the Community tab; U3 Edit mode on the dossier; U4 the switch in step with the eyes; U5 Import hidden on
   a Gallery settlement's page, and the ruled words; U6 pictures.
