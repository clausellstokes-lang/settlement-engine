# STATE: leaving Create (lane/leaving-create-2026-12-25)

Cut from lane/wide-pages-2026-12-25 at 95145ded; lane/saved-on-create-2026-12-25 merged in as the first step, and again once it had ended.

## What stands
- src/components/generate/useLeavingCreate.js: every road out of a town on Create. A press that leads to another page of the site, or begins anew
  here, is held and asked about; the browser's Back is not. A town forged is an entry of its own in the browser's history (`history.state.town`,
  hooks/useScreenSteps.js) over the screen it was forged from, so Back walks the town's pages, then stands on the forge page or on the form with
  its choices, then on the page before. An entry of a town that is gone (a Forward, a new load) leads back to that screen.
- src/components/generate/LeaveQuestion.jsx: the question, with its one answer, in the page's flow at the head of the town and just under the site's
  bar further down. Opened there, what is read moves down by its height (84 px at a desk): nothing is covered and the page does not scroll.
  primitives/InPlaceQuestion.jsx has a form with one answer (`cancelLabel` null), used here only.
- It goes when the town is saved, when another of its pages is opened, a control of it is pressed or words are typed into it, by Escape in it, and by
  Back. The bookmark's lines and "Actions" leave it standing, since the save is there.
- While a save is out ("Saving...") nothing is said to be lost. A press that leads away waits for the answer, the control pressed busy (aria-busy, dimmed,
  the waiting cursor): landed, it goes where it led with no question; failed, or ten seconds with no answer, the question stands. Going on in the town
  or Back lets the waiting press go. No new word is printed. The browser's Back does not wait;
  should the save then fail, its copy on the device is offered on the forge page ("A save was interrupted").
- A visited sample as its visit forged it (lib/sampleVisit.js, visitedAsForged: its text as one short number in the tab) loses nothing, for the same
  press opens it again: it is not asked about. A name, a die, a word in its notes, and it is asked about like any other.
- While the forging screen plays the question stands over it, just under the site's bar, on paper of its own.
- A key held from the press that raised the question does nothing to "Discard" until it is let go. The question's sentence is told with the group and
  with the button (aria-describedby).
