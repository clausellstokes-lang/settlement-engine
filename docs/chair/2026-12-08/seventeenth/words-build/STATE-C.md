# WORDS-BUILD C: STATE

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

CLOSING WORD: WORDS-BUILD C3 STOP (5) RULED-10 (C3 built units 1 to 4: the reader's cure, the walker's three reasons, PQ-F3, L11's form; see "C3: WHERE THIS SEAT STOPS" at the end). C2 closed WORDS-BUILD C2 STOP PQ-F3; the predecessor's word was WORDS-BUILD C STOP RULED-8.

## WORDS-BUILD C2 (the successor; seated 2026-12-08 17:3x UTC)

STATE: `git rev-parse HEAD` at seating = b58a9d915dfc652254d8bc4ce8a38dbcf439aad6. The seating prompt named ce97ffaf6e as the
base; the branch's tip had moved four commits past it (495ba5593 RT2, b7c48cf1a the Session Ledger, 12ae478e0 T5 returned,
b58a9d915 STATE), the predecessor's own work after the chair's messages. A plain push can only build on the tip, so C2
builds on b58a9d915 and builds nothing those commits built.

### C2-1. D15 replaced (the line RULED-5 withdrew), CONFIRMED

| Row | Where | Old (built against the withdrawal) | New (ruled by message) |
|---|---|---|---|
| D15 | Account, Data and privacy, under "Delete my account" | This asks for your account and its saved work to be deleted. It is carried out after a short grace window, during which you can ask Customer Support to stop it. The Privacy page lists what is kept. | This asks for your account to be closed. After a short grace window your sign-in, email address and display name are removed; you can ask Customer Support to stop it before then. It does not delete your saved work or unpublish what you have shared: do that first. The Privacy page lists what is kept. ("Privacy page" stays the link) |

Red first: the pins table against the old source, 2 red of 81 (the two D15 rows); green after, with the six Account tests
that read the file: 117 of 117. The source diff's sha256 equal before and after the reversal (852c6ae9).

## AFTER THE STOP: THE CHAIR'S THREE MESSAGES (16:51, 16:57, 17:12 UTC, read at 17:18 UTC)

- RT2: built, by message (495ba55932). Arm `tests/ui/rootCardProduction.test.jsx`, red first, green after, a plant reds it, restored sha256 equal.
- ASK 2 RULED: B5 and every row of `AccountFAQ.jsx` are WORDS-BUILD B's. Listed as B's.
- ASK 1 RULED BY MEASURE, BRANCH (b) TAKEN: the one importer of `src/components/tableLedger/` is `src/components/screen/DmScreen.jsx`
  (itself imported only by `src/AppViews.jsx`). Run before and after, by name: `tests/ui/safetyReaderBytes.test.jsx`,
  `tests/components/tableLedgerPanel.test.jsx`, `tests/ui/dmScreenWizardNewsPrivacy.test.jsx`, `tests/ui/oracleRemoved.test.jsx`,
  `tests/build/tableClerkLazy.test.js`, `tests/copy/dmScreenEmptyLibraryLink.test.jsx`, `tests/security/screenLetterFeedAtRest.test.jsx`.
  safetyReaderBytes is RED AT THE BASE (CONFIRMED at the base worktree): 3,235 reader surfaces differ from its pins; the
  list is identical, line for line, at the base, at my tip before, and after the ledger commit. Everything else green.
  BUILT in a commit of its own (b7c48cf1a7): L1 ("The Session Ledger", the kicker "At the table" cut, at TL:178 only;
  the no-town card at TL:148 is untabled and keeps its kicker), L2 ("Record what happened at your table. Your own words
  are kept with each entry."), L9 ("{n} to apply"), L10 ("Apply them"; pin `tableLedgerPanel.test.jsx:187`, `:216`
  moved), DS4's ledger half ("Kept verbatim on the receipt. Flavor only: the engine does not read it.").
- THE CHAIR'S CORRECTION ON TITLES: RULED-9 T5 (About's tab title) is WORDS-BUILD B's. My build of it is RETURNED to
  the base's line (its own commit after b7c48cf1a7); the T5 row in the owner's list above is B's to build. T12 is B's too
  (it stands already). N1 ("Library") is mine and stays.
- LEFT: RULED-10's five rows (N5, N6, A19, A20, A21 as amended; read `RULED-10.md` sections 1 to 4 and 8 and
  `NAMES-AND-VERBS.md` on lane/site-words-11-2026-12-08), after RULED-8, each in a wording commit of its own.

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
| RULED-7 | 165dfa3aa6 | 30 | 40 red of 101 | 51 of 51 moved pins; 377 of 388 readers before the pins moved |
| RULED-4 s5, T-1, DS4 | 9290849346 | 14 | 17 red of 74 | 164 of 165 readers (1 skipped) |
| RULED-6 | 46f8714db8 | 12 | 21 red of 91 | 153 of 153 readers |

