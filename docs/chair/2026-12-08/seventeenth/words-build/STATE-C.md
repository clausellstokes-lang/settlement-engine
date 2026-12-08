# WORDS-BUILD C: STATE

BASE: e5ce0621e7a1f9fb1fdc9df0f41f68d2bd96fc40 (`git rev-parse HEAD` at seating; the fourth join with wave 0 and the doors).
BRANCH: `lane/words-build-c-2026-12-08`. Chair: session_019yED1SKqbHW8cJMgVvEVp3. No pull request.

## The list (COMMON-WORDS-BUILD point 2)

`ROWS-C.tsv` beside this file: 436 rows, one a line (ruling, table, row, the table's mark, the first disposition, files).
Made by `node tools/rowListC.mjs <tables> | node tools/rowDispositionC.mjs`, over the words tables of the record
(`docs/chair/2026-12-05/sixteenth/site-look-research/words/`) plus `PAGE-library.md` (lane/site-words-7-2026-12-06),
`PAGE-account-4.md` (lane/site-words-8-2026-12-06), `PAGE-frame.md` and `PAGE-early-access.md` (lane/site-words-9-2026-12-06),
fetched by `git show origin/<lane>:<path>` into one directory. Sent to the chair in one line at 16:53 UTC.
First dispositions: 134 to build, 220 kept, 17 listed, 33 not built (door, by message), 5 dossier lines not built,
7 another builder's, 2 asked. The dispositions below supersede the file's first column where they differ.

ASKED OF THE CHAIR (held until ruled):
1. RULED-7 L1, L2, L9, L10 and DS4's ledger half live in `src/components/tableLedger/`, which the roadmap's 9.1 (MEAS:90)
   counts on the dossier side; the panel mounts only on the DM Screen.
2. RULED-1 B5 (`en.js:1853`) names "Account and About"; it prints on Account's Support section and on the Guide.

## The proof table

`tests/copy/wordsBuildC.pins.test.js` holds every row this lane built: file, the replaced line (must be gone), the ruled
line (must stand). `WORDS_BUILD_C_PRINT=1 npx vitest run tests/copy/wordsBuildC.pins.test.js` prints each row's file and
line (COMMON-WORDS-BUILD point 11, until the proof tool joins). Each ruling's commit was shown RED FIRST: the moved pins
and this table run against the base's source (the ruling's source diff reversed, then re-applied, sha256 of the diff equal).

## Built (CONFIRMED = executed here)

| Ruling | Commit | Rows built | Red first (base source) | Green (tip) |
|---|---|---|---|---|
| RULED-1 F | 34b5f02ba7 | 1 | 3 red | 60 of 60; plant reds 2 |
| RULED-9 | a56ea20cd2 | 19 | 28 red of 69 | 70 of 70 and 277 of 280 readers (3 red: base's, below) |
| RULED-7 | (next commit) | 30 | 40 red of 101 | 51 of 51 moved pins; 377 of 388 readers before the pins moved |

## THE OWNER'S LIST (old beside new; his veto by row id)

### RULED-1 (the footer, every page)

| Row | Old | New |
|---|---|---|
| F | © 2026 SettlementForge · Simulated, not AI-generated. | © 2026 SettlementForge. Simulated from constraints. |

### RULED-9 (the frame)

| Row | Where | Old | New |
|---|---|---|---|
| AM6 | account menu, the credits row | 1 credits; "..., 1 credits remaining" | 1 credit; "..., 1 credit remaining" (plural unchanged) |
| FW2 | feedback panel | Feedback, questions, comments, concerns, or troubleshooting. It goes straight to the team. | Tell us what you found, or ask a question. |
| FW3 | feedback panel, after sending | Thank you. Your note reached the team. | Thank you. Your note was sent. |
| FW8 | feedback panel, signed in | Sent from your account, so we can follow up. | Sent with your account's ID and email address. |
| RB2 | the route's error card | This can happen after an update. Reload to pull the latest, or try again. | This can happen after an update. Reload the page, or try again. |
| FE1 | the panel's error card, default title | This page would not open. | This part of the page could not be shown. |
| FE2 | the panel's error card | The rest of the realm stands. Try again, or turn elsewhere. | The rest of the page still works. |
| RT1 | the root card | Render Error | This page could not be shown. |
| RT3 | the root card, NEW under RT1 | (nothing) | Reload the page to try again. |
| LD2 | the launch dialog | Exports open when the site launches; your settlement is saved and will be ready. | Exports open at launch. Your saved work stays in your Library. |
| SE1 | the signed-out banner | ... Your work is saved. ... | ... Your work on this page is kept. ... |
| CS1 | the sync banner | Saving your changes to the cloud… | Saving your changes… |
| CS2 | the sync banner | Some changes could not be saved to the cloud. | Some changes could not be saved to your account. |
| CS3 | the sync banner's counts | (2 syncing · 1 failed) | (2 saving, 1 not saved) |
| CS4 | the sync banner, a failed write | Some changes could not be saved to the cloud. They are applied locally but may not persist: check your connection, then reload to confirm. | Some changes could not be saved to your account. Check your connection, then press Retry. |
| CS5 | the sync banner, a failed load | Campaign data could not be safely loaded. Retry to validate it again before continuing. | Your campaigns could not be loaded. Press Retry. |
| CS6 | the sync banner's close, read aloud | Dismiss cloud-sync warning | Dismiss this warning |
| T5 | the tab title of About | What this Is | About |
| EA3 | the Surveyor's workshop badge | Early access | In testing (the chair's pick, his to overturn) |