- "Sign out" (store/authSlice.js, authSignOut; never clearAuth, the eviction's road) clears the settlement in the editor, its last change, a working
  copy and the copy on the device. That copy carries its owner's id and is offered to no other account (lib/pendingSaveDraft.js). "Sign out" stands
  on the Account page alone, so it cannot be pressed while an unsaved town stands on Create, and no question was needed there. The page places are
  entries of the tab's history that name a tab by its word and the settlement by its seed, no more; with no settlement standing they lead back to the
  forge page.
- A sign-in is no leaving: with Google or Discord, begun while a visitor's town stands, done, refused or given up, it ends on Create with the town
  (a mark in the tab for half an hour, store/tabDraft.js; App.jsx leads the site's root to Create while it stands). With "Save to Library" pressed
  first the town is then saved. That save was never made on this road before: the sign-in was announced before the store listened for it, so it
  waited for the next time the tab was looked at again. The start of the page now keeps the promise itself (authSlice.js, initAuth).
- A saved settlement after a sign-out from another device counts as saved.
- After a reload the walk back ends on the form where the town was forged from the form.
- src/store/tabDraft.js: a visitor's town not saved is kept in its tab's own storage, never on the device. It is taken up again by a reload; by a tab
  the browser had put away (`document.wasDiscarded`, or a load of the tab's own place whose page was never told that it was left); and while its save
  waits for a sign-in. By no other load. The 24 hours, and the rules that kept two tabs from taking each other's town, are gone with the one place
  they shared (store/persistProjection.js, persistMerge.js, settlementLifecycleHelpers.js).
- src/hooks/useRoute.js: the last leave guard set is asked, and the one under it stands again when it goes. A guard is told the address of the move.
- src/hooks/useLibraryPlace.js serves the Gallery's three lists too: Back from a settlement opened there stands at the same place in the list.
- No browser dialogue ("Leave site?") was raised anywhere in the site before this lane, for a town, notes or edits, and none is now.

## Words for a reader
1. "Leave without saving?" The question's first line (generate/LeaveQuestion.jsx).
2. "{the town's name} is lost if you leave now." Under it. A town with no name: "This settlement is lost if you leave now."
3. "Discard" Its one button, red.
4. "No account needed: 1 town a day, kept only if you save it." Under the forge page's title, signed out (copy/en.js, hero.ctaSubline).
   Old: "No account needed: 1 town a day, kept in this browser for 24 hours."
5. "Without an account you forge 1 town a day, its conditions left to chance, and it is kept only if you save it. The "Sample settlements" do not
   count." The Guide, first section (HowToUse.jsx). Old: "..., its conditions left to chance, and this browser keeps it for 24 hours. The ..."
6. and 7. The Privacy page, below.
Read and left as they stand, being true: the Guide's "No account is needed until you save. If you create one then, the settlement waits, and is saved
once you are signed in." and "With an account you can forge one after another, but only what you save is kept: save a settlement before you leave its
page."; Terms and Pricing, which say nothing of how long a town is kept; "A save was interrupted" on the forge page.

## FOR THE CHAIR
1. (Read by the chair: they stand.) THE PRIVACY PAGE, "Cookies and your browser" (legal/PrivacyPage.jsx; the three pins in tests/copy/pins are set to it).
   Old, one line: "Work you have not saved to an account, for up to 24 hours."
   New, two lines: "Without an account, a settlement you have not saved, until you leave its page or close the tab."
                   "A settlement whose saving was interrupted, for up to 24 hours."
   Two, because the copy that a stalled save leaves behind (lib/pendingSaveDraft.js, signed in) is still kept a day, as before.
2. A signed-in person's town not saved is still lost by a reload, as before this lane: only a visitor's is kept in the tab. The question and Back are
   the same for both.
3. A town kept on a device by the old rule when this goes out is not taken up.

## Back, one subpage at a time (each tried in the browser)
The Account's parts, an opened ticket, an opened conversation; the Library; About; the Guide's parts: right as they stood. The Gallery: Back went to
the list but not to the same place in it (1110 px off at a desk, 403 on a phone); cured, on a maker's page and a collection too. A maker's list or a
collection longer than its first page comes back with its first page alone, so a place beyond it is not reached.

## Tests set to the new truth
- tests/ui/createModeAsksBeforeDiscard.test.jsx, wizardBackOrigin.test.jsx: the new question, asked signed out too.
- tests/store/lifecycleRoundTrip.test.js, persistMerge.test.js, decreeRegistryPersistence.test.js, tests/lib/editTravel.test.js: no clock and no
  shared slot; the cases of two tabs are held of two tabs' own storages.
- tests/hooks/useScreenSteps.test.jsx: the option `alone` is gone with its one reader. tests/ui/homeHeroAnonGauge, homeHeroPricingLink: the new line.
- e2e: back-one-screen, made-town-actions, change-settings-line, draft-verbs-box, flow-a, saved-on-create: the new question's words (its slow save
  also answers it on the way to the Library, and waits the ten seconds for its press while the save is out); back-one-screen
  also reads the forge page after the town's first page.
- tests/ui/homeForgeAtOnce.test.jsx, tests/components/createFirstScreen.guards.test.jsx: the copy of an interrupted save is shown to its owner alone.
New: tests/store/tabDraft.test.js, tests/store/signInAndOutOnCreate.test.js, tests/ui/leavingCreate.test.jsx, e2e/leaving-create.spec.js, e2e/back-one-subpage.spec.js.

## Point 7 of the second reading
It fell away by the chair's later word: the press that waits (first at 4e37297f) stands. 0b17468c, which had taken it out, is overruled by the commit
after it.

## The other lane
lane/saved-on-create-2026-12-25 is merged in whole, its last commit "SAVED ON CREATE ENDS AGAIN:" among it.

## What was run
- Unit: 168 files that name what this lane touches, then 451 more (all of tests/lint among them, but for about 60 word and rule walkers of the
  engine that the time given did not reach). Every red was compared by name with the same files over the start commit (after the first merge): none
  is this lane's. tests/property/espionageRiderDormancyFence.test.js: green, its number unmoved.
- Browser, chromium: the two new files, and ten older ones (back-one-screen, made-town-actions, change-settings-line, draft-verbs-box, flow-a, flow-c,
  saved-on-create, questions-in-place, notes-in-place, draft-share-line).
- npm run lint, typecheck:ratchet and typecheck:domain:strict: green.
- Looked at: the question at the head of a town and far down it, at 1440, 768 and 390, signed in and signed out.

- After the second reading: each browser case for the chair's points 1, 2, 3, 4 and 8 was run over 882eddb7 (red) and here (green); then six
  browser files whole, 86 cases, green; 183 unit files that name what was touched, their reds compared by name with the start commit: none is this
  lane's but the two files set to the new truth above.

## Red, and not this lane's
e2e/saved-on-create.spec.js, "saved: the page stands in the draft's place": unsteady, by the town drawn at random. The page then moves by 23 px at the
switch. 1 run in 5 here, 4 in 8 over the start commit, the same 23 px. For the lane that made that switch.

## How to run the proof
`npm run build:edge-shared` first (its output is not committed), then
`npx playwright test e2e/leaving-create.spec.js e2e/back-one-subpage.spec.js --project=chromium --trace off`. Webkit is not installed here, so the
browser runs are chromium's alone.
