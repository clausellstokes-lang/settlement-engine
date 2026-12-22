# STRICT K: the import of campaign notes, its reconciliation, and the regional system, the table (STRICT K 1, 2026-12-16)

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

Surface (seating point 5 (ii)): (1) THE IMPORT OF CAMPAIGN NOTES, reached by a Cartographer from a campaign folder's
"Books and export" menu ("Import", STRICT F 1's row 103), and ITS RECONCILIATION of an account export file
(`src/components/settlements/CampaignImportPanel.jsx`, `StructuredCampaignReconciliation.jsx`,
`StructuredCampaignReconciliationParts.jsx`, the error keys of `src/copy/en.js` they print, and the strings of
`src/lib/importReconciliation*.js` they pass through); (2) THE REGIONAL SYSTEM in an open campaign folder of two or more
settlements (`src/components/region/RegionalGraphSummary.jsx` and `RegionalCausalChainViewer.jsx`). Read whole from the
source on the base `e2410d99dbb0910b61603e7bc9a3ba617e631f51` (THE FIFTH MERGE), every state each file can print. A
settlement's own name, size word and prose are the town's and are not the pass's.

A FACT OF THE BASE THAT DIFFERS FROM THE SEATING MESSAGE (point 5 (ii)): `RegionalImpactInbox.jsx` does not mount
`RegionalGraphSummary.jsx`. It is mounted by a settlement's page (`SettlementDetail.jsx:579`) and prints its own literals
(`RegionalImpactInbox.jsx:116-200`). So no line changed here changes on a settlement's page; the inbox keeps "regional
impact", "matures in N ticks" and "advance the realm" there, untouched (not the pass's). Read by
`grep -rn RegionalGraphSummary src`: its one mount is `CampaignFolder.jsx:339`.

THE PROOFS OF THE PLAIN WORDS (C9, seating point 5 (iii)), each read on the base:
- P1 "tick" is ONE WEEK of the campaign's own time: `src/domain/display/humanizeEngineTokens.js:39-48`
  ("A tick (elapsed weeks)", `tickCalendarLabel`), `src/domain/worldPulse/worldState.js:742` (`seasonForTick(weekTick)`).
  A tick counts weeks from 0 (the Chronicle prints them 1-based within a season), so the field is "Weeks from the
  start", never "Week".
- P2 a delayed change becomes ready only when the realm advances (`applyWorldPulse.js:344`, one tick a pulse), and the
  Realm's door is shut (`src/lib/underDevelopment.js`, DOOR.REALM). A change made by a canon edit waits one week when
  its severity is under 0.65 (`src/domain/region/propagation.js:302`). So "ready in N weeks" is true; "advance the
  realm to apply" points at a shut door and goes.
- P3 a "channel" is a link between two settlements of thirteen kinds, trade and not (`src/domain/region/graph.js:47-63`:
  political authority, tax, military protection, faith, information, and more). The glance's "trade routes" counts every
  confirmed channel, so it is NARROWER THAN TRUE when a confirmed link is not trade; "link" is the true word.
- P4 an "impact" is a queued change to one settlement caused by another's event (`graph.js:862`, `queueRegionalImpacts`;
  the glance already calls it a "change"). "Apply all" applies the READY ones (`src/store/campaignRegionalSlice.js:671-
  684`); "Ignore all" ignores every queued one, waiting or ready (`:686-694`).
- P5 "wave" is the number of steps a change travelled past its first target (`propagation.js:469`, the depth of the
  ripple); the path is a list of settlement ids (`impact.pathSettlementIds`), each of which has a name in the graph's
  nodes (`RegionalCausalChainViewer.jsx:42`).
- P6 the "SettlementForge export" this step reads is THE ACCOUNT'S EXPORT FILE: it is admitted by the Account's own
  reader (`importReconciliationAdmission.js:126`, `validateAccountImport`), format `settlementforge-account-export`
  (`:153`); the Account prints it as "an export file" (`AccountDataPrivacySection.jsx:57-58`).
- P7 "reconcile" is: for each settlement in the file choose to add it as new, use a saved one, skip it or decide later
  (`StructuredCampaignReconciliationParts.jsx:119-127`), preview, then apply, which adds settlements to this campaign
  (`ImportPreviewFacts`, `importReconciliationExecution.js:150-170`). "Add settlements from an export file" is that act.
- P8 a "stable save ID" match is the saved settlement itself (`importReconciliationAdmission.js:241-243`, the target's id
  equals the source's); a "prior import provenance" match is a saved settlement imported before from that source record
  (`:244-249`, the checksum may be absent, so "from this file" would be narrower than true).
- P9 "Durable journal" is the record of the applied changes kept on the account (`readImportCommandJournal`,
  `importReconciliationCommandPersistence.js`): a line that says what is kept on the account is HELD (point 5 (iv)).

Kinds: L label, A action, S state, E error with its remedy, P promise, R one reason beside a request, NONE.
Reasons cite T-48 point 3 "(a)", "(f)", "(j)"; T-49 point 3 "3x" and point 4 "4x"; the strict file "C7", "C8", "C9",
"E12"; the proofs "P1" to "P9"; the seating message "(iii)", "(iv)", "(xii)".

## Counts

| | lines |
|---|---|
| Lines in the table (part 1) | 166 |
| KEPT | 41 |
| REWRITTEN | 92 (one of them, row 160, with its visibility part kept as it stands) |
| GONE | 5 (rows 11, 55, 65, 75, 143) |
| HELD | 28 (rows 8, 25, 26, 40, 44, 45, 46, 70, 72, 84, 96, 97, 98, 101 to 111, 131 to 134), each BUILT AS RULED by the chair, by message, its line as built in its row; row 160's visibility KEPT as it stands as ruled |
| ANOTHER'S OR SHARED, KEPT (printed by a file or key not mine) | 6 (rows 15, 18, 21, 112, 113, 115) |
| UNREACHABLE, KEPT FOR THE RECORD | 3 (rows 117, 120, 121); rows 88, 114 and 125 are reached only in tests or past a disabled control |

THE APP'S OWN WORDS ON THE SURFACE (part 1, each line once, a hole such as {name} not counted, the HELD rows as they
stand before and as built after): 994 before, 930 after, counted from the table's two columns by a script (part 5).