Conditions met: FW3, the thank-you follows only a write that did not fail: with no server set up the panel now prints the
kept failure line (FW5) and writes nothing (a new arm in `tests/components/feedbackWidget.test.jsx`). SE1, by execution:
`tests/store/sessionEvictionWorkKept.test.js` drives eviction, SIGNED_OUT and SIGNED_IN through the store's own auth
listener; the town in the editor and the persisted settings are there after; a plant that drops the town at sign-out reds
it, restored sha256 equal. So the ruled sentence is built.

### RULED-7 (the Library and the DM Screen)

| Row | Where | Old | New |
|---|---|---|---|
| N1 | the Library's tab title | Your Library | Library |
| N4 | the Library's eyebrow | Your settlements | (cut) |
| N6 | the ledger's heading with no campaigns | Settlements ({n}) | (cut; "Unassigned ({n})" prints when campaigns exist) |
| N8 | the rollback error; the destroy confirm | The library was restored ...; stays in your library | The Library was restored ...; stays in your Library |
| H1 | the Library's subtitle | Your saved settlements and campaigns. Reopen a town or export a dossier for the table. | Your saved settlements and campaigns. |
| H3 | the quota at the cap | 0 of 3 saves left on Wanderer · at cap | 0 of 3 saves left on Wanderer. |
| T2 | the search box | Search {n} settlements + NPCs + powers… | Search {n} settlements, NPCs and powers… |
| T5 | the sort | Tier | Size |
| T11 | the count with filters | {n} settlements · {k} filters | {n} settlements, {k} filters |
| S4 | reactivate, no slot | Choose an inactive settlement after freeing one of your three free slots. | Free one of your 3 active slots, then reactivate this settlement. |
| S5 | reactivate, slots full | Your three free settlement slots are already active. | Your 3 active slots are in use. Free one, then try again. (the chair's amendment) |
| S6 | reactivate failed | That settlement could not be reactivated. | That settlement could not be reactivated. Try again. |
| C6 | a frozen row | Free a slot or Upgrade | Free a slot or upgrade |
| C7 | reactivating | Restoring... | Reactivating… |
| C8 | a frozen row's export, hover | Export this settlement as a PDF, yours to keep even while frozen. | Export this settlement as a PDF. |
| B3 | the move menu, no campaigns | No campaigns yet | No campaigns yet. Make one with New campaign. |
| B5 | the bulk export failed | That export could not be created. Try again, or export settlements individually. | That export could not be created. Try again. |
| B8 | a delete while another runs | Another settlement deletion is already updating this campaign. Give it a moment. | Another deletion is still updating this campaign. Try again in a moment. |
| F6 | the World Book's line | the full record, for your eyes | the full record, for the DM |
| F11 | deleting a campaign | This campaign contains {n} settlement(s). They will become unassigned, not deleted.[ The saved map state will be lost.] | Its {n} settlements stay in your Library, unassigned. The rest of the campaign is deleted with it[, its saved map included]. This cannot be undone. (at n = 1: "Its 1 settlement stays ...", the builder's singular) |
| D1 | the DM Screen's eyebrow | At the table | (cut) |
| D3 | the DM Screen's subtitle | Your letter, your dossier, and the two faces of the table. | (cut) |
| D5 | the empty screen's kicker | Nothing on the table yet | (cut; the title "Open a settlement" stays) |
| D6 | the empty screen | Open a settlement from your library to set the table: its dossier, its ledger, and its auspices will gather here. | Open a settlement from the Library to show it here. ("the Library" is the link) |
| D7 | the dossier card's kicker | At a glance / What the table sees | (cut; "Dossier" and "Player-safe" stay) |
| V2 | the Library signed out | Sign in free to save up to 3 settlements and keep them across sessions. | Sign in free to save up to 3 settlements. |
| V5 | the note's close, read aloud | Dismiss the library note | Dismiss the note |
| V6 | the samples' small capitals | Start from a sample. Or roll your own | Start from a sample |
| V7 | the samples' line | Three hand-picked seeds you can fork into {a draft / your own saves}. Each forks with a unique character. Same setting, different settlement. | Three samples you can fork into {a draft / your own saves}. |

F11's condition met (the builder reads the server's delete first): CONFIRMED by read. The service deletes the one
`saved_maps` row (`src/lib/campaigns.js:665-676`); the only cascades from that row are the import-dedupe and the
gallery-report rows (migrations 106:40, 173:39); no saved settlement references it; the store keeps every settlement
(`src/store/campaignSlice.js:691-720`); the registry marks `deleteCampaign` undoState none.

NOT BUILT in RULED-7: V4 (the Surveyor's note). The ruled line is one line in place of two; cutting (a) needs
`src/domain/display/guidanceNotes.js` (the two keys of the cell) and `src/domain/display/guidanceRegistry.js:317`
(which prints (a) by key), both domain files, and `tests/domain/guidanceNotes.test.js` forbids one line in two keys.
Listed, not guessed. N3 (not accepted this release), C17, B6, L11 (by message), H5, C13, F4, F14, H4, B7, D10-D12
(door), L1, L2, L9, L10 (asked).

## MOVED (the old no longer stands)

| Ruling | Row | Ruled old | What stands now | Changed by |
|---|---|---|---|---|
| RULED-9 | T12 | Set a New Password | Set a new password (already the new: counted standing) | 689a80e337 (wave 0, P30) |
| RULED-9 | T13 | Purchase Complete | Confirming your purchase | 689a80e337 (wave 0, P30) |

## Reds that stand on the base (run at the base worktree, same file, same names)

- `tests/copy/voiceMechanics.test.js`: 2 red at base and tip (row V1 below).
- `tests/docs/enforcement-claims.test.js`: 2 red at base (a doors STATE file's claim), 2 at tip.
- `tests/components/phoneChromeFloor.census.test.js`: 1 red at base, the same seven lines at the tip (`/create`,
  `/settlements`, `/realm`, `/map`, `/gallery` floored +1; `/realm`, `/map` roots 2 -> 3).

## The join's row V1 (seating prompt point 4)

`tests/copy/voiceMechanics.test.js` is red at the base (CONFIRMED, 2 red): `src/components/gallery/CampaignStatePanel.jsx`
bang 2. MEASURED: the two marks are `(?<!` and `(?!` in the template literal that is the first argument of
`new RegExp(...)` in `tokenRe` (line 81): code, not text. The JSX arm reads literals through
`tests/helpers/jsxLiteralWalk.js :: scanJsxTree`, which has no pattern class; the `.js` arm's reader
(`stringLiteralContents`, its E10) skips a `RegExp(...)` pattern and the JSX reader does not. NO PRODUCT LINE CHANGED.
For the chair: the arm's misreading.

## Next

RULED-4 section 5 and T-1 (the transfer panel's edit is in the tree, not committed), then RULED-6, RULED-8.
