# The Library, second part: the campaign dialogs, the regional summary, two lines of the Session Ledger

SITE-WORDS 9, 2026-12-06. The product read on the release's join, commit 582b51b569 (`git show 582b51b569:<path>`).
Nothing was built or run. Every changed line is the owner's to veto: name its row. CONFIRMED means read in the code at
the file and line named; the rest is PLAUSIBLE and says so. A row marked "ruled by message" has its new line and its
particulars in the seat's final message, not here (rule 13). The form is `PAGE-account-4.md`'s. Marks: kept, changed,
cut, NEW, by message, door, defect, listed. A changed line carries its kind: (a) printed by this page today; (b)
printed by another page today, named; (c) new words. Word counts are this seat's hand count, a placeholder counted as
one word; PLAUSIBLE within a few words a section.

Files are under `src/components/` unless named otherwise. CI is `settlements/CampaignImportPanel.jsx`, SR
`settlements/StructuredCampaignReconciliation.jsx`, SRP `settlements/StructuredCampaignReconciliationParts.jsx`, RG
`region/RegionalGraphSummary.jsx`, CC `region/RegionalCausalChainViewer.jsx` (mounted by RG at `:247`), TL
`tableLedger/TableLedgerPanel.jsx`. The dialog opens from the folder's "Import" item (`PAGE-library.md`, row F8).

## 0. Where this seat stopped

DONE: every file of part 1, whole. Found beyond the brief and tabled: CC, which RG mounts in each folder. Two error
keys this dialog shares with the Account page are tabled there and not again: `errors.importTooLarge`
(`PAGE-account-4.md`, row DA1, ruled in RULED-8) and `errors.importUnreadable` (row DA2, kept).

