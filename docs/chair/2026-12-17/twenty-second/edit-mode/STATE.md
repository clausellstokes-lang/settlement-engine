# EDIT MODE: STATE (EDIT MODE 3, succeeding EDIT MODE 2 and EDIT MODE 1)

Seat: EDIT MODE 3, a builder (security class) of the twenty-second chair (session_01FbPLbfjrq77mcznY6dmY6W), seated
2026-12-17 by pointer at `d29ed0affe7090e7171c12fca272ea25348f030a`, where EDIT MODE 2 closed. EDIT MODE 1 closed at
`c4476540de31f3d81972d66fa213e99128aed78b`.
Branch: `lane/edit-mode-2026-12-17`, made at THE TWELFTH MERGE `3dec08d4758393696e4a9768750d8d9b81c29c67`.
Start files: `docs/chair/2026-12-14/twentieth/prompts/START-SUCCESSOR.txt` (sha256 `53f5e946...47f2`, matched at seating),
which binds EDIT MODE 1's `docs/chair/2026-12-17/twenty-second/prompts/START-EDIT-MODE-1.txt`; newer and binding: Y-2
point 2 and Y-4 to Y-7 of `docs/chair/2026-12-17/twenty-second/CHAIR-HANDOFF-TWENTY-SECOND.md` on the chair's record,
and the rulings repeated in EDIT MODE 3's seating message, point 5.

## Where the lane stands

