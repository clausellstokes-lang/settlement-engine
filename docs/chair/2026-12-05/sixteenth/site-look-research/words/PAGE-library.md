# The Library and the DM Screen: old beside new

SITE-WORDS 7, 2026-12-06. Read on the release's join, 582b51b569, by `git show` and `git grep`. Nothing was
built or run. Every changed line is the owner's to veto: name its row. The table follows `PAGE-account-2.md`.
CONFIRMED means read in the code at the named file and line; the rest is PLAUSIBLE and says so. Files are
under `src/components/` unless named otherwise. SP is `SettlementsPanel.jsx`, LT `library/LibraryToolbar.jsx`,
QM `settlements/SaveQuotaMeter.jsx`, SC `settlements/SettlementCard.jsx`, CF `settlements/CampaignFolder.jsx`,
UL `settlements/UnassignedLedger.jsx`, BB `settlements/BulkActionBar.jsx`, LDH
`settlements/libraryDeleteHandlers.js`, DS `screen/DmScreen.jsx`, TL `tableLedger/TableLedgerPanel.jsx`.

## 0. Where this seat stopped

TABLED: part 1 (the Library signed in), part 2 (the DM Screen), part 3 (the Library signed out), part 5 (the
measure, for what is tabled). NOT TABLED: part 4, the campaign dialogs (`CampaignImportPanel.jsx`,
`StructuredCampaignReconciliation.jsx`, `StructuredCampaignReconciliationParts.jsx`): listed in section 4 by
file only, for the next seat. Also not tabled: `region/RegionalGraphSummary.jsx` (mounted in each open campaign
folder, CF:329), the shared `DeleteConfirmation.jsx` frame (tabled by `PAGE-account-2.md`, row D19), and the
shared `AvailableAtLaunchDialog.jsx`. I stopped at my context line.

`settlements/helpers.js` prints nothing: its strings are analytics bands (`:125-141`). CONFIRMED.

## 1. The Library, signed in, in page order

### 1.1 The page's name

