# CURES REDS 1: STATE (kept current at every push)

Seat: CURES REDS 1, a builder of the TWENTY-FIRST chair (session_019yED1Q88q87QZZumdG6rAK). Session:
session_019yED1Se5hWiEwowuEKJDvj. Seated 2026-12-16 at about 00:58 UTC by message (no start file on the record yet;
the chair writes it as `prompts/START-CURES-REDS-1.txt`). Branch `lane/cures-reds-2026-12-16`, made at
`bb487ca572c72aee94e1f5663254fab17a45013c` (THE SECOND MERGE, the tip of `lane/fifth-join-2026-12-13`), checkout equal.
Read: COMMON-TWENTIETH, COMMON-TWENTY-FIRST, X-7 and X-8 of the chair's file (no newer entry at 01:00 UTC), the
joiner's STATE at the base, the lanes' sections TO FIX AFTERWARDS, the seven merge commits of the one merge.

## BASE REDS (run on `bb487ca5`, 01:03 to 01:25 UTC; by file, the count of red cases)

Unit runs (vitest, by name): `tests/design/*` whole by file and `tests/ui/frameFloatingPanel.test.jsx` (30 red of
519); the look and auth unit files (`tests/components/look*`, `tests/ui/look*`, `tests/ui/auth*`,
`tests/ui/*Look*`, `tests/components/primitives/editorHalo`: 18 red of 410); the sign-in's unit files outside
design (3 red: `arrowHeader` 1, `washWrapper` 2).

| file | red | unit of the seating |
|---|---|---|
| `tests/ui/authUiShell.test.jsx` | 1 | (1) THE SIGN-IN SHELL'S WIDTH RED: CURED, below |
| `tests/ui/frameFloatingPanel.test.jsx` | 3 | (2) |
| `tests/design/galleryListGuards.test.jsx` | 15 | (3) |
| `tests/components/lookPanelsPageHead.test.jsx` | 4 | (4) the panels' page head |
| `tests/components/lookPanelsFoldMarks.test.jsx` | 1 | (4) the fold marks' faith case |
| `tests/design/galleryFoldMark.test.jsx` | 1 | (4) |
| `tests/components/primitives/editorHalo.test.jsx` | 2 | (4) the editor halo's pinned markup |
| `tests/design/deepCraftKillList.test.js` | 4 | (5) borderRadius, boxShadow, rgbaLiterals, tintedCallouts |
| `tests/design/dossierDeviceCeilings.test.jsx` | 2 | (5) a ceiling list |
| `tests/components/lookPanelsEditStack.test.jsx` | 1 | (4) a look red |
| `tests/components/lookSiteGallery.test.jsx` | 1 | (4) a look red |
| `tests/ui/lookChromeIndexTabs.test.jsx` | 3 | (4); a TypeError in `ManageGallery.jsx:20` (`VEIL_MODES` undefined under the test's mock) |
| `tests/ui/lookPatternGuard.test.jsx` | 2 | (4) |
| `tests/ui/lookSiteHome.test.jsx` | 1 | (4) |
| `tests/ui/lookSiteHomePopulation.test.jsx` | 1 | (4) |
| `tests/ui/lookSiteSignOut.test.jsx` | 1 | (4) |
| `tests/components/arrowHeader.test.jsx` | 1 | (4) |
| `tests/components/washWrapper.test.jsx` | 2 | (4) |
| `tests/design/organicHousesTowns.test.jsx`, `organicPeopleTowns.test.jsx`, `organicSamples.test.js` | 2, 2, 1 | NONE of the seating's: stored fixtures and frozen states (a golden class; re-recording is not this seat's) |

Browser (scratch config, the container's chromium, workers 1, the first two servers): `e2e/signin-one-container.spec.js`
32 red of 98. Read: the width cases (SIGNIN 10 unit A, SIGNIN 12 P1) GREEN; the reds are forms not reached or
not found (the security question's "Start over", "Check your inbox", the Guide's "Create a free account", the short
sheet's lines, the two tabs' sequence), not a width. Not read further: not of unit (1). NOT YET RUN: lint, the frame's
browser cases, the first-paint budgets, the wash generator's check.

## UNIT 1: THE SIGN-IN SHELL'S WIDTH RED. CURED BY THE CHAIR'S RULING OF 01:30 UTC (the guard lifted for one property)

BUILT: in `src/components/auth/authUI.jsx` the reveal's style object gains `minWidth: 44` (one line; nothing else of
the file). The case is cured as it stands, not re-aimed. `authUiShell` and `signinSheet`: 22 of 22 green.

THE STOP, as sent:

THE RED: `tests/ui/authUiShell.test.jsx` "the show/hide toggle stands at the 44px target, not 36px":
`expect(toggle.style.minWidth).toBe('44px')` receives ''. WHAT CHANGED ITS WIDTH: no rule of the buttons' or the
link's lane. The case holds two re-aims met at FIFTH JOIN 14's merge 74 (`7a6a78cb8`, its message): the panels'
44px width floor, written when the toggle was the shared IconButton, and the look site's re-form of the toggle as the
word "Show" in the shared Button, held 44px tall (`src/components/auth/authUI.jsx`, the password field's reveal).
The shared Button sets no width floor (it never did). The page does what the test asks only by a width floor on the
toggle in `authUI.jsx`, a file of the sign-in pop-up: STOP by the label. No ruling took the 44px width floor away
(the test's own note: "never under the 44px it had"), so a re-aim is not open. Nothing changed by this seat.

## CHOICES MADE, FOR STRIKING

None.

## RESUME PLAN (a successor ON ANOTHER ACCOUNT starts here alone)

1. Full clone, `npm ci`. Read COMMON-TWENTIETH.md, COMMON-TWENTY-FIRST.md, the seating message in `seats/` (or
   `prompts/START-CURES-REDS-1.txt`) and the chair's file X-7 onward on `lane/chair-2026-11-08`, then this file.
2. The base reds above are this lane's base figures (N-96 (d)).
3. Unit (1) is BUILT and pushed. Next: units (2) to (7) in the seating's order, each pushed alone by
   `git push origin HEAD:refs/heads/lane/cures-reds-2026-12-16`.
4. Browser cases: a scratch config outside the tree importing `playwright.config.js`, `testDir` the repository's
   `e2e`, workers 1, trace off, `launchOptions.executablePath: '/opt/pw-browsers/chromium'`, the first two web
   servers (specs that open :5174 need the second). Never committed.
