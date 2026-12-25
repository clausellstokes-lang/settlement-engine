# STATE: saved on Create (lane/saved-on-create-2026-12-25)

Cut from lane/join-6-2026-12-24 at e604dbd5.

## What stands
Pressing "Save to Library" on Create puts the saved settlement's own page (src/components/SettlementDetail.jsx, the one the
Library opens) in the made draft's place, with no change of address and nothing moving.

- src/components/generate/useSavedOnCreate.js: when. The saved row is read, the page's code is loaded, then the switch.
- src/components/generate/switchInPlace.js: how. One turn; the words being read, the tab, the filters, the search and the
  keyboard's focus are kept (src/components/dossier/carriedOver.js).
- src/components/generate/SavedOnCreate.jsx: the host. It hands the Library's page the row; it writes nothing itself.
- src/components/generate/createSave.js: which saved settlement stands on Create, by its id alone, in memory. For coming back.
- src/components/settlementDetail/savedPlace.js: the two previews (reader, version) on Create are entries of Create's own
  address, marked in history.state; in the Library they keep their addresses.
- src/store/freshSaveListRead.js: two asks for the same read in one moment share it.
- The site bar's Forge on a saved settlement with words not saved asks that page's own question first (lib/forgeFromBar.js).
- src/store/saveUnderWay.js: the mark of the settlement being saved, and what is out at the moment (a save, a roll).
- e2e/saved-on-create.spec.js: ten cases (saved, changed and seen in the Library and deleted there, the previews, unsaved
  notes, refused, signed out then saved, phone, and three of the second reading).

## The second reading: five points
1. A slow save does not put the old settlement over the new one. The settlement is marked at the press; when the save comes back
   it is tied to Create only if the same settlement still stands there, and useSavedOnCreate.js checks again that the row is the
   settlement in the editor. The save itself still lands in the Library. Held by cases with a save held back by hand
   (tests/ui/savedOnCreate.test.jsx, tests/store/saveUnderWay.test.js and the browser file). With the check at the save taken
   out, three cases go red; with the hook's check taken out, one does.
2. "{name} was saved, but did not join {campaign}. Add it from the Library." is printed on the saved page on Create, in the box
   "Actions" (folded or not) and in the docked row, for as long as the store holds it, also when it comes after the switch.
3. The page's code is asked for again after 2 and after 8 seconds, then the page's own words for a failure stand.
4. The way back to the first screen counts the editing page's own entry: no dead Back after Forge.
5. While a save is out ("Saving...") the dice for people and history rest, and while a roll is out the save line rests.

## The named unit tests, first round
481 files that name what this lane touches, run here and (the files with a red) over the start commit e604dbd5. 107 of the
start commit's reds stand here too, with the same messages; none of them is this lane's. Two were this lane's and are set to the
new truth: the Guide's sentence in aboutCurrent, and the count of files /forge reaches in phoneChromeFloor.census. The 36 new
cases are green (createSave, savedPlace, savedOnCreate, savedOnCreateReading, one more in freshSaveSharingPage).
`npm run build` is green, the first page's size too. `verify:dist` is red in the engine and data bundles, the landing fixture and
the sitemap, none of which this lane touches.

## The unit tests, second round
251 files that name what the second round touches, 2902 cases, 80 red. 63 of these were known from the start commit in the first
round. The files with the other 17 were run alone, here and over the start commit: 10 are red there too, with the same messages;
6 (townPagesAddingActions) were timeouts on a full machine and are green alone on both sides; 1 was this lane's and is set to the
new truth (libraryDetailNoApplyRegenerate reads the source of the two dice, which now also carry `disabled`).
`npm run build` is green.

## The browser files, second round
e2e/saved-on-create.spec.js: ten cases, green. The files of the save line (draft-saved-state, draft-share-line,
draft-actions-box, box-action-lines, flow-c-save-journey, back-one-screen, made-town-actions, notes-in-place, phone-reads): 57
green, 3 red, all in box-action-lines on the saved page's line "Change settlement", red at the start commit too. The other older
files were not run again in this round.

## The browser files, first round
51 older files on Create, the draft's actions, the saved page, Community,
Versions and Edit mode: 276 cases green, 13 red. Each red was run again here and over the start commit:
- red at the start commit too: box-action-lines (three; the saved page's line "Change settlement"), bookmarks-one-spot (the
  short window), corner-buttons-box (the landing), dossier-bookmarks (two windows), frame-floating-panel (the saved page).
- unsteady at the start commit too, by the frame or by the town drawn at random: top-picture (the desk's pull; 3 of 6 there,
  2 of 6 here), town-changes-kept (the trade good after a reload), chronicle ("Artisans against" on Overview and Plot hooks).
- green when run again alone, the machine was full: change-settlement (the grey blot), dossier-bookmarks-box (the folded box),
  dossier-bookmarks (the right side).
34 of the older files waited for the draft's "Saved to Library"; they now wait for the saved page (e2e/support/savedOnCreate.js).
Four measure the draft's own saved lines and hold the list's read back, the one state in which those lines stay.

Looked at: 1440 by 900, 1920 by 1080, 1024 by 768 and 390 by 844, before and after the press and on all 24 tabs after it. At the
three larger windows nothing moves by a pixel.

## The Guide, for the chair's reading
Changed, one sentence, in "Change a settlement" (src/components/HowToUse.jsx):
- old: "On a tablet or larger screen, press Visit beside the settlement in the Library."
- new: "On a tablet or larger screen, save a new settlement, or press Visit beside a saved one in the Library."
The sentences on saving and on sharing are still true and stand as they were.

## Known
- On a phone, at the very top of the page, what stands under the dark bar goes down by 33 px at the switch where the two dates
  ("Created on", "Last updated") do not fit beside the name. Further down the page the words read stay where they are.
- src/components/BuyThisDossier.jsx saves first and ties the id to Create without the mark of point 1. It is hidden for this
  release (config/buyThisDossier.js); it needs the mark before it is shown.
- If a settlement is discarded while its save is out and the campaign then refuses it, the sentence of point 2 has no place on the
  bare form.
- Where the Library's list cannot be read after a save (three tries), the draft stays, with "Saved to Library" and "Share".
- A settlement opened in the Library and then found under Forge, which Create drew as a draft, is drawn as its own page too.
- The browser cases could not show "Preview as reader" on Create, for the local library has no server to answer it; its place
  there is held by tests/components/savedPlace.test.jsx.

## How to run the proof
`npx playwright test e2e/saved-on-create.spec.js --project=chromium --trace off`. The committed
supabase/functions/_shared/engineBundle.js is older than engine-generate/index.ts on this base, so the browser tests' engine
server does not start until `npm run build:edge-shared` has been run (its output is not committed on this lane).