- U0 MEASURE: done (EDIT MODE 1), ruled (Y-2 point 2, Y-4).
- U1 THE DATA HALF, in order of the seating message:
  1. THE 62 RED CASES AND THE STAMP (Y-4 points 4 and 5): 62 of 62 green, each file run by name (below); the nine of
     partyLiveVersion re-aimed by the chair's word of 05:36 UTC (the STOP answered).
  2. WHAT ACTS AT ONCE (Y-4 point 2 as Y-5 amends it, and the chair's word of 05:50 UTC): built, with its cases (below):
     `6fea09f2`, `18294bcc`, `605c87fd`. The chair read `6fea09f2` and `18294bcc` whole and accepted them with one cure
     (the frozen page, built at `605c87fd`), one check (holds, pinned) and one ruling (pinned).
  3. A SHARE THAT BEGINS IS A PRESS (the chair's word of 05:53 UTC, by EDIT MODE 3's seating message): built (EDIT MODE
     3), with its case, red first with a plant (below).
  3b. E1 CARD BY CARD (Y-7 point 4; the chair ruled the rest by message at 08:24 UTC): BUILT ON THE SERVER, NOT FINISHED
      (EDIT MODE 3, `60f79ada`). Guarantee: while a card's eye is closed (now, or at the last press), every read (the
      listed read, the import read, the players' read, the frozen page) sends its name and its own id and nothing else
      of it; a card with no name is not sent; no hide address that reaches readers names a card that is not sent. Three
      functions in 225 (`_closed_cards`, `_closed_cards_cut`, `_closed_addresses_cut`), called where the reads finish
      (`_shared_veil_now`, `_shared_veil_frozen`, and the served list of hides on the listed and players' reads). Its case
      in 225's case file is red on the base and green now; plant NOT YET RUN. Six older cases go red, as the chair's
      ruling foresaw; see the RESUME PLAN for each and its state. Two of them are STOPS put to the chair (see below).
  4. The Sharing fields into the copy: ruled (05:50 UTC, (c)), NOT BUILT.
  5. Not begun: E3 by kind and E3b; E6; E8; E9 at 225; E10; E11.
- U2 to U6: not begun. Y-9 (the rewind), Y-10 (headings and leads fixed) and Y-11 (the Compendium's foundations not
  editable) all land in U3; Y-11's refusal of an edit to a part that cannot be edited lands also in 225's edits guard.

## The stored shapes (migration 225, `supabase/migrations/225_edit_mode_shared_copy.sql`), in plain words

All on the saved settlements table. Written, not applied: the owner applies it after 224.
1. `dossier_edits`: a list of the maker's own words. Each entry names the part of the dossier it replaces by its place in
   the saved record, and carries the words (the Description's markup alone) and a font, a size and an ink from fixed sets.
   The list is also the mark of which parts were edited. The saved record itself is not changed by an edit. Every write is
   checked by the server.
2. `shared_copy`: what the shared pages serve, as it stood at the last press: the record, the narrated copy and its
   switch, the secrets switch, the maker's hides as stored, the chronicle and the edits. Written only by the new server
   function `update_shared_page`; no client write reaches it.
3. `shared_at`: the time of the last press.
The maker's hides keep the store they have today; no column is added for them.

A SHARE THAT BEGINS IS A PRESS: a row that comes to be shared (it was shared neither way, or it has no copy) takes a fresh
copy in that same write, on every path, so a copy kept from before "Stop sharing" is never served again. A row that stays
shared (one way to the other) keeps its copy. BUILT TWICE AND JOINED (the chair's word of 06:50 UTC): EDIT MODE 2's
`0138212b` and EDIT MODE 3's own commit built the same guard clause; 0138212b's clause is kept (the generator reproduces
225 byte for byte), and every case of both is kept: 0138212b's one case (either way, no secret) and EDIT MODE 3's two
(the Gallery way and the private-link way). Both ways are red first on the old guard.
225 fills the copy for every town shared before it, from the row as it stands.

THE READS: the Gallery's page, the players' page, the import read and the Gallery's list read a shared row through one
function, `_shared_row`, which lays the copy over the row. A row with no copy serves nothing and is listed nowhere.

WHAT ACTS AT ONCE (Y-4 point 2 as the owner's word of Y-5 amends it), in the same one place: a thing is sent only if the
last press sent it and its eye is open now (the chair's ruling of 05:50 UTC: an eye closed and opened again between
presses shows the thing again at once, as the last press sent it). The laid row's secrets switch is the copy's; its hides are
the copy's and today's joined, so that an eye closed since the press counts and an opening waits; and every served record
is cut once more by the copy's own hides, so that no order of hides written since the press opens what the press hid.
"Stop sharing" acts at once, as the reads key on the way of sharing itself. An edit, an opening and the switch, either
way, wait for the press.

THE PLAYERS' STAMP (Y-4 point 5): it moves at a save as before (the comparison of 215, unchanged), at a press, and at a
hide (a hide is a save that changes what the link serves).

## Cases (`tests/security/editModeSharedCopy.pglite.test.js`, the whole chain through 225): 14 of 14

| case | holds | red first on the base | plant |
|---|---|---|---|
| PRESENCE | the chain applied 225 | red (225 absent) | - |
| E5 | only the maker presses; no client writes the copy; another account writes no edit | red | - |
| E2 | the first share is a press; a save and an edit after a press are not served until the next; on both pages | red | (EDIT MODE 1) the read laying the row as stored: red |
| E1 E3 E7 | a secret, the notes, an edit of either, and an edit within a closed eye are never sent, on the three reads | red | (EDIT MODE 1) the closed-eye clause of the served edits taken out: red |
| E4 | markup outside the Description's, any attribute or style, a value outside the sets, an empty place, an over-long text: refused on every write | red | - |
| Y-4 (2) a closed eye | acts at once on the three reads with no press; opening it waits for the press | red on `c4476540` | a closed eye of today not joined: red; sha256 equal after |
| Y-5 the switch | either way, waits for the press, on the listed and import reads | "Yes waits" red on `6fea09f2` | the switch read as the copy's and today's together (`6fea09f2`'s line): red; sha256 equal after |
| Y-4 (2) the order | however the hides were ordered since the press, what the press hid stays hidden until the next | red on `c4476540` | the second cut by the copy's own hides taken out: red; sha256 equal after |
| the chair's word, 05:50: an eye reopened | closed and opened again with no press: shown again as pressed; an edit made meanwhile waits | a pin (the code already did so, as ruled) | - |
| the chair's word, 05:50: the frozen page | a row still in the frozen page's mode: what the press hid stays off the frozen page as off the record | red with the cure out (`33a357c0`'s line) | the same: red; sha256 equal after |
| the chair's ruling of 05:53 (EDIT MODE 2, `0138212b`) | pressed with "No", stopped, set to "Yes", shared again either way: no secret is sent | red on `d29ed0af`'s guard (the Gallery way) | - |
| the chair's word, 05:53: a share that begins, by the Gallery | "No" pressed, Stop sharing, the switch set to "Yes", shared again: no secret on the listed or the import read | red (the copy from before the stop) | the beginning clause taken out of the guard: red; sha256 equal after |
| the chair's word, 05:53: a share that begins, by the private link | the same, shared again by the private link: what the row withholds at that share is not on the players' read | red | the same plant: red |
| the chair's word, 05:50: the stamp (the check) | a hide that changes what the link serves from the copy, the row as stored withholding the thing, moves the stamp | a pin: it holds without a cure (the hide changes the row's own answer too) | - |

## THE CHRONICLE (the chair's ruling (b) of 05:50 UTC), A GUARANTEE

The chronicle is its own record, withheld by its own eyes.

## THE 62 RED CASES (Y-4 point 4), each file run by name on this tree

| file | red at `c4476540` | now |
|---|---|---|
| servedVeilWhole | 35 | 73 of 73 |
| servedVeilAddresses | 4 | 8 of 8 |
| servedStaleAddresses | 3 | 5 of 5 |
| ledgerLeakSql | 3 | 8 of 8 |
| servedHeldCopies | 2 | 4 of 4 |
| hiddenPowerAnyCase | 1 | 18 of 18 |
| capturedHiddenPowerIds | 1 | 8 of 8 |
| servedUnmarkedShare | 1 | 1 of 1 |
| partyLiveVersion | 12 | 35 of 35, nine re-aimed by the chair's word (below) |

What turned them: the copy keeps the maker's hides whole, the retiring frozen page included (a row in that mode is served
as before 225); a hide acts at once; and where a fixture opens something (a hide taken back, a person revealed, Reveal
DM, a frozen page, a change of the record), it presses after its change (`served.press(slug)` and `opensAny` in
`tests/security/servedRecordPglite.js`). Every assertion kept; nothing removed, loosened, skipped or given more time.

THE STOP (partyLiveVersion), ANSWERED by the chair at 05:36 UTC: "RE-AIM AS YOU PROPOSE". Every stamp assertion stands as
written. RE-AIMED: PRESENCE pins 225 as the last writer of `get_unlisted_dossier` and `_party_link_served` (was 215 and
217), 215 for the version read as before; and in the bound cases (npcs, relationships, institutions, factions, chains,
the base's values, the base's bytes) and "a narration the link serves is the base", the line "a reload serves the change"
after a save becomes "a press, then a reload, serves the change".

The whole-chain files are slow when all their cases run (servedVeilAddresses about 12 minutes, servedVeilWhole about 5);
their red cases had stopped early at the base, so the base times were short. One read costs the same before and after.

## Open, named, not built

- The shared campaign map's members are read from the live row, not the copy (the Realm map is tabled and closed).
- The Gallery's facet columns are written by the page at share time; E10 (only generated, visible facts) is not yet
  checked.
- On the Gallery's page, a person whose eye is closed is not sent at all, name included (more than the veil withholds;
  noted for E1 field by field).
- A hide made since the press and then taken back in a card whose own hide came after it in the copy can, at the joined
  hides alone, read as hidden where both the copy and today show it: the page then withholds a little more until the next
  press. Never less.
- Y-6 reaches the served record: the reads still send the maker's edits as a list beside the record, each naming the
  part it replaces, so a reader's copy of the record says which parts were edited. E11 (the maker's words in place of the
  generated words, server side) is to take the list off every read, and a case to pin it.
- "Hide all secrets" and a person's own eye share one stored mark today (a person's entry closed hides the whole card):
  U4 and E3b must keep a secret's eye apart from the person's card eye. Not built.
- Y-2 condition (c) is not yet built for the Sharing fields (title, summary, description, picture): they are still read
  from the row, not the copy. RULED (05:50 UTC, (c)): move them into the copy; the list, the summaries read and the tiles
  read them from there; "Stop sharing" still acts at once. NOT BUILT.
- E1 FIELD BY FIELD (Y-4 point 6): measured on every read path; RULED by message at 05:50 UTC, (a): under a closed eye
  every server read sends a card's name and nothing else of it, for every kind; the floor stays for open cards; a case
  for each read path, red first; "Preview as reader" follows the same rule. NOT BUILT. The ruling's two limits were given
  by message only: a successor asks the chair for them.
- A FINDING WAS SENT TO THE CHAIR BY MESSAGE by EDIT MODE 1 (security class); E1 is not claimed whole until the chair rules.

## SIGNED BY THE SEAT (N-96)

- `tests/security/servedRecordPglite.js`: after it shares a row, it presses when the chain holds 225 (EDIT MODE 1); the
  press is now `served.press(slug)`, with `opensAny(overrides)`. Cause: under 225 a shared page serves the pressed copy.
- `tests/security/hiddenPowerAnyCase.pglite.test.js`: the byte-equal comparison with 216 sets aside the one key 225 adds,
  `dossier_edits`, as it sets aside 220's and 223's; and presses after Reveal DM. Cause: 225's new column; Y-4 point 4.
- `tests/security/editModeSharedCopy.pglite.test.js`: the switch's case re-aimed from "Yes acts at once" to "either way at
  the press". Cause: Y-5 point 2.
- Fixtures that open press after their change: servedVeilWhole (`serve`, and Reveal DM in R13), servedHeldCopies,
  servedStaleAddresses, servedVeilAddresses, capturedHiddenPowerIds, servedUnmarkedShare. Cause: Y-4 point 4.

## CHOICES MADE, FOR STRIKING

- Edits are kept in their own column, not inside the saved record, so the server checks every write of them (EDIT MODE 1).
- The press writes the copy; publishing and the private link do not. The page's Share press calls both (EDIT MODE 1).
- The copy keeps the maker's hides as stored, the retiring frozen page, its time and its mode included, so that 225 adds
  only and each reader is sent, the day it is applied, what they were sent the day before. The new Sharing (U2) writes the
  frozen page's mode away before its press, so no new copy holds one.
- Y-2 point 2 (e), PREFERRED, NOT TAKEN YET: the copy holds the whole record, as the reads must cut it afresh at every
  read for a hide to act at once (Y-4 point 2); a copy cut at the press could not be cut again by a hide made after it.

## FOR THE OWNER'S SIGNING

Nothing yet.

## THE CHAIR'S RULINGS (kept here for a successor)

On U0 (EDIT MODE 1, by message): the stored shape accepted, on five conditions (225 adds only; it fills the copy for
every town shared before it; what the maker types in Sharing is kept as typed and reaches readers only at the press;
Stop sharing acts at once; PREFERRED: the copy holds only what readers may be sent). E11: an edited part is sent in place
of the generated words, never both; names and the top card's facts stay. E3b: opening one secret sends that secret alone;
a secret with no eye of its own goes only with "No" pressed by hand; the switch reads Yes exactly when no secret is sent.
WORDS (c) and (d) ruled (Y-2 point 2 (d)); the closed eye's screen-reader name is "Hidden from readers" in every case
(Y-4 point 3, WITHDRAWN by Y-5 point 3: Y-2 point 2 (d) stands for both marks, short form where the shared page already
shows the hide or edit or the town was never shared, long form where it does not yet). Y-5: between presses only "Stop
sharing" and one single eye closed act at once; "Hide all secrets", either way, at the press; a fixture that sets the
switch presses after. Y-6: on a shared page and in "Preview as reader" no eye and no quill shows in any form, and no word,
mark, tooltip or screen-reader name says which parts were edited or hidden; a case pins it on both pages and the preview.
`e2e/edit-mode-verbs-in-the-box.spec.js` is red at its positive control on the base too: cure it where
its cause lies when the bookmark is rebuilt (Y-3 point 5). Y-4 points 2, 4, 5 and 6 as above.

## THE GENERATOR

`gen225.py`, `head225.sql` and `tail225.sql` beside this file build 225 from the current bodies (run from the repository
root: `python3 -I docs/chair/2026-12-17/twenty-second/edit-mode/gen225.py`); each change is asserted to land once.

## RESUME PLAN (for a successor on another account, holding none of this account's sessions)

EDIT MODE 3 closes at its context line. Pushed tip: `6d5699d8a` (unit (3) built and accepted). Committed after it: the E1 cut
(`60f79ada`) and STATE; whether they were pushed is in the last commit's message and in the chair's file.

1. Read the chair's record (`git fetch origin lane/chair-2026-11-08`), `CHAIR-HANDOFF-TWENTY-SECOND.md`, for entries newer
   than Y-13 naming EDIT MODE. The chair ruled E1's re-aims by message at 08:24 UTC: ask the chair for that ruling (its
   nine points) and for E1's two limits; both are given by message only.
2. `npm ci`. Run by name `tests/security/editModeSharedCopy.pglite.test.js`: 15 cases; at `60f79ada` 13 pass, and the two
   older cases "the order of hides" and "the frozen page" are red (step 4).
3. 225 is built by the generator: change `head225.sql`, `tail225.sql` or `gen225.py`, run
   `python3 -I docs/chair/2026-12-17/twenty-second/edit-mode/gen225.py`, read 225 whole. Never write in the tree while a
   push's hook runs.
4. E1, TO FINISH, by the chair's ruling of 08:24 UTC (each re-aim keeps its strength: an equality stays an equality
   against the old expectation less what closed cards no longer send; a positive control on a closed card moves to an open
   card of the same kind; every other assertion kept; STATE lists each by file and name, old beside new, in labels):
   - `editModeSharedCopy`: "the order of hides" and "the frozen page": keep their point with a field taken back in an
     OPEN card; add the pair for a field taken back inside a CLOSED card (not sent), red on the base.
   - `servedVeilWhole`, "(c), (e)": the expected read less the closed card (`_closed_cards_cut` on the expectation).
   - `servedVeilWhole`, "the tie case": a card's hide wins over any opening inside it; every other tie as before.
   - `servedVeilWhole`, "F1, every kind": STOP PUT TO THE CHAIR. The reads are right; the two rendered pages lose every
     power when one power is closed, because the page's figures pass (`src/domain/display/printedFigures.js`,
     `rowsWithShares`) silences a family it cannot compute, and a closed power carries no number. Curing it is a choice
     of the printed figures: the owner's, through the chair. Also the page must show a closed card as its name alone
     (Y-7 point 4, and "Preview as reader": the chair's point 9).
   - `capturedHiddenPowerIds`, "the same keys": STOP PUT TO THE CHAIR. Traced: the cured read serves exactly what it
     served before the cut; the comparison side (its chain "without the cure", which neuters 217's functions) now runs the
     cut too and drops one hide address that 217's cure would have rewritten. Proposed: that fixture also neuters
     `_closed_addresses_cut`. Await the chair's word.
   - Then the plant: take out the cut's call in `_shared_veil_now`; E1's case and every re-aimed case go red; sha256
     equal after. Then the whole-chain files by name (servedVeilWhole, servedVeilAddresses, servedStaleAddresses,
     servedHeldCopies, hiddenPowerAnyCase, capturedHiddenPowerIds, servedUnmarkedShare, ledgerLeakSql, partyLiveVersion,
     shareOneWay). At `60f79ada` all but servedVeilWhole (3 red) and capturedHiddenPowerIds (1 red) are green. Push;
     send the chair the sha.
   - NOT YET MEASURED: the shared campaign map's member read (the map is tabled) is not cut.
5. THE SHARING FIELDS INTO THE COPY, by Y-7 point 6: `gallery_title`, `gallery_summary`, `gallery_description`,
   `gallery_image_url`, `gallery_image_alt`, `gallery_tags` taken into the copy at every copy's making (the guard's share
   that begins, the press, the backfill) and laid by `_shared_row`; the list, the summaries read (`get_gallery_summaries`)
   and the tiles read them from the copy; measure first every current reader of each column (its latest definer), and
   every test fixture that writes them after a share (each presses after, by Y-4 point 4). "Stop sharing" acts at once.
6. Then E3 by kind and E3b (a secret's eye is a mark of its own, never `revealDm:false`), E6, E8, E9 at 225, E10, E11
   (E11 also takes the served list of edits off every read, by Y-6); then U2 Sharing in the Community tab (its Share
   calls the press, `update_shared_page`, after the share itself); U3 Edit mode on the dossier (Y-6: no eye and no quill
   on a shared page or in "Preview as reader"; Y-9 the rewind, a case for its points 3 (b) to (e); Y-10 leads fixed,
   cases for its point 3 (d) and (e), red first; Y-11 the foundations not editable, no quill and no rewind on them, the
   server refusing such an edit on every write, a case each, red first; read Y-9 to Y-11 whole first); U4 the switch in
   step with the eyes; U5 Import hidden on a Gallery settlement's page, and the ruled words; U6 pictures. Send the chair
   each security unit's sha the moment it is pushed.
