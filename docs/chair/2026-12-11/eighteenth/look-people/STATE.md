# THE PEOPLE'S MEASURE (LOOK LEDGER 4, unit M; the eighteenth chair; measured at 9b34c8543 on lane/dossier-look-f2-2026-12-05, 23:05 to 23:25 UTC; NOTHING BUILT)

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

Start file `docs/chair/2026-12-11/eighteenth/prompts/START-LOOK-LEDGER-4.txt`, unit M. Two tabs: People
(`src/components/new/tabs/NPCsTab.jsx`) and Relationships (`src/components/new/tabs/RelationshipsTab.jsx`). Read in the
code, the parts each tab imports to print a line read whole, and both live tabs rendered in a scratch worktree on both
fixture towns in every state of the pattern guard's table (`tests/ui/lookPatternGuard.js :: FACE_STATES`), every fold
open, the search typed. Two readers of this seat's own session read the files and rendered the tabs; this seat checked
the key pointers by hand (the tab's own grouping and audience lines, the shown pages' source, the desk read, the filter
words, the plot hook's mark). THE CHAIR RULES THE FORM OF EACH TAB; nothing here proposes a form, a mark or a glyph.

THE VEIL (row 6 of each table) IS GIVEN BY POINTER ONLY: the file and line of each expression by which the live tab
decides what a players' page draws, and nothing more (COMMON point 7). A FINDING WAS SENT TO THE CHAIR BY MESSAGE at
about 23:23 UTC; no pushed file says more than that.

## PEOPLE
Parts read: `tabs/NPCsTab.jsx` 134; `npcComponents.jsx` 630 (the tab uses 1-129 and 205-630; 132-202, NPCRelCard2 and ConflictCard, are the neighbours' parts, mounted by RelationshipsTab.jsx:244,252 and DossierSearchResults.jsx:76,119,122, which also mounts NPCInlineCard); `tabs/UnaffiliatesSection.jsx` 149; `map/WandererVerbControls.jsx` 267; `primitives/CardVoice.jsx` 91; `NpcLifecycleControls.jsx` 294; `primitives/EditableText.jsx` 275; `primitives/InfoPill.jsx` 93; `NarrativeNote.jsx` 60; `Primitives.jsx :: Empty` 216-221. Measured in a scratch worktree: both fixture towns, every FACE_STATES state, every fold open, search typed.

### P(1) WHAT IT PRINTS AND CARRIES, part by part, and the kit's device

| # | Part (pointer) | Prints / carries | Owner | Players | Device |
|---|---|---|---|---|---|
| 1 | Narrative note (NPCsTab.jsx:73) | "Narrative Layer" fold, ▲/▼ | host hands `null` (OutputContainer.jsx:745) | same | NONE (kept live, as ServicesBill) |
| 2 | Empty state (NPCsTab.jsx:53-59) | "No key figures are recorded for this settlement." then part 22 | yes | yes | NONE (a plain line) |
| 3 | Head (NPCsTab.jsx:77) | "{n} Key Figures" + "?" pill | yes | yes | SectionHead with "?" pill (LookPeople.jsx:147) |
| 4 | Pinned tally (NPCsTab.jsx:81-87) | "{n} pinned", tinted box, title | when a pin is held | never | NONE |
| 5 | Reroll (NPCsTab.jsx:93-97) | "↺ Reroll" | when handed | never | Verb (onAction); no twin uses it yet |
| 6 | Search (NPCsTab.jsx:101-109) | field, its mark, clear control when typed | yes | yes | NONE: the slip class `lk-search` (LookPeople.jsx:148) |
| 7 | Group (npcComponents.jsx:111-116) | fold button: coloured hairlines, "LABEL (n)", ▲/▼; open at first paint | yes | yes | GroupLabel with count (LookPeople.jsx:151); ServicesBill folds with SectionFold |
| 8 | Card head (npcComponents.jsx:416-446) | name; `title` beside it where no door; pin; ▲/▼; shut at first paint | yes | yes (no pin) | Fold whose summary is the Entry lead (LookPeople.jsx:115-126) |
| 9 | Card line (npcComponents.jsx:449-467) | role facet "· X archetype"; house door link; " · "; power tail; house mark (italic); honorific | yes | where the record keeps it | Entry lead particulars (LookPeople.jsx:104-113); the house mark NONE (no fixture) |
| 10 | Quote (npcComponents.jsx:469,472; CardVoice.jsx:78-88) | italic quote, byline "Name, role", DM mark on a liar | yes | never | Voice (LookPrimitives.jsx:38), `dm` for the mark |
| 11 | Inspect (npcComponents.jsx:475-481) | "Inspect person" | flag + author | never | Verb |
| 12 | Trait chips (npcComponents.jsx:482-488) | "Flaw: vain" etc., tinted | yes | yes | Entry run-in lines (LookPeople.jsx:131-134) |
| 13 | Allegiance (npcComponents.jsx:489-517) | boxed badge (Hidden allegiance / Longstanding / Exposed) + "answers to X, through Y" | where held | per record | Entry line, label = badge words (sample) |
| 14 | Compromise phrase (518), replaced (521), structural position (556) | italic sentences | per record | per record | Entry line, sentence form |
| 15 | Whereabouts (528-537) | badge Held/Away + italic line | per record | per record | Entry line (no fixture) |
| 16 | Ties (538-555) | own: KIND + name link; called-by: "Name holds a tie to them: kind" | per (6) | per (6) | NONE in the shown form (no fixture printed one) |
| 17 | Constraint (559-563) | "Constraint: " in red + text | per record | per record | Entry line |
| 18 | Wants, Standing, Disposition, How they deal (564-595) | four labelled lines | per record | per record | Entry lines |
| 19 | Secret (596-615) | "Secret: " + text, or the editor | per record; editor in edit mode | per record | Entry line; the editor NONE (FeintField is the kit's writing field, used by LookNotes only) |
| 20 | Lifecycle (619; NpcLifecycleControls.jsx:143) | "NPC details · changes wait for review", 5 selects, three buttons, two notes | author | never | Verb; selects NONE |
| 21 | Ties' names, door, mentions (EntityLink, MentionText, ProseParagraph) | links | yes | yes | the kit's link + LOOK_LINK_STYLE (not on HEAD) |
| 22 | Unaffiliates (UnaffiliatesSection.jsx:124-147) | "Without a place here"; rows: name "(former title)", why+notoriety, when, whereabouts, DM line; empty sentence "Everyone here belongs to one house or another."; verbs | when the realm runs it | rows less the covert line, no verbs | SectionHead; Entry per row; Verb for the verbs; select and checkbox NONE |

### P(2) WHAT EACH PART IS HANDED (the twin's specification)
- Host to tab (OutputContainer.jsx:745-748): `npcs` s.npcs, `settlement` s, `narrativeNote` null, `onRerollNPCs` (npcAuthoringAllowed, :489), `pinnedIds` Set of aiData.pinnedNpcs (:419), `onTogglePin` (:423), `canAuthorNpc` npcAuthoringAllowed, `saveId`, `playerView`, `publicDossier`.
- InfoPill {text: SECTION_HELP.npcs}. Reroll Button {variant gold, size sm, onClick}. Clear IconButton {Icon X, label "Clear filter", tone ghost, size sm}.
- NPCCategoryGroup {category: factionCategory[key] or 'other', label: key, group: cards, search: q, pinnedIds, onTogglePin, canAuthorNpc, settlement, reader: publicDossier || playerView} (NPCsTab.jsx:116-126).
- NPCInlineCard {npc, pinnedIds, onTogglePin, canAuthorNpc, settlement (the page's), reader}; reads of the app's store (npcComponents.jsx:249-254): editMode, applyUserEditAction, revertUserEditAction, settlement (the store's: :264, :269), savedSettlements (whereabouts names), focusEntity.
- Card fields read: id, name, title, role, category, institution, memberships, influence, power, whereabouts, secret, user-edit marks, goal and traits (via npcGoalShownOf), presentation.behaviour, compromiseLifecycle, allegiance, ousted, replacedNpc, structuralPosition, activeConstraint; town: powerStructure.factions, institutions, npcs, governing power, seat keeper.
- CardVoice {kind 'person', id personCardId(npc), inset 12 where no card line}, context {audience, settlement, customTraditions}.
- Door EntityLink {id, type, fallback institutionHouseLabel(name), verbatim, style}; tie EntityLink {withId, npc, withName}; ProseParagraph / MentionText {text, selfId or structural}.
- EditableText {value, originalValue, isEdited, editMode canEditSecret, onSave, onRevert, placeholder "Add a secret…", ariaLabel "Secret for {name}", textStyle}.
- NpcLifecycleControls {npc, canAuthorNpc, showEditor: authorEditMode}.
- UnaffiliatesSection {saveId, settlement, playerView, publicDossier}; store: campaigns, savedSettlements, viewerCanAuthor. UnaffiliateCard {row, campaignId, seesSecrets, people}. WandererVerbControls {campaignId, wnpcId, name, doorsShut, places [], defaultPlaceId}. WandererUndoControl {campaignId}.

### P(3) THE TAB'S DERIVATIONS
- Grouping (cardPowers.js:235-255): first-rank power; only unranked memberships: "Unranked members"; none: "In no power". Read from memberships and powers, never the shim fields.
- Group order: the powers' roster order (powerStructure.factions), a name off the roster after them, then "Unranked members", then "In no power"; equal places by codepoint.
- Card order in a group (npcComponents.jsx:102-108): `influence` high, moderate, low (absent = low), then `power` descending, then name by localeCompare.
- Pinned person: stands where it stands (no reorder); its edge and border turn purple (413), its pin filled; key = id, else name (44-48).
- Search (NPCsTab.jsx:69; npcComponents.jsx:90-99): trimmed, lowercased; a card matches if its name, any role search word (roleSearchWordsOf: office as held and stored role), any power it holds, or its house CONTAINS the text. A group with no match prints nothing. Unaffiliates are not filtered.
- Counts printed: "{npcs.length} Key Figures" (unfiltered, NPCsTab.jsx:77); "{n} pinned" (:85); each group "(filtered.length)" (npcComponents.jsx:113, after the search); the undo's "{n} rulings of yours…" (WandererVerbControls.jsx, undo control).

### P(4) WHAT ACTS
| Control (glyph) | A press | Handed | Who | A visitor's page |
|---|---|---|---|---|
| Reroll, "↺" (NPCsTab.jsx:95) | onRegenerate('npcs') | onRerollNPCs | owner who may author | nothing |
| Search field, mark lucide `Search` (NPCsTab.jsx:103) | filters as (3) | local state | both | same |
| Clear, lucide `X` via IconButton (NPCsTab.jsx:108) | empties the search | setSearch | both, when typed | same |
| "?" pill, text "?" (InfoPill.jsx:71) | shows the help | text | both | same |
| Group fold, "▲"/"▼" (npcComponents.jsx:114) | folds the group | local | both | same |
| Card fold, "▲"/"▼" (:445) | opens the card; a link to the person opens it too (:287) | local | both | same |
| Pin, lucide `Pin`, filled when pinned (:442) | onTogglePin(pinKey): pin/unpin on the save | onTogglePin | owner, saved, not readOnly | nothing |
| Inspect person (:477) | focusEntity(id) (the workbench) | store | flag settlementWorkbench + author | nothing |
| Secret editor (:600); revert "↺" chip (EditableText.jsx:259), "↺ Revert" (:206) | applyUserEditAction / revertUserEditAction('npc', idx, 'secret.what') | value, edit state | author in edit mode | plain text |
| Facet and Availability selects (NpcLifecycleControls.jsx:170,194) | queueEdit edit-npc / stasis-npc / return-npc | npc id | author in edit mode, desktop | nothing |
| Pay ransom, Rescue, Recall home (:237,246,272) | queueEdit ransom-npc / rescue-npc / recall-npc | npc id | author, hostage or traveller | nothing |
| Links (door, ties, mentions) | go to the card | id | both | same |
| Unaffiliates: "Settle them at" select, "Settle them", the set-aside checkbox, "Pardon them", "Record their death" (then "Yes, they are dead" / "Not yet"), "Undo the last ruling" | assign / pardon / kill / undo | campaignId, wnpcId | author, owner's page | nothing |
No edit pop-up on this tab (the editor ruling binds any a twin adds); edits are inline.

### P(5) THE KINDS, AND WHAT CARRIES EACH
| Kind | Carried by |
|---|---|
| a person whose maker hid something | look-city, the players' states |
| in no power | look-city (3) |
| unranked members | look-city (45) |
| a criminal power's group | look-city (owner's page) |
| hidden allegiance, handler named | look-city (4; owner, Reveal DM unmarked) |
| constraint; structural position | look-city 4; look-thorp 1 |
| quote (owner only) | look-city 3; liar's DM mark: none |
| Temperament = Disposition; standing row | look-thorp; look-city 5, look-thorp 1 |
| ties | look-city (63 ties); the frozen towns the shown pages were minted from carry none |
| a pinned person | hand-built (the frozen tree was taken with pinnedIds an array) |
| an edited person | hand-built (user edit on secret.what) |
| a person the maker wrote (no house: title beside name, role line, archetype) | hand-built (63/63 and 1/1 carry a door) |
| criminal ruler card | NONE: no expression of this tab draws one (ruling: build status not checked) |
| the unaffiliated (rows; the empty sentence) | hand-built (a campaign in the store with the door open) |
| no key figures | hand-built (npcs empty) |
| compromise stage, ousted, replaced, whereabouts, hostage/traveller | hand-built |
| a house's mark (stopped/short) | the houses' siege-laid thorp (STATE, unit A2) |
| edit mode; mobile notes; legacy card without id | hand-built / mount props |
| search hit, miss | every page, typed |

### P(6) THE VEIL, BY POINTER
NPCsTab.jsx:67, :125; npcComponents.jsx:262, :264, :295, :301, :307, :315, :330, :343, :348, :375-377, :385, :397, :404, :420, :475, :489, :528, :596, :599, :619; CardVoice.jsx:70, :75; UnaffiliatesSection.jsx:108, :110, :116; NpcLifecycleControls.jsx:101; OutputContainer.jsx:423, :489.

### P(7) THE PENDING LIST (shown form against the live tab)
| Live today | Shown | Rests on |
|---|---|---|
| "Secret:", "Constraint:", chips "Flaw: x", "Temperament: x" | "Secret", "Constraint", "Flaw x", "Temperament x" | labels with no colon |
| "Standing first of X, the strongest power here" | "Standing the strongest power here"; no row if nothing is left | a card says a thing once (kind 2) |
| Temperament and Disposition both print when equal | Disposition dropped | kind 3 |
| own byline "Name, role" under the quote | no byline | the byline rule |
| no list | "Jump to" over the group labels (city 7; thorp none) | the list rule |
| head: name; line house · standing; role beneath | "Name, role · house · standing" | the sample's own (LookPeople.jsx:169); no ruling found |
| tinted chips | run-in labelled lines | the sample's own |
| group is a fold control | GroupLabel, no fold | the sample's own (LookPeople.jsx:151) |
| ▲/▼ on group, card, note | dropped; the fold's own mark | the sample's own; Services' PENDING keeps one line for the folds' glyphs (START-LOOK-HOUSES-4 STEP 3) |
| coloured hairlines, 3px edges, purple pin edge | none | the sample's own (:170); X-44's "the coloured left accents stay" is a BUILD sentence |
| every card shut at first paint | the first card of each group open | the sample's own (:152) |
| allegiance in a red box + italic line | label "Hidden allegiance" + italic run | the sample's own |
| constraint in red | plain line | the sample's own |
| door link in gold, bold | plain anchor (the houses' twins take LOOK_LINK_STYLE, E-28 point 6) | E-28 point 6 |
| ties block (owner's page in the app) | absent | never shown: the frozen towns carry no ties |
| reroll, pin, pinned tally, clear, inspect, editor, lifecycle, unaffiliates | absent | never shown (not in the fixture) |
Dates: pages 99cf50e61 (2026-12-11), words from the frozen towns (fd7d67a3); LookPeople.jsx 70fa49e45 (2026-12-06); live npcComponents.jsx a87d69e4c (2026-12-08, a merge; history grafted here), the rest c7382471a (2026-12-06). Measured: today's live owner's page equals the frozen thorp's words; on the city only the birth's words differ (about 15 Wants lines, two persons' ranks). No change of form since shown.

### P(8) WHAT NO DEVICE CARRIES AS IT STANDS
- Pin mark: lucide `Pin`, purple, filled when pinned, with its two titles. Players: none.
- Pinned tally: "{n} pinned", purple tint, a title. Players: none.
- Category colour: group hairlines and label, the card's 3px edge (catColor). Players: per npcComponents.jsx:295.
- Allegiance badge, bordered box: "Hidden allegiance" / stage badge / "Exposed". Players at rest: none.
- Whereabouts badge: "Held" (red), "Away". Players: per record.
- Constraint in red. Trait chips as tinted boxes.
- Ties as a list of lines; no web (cut, N8).
- Selects and the checkbox. Players: none.
- The inline editor: textarea, its key hint line, dashed edge when edited, the edited title. Players: none.
- Search mark (lucide `Search`) and clear (lucide `X`): both faces.
No portrait, no meter (influence dots removed).

### P(9) THE CENSUS
By name: tests/components/ bar7CardsMarkOnce, cardVoiceSites, compromisedTag, dossierPhoneProse, frozenTenseDefenseCopy, goalNotCrossed, handlerNotCrossed, houseLabelMachinery, npcAuthoringScope, npcCardAllegianceHandler, npcCardGoalOnce, npcCardStanding, npcCardStandingServed, npcLifecycleControls, npcRowLockToggle, officeOneWord127, people6InstitutionFaceLinks, peopleRowsApart, phoneChromeFloor.census, playersCardCategoryWithheld, seatHolderOnThePage, silentFamilyRenders, tableCompanion375, tierViewerRender, voicesOnlyInTheSlot; tests/design/ dossierDeviceCeilings, organicSampleTowns; tests/domain/ bar6PeopleLaw10, titleKeyDoor127; tests/lib/entityRefProducerConsumer.contract; tests/lint/ goalPrintSites.walker, houseDescReader.walker, lucideTotality, nameListColumns.walker, proseNumerics, rawColorLiteral; tests/pdf/leftPdfReadsTheTabs; tests/security/houseChosenClausesOnPlayersPage; tests/ui/ dossierEntityLink, dossierHouseTwins, dossierWordsHold, tabs.smoke; scripts/ audit/soak-review/renderHarness.mjs, lib/style-law-scan.mjs, census/sameness-census.register.json, .observed-shape-readers-baseline.json, .raw-button-baseline.json, .writer-reach-baseline.json; tests/lint/.prose-numerics-baseline.json, .tuning-inventory.json.
Pinned totals a twin can move: goalPrintSites.walker (`.goal` readers pinned at 15 exact, HELPER_CALLERS exact, scope src/components: a twin reading a goal or calling normalizeNpcTraits / npcInteriority / npcFacetOf(…,'goal') reds it); rawColorLiteral (BUDGET 1193, exact, all of src); lucideTotality (exact roster; npcComponents.jsx and NPCsTab.jsx import lucide; a twin may not); rawButtonBaseline (.raw-button-baseline.json, a list); dossierDeviceCeilings (ceilings that only fall; npcs rows in its base.json); phoneChromeFloor.census (exact per view, reached from the app's roots: an unmounted twin is not counted). Inventories without a total: houseDescReader.walker (npcComponents.jsx c: 2), nameListColumns.walker ("NPCsTab.jsx :: groups"). houseDescReadCensus (19 pinned, 20 found) names neither file.

### P(10) WHAT THE LOOK'S LANE DOES NOT HOLD
lookLink.js is not on HEAD. From the houses' branch: `src/design/organic/lookLink.js` (39115aa69c, every link: door, ties, mentions); `RollMentions` in `proving/InstitutionsRoll.jsx` and `BillMentions` in `proving/ServicesBill.jsx` (the mention mirror with the constant; ee5e103f67 / 39115aa69c, 3988ec833d); `proving/institutionsView.js` (ee5e103f67), `servicesView.js` (3988ec833d) as view patterns; `tests/ui/institutionsRollProves.test.jsx` (3b98935c1a) and `tests/ui/servicesBillProves.test.jsx` (aa087ca67e): the guard on the module, the sixty births, the hand-built towns, `AsTheApp`, the run-of-names arm (unit A, 31ba4c6a52); `tests/design/organicHousesTowns.test.jsx` with `towns/*.houses.json` (a7b314d00f) for the minting; `src/styles/organicServicesBill.css` (3988ec833d), the band's four values, only if a criminal ruler card is ever drawn. From the frame's branch: `src/components/organic/SectionList.jsx` and `sectionList.css` (5c73fc23ea; R9: four group labels or more), its guard `tests/ui/sectionListLive.test.jsx` (83388e3990). LookRail.jsx (a9b3a709df) and ribbonMarkup.js (2910049a2c) are samples, not imports.

### P(11) THE SIZE
Live lines read: about 1,990. A twin's parts: the twin, its view module, its sheet, its guard, the walker rows (goalPrintSites at least), and the minting. Commits: guard red, twin green, pages: three (more if a census row needs signing). One seat for measure, guard and twin if the lifecycle panel, the editor, the unaffiliates and the narrative note are mounted live as they are (as ServicesBill keeps its live notes); two if any of those takes a form. Guard time by the houses' figures: Institutions' whole table 4 min 48 s (sixty births 271.8 s, fixture towns with the hand-built case 16 s), file 341 to 432 s, whole table every run; Services' sixty births 1,634 s, fixture towns with the hand-built cases 60 s, file 910 s, so narrowed by E-40 point 4 (ii) with a long run in no gate. Here the live tab alone, 40 pages of both fixture towns, every fold open: 13 s; with 131 words typed a page, 29 s. Expect Services' side of the line; the measure is owed.

### P(12) STOP: SENT TO THE CHAIR AT ONCE, BY MESSAGE (about 23:23 UTC)
A STOP stands on People's form: it concerns what a twin built as shown would print on a players' page. Its particulars
are in the message alone. The chair's ruling is owed before a line of People's twin is written.

## RELATIONSHIPS
No look page exists: `src/components/organic/samples/look/` holds Economics, History, Institutions, Notes, Overview, People only; `docs/samples/organic-craft/` holds no `look-*relationships*` page. Fixture towns measured by birth in a scratch worktree (seeds look-city, look-thorp) plus 30 births (5 a size, six sizes). The frozen `samples/towns/*.town.json` records hold no relationship key at all (name, tier, population, config, stress, economicState, history only).

### R(1) What it prints and carries, part by part (first paint, every fold open)
Parts (file, lines): RelationshipsTab.jsx 275; NeighbourLinkCard, neighbourComponents.jsx 110; NPCRelCard2 and ConflictCard, npcComponents.jsx:132-213 (file 630); Section, Tag, PlotHook, Primitives.jsx 223; relationshipsDeskRead.js 187 (lists only); neighbourMirror.js 224; relationshipColors.js 112; copiedRoleAsHeld.js 24; contactDescriptionAsHeld, neighbourBackLink.js:226-233; plainConflictNature, crossSettlementConflicts.js:150; EntityLink.jsx 114; ProseParagraph.jsx (MentionText) 70.
| # | Part (where) | Prints | Device as the twins use it |
|---|---|---|---|
| a | Neighbour Network section, RelationshipsTab:148 | head "Neighbour Network (n)", fold, "?" pill | SectionFold with pill |
| b | NeighbourLinkCard header, neighbourComponents:41-50 | name, kind chip (relationshipType, "_" as space), tier, sharedHistory, "▲/▼" | Entry (kind via accent, margin) + Fold |
| c | its body :52-105 | "Cause", "Diplomatic status" each over a paragraph; "Tensions", "Opportunities" lists with "▸"; "NPC connections": two boxes (local name, role · town) "↔" (name or "Contact in X", role · town), sentence; "Trade goods" chips; plot hooks | FieldList or Entry lines; GroupLabel; Roll/CommaLine for goods; hooks NONE |
| d | Cross-Settlement Contacts, :155-177 | head with count; per row name, "(role)", "↔", partner, "(role)", partner town (italic, right), description (italic), kind chip | SectionFold; Entry |
| e | Cross-Settlement Engagements, :180-208 | head with count; "A vs B (town)" (power) or "A (role) vs B (role, town)" (person); chip "power" / plain nature / "conflict"; description | SectionFold; Entry with ClerksWord |
| f | Emergent count, :211-213 | "◆ N emergent tie(s)", uppercase | MarkKey |
| g | NPC Relationships, :216-245 | head "NPC Relationships (n)", fold | SectionFold |
| h | Type filter, :218-230 | "All (n)", "Allies (n)", "Rivals (n)", "Enemies (n)", "Leverage (n)", "Patronage (n)" (zero ones not offered) | filter words as Economics' flows (Button, AS_WORDS) |
| i | From filter, :232-241 (neighbours only) | "From:" then "All settlements", own town, each neighbour | as (h) |
| j | NPCRelCard2, npcComponents:161-173 | name, kind chip (typeName), name, "◆ Emergent"; role line "role · strength · role"; "▲/▼"; open: description, tension in a tinted box | Entry (names as links, kind via accent) + Fold |
| k | Active Conflicts, RelationshipsTab:251-253 (not foldable) | head with count | SectionHead |
| l | ConflictCard, npcComponents:179-201 | intensity pill ("High/Moderate/Low tension"), "A vs B · issue", description only without issue, "At stake: ..." | Entry, ClerksWord, line |
| m | Mirror, RelationshipsTab:257-259 | head "What the neighbours have been shown"; a line per counterpart; owner: "DM truth" details, "Built from ...; ...." | SectionFold; paragraph; Fold |
| n | Empty line, :264-268 | one of two sentences | plain line (as Economics' empty lines) |
| o | Desk read | NONE on screen: `relationships.network` is a glance (dossierMounts.js:534-540; RelationshipsTab:96-98); the PDF prints it | none |
Players' faces: the same parts by the same code; (m) never on a public face, and its fold only on the owner's. look-city players' faces at rest (link, campaign, gallery): 59 tie cards (owner 63), 6 without a fold control, 1 conflict.

### R(2) Props, field by field
- Section: title, collapsible, defaultOpen, help (only (a): SECTION_HELP.relationships), children.
- NeighbourLinkCard: link, settlement (r), styleFor. Reads link.relationshipType|relationshipLabel, neighbourName|name, neighbourTier, sharedHistory, cause, diplomaticStatus, tensions[], opportunities[], npcConnections[].{primaryNPCName, primaryNPCRole, neighbourNPCName, neighbourNPCRole, description}, tradeGoods[], plotHooks[], id (neighbourIdFor); settlement.npcs, settlement.name; the entity index.
- Contacts row: isr.{npcName, npcId, npcRole, partnerName, partnerRole, partnerSettlement, relType, description}; r.npcs; store savedSettlements (partnerPeople, :47).
- Engagement row: c.{type, factionName, partnerFactionName, npcName, npcId, npcRole, partnerName, partnerRole, partnerSettlement, relType, conflictNature, description}; r.npcs; savedSettlements.
- Filter Button: key, onClick, variant primary|secondary, size "sm", aria-pressed, style {flexShrink:0}.
- NPCRelCard2: rel, style = relationshipTypeStyle(rel.type), settlement = r. Reads rel.{from, to, npc1Name, npc2Name, typeName, type, flagDriven, npc1Role, npc2Role, strength, description, tension}; store settlement (seat keeper, :136-139).
- ConflictCard: conflict. Reads intensity, parties[0..1], issue, desc|description, stakes.
- Mirror row: {counterpartId, line, basis}.
- Empty line: conflictsElsewhere.

### R(3) Derivations a view module would mirror
- relationshipsDeskLists(r) (call it, do not re-read keys: relationshipsDeskRead.js:103-107, the observed-shape bank): neighbours = neighbourNetwork + a live entry from neighborRelationship when its name is absent (:124-142); crossEngagements = persisted typed rows then live typed rows, deduped on description[0..40] or conflictNature (:112-122).
- rels, interSettlementRels, conflicts (:102-104); flagDriven = rels.filter(flagDriven) (:105).
- npcContacts = interSettlementRels.filter(no type) (:155).
- allSettlements = [r.name, ...neighbour names] (:108-110).
- relTypes, six keys, fixed order (:112-119); count n per key (:220); zero counts not offered (:223).
- npcSettlement map (:124-129); filteredRels by typeFilter and fromFilter (:131-135).
- hasAny = neighbours or rels or conflicts (:137; contacts and engagements not counted); conflictsElsewhere (:142).
- mirrorLines (:56-60): the campaign holding sid with spatialLedgers; rows sorted by counterpartId (neighbourMirror.js:222).
- Counts printed: neighbours.length, npcContacts.length, crossConflicts.length, flagDriven.length with plural, rels.length (head, unfiltered), n per filter, conflicts.length.
- Card-level: neighbour kind key = relType lowercased, spaces to "_" (neighbourComponents:24-26); contact chip (relType or "linked"); engagement chip (:201); role line join " · " of non-empty (npcComponents:167); hasBody (:140); intensity table with moderate default (:187-188); description only without issue (:198).
- Order: every list as stored; mirror sorted.

### R(4) What acts
- Section fold "▲/▼" on (a)(d)(e)(g)(m): toggles local open; anyone; every face.
- "?" pill on (a): shows SECTION_HELP.relationships; every face.
- NeighbourLinkCard header button "▲/▼": toggles body; force-opened by entity focus (:37); every face.
- Local NPC name in NPC connections: EntityLink to the person (:81-84); plain text where it does not resolve.
- NPCRelCard2: each name an EntityLink (rel.from/to) else MentionText; the role line a toggle with "▲/▼" only when hasBody (aria-label "Toggle relationship between A and B").
- MentionText links inside cause, status, tensions, opportunities, connection sentence, tie description and tension, conflict parties, description, stakes.
- Type filter (six words) and From filter (towns): set local filter; anyone; every face where drawn.
- "DM truth" details on (m): owner's page only; nothing in its place elsewhere.
- No edit, no house link, no generate control.

### R(5) Kinds and states, with carriers
| Kind / state | Carrier |
|---|---|
| tie kinds ally, rival, enemy, patron_client, political, respect, debtor_creditor, mentor_student, family (style table RelationshipsTab:20-30; default for any other) | look-city (63 ties: all nine; all six filters live) |
| emergent tie (◆ tag, count line) | NONE in fixtures or 30 births: hand-built |
| tie with no body (no toggle) | look-city players' faces |
| tie without from/to (MentionText names) | hand-built |
| conflict high / moderate / low | high: look-city; moderate: corpus; low: hand-built |
| conflict with no issue (description shown) | hand-built |
| neighbour standing: trade_partner, allied, patron, client, vassal, rival, cold_war, hostile, criminal_network, neutral | hand-built (no birth carries a neighbour) |
| live generator neighbour (fromGeneration entry; live engagements) | hand-built, as tests/ui/relationshipsTab.determinism.test.js builds it |
| contacts by relType | hand-built (tests/components/contactOneWord127.test.jsx) |
| engagement person vs power | hand-built |
| From filter | hand-built (needs a neighbour) |
| mirror line, sealed or not, with basis | hand-built campaign in the store (tests/ui/neighbourMirrorLine.test.js) |
| empty, conflicts elsewhere | look-thorp (no ties, no conflict, no neighbour; tab registered by its one faction) |
| empty, no conflicts elsewhere | hand-built (tests/ui/relationshipsEmptyTensions.test.js) |
| desk read states | none on this tab |

### R(6) The veil, by pointer only
- Tab registered: OutputContainer.jsx:556-561; record handed: OutputContainer.jsx:361.
- (a)(b)(c): publicSafe.js:65; EntityLink.jsx:56; ProseParagraph.jsx:41.
- (d)(e): publicSafe.js:63-65; neighbourBackLink.js:191-193.
- (f)(g)(h)(i)(j): publicSafe.js:67; publicSafe.js:498-504; publicSafe.js:1017-1026; npcComponents.jsx:136-140; EntityLink.jsx:56; ProseParagraph.jsx:41.
- (k)(l): publicSafe.js:529-532.
- (m): RelationshipsTab.jsx:44; :57; :59; :258; neighbourMirror.js:193; :209; :212.
- (n): RelationshipsTab.jsx:137; :142.

### R(7) The pending list (rulings already applied to other twins), old beside new
- headCase "sentence" (DEVICE_CHOICES.headCase, roadmap 6.4): "Neighbour Network (n)" to "Neighbour network (n)"; "Cross-Settlement Contacts (n)" to "Cross-Settlement contacts (n)"; "Cross-Settlement Engagements (n)" to "Cross-Settlement engagements (n)" (sentenceCase leaves a capital after a hyphen); "NPC Relationships (n)" to "NPC relationships (n)"; "Active Conflicts (n)" to "Active conflicts (n)"; "What the neighbours have been shown" unchanged; card eyebrows "NPC connections", "Trade goods", "Diplomatic status" unchanged.
- Labels without colon (the sixteenth chair, 2026-12-06, unit 5 "one form for a label"): "From:" to "From"; "At stake:" to "At stake".
- Machine glyphs as words (MIRROR ROWS 2): "↔" between two names (contacts; NPC connections) dropped; "▸" before each tension and opportunity dropped; "▲/▼" fold glyphs drawn by the sheet (the F2 fold PENDING item); "◆" kept only if keyed (icon sweep keeps legend-backed marks), else "◆ Emergent" to "Emergent".
- PlotHook's mark: Primitives.jsx:202 prints the six characters of its escape (a backslash, then u2746) as text today, not the mark (rendered and read in the scratch worktree; JSX text takes no escape).
- A card says a thing once (unit 6, kind 4): contact sentence repeats names, roles and town the row's head prints (contactDescriptionAsHeld); engagement description repeats parties, roles, town and nature the head and chip print; NPCRelCard2's emergent tag beside the count line (ruling R5 already counts once, :210); intensity pill beside "High tension" words are one fact (none to cut).
- Kind as a margin word (accent "b"): each coloured chip and left stripe becomes the kind word in the margin, stripe dropped.

### R(8) What no device carries as it stands
- Coloured kind chips: NPCRelCard2 typeName ("Mentor and Successor"), neighbour kind ("trade partner"), contact relType ("cold war"), engagement nature/"power"/"conflict", intensity pill. Players' pages print all where the row prints.
- Colour with no word: the engagement card's left stripe and chip colour from relType (the standing is not said on that card); the NPC connections pair's fixed blue boxes; the tension's tinted callout (npcComponents:173); Tensions red and Opportunities green eyebrows. Same on players' pages.
- The two-box pair with "↔" (NPC connections), a drawn link between two people. Same on players' pages.
- Trade goods as Tag chips. Same.
- Plot hooks with their mark (PlotHook). Same.
- No web or graph drawing, no meter, no portrait on this tab; the mirror's band and staleness are carried, never drawn.

### R(9) The census
Readers of the tab: tests/components/{contactOneWord127, dossierTrim, silentFamilyRenders, tierViewerRender}; tests/copy/voiceMechanics (cites RelationshipsTab.jsx:82 by line); tests/design/dossierDeviceCeilings (PINNED: dossierDeviceCeilings.base.json:17,41,65,89); tests/domain/{generalStateProseDesk, guidanceRegistry.walker (PINNED title count 485, the mirror's Section counted), npcRename, subsystemRowsVirtual}; tests/generators/{crossSettlementConflicts, crossSettlementCovertVassal}; tests/lint/{nameListColumns.walker (inventory rows :: neighbours, filteredRels, conflicts), relationshipEdgeCriminalNetwork (surface list), samenessCensus.walker (PINNED register scripts/census/sameness-census.register.json, 8 World/Relationships rows)}; tests/pdf/statePrintParity; tests/security/houseChosenClausesOnPlayersPage; tests/ui/{dossierHouseTwins, dossierWordsHold, generalDeskTabFlow, neighbourMirrorLine, relationshipsEmptyTensions, relationshipsTab.determinism, tabs.smoke}.
Readers of its parts: tests/components/npcCardAllegianceHandler; tests/domain/{dossier/entityIndex, neighbourMirror}; tests/lint/{observedShapeReaders.walker (PINNED read counts, scripts/.observed-shape-readers-baseline.json), proseNumerics (PINNED line addresses in npcComponents), sovereigntyLightingContract.walker (PINNED test-title counts)}; tests/property/secondOrderBeliefDormancyFence; tests/ui/dossierEntityLink. Scripts: .raw-button-baseline.json (PINNED, lists neighbourComponents and npcComponents), check-observed-shape-readers.mjs, migrate-observed-shape-readers.mjs, audit/soak-review/renderHarness.mjs, audit/info-lit-dark-differential.mjs, census/sameness-census.{classes,register}.json.
A twin meets the PROVING TWIN arms: tests/lint/{dossierMountRegistry, factLayers, chainPrintSites, economyReadModelCoverage, presumedThings, houseDescReader}.walker.

### R(10) What the look's lane (HEAD) does not hold
Houses' branch (merge base ae084c194): `src/design/organic/lookLink.js` (LOOK_LINK_STYLE), added 39115aa69; its only other commit d3c431a37 (the close). Mirror: `RollMentions` in proving/InstitutionsRoll.jsx (39115aa69) or `BillMentions` in ServicesBill.jsx (3988ec833), MentionText with the constant; `AsTheApp` in tests/ui/institutionsRollProves.test.jsx (39115aa69) for the link-form arm. The run-of-names wrapper `.lk-houses-links` (ee5e103f6) and its arm (31ba4c6a5) only if the twin prints a run of names (it prints none today). Frame branch: `src/components/organic/SectionList.jsx` with sectionList.css (5c73fc23e), mounted by nothing; rule of four met only on a linked campaign town. Kit K1, verb, tabs, the guard module: already on HEAD.

### R(11) The size
Live lines read: about 1,500 (tab 275; printing parts about 800; lists, mirror, palette 523). Twin's parts: RelationshipsLedger.jsx (about 250), relationshipsView.js (about 120), its sheet (about 40), its guard (about 700), walker rows. Commits: lookLink pick, guard red, twin green, pages minted (both towns, both audiences), pictures: 4 to 5. One seat. Guard time by the houses' figures: Institutions about 7 minutes (35 tests, 425 s), Services 910 s whole, sixty births through the whole table 1,634 s (so, as Services, three births a size in the run, the rest in a long run); look-city's 63 folds and six filters put this guard near Services.

### R(12) STOP: NONE
Nothing of Relationships was shown to the owner, so no shown form can print more on a players' page. Two parts carry a
thing a form must take from its live expression and not draw anew: the Cross-Settlement Engagements card's colour (its
relType, which the card never says in words) and the neighbours' mirror (its carried rungs and staleness, never drawn
today). The chair rules both forms.

### A LIVE FAULT, NAMED, NOT CURED (not this lane's file)
`src/components/new/Primitives.jsx:202` (`PlotHook`): the mark is written as the escape `\u2746` inside JSX text, which is
not processed, so every plot hook prints those six characters where its mark should stand (Relationships' neighbour
cards, both faces). Read in the code by this seat; rendered by its reader. Sent to the chair.
