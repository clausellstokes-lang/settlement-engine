# WHAT THE RENDERED CHECK DID NOT REACH (PLAIN MEASURE 3, unit 4)

Tree read: `b595eb48f196` (the join's tip), its own e2e dev server (`npm run dev -- --mode e2e --port 5199`, local
data, the suite's mock sign-in), the container's browser. Written 02:32 UTC on 2026-12-14. A MEASURE: nothing of the
product or its tests changed. THE TOOL: `render-check-2.mjs` (its head says how to run it; the matcher is
`render-check.mjs`'s, copied unchanged), matched against the joined tree's census (49,408 rows). It writes
`render-check-2.md` (every state, its lines, matched and unmatched; the toasts seen; what was not reached) and
`render-unmatched-2.tsv`.

## WHAT WAS REACHED: 145 STATES, NONE FAILED TO OPEN

| state | states | lines not matched to a census row (per state) | distinct texts among them not already in `render-unmatched.tsv` |
|---|---|---|---|
| A PHONE'S WIDTH (390 by 844, touch), signed out and in, every page the first check reads, and the page after a forge | 74 | 114 | 24 |
| A PHONE'S WIDTH, a settlement forged, every group and tab of its dossier | 44 | 523 | 279 |
| THE SAVE FLOW (flow-c's steps): the page after "Save to Library", the library with its entry, the saved settlement's page | 3 | 16 | 14 (with the account's) |
| THE SAVED SETTLEMENT'S PAGE, every group and tab, at a desk | 24 | 268 | 128 |
| THE ACCOUNT, signed in (it has no tab strip: one page, read whole) | 1 | 1 | (above) |
| TOASTS AND LIVE NOTICES, through the whole run | 30 distinct | 4 | 4 |

Read by hand, every new unmatched line of the pages is the town's own (a name, the town's prose, a power's name) but
for the rows below. Every new unmatched line of the dossier's tabs is the town's content of PLAIN MEASURE 2's sorts
(names, the catalogue's services, "Need: 1,732 lbs/day", "All (11)", "✓ Running") but for the rows below.

## THE ROWS THE CENSUS DID NOT HOLD, FOUND IN THE SOURCE

| # | text, as seen | where | writer | class (COMMON point 15) |
|---|---|---|---|---|
| R1 | "From here you raise Radhakot's troops, send them out, call them home, and read what they report back." beside "Under development" | the War tab, every town, phone and desk | `src/components/new/tabs/WarTab.jsx:131` | a sentence about the screen and its feature, speaking to the reader ("you"), beside a closed feature's mark. The mark stays (COMMON point 10); the sentence is the builders' to judge. Not in any builder's OLD-NEW |
| R2 | "Forging Radhakot…" | the notice while a settlement is made, phone and desk | the forge's live notice (a template the census lacks; the step words after it are held) | a STATE: it stands |
| R3 | "0 public settlements" | the gallery's live count, phone | the gallery's count (a template the census lacks) | a STATE: it stands |
| R4 | "Save · Dec 14, 26, 02:30 AM" | Notes, Versions: a snapshot's line | `src/components/settlement/VersionsTab.jsx:71` (and `VersionDiffView.jsx:113`): `year: '2-digit'` | a form's mark: the year as two figures reads as a day ("Dec 14, 26") |
| R5 | "VILLAGE · POP. 264"; "· 264 pop." | the dossier's head and the Overview's identity line, phone and desk | `src/components/new/tabs/OverviewTab.jsx:301`; `src/components/new/SummaryTab.jsx:193` | a unit cut short ("pop."): TOWN-WORDS.md sort 6's shape in the app's own head; N-105 5 (a) ruled sort 6 for "13y ago" only |
| R6 | "Warmfeld✎" | the saved page's name with its pencil glyph | the rename control's glyph read into the name | a control's glyph in a line (sort 15's shape): a screen reader's and a copier's matter, named only |

The toasts that matched (held by the census and already in the first screens' proposal): the forge's step words
("resolving constraints…", "walking outliers…", FIRST-SCREENS C30), the not-found notice, and the card after a save
("Save it. Come back tomorrow."; "Your dossier is yours to keep. Free tier holds 3 saves, plenty for a campaign's
first arc."; "See Cartographer"; "Available at launch"; "Not now"). PLAIN BUILD's OLD-NEW holds none of the six rows
above; PLAIN DOSSIER's holds none.

## NOT REACHED, BY NAME (each counted as not reached: 7)

1. A FAILED FORGE: the suite makes it only on its FLAGGED server (`e2e/engine-remote-flagged.spec.js`, its own port
   and engine stand-in, `e2e/support/engineFunction.js`).
2. THE CHECKOUT'S SUCCESS AND FAILURE (`e2e/flow-e-checkout-reconcile.spec.js`): the CONFIGURED server on its own port
   with the suite's stubbed replies.
3. THE ONE-OFF DOSSIER'S SUCCESS AND FAILURE PAGES (`e2e/flow-f-single-dossier.spec.js`): the same.
4. THE GALLERY WITH ENTRIES: local data holds none ("0 public settlements"); no spec of the suite fills it.
5. AN ERROR STATE OF A SAVE (a full library at the cap): the suite's flows save once; PLAIN BUILD 2 read it in code.
6. THE ADMIN SIGNED IN AS STAFF: the suite has no staff sign-in.
7. DIALOGS OTHER THAN THE SIGN-IN AND THE CARD AFTER A SAVE (a delete's confirm, a rename): not opened by the run.

The three of the configured and flagged servers (1 to 3) are the next step: the same tool, a second server per the
suite's `playwright.config.js` (its `env` blocks), and the spec's own stubs copied into the run.
