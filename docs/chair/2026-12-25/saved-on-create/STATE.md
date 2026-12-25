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

## Next
1. The named unit tests over this commit; the older browser files that wait for the draft's "Saved to Library" set to the new
   truth.
2. Unit tests of the switch. 3. The Guide's sentences. 4. The four windows looked at on every tab.

## Known
- On a phone, at the very top of the page, what stands under the dark bar goes down by 33 px at the switch: the saved page's
  bar has two more lines there ("Created on", "Last updated"). Further down the page the words read stay where they are.

## How to run the proof
`npx playwright test e2e/saved-on-create.spec.js --project=chromium --trace off`. The committed
supabase/functions/_shared/engineBundle.js is older than engine-generate/index.ts on this base, so the browser tests' engine
server does not start until `npm run build:edge-shared` has been run (its output is not committed on this lane).