The page goes by four names today. One name, "Library", proposed for every place it prints.

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| N1 | `src/lib/routes.js:66` (the tab's title) | Your Library | 2 | Library | 1 | changed (a) | one name; the nav label beside it is "Library" (`:66`) |
| N2 | `routes.js:66` (the nav) | Library | 1 | the same | 1 | kept | |
| N3 | `routes.js:66` (the address) | /settlements | | /library, with /settlements kept as a redirect | | changed | one name. A builder's work (the route, the redirect, the sitemap and prerender lists): named, not done. PLAUSIBLE that nothing else reads the path |
| N4 | SP:763 (eyebrow) | Your settlements | 2 | ~~Your settlements~~ | 0 | cut | A1, and it names the page a third way |
| N5 | SP:764 (heading) | Library | 1 | the same | 1 | kept | |
| N6 | UL:35 (the ledger's heading, no campaigns) | Settlements ({n}) | 1 | ~~Settlements ({n})~~ | 0 | cut | A10: the toolbar beside it prints "{n} settlements" (LT:384, :512). A builder's condition: the heading prints only when campaigns exist. The table keeps its caption "Saved settlements" (UL:49) for a screen reader |
| N7 | UL:35 (with campaigns) | Unassigned ({n}) | 1 | the same | 1 | kept | it names a real group |
| N8 | SP:753; `src/copy/en.js:1201`; DS:83; `settlements/DestroySettlementControl.jsx` (the confirm's body) | "Library:" (the alert's label); "The library was restored"; "from your library"; "stays in your library" | | the same, with "Library" capitalised wherever it names the page | | changed (a) | the page's name is a name (W11's own exception) |

### 1.2 The head and the quota

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| H1 | SP:765 (subtitle) | Your saved settlements and campaigns. Reopen a town or export a dossier for the table. | 14 | Your saved settlements and campaigns. | 5 | changed (a) | the second sentence is said by each row's "Open" button and by the dossier's own export |
| H2 | SP:766 | New settlement | 2 | the same | 2 | kept | |
| H3 | QM:79-82 (Wanderer) | {n} of {max} saves left on Wanderer · at cap | 9 | {n} of {max} saves left on Wanderer. | 7 | changed (a) | "0 of 3 saves left" already says it in words, so the state is not carried by colour alone; A8 (the mid-dot). The same cut in `aria-valuetext` (QM:96). {max} is 3: `src/config/pricing.js:248`, held by `src/store/authSlice.js:84` (`maxSaves: 3`) and read through `authSlice.js:901-905`. CONFIRMED |
| H4 | QM:76 (Cartographer) | Unlimited saves · the living world is unlocked. | 7 | Unlimited saves | 2 | the first two words kept; the rest is a door line | `pricing.js:271` (`saveLimit: Infinity`), CONFIRMED. "the living world is unlocked": DOOR, NOT IN THE CENSUS (QM:76). No wording |
| H5 | QM:37 (the pitch to a Wanderer) | Unlock the simulation: advance time, run campaigns, create your own gods. | 11 | | | door | DOORS CENSUS ROW 30, cure B ("Under development" beside it). No wording here |
| H6 | QM:136-139 | Upgrade; Available at launch (the pill) | 4 | the same | 4 | kept | the pill is the owner's launch ruling |
| H7 | QM:89 (aria-label) | Saves used | 2 | the same | 2 | kept | |
| H8 | SP:820-821 (Cartographer) | New campaign / Group towns into one world. | 7 | the same | 7 | kept | campaign folders are open |
| H9 | SP:809-815 | Campaign name... (placeholder); Create; Cancel | 4 | the same | 4 | kept | |

### 1.3 The toolbar (LT)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| T1 | LT:269, :311 (under 5 saves; phone) | Search {n} settlements… | 2 | the same | 2 | kept | |
| T2 | LT:418 (desktop, 5 or more) | Search {n} settlements + NPCs + powers… | 5 | Search {n} settlements, NPCs and powers… | 5 | changed (a) | the aria-label's own words (LT:417); the plus signs are chrome |
| T3 | LT:268, :310, :417 (aria-label) | Search settlements, NPCs, and powers | 5 | the same | 5 | kept | |
| T4 | LT:273, :315, :428 | Clear search | 2 | the same | 2 | kept | |
| T5 | LT:37-50, :331, :446 | Sort: Recent; Name; Tier; Needs attention | 6 | Sort: Recent; Name; Size; Needs attention | 6 | changed (b) | one thing, one name: the ledger's column over the same value is "Size" (UL:56). The sort reads `s.tier` (LT:42), the column prints `s.tier` (SC:318, :440). CONFIRMED |
| T6 | LT:212-217, :470-475 | All; Drafts; Canon (aria "Filter settlements by phase") | 7 | the same | 7 | kept | |
| T7 | LT:490 | Filters ({k}) ▾ | 1 | the same | 1 | kept | |
| T8 | LT:228-234 (chips and their titles) | Pending edits; Has neighbours; At war; Has deity; In crisis, each with "Show settlements …" | 45 | the same | 45 | kept | each title says what the chip selects |
| T9 | LT:241 | Clear filters | 2 | the same | 2 | kept | |
| T10 | LT:379, :501 | Select | 1 | the same | 1 | kept | |
| T11 | LT:383-386, :511-514 | {n} settlements · {k} filters | 3 | {n} settlements, {k} filters | 3 | changed (a) | A8 |
| T12 | LT:349-356 (phone) | Filter settlements; Filters; Phase | 4 | the same | 4 | kept | |

### 1.4 The shelf's states (SP)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| S1 | SP:830 | Loading saves (aria) | 2 | the same | 2 | kept | |
| S2 | SP:853-855 | No settlements match your search or filters / Try a broader term, or clear the active filters to see all {n} saved settlements. / Clear filters | 25 | the same | 25 | kept | says what happened and what to do |
| S3 | `en.js:1197` | Your library could not be loaded. Check your connection and reload. | 11 | the same (N8) | 11 | kept | |
| S4 | `en.js:1198` | Choose an inactive settlement after freeing one of your three free slots. | 12 | Free one of your 3 active slots, then reactivate this settlement. | 11 | changed (c) | the order of the acts, plainly. 3: `pricing.js:248`, CONFIRMED |
| S5 | `en.js:1199` | Your three free settlement slots are already active. | 8 | Your 3 free slots are in use. Free one, then try again. | 12 | changed (c) | an error says what to do next |
| S6 | `en.js:1200` | That settlement could not be reactivated. | 6 | That settlement could not be reactivated. Try again. | 8 | changed (c) | as S5 |
| S7 | `en.js:1201` | That change could not be saved. The library was restored to its previous state. | 14 | the same (N8) | 14 | kept | the rollback is CONFIRMED (LDH:104-109) |

### 1.5 A settlement's row (SC)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| C1 | SC:289 | Select {name} (aria) | 1 | the same | 1 | kept | |
| C2 | SC:321-326, :459-462 | Canon; Draft; Destroyed | 3 | the same | 3 | kept | |
| C3 | UL:53-58 | Settlement; Size; Status; Health | 4 | the same | 4 | kept | |
| C4 | SC:373; :400-412 | +{n} more; {n} changes queued; {n} applied; {n} resolved | 7 | the same | 7 | kept | |
| C5 | SC:343 | Frozen until {date}. Reactivate or export. | 6 | the same | 6 | kept | PR5 (RULED-4) holds the term; this line names the two acts |
| C6 | SC:355-358 | Active-save slots are full. / Free a slot or Upgrade | 9 | the same, with "upgrade" in lower case | 9 | changed (a) | W11 |
| C7 | SC:496-498 | Reactivate; Restoring... (busy); title "Reactivate this retained settlement" | 6 | Reactivate; Reactivating…; the same title | 6 | changed (c) | one act, one verb |
| C8 | SC:513-515 | Export PDF; Exporting…; title "Export this settlement as a PDF, yours to keep even while frozen." | 15 | Export PDF; Exporting…; title "Export this settlement as a PDF." | 9 | changed (a) | rule C: RULED-4 PR1 retired "It is yours to keep." The export of a frozen row needs no plan (SC:500-504, behind the launch gate), PLAUSIBLE |
| C9 | SC:170 | PDF export failed: {message} / PDF export failed. Please try again. | 6 | the same | 6 | kept | |
| C10 | SC:523, :531-532 | Open; Edit; Edit {name} | 3 | the same | 3 | kept | `en.js:1955-1956` |
| C11 | SC:541 | More actions (aria) | 2 | the same | 2 | kept | |
| C12 | SC:556-558, :567 | Canonize; title "Canonize: lock names and start the campaign timeline"; Canon. Names locked | 12 | the same | 12 | kept | PLAUSIBLE: the timeline was not traced |
| C13 | SC:600 | Run campaigns. Upgrade | 3 | | | door | DOORS CENSUS ROW 32, cure L (left: campaign folders work). No wording here |
| C14 | SC:589-616 | Add to {campaign}; Move to {campaign}; Create a campaign (title "Create a campaign to organize this settlement"); Remove from campaign | 15 | the same | 15 | kept | removal moves the town out and drops its queued campaign events (`src/store/campaignSlice.js:736-744`), CONFIRMED; no line needed |
| C15 | SC:636 | Record its destruction | 3 | the same | 3 | kept | |
| C16 | SC:649 | Delete {name} (aria) | 1 | the same | 1 | kept | |
| C17 | SC:671-672 (the delete confirm's body) | This settlement has {n} neighbour link(s). Deleting it will remove those relationships from linked settlements. This settlement will be gone for good. Export a copy first if you want to keep one. | 31 | ruled by message | | ruled by message | |
| C18 | SC:695-697 | Opening the destruction record… | 4 | the same | 4 | kept | |

### 1.6 The destruction confirm (`settlements/DestroySettlementControl.jsx`)

| Row | Line (of the rendered body) | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| X1 | title | Record the destruction of {name}? | 5 | the same | 5 | kept | |
| X2 | body | This writes the settlement's destruction into its canon and cannot be undone. The dossier stays in your library, marked destroyed, so the campaign can still read what was there. Type its exact name to confirm. | 36 | the same (N8) | 36 | kept | DELETION CHECK: "cannot be undone" is a present fact: the registry marks the act `undoState:'irreversible'` (`src/store/operationRegistry.js:104`). The save stays and is marked (the status flip, read through SC:326). CONFIRMED |
| X3 | inputs | Type {name} to confirm its destruction (aria); what destroyed it (placeholder and aria) | 9 | the same | 9 | kept | |
| X4 | refusal | The destruction was not recorded, so nothing about this settlement changed. | 11 | the same | 11 | kept | |
| X5 | buttons | Record the destruction; Cancel | 4 | the same | 4 | kept | |

### 1.7 Many rows at once (BB, LDH, the bulk hook)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| B1 | BB:89 | {n} selected | 1 | the same | 1 | kept | |
| B2 | BB:103 | Add to campaign | 3 | the same | 3 | kept | |
| B3 | BB:110 | No campaigns yet | 3 | No campaigns yet. Make one with New campaign. | 8 | changed (c) | an empty state names the next act; the "New campaign" button stands on the page for the same reader (SP:819). CONFIRMED |
| B4 | BB:146, :153, :171, :175 | Canonize; Export JSON; Delete; Done | 5 | the same | 5 | kept | |
| B5 | `src/hooks/useLibraryBulkSelect.js:125` | That export could not be created. Try again, or export settlements individually. | 12 | That export could not be created. Try again. | 7 | changed (a) | the Library's row offers no single JSON export (SC prints "Export PDF" only on a frozen row, SC:515). CONFIRMED. Whether the dossier offers one: PLAUSIBLE |
| B6 | BB:191 (the bulk delete confirm's body) | These settlements will be gone for good, along with any neighbour links to them. Export a copy first if you want to keep one. | 23 | ruled by message | | ruled by message | |
| B7 | LDH:126, :129 | Resume or undo the campaign's paused advance before deleting this settlement. / Wait for the campaign advance to finish before deleting this settlement. | 24 | | | door | DOOR, NOT IN THE CENSUS (LDH:126, :129): an advance runs in the Realm. PLAUSIBLE that neither prints while the Realm is closed |
| B8 | LDH:132 | Another settlement deletion is already updating this campaign. Give it a moment. | 12 | Another deletion is still updating this campaign. Try again in a moment. | 12 | changed (c) | an error says what to do next |

DELETION, ONE SETTLEMENT AND MANY (CONFIRMED). A delete removes the save row (`src/lib/saves.js:858-866`; the
batch RPC `mutate_settlement_batch`, `supabase/migrations/179_owner_confirmed_privacy_deletes.sql:294`). It
scrubs the deleted town from every other save's neighbour list (LDH:147-181), so "Deleting it will remove
those relationships from linked settlements" holds. It takes with it, by cascade, the town's gallery rows and
any export right bought for it (`supabase/migrations/108_dossier_entitlements.sql:74`), which RULED-4 PR1
already says ("for as long as the settlement stays in your Library"). No undo is offered: the confirm is the
last step (LDH:290-338). Both confirms are rows ruled by message.

### 1.8 A campaign folder (CF)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| F1 | CF:203-205 (a closed folder) | Frozen until {date} / Available again with Cartographer | 7 | the same | 7 | kept | |
| F2 | CF:222, :226-231 | Expand campaign; Collapse campaign; Campaign name; Save name; Cancel rename | 10 | the same | 10 | kept | |
| F3 | CF:236 | {n} settlements | 1 | the same | 1 | kept | |
| F4 | CF:237 | Map saved (title) | 2 | | | door | DOORS CENSUS ROW 54, cure L |
| F5 | CF:255 | Books and export ▾; Binding…; Exporting… | 5 | the same | 5 | kept | |
| F6 | CF:264-266 | World Book / the full record, for your eyes | 8 | World Book / the full record, for the DM | 8 | changed (c) | says who it is for, beside the Player Book's line |
| F7 | CF:272-273 | Player Book / safe to hand across the table | 8 | the same | 8 | kept | particular to the subject |
| F8 | CF:280-281, :287-288 | Campaign PDF / a printable dossier; Import / bring an existing chronicle in | 10 | the same | 10 | kept | |
| F9 | CF:294-295 | Rename campaign; Delete campaign | 4 | the same | 4 | kept | |
| F10 | CF:143, :162 | World Book failed: {message} / World Book export failed. Please try again. / PDF export failed … | 12 | the same | 12 | kept | |
| F11 | CF:321 (the campaign delete confirm's body) | This campaign contains {n} settlement(s). They will become unassigned, not deleted. [The saved map state will be lost.] | 13 (+6) | Its {n} settlements stay in your Library, unassigned. The rest of the campaign is deleted with it[, its saved map included]. This cannot be undone. | 22 (+4) | changed (c) | DELETION CHECK. The settlements stay: the act removes the campaign and nothing in `savedSettlements` (`src/store/campaignSlice.js:691-712`). What goes is more than the map: the campaign object leaves the store with its world state, and its undo stacks are cleared (`:704-709`); no undo is offered. CONFIRMED in the store; the server's row delete (`deletePersistedCampaign`, `src/store/campaignSliceShared.js:294-301`) is PLAUSIBLE, not read. W1 ("x, not y") goes with the rewrite |
| F12 | CF:357 | Settlements in {campaign} (caption) | 2 | the same | 2 | kept | |
| F13 | CF:322-338 | the regional summary (`region/RegionalGraphSummary.jsx`) | | | | not tabled | section 0 |
| F14 | CF:315 | the realm strip (`settlements/RealmStrip.jsx`) | | | | door | DOORS CENSUS ROW 54 ("…apply on the next Advance"), cure L. Section 4 |

The health pip (`settlements/HealthPip.jsx:42`) prints a band name from the stability glossary, with its
glossary term. Kept; the band names are the Compendium's.

## 2. The DM Screen (`screen/DmScreen.jsx`), in page order

The route is `/screen`, titled "The DM Screen" (`src/lib/routes.js:140`), with no nav entry.

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| D1 | DS:76 (eyebrow) | At the table | 3 | ~~At the table~~ | 0 | cut | A1 |
| D2 | DS:77 | The DM Screen | 3 | the same | 3 | kept | a name |
| D3 | DS:78 (subtitle) | Your letter, your dossier, and the two faces of the table. | 11 | ~~the subtitle~~ | 0 | cut | W2 (three by reflex), a figure of speech; the toggle beside it says "DM view" and "Player view" |
| D4 | DS:37-38, :79 | DM view; Player view; Screen audience (aria) | 6 | the same | 6 | kept | |
| D5 | DS:82 (empty) | Open a settlement (title) / Nothing on the table yet (kicker) | 7 | Open a settlement / ~~Nothing on the table yet~~ | 3 | changed (a) | A1 over the title, and a figure |
| D6 | DS:84-85 (empty) | Open a settlement from your library to set the table: its dossier, its ledger, and its auspices will gather here. | 20 | Open a settlement from the Library to show it here. | 10 | changed (a) | DEFECT P28: the empty screen offers no way to the Library. No control is proposed. The smallest words-only cure names the place by its nav label, "Library" (`routes.js:66`), so the reader can find it in the header. W2 and the figure go; "auspices" names a door feature (D10). Whether opening a town in the Library fills this screen: PLAUSIBLE (the screen reads `s.settlement`, DS:69) |
| D7 | DS:51-52 | Dossier (title); At a glance / What the table sees (kicker); Player-safe (badge) | 8 | Dossier; Player-safe | 2 | changed (a) | A1. "At a glance" says nothing; "What the table sees" is said by the badge beside it |
| D8 | DS:48, :55-57 | This settlement (fallback); {n} souls; {n} institutions; {n} named folk | 6 | the same | 6 | kept | particular to the subject |
| D9 | DS:60-61 (player face) | Secrets, DM notes, and covert marks are hidden on this face. Show it to your table. | 16 | the same | 16 | kept | a real list of three things (W2's honest use) |
| D10 | DS:92-95 | Session prep (kicker) over the Chronicler's Letter (`map/ChroniclersLetterPanel.jsx`) | 2 | | | door | DOOR, NOT IN THE CENSUS (DS:92; the letter reads the campaign's chronicle, which the Realm writes). DEFECT: with no active campaign the letter renders nothing (`ChroniclersLetterPanel.jsx:76`) and the card shows "Session prep" over an empty frame. CONFIRMED |
| D11 | `auspice/AuspicePanel.jsx:89-152` | The Auspice; Read the omens; "Open a canonized realm to read its auspices …"; "Cast a glimpse of the season to come …"; Read the auspices; Casting…; The auspices were unclear. Try again.; Great signs; Lesser signs; Where the world would await your word; "An omen, not a promise. …" | about 110 | | | door | DOOR, NOT IN THE CENSUS (AuspicePanel.jsx:91, :100, :151): it reads an advance of the realm (`:70-74`). For the chair: W1 and rule C's "promise" in ":151"; "the world advances only when you say so" (:101) |
| D12 | `temperament/TemperamentPicker.jsx:40-70` | The World's Temper; Set the age; "Choose the temper of the age: a curated bundle of the world's dials, not a wall of switches. Each is a choice, not a new rule."; Open a campaign to set its temper.; Choose; Setting…; Set; "The age is set. …"; "You can change the temper at any time; it shapes what comes, never what has already passed." | about 75 | | | door | DOOR, NOT IN THE CENSUS (TemperamentPicker.jsx:42, :47, :65): it sets the world pulse's dials. For the chair: W1 twice (:42-43), W3 "curated", rule C's "never" (:69) |

### 2.1 The Session Ledger (TL), mounted on the DM face

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| L1 | TL:178 | The Session Ledger / At the table (kicker) | 6 | The Session Ledger | 3 | changed (a) | A1; the screen's own eyebrow said the same (D1) |
| L2 | TL:180-181 | Record what happened at your table. Each entry becomes a typed, bounded line the world remembers, and your own words are kept, verbatim, on the receipt. | 27 | Record what happened at your table. Your own words are kept with each entry. | 14 | changed (a) | W3 ("typed, bounded"), a figure ("the world remembers"). The words kept with the entry: `record.flavor`, printed back in the list (TL:270), CONFIRMED; "on the receipt": PLAUSIBLE, cut |
| L3 | TL:185, :202, :212, :218 | What happened; Who or what; How much; In your own words | 10 | the same | 10 | kept | |
| L4 | TL:56-67 | the kinds (A debt, Famine, Scarcity, Unrest, A siege, Plague, …), their hints, and the bands Slight, Marked, Grave | about 40 | the same | about 40 | kept | the game's own vocabulary |
| L5 | TL:204, :221 | Choose… / Nothing here to name yet; The party bought the miller a season's grain… | 13 | the same | 13 | kept | particular to the subject |
| L6 | TL:231 | Canonize this settlement to write a chronicle line. | 8 | the same | 8 | kept | |
| L7 | TL:239 | Record it | 2 | the same | 2 | kept | |
| L8 | TL:135, :168, :173 | Those entries could not be applied. They remain here for review. / That entry could not be recorded. / That entry could not be queued. | 22 | the same | 22 | kept | |
| L9 | TL:266 | {n} recorded, awaiting the world | 4 | {n} to apply | 3 | changed (c) | a figure; says what the button under it does |
| L10 | TL:278-279 | Let the world feel it; Discard | 6 | Apply them; Discard | 3 | changed (c) | a figure; a button names its act. What the commit writes was not traced: PLAUSIBLE |
| L11 | TL:310-333; `src/lib/tableClerk.js:55-86` (the clerk) | Let the clerk sort your words; Tell the clerk, in a sentence, what happened…; Ask the clerk; Reading…; Keep; The clerk found nothing it could bucket. Record it by hand.; and the clerk's four refusals | about 55 | ruled by message | | ruled by message | |

## 3. The Library, signed out

A visitor sees the head (N5, H1, H2), the quota line, and the shelf of samples (`SP:836-846`). The study
counted 224 words here and marked 40.

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| V1 | SP:763-766 | the eyebrow, the heading, the subtitle, New settlement | 19 | N4, N5, H1, H2 | 8 | as those rows | "Your saved settlements" before a visitor can save is the page's description, kept |
| V2 | QM:71-73 | Sign in free to save up to 3 settlements and keep them across sessions. | 13 | Sign in free to save up to 3 settlements. | 8 | changed (a) | saving says the rest. 3: `src/config/tierFacts.js:218` from `pricing.js:248`. CONFIRMED |
| V3 | QM:121-123 | Sign in | 2 | the same | 2 | kept | |
| V4 | `settlements/SampleDashboard.jsx:40`; `src/copy/en.js:935-936`; `guidance/SurveyorNote.jsx:55-67` (the Surveyor's note) | ✦ / one of: (a) "Your shelves stand empty, and that is only the first morning of your survey. Every realm here began exactly where yours does now." (b) "You have an empty study and a whole country to chart; start with one settlement and let the rest of your library grow around it." / – S. | 25 or 28 | ✦ / You have an empty study and a whole country to chart. Start with one settlement. / – S. | 17 | changed (a), THE OWNER'S TO WEIGH | the empty shelf's one device, kept and shortened. (a) goes whole: "Every realm here began …" is a claim with no source (A13) and speaks of the Realm. (b) loses its last clause, a figure. Which line prints is chosen by the note's id: PLAUSIBLE. The cut of the note whole is the alternative: 0 words |
| V5 | SampleDashboard.jsx:44 | Dismiss the library note (aria) | 4 | Dismiss the note | 3 | changed (a) | N8 |
| V6 | SampleDashboard.jsx:55 (small capitals) | Start from a sample. Or roll your own | 8 | Start from a sample | 4 | changed (a) | the fragment offers an act with no control beside it; the head's "New settlement" does it (SP:766). W12 |
| V7 | SampleDashboard.jsx:62-63 | Three hand-picked seeds you can fork into {a draft / your own saves}. Each forks with a unique character. Same setting, different settlement. | 22 or 23 | Three samples you can fork into {a draft / your own saves}. | 9 or 10 | changed (a) | "hand-picked" is a claim about how a thing was made (rule B.4); "unique" is a stock word (W3); the last two sentences say the first again, and the last is a fragment (W12). Three: `src/data/sampleSettlements.js:65`, `:92`, `:120`. CONFIRMED. A fork takes a seed of its own (SP:137; `src/lib/anonForkSalt.js`), so nothing a reader needs is lost |
| V8 | `settlements/SampleCard.jsx:37`, `:56`, `:62`, `:69`, `:72`, `:91` | the picture's alt "A {size} of the kind {name} is"; Sample; {size} · {terrain}; the teaser; the tags; Visit {name} / Visiting… | about 40 | the same | about 40 | kept | the teasers are plain and carry no sign (`sampleSettlements.js:69`, `:102`, `:124`) |
| V9 | SP:844 | the refusal above the cards (`primitives/RefusalNotice.jsx`) | | | | not tabled | shared |

## 4. Not tabled: the campaign dialogs and the Realm's strips

For the next seat, by file. The word counts are not measured: PLAUSIBLE sizes by line count.

| File | Lines | Status |
|---|---|---|
| `settlements/CampaignImportPanel.jsx` | 312 | not tabled (opened by "Import", CF:287) |
| `settlements/StructuredCampaignReconciliation.jsx` | 625 | not tabled |
| `settlements/StructuredCampaignReconciliationParts.jsx` | 244 | not tabled |
| `settlements/RealmStrip.jsx` | 208 | door (census row 54); words not counted |
| `settlements/LivingWorldGates.jsx` | 381 | door; words not counted |
| `settlements/LivingWorldSignalRow.jsx` | 154 | door; words not counted. It is mounted on every Library row (SC:339) and "self-gating"; whether any of its lines print while the Realm is closed was not read |
| `settlements/livingWorldSignals.js` | 282 | door; words not counted |

## 5. The measure (the rows tabled)

### 5.1 Rows by page and by mark

| Page | Rows | Kept | Changed | Cut | Door | Ruled by message | Not tabled |
|---|---|---|---|---|---|---|---|
| The Library, signed in (1.1 to 1.8) | 74 | 47 | 18 | 2 | 6 | 2 | 1 |
| The DM Screen (2, 2.1) | 23 | 9 | 9 | 2 | 3 | 1 | 0 |
| The Library, signed out (3) | 9 | 2 | 5 | 0 | 0 | 0 | 1 |
| Total | 106 | 58 | 32 | 4 | 9 | 3 | 2 |

(V1 is counted once, under signed out, as the rows it names.)

### 5.2 Words, today and after (the rows tabled; doors and the rows ruled by message left out of both)

| Page | Today | After | Change |
|---|---|---|---|
| The Library signed in, a Wanderer with one town and no campaigns (header, quota, toolbar's small face, the row, the open menu) | about 78 printed at rest (the study's count) | about 62 | the eyebrow, the subtitle's second sentence, "· at cap" when it shows, the ledger's heading |
| The Library signed in, every row tabled | 586 | 545 | -41 |
| The DM Screen, empty | 47 (D1 to D6 at rest) | 19 | -28. Today's figure in the study is 70 with the nav |
| The DM Screen, a town open (D, L rows only) | 196 | 146 | -50 |
| The Library signed out (V1 to V8, one note line) | about 135 | about 89 | -46. The study's 224 counts the page's nav and footer |

### 5.3 Signs, before and after (the rows tabled)

| Sign | Before | After |
|---|---|---|
| A1 eyebrow | 6 (N4, D1, D5, D7 twice, L1) | 0 |
| A8 chrome (mid-dot meta, plus signs) | 3 (H3, T2, T11) | 0. SampleCard's "{size} · {terrain}" (two items) is kept |
| A10 a line that repeats its neighbour | 2 (N6, H1) | 0 |
| A13 a claim with no source | 1 (V4 a) | 0 |
| W1 x, not y | 1 (F11) | 0 |
| W2 three by reflex | 2 (D3, D6) | 0 |
| W3 stock words | 2 (V7 "unique", L2 "typed, bounded") | 0 |
| W11 Title Case in a sentence | 1 (C6) | 0 |
| W12 fragments | 2 (V6, V7) | 0 |
| Figures of speech with no work to do | 6 (D3, D5, D6, L2, L9, L10) | 0 |
| Rule B (how a thing was made) | 1 (V7 "hand-picked") | 0 |
| Rule C (pledge) | 1 (C8 "yours to keep") | 0 |
| Door lines carrying signs, for the chair | D11: W1, rule C "promise"; D12: W1 twice, W3, rule C "never" | not changed here |

### 5.4 Pins that hold a changed line (search of `tests` at 582b51b569)

| Row | Test and line |
|---|---|
| H1 | `tests/components/libraryNoAdvanceCopy.test.jsx:131` |
| H3 | `tests/ui/libraryLivingSurface.test.jsx:214-217` ("at cap") |
| T2 | `tests/components/libraryShelfFaces.test.jsx:308` |
| C6 | `tests/components/launchLock.libraryHeaderLanding.test.jsx:12`, `:210`, `:244`, `:301` |
| C8 | `tests/ui/frozenExportNoLiveRites.test.jsx:189` |
| L10 | `tests/components/tableLedgerPanel.test.jsx:187`, `:216` |
| V2 | `tests/components/saveQuotaMeter.test.jsx:55` |
| V4 | `tests/domain/guidanceNotes.test.js:258` (the note's keys) |
| V6 | `tests/components/libraryShelfFaces.test.jsx:241`; `tests/ui/settlementsPanel.smoke.test.jsx:132` |
| V7 | holds: `tests/ui/libraryLivingSurface.test.jsx:257`, `:263` match "fork into a draft" and "fork into your own saves", which the new line keeps. `tests/lib/anonForkSalt.test.js:11-12` quotes the old line in a comment |
| N1, N3, N4, N6, S4 to S6, B3, B5, B8, F6, F11, D1 to D7, L1, L2, L9, V5 | none found by a search of the line's distinctive words. N3 moves the route table's tests: PLAUSIBLE, not searched |

### 5.5 The peers

The study saw no peer's library or DM screen whole (4.C1: "No class 1 library was seen"; 4.C2: "Not seen").
No comparison is made here.