The named gates after each ruling (CONFIRMED, each through `sh scripts/gate-tail.sh`): `tests/copy` whole red only by
voiceMechanics (2, the base's); `copyKeyResolution.walker`, `samenessCensus.walker`, `errorCopyBaseline` 38 of 38;
`prerenderRoutes`, `metaShell`, `sitemap` 34 passed, 6 skipped. The selling door's table names
`settlements/SaveQuotaMeter.jsx`: `sellingDoors`, `sellingDoorsPricingPage`, `doorSites.walker` 29 of 29 at the base and at
the tip. No other door table names a file this lane changed (searched by file name).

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

### RULED-4 (the Account page: head, errors, Data and privacy; the transfer panel; the import dialog)

| Row | Where | Old | New |
|---|---|---|---|
| A1 | the Account page's eyebrow | Your account | (cut) |
| E1 | a failed profile save (only when the service sends no message) | Profile update failed | Your profile was not saved. Try again. |
| E2 | the billing portal failed (same) | Billing portal failed | The billing page did not open. Try again, or write to Customer Support. |
| D4 | Data, import | Imported records are added under this account, never overwriting unrelated work. | Imported records are added to this account. Nothing you have is overwritten. |
| D9 | Data, export failed | Your saved settlements could not be loaded. Please try again. | Your saved settlements did not load, so nothing was exported. Try again. |
| D11 | Data, delete content | Permanently remove all your saved content. This cannot be undone. | Remove all your saved settlements or all your campaigns. This cannot be undone. |
| D12 | Data, the delete confirm | Delete all {settlements}? This permanently removes … | Delete all {settlements}? This removes … |
| D15 | Data, delete my account | This requests permanent deletion of your account and all associated data. There is a short grace window during which you can contact support to cancel. | This asks for your account and its saved work to be deleted. It is carried out after a short grace window, during which you can ask Customer Support to stop it. The Privacy page lists what is kept. ("Privacy page" is a link) |
| D16 | the delete confirm's button | Permanently delete | Delete my account |
| D17 | after the request | Your deletion request has been received. Your account is scheduled for removal and we are signing you out now. Contact support if this was a mistake. | Your deletion request has been received. Your account is scheduled for removal, and you are being signed out. Write to Customer Support if this was a mistake. |
| D18 | under the delete block | Deleting your account erases your data per our privacy policy. | (cut) |
| AC4 | AI and keys | Your key is stored encrypted, used only server-side, and never shown again after you save it. | Your key is stored encrypted and read only on the server. It is not shown again after you save it. |
| T-1 (G9) | a founder's Account page, "Founder seat transfer" | Founder seats can change hands through the official transfer process. Transfers are coming under the published terms. | (cut: the panel prints nothing while its switch is off; with the transfer switch off only the buyback may show, under its own switch, which is off) |
| DS4 | the campaign import dialog | Your words (kept verbatim, shown in the chronicle, never changes the mechanics) | Your words (kept verbatim, shown in the chronicle, does not change the mechanics) |

D19 ("Yes, delete permanently") KEPT, as the chair ruled against the seat. D11's "This cannot be undone." checked
(RULED-6 s3): the wipe calls `removeSavedSettlement` and `deleteCampaign`, both undoState none in the registry, and the
service deletes the rows. DS4 proven by read: an imported row's flavor reaches only the history line's text
(`src/domain/tableEvents.js:205`, `:351`; `src/lib/campaignImport.js:143`). DS4's ledger half (`TableLedgerPanel.jsx:225`)
HELD with ask 1. T-1 BUILDER'S NOTE: the panel printed "Loading…" under its heading while the read ran; it now prints
nothing until the switch is known (an arm: `tests/components/accountSeatTransferPanelSilent.test.jsx`).

### RULED-6 (the Account page: privacy panel, image, recovery, Preferences, deletion)

| Row | Where | Old | New |
|---|---|---|---|
| P10 | the research switch's title and name | You're helping improve the generator | Generator research |
| P14 | the reserved switch's title | AI-prose research (coming later) | AI-prose research |
| P15 | the reserved switch's line | Reserved for future prose-quality research. Off, and gates nothing today. | This switch is off and controls nothing. |
| P16 | the reserved switch's note | Not used yet. | (cut) |
| ID3 | Profile, the image | ... The original file, and anything your camera recorded in it, never leaves this browser. | ... stays in this browser. |
| ID4 | Profile, no image | Without an image you keep your initial, which is a perfectly good way to appear. | Without an image you keep your initial. |
| SQ2 | Security, recovery questions | Pick two questions and answer them. We will ask one of them at random if you ever need to recover your account. | Pick two questions and answer them. When you recover your account, you are asked one of them, chosen at random. |
| SQ7 | the same, the other form | Set two questions and answers. If you ever forget your password, we will ask one of them at random to confirm the account is yours. | Set two questions and answers. If you forget your password, you are asked one of them, chosen at random, to confirm the account is yours. |
| EP3 | Preferences, the load failed | Email preferences could not be loaded. No consent setting was assumed. | Email preferences did not load. Nothing was changed; press Retry. |
| EP6 | Preferences, product updates | Occasional notes when a meaningful new feature ships. Rare, never a newsletter. | Notes when a new feature ships. |
| EP8 | Preferences, the "Realm activity" switch | Realm activity; Nudges when a saved realm has stirred and there is something new to review. | (the switch cut from the list; nothing stored changes) |
| X2 | Data, deleting all campaigns | Delete all campaigns? This removes {n} campaigns. | ... This removes {n} campaigns. The settlements in them stay in your Library. |

## MOVED (the old no longer stands)

| Ruling | Row | Ruled old | What stands now | Changed by |
|---|---|---|---|---|
| RULED-9 | T12 | Set a New Password | Set a new password (already the new: counted standing) | 689a80e337 (wave 0, P30) |
| RULED-9 | T13 | Purchase Complete | Confirming your purchase | 689a80e337 (wave 0, P30) |
| RULED-8 | SB1 | Subscription & Credits | Subscription (`account.subscriptionHeading`, the joiner's read; not re-checked here) | wave 0 |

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

## LEFT: RULED-8 WHOLE (the Account page's rest), for a successor

STOPPED at my line (COMMON-SEVENTEENTH point 6) at the end of RULED-6. RULED-8 is not begun: no file of it is changed
here. Its rows (`ROWS-C.tsv`, ruling RULED-8; the table `PAGE-account-4.md` on lane/site-words-8-2026-12-06): PS5,
FB2-FB4, SE5, SE10, SE13, SE14, RQ2 (NEW, a builder's condition), SB2, SB4 (the chair's amendment: the clause prints only
while the free narration is unused, read from the server's fact, else cut), SB6, SB9, PH2, AR2, AR6 (NEW, a builder's
condition), RF1, RF2 (the chair's form), RD1, RD2, RD4, RD6, MS2, MS3, MS5, MS6, MS8, SU2, TK2-TK5, TK7, DA1, DA3 (the
condition: read the import's failure path first), DA4, DA5, DA10, DA11 (`src/store/accountImportBody.js:771`), AK1, AK2,
AK4, AK6, AK8, AK9, AK11, AK13, AK14 (the condition: read where a Surveyor request spends), AK15, AU2, AU3, SO1; SE11
(the two-factor block cut); PP1-PP6 (the product-defaults block's mount withheld). SB1 is MOVED (above). Not built:
ID7, TK9 (by message); SB3, DA8 clauses, DA9, DA12, DA14, DA15 (door reader); PP5 (door). Pins: `PAGE-account-4.md`
section 3.3. The SAME TOOLS resume it: add RULED-8's rows to `tests/copy/wordsBuildC.pins.test.js`, move the pins, run
the readers (`grep -rln` of the changed files' names under `tests`), red first by `git diff src > p; git apply -R p`, run,
`git apply p`. THEN COMMON-REBUILD point 11 (merge the join, `git fetch origin lane/fourth-join-2026-12-06`), the
gates again, and the close.

ALSO LEFT: the proof tool's run (COMMON-REBUILD point 9) when REBUILD-GUARD 1's tool has joined; the two asks above.

### C2-2. The presumed-things walker (T-31 by message), CONFIRMED

`tests/lint/presumedThings.walker.test.js` run by name at the seat's base (b58a9d915): RED, 2 arms. Fresh hits, all
"house: library": X2 (AccountDataPrivacySection), LD2 (AvailableAtLaunchDialog), D6 (DmScreen), F11 (CampaignFolder),
N8 (DestroySettlementControl), each a line that names the site's own Library page (case (ii)); and
`src/components/generate/PlaceInRegionCard.jsx` "No campaigns yet. Create one in the Library, then return here.", which
came with the doors' 7a0b0c124a, stands in the fourth join's base e5ce0621e7 with no row there, and is no file of this
lane: THE BASE'S RED, not banked here. Stale rows: DmScreen 2999d5f98d5744b9, DestroySettlementControl c7bddc311f4de38c,
SampleDashboard feb39e6fa6d31abd (V5's old line).
DONE: the two reasons appended as the last two keys of `reasons`, in the ruled order and texts; the three stale rows out
by `node scripts/presumed-things-door.mjs --shrink` ("removed 3 stale rows"); the five lines banked BY HAND under
`after-base: site-library-2026-12` by `node docs/chair/2026-12-08/seventeenth/words-build/tools/presumedHandBankC.mjs
'after-base: site-library-2026-12' <list.tsv>` (each list line must match exactly one fresh hit). The pins file's
`HAND_BANKED` lists the rows; an arm asserts the register's rows under each reason, in those files, equal it.
After: the walker red by ONE arm, ONE hit, the base's PlaceInRegionCard line; no stale row. The reason
`after-base: words-2026-12` has no row yet and the walker does not red on it.

### C2-3. The Account page's rows ruled by message (11 rows), CONFIRMED

| Row | Where | Old | New |
|---|---|---|---|
| X7 (D17) | Data, after the deletion request | Your deletion request has been received. Your account is scheduled for removal, and you are being signed out. Write to Customer Support if this was a mistake. | Your deletion request has been received, and you are being signed out. Write to Customer Support if this was a mistake. |
| P5 | the privacy panel's lead | Your private campaign text, NPC secrets, and notes are never collected. | Your own campaign text and notes are not collected for this. |
| P6 (and X9) | the privacy panel's lead | Research is anonymous and off by default; you can change this anytime, and deleting your account erases your data. | Research is off by default and pseudonymous; you can change it at any time. |
| P7 | the privacy panel, Do Not Track sent | Your browser sends "Do Not Track", so all telemetry is off regardless of these toggles. | Your browser sends "Do Not Track", so these switches are off and no usage or research data is sent. |
| P11 | Generator research, its line | SettlementForge studies the anonymous structure of settlements (tiers, counts, conditions) to make generation better. Never your names, prose, or secrets. It's off by default; you can turn it on or off here at any time. | SettlementForge studies the structure of settlements (sizes, counts, conditions) and their seeds, under a pseudonymous id, to make generation better. It does not copy the names or text you write. It is off by default; you can turn it on here at any time. |
| P12 | the market switch's title and name | Anonymous market research | Market research |
| P13 | the market switch's line | Include your usage in anonymous, aggregate market research (which systems and settlement shapes players build) that may be shared or licensed to the worldbuilding market. Aggregate-only and never tied to you: no names, prose, seeds, or campaign content. Off by default. | Include your usage in market research (which systems and settlement shapes players build) that may be shared or licensed to the worldbuilding market. Only totals across many players are shared. Off by default. |
| EP7 | Preferences, the "Referral rewards" switch | Referral rewards; When a friend you referred subscribes and a reward lands on your account. | (the switch cut from the list; its column and stored values stay) |
| EP9 | Preferences, the footnote | Account and payment emails (receipts, password resets, and email confirmations) are always sent and are not affected by these settings. | Other mails about your account are sent whatever these settings say. |
| ID7 | Profile, the public identity | the switch "Show my name and image publicly" and its sentence "Your name and image appear on your published settlements, maps, and campaigns, and (if you hold a chair) the Founders' Hall. Turn this off and both disappear from every public page at once; your image stays in your account." | (the switch and the sentence cut; the column and every stored value stay) and one line: "Your public name appears on what you publish to the Gallery. Your image is shown only on this page." |
| TK9 | Support, under the ticket form | (nothing) | The ticket also records which browser and system you use. (NEW) |

ID7's CONDITION, read first (CONFIRMED by search at b58a9d915 plus this lane's commits): the image mounts through
`PublicAvatar` only in `src/components/account/AccountIdentitySection.jsx:259-260` and
`src/components/account/AccountProfileSection.jsx:80` (the Account page); `publicIdentityOf` (src/lib/publicIdentity.js)
has no caller outside its own file; the switch's column `public_identity_opt_in` is read in `src` only by the section
itself and the resolver (also held by `tests/lint/publicIdentitySingleRender.walker.test.js`, "the consent flag is read
ONLY through the resolver"); no file under `supabase/functions` names `avatar_url` or `public_identity_opt_in`. No public
page shows the image or reads the switch: BUILT. The section no longer reads or writes the column.
X12 (the mail after the request, `supabase/functions/account-actions/index.ts:498-503`): SERVER TEXT, listed and not
built. Its ruled words: "After a {n}-day grace period your sign-in, email address and display name are removed and the
account is locked. Your saved work and what you have shared are not deleted." X8 (D18) was cut already (RULED-4).

Red first: the moved pins and the pins table against the old source, 17 red of 115; the source diff's sha256 equal after
(f50546ee). Green after: the 23 readers of the changed files by name (list below) 249 of 250; the one red is
`tests/store/phantomQuota.test.js` F3, RED AT THE BASE b58a9d915 (CONFIRMED in a worktree of it): RULED-7 H3 cut "· at
cap" and line 229 asserts /at cap/. Asked of the chair (17:5x UTC); not touched.
Pins moved: `tests/ui/privacySettings.test.jsx:76-82,137`, `tests/ui/privacyDefaultWordsContract.test.jsx:36-37`,
`tests/ui/accountDataPrivacySection.test.jsx:336`; the pins table's D17 row became X7; 12 new rows and one arm (EP7, the
list as it prints).
Readers run: accountShareTakeDown, privacyPolicyParity, wordsBuildC.pins, consent, emailPreferences (lib),
premiumGateSingleSource, publicIdentitySingleRender.walker, emailPreferences.pglite, profileColumnGrants.pglite,
customContentReaders.walker, phantomQuota, accountDataPrivacySection, accountEmailPreferences, accountPage.deleteAll*
(3), accountPage.smoke, accountTicketsUnconfigured, accountW4d, privacyDefaultWordsContract, privacySettings,
publicAvatar, publicIdentity.

THE WALKER (T-31 case (i)), the re-key table:

| File | Thing | Old hash (shrunk) | New hash | Rows before / after |
|---|---|---|---|---|
| src/components/PrivacySettings.jsx | market | 1011d9def0e473a6 (P13's old line, `root`) | 8275a63547c9e66d (P13's line, `after-base: words-2026-12`) | |
| src/components/PrivacySettings.jsx | market | 3317f0f84e18e01b (P12's old title, `root`) | (none) | 2 / 1 |

NOT EQUAL, NAMED: the per-file, per-thing count falls 2 to 1, because the ruled title "Market research" is two words,
under the walker's three-word floor, and the walker reads no hit on it (the door's `--check` lists no fresh hit for it).
No thing is newly named; one row leaves with no successor, as culture-true-127's (b) did. The chair's to rule if the
count must be equal.

### C2-4. The Library's delete confirms ruled by message (C17, B6), CONFIRMED

| Row | Where | Old | New |
|---|---|---|---|
| C17 | one settlement's delete confirm, with neighbour links | This settlement has {n} neighbour link(s). Deleting it will remove those relationships from linked settlements. This settlement will be gone for good. Export a copy first if you want to keep one. | Deleting it removes its {n} neighbour links. This cannot be undone. Export a copy first if you want one. (at n = 1 "its 1 neighbour link", the builder's singular) |
| C17 | the same, without links | This settlement will be gone for good. Export a copy first if you want to keep one. | This cannot be undone. Export a copy first if you want one. |
| B6 | the bulk delete confirm | These settlements will be gone for good, along with any neighbour links to them. Export a copy first if you want to keep one. | This deletes {n} settlements and their neighbour links. This cannot be undone. Export a copy first if you want one. (at one: "This deletes 1 settlement and its neighbour links. ...") |

THE CONDITION (which export a free account can make today), CONFIRMED by read: the Account page's "Export my data"
(`src/components/account/AccountDataPrivacySection.jsx:555-571`, "Download JSON": the saved settlements, campaigns and
the rest, through `lib/accountData.downloadAccountExport`) is behind no launch gate and no tier gate. The Library's own
exports (the PDF and the bulk export) are wrapped in `LaunchGatedExport` and open only where
`exportsOpenFor` is true (`src/components/primitives/exportLaunchGate.js:29-31`: staff, the gallery's own export, or
`VITE_PURCHASES_OPEN`), so a free account cannot make them in this release. An export is open: the sentence STAYS.
Red first: the pins table on the old source 3 red of 98; diff sha256 equal (04d37bc0). Green: the 23 readers of
SettlementCard and BulkActionBar by name, 309 of 309. No door table names either file.

### C2-5. L11 (ruled by message): the Session Ledger's clerk withheld, in a commit of its own, CONFIRMED

No new wording. THE CONDITION: no `table-clerk` function under `supabase/functions` at the tip (`ls supabase/functions`,
35 entries, none of them; `grep -rn table-clerk supabase` empty). BUILT: `src/lib/tableClerk.js` ::
`TABLE_CLERK_OFFERED = false`; the panel renders `TableClerkAffordance` only when it reads true. THE FORM, NAMED: the
panel reads the constant through the module's one dynamic `import()` (in an effect at mount), because
`tests/build/tableClerkLazy.test.js` reds on any static import of `lib/tableClerk.js`; the control is absent until the
read answers, so with the constant false it never shows. Consequence: the transport's lazy chunk now loads when the
panel mounts, not when "Ask the clerk" is pressed; it stays off first paint (tableClerkLazy green). The manual picker
is unchanged.
Arm: `tests/components/tableLedgerClerkWithheld.test.jsx` (a recording double of the supabase client: no
`functions.invoke`; no "Let the clerk sort your words", no "Ask the clerk", no clerk text box; the manual picker and
"Record it" present). PLANT: the constant set true reds it on the control ("expected <span> to be null"), restored
sha256 equal. Red first: pins and arm on the old source, 3 red of 101; diff sha256 equal (595c50de).
THE HASH CONDITION (T-27, the Ledger's own commit): the seven tests of the Ledger's commit by name, before and after:
29 passed, 2 skipped, and `tests/ui/safetyReaderBytes.test.jsx` red at the base by the same list, 3,238 lines, sha256 of
the list 78866e5114cc2f9a before and after: EQUAL. Also green: tableClerkLazy, aiSurfaceSourceScan, aiFallbackTotality,
pendingEditProseLazy, the pins (134 passed, 4 skipped).

### C2-6. RULED-8, group 1: Profile, the founder's bio, Security, the recovery questions (11 rows), CONFIRMED

| Row | Where | Old | New |
|---|---|---|---|
| PS5 | Profile, a name refused (`errors.civilityName`) | That name can’t be used here. Think this is wrong? Feedback & support. | That name can’t be used here. If you think this is wrong, write to Customer Support. |
| FB2 | the founder's bio line | Optional. It appears on your chair’s plate, under the same display consent as your name. Leave it empty and the chair speaks for itself. | Optional. It appears on your chair’s plate, under the same display consent as your name. |
| FB3 | the bio's length errors | A little more, please: at least {20} characters.; A plate is not a blog: keep this under {600} characters. | Write at least {20} characters.; Keep this under {600} characters. |
| FB4 | the bio refused | That wording can’t be used here. Think this is wrong? Feedback & support. | That wording can’t be used here. If you think this is wrong, write to Customer Support. |
| SE5 | Security, the password form | For your security we re-check your current password before changing it. | Your current password is checked before it is changed. |
| SE10 | Security, linked accounts | Email & password is connected. You can also sign in with a one-time magic link from the sign-in screen. | Email & password is connected. You can also ask the sign-in screen to email you a sign-in link. |
| SE11 | Security, two-factor | Two-factor authentication; Coming soon; Add an authenticator-app code on top of your password. We will let you know when it is ready.; Set up (disabled) | (the block cut; nothing stored changes) |
| SE13 | Security, the active session | ... Lost a device? Sign out everywhere to revoke every session. | ... If you lose a device, press Sign out everywhere. |
| SE14 | Security, the button | Sign out all | Sign out everywhere |
| RQ2 | Recovery questions, a failed read | (prints) You have not set any recovery questions yet. | Your recovery questions did not load. Reload the page to try again. (NEW; "not set" stays for a read that answers none) |

PS5's key prints in one place (`src/components/AccountPage.jsx:197`); its two sibling keys (a comment, a share's text)
are not ruled here and are unchanged. RQ2's CONDITION, read: the read swallowed every failure into an empty list
(`src/lib/auth.js` :: `supabaseGetSecurityQuestionIds`), so the page could not tell a failure from none set. BUILT: it
returns null on a failure (its one caller is the store's `authGetSecurityQuestionIds`, read only by this section), and
the section prints the new line on null or a throw. New arm `tests/components/recoveryQuestionsLoadFailed.test.jsx`
(null, a throw, and an empty answer). Pins moved: `tests/ui/accountSecuritySection.test.jsx:122` and its two-factor arm
RE-CAST to assert the block is absent (anchored on the section's own button); `tests/ui/accountW4d.test.jsx:92-97`.
Red first: 16 red of 129 on the old source; diff sha256 equal (28e52a53). Green: 18 files by name (the readers of the
changed files, `tests/copy/copy.test.js`, `copyKeyResolution.walker`), 232 of 232.

### C2-7. RULED-8, group 2: Subscription, past purchases, auto-reload, referral and redeem (16 rows), CONFIRMED

| Row | Where | Old | New |
|---|---|---|---|
| SB2 | the subscription cards | Current Tier; Narrative Credits; Saved Settlements; Full Access | Current tier; Narrative credits; Saved settlements; Full access |
| SB4 | the credits card at 0 (the chair's amendment) | Try Narrate. Turn this town's data into table-ready prose. First credit free. | Try Narrate. Turn this town's data into table-ready prose. Your first narration is free. (the last sentence only while the free narration is unclaimed; else cut) |
| SB6 | the saves card | Saves full. / One save left. Cartographer = unlimited saves. | Saves full. / One save left. Cartographer has unlimited saves. |
| SB9 | the packs' heading | Purchase Credits (Volume Discounts) | Buy credits |
| PH2 | past purchases, a failed load | Couldn't load your purchases just now. | Your purchases did not load. Reload the page to try again. |
| AR2 | auto-reload | When your balance falls below the threshold we top it back up to your target and charge your saved card. Off by default. To save or change a card, buy a credit pack with the "save my card" box checked, or use the billing portal above. | When your balance falls below the threshold, it is topped up to your target and your saved card is charged. Off by default. To save or change a card, buy a credit pack with "Save my card" checked. |
| AR6 | auto-reload, a failed load | (the form with the defaults, as if stored) | Your auto-reload settings did not load. Reload the page to try again. (NEW; no form) |
| RF1 | referral | Refer a Friend | Refer a friend |
| RF2 | referral (the chair's form) | Share your account ID. When someone subscribes for the first time and names it, you both get a month on us. | Share your account ID. When someone subscribes for the first time and names it, you each get a reward: a free month of Cartographer, or 10 credits for a founder. |
| RD1 | redeem | Redeem a Code | Redeem a code |
| RD2 | redeem | Enter a code and we will check it before you pick a purchase. | Enter a code to check it before you choose a purchase. |
| RD4 | redeem, accepted | Code accepted. It will be applied at checkout. | Code accepted. Choose a purchase to use it. |
| RD6 | redeem, refused | That code is not live. | That code is not valid. |

SB1 MOVED (the heading reads "Subscription", wave 0). Each changed key prints in one file (searched: the four cards'
keys and `purchaseCreditsLabel` in AccountSubscriptionSection, the referral and redeem keys in ReferralRedeemBlocks).
RF2 changes `referralBody` (the row's line); `referralBodyFounder` ("... you get 10 credits.") is not a row and stays.
SB4's FACT, read: the server keeps `profiles.free_narrative_claimed_at` (migration 118, NULL while the free narrative is
unclaimed); the owner reads the own row (the profile select is not column-restricted; 212 restricts UPDATE). BUILT: the
section reads that column for the signed-in account and prints the clause only on an answer of NULL; no read (not
configured, no user) or a failed read leaves it out. AR6's CONDITION, read: the catch filled the form with the
defaults (CONFIRMED); it now sets a failed state and prints the line in place of the form. Arms:
`tests/components/accountRuled8Reads.test.jsx` (SB4: unclaimed, claimed, failed; AR6: failed, answered).
Pins moved: `tests/copy/copy.test.js:187-191`, `tests/ui/accountSubscriptionSectionCta.test.jsx:192`.
Red first: 22 red of 166 on the old source; diff sha256 equal (9a74d089). Green: 18 files by name, 317 of 317.

FOR THE OWNER'S SIGNING: `tests/lint/proseNumerics.test.js` (the baseline `tests/lint/.prose-numerics-baseline.json`)
is RED AT THE BASE b58a9d915 (CONFIRMED there: 13 rows of other files at new line numbers). AR6's four lines move its two
rows of `src/components/account/AccountAutoReloadPanel.jsx` (floatInterpolation and twoDecimalScore, the snippet
`{(status.thisMonthSpentCents / 100).toFixed(2)}`, unchanged) from line 160 to 166: 15 rows at new lines at the tip.
Not re-pinned here.

### C2-8. RULED-8, group 3: Messages, Support and tickets, Data, Preferences, AI and keys, the sign-out (33 rows), CONFIRMED

| Row | Where | Old | New |
|---|---|---|---|
| MS2 | Messages, a failed load (no service message) | Messages could not be loaded. | Your messages did not load. Press Retry. |
| MS3 | Messages, earlier messages | Messages returned an invalid pagination cursor.; More messages could not be loaded. | Earlier messages did not load. Press Retry. (both) |
| MS5 | a message's sender | SettlementForge · Developer team (or Administration, or System notice) | SettlementForge, Developer team (and the same form for the other two) |
| MS6 | a message's reply button | Reply via Feedback & support | Reply in Customer Support |
| MS8 | loading earlier messages | Bringing in earlier messages… | Loading… |
| SU2 | Customer Support | Most questions are answered below. If none of these solve it, open a ticket and we will follow up here and by email. You can also email us directly at {email}. | Most questions are answered below. If yours is not, open a ticket. Replies appear here and are sent to you by email. You can also write to {email}. |
| TK2 | tickets, a failed load | Failed to load tickets | Your tickets did not load. Press Refresh. |
| TK3 | a ticket, a failed load | Failed to load thread | This ticket did not load. Go back to tickets and open it again. |
| TK4 | a ticket not created | Failed to create ticket | Your ticket was not created. Try again. |
| TK5 | a reply not sent | Failed to send reply | Your reply was not sent. Try again. |
| TK7 | the ticket form, replying to a message | Replying to a direct message from SettlementForge. This support ticket will stay linked to that notice. | You are replying to a direct message from SettlementForge. This ticket is linked to it. |
| DA1 | Data, import too large | That file is too large to import safely. | That file is too large to import. |
| DA3 | Data, the import failed | Import failed. Please try again. | The import did not finish. Check your Library before you try again. |
| DA4 | Data, the delete failed | Could not delete your content. Please try again. | Not everything was deleted. Try again. |
| DA5 | Data, the deletion request failed | Could not submit your request. Please contact support. | Your deletion request was not sent, and you are still signed in. Try again, or write to Customer Support. |
| DA10 | Data, the import preview | Campaign import needs premium; campaigns in this file will be skipped. | Importing campaigns needs Cartographer, so the campaigns in this file are skipped. |
| DA11 | Data, a skipped campaign's reason | Campaign import needs premium. | Importing campaigns needs Cartographer. |
| PP1-PP6 | Preferences, "Product Preferences" | the block (title, three settings, its notes) | (withheld: its mount removed from the Preferences section; nothing stored changes; the section's title is now its first heading, "Email preferences") |
| AK1 | AI and keys, the heading and the section's title | AI provider & keys | AI provider and keys |
| AK2 | AI and keys, the first sentence | Bring your own provider key so Surveyor runs inference on your account. | Add your own provider key, and Surveyor’s AI requests run on your provider account. |
| AK4 | the check's button | Run capability probe | Run the capability check |
| AK6 | the check's line | The check files three sample requests through your key and reads the result against the same rules the app itself enforces, so what it reports is what your model did, not what it says about itself. It costs no credits, though your provider does charge you for the three requests. | The check sends three sample requests through your key and grades the answers by the rules the app enforces. It costs no credits. Your provider charges you for the three requests. |
| AK8 | the model list | {model} · retention: {class} | {model}, retention: {class} |
| AK9 | retention | Retention is your provider’s data-retention posture for that model, shown honestly. | Retention is your provider’s data-retention class for that model. |
| AK11 | the caps | Daily est-$; Weekly est-$ | Daily cost estimate ($); Weekly cost estimate ($) (the rest kept) |
| AK13 | the pause | AI usage is PAUSED; Pause all AI usage | Surveyor is paused; Pause Surveyor (its accessible name too) |
| AK14 | the caps' line | Caps are enforced at the edge before anything runs. Over a cap or paused, a request is refused before it costs you (and nothing is charged). Blank fields mean uncapped. | Caps and the pause apply to Surveyor. Over a cap or paused, a Surveyor request is refused before it runs, and nothing is charged. Blank fields mean no cap. |
| AK15 | AI and keys, a failure (no service message) | Something went wrong. | That did not finish. Try again. |
| AU2 | usage, a failed load | Could not load usage. | Your usage did not load. The figures below are empty. |
| AU3 | usage, the cost line | Costs are estimates from a maintained price table. No provider exposes a live balance, so this meter is your trend. Your provider’s console is the source of truth. | Costs are estimates from a price table. Your provider’s console shows what you were charged. |
| SO1 | the page's sign-out | Sign Out | Sign out |

CONDITIONS. DA3: the store action's failure path can leave rows written (`src/store/accountImportBody.js:663`,
"... partially imported settlement(s) may remain in this account."), so the accepted line is built, not the "Try again."
form. AK14: in each of the seven Surveyor functions (parley, construct-settlement, surveyor-autonomy, interpret-session,
construct-realm, interview, ai-analyst) the governor's refusal (`refused: true`) returns before the first
`spend_credits`; a refused request does not spend: BUILT. PP: the block's file and its door row (works table, the
realm door) stay; only the mount in `src/components/AccountPage.jsx` goes. The door tests (doorSites.walker,
doorMounts.walker, doorsWorksRows, underDevelopmentDoors) 56 of 56 before; green after in the run below.
Fallback lines (MS2, MS3, TK2-TK5, AK15, AU2) print where the service gives no message, as before.
Pins moved: `tests/components/accountAiKeysSection.test.jsx:128,148,164,178,189`, `tests/ui/accountMessages.test.jsx:72`,
`tests/ui/accountPage.smoke.test.jsx:99-102` (re-cast: the block is absent) and `:124`, `tests/ui/accountTickets.test.jsx:139`.
The section-title map in `AccountPage.jsx` (`preferences`, `ai`) follows its panels' headings
(`tests/ui/accountSectionTitleContract.test.jsx`).
Red first: 44 red of 197 on the old source; diff sha256 equal (5973cd3e). Green: 41 files by name (every reader of the
changed files, `tests/copy/copy.test.js`, `copyKeyResolution.walker`, `errorCopyBaseline`, the four door tests,
`metaShell`, `prerenderRoutes`), 542 passed, 7 skipped.

THE WALKER: DA3's line names the site's Library page (case (ii)): banked by hand under `after-base: site-library-2026-12`
(548ce1b13f578ee8) in this commit, and added to `HAND_BANKED`. The door's `--check` after: one fresh hit, the base's
PlaceInRegionCard line; no stale row.

RULED-8 IS BUILT WHOLE (60 rows over C2-6, C2-7, C2-8; SB1 MOVED). Not built: SB3, DA8's clauses, DA9, DA12, DA14,
DA15 (the doors' reader), PP5 (the door). Listed for the owner (RULED-8 section 5): SB1's names, SB7, PH4, AR4, TK10.

## C2: WHERE THIS SEAT STOPS, AND WHAT IS LEFT

STOPPED AT ITS LINE (COMMON-SEVENTEENTH point 6) at the end of RULED-8. LEFT, in order, for a successor:
1. THE READER'S CURE (start file point 5): `tests/helpers/jsxLiteralWalk.js` :: `scanJsxTree` skips a `RegExp(...)`
   pattern as the `.js` reader does (`stringLiteralContents`, its E10), and no other change; proofs: the two false reds
   of `tests/copy/voiceMechanics.test.js` gone (`src/components/gallery/CampaignStatePanel.jsx:81`), a plant (one such mark
   in a real text of a `.jsx` file) still reds, restored sha256 equal, every other count of that test equal.
2. RULED-10's five rows (N5, N6, A19, A20, A21 as amended; `RULED-10.md` sections 1 to 4 and 8; `NAMES-AND-VERBS.md` on
   lane/site-words-11-2026-12-08), each in a wording commit of its own.
3. COMMON-REBUILD point 11: `git fetch origin lane/fourth-join-2026-12-06`, merge its tip, keep both sides of every
   register (`tests/lint/presumedThings.widened.register.json`: the two words reasons are equal bytes in every lane), run
   the gates again (`tests/copy` whole, copyKeyResolution, samenessCensus, errorCopyBaseline, prerenderRoutes, metaShell,
   sitemap, the presumed-things walker by name, the door tests for door files changed), the proof tool's run if its lane
   has joined, the close.
ASKED OF THE CHAIR, NOT YET RULED: `tests/store/phantomQuota.test.js` F3 (red at b58a9d915 by RULED-7 H3); the
PrivacySettings "market" row count 2 to 1 (C2-3). The base's presumed-things hit in `PlaceInRegionCard.jsx` is no file of
this lane. Every presumed-things run after each C2 commit: red by that one hit alone.
The tools: `tools/presumedHandBankC.mjs` (above), `tools/rowListC.mjs`, `tools/rowDispositionC.mjs`; the pins file
`tests/copy/wordsBuildC.pins.test.js` (every row, `HAND_BANKED`, the EP7 arm).

## C2: THE ROWS BY ID, FOR THE SUCCESSOR (the chair's form of 18:17 UTC; its three messages of 17:41, 18:00 and 18:17 reached this seat only at 18:41, after every commit above was pushed)

BUILT (sha): D15 5065f82ce1 · register T-31 (two reasons, 3 stale out, 5 Library lines) 7e0044e5d7 · X7, P5, P6, P7, P11,
P12, P13, EP7, EP9, ID7, TK9 15d5eb13b7 · C17, B6 95df645066 · L11 4280da7b44 · PS5, FB2, FB3, FB4, SE5, SE10, SE11,
SE13, SE14, RQ2 04c9ff0500 · SB2, SB4, SB6, SB9, PH2, AR2, AR6, RF1, RF2, RD1, RD2, RD4, RD6 6858a0d541 · MS2, MS3, MS5,
MS6, MS8, SU2, TK2, TK3, TK4, TK5, TK7, DA1, DA3, DA4, DA5, DA10, DA11, PP1-PP6 (withheld), AK1, AK2, AK4, AK6, AK8, AK9,
AK11, AK13, AK14, AK15, AU2, AU3, SO1, and DA3's Library line banked 4f4d84e48a. RT2 standing (495ba55932, read against
the chair's condition: meets it). No C2 line carries the struck phrase "the record" (grep of the C2 diff: 0).

NOT STARTED, in the order to take them:
1. PQ-F3 (the chair's ruling of 18:02): `tests/store/phantomQuota.test.js` line 229 only. Re-cast: (a) at the cap the
   label reads "0 of 3 saves left on Wanderer."; (b) it differs from the label one save under the cap; (c) it holds no
   "at cap"; one-line reason in the test's comment; plant: the label made the same at and under the cap reds (b). A
   commit of its own named for the pin. Nothing else of the file.
2. T-31's THIRD REASON (the chair's 17:41): append `after-base: site-verb-2026-12` as the LAST key of `reasons` in
   `tests/lint/presumedThings.widened.register.json`, byte for byte from the chair's message (the register written as
   `JSON.stringify(register, null, 1)` plus one newline, as `tools/presumedHandBankC.mjs` writes it); add it to
   `HAND_BANKED` in `tests/copy/wordsBuildC.pins.test.js` with an empty list. Its case: the site's verb "forge" read
   as `smith` in chrome, banked by hand there; any other fresh hit is a STOP row.
3. THE READER'S CURE (start file point 5): `tests/helpers/jsxLiteralWalk.js` (see "C2: WHERE THIS SEAT STOPS" above).
4. RULED-10: N5, N6, A19, A20, A21 as amended (`RULED-10.md` sections 1 to 4 and 8; `NAMES-AND-VERBS.md` on
   lane/site-words-11-2026-12-08); run `node scripts/lib/style-law-scan.mjs`'s law on each line first.
5. COMMON-REBUILD point 11: the join merged, the gates, the proof tool, the close.
STOPPED: none. ASKED AND OPEN: the "market" rows 2 to 1 (C2-3); L11's dynamic read (C2-5). FOR THE OWNER'S SIGNING:
proseNumerics (C2-7). Close: WORDS-BUILD C2 STOP PQ-F3.

## WORDS-BUILD C3 (the second successor; seated 2026-12-08 18:5x UTC)

STATE: `git rev-parse HEAD` at seating = 43e851d7c6d8ae1c1fcc0f7f9053268eb533188f (the base the chair named). Units in the
seating prompt's order: (1) the reader's cure; (2) the walker's three reasons; (3) PQ-F3; (4) L11's form; (5) RULED-10's
five rows; (6) the join merged and the close. Each pushed with STATE before the next.

### C3-1. THE READER'S CURE, CONFIRMED (test files only; no product line)

`tests/helpers/jsxLiteralWalk.js :: extractJsxProseStrings` (read by `scanJsxTree`) now skips the first argument of
`RegExp(…)` / `new RegExp(…)` exactly as the `.js` reader's E10 does (`stringLiteralContents`): a string, a template's
text (its holes still walked), a `+` of those; the flags and every other argument still read. The segment walk
(`extractJsxProseSegments`) is unchanged. One arm added to E10's block in `tests/copy/voiceMechanics.test.js` (the `.jsx`
reader on a planted source: the pattern skipped; JSX text, an attribute, the flags and a hole's literal read).
WHAT LEAVES THE WALK (the whole `src` scan dumped before and after, 68,567 to 68,559 strings): 8 strings, every one a
pattern's text: `CampaignStatePanel.jsx` `(?<![\p{L}\p{N}_-])` and `(?![\p{L}\p{N}_-])` (the two marks), and in
`WhoRunsThisTown.jsx`, `WhoRunsThisTownPanel.jsx` (two each) and `DefenseTab.jsx` (`^`, `\b`) pattern pieces with no mark.
RED FIRST: the reader's diff reversed (sha256 f638d97e equal after re-apply): voiceMechanics 3 red of 34 (the new arm and
the two false reds by `CampaignStatePanel.jsx` bang 2). GREEN AT THE TIP: 34 of 34.
EVERY TEST THAT IMPORTS THE HELPER, by name, before / after: `tests/copy/voiceMechanics.test.js` 31 passed 2 red / 34
passed (33 old arms green, one new); `tests/copy/proseLeak.test.js` 19 / 19; `tests/components/decreeRegistryPage.test.jsx`
11 / 11; `tests/lint/seedNeverRendered.walker.test.js` 8 / 8. Their baselines are exact-match and were not touched.
PLANT: `CampaignStatePanel.jsx:246` "World Clock" made "World Clock!": voiceMechanics reds 2 ("current em:0 bang:1");
restored, sha256 equal.

### C3-2. THE WALKER'S THREE REASONS (T-31), CONFIRMED

`tests/lint/presumedThings.widened.register.json`: the third reason `after-base: site-verb-2026-12` appended as the last
key of `reasons`, its line and the comma above taken from `lane/doors-debts-2026-12-08` at 42626583b7 (`git show`, not
typed): the last three keys there and here are `after-base: words-2026-12`, `after-base: site-library-2026-12`,
`after-base: site-verb-2026-12`, lines 27 to 30 byte-equal to the doors lane's; the file equals
`JSON.stringify(register, null, 1)` plus one newline (the door's form). `HAND_BANKED` in
`tests/copy/wordsBuildC.pins.test.js` gains the reason with an empty list.
THE WALKER BY NAME (`tests/lint/presumedThings.walker.test.js` with the pins file): 1 red of 206, arm 1, ONE fresh hit:
`src/components/generate/PlaceInRegionCard.jsx` "No campaigns yet. Create one in the Library, then return here."
(`house: library`, 22832a6b59d97ed1): THE JOIN'S, not this lane's file, not banked here; it leaves with unit (6). The
door's `--check`: fresh 1, stale 0, first-register stale 0, banked 4,630.
THIS LANE'S LINES, BY T-31's CASE:

| Case | File | Thing | Old hash | New hash | The sentence (row) |
|---|---|---|---|---|---|
| (i) | src/components/PrivacySettings.jsx | market | 1011d9def0e473a6 | 8275a63547c9e66d | P13's line ("Include your usage in market research ...") |
| (i), no successor | src/components/PrivacySettings.jsx | market | 3317f0f84e18e01b | (none) | P12's old title; "Market research" is under the three-word floor (accepted by the chair) |
| (ii) | src/components/account/AccountDataPrivacySection.jsx | house: library | new | 91bcd9571c79f9cb | X2 ("... stay in your Library.") |
| (ii) | src/components/account/AccountDataPrivacySection.jsx | house: library | new | 548ce1b13f578ee8 | DA3 ("... Check your Library before you try again.") |
| (ii) | src/components/primitives/AvailableAtLaunchDialog.jsx | house: library | new | 07a3472be8c7d003 | LD2 ("Your saved work stays in your Library.") |
| (ii) | src/components/screen/DmScreen.jsx | house: library | new | 6b4073c49958532e | D6 ("Open a settlement from the Library ...") |
| (ii) | src/components/settlements/CampaignFolder.jsx | house: library | new | fe1ffd9e6115b12f | F11 ("... stay in your Library, unassigned.") |
| (ii) | src/components/settlements/DestroySettlementControl.jsx | house: library | new | 78021194a1fc27e8 | N8 ("... stays in your Library") |
| (iii) | (none) | smith | | | no line of this lane uses the verb: the lane's `src` diff from e5ce0621e7 carries "forge" only in "SettlementForge" and "forget" |
| (iv) | (none) | | | | no fresh hit of this lane's lines |

### C3-3. PQ-F3 (T-33), CONFIRMED

`tests/store/phantomQuota.test.js` arm F3 moves with its line (RULED-7 H3 cut "· at cap") and nothing else of the file:
the label at the cap is the ruled label (`toBe('0 of 3 saves left on Wanderer.')`); it prints no "at cap"; and it
differs from the label one save under the cap (the meter rendered at `used: FREE_CAP - 1`). A comment names the ruling.
RED FIRST: the arm's diff reversed (sha256 611cbf3e equal after re-apply): 1 red of 7 (F3, by /at cap/). GREEN: 7 of 7.
PLANT: `SaveQuotaMeter.jsx:94` made to print "0 of {max}" whatever the count: F3 reds on the new arm ("expected '0 of 3
saves left on Wanderer.' not to be '0 of 3 saves left on Wanderer.'"); restored, sha256 equal.
SEEN, NOT TOUCHED (no product line in this unit): the gauge's spoken text, `aria-valuetext` at `SaveQuotaMeter.jsx:111`,
still ends ". at cap" at the cap, and the comment at `:100-101` still names the cut "· at cap" label. Neither prints;
H3 ruled the printed label. The chair's to rule if the spoken text follows it.

### C3-4. L11's FORM, AMENDED BY THE CHAIR, CONFIRMED (no word changes)

`TABLE_CLERK_OFFERED = false` MOVED from `src/lib/tableClerk.js` to a module of its own that imports nothing,
`src/lib/tableClerkOffered.js`; `src/components/tableLedger/TableLedgerPanel.jsx` reads it by a plain static import (the
state and the mount effect that dynamically imported the clerk's module are gone; `useEffect` left the React import
with them). `lib/tableClerk.js` is reached only by the clerk control's own `import()` on "Ask the clerk", as before C2.
`tests/build/tableClerkLazy.test.js` unchanged and green. `tests/components/tableLedgerClerkWithheld.test.jsx`: its
import (and its header's one mention) follow the constant to the new module; green before (the base file on the base
source, 1 of 1) and after (1 of 1).
THE ARM, RED FIRST: `tests/components/tableLedgerClerkUnloaded.test.jsx` (new) wraps `lib/tableClerk.js` in a recording
double that counts each load; mounting the panel and letting every promise answer must count none; a second arm reads
the constant false from the new module and holds that the module imports nothing. On the base source (the `src` diff
reversed, sha256 c0c25de3 equal after re-apply, the new module moved aside): 2 red ("expected [ 'lib/tableClerk.js' ]
to deeply equal []"; the module not found). At the tip: 2 of 2.
PLANT: the constant set true: the withheld test reds ("expected <span> to be null") and the new arm reds on the value;
mounting still loads no clerk module (the arm that counts loads stays green: the module loads only on the press);
restored, sha256 equal.
PINS MOVED with their lines (`tests/copy/wordsBuildC.pins.test.js` L11's two rows: the panel's line now
`{TABLE_CLERK_OFFERED && <TableClerkAffordance`; the constant's row names `src/lib/tableClerkOffered.js`).
EVERY READER of the panel or the clerk (`grep -rln "tableClerk\|TableLedgerPanel" tests`), by name: pendingEditProseLazy,
tableClerkLazy, tableLedgerClerkUnloaded, tableLedgerClerkWithheld, tableLedgerPanel, dmScreenEmptyLibraryLink,
wordsBuildC.pins, aiFallbackTotality, aiSurfaceSourceScan, screenLetterFeedAtRest, dmScreenWizardNewsPrivacy,
oracleRemoved: 227 passed, 6 skipped at the tip. THE HASH CONDITION (T-27): `tests/ui/safetyReaderBytes.test.jsx`
red at the base and at the tip by the same list, 3,235 entries, sha256 of the list 46a79b11f5fa5f37 before and after:
EQUAL.

### C3-5. T-40 (the chair's ruling on what C3-3 saw): the meter's spoken text is the printed label, CONFIRMED

Ruled after unit (4) was pushed; built in its own commit after it. `src/components/settlements/SaveQuotaMeter.jsx`: the
bar's `aria-valuetext` now speaks what the label prints, at the cap too (". at cap" gone; it ends with the label's
period). The comment above the meter put right: it named an inline "· at cap" label, which RULED-7 H3 cut in this
lane's 165dfa3aa (the label's cut came with H3, not with PQ-F3, which changed only the test). PQ-F3's arm gains one
case: at the cap the bar's `aria-valuetext` equals the label's text. RED FIRST on the product as it stood: 1 red of 7
("expected '0 of 3 saves left on Wanderer. at cap' to be '0 of 3 saves left on Wanderer.'"). GREEN: every test that
names the meter, its bar or `aria-valuetext` (generatorPresentationTranslation, launchLock.libraryHeaderLanding,
saveQuotaMeter, sellingDoors, wordsBuildC.pins, launchPillHostWrap.walker, premiumGateSingleSource, phantomQuota,
libraryLivingSurface) with the selling door's tests: 11 files, 257 of 257.

FOR THE OWNER'S LIST (one row, HEARD, NOT PRINTED):

| Row | Where | Old | New |
|---|---|---|---|
| T-40 (heard, not printed) | the Library's save meter, spoken at the cap | 0 of 3 saves left on Wanderer. at cap | 0 of 3 saves left on Wanderer. |

## C3: WHERE THIS SEAT STOPS, AND WHAT IS LEFT

STOPPED AT ITS LINE (the seating prompt's point 7: this seat's own estimate of its context neared 120,000 after unit (4);
unit (5) would not fit, so it was not started). No file of unit (5) or (6) is changed here.
BUILT AND PUSHED (sha): (1) the reader's cure 3855ceb5e8 · (2) the walker's three reasons 6de0b1fc9 · (3) PQ-F3
db5f8e6e5 · (4) L11's form 6ed74ef57 · this STATE line after it.
LEFT, in order, for a successor:
1. UNIT (5): RULED-10's five rows of this lane's pages, N5, N6, A19, A20, A21 as amended (`RULED-10.md` in the record's
   words folder, its sections 1 to 4 and 8; the ruling holds over its table). Pins move with their lines and nothing
   else. Run the style law (`scripts/lib/style-law-scan.mjs`) on each ruled line first; a struck phrase is a STOP row.
2. UNIT (6): the join merged (`git fetch origin lane/fourth-join-2026-12-06`, its tip at that minute, the sha said); the
   presumed-things walker, the style law's walker and the copy tests that read this lane's files, by name; the close.
   A conflict in a product file: STOP and name the files to the chair. The register merges with the three reasons
   byte-equal (lines 27 to 30 equal the doors lane's at 42626583b7). The PlaceInRegionCard hit leaves with the join.
NOT THIS LANE'S (the seating prompt's point 5): `tests/lint/.prose-numerics-baseline.json` (the joiner re-keys it once
on the final tree; red, named); the server text X12 (the joiner's at the final tree).
THE GAUGE'S SPOKEN TEXT: ruled (T-40) and built (C3-5).

## WORDS-BUILD C4 (the third successor; seated 2026-12-08)

First STATE line: `git rev-parse HEAD` = a91e69a1f9f72900c11a21b838e2518bfecdeb7e (the container's clone sat at
43e851d7c6, an ancestor of the lane's tip; fast-forwarded to origin's tip, tree clean, nothing else moved).

### C4-1. UNIT (5): RULED-10, this lane's five rows, CONFIRMED

THE STYLE LAW FIRST (`phraseHits` of `scripts/lib/style-law-scan.mjs` on each ruled string): N5, N6, A19 (both forms),
A20, A21: 0 hits each. No STOP row. Every ruled "old" stands in the product (grep of `src`): no MOVED row.
N8 is not this lane's: the chair's handoff moved it to WORDS-BUILD A ("one file has one builder", `src/lib/seo.js`).

THE OWNER'S LIST, RULED-10 (old beside new; his veto by row id):

| Row | Where | Old | New |
|---|---|---|---|
| N5 | the Account page, the credits card's footer at no credits (`AccountSubscriptionSection.jsx`) | Turn this town's data into table-ready prose. | Turn a settlement's data into table-ready prose. |
| N6 | the Library, under "New campaign" (`SettlementsPanel.jsx`) | Group towns into one world. | Group settlements into one world. |
| A19 | the Surveyor's Build stage, the button (`ConstructionPanel.jsx`) | Generate & compare; while it works, Generating… | Forge and compare; while it works, Forging… |
| A20 | the Surveyor's Build stage, the commit button, settlement scope | Create the settlement | Save the settlement |
| A21 | the note after A20 saves | Created as a draft save in your library. | Saved to your Library as a draft. (as amended: "as a draft" stays) |

PINS, MOVED WITH THEIR LINES AND NOTHING ELSE: `tests/copy/wordsBuildC.pins.test.js` (six ROWS, A19 in two);
`tests/components/accountRuled8Reads.test.jsx` (N5, two asserts); `tests/components/libraryNoAdvanceCopy.test.jsx` (N6);
`tests/components/surveyorConstructionPanel.test.jsx` (A19's button name in three tests, A20's, A21's note read whole).
RED FIRST (the moved pins against the old source): 12 red of 180, exactly the moved pins (6 rows, 2 N5, 1 N6, 3 of the
Surveyor's file). GREEN AFTER (the lane's gates, below).
THE REGISTER (T-31): the door's `--check` after the change: fresh 3, stale 1. `--shrink` removed the one stale row
(ConstructionPanel `house: library` 6f68372971ffaad1, A21's old line). Banked BY HAND by the lane's tool:

| Case | File | Thing | Old hash | New hash | The sentence (row) |
|---|---|---|---|---|---|
| (ii) | src/components/surveyor/ConstructionPanel.jsx | house: library | 6f68372971ffaad1 (shrunk) | cc9d4df179c1b3ac | A21 ("Saved to your Library as a draft.") |
| (iii) | src/components/surveyor/ConstructionPanel.jsx | smith | new | 43af114b270a1472 | A19 ("Forge and compare"; "Forging…" is under the three-word floor) |

`HAND_BANKED` lists both. After: `--check` fresh 1 (the base's PlaceInRegionCard line, leaves with the join), stale 0,
banked 4,631.
THE GATES, tip against the base worktree at a91e69a1f9, same files (`tests/copy` whole, copyKeyResolution, samenessCensus,
errorCopyBaseline, prerenderRoutes, metaShell, sitemap, the presumed-things walker, the style law's walker): tip 1 red of
496, base 1 red of 490 (the six new pin rows), the same one: the walker's arm 1, PlaceInRegionCard.
A BASE'S RED NAMED, NOT CHASED: `tests/components/surveyorConstructionPanel.test.jsx` "lists comparator deviations ..."
and "a revise pass is DELTA-ONLY ..." red at the base with the old words (2 of 5, `construct-deviations` never renders);
the same two at the tip. Under a loaded parallel run its third ("commits a settlement ...") times out the same way; alone
it is green.

### C4-2. UNIT (6): THE JOIN MERGED, CONFIRMED

`git fetch origin lane/fourth-join-2026-12-06` at 20:13 UTC: its tip 870074f279 (JOINER 11 CLOSED 7dbe0128fa), 71
commits this lane lacked. Merged with no conflict (auto-merged `src/copy/en.js`, `src/lib/routes.js`,
`tests/copy/copy.test.js`, `tests/lint/presumedThings.widened.register.json`); 115 files moved (34 under docs/chair, 22
src/components, 18 tests/components, 8 tests/copy, 5 src/styles, 4 src/lib, the rest tests).
THE REGISTER after the merge: in the door's form (`JSON.stringify(register, null, 1)` plus one newline: true); its lines
27 to 30 byte-equal to the doors lane's at 42626583b7 (`diff`: equal). The door's `--check`: fresh 1, stale 1, banked
4,630. The PlaceInRegionCard hit LEFT WITH THE JOIN, as C3 said. THE ONE PAIR LEFT IS THE JOIN'S: PrivacyPage.jsx
`market` fresh 80a4e3c7cb63805f, stale f4e89b5733a0eac7 (JOINER 11's apostrophes curled, 7dbe0128f, moved the line's
hash); the same pair, the same counts, on the join's own tip in a worktree (banked 4,627 there). No file of this lane;
not banked here.
THE GATES BY NAME, merged tree against the join's tip in a worktree, same files (`tests/copy` whole, copyKeyResolution,
samenessCensus, errorCopyBaseline, prerenderRoutes, metaShell, sitemap, the presumed-things walker, the style law's
walker, and the three component tests that read this lane's lines): merged 6 red of 510, join 8 red of 335. The six are
on both: `tests/copy/hallWordsPin.test.jsx` (the Founders' Hall's pinned words: the join's), the presumed-things
walker's two arms (the PrivacyPage pair: the join's), the Surveyor file's three (the base's, C4-1; the third under load).
The join's two `tests/copy/voiceMechanics.test.js` reds are gone on the merged tree (this lane's reader cure, C3-1). The
style law's walker: green on both.
NOT THIS LANE'S, NAMED AND LEFT RED: `tests/lint/proseNumerics.test.js` 1 red of 65 with `tests/ui/economicsTabFlow.test.js`
(the baseline `tests/lint/.prose-numerics-baseline.json` is re-keyed once by the joiner at the final tree); the server text
X12 (the joiner's, at the final tree).

### C4: THE LANE'S CLOSE

Every ruled row of this lane is built, listed under MOVED, or listed as a STOP row. Unit (5) 6b4883b91: RULED-10's
five rows built; no STOP row (the style law: 0 hits); no MOVED row; N8 moved to WORDS-BUILD A by the chair. Unit (6)
8d70fef35: the join's tip 870074f279 merged. Reds that stand, each with its owner: the PrivacyPage pair and
`hallWordsPin` (the join's); the Surveyor file's two, three under load (the base's); proseNumerics and X12 (the
joiner's, at the final tree). ASKED AND OPEN from C2, unchanged: the "market" rows 2 to 1 (C2-3); L11's dynamic read
(C2-5); FOR THE OWNER'S SIGNING: proseNumerics (C2-7).

WORDS-BUILD C BUILT 8d70fef35

## WORDS-BUILD C3, THE LINT CURE (a fifth seat, seated after the lane joined; 2026-12-08 21:38 UTC)

Seated at `git rev-parse HEAD` = fcc5aa28ade69b79e7b9a559495bd4155eaab35a. (The name repeats the third seat's, C3 above;
this section is the later one, the lint cure the joiner found.) No word of the product changes: every commit below is a
test, the sweep script or the manifest.

### Unit (1): the anchor walker, this lane's five files

The walker by name on fcc5aa28a named six files. Five are this lane's; the sixth, `tests/build/washOutlines.test.js`
(lines 78, 79), is SITE-GROUND's and arrived with the fourth join (C4-6); it is not touched here. Each plant was run by
a script that replaces one exact string in a source file, runs the test by name, writes the file back, and checks the
blob equals HEAD's (all five: equal).

| File (line) | Anchor | Plant | Before | After | Commit |
|---|---|---|---|---|---|
| `tests/components/accountSeatTransferPanelSilent.test.jsx` (32) | the same panel rendered with its switch on, its heading read, then `expectPresentThenAbsent` on the heading, switch on then off; the cut-lines negative marked on the line above | `AccountSeatTransferPanel.jsx`: `if (!available) return` -> `if (true) return` (the panel never renders) | the arm GREEN: VACUOUS (only the other arm red) | RED, both arms | 5b66d9558 |
| `tests/components/accountMenuRows.test.jsx` (167) | `expectAbsentWithAnchor(textContent, '1 credits', '1 credit')` | `AccountMenu.jsx`: the credits row's trailing balance -> `null` | RED (the toContain above it): live | RED | 81ac445ac |
| `tests/store/phantomQuota.test.js` (231) | `// anchored:` on the line itself; the toBe above pins the label whole | `SaveQuotaMeter.jsx`: the label's text removed | RED: live | RED | 0589b0b7c |
| `tests/ui/rootCardProduction.test.jsx` (65) | `// anchored:` on the line itself; the two toContain above read the card's live text | `main.jsx`: the card's two ruled lines removed | RED: live | RED | 4bdd91a9e |
| `tests/copy/copy.test.js` (141, this lane's RULED-1 F) | `// anchored:` on the line itself; the toBe above pins the line whole | `src/copy/footer.js`: `antiAi` emptied | RED: live | RED | ddff0ab2d |

`copy.test.js` stands at 3 against its ceiling of 3; THE CEILING DID NOT RISE. No assertion deleted, no guarantee
sentence weakened (the seat-transfer arm keeps its toBe('') and its cut-lines regex, and gains the live render).
The five files by name after: 2, 24, 7, 1, 26 passed.

THE WALKER AFTER, by name: this lane's five are gone. One file remains: `tests/build/washOutlines.test.js: 2 un-anchored
(lines 78, 79, ceiling 0)`, SITE-GROUND's, already anchored on `lane/site-ground-2026-12-08` (04e83c59b6).

### Unit (2): the mutation manifest's totality, e24981a79

`tests/copy/wordsBuildC.pins.test.js` joins `scripts/mutation-coverage-manifest.json` as a mutation, label
"words-build-c/RULED-7 S6 the reactivation refusal says Try again", through the manifest's own door: sweep plant 169 in
`scripts/mutation-sweep.sh` reverts RULED-7 S6 in `src/copy/en.js` (already in MUTATED_FILES, so the dirty guard holds).
Run once, the check_caught way: clean 169 passed; planted 1 red, 168 passed, title_matches=1 on "RULED-7 S6:
src/copy/en.js"; restored byte-identically (blob 038b29a4e9 = HEAD), 169 passed.

THE MANIFEST'S TEST AFTER, by name: 9 of 10 green (label join, dirty guard, shrink-only and the rest). TOTALITY stays red
on ONE file, `tests/design/siteGrammarSheet.test.js`, SITE-GROUND's (arrived with the fourth join); its row is on
`lane/site-ground-2026-12-08` already. Not this lane's; not added here.

### Unit (3): the phone census's /account row, a measure only

`phoneChromeFloor.census` by name: /account floored 107 recorded, 103 measured. Every first-parent commit of the lane
measured in a scratch worktree: 929084934 -1, 15d5eb13b +1, 04c9ff050 -1, 4f4d84e48 -3 (net -4).
The -3 is 4f4d84e48 (RULED-8 PP1 to PP6): the Account page withholds AccountPreferencesSection, its mount and import go,
and its three floored sites leave the page's reach. The three ones are lines cut or added by ruled rows on the Account page.
RE-RECORDED NOTHING: the census's rows are the owner's signing at the final tree.

### C3 (lint cure): THE CLOSE

Reds this lane leaves on its own tip, each with its owner: the walker's washOutlines row and the manifest's
siteGrammarSheet row (SITE-GROUND's, cured on its lane); the census's /account row 107 -> 103 (the owner's signing).

WORDS-BUILD C3 BUILT e24981a79
