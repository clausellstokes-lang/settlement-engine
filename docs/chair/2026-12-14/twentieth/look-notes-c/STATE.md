# LOOK NOTES C 1: STATE (the notes' own tab, built again; the twentieth chair)

Written 03:46 UTC on 2026-12-15 (`date -u`). Seat: LOOK NOTES C 1. Lane: `lane/look-notes-c-2026-12-15`. Start file:
`docs/chair/2026-12-14/twentieth/prompts/START-LOOK-NOTES-C-1.txt` on the chair's record at
`1ecff0c62006d0ec62342d22a793a10a2322d317` (sha256 `0a4463b7...87ad7ad`, matched). Surface: the DM's notes and the AI's
notes, `src/components/new/tabs/NotesTab.jsx`, alone.

## UNIT 1, THE BASE

- The lane made at `f6977b10a6c54f15faf19f79d9c02c151ca69727`, the fifth join's pushed tip, read by name at seating
  (`lane/fifth-join-2026-12-13` stood there). `lane/look-notes-2026-12-14` absent on the remote at 03:46 UTC.
- `npm ci` clean. The three lane gates (type ratchet, strict domain, lint): all green.
- The test files that name the tab's path, its two tab ids or its words, by name, 12 files, 322 cases: 320 green, 2 red.
  The two reds are the base's own and name nothing of the notes: `tests/design/dossierDeviceCeilings.test.jsx` (33 lines,
  rises and falls on other tabs) and `tests/lint/presumptionClasses.walker.test.js` (one undeclared line of
  `ViabilityTab.jsx`).
  - Under the security folder: `tests/security/gallery_privacy.contract.test.js`,
    `tests/security/houseChosenClausesOnPlayersPage.test.jsx`: green.
  - The guarantee that the two tabs are the maker's alone: `tests/components/publicChronicleTab.test.jsx` (with the
    security folder's `gallery_privacy` source pins of the frame's gate): green.
  - The rest: `tests/design/organicSampleTowns.test.jsx`, `tests/edgeFunctions/contracts.test.js` (the Campaign Context
    copy, read from the tab's own file), `tests/lint/errorCopyBaseline.test.js`, `tests/lint/lucideTotality.test.js`,
    `tests/lint/rawColorLiteral.test.js`, `tests/ui/dossier.smoke.test.jsx`, `tests/store/aiDataOutboxConvergence.test.js`
    (the notes' one writer): green.

## UNIT 2, THE TAB (written 03:58 UTC)

THE MEASURE (the old tab, read whole). Two sections, one per routed tab (`section` 'dm' or 'ai'; both when none is
given). DM: a head "DM Notes" (a label in capitals by its sheet), a textarea named "DM Notes" with its placeholder. AI: a
head "Campaign Context", a textarea named "Campaign Context" with its placeholder, the disclosure paragraph. The foot, by
state: an unsaved town, "Notes are kept when the settlement is saved." in italic, no save; a saved town, the button "Save
notes"; while the write is out, "Saving..." and inert; after it, "Saved" for 1.8 s; a failed write, the error's own line
(`errors.notesSaveFail`, role alert) under the button, the words kept in the field. Written: the field holds the words,
and a word typed during the write is kept. MOUNTED that another surface also mounts: the house's `Button` and lucide's
`Save` icon, nothing under `src/components/new/` or `src/components/primitives/` but that `Button`.

THE NEW FORM. The kit's page (`lk-page`); each section a block (`lk-block`) under a section head that carries its address
(`notes-dm`, `notes-ai`); the field the kit's feint field, now controlled, named by its head; the campaign context in
slate, its disclosure in the slate prose beneath the field; at the page's foot the save the kit's main verb (its words the
same three states, inert while out), the failed save's line in the page's rubric, or the unsaved line in the sample's
hint form. Mounted: the kit's devices alone (`Surface`, `SectionHead`, `FeintField`, `Verb`, which draws the house's
`Button` as before). Every derivation and the save are unchanged, line for line; the tab has no reads to move to a view
file. The lane's own sheet `src/styles/organicNotes.css` holds the sample's rules under their names and the foot's two.

NO WORD CHANGED. Every visible line prints as before; the field names and placeholders are the same. Not a word: the
`Save` icon left (no icon that is not a logo); the heads lost the capitals their old sheet drew (the words are the same).

DIFFERENCES FROM THE MOCK BEYOND THE FIVE RULED (T-32 point 4 (f); named, nothing changed for them):
1. The heads are spelled as the live page spells them ("DM Notes", "Campaign Context"), not in the kit's sentence case
   ("DM notes"), by `headCase="today"`. Chosen under N-96 (b), the cheaper honest reading: no word changes, and the
   guarantee case `publicChronicleTab` keeps every anchor of its negative ("Campaign Context") on the tab's own head.
2. The failed save's line, which the mock does not draw, is in the page's rubric ink (`--_rubric`), the kit's own.

THE TESTS.
- Red first: `tests/components/notesTabLook.test.jsx` (new, six cases): on the base the three cases of form red, the three
  of saving green (the function exists); after, six of six. Plant 1, an inline border on the DM block: the DM form case
  red; plant 2, the in-flight reconcile taken out: the saving case red; each out, the file's sha256 equal
  before and after (one comment line of the file then lost its long dash, before the commit).
- The frame's rule (T-40 point 4 (c)): `e2e/notes-tab-column.spec.js`, the leftmost ink of each notes tab (every word,
  and the field's own text edge) against the left edge of the tab's panel, where the sheet's paper begins, at 1,280 and
  1,440 on the maker's saved page. OLD 31 px at both widths on both tabs (red); NEW 40 px (green). The old tab put back
  for that one run and restored, the sha256 equal. Run through a scratch config pointing at the container's browser.
- The named files after (13 files, 328 cases): 324 green, 4 red: the base's own two (as at the base, no line more) and the
  two signed moves below, then made: 36 of 36 on the guard and the two pins.
- Under the security folder, before and after: `gallery_privacy.contract`, `houseChosenClausesOnPlayersPage` green; no
  line under the security folder changed. The guarantee case `publicChronicleTab` green, not touched.

SIGNED BY THE SEAT (N-96), as T-37 point 1 (c) and this seat's start file (c) sign them:
- `tests/lint/rawColorLiteral.test.js`: BUDGET 1121 -> 1120, this tree's own measure; the field's own ground `#fffbf5`
  left.
- `tests/lint/lucideTotality.test.js`: the row `src/components/new/tabs/NotesTab.jsx` out of the frozen importers, with
  the register's own LEFT note; the tab draws no icon.

FOR THE ONE SIGNING, NOT TAKEN (T-24 point 5 (c)): `tests/design/dossierDeviceCeilings.test.jsx`, four cells FELL, the
record not taken again: look-city owner dm_notes, boxes 2 -> 0, sizes 2 -> 1; look-city owner ai_notes, the same;
look-thorp owner dm_notes, the same; look-thorp owner ai_notes, the same.

FOR THE JOINER: `src/components/organic/Devices.jsx`, the kit's `FeintField` gained two optional props, `value` and
`onChange`, passed to its textarea; handed neither (every present caller: the look's samples) it is drawn as before.
`lane/look-notes-2026-12-14`, if it is ever pushed, holds another build of this same tab; the chair names one.

FOR THE READER: the tab reads nothing of the record; it is handed `saveId`, `notes` (`dossierNotes`) and `section`, as
before. No reader's page mounts it (the frame's gate, unchanged).

## UNIT 3, THE PICTURES AND THE TABLE (written 04:06 UTC)

Four pictures of the new tab alone under `pictures/`, on this lane's own tree, in the site's own faces (Lora and Nunito
asserted loaded before each shot), each looked at and said in `OLD-NEW.md`, beside the table WHAT THE OLD ONE DID THAT THE
NEW ONE DOES NOT (no function lost; the icon, the filled button, the boxes and the small capitals of the heads, by name).
A first take of picture 1 showed the focused field's outline with 3 px corners: a find, not a picture. It was retaken with
the field unfocused, and the find is named in `OLD-NEW.md` (the site's global `:focus-visible` rule, not this lane's file).

## UNIT 4, THE SECTION HEADS' ADDRESSES (written 04:10 UTC)

Each section head the tab prints carries its address by the frame's own door (T-34 point 3 (e), with T-36 point 7 (d)):
`notes-dm` and `notes-ai`, built with the tab in unit 2 (the fields are named by them). PROVED by one case more in the
tab's own test, `tests/components/notesTabLook.test.jsx`: on the face that prints both sections, the door
(`SectionList.jsx :: headsIn`) reads both heads in page order with their addresses; every printed head is one it reads;
each address is one element and labels its section. RED on the old tab (no head the door reads), put back for that one
run and restored, the sha256 equal; seven of seven after. PLANT: the campaign context's head without its address: that
case red (with the two cases that name the field by its head); out, the sha256 equal. Each routed tab prints one head,
fewer than four, so the frame makes no list for it (R9, not this lane's to change).

## UNIT 5, THE CLOSE (written 04:40 UTC): STOPPED AT THE FIRST PAINT

- `tests/lint` whole, once, at `b7766fe0d`: 241 files, 3,490 cases, 65 red in 31 files, 16 skipped. NONE IS THIS LANE'S: no
  red names a file this lane touched (the one red that names `Devices.jsx` is the prose numerals' baseline at its line 187,
  `{margin}`, which this lane's edit near line 485 neither touches nor moves), and the walkers a new test file could move
  (negative anchors, anti-vacuity, the mutation manifest, the raw button baseline) name other files.
- `tests/design` whole, once: 45 files, 414 cases, 8 red in 5 files. THIS LANE'S: the four notes cells of the device
  ceilings, which FELL (listed under unit 2 for the one signing, not taken). The rest are not this lane's: the kill list's
  corner and shadow counts, the houses' and the people's sample towns (two each), and the samples' drift guard (the arrival
  motion's sheet).
- THE FIRST PAINT'S THREE FIGURES (the entry's static closure by `tests/build/vendorPdfLazy.test.js`'s own walk; raw, gzip
  9, brotli 11), the base and the tip each built in the same scratch worktree outside the tree, the tip also in the tree
  itself with the same figures: BASE `f6977b1` raw 1,307,895, gzip 411,429, brotli 344,409; TIP `b7766fe0d` raw 1,307,895,
  gzip 411,420 (down 9), brotli 344,469 (UP 60). Seven of the eight files are byte-identical; the entry differs at equal
  length and is byte-identical once the hashed chunk names are stripped: 185 of its 440 lazy chunk names moved (the kit's
  chunk and every chunk whose name hashes over it). A COMPRESSED RISE FROM NAMES ALONE: KEPT STOP 4 (T-25 point 3, a rise
  of a compressed figure stays a stop). SENT TO THE CHAIR with one proposal: sign it as T-25 point 3 signs a raw rise of
  names (no code of the first paint moved; raw equal; gzip falling). Nothing is pinned to it on this tree: the closure's
  pins in that file stand below the base already.
- The focus ring's corner (unit 3's find): RULED by the chair (T-43 point 4 (d)): the site's mark of focus, a named
  difference from the mock; nothing changed.

FOR THE OWNER: no word changed on any face; nothing to strike.

NOT BUILT, BY NAME: nothing of the tab. The first paint's figures wait on the chair's word (above).

## RESUME PLAN (a successor on another account starts here alone)

1. Read COMMON-TWENTIETH.md, LOOK-ALL-COMMON.txt (but its I.3), START-LOOK-NOTES-1.txt (surface 1 alone) and this
   seat's start file on the record; then the chair's T-21, T-24 point 5, T-25, T-31, T-32 points 3 and 4, T-34 point 3
   (e), T-36 point 7 (d), T-37 to T-41 and every later entry naming this seat.
2. Before each unit: `git ls-remote origin refs/heads/lane/look-notes-2026-12-14`; if it exists, stop.
3. Units 1 to 4 are pushed; unit 5 is run and STOPPED at the first paint's brotli rise (above), sent to the chair. A
   successor reads the chair's ruling on it in the record (the entries after T-43 naming this seat): signed, it writes the
   three figures under FOR THE ONE SIGNING and closes with `LOOK NOTES C 1 BUILT <sha>`; refused, the cheapest cure the
   chair names (no code of the first paint moved, so the rise is the hashed names' alone).
4. A browser case runs through a scratch config outside the tree: testDir the tree's `e2e`, baseURL
   `http://localhost:5173` with `npm run dev -- --mode e2e --port 5173 --strictPort` up, the browser
   `/opt/pw-browsers/chromium`, traces off. Create's hero is `section[aria-label="Make a settlement"]` on this tree.
5. The first paint's figures: `npm run build` in a worktree outside the tree (`node_modules` linked), then the entry's
   static closure from `dist/index.html`, summed raw, gzip level 9 and brotli quality 11 (the walk of
   `tests/build/vendorPdfLazy.test.js`).
