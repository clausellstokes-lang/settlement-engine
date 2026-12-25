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

## Next
The older browser files run to their end (running). 34 of them waited for the draft's "Saved to Library"; they now wait for the
saved page (e2e/support/savedOnCreate.js). Four measure the draft's own saved lines and hold the list's read back, the one state
in which those lines stay. Red so far: box-action-lines (three cases, red at the start commit too: the saved page's line "Change
settlement"), bookmarks-one-spot (the short window, not yet compared).

## The Guide, for the chair's reading
Changed, one sentence, in "Change a settlement" (src/components/HowToUse.jsx):
- old: "On a tablet or larger screen, press Visit beside the settlement in the Library."
- new: "On a tablet or larger screen, save a new settlement, or press Visit beside a saved one in the Library."
The sentences on saving and on sharing are still true and stand as they were.

## Known
- On a phone, at the very top of the page, what stands under the dark bar goes down by 33 px at the switch: the saved page's
  bar has two more lines there ("Created on", "Last updated"). Further down the page the words read stay where they are.

## How to run the proof
`npx playwright test e2e/saved-on-create.spec.js --project=chromium --trace off`. The committed
supabase/functions/_shared/engineBundle.js is older than engine-generate/index.ts on this base, so the browser tests' engine
server does not start until `npm run build:edge-shared` has been run (its output is not committed on this lane).