## 1. The campaign dialog: notes (CI)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| I1 | CI:189 (the dialog's name, read aloud) | Bring your campaign to the world | 6 | Bring your campaign | 3 | changed (a) | one name with the heading (CI:196); "to the world" is a figure |
| I2 | CI:196 | Bring your campaign | 3 | the same | 3 | kept | |
| I3 | CI:199 | Paste what your table already remembers. We propose a shape for each event; you confirm each one before it enters the chronicle. Nothing is written until you say so. | 29 | Paste your campaign notes. Each event in them is proposed to you, and only the events you confirm are added to the chronicle. | 23 | changed (c) | a figure ("what your table already remembers", "a shape"); the last sentence says the second again. CONFIRMED: the notes are read by a keyword match in the browser (`src/lib/campaignImport.js:48-66`), and only confirmed rows reach the one write (`:132`; CI:170-177) |
| I4 | CI:202 | Close import | 2 | the same | 2 | kept | |
| I5 | CI:209, :211 | Your campaign notes | 3 | the same | 3 | kept | |
| I6 | CI:212 (placeholder) | One event per line works best. For example: The famine struck Ashford in the third winter. The party bought grain and saved the granary. The steward was exposed as corrupt. | 29 | the same | 29 | kept | particular to the subject |
| I7 | CI:216, :219, :224 | Read the notes; Upload a file; Or add events by hand | 10 | the same | 10 | kept | |
| I8 | CI:236 | Already have a SettlementForge export? | 5 | From a SettlementForge export | 4 | changed (c) | the question form (W6), as SITE-WORDS 8 counted it (PS5) |
| I9 | CI:244-245 | Compare its structured settlements with this campaign before anything is created or attached. | 13 | Compare its settlements with this campaign before anything is created or attached. | 12 | changed (a) | "structured" is a builder's word (W3) |
| I10 | CI:253 | Reconcile a SettlementForge export | 4 | the same | 4 | kept | the next screen's heading (SR:370) |
| I11 | CI:262 (loading) | Opening structured reconciliation… | 3 | Opening… | 1 | changed (c) | the button just pressed names what opens; "structured reconciliation" is a builder's term |
| I12 | CI:276 | {c} of {t} confirmed · {s} skipped. Only confirmed events are added. | 10 | {c} of {t} confirmed, {s} skipped. Only confirmed events are added. | 10 | changed (a) | A8 |
| I13 | CI:73-82 | What happened; What kind of event; How big; How big the event was; At tick; At which tick | 18 | the same | 18 | kept | a tick count is allowed on a DM tool (`region/RegionalGraphSummary.jsx:2-9`, the recorded allowance) |
| I14 | CI:79 (the bands); `src/domain/tableEvents.js:58` | minor; moderate; major | 3 | Slight; Marked; Grave | 3 | changed (b) | ONE THING, TWO NAMES. The Session Ledger prints the same three bands as Slight, Marked, Grave (`TL:64`, `BAND_LABELS`, the same keys); RULED-7 kept them (L4). The importer takes the Ledger's form |
| I15 | CI:88 | unsure, set it yourself | 4 | the same | 4 | kept | |
| I16 | CI:92 | Your words (kept verbatim, shown in the chronicle, never changes the mechanics) | 11 | Your words (shown in the chronicle as written; they do not change the simulation) | 13 | changed (a) | rule C ("never"); the fact stays. CONFIRMED: the words go only into the entry's display summary (`src/store/campaignSlice.js:911-913`) |
| I17 | CI:93, :95, :100 | Your words for this event, kept verbatim; What the table remembers…; Which settlements | 13 | the same | 13 | kept | |
| I18 | CI:121, :124 | Confirmed / Confirm this event; Keep / Skip | 6 | the same | 6 | kept | |
| I19 | CI:127 (shown, hidden from a screen reader) | {kind} · {band} | 2 | cut | 0 | cut | it repeats the two menus on the same row (A10); A8 |
| I20 | CI:288, :291, :293 | Add another event; Back; Add {n} event(s) to the chronicle | 9 | the same | 9 | kept | |
| I21 | NEW, under CI:293 | | 0 | Added events cannot be undone. | 5 | NEW (c) | a reader needs it before the one irreversible act of this dialog. CONFIRMED: the act is marked irreversible in the operation registry (`src/store/operationRegistry.js:373`, `undoState:'irreversible'`), the same ground as RULED-7's X1 to X5. PLAUSIBLE: whether one entry can be removed later elsewhere; the builder reads it first, and if one can, the row is dropped |
| I22 | CI:303 | {n} event(s) joined your chronicle. They now read as your table's own history, marked as authored at the table. | 19 | {n} event(s) added to the chronicle, each marked as from your table. | 12 | changed (c) | a figure ("joined", "read as your table's own history"). CONFIRMED: each entry is stamped `source:'table'` (`campaignSlice.js:906-913`) |
| I23 | CI:305 | Done | 1 | the same | 1 | kept | |
| I24 | CI:179; `src/copy/en.js:1157` (`errors.saveFailed`) | Couldn’t save. Your work is still on screen. Try once more. | 10 | the same | 10 | kept | CONFIRMED: on a failed write the dialog stays on the review step with every row (CI:170-180) |

"The chronicle": the import writes into the campaign's news feed (`campaignSlice.js:906-923`, `wizardNews`), and the
folder's menu calls the act "bring an existing chronicle in" (F8). That the reader meets this feed under the name
"chronicle" is PLAUSIBLE; the name is kept.