## Part 1: the lines

### The import's dialog (CampaignImportPanel.jsx), its head and its first step

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 1 | the dialog's spoken name | L | Bring your campaign to the world | REWRITTEN | Import notes | the spoken name is the heading (T-48 2 (a)); 3i: the heading is the control's word as STRICT F 1's row 103 rules it ("Import" alone is the owner's word for taking a Gallery settlement, (xii)) |
| 2 | the heading, h2 | L | Bring your campaign | REWRITTEN | Import notes | 3i: one word with the control that opens it (STRICT F 1 row 103); "Bring your campaign" does not say what comes in (C8 exact) |
| 3 | the heading's line | P | Nothing is written until you say so. | REWRITTEN | Nothing changes until you say so. | C8: "changes" covers both paths, which add events, add settlements and take settlements out of other campaigns (rows 79, 85); the promise kept exact (the pen) |
| 4 | the close | A | Close (spoken: Close import) | REWRITTEN | Close (spoken: Close) | the shared button prints the first word of its spoken name; "import" struck, the dialog says it; the spoken name is the printed word (T-48 2 (a)) |
| 5 | the notes' label | L | Your campaign notes | REWRITTEN | Campaign notes | (a): no "Your" where the field is plainly the reader's |
| 6 | the notes' field, spoken name | L | Your campaign notes | REWRITTEN | Campaign notes | the spoken name is the label |
| 7 | read the notes | A | Read the notes | KEPT | Read the notes | tested: names the act; "the" kept, it says which notes |
| 8 | choose a file for the notes | A | Upload a file | HELD, BUILT AS RULED | Choose a file | (iv): the file is read on the device (`FileReader`, `CampaignImportPanel.jsx:159-165`) and nothing is sent; "Upload" says it is sent |
| 9 | add events without notes | A | Add events by hand | KEPT | Add events by hand | tested |
| 10 | the export file's sub-heading | L | SettlementForge export | REWRITTEN | Export file | P6: the Account's own name for the file; a label is the name of a thing (the pen) |
| 11 | its line | NONE | Compare its structured settlements with this campaign before anything is created or attached. | GONE | (none) | C7: the control says the act (row 12); "nothing ... until" is row 3's promise a second time (E12) |
| 12 | its control | A | Reconcile a SettlementForge export | REWRITTEN | Add settlements | P6, P7: "reconcile" the learned word; the act named by its result (C8); "from an export file" is its sub-heading's (C7, the pen) |
| 13 | the wait while the step opens | S | Opening structured reconciliation… | REWRITTEN | Preparing to read an export file… | T-48 2 (c): names the step in the reader's words, not only that something loads; "structured reconciliation" the machinery's (iii); the pen's "Opening…" not taken, it names no step |

