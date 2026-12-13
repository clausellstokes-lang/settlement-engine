# THE RENDERED CHECK (PLAIN MEASURE 1, unit 4)

Tree `739d33936a9d`. Script: `render-check.mjs` beside this file (its head note gives the three commands). The server
is the repository's own e2e local-data mode (`npm run dev -- --mode e2e`, on port 5199); the browser is the
container's own (`/opt/pw-browsers/chromium`, named by the script, no config committed, `playwright install` never
run). Signed in by the suite's own means: the `settlement_mock_auth` key that `e2e/flow-c-save-journey.spec.js`
seeds (a free-tier account). Desk width, 1280 by 900. Run at 22:44 UTC on 2026-12-13.

## WHAT WAS READ

90 states, every one reached: 36 routes from `src/lib/routes.js` signed out and the same 36 signed in (`/`, `/home`,
`/create`, `/pricing`, `/about`, `/about/guide`, `/about/what-this-is`, `/how-to`, `/roadmap`, `/compendium`,
`/gallery`, `/settlements`, `/account`, `/signin`, `/register`, `/reset-password`, `/set-new-password`,
`/verify-email`, `/confirm-email`, `/terms`, `/privacy`, `/refunds`, `/founders`, `/first-hundred`, `/covenant`,
`/bounty`, `/compare` and its three, `/screen`, `/workshop`, `/realm`, `/map`, `/admin`, and a path that does not
exist); the sign-in dialog and its register view, signed out; a settlement made on `/create` (a village, by the
suite's own controls) and its dossier's top groups (Summary, Systems, World, Notes, DM Notes, AI Notes, Chronicle),
signed out and signed in. Each state's visible text (`innerText`) and every `title` and `placeholder` is split into
lines and each line matched to a census row (exactly; through a row's built parts; or as a line made of rows).

## WHAT IT FOUND: THREE CLASSES THE CENSUS MISSED, NOW IN THE TOOL

| class | found on | the cure in `census.mjs` | rows it adds |
|---|---|---|---|
| a string inside an array handed to a call (`Object.freeze([['top_voted', 'Top voted'], ...])`) was dropped as the call's own argument | `/gallery` (its sort menu, `src/lib/gallery.js:30`) | only a call's direct argument is judged by its callee | in the 12,208 app rows (part of the 17,831 to 48,462 change below) |
| a sentence split by inline tags (`Hit <strong>Generate</strong>. Read the <strong>Overview</strong> tab first.`) was counted as fragments | `/about/guide` (`HowToUse.jsx:253`), the founders' pages | an element whose text runs through inline tags is one row | the same |
| `src/data` was not read: the roadmap's words live there (`src/data/roadmapLedger.js`) | `/roadmap` (14 lines) | `src/data` read, on two surfaces: ROADMAP, and DATA (the app's words and the town's catalog mixed: unit 6 splits them) | ROADMAP 17; DATA 27,521 |

The census after the cures: 48,462 rows; of them 12,208 on the app's own surfaces (the two mixed surfaces and the
files no import reaches set apart), MACHINERY 622 and UNSURE 2,087 there by rule.

## WHAT STAYS UNMATCHED, BY PAGE (after the cures)

Outside the dossier every unmatched line is built at run time from data, not a sentence the census lacks: a card's
"Village · Mountain" (the founding worlds' fixtures, 3 cards on `/`, `/home`, `/create`), "Welcome back, {name}.",
the prices' "$0.17/ea" and "34% OFF" (computed in `PricingPage.jsx` and `PurchaseModal.jsx`), "Dossier tabs:
{group}" (`HowToUse.jsx:441`, a template the census holds), the landing's crossing cards ("PENSHAW ⤬ CNOCBY ·
BORDER INCIDENT", a fixture town's own record), the account's e-mail. Three sentences match no row because their
text runs through a link or a fragment the joiner does not read (a known limit, below): `HowToUse.jsx:252` (an
`aside={<>…</>}` fragment), `FoundersHallPage.jsx:156` and `FirstHundredPage.jsx:75` (a link inside). Each is in
source and read by hand: no row is missing for them, only the match.

| page | unmatched, signed out | signed in | what they are |
|---|---|---|---|
| `/` and `/home` | 3, 6 | 3, 6 | fixture cards; the greeting |
| `/create`, `/workshop`, a missing path | 3 each | 4 each | fixture cards (the missing path and `/workshop` show the Create page) |
| `/pricing` | 8 | 8 | computed prices and a built table row |
| `/about/guide` | 6 | 6 | the template's heads, the aside fragment |
| `/about`, `/how-to`, `/bounty`, `/compare` and its three | 1 each | 1 each | one built line (these routes show one page) |
| the dossier, made: Summary | 14 | 12 | THE TOWN'S OWN VOICE: unit 6 |
| Systems | 60 | 31 | the same |
| World | 41 | 22 | the same |
| Notes, DM Notes, AI Notes, Chronicle | 2 each | 2 each | the town's name and a date |

In the dossier the unmatched lines are the town's content (written in `src/domain` and `src/generators`, which this
census does not read as the app's voice). They are unit 6's evidence and they already show its sorts: a form's
field ("Connection: Blacksmith Meera Iyer"), a tool's mark ("Docks/port facilities", "Military/Guard", "member of
Feudal Appointee", a raw dash), an app's word inside the town's line ("Governed by Household Council · Tense"). The
full list is `render-unmatched.tsv`.

## NOT REACHED, BY NAME

- The dossier's inner tabs below each group (Overview, Economics, Power, People and the rest are opened only as each
  group's first). A run that clicks every inner tab is the next step.
- A phone's width.
- States the suite makes that this run does not: a failed generation, a checkout's success and failure
  (`/checkout/success`, the flows e and f, which need the configured server on its own port), a saved settlement's
  page in the library (`/settlements/:id`), the gallery with entries, the account's sub-pages, the admin signed in as
  staff, the realm and the map with their doors open (tabled), the DM screen with a campaign.
- Toasts, and dialogs other than the sign-in and register views.
- The e-mails and the exports (no page prints them): counted from source only.

## KNOWN LIMITS

- The joiner reads inline tags inside an element; it does not read a fragment passed as a prop (`aside={<>…</>}`) or
  text that runs through a link component other than `a` and `Link`.
- A generated town differs from run to run (a new seed), so the dossier's figures move between runs.
