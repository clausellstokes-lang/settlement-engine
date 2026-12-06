# The site's plain defects: what binds every seat of this lane, and the three lists

The sixteenth chair, 07:44 UTC on 2026-12-06. Three builders work this lane on three branches cut from the fourth join. Each reads this file whole. Section A, B or C is a seat's own list; the other two are not to be touched.

BINDING, READ FIRST
1. Read whole: CLAUDE.md, docs/OPERATING_STANDARD.md, and from the chair's record branch (`git fetch origin lane/chair-2026-11-08`): `git show FETCH_HEAD:docs/chair/2026-12-01/fourteenth/COMMON-FOURTEENTH.md`. No pull request. Never --no-verify, never a force push, never `git stash`. No hosted database, no `supabase` command, no deploy, no migration written. You push ONLY your own branch.
2. WHERE THE DEFECTS COME FROM: the chair's study of our own website, filed on the record branch under `docs/chair/2026-12-05/sixteenth/site-look-research/`. Read `roadmap/SITE-ROADMAP-DRAFT.md` section 1 (its citation keys), section 4.L (the plain defects P1 to P38, one line each with its source) and the page entry of section 4 for each page you touch (its Keep list binds you: what is kept is not changed). The house measurements the sources cite are under `site-look-research/house/` and `tables/`. No picture is filed: you reproduce each defect yourself.
3. MEASURE FIRST: before a defect is touched, REPRODUCE it in the running app and say so (CONFIRMED), with the route, the state (signed out, a free account, a paid account) and the width. The repo's own e2e specs show how to serve a local build and stand in for an account (`e2e/*.spec.js`; the mock-auth seam in localStorage; the study's runner `site-look-research/house/scripts/cap.cjs` shows every state it used). Playwright is installed: `require('playwright')`, `chromium.launch()` with no options; do not install it again; no request leaves the machine (abort every request that is not localhost). A defect that does not reproduce is NOT fixed: say what you saw and leave it.
4. THE SMALLEST CURE. This is a defects lane, not a redesign: the site's larger changes come later, each after a sample the owner has seen. Fix exactly the defect, in the house's existing grammar. THE HOUSE LAWS BIND every pixel you add: no rounded corners, no drop shadows, no icons or pictograms (the owner's ruling; an arrow glyph or a chevron is an icon), no coloured left stripes, no gradients, no new colour, hairline rules only; links in running text are the body's ink, underlined; the site's header (the arrow painting), the page paintings, the footer's maker's mark, the "?" help marks and the purple launch skin are the owner's and are not touched.
5. WORDS ARE THE OWNER'S TO VETO. Where a cure changes or adds a word the visitor reads, take the word from words the product already prints wherever that is possible, keep it plain (no slogan, no contrast of the form "X, not Y", no rule of three, no exclamation mark, no long dash), put it in the copy file where the page's other words live, and LIST IT in STATE as a table: where, old, new, why. One name for one thing and one verb for one act, as the roadmap's section 3.1 (Words) sets them.
6. RED FIRST, EACH DEFECT ITS OWN COMMIT: a test that fails on the parent for the defect's reason, then the cure, then green. Each new test file gets its entry in `scripts/mutation-coverage-manifest.json` with a plant you have shown red and restored byte for byte. Walkers and ratchets stay at full strength; no spec is weakened, skipped or loosened; if an existing test PINS the defective behaviour, name it, say why the pin was wrong, and change only that assertion. A stored figure that moves (a golden, a ceiling, a baseline, a byte size, a corpus count) is NAMED in STATE with old and new and is NOT re-recorded: signing it is the owner's.
7. Gates never through a pipe: `sh scripts/gate-tail.sh <command...>`. Never `npx vitest run` with no path. Hours from `date -u` in the same command that writes them. A file you change is read whole first. CONFIRMED means executed here; the rest is PLAUSIBLE and said so.
8. LOOK AT YOUR OWN WORK: for each cure capture the page before and after at 1440 and at 390 wide and look at both with your own eye (read the pictures): nothing clipped, nothing overlapping, nothing scrolling sideways (`scrollWidth <= clientWidth`), keyboard focus visible where the cure touches a control. Pictures stay in your scratch folder; none is committed.
9. THE REPOSITORY IS PUBLIC. A pushed file says what is guaranteed. Nothing about how a hidden thing could be seen goes into any file; none of your defects should need it.
10. THE ROUTE: the platform refuses a seat's message to the chair; do not try. Your report is the FINAL MESSAGE OF YOUR TURN (300 words and one table: defect, reproduced or not, cure in six words, test, words changed) and your STATE file, pushed. Stop at about 300k tokens of context with the state written and pushed; say which defects are left, in order.

PROOFS, IN STATE, at the end: one row a defect (reproduced; red on the parent; green; the plant; pictures looked at); the table of words old to new; `tests/lint` whole, reds by NAME against the base's own reds (run the base once, in a scratch worktree, and list its red names: a red that is on the base is not yours and is not to be repaired); `tests/design` whole; the test files that name a file you touched; `npm run build` and the first-paint bytes before and after, with any stored size that moves NAMED.

THE COPY FILE IS SHARED BY THE THREE SEATS: change only the keys your own defects need, in place; reformat nothing; move nothing.

## Section A: the sign-in family, Account, the page after checkout, the command palette, titles

Branch `lane/site-defects-a-2026-12-06`. State file `docs/chair/2026-12-05/sixteenth/site-defects/STATE-A.md`.

| No. | The defect (the roadmap's 4.L has the source) | The chair's ruling on the cure |
|---|---|---|
| P2 | The Email address and Password fields draw no focus mark | The house's own focus mark, as other fields draw it |
| P3 | Sign in has no link to register; register's link back is low-contrast gold | One link each way, body ink, underlined |
| P4 | A select of 8 AI models is shown to a free account | A control an account cannot use is not shown to it. If the code shows a free account can use it, say so and leave it |
| P6 | The title says "Purchase Complete" over "We couldn't verify this dossier" | The title follows the page's state |
| P7 | The heading "Email confirmed" over "We could not confirm this link" | The heading follows the page's state |
| P8 | "You are signed in through your recovery link" with no recovery token | The line prints only when it is true |
| P9 | "on by default" beside switches drawn off | The words and the switch agree with the stored value |
| P15 | The command palette offers "Account" to a visitor who is signed out | Not offered to a visitor who cannot open it |
| P23 | Two links back in two spellings; "Go to Sign In" and "Go to sign in" | One spelling, sentence case, everywhere in the family |
| P27 | The staff-only refusal, "NOT THIS ACCOUNT", gives no way onward | One link onward, in words the product already prints |
| P30 | Titles and descriptions of routes, as the defect lists them | Each route its own title and description, from the page's own words |
| G | The rows of `tables/cross/words-by-page/README.md`, section g, that fall on these pages and are not a P number above: the mailed link under five names; the subscription page under three names; a label and its placeholder in the same words; the free plan under two names | One name for one thing. A placeholder that repeats its label goes. For the free plan: its NAME is the one Pricing prints; "free" is its price |

## Section B: the landing, Create, the wait, the Realm, the Library, the DM Screen, the shell, the dossier's first screen

Branch `lane/site-defects-b-2026-12-06`. State file `docs/chair/2026-12-05/sixteenth/site-defects/STATE-B.md`.

| No. | The defect | The chair's ruling on the cure |
|---|---|---|
| T | THE THREE FIRST-VISIT TEACHING CARDS ARE REMOVED (decided by the chair under the owner's deferral, 2026-12-06). They print one fixed example on every new account's first dossier, whatever the town holds (`src/components/dossier/FirstDossierCallouts.jsx`; their words in `src/copy/en.js`; their entry in the guidance registry) | A first dossier opens with no teaching card. The rest of the guidance system stays as it is. Name every test that pinned the cards, and the test that replaces it (no such card prints for a new account). Do this one FIRST |
| P5 | "Sign in to unlock" shown to an account that is signed in | The offer speaks to the account's true state |
| P13 | Six footer items are buttons with no link; at phone width the line wraps and leaves a bar at a line's end | Real links. No separator stranded at a line's end. Nothing is added to the footer in this lane |
| P14 | Two prompts in two styles for one event (a stale deploy) | One prompt |
| P16 | At phone width the Surveyor door lies over text and shows as a pale square with no label | It covers no text and carries its name |
| P17 | The six-station gauge wraps City and Metropolis onto a second row at phone width | Six stations on one row at 390 |
| P21 | In the wait, steps still to come are too faint to read; the monospace face named in the tokens never loads | Steps to come clear 4.5 to 1. A token names only a face the site loads |
| P22 | Arial on unstyled buttons on Create and in the content studio | Buttons take the house's face |
| P25 | The Realm's notice at phone width ends in no action | It ends in one action, in words the product already prints |
| P26 | A bad address shows Create with no word; a notice exists in source | The existing notice is shown. Its words go to the veto table as they stand |
| P28 | The DM Screen, when empty, gives no link to the Library | One link |
| P29 | A signed-in account sees the first-visit landing with no link to its saved town | One link to its Library, in words the product already prints |
| P31 | Three film files, 4,378 KB, are fetched before the visitor scrolls | Fetched when the visitor nears them. The films themselves and the register of `tests/build/aiMediaProvenance.test.js` do not change |
| G | Section g rows on these pages that are not a P number: a row's date printed as "Dec 6, 26, 12:09 AM"; delete in the Library drawn as a bin with no word | A date a reader can read, in the form the product uses elsewhere. The act named by its word; the bin goes (no icon stands alone) |

## Section C: the Compendium, the Gallery and the public frames, the About family, the legal pages, Pricing's words

Branch `lane/site-defects-c-2026-12-06`. State file `docs/chair/2026-12-05/sixteenth/site-defects/STATE-C.md`.

| No. | The defect | The chair's ruling on the cure |
|---|---|---|
| P10 | "A world that runs while you are away" is being built on one page and sold on another. MEASURED by the chair's fact-finder: nothing on a server advances a world; a realm set to living or autonomous is caught up in the browser when it is reopened, by whole weeks, 26 at most (`campaignAdvanceSession.js`, `simulationRules.js`). The Roadmap's "Building" is true. Pricing's sentence (`src/copy/pricingPage.js`, about line 32) is not: it speaks of "our servers doing it" | Verify the mechanism yourself first. Then Pricing's sentence becomes: "Set a realm to living, and when you come back after a week or a season the time has passed: wars resolved, prices moved, chronicles written." And the realm's own rule line for Autonomous (`src/components/map/SimulationRulesAxes.jsx`, about line 31), "advances and acts on its own while you are away", becomes: "catches up when you return, and acts on its own". Both go to the veto table. Do this one FIRST |
| P1 | Links on Terms and Privacy in the browser's own blue | Body ink, underlined. Not one character of the legal text changes: prove it by a hash of the text |
| P11 | The Gallery's tab order runs about 40 filter chips before the search box; 66 stops | The search box comes first in the order |
| P12 | The Gallery's filter names differ from Create's names for the same values | Create's names |
| P18 | The Compendium hub at phone width is three shrunk columns | One column or two that can be read at 390 |
| P19 | The entry link for "Village" lands on the Tiers and Routes table | It lands on Village |
| P24 | On the public frame and the Gallery's cards: the population given two ways; an unlabeled vote box; "1 votes" | One form for the population; the box says what it counts; "1 vote" |
| P33 | The Bounty page invites reports and never states the reward | Search the repository for what a reporter gets. If nothing states it, change nothing and report that the owner's fact is needed |
| P34 | The Gallery hubs' link back reads "Full gallery" with an arrow sign where the dossier says "Back to gallery" | One wording, no arrow sign |
| P35 | Two search boxes read "Search..." and "Search the whole Compendium…" | One wording that says what is searched |
| P36 | Three things are called "covenant" | As the roadmap's 4.I6 sets it: the page stays "The Portability Covenant"; the Hall's clauses become "The Founders' Covenant"; About's section names one or the other in full. To the veto table |
| P37 | On the two public frames, blocks below the fold wait unseen until scrolled to | Check with motion turned down: nothing a reader needs stays unseen; reduced motion shows everything at once |
| P38 | The smallest size is "Thorp" in the Compendium and "Thorpe" elsewhere | "Thorpe" is the reader-facing label by the house ruling of 2026-09-19. Change the label a reader sees, not a stored key; name any stored figure that moves |
| G | Section g rows on these pages that are not a P number: "Shared with the players by A game master." | The article agrees with its noun |

NOT IN THIS LANE: P20 (the Compendium's section length at phone width waits for the Compendium's own wave); P32 (the exhibit pictures in the build are the owner's, behind the provenance gate).
