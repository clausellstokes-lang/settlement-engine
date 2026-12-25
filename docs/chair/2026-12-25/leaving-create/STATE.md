# STATE: leaving Create (lane/leaving-create-2026-12-25)

Cut from lane/wide-pages-2026-12-25 at 95145ded; lane/saved-on-create-2026-12-25 merged in as the first step.

## What stands
- src/components/generate/useLeavingCreate.js: the ways out of a town on Create. A press that leads away, or begins anew, is held and asked about;
  the browser's Back is not. A town forged is an entry of its own in the browser's history (hooks/useScreenSteps.js, `history.state.town`), over the
  screen it was forged from.
- src/components/generate/LeaveQuestion.jsx: the question, one answer, in the page's flow at the head of the town and just under the site's bar
  further down. src/components/primitives/InPlaceQuestion.jsx has a form with one answer.
- src/store/tabDraft.js: a visitor's town not saved is kept in its tab's own storage, never on the device, and only a reload of that tab, a tab the
  browser had put away, or the way back from a sign-in its save waits for takes it up again.
- src/hooks/useRoute.js: the last leave guard set is asked, and the one before it stands again when it goes. The guard is told the address.
- The words on the forge page, in the Guide and on the Privacy page.

## Next
1. The browser proof, e2e/leaving-create.spec.js.
2. The older browser files that read "Leave this draft?".
3. Back one subpage at a time on Account, the Library, the Gallery, About and the Guide.
4. The merge once more, the gates, the last commit.
