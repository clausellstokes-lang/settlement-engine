# The style guide lane: where it stands

Branch `lane/guidelines-2026-12-24`, on the ground of e604dbd5d4 (merged in at ac08b49b60).

## What stands

- `docs/BRAND_AND_STYLE.md`, its half on the look, and the cures of the site that go with it (ten commits).
- The guide read whole. Added: the words it uses, how a page is begun, which page is narrow and which is wide.
  Put right: the fourth word for health, the notice, what a red button is for, how a question answers, the bar at a phone's
  foot, where the paper of a long page ends. Said once: the ring, black and grey.
- Two places in the guide stand open on purpose, each marked "To be filled": how wide the paper of a page is, and where the
  paper of a settlement's page ends (another lane is changing both).
- The pages in a real browser (below).

## What was looked at in the browser

Every address of the site's list of routes, with a hub, a section and an entry of the Gallery and the Compendium, a forged and
saved settlement, `/status.html`, `/unsubscribe.html`, an address that is not found and a settlement that is not in the Library:
43 addresses, at 1440 by 900 and at 390 by 844, signed out and signed in by the mock sign-in, here and over e604dbd5d4. Of each a
whole picture, compared pixel by pixel, and the measures: title, words cut, words out of the window, sideways scroll, small
words, errors, and the ring on the skip link, a link, a button and a field.

Seen: nothing is cut, nothing scrolls sideways, no page has an error of its own. What differs from the start state is what the
commits name, and nothing else:
- the skip link, the square ring, and the ring on Forge's row of sizes (it was 2 px gold);
- the checkbox of the sign-in form, black where it was gold;
- a settlement not in the Library: the Library's own sheet, where the words stood on the painting; its title stands 31 px higher;
- the status and the unsubscribe page: paper, inks, fonts, the 32 px title, the narrow width. The button "Unsubscribe", its ring
  and its answer were looked at with a stand-in for the server;
- the one cream under the end of a page.
Also looked at: a page made to fail on purpose (32 px and 28 px title, "Reload", "Try again"), and Privacy and a settlement's
Overview as they print. Pictures that differed by the moment they were taken (a lazy picture, the corner arrow, the place an
address with a # had scrolled to, "Sign in" or the disc on a phone's brass plate) do so in both trees.
The site ran with the forge in the browser: the server bundle of the forge (`supabase/functions/_shared/engineBundle.js`) is
behind its function at the start state too, so the server's stand-in of the browser tests does not start. Not this lane's.

## Rules held against the code

Beside the tables, which `tests/docs/brandAndStyle.test.js` holds. True as they stood: no dark theme; five font files asked for;
the home title 58 and 34 px; one gold blot in the home page's head; the plate's menu; the words "Opening the page" and the seal;
the page not found; the page that broke; the first stop of the keyboard; the ring inside the painted head; the thick line under a
field and its absence of a ring; a drop-down's ring; the browser's own checkbox at 18 px; the switch; the two rows of tabs; the
dark bar, its crisis and its dates; the first letter in gold; the bookmark's two parts; the Library's row at a desk and on a
phone; the empty page; the fold signs; the twelve movements; less movement; more contrast; what prints; the PDF's head and foot
words; a mail's date; the card's sentence; the film's six parts; the weight of the paintings; the foot's row from A to Z; the
square corners; the pop-up that is only the sign-in.
Untrue, and cured: the notice that slides in (nothing mounts it; a notice is a line at the head of the sheet); a red button only
deletes (it also ends a share); the answers of a question; four words for health, not three; the painting over the foot (only under
a page shorter than the window); the arrow and the line in the phone's bar; the sides of a narrow sheet; which line reaches 3 to
1; where a dashed line stands; which words are still 12 px; the disc on the brass plate.
The old buttons "Forge your own" were named nowhere in the guide; the new ones, "Visit Cnocby" and so on, now are.

## What is next

1. The test comparison, still running (no test is red only here so far).
2. `npm run lint`, the type gates, the push, the closing commit.

## What is red and why

Not yet fully compared.

## How to run it again

`git worktree add --detach <folder> e604dbd5d4`, link `node_modules` into it, then the same list of tests in both trees:
`GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 <files>`.
The pages: `npx vite --mode e2e --port 5173` in each tree (another port, and another `cacheDir`, in the second), then
the same addresses in Chromium, the measures and the pictures compared.