## 2. The campaign dialog: a SettlementForge export (SR, SRP)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| R1 | SR:348 | Back | 1 | the same | 1 | kept | |
| R2 | SR:159-161, :175, :548-549 (its second sentence), :553-555, :612; `en.js:1217` (`errors.importRecoveryFail`) | the dialog's lines on "private recovery": "{n} saved decision(s) restored from private recovery." and the four lines beside it | about 75 | ruled by message | | by message | rule 13 |
| R3 | SR:370 | Reconcile a SettlementForge export | 4 | the same | 4 | kept | |
| R4 | SR:379-380 | Compare settlements from an earlier export with this campaign. The file is reviewed locally first; nothing is created, replaced, or attached on upload. | 24 | Compare settlements from an earlier export with this campaign. The file is read in this browser, and nothing changes until you apply the plan. | 24 | changed (a) | "on upload" reads as if the file were sent. CONFIRMED: the file is read and checked in the browser (SR:209-210; no network call in `src/lib/importReconciliation.js`, `importReconciliationAdmission.js` or `importReconciliationSession.js`, searched), and the component writes only through the apply step (SR:267-283) |
| R5 | SR:390, :396 | Reading export… / Choose SettlementForge export; SettlementForge export file | 8 | the same | 8 | kept | |
| R6 | SR:401-402 | Structured SettlementForge JSON only, up to 5 MB. Campaign prose is preserved as authored content and is never inferred into events or simulation facts. | 23 | SettlementForge JSON exports only, up to 32 MB. | 7 | changed (c) | THE CODE DOES NOT KEEP THE LINE. The limit is 32 MiB (`src/lib/accountTransferContract.js:18`, re-exported by `src/lib/accountImport.js:68`, `:75`, checked at SR:203). CONFIRMED. The second sentence: rule C ("never"); and the campaign's chronicle, map, graph and world state are not imported at all, each listed to the reader as not applied (`src/lib/importReconciliationAdmission.js:387-407`), so "preserved" says more than the import does. CONFIRMED for those four fields; what "campaign prose" named is PLAUSIBLE |
| R7 | SR:410, :413, :418, :421-422, :433 | Choose the source campaign; Source campaign; Choose a campaign…; {name} · {n} settlement(s); Compare this campaign | 14 | the same, with "{name} ({n} settlements)" | 14 | changed (a) | A8 in the menu's options |
| R8 | SR:441-442 | {d} of {t} settlements decided. Every row needs an explicit choice. | 10 | the same | 10 | kept | |
| R9 | SR:461 | No readable settlement records were found in the selected source scope. | 11 | No settlements could be read from this export. | 7 | changed (c) | "records", "source scope": builder words (W3). With a source campaign chosen, the scope is that campaign: PLAUSIBLE that "this export" covers it plainly enough |
| R10 | SR:467-468 | {n} item(s) not applied by this pass | 6 | {n} item(s) not imported | 4 | changed (c) | "this pass" is a builder's word |
| R11 | `src/lib/importReconciliationAdmission.js:404` (printed in R10's list and in SRP:150) | {label} remains in the source and is not applied by the settlement reconciliation slice. | 14 | {label} is not imported. It stays in the export file. | 10 | changed (c) | "slice" is a builder's word. The admission's other messages (for example `:381`, "Historical snapshots remain in the source export and are not replayed.") were not read whole: listed, PLAUSIBLE |
| R12 | SR:484 | Preview exact changes | 3 | the same | 3 | kept | |
| R13 | SR:493 | Review the reconciliation plan | 4 | the same | 4 | kept | |
| R14 | SR:502-503 | This is a bounded plan from your structured choices, not a simulation. No changes have been written yet. | 18 | No changes have been written yet. | 6 | changed (a) | W1 ("x, not y"); W3 ("bounded", "structured") |
| R15 | SRP:160-168 | New settlements; Existing settlements reused; Campaign memberships added; Old campaign memberships removed; Settlements rehomed; Already in this campaign; Skipped; Deferred; Relationships deferred | 22 | the same | 22 | kept | |
| R16 | SRP:224 | Exclusive membership changes | 3 | Settlements that change campaign | 4 | changed (c) | W3. The list under it says each move (R17) |
| R17 | SRP:226, :236-237 | Campaign memberships to remove (read aloud); {name} will leave {campaigns} and belong only to this campaign. | 15 | the same | 15 | kept | a preview of the plan, not a pledge |
| R18 | SR:518-521 | Applying structured reconciliation is not available in this build because the command adapter is not installed. / Sign in to apply this owner-scoped reconciliation. + Your campaign has not changed. | 26 | This plan cannot be applied here. / Sign in to apply this plan. + Your campaign has not changed. | 16 | changed (c) | builder words ("command adapter", "owner-scoped"). CONFIRMED: the first branch prints nowhere on this build, since the store defines the action (`src/store/campaignSlice.js:524`). PLAUSIBLE that the second is unreachable too: a campaign folder needs an account |
| R19 | SR:531-535 | Applying… / Reconciliation already applied / Apply this reconciliation | 6 | the same | 6 | kept | |
| R20 | SR:544 | Reconciliation applied / Reconciliation needs attention | 5 | the same | 5 | kept | the buttons under it say what to do |
| R21 | SR:547-548 (the first sentence) | {ok} of {n} command drafts completed. | 6 | {ok} of {n} changes applied. | 5 | changed (c) | "command drafts" is a builder's term. The second sentence is R2's |
| R22 | SR:565-567 | Durable journal: {a} applied, {u} unresolved, {f} found for this recovered plan. | 11 | The server's record of this plan: {a} applied, {u} unresolved, {f} found. | 12 | changed (c) | "durable journal" is a builder's term. CONFIRMED: the counts are read from the server's command journal (`src/lib/importReconciliationCommandPersistence.js:95-109`) |
| R23 | SR:577 | The durable journal could not be checked. No command was retried. | 11 | The server's record could not be checked. Nothing was retried. | 10 | changed (c) | as R22. CONFIRMED: a failed read sets the notice and calls nothing (SR:120-123) |
| R24 | SR:588-589, :600-601 | Retry {n} known failure(s); Check {n} durable outcome(s) | 7 | Retry {n} failed change(s); Check {n} unconfirmed change(s) | 8 | changed (c) | builder words. "Unconfirmed": the second button is for a change whose result is not known (`needsReconciliation`, SR:306-308) |
| R25 | `en.js:1212` (`errors.importReconcileFail`, SR:138, :188) | This export could not be reconciled. | 5 | This export could not be reconciled. Try again, or choose a fresh export. | 12 | changed (a+c) | an error says what to do next. The dialog stays on its step with the file control (SR:137-140) |
| R26 | `en.js:1213` (`importUnsupported`, SR:216); `en.js:1214` (`importDecisionsOpen`, SR:259) | That file is not a supported SettlementForge export.; Choose an action for every settlement before previewing. | 16 | the same | 16 | kept | |
| R27 | `en.js:1215` (`importApplyFail`, SR:289) | The reconciliation could not be applied. | 5 | The reconciliation could not be applied. Try again. | 7 | changed (a+c) | CONFIRMED: the step and its Apply button stay (SR:284-290, :302) |
| R28 | `en.js:1216` (`importCommandFail`, SR:292) | The reconciliation stopped before it returned a command receipt. | 9 | The reconciliation stopped before it finished. Check this campaign before you try again. | 13 | changed (c) | "command receipt" is a builder's term. Some changes may have been made before the stop: PLAUSIBLE, as RULED-8 read DA3; the builder reads the execution's failure path first, and if a stop writes nothing, the line is "The reconciliation stopped before it finished. Try again." |
| R29 | SRP:51-55 | same stable save ID; same prior import provenance; same name only | 11 | same stable save ID; imported before from the same save; same name only | 13 | changed (c) | "provenance" is a builder's word (W3) |
| R30 | SRP:96, :110, :119-127, :139 | Source ID: {id}/none; What should happen?; Choose an action…; Create a new settlement and add it; Use {name} ({evidence}); Skip this settlement; Decide later; Review evidence: {message} | 28 | the same | 28 | kept | |
| R31 | SRP:150 | Not applied in this pass: {message} | 6 | Not imported: {message} | 3 | changed (c) | as R10 |

## 3. Between your towns (RG, CC), in each open campaign folder of two settlements or more (RG:68)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| G1 | RG:103-106 | No trade routes link your towns yet. / {n} trade route(s) link your towns. + {k} change(s) ready to apply. | 18 | No channels link your towns yet. / {n} channel(s) link your towns. + {k} impact(s) ready to apply. | 16 | changed (a) | THE CODE DOES NOT KEEP THE LINE. It counts every confirmed channel, and a channel is one of several kinds besides trade: political authority, military protection, tax obligation and others (`src/domain/region/graph.js:47`, `REGIONAL_CHANNEL_TYPES`; `discoverDependencyCandidates.js:97-152`). CONFIRMED. ONE THING, TWO NAMES: the same panel calls them "channels" five times (RG:148, :182; CC:105, :204) and the waiting changes "impacts" six times (RG:119, :127, :225, :236; CC:158, :166). The page's own form is proposed. The comment over the line records a legibility pass of 2026-07-22; the word is the owner's to weigh |
| G2 | RG:110 | Between Your Towns | 3 | Between your towns | 3 | changed (a) | W11 |
| G3 | RG:113 | {c} confirmed · {s} suggested · {a}/{q} ready · {p} applied · {r} resolved | 10 | {c} confirmed, {s} suggested, {a} of {q} ready, {p} applied, {r} resolved | 11 | changed (a) | A8 |
| G4 | RG:119, :127, :148, :151, :182 | Apply all queued regional impacts; Ignore all queued regional impacts; Hide discovered channels / Discover regional channels; Discover; Confirm channel | 21 | the same | 21 | kept | |
| G5 | RG:174, :177; RG:33 | {type} · {goods} (or "general route"); {c}% confidence · strength {s}% | 7 | {type}: {goods}; {c}% confidence, {s}% strength | 7 | changed (a) | A8 |
| G6 | RG:213, :216; RG:38 | {town} · {kind}; {goods} (or "trade access") · severity {s}% | 6 | {town}: {kind}; {goods}, severity {s}% | 6 | changed (a) | A8 |
| G7 | RG:218, :226-228; CC:146 | · matures in {n} tick(s); Delayed: matures in {n} tick(s); advance the realm to apply / Impact is delayed; · ready in {n} | 20 | | | door | DOOR, NOT IN THE CENSUS: RG:227 tells the reader to advance the realm. The delay counts ticks that move when a realm advances: PLAUSIBLE. No new wording |
| G8 | RG:225, :236 | Apply regional impact; Ignore regional impact | 6 | the same | 6 | kept | |
| G9 | RG:271 | {type} · {n} impact(s) | 3 | {type}: {n} impact(s) | 3 | changed (a) | A8 |
| G10 | CC:97, :99-117 | Causal chains; Filter by status; All, queued, applied, resolved, ignored, expired; Filter by channel; All channels; Filter by source; All sources; Severity; Minimum severity | 22 | the same | 22 | kept | |
| G11 | CC:145-149 | {source} -> {target}; {channel} · {kind} · {s}% · {status} · wave {w} | 8 | {source} to {target}; {channel}, {kind}, {s}%, {status}, wave {w} | 9 | changed (a) | A8 (an arrow and the dots). "ready in {n}" is G7's |
| G12 | CC:158, :166, :175, :182 | Apply regional impact / Impact is delayed; Ignore regional impact; Resolve applied regional impact; Hide causal details / Show causal details | 19 | the same | 19 | kept | |
| G13 | CC:199-216 | Source event; Channel; Target condition; Path; from {id}; wave {n}; direct | 11 | the same | 11 | kept; defect | the labels are kept. DEFECT, NO WORDS: the details print raw ids (an event's, a channel's, a condition's, an impact's), and "Path" joins settlement ids where the panel knows their names (CC:215; RG:77 builds the names). For after the release |
| G14 | CC:226-227 | the impact's explanation (generated, for example "{from} exercises overlord authority over {to}.", `graph.js:680`) | | | | listed | the simulated world's own words (rule C.10; WORDS-RULES 6) |
| G15 | CC:234, :241 | +{n} more matching chains; No regional chains match these filters. | 10 | the same | 10 | kept | |

## 4. The Session Ledger, the two lines left (TL)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| S1 | TL:133 (after a partial apply) | {a} entries reached the world; {b} remain for review. | 9 | {a} applied. {b} could not be applied and remain here for review. | 12 | changed (c) | a figure ("reached the world"), the same as RULED-7 cured in L10; the verb of L9 and L10 ("Apply"), and the words of L8 for the ones left. A DEFECT THE NEW LINE ENDS: at one entry the line prints "1 entries" (no singular, TL:133). That the failed entries stay in the queue is PLAUSIBLE, as for L8 |
| S2 | TL:148-151 (the card with no town) | The Session Ledger / At the table; Open a settlement to keep its ledger. What happens at your table (a hardship eased, a debt taken on, a secret laid bare) is recorded here as a line the world remembers. | 36 | The Session Ledger; Open a settlement to keep its ledger. What happens at your table (a hardship eased, a debt taken on, a secret laid bare) is recorded here. | 29 | changed (a); prints nowhere | the kicker as L1; the figure as L2. The three are real kinds of the Ledger (TL:56-67). CONFIRMED THAT IT PRINTS NOWHERE TODAY: the panel is mounted only while a settlement is open (`screen/DmScreen.jsx:96`, `:111`) and reads the same store field (TL:82, :146). Cutting the branch is a builder's act, named, not done |

## 5. The measure

The study holds no peer's campaign import, regional panel or session ledger: no comparison is made.

### 5.1 Rows by section and by mark

| Section | Rows | kept | changed | cut | NEW | by message | door | listed | Words today | Words after |
|---|---|---|---|---|---|---|---|---|---|---|
| Notes (CI) | 24 | 13 | 9 | 1 | 1 | 0 | 0 | 0 | 213 | 198 (the NEW line's 5 included) |
| Export (SR, SRP) | 31 | 12 | 18 | 0 | 0 | 1 (R2) | 0 | 0 | 352 in the rows not by message | 297 |
| Between your towns (RG, CC) | 15 | 6 (G13 also a defect) | 7 | 0 | 0 | 0 | 1 (G7) | 1 (G14) | 144 in the rows with words, G7 left out | 144 |
| Session Ledger | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 45 | 41 |
| TOTAL | 72 | 31 | 36 | 1 | 1 | 1 | 1 | 1 | 754 | 680 |

### 5.2 Signs before and after, by letter (the rows tabled, not by message, not door)

| Sign | Before | After | Where |
|---|---|---|---|
| A8 template chrome (the dot between items, an arrow) | 11 | 0 | I12, I19, R7, G3, G5 (2), G6 (2), G9, G11 (2) |
| W3 builder's or stock words | 13 | 0 | I9, I11, R9, R10, R11, R14 (2), R16, R18, R21, R22, R24, R29; R23, R28, R31 follow R22 and R10 |
| A figure of speech | 6 | 0 | I1, I3 (2), I22, S1, S2 |
| W1 the negative parallel | 1 | 0 | R14 |
| W6 the question form | 1 | 0 | I8 |
| W11 Title Case in chrome | 1 | 0 | G2 |
| Rule C, "never" | 2 | 0 | I16, R6 |
| A line the code does not keep | 2 | 0 | R6 (the size), G1 (the count) |
| One thing, two names | 3 | 0 | I14 (the bands), G1 (channels and trade routes; impacts and changes) |
| Rule B | 0 | 0 | none in these files: the notes are read by a keyword match, and the export by a schema |
| W10 long dash | 0 | 0 | |

### 5.3 The pins that hold a changed line (listed, never changed)

Searched `tests` on 582b51b569 for each changed line's distinctive words.

| Row | Test and line |
|---|---|
| I22 | `tests/components/campaignImportPanel.test.jsx:100` (`/joined your chronicle/i`) |
| R18 | `tests/components/campaignImportPanel.test.jsx:169` (`/command adapter is not installed/i`) |
| R24 | `tests/components/campaignImportPanel.test.jsx:272` (`/Check 1 durable outcome/i`) |
| G6 | `tests/ui/regionalGraphSummaryNoAdvance.test.jsx:55` (`/Beta · trade disruption/`) |
| G7 (door, not changed here) | `tests/ui/regionalGraphSummaryNoAdvance.test.jsx:56`, `:62` |
| every other changed row | no test names its words. Kept rows R12, R20 are held by `campaignImportPanel.test.jsx:156-275` |

## 6. For the builder, when the owner has passed the lines

The copy keys in `src/copy/en.js` (R25, R27, R28); the string literals in the components named by row; R11 in the
admission module's message; I21 on its condition; S2's branch is a builder's to cut or keep; the pins of 5.3 move in
the same commit as their line.