### The notes' review (CampaignImportPanel.jsx)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 14 | the count | S | {c} of {t} confirmed · {s} skipped. Only confirmed events are added. | KEPT | as it stands | tested: a state, then what the press below adds (one reason beside the request) |
| 15 | an error | E | Couldn’t save. Your work is still on screen. Try once more. | KEPT | as it stands | SHARED: `errors.saveFailed`, printed by Create's save too (`SaveToLibraryButton.jsx`); not my key (seating 6) |
| 16 | a row, its first label | L | What happened | KEPT | What happened | tested; the DM Screen's ledger prints the same label (STRICT F 1 row 154) |
| 17 | its field, spoken name | L | What kind of event | REWRITTEN | What happened | the spoken name is the label |
| 18 | its options | L | (the table events' kinds) | KEPT | as they stand | SHARED with the ledger (`src/domain/tableEvents.js`), STRICT F 1 row 156 KEPT them |
| 19 | the size's label | L | How big | REWRITTEN | How much | 4 (one word for one thing): the ledger prints "How much" for the same bands (STRICT F 1 row 154) |
| 20 | its field, spoken name | L | How big the event was | REWRITTEN | How much | the spoken name is the label |
| 21 | its options | L | (the bands: Slight / Marked / Grave) | KEPT | as they stand | SHARED with the ledger, KEPT there |
| 22 | the time's label | L | At tick | REWRITTEN | Weeks from the start | P1: "tick" the machinery's (iii); the field holds weeks from 0, so "Week" would be untrue |
| 23 | its field, spoken name | L | At which tick | REWRITTEN | Weeks from the start | P1; the spoken name is the label |
| 24 | a row the notes' reader was unsure of | S | unsure, set it yourself | REWRITTEN | Unsure: set it yourself | 3c sentence case; the words tested and kept |
| 25 | the words' label | P | Your words (kept verbatim, shown in the chronicle, does not change the mechanics) | HELD, BUILT AS RULED | Your words. Kept as written and shown in the chronicle; they change nothing in play. | (iv): what an import keeps of a person's notes (the pen's words) |
| 26 | the words' field, spoken name | P | Your words for this event, kept verbatim | HELD, BUILT AS RULED | Your words for this event | (iv), as row 25 |
| 27 | the words' field, its example | L | What the table remembers… | KEPT | as it stands | tested: an example, under a label that stays (3g) |
| 28 | the settlements' label | L | Which settlements | KEPT | Which settlements | tested |
| 29 | a settlement's box, spoken name | L | {name} | KEPT | {name} | the town's name |
| 30 | confirm a row | A | Confirm this event / Confirmed | KEPT | as they stand | tested: an act, then its state |
| 31 | skip a row | A | Skip / Keep | KEPT | as they stand | tested |
| 32 | a row's summary (hidden from screen readers) | S | {kind} · {band} | KEPT | as it stands | tested |
| 33 | add a row | A | Add another event | KEPT | as it stands | tested |
| 34 | step back | A | Back | KEPT | Back | tested; between the steps of one flow |
| 35 | add the confirmed | A | Add {n} event(s) to the chronicle | KEPT | as it stands | tested: names the act and where; "chronicle" kept in small letters: that it is the site's Chronicle could not be proved in this sitting (the Realm's door is shut), so it is not capitalized (the pen's mark answered) |
| 36 | done, the line | S | {n} event(s) joined your chronicle, marked as authored at the table. | REWRITTEN | {n} event(s) added to the chronicle, marked as from your table. | C8: one verb with row 35; "authored at" the learned form; the mark's meaning kept (`source:'table'`); the pen's "as events from your table" not taken, it says "events" twice |
| 37 | done, its control | A | Done | KEPT | Done | tested |

### The export file's step (StructuredCampaignReconciliation.jsx): the file

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 38 | back, every step | A | Back | KEPT | Back | tested |
| 39 | heading | L | Reconcile a SettlementForge export | REWRITTEN | Add settlements from an export file | 3i: the heading is the control's word (row 12) |
| 40 | its line | P | The file is reviewed locally first; nothing is created, replaced, or attached on upload. | HELD, BUILT AS RULED | The file is read on this device. | (iv): what is kept on the device and what is sent; the promise of row 3 stands in the dialog's head through every step, so it is not said again (the pen) |
| 41 | choose the file | A | Choose SettlementForge export | REWRITTEN | Choose an export file | P6 |
| 42 | its wait | S | Reading export… | REWRITTEN | Reading the file… | one name for the file (P6) |
| 43 | the file field, spoken name | L | SettlementForge export file | REWRITTEN | Export file | P6 |
| 44 | the limit | P | Structured SettlementForge JSON only, up to {n} MB. Campaign prose is never turned into events or facts. | HELD, BUILT AS RULED | An export file, up to {n} MB. Campaign notes in it do not become events or facts. | (iv): what an import drops of a person's notes; "JSON" the machinery's (iii); "export file" one name (the pen) |
| 45 | a restored session's notice | P | {n} saved decision(s) restored from private recovery. | HELD, BUILT AS RULED | {n} earlier choice(s) restored from this device. | (iv): what is kept on the device |
| 46 | its tail | P | The saved receipt belongs to an older membership plan, so it was not attached. | HELD, BUILT AS RULED | The saved result is for other choices, so it is not shown. | (iv), as row 45 (the pen's words) |

### The export file's step: the campaign in the file

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 47 | heading | L | Choose the source campaign | REWRITTEN | Choose a campaign from the file | C8: "source" the maker's word; said by where it comes from |
| 48 | its field, spoken name | L | Source campaign | REWRITTEN | Campaign in the file | as row 47 |
| 49 | its first option | L | Choose a campaign… | KEPT | as it stands | tested |
| 50 | an option | L | {name} · {n} settlement(s) | KEPT | as it stands | tested |
| 51 | its control | A | Compare this campaign | REWRITTEN | Compare | C7, C8: "this campaign" names the open campaign everywhere else on the dialog (rows 78, 81, 87) and the file's here; the heading says which (the pen) |
| 52 | an unnamed campaign in the file (`importReconciliationAdmission.js:69`) | L | Source campaign {n} | REWRITTEN | Campaign {n} | C7: "Source" adds nothing in a list of the file's campaigns |

### The export file's step: the choices

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 53 | the count | S | {d} of {t} settlements decided. | REWRITTEN | {d} of {t} settlements chosen. | 4: one word for one thing, "choice" (rows 57, 58, 124, 125; the pen) |
| 54 | a settlement's size | L | {size} | KEPT | as it stands | the town's size word |
| 55 | a settlement's id | NONE | Source ID: {id} / Source ID: none | GONE | (none) | (iii), C8: an id is the machinery's; rows 60 to 62 say how a settlement matches |
| 56 | the choice's label | L | What should happen? | KEPT | What should happen? | tested: a label may be a short question (T-48 3 (d)) |
| 57 | the choice, spoken name | L | Decision for {name} | REWRITTEN | Choice for {name} | 4: "choice" (the pen); names the settlement (STRICT F 1's ruled point (f)) |
| 58 | its options, the first | L | Choose an action… | REWRITTEN | Choose… | C7: the label above asks it; "action" struck (the pen) |
| 59 | add as new | A | Create a new settlement and add it | REWRITTEN | Add as a new settlement | C7: "Create ... and add" is one act; the result named |
| 60 | use a saved one, same settlement | A | Use {target} (same stable save ID) | REWRITTEN | Use {target} (same settlement) | P8; "stable save ID" the machinery's; one form with row 62 (the pen) |
| 61 | use a saved one, imported before | A | Use {target} (same prior import provenance) | REWRITTEN | Use {target} (imported before) | P8; "provenance" the learned word |
| 62 | use a saved one, by name | A | Use {target} (same name only) | KEPT | as it stands | tested |
| 63 | skip | A | Skip this settlement | KEPT | as it stands | tested |
| 64 | later | A | Decide later | KEPT | as it stands | tested |
| 65 | a matching note, its prefix | L | Review evidence: | GONE | (none) | C7: each note says what to check (rows 66 to 69) |
| 66 | a note, two records with one id | S | {n} source records share this stable save ID; review each one explicitly. | REWRITTEN | {n} settlements in the file are marked as the same settlement. Choose for each. | P8; "stable save ID", "explicitly" struck (C7, C8) |
| 67 | a note, two saved matches | S | More than one existing save claims the same source identity. | REWRITTEN | More than one saved settlement matches this one. | 4b: "save" out as a name of a thing |
| 68 | a note, two names alike | S | Several existing saves share this name; choose a target explicitly. | REWRITTEN | Several saved settlements share this name. Choose one. | 4b; C7 |
| 69 | a note, the name alone | S | The name matches, but a name alone does not prove identity. | REWRITTEN | Only the name matches. Check it is the same settlement. | C8: the short common words; one act |
| 70 | a note of what is not applied, prefix | P | Not applied: {message} | HELD, BUILT AS RULED | Not added: {message} (each message its object alone, rows 102 to 111) | (iv): what an import drops; one fact once (the pen) |
| 71 | nothing readable | S | No readable settlement records were found. | REWRITTEN | No settlements could be read from the file. | C8: "records" the maker's word; the voice active |
| 72 | the list of what is not applied | P | {n} item(s) not applied | HELD, BUILT AS RULED | {n} item(s) not added; each item in the list reads "Not added: {message}" | (iv), as row 70 |
| 73 | to the preview | A | Preview exact changes | REWRITTEN | Preview changes | C7: "exact" presses |

### The export file's step: the preview

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 74 | heading | L | Review the reconciliation plan | REWRITTEN | Changes to apply | C8: names the thing; "reconciliation plan" the machinery's (iii) |
| 75 | its line | P | No changes have been written yet. | GONE | (none) | C7, E12: row 3's promise a second time in the same dialog; the dialog's head stays above every step (`CampaignImportPanel.jsx:192-203`), so the promise stays in view; its pin moved to assert the line absent and the heading present |
| 76 | a figure's label | L | New settlements | KEPT | New settlements | tested |
| 77 | a figure's label | L | Existing settlements reused | REWRITTEN | Saved settlements used | 4b "saved settlement"; C8 |
| 78 | a figure's label | L | Campaign memberships added | REWRITTEN | Added to this campaign | C8: "membership" the maker's word |
| 79 | a figure's label | L | Old campaign memberships removed | REWRITTEN | Removed from other campaigns | C8; "Old" struck (C7); the count is of removals, a settlement in two campaigns counted twice (`importReconciliationExecution.js:158`) |
| 80 | a figure's label | L | Settlements rehomed | REWRITTEN | Settlements moved here | C8: "rehomed" the maker's word; the count is of settlements (`:162`) |
| 81 | a figure's label | L | Already in this campaign | KEPT | as it stands | tested |
| 82 | a figure's label | L | Skipped | KEPT | Skipped | the option's word (row 63) |
| 83 | a figure's label | L | Deferred | REWRITTEN | Decided later | 4: the option's word (row 64) |
| 84 | a figure's label | P | Relationships deferred | HELD, BUILT AS RULED | Links to other settlements not added | (iv): what an import drops |
| 85 | the moves' heading | L | Exclusive membership changes | REWRITTEN | Moving from other campaigns | C8: the maker's words; says what happens |
| 86 | the moves' list, spoken name | L | Campaign memberships to remove | REWRITTEN | Moving from other campaigns | the spoken name is the heading |
| 87 | a move | S | {name} will leave {campaigns} and belong only to this campaign. | KEPT | as it stands | tested: exact |
| 88 | cannot apply, no adapter | S | Applying a reconciliation is not available. | REWRITTEN | These changes cannot be applied. | C8: "reconciliation" the machinery's; true where the store offers no writer (reached in tests only); "here" struck, it hints at a place nothing proves (the pen) |
| 89 | cannot apply, signed out | R | Sign in to apply this reconciliation. | REWRITTEN | Sign in to apply these changes. | T-48 2 (b); 4d "Sign in" |
| 90 | apply | A | Apply this reconciliation | REWRITTEN | Apply changes | C8; names the result |
| 91 | its wait | S | Applying… | KEPT | Applying… | tested: names the step |
| 92 | applied already | S | Reconciliation already applied | REWRITTEN | Already applied | C7: the heading says what |

### The export file's step: the result

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 93 | heading, all done | S | Reconciliation applied | REWRITTEN | Changes applied | C8 |
| 94 | heading, some failed | S | Reconciliation needs attention | REWRITTEN | Some changes were not applied or could not be checked | C8; C9: a change whose outcome is unknown may have been applied (row 100's case), so the line says both (the pen) |
| 95 | the count | S | {a} of {n} changes completed. | REWRITTEN | {a} of {n} changes applied. | 4: one verb with rows 90 and 93 |
| 96 | the device's record | P | A bounded private recovery record is saved on this device. It contains decisions and redacted command receipts, not the uploaded settlement content. Reopening still requires the same export file. | HELD, BUILT AS RULED | Your choices and their results are kept on this device, but not the file's settlements. To open them again, choose the same file. | (iv): what is kept on the device |
| 97 | the account's record | P | Durable journal: {a} applied, {u} unresolved, {f} found. | HELD, BUILT AS RULED | On your account: {a} applied, {u} unconfirmed, {f} recorded. | (iv), P9; "unconfirmed" row 100's word (the pen) |
| 98 | the account's record, unread | P | The durable journal could not be checked. No command was retried. | HELD, BUILT AS RULED | The changes on your account could not be checked. Nothing was tried again. | (iv), P9 (the pen's words) |
| 99 | try the failed again | A | Retry {n} known failure(s) | REWRITTEN | Try again | 4g "Try again" and no other form; the count stands in row 95 |
| 100 | check the unknown | A | Check {n} durable outcome(s) | REWRITTEN | Check {n} unconfirmed change(s) | C8: a change whose outcome the app could not read back (`failure.needsReconciliation`) |
| 101 | the device's file | P | Download private recovery receipt | HELD, BUILT AS RULED | Download your choices | (iv) |

### What the export file's step drops, from `src/lib/importReconciliationAdmission.js` (each printed after row 70 or in row 72's list)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 102 | a campaign record unreadable (`:49`) | P | This source campaign is not an object and cannot be reconciled. | HELD, BUILT AS RULED | Not added: a campaign in the file, which could not be read. | (iv); "object" the machinery's |
| 103 | a campaign with no list (`:80`) | P | This source campaign has no readable settlement membership list. | HELD, BUILT AS RULED | Not added: a campaign in the file, which lists no settlements that can be read. | (iv) |
| 104 | members with no id (`:91`) | P | {n} source campaign member reference(s) is/are missing a usable identifier. | HELD, BUILT AS RULED | Not added: {n} of its settlements, which could not be read. | (iv) (the pen) |
| 105 | links not applied (`:343`) | P | {n} source relationship reference(s) is/are preserved in the source but not applied by this slice. | HELD, BUILT AS RULED | Not added: {n} link(s) to other settlements. | (iv); "slice" the machinery's |
| 106 | the campaign state (`:354`) | P | Per-save campaign state is not imported; a created settlement starts as a draft. | HELD, BUILT AS RULED | Not added: its campaign progress. A new settlement starts as a draft. | (iv) |
| 107 | the AI's words (`:366`) | P | AI overlay data is not copied across this reconciliation boundary. | HELD, BUILT AS RULED | Not added: its AI narration. | (iv); 4c names the AI's act "narrate" |
| 108 | its history (`:381`) | P | Historical snapshots remain in the source export and are not replayed. | HELD, BUILT AS RULED | Not added: its earlier versions. | (iv) |
| 109 | the campaign's own parts (`:404`) | P | {Map state / Regional graph state / Campaign chronicle state / World simulation state} remains in the source and is not applied by the settlement reconciliation slice. | HELD, BUILT AS RULED | Not added: the campaign's {map / links / chronicle / world}. | (iv); "slice", "simulation state" the machinery's |
| 110 | the custom content's records (`:536`, `:544`) | P | This import carries no content archive, so the source account's custom-content provenance (living-content roster) could not be re-addressed. It was removed. | HELD, BUILT AS RULED | Not added: the record of which custom content appears in it. / Not added: the list of custom content in play when it was forged. | (iv) |
| 111 | a member missing (`:674`) | P | The source campaign references settlement "{id}", but its record is absent from the export. | HELD, BUILT AS RULED | Not added: a settlement the campaign lists that is not in the file. | (iv); an id printed (C8) |
| 112 | a settlement the Account's reader refused (`:699`, `prepared.reason`) | P | (the Account import's reason) | KEPT | as it stands | ANOTHER'S: written by the Account's reader, not `importReconciliation*` |

### The errors of the export file's step (my keys in `src/copy/en.js`, and the lib's)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 113 | the file unreadable (`errors.importUnreadable`) and too large (`errors.importTooLarge`) | E | That file could not be read. Try downloading a fresh export. / That file is too large to import. | KEPT | as they stand | SHARED with the Account's import (`AccountDataPrivacySection.jsx`), unit G's; not my keys |
| 114 | the file too large, the lib (`importReconciliationAdmission.js:121`) | E | This export is too large to reconcile safely. | REWRITTEN | That file is too large to import. | one fault, one line: row 113's (4); reached only when the text outgrows the file's size by its letters |
| 115 | the Account's reader refused the file (`:133`, `admitted.error`) | E | (the Account import's message) | KEPT | as it stands | ANOTHER'S: `src/lib/accountImport.js` |
| 116 | a shape that cannot be copied (`:174`) | E | This export contains a structure that cannot be reconciled safely. | REWRITTEN | That file could not be read. Try downloading a fresh export. | (j): what happened, one act; one fault, one line: row 113's own (the pen) |
| 117 | admitted (`:184`) | S | The structured export was admitted. | KEPT | as it stands | UNREACHABLE: the success path prints no diagnostic |
| 118 | two campaigns, none chosen (`:211`) | E | Choose which source campaign to reconcile. | REWRITTEN | Choose a campaign from the file. | one form with row 47 |
| 119 | the chosen one gone (`:212`) | E | The selected source campaign is unavailable. | REWRITTEN | That campaign is not in the file. Choose another. | (j) |
| 120 | an internal guard (`:607`) | E | The ingest session is invalid. | KEPT | as it stands | UNREACHABLE: the component always passes its own session |
| 121 | an internal guard (`:618`) | E | Choose an existing target campaign. | KEPT | as it stands | UNREACHABLE: the dialog is always opened from a campaign |
| 122 | could not compare (`errors.importReconcileFail`) | E | This export could not be reconciled. | REWRITTEN | That file could not be compared with this campaign. Choose another file. | (j): what happened, one act; C8; "That file" as rows 113 to 123 (the pen) |
| 123 | not an export (`errors.importUnsupported`) | E | That file is not a supported SettlementForge export. | REWRITTEN | That file is not an export file. Choose another file. | P6, one name (the pen); (j) |
| 124 | choices open (`errors.importDecisionsOpen`) | E | Choose an action for every settlement before previewing. | REWRITTEN | Make a choice for every settlement before previewing. | 4: "choice" (the pen) |
| 125 | choices open, the lib (`importReconciliationExecution.js:120`) | E | {n} settlement proposal(s) still need(s) a decision. | REWRITTEN | {n} settlement(s) still need(s) a choice. | C8: "proposal" the maker's word; 4 "choice"; reached only if the disabled control is bypassed |
| 126 | applied already, the lib (`:111`) | E | This reconciliation has application receipts and cannot be re-planned. | REWRITTEN | These changes were applied already. | C8 |
| 127 | no preview, the lib (`:313`) | E | Preview this reconciliation before applying it. | REWRITTEN | Preview the changes before applying them. | C8 |
| 128 | no writer, the lib (`:321`) | E | No reconciliation command adapter is available; no changes were applied. | REWRITTEN | These changes cannot be applied. Nothing was changed. | (iii); row 88's words (the pen) |
| 129 | apply failed (`errors.importApplyFail`) | E | The reconciliation could not be applied. | REWRITTEN | The changes could not be applied. Try again. | (j), 4g |
| 130 | apply stopped (`errors.importCommandFail`) | E | The reconciliation stopped before it returned a command receipt. | REWRITTEN | The changes stopped before they could be confirmed. | (iii), C9: says what is known and claims nothing of a second press (the pen); no act offered, since whether a second press is safe could not be proved in this sitting |
| 131 | the device's file failed (`errors.importRecoveryFail`) | P | This browser could not prepare the private recovery receipt. | HELD, BUILT AS RULED | Your choices could not be saved as a file. | (iv) |
| 132 | a stored receipt broken (`importReconciliationExecution.js:330`, `:361`) | P | The supplied recovery receipt is malformed. | HELD, BUILT AS RULED | The saved choices could not be read. | (iv) |
| 133 | a stored receipt of another session (`:347`) | P | The supplied recovery receipt belongs to a different import session. | HELD, BUILT AS RULED | The saved choices are from another import. | (iv) |
| 134 | a stored session broken (`importReconciliationSession.js:476`) | P | This reconciliation session is malformed or unsupported. | HELD, BUILT AS RULED | The saved choices could not be read. | (iv) |

### The regional system in a campaign folder (RegionalGraphSummary.jsx)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 135 | the glance, none | S | No trade routes link your towns yet. | REWRITTEN | No confirmed links between your settlements. | P3: "trade routes" narrower than true; 4b "settlement" (out "town" where no size is meant); "confirmed": suggested links may stand beside it (row 139, the pen); "yet" struck (C7) |
| 136 | the glance, some | S | {n} trade route(s) link your towns. | REWRITTEN | {n} confirmed link(s) between your settlements. | P3, 4b; "confirmed" as row 135 (the pen) |
| 137 | the glance, ready | S | {n} change(s) ready to apply. | KEPT | as it stands | tested: P4's word |
| 138 | the heading | L | Between Your Towns | REWRITTEN | Between your settlements | 3c sentence case; 4b; the pen's "Links between your settlements" not taken: the glance above says it in full, and this names the place |
| 139 | the figures | S | {c} confirmed · {s} suggested · {a}/{q} ready · {p} applied · {r} resolved | REWRITTEN | {s} suggested · {w} waiting · {p} applied · {r} resolved | C7, E12: the confirmed and the ready counts are the glance's a second time; "{a}/{q}" a fraction to decode, so the waiting count is printed ({q} minus {a}); "waiting" the one word for a queued change (row 153, the pen) |
| 140 | apply all | A | Apply (spoken: Apply all queued regional impacts) | REWRITTEN | Apply all (spoken: Apply all ready changes) | the shared button printed "Apply" beside each row's "Apply" (C6); P4: it applies the ready ones; "impact" the machinery's |
| 141 | ignore all | A | Ignore (spoken: Ignore all queued regional impacts) | REWRITTEN | Ignore all (spoken: Ignore all waiting and ready changes) | as row 140; P4: it ignores every queued one |
| 142 | suggest links | A | Discover | REWRITTEN | Suggest links / Hide suggestions (when open) | T-48 3 (a): a control names its act; one word with row 139's "suggested" (the pen); the press closes the list when open (a true toggle, `RegionalGraphSummary.jsx:137-146`), so the open word says so |
| 143 | its hover note | NONE | Discover regional channels / Hide discovered channels | GONE | (none) | C7: said by the control's own word now (row 142); "channels" the machinery's (P3) |
| 144 | a suggested link | S | {kind} · {goods} (fallback: general route) | REWRITTEN | {kind} · {goods} (no goods: {kind} alone) | P3: "general route" calls a link of any kind a route (the pen) |
| 145 | a suggested link, its figures | S | {c}% confidence · strength {s}% | REWRITTEN | {c}% likely · {s}% strong | C8: the short common words, one order |
| 146 | confirm a link | A | Confirm (spoken: Confirm channel) | REWRITTEN | Confirm (spoken: Confirm link) | P3 |
| 147 | a waiting change | S | {target} · {kind} | KEPT | as it stands | tested |
| 148 | its figures | S | {goods} · severity {n}% · matures in {d} tick(s) (fallback goods: trade access) | REWRITTEN | {goods} · severity {n}% · ready in {d} week(s) (fallback goods kept: trade access) | P1, P2: "matures", "tick" the machinery's; the weeks are the campaign's own (P1), which pass only as the realm advances; the old line's pointer to that advance names a shut door and goes, and no line says the weeks pass by themselves (the pen's mark answered) |
| 149 | apply a change | A | Apply (spoken: Apply regional impact) / Delayed (spoken: Delayed: matures in {d} tick(s); advance the realm to apply / Impact is delayed) | REWRITTEN | Apply (spoken: Apply change) / Delayed (spoken: Delayed: ready in {d} week(s) / Delayed) | P1, P2, as row 148 |
| 150 | ignore a change | A | Ignore (spoken: Ignore regional impact) | REWRITTEN | Ignore (spoken: Ignore change) | P4 |
| 151 | a past event | S | {settlement} {type or "event"} · {n} impact(s) | REWRITTEN | {settlement} {type or "event"} · {n} change(s) | P4; the type printed with spaces for its underscores (`human`, as row 156 does) |

### The regional system, all changes (RegionalCausalChainViewer.jsx)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 152 | the heading | L | Causal chains | REWRITTEN | All changes | C8: "causal chains" the maker's; P4 |
| 153 | filter by state | L | (spoken: Filter by status) All / queued / applied / resolved / ignored / expired | REWRITTEN | (spoken: Filter by state) All / Waiting / Applied / Resolved / Ignored / Expired | 3c: one way of capitals in one list; "waiting" the reader's word for queued (the pen) |
| 154 | filter by kind | L | (spoken: Filter by channel) All channels / {kind} | REWRITTEN | (spoken: Filter by kind) All kinds / {kind} | P3; it filters by a link's kind (the pen) |
| 155 | filter by origin | L | (spoken: Filter by source) All sources / {settlement} | REWRITTEN | (spoken: Filter by settlement) All settlements / {settlement} | C8: "source" the maker's word; one form with rows 153, 154 (the pen) |
| 156 | the severity floor | L | Severity {n}% (spoken: Minimum severity) | KEPT | as it stands | tested |
| 157 | a change | S | {from} -> {to}; {kind} · {kind of change} · {n}% · {state} · ready in {d} · wave {w} | REWRITTEN | {from} → {to}; {kind} · {kind of change} · severity {n}% · {state} · ready in {d} week(s) · {w} step(s) from the cause | P1, P5: "wave" the machinery's; "severity" as rows 148, 156; the state in row 153's words (the pen) |
| 158 | its controls | A | Apply / Ignore / Resolve / Show or Hide (spoken: Apply regional impact or Impact is delayed / Ignore regional impact / Resolve applied regional impact / Show causal details, Hide causal details) | REWRITTEN | Apply / Ignore / Resolve / Details (spoken: Apply change or Delayed / Ignore change / Resolve change / Show details, Hide details) | P4; "Details" the printed word in both states, its pressed state told by `aria-pressed` |
| 159 | its details, the event | L | SOURCE EVENT: {type}; {event id} | REWRITTEN | CAUSE: {type} | C8: an id is the machinery's and goes; "Cause" the short word |
| 160 | its details, the link | L | CHANNEL: {kind}; {s}% strength · {c}% confidence · {visibility} | REWRITTEN, ITS VISIBILITY KEPT AS RULED | LINK: {kind}; {c}% likely · {s}% strong · {visibility} | P3; row 145's figures in row 145's order (the pen); the visibility ("public", "gm", "hidden") says who can see the link: HELD, kept as it stands, draft "Seen by: everyone / the DM / no one" (the pen) |
| 161 | its details, the condition | L | TARGET CONDITION: {archetype}; {condition id} | REWRITTEN | CONDITION: {archetype} | C7, C8: the id goes |
| 162 | its details, the path | L | PATH: {id} -> {id} ...; from {impact id} / wave {w} / direct | REWRITTEN | PATH: {name} → {name} ...; {w} step(s) from the cause / direct | P5: the names stand where the ids stood; the id goes |
| 163 | its details, the reason | S | {explanation} | KEPT | as it stands | the link's own sentence, written by the region's domain |
| 164 | more | S | +{n} more matching chains | REWRITTEN | {n} more | C7: "matching" said by the filters above; "chains" the maker's |
| 165 | none match | S | No regional chains match these filters. | REWRITTEN | No changes match these filters. | P4 |
| 166 | a missing value | S | unknown | KEPT | as it stands | tested |


## Part 2: the letters (section F), measured, not changed

Measured from the styles as built (`src/design/tokens.js:751` FS; `src/design/proseScale.js:80-113`, the chrome floor of
12 at both widths and the phone's prose floor of 14; the inks by WCAG's formula on the tokens' hex). THE FLOOR: a sentence
14 px, a label 12 px, nothing under 12, quiet text 4.5 to 1. Listed for a look seat; no size and no ink changed here
(seating point 5 (vi)).

| # | Place | Size (desk / phone) | Ink | Under the floor |
|---|---|---|---|---|
| K1 | the import's line under its heading (row 3) | 12 / 12 | 10.05 | a sentence at 12 |
| K2 | the review's count (row 14), the dialog's error | 12 / 12 | 10.50 | a sentence at 12 |
| K3 | a row's field labels (rows 16, 19, 22, 25, 28) | 12 / 12, bold | MUTED 3.42 on its card | ink |
| K4 | "Unsure: set it yourself" (row 24), a row's summary (row 32) | 12 / 12 | MUTED 3.42 | ink |
| K5 | the done line (row 36) | 13 / 13 | 17.71 | a sentence at 13 |
| K6 | the export file's line (row 11, gone with the build) | 10 / 14 | MUTED 3.57 | under 12 at the desk; ink |
| K7 | the export step's lines (rows 40, 45, 71, 88, 89, 95, 97; row 75 gone with the build) | 11 / 14 | 10.05 to 10.50 | under 12 at the desk |
| K8 | the limit and the device's record (rows 44, 96) | 10 / 14 | MUTED 3.57 | under 12 at the desk; ink |
| K9 | the matching notes and what is not added (rows 66 to 70) | 10 / 14 | 10.05; MUTED 3.42 | under 12 at the desk; ink for row 70 |
| K10 | a settlement's size (row 54; row 55 gone with the build) | 12 / 12 | MUTED 3.42 | ink |
| K11 | the moves' list (rows 85 to 87) | 11 / 14 | 10.05 | under 12 at the desk |
| K12 | the account's record, unread (row 98) | 11 / 14 | MUTED 3.57 | under 12 at the desk; ink |
| K13 | the regional glance (rows 135 to 137) | 12 / 12 | 17.71 | a sentence at 12 |
| K14 | the regional figures and rows (rows 139, 144 to 151) | 12 / 12 | 10.50; SECOND 15.16 | none for a label |
| K15 | the all-changes heading, filters and rows (rows 152 to 158) | 12 / 12 | SECOND 15.16; the severity's MUTED 3.57 | ink for "Severity" |
| K16 | a change's details, their labels (rows 159 to 162), small capitals | 12 / 12 | MUTED 3.57 on the gold wash (about 3.3) | ink |
| K17 | a change's reason (row 163) | 9 / 14 | 10.50 | under 12 at the desk (`proseFontSize(FS.micro)`) |
| K18 | "{n} more", "No changes match" (rows 164, 165) | 12 / 12 | MUTED 3.57 | ink |

The site's quiet ink MUTED (#9C8068) reads 3.57 to 1 on the card and 3.42 on the card's alternate: a shared token,
unit J's and the look's, listed here and not changed.

## Part 3: held, another's, and not built

HELD (point 5 (iv)): rows 8, 25, 26, 40, 44, 45, 46, 70, 72, 84, 96, 97, 98, 101 to 111, 131 to 134, ruled by the chair
by message and built as ruled (each row's line as built); row 160's visibility kept as it stands.

HOW THE NOT-ADDED LINES READ AS BUILT: each message of rows 102 to 111 is its object alone, and every place that prints
one puts "Not added: " before it once: under a settlement's choice (row 70) and in the list of all items (row 72). So
each line reads as its row's "As it will stand". Rows 102, 103, 104, 109 and 111 belong to the campaign, not to a
settlement, and print in the list alone. ROW 110: its two dropped records print two lines, each proved against the code: the provenance is minted from the
custom content that materialized in the settlement (`src/generators/generateSettlementPipeline.js:161-164`), the roster from
the custom content in play at the forge (`:196-201`).

ANOTHER'S OR SHARED, NOT TOUCHED: row 15 (`errors.saveFailed`, Create's too; its "Try once more." is not T-49 4 (g)'s
"Try again", FOR THE CHAIR with the key's owner); row 113 (`errors.importUnreadable` and `errors.importTooLarge`, the
Account's too, unit G's); rows 112 and 115 (the Account's reader, `src/lib/accountImport.js`); rows 18 and 21 (the
table events' kinds and bands, `src/domain/tableEvents.js`, STRICT F 1's ledger).

NOT THE PASS'S, NAMED FOR THE CHAIR: `RegionalImpactInbox.jsx` on a settlement's page prints the regional words this table
changes in the folder ("Apply regional impact", "matures in N ticks", "advance the realm to apply", "Regional
Causality"). After the build the folder and a settlement's page name one act by two words; the inbox is a settlement's
page, closed to this pass.

THE TESTS THAT PIN MY STRINGS, each moved with its string in the build's commit, none deleted, old beside new in STATE:
`tests/components/campaignImportPanel.test.jsx`; `tests/ui/regionalGraphSummaryDiscoverToggle.test.jsx`;
`tests/ui/regionalGraphSummaryNoAdvance.test.jsx`. TWO GUARDS READ MY FILES BY ADDRESS: `tests/copy/proseLeak.test.js`
reads `RegionalGraphSummary.jsx`'s "prose-leak-allowance: tick 2", struck with the two counters it allowed (rows 148,
149), which the guard requires (it reds while an allowance outlives its sites); `tests/lint/.prose-numerics-baseline.json`
holds my two regional files' rows by line: eight re-addressed with path, category and snippet unchanged, and the two
"wave" rows cured out (row 157), none added.

## Part 4: the second pen

A helper that wrote none of the table read it against sections C and E, given the table and the strict file alone,
read-only. It made 48 marks. TAKEN: rows 3 and 40 ("Nothing changes", since applying also takes settlements out of other
campaigns); row 40's second sentence struck, row 3 stays in view through every step; row 160's visibility HELD (who can
see a link); row 94 true for an unknown outcome; rows 135 and 136 "confirmed"; row 125's singular; row 51 "Compare";
rows 70 and 102 to 111 one form, "Not added:" and the object; rows 145 and 160 one order; one word "choice" (rows 53,
57, 58, 124, 125); "waiting" for a queued change (rows 139, 153, 157); row 142 "Suggest links"; "export file" one name
(rows 10, 44, 123); row 122's "That file" and "this campaign"; row 116 one line with row 113; rows 88 and 128 without
"here"; rows 10 and 12 ("Export file" and "Add settlements"); rows 154 and 155 ("kind", "All settlements"); rows 157
and 162 "step(s) from the cause"; row 157 "severity"; row 130 rewritten true without a claim of a second press; the
drafts of rows 25, 46, 97, 98 and 104; row 60 "same settlement"; row 144's fallback; the head's counts and lists; part
2's gone rows; row 75's pin moved, not deleted. KEPT WITH A REASON: rows 1 and 2 "Import notes" (STRICT F 1's ruled
control word; "Import" alone is the owner's word for a Gallery settlement); rows 148, 149 and 157 (the weeks are the
campaign's own and the line claims no passing of them; the old pointer named a shut door); row 13 (the pen's "Opening…"
names no step, which T-48 2 (c) forbids, so "Preparing to read an export file…"); row 35's small "chronicle" (that it is
the site's Chronicle could not be proved); row 36 (the pen's form says "events" twice); row 138 (the glance says the
links in full; the heading names the place); rows 117, 120, 121 (unreachable: no reader sees them); row 15 (shared,
sent to the chair in part 3).

## Part 5: the count of the app's words

Counted by a script over part 1: each line's words with every hole (`{...}`) struck; a KEPT row counts its line twice
over, a GONE row nothing after, a HELD row as it stood before and as built after. 994 before, 930 after. A row whose line stands
only in the code (a template's plural) is counted in its written form.
