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
- e2e/saved-on-create.spec.js: seven cases (saved, changed and seen in the Library and deleted there, the previews, unsaved
  notes, refused, signed out then saved, phone).

## The named unit tests
481 files that name what this lane touches, run here and (the files with a red) over the start commit e604dbd5. 107 of the
start commit's reds stand here too, with the same messages; none of them is this lane's. Two were this lane's and are set to the
new truth: the Guide's sentence in aboutCurrent, and the count of files /forge reaches in phoneChromeFloor.census. The 36 new
cases are green (createSave, savedPlace, savedOnCreate, savedOnCreateReading, one more in freshSaveSharingPage).
`npm run build` is green, the first page's size too. `verify:dist` is red in the engine and data bundles, the landing fixture and
the sitemap, none of which this lane touches.

## The browser files
e2e/saved-on-create.spec.js: seven cases, green. 51 older files on Create, the draft's actions, the saved page, Community,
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
- After a sign-in the sentence "Saved to the Library as ..." stood under the draft's save line. That line goes with the draft, so
  the sentence is now spoken to a screen reader and not printed.
- Where the Library's list cannot be read after a save (three tries), the draft stays, with "Saved to Library" and "Share".
- A settlement opened in the Library and then found under Forge, which Create drew as a draft, is drawn as its own page too.
- The browser cases could not show "Preview as reader" on Create, for the local library has no server to answer it; its place
  there is held by tests/components/savedPlace.test.jsx.

## How to run the proof
`npx playwright test e2e/saved-on-create.spec.js --project=chromium --trace off`. The committed
supabase/functions/_shared/engineBundle.js is older than engine-generate/index.ts on this base, so the browser tests' engine
server does not start until `npm run build:edge-shared` has been run (its output is not committed on this lane).
