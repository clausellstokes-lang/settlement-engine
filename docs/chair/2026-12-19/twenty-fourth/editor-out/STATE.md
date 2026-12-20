# EDITOR OUT: STATE (lane `lane/editor-out-2026-12-20`)

Seat: EDITOR OUT 1, a builder of the twenty-fourth chair. Base: `1fd415e073a80ff941e3089d3186f7af121e3dc7` (the town editor's
tip). Start file: `docs/chair/2026-12-19/twenty-fourth/prompts/START-EDITOR-OUT-1.txt` on the record at `c58bbe48ba`, sha256
`6d603400...ef44a`, matched.

## WHERE IT STANDS (13:46 UTC, 2026-12-20)

STEP 1, THE MEASURE (M-OUT), is below and sent to the chair. NOTHING IS BUILT. The next step waits for the chair's ruling.

## M-OUT, THE MEASURE

### (a) THE SWITCHES (every writer of `editMode` in `src/`)

| # | the control a person presses | file:line | who is shown it | today |
|---|---|---|---|---|
| S1 | "Full editor" (read mode rung; hint "A correction outside the timeline." in canon) | `settlement/NextActionRail.jsx:227-239`, handler `settlementDetail/useNextActionRailHandlers.js:126` (`onEdit`) | no one: filtered by `FULL_EDITOR_LINE_SHOWN = false` (`organic/DossierRail.jsx:386`) | dead to a person |
| S2 | "Full editor" (edit mode's first verb for a maker who may not edit) | `organic/editModeVerbs.jsx:22-29` | no one (same constant) | dead |
| S3 | "Stop Editing" (edit mode's first verb) | `organic/editModeVerbs.jsx:22-26` | the paid maker, only while the flag is on | turns it OFF |
| S4 | "Apply your first event" / "Apply an event" (the bookmark's first rung on a canon town; enters the editor and scrolls to "Make changes") | `settlement/NextActionRail.jsx:201-209`, handler `useNextActionRailHandlers.js:82-87,112` | the maker on a paid tier (premium, founder, elevated), a town marked canon, while the Realm's door is closed (it is), every width the bookmark's Actions are drawn | LIVE: THE ONE ORDINARY ROAD IN |
| S5 | "Edit NPC details" in the Workbench's inspector | `dossier/SettlementWorkbench.jsx:255-257,400-403` | the paid maker at desk width, only where the Workbench is mounted: its flag `settlementWorkbench` is off by default; an address-only road opens it (particulars by message) | live behind a QA flag |
| S6 | "Edit Dossier" / "Stop Editing" / "Edit (Cartographer)" (the old head strip) | `settlementDetail/SettlementDetailActions.jsx:47-54` | no one: nothing in `src/` imports the file | dead |
| R1 | resets to false on opening a town and on losing owner scope | `SettlementDetail.jsx:315,329` | (no control) | stays |

Not a switch of this flag: the Library card's "Edit" (`settlements/SettlementCard.jsx:138,615-620`) sets the separate pref
`editorMode` (`store/editSlice.js`, the Edit mode shell), not `editMode`.

### (b) THE PANELS: other mounts

No other mount: `AIInlineCard`, `CoherencePanel`, `EventComposer`, `PendingIntentions`, `RegionalImpactInbox`, `ProvenanceBlock`,
`SuccessorPrompt`, `SettlementDetailLinkNeighbourCard`, the neighbour list (inline), `SettlementDetailNetworkEffectsPanel`,
`SettlementDetailEditNames`, `WhatChangedPanel`, `ChroniclePanel`, `NarrativeArchivePanel`.
Other uses: `SystemStateBar` (its grid is imported by `settlement/ReadSystemStateBar.jsx`, which itself has no importer);
`Timeline` (the PDF has its own `pdf/sections/Timeline.jsx`, a separate file); `ExportSheet` (also `generate/ExportDraftButton.jsx`,
and mounted by `SettlementDetail.jsx` in read mode: it stays).

### (c) THE ABILITIES

| ability | answer | evidence |
|---|---|---|
| narration of a settlement | ANOTHER DOOR STANDS | read-mode rungs "Narrate with AI" / "Narrate again" (`NextActionRail.jsx` 'polish'/'regenerate', `useNextActionRailHandlers.js:110-114`, any signed-in maker; "Narrate with AI" hidden while purchases are closed, `DossierRail.jsx:286`); the narrative's own buttons in the dossier (`dossier/DossierNarrativeButtons.jsx`). The stack's `AIInlineCard` leaves. |
| link a saved settlement to a neighbour; remove a link | LEAVES THE SITE WITH THE EDITOR | the only door is `SettlementDetail.jsx:604-625`. Readers of what it made stay: the Library card and toolbar, the dossier (`OutputContainer.jsx`), the map's edges, the Realm's graph (`lib/relationshipGraph.js`, `lib/roadNetwork.js`; door closed), the event composer's link field |
| rename a person | ANOTHER DOOR STANDS | today's Edit mode, the person's page: `townPages/TownPersonPage.jsx:59`, `townEdit/personAttribute.js:658` (the maker, any signed-in tier). Old door: Edit Names leaves. |
| rename a power | LEAVES THE SITE WITH THE EDITOR | Edit Names only. The Power tab has an eye and no quill (`new/tabs/PowerTab.jsx:193`); the Workbench's `WorkbenchFactionRename.jsx` stands only behind the off flag. |
| rename the settlement | ANOTHER DOOR STANDS | the dossier bar's name (`organic/DossierBar.jsx:64-66`, `OutputContainer.jsx:891`), on the maker's saved page in read mode |
| apply an event (and change a canon town another way) | LEAVES THE SITE WITH THE EDITOR | the composer is mounted nowhere else; the Realm's advance is behind a closed door. A canon town is still changed by today's Edit mode (its changes do not ask the phase) and by "Record its destruction" (Library card menu, canon towns, `SettlementCard.jsx:705-720`) |
| read the timeline | PARTLY | the dossier's Chronicle tab reads the same event log (`OutputContainer.jsx:146,179,224`); the PDF prints a Timeline chapter. The panel leaves. |
| read the chronicle (the save's AI chronicle), the narrative archive, the "what changed" slip | LEAVES THE SITE WITH THE EDITOR | no other mount of the three panels |
| see and apply what neighbours send | ANOTHER DOOR STANDS (for campaigns) | the Library's campaign folder, `settlements/CampaignFolder.jsx:363-372` (`RegionalGraphSummary`, apply / ignore / resolve). The page's inbox leaves. |
| mark a town canon; un-mark it | LEAVES THE SITE WITH THE EDITOR | the one live door is the phase badge's verbs in edit mode's verbs (`editModeVerbs.jsx:31`); the bookmark's "Canonize" and the Library's are closed by `CANONIZE_LINE_SHOWN = false`. Readers that stay: the Library's canon mark and filters, the bar's chip, the Realm (closed) |
| export | ANOTHER DOOR STANDS | the bookmark's "Export dossier" in read mode; `ExportSheet` stays mounted |
| coherence checks, the settlement's state bar, provenance, waiting intentions | LEAVE THE SITE WITH THE EDITOR | no other mount (state bar: its read twin is unmounted) |
| the successor question after a pillar's death | LEAVES WITH THE EDITOR | set only by an event applied in the composer |

### (d) THE OTHER READERS of the flag under `src/components` (stage two's list; each stays, dead to a person)

- `SettlementDetail.jsx:222-223,295,328-331,677,708,718,727`: the stack, the read-mode wrapper, the kit's off-switch, the hero's props.
- `settlementDetail/SettlementDossierHero.jsx:68,75,86,98`: community pages withheld, edit verbs handed, narrative button shown, margin.
- `settlementDetail/useNextActionRailHandlers.js:82-87`: enter the editor; `SettlementDetailActions.jsx` (unmounted) whole.
- `organic/DossierRail.jsx:355-369` and `organic/editModeVerbs.jsx` whole: edit mode's verbs (Stop Editing, narration, Revert to Raw, Mark Canon / Reset, Session mode, Export).
- `new/tabs/NPCsTab.jsx:98,102,205`, `new/tabs/peopleView.js:144`, `new/npcComponents.jsx:249,270,606`: a person's secret and lifecycle editors.
- `new/tabs/InstitutionsTab.jsx:301-305`: who a house backs, editable (TOWN SECOND 5's ground; its file is not mine).
- `new/tabs/CrisisTab.jsx:114-118`: the crisis's editor.
- `primitives/EditableText.jsx`: its edit face (by prop).
- `organic/samples/look/registry.jsx:291`: a sample, unrouted.

### (e) THE CASES that turn the flag on (27 files: 25 under `tests/`, 2 under `e2e/`)

Kind 1 (a panel on the town's page): `tests/components/lookPanelsEditFace.test.jsx` (3 of its cases),
`tests/components/lookPanelsPageHead.test.jsx` (2; they assert absences and stay true), and three source scans of the stack's
gate that red when it goes: `tests/components/chronicleEditGate.test.js` (3), `tests/components/provenanceEditGate.test.js` (3),
`tests/components/libraryDetailNoApplyRegenerate.test.js` (1). Near kind 1: `e2e/edit-mode-verbs-in-the-box.spec.js` (1 x 2 widths; sets the
flag by the store and presses "Stop Editing").
Kind 2 (an ability through the page): `tests/components/renameConsolidation.test.jsx` (1; asserts the rename is absent and stays
true); `e2e/town-adding-actions.spec.js` (1 x 2 widths; its flag-on pass).
Kind 3 (a component alone; NOT TOUCHED): `tests/ui/EditableText.test.jsx`, `tests/components/npcAuthoringScope.test.jsx`,
`npcLifecycleControls`, `crisisTab`, `tests/ui/crisisLook`, `townPagesPersonQuill`, `townPagesAddingActions`, `institutionsRollProves`,
`peopleRollProves`, `tests/domain/townEdit/houseBacksHiddenTie`, `settlementDossierHeroLiveState`, `exportLaunchTeaser`,
`launchLock.dossier`, `editModeVerbsInTheBox`, `bookmarkLinesSwitch`, `dossierBarLive`, `dossierRailLive`, `actionsPanelRelocation`,
and `tests/components/settlementWorkbench.test.jsx` (it presses "Edit NPC details": kind 3, but it is S5's own case and reds if S5 goes).

### (f) THE PRINTED WORDS THAT PROMISE IT (none changed by this lane; [P] = a plan or a price, the owner's)

| file:line | as printed |
|---|---|
| `HowToUse.jsx:279-285` (Guide) | "In the Library, open a saved settlement and press "Link a Neighbouring Settlement"." and its steps and tip |
| `HowToUse.jsx:289,293` [P] | "Group settlements and rename people and powers"; "With Cartographer, rename any NPC or power under "Edit Names" on a saved settlement. The new name reaches every linked neighbour." |
| `HowToUse.jsx:345` [P] | "Your saved settlements. With Cartographer, group them into campaigns, link them as neighbours, edit, rename and export without limit." |
| `HowToUse.jsx:443` | "... Canon locks its NPC and power names and starts its campaign timeline." |
| `howto/AboutManifesto.jsx:157-158` [P] | "With Cartographer, rename anyone in it, add your own institutions and gods, and link your settlements as neighbours." |
| `copy/en.js:1407` [P] | "Cartographer adds editing after generation, the living realm, and unlimited export. ..." (prints without the realm while it is closed) |
| `copy/en.js:1434` [P] | "... Cartographer unlocks unlimited saves, the neighbour network, and full export." (the clause is cut while the Realm is closed) |
| `copy/en.js:1476` [P] | "Five settlements, neighbours linked, dossiers exported. ..." (no trigger found) |
| `NextActionRail.jsx:204-207` | "Apply your first event" / "Apply an event"; "A change in the world becomes part of the timeline." (S4: leaves with stage one) |
| `SettlementDossierHero.jsx:107-108`, `PhaseBadge.jsx:92-93,130-132` | "Future changes will be logged as in-world events with timeline entries."; "In canon: changes are logged as in-world events." / "In draft: changes are authorial, no timeline yet." |
| `compendium/CatalogTabs.jsx:374` | "Renaming an NPC or power propagates to all linked partner records." (a mechanic; leans to the old tools) |

### (g) THE SMALLEST BUILD OF STAGE ONE (proposed; the chair rules)

1. `src/components/SettlementDetail.jsx`: the `{editMode && (<>...</>)}` stack leaves; the read face's ExportSheet and slip are mounted
   once, unwrapped; the page reads no flag (it hands `editMode={false}` where it handed the flag, so a stale store bit draws nothing of
   the editor on the page); the stack's imports leave. Neither the first body line of `OutputContainer.jsx` nor the `adding=` attribute is touched;
   the bookmark's files are not touched.
2. `src/components/settlementDetail/useNextActionRailHandlers.js`: `onApplyEvent` and `onEdit` hand nothing (S4 and S1 leave; S4's
   rung is not drawn on a canon town).
3. `src/components/dossier/SettlementWorkbench.jsx`: "Edit NPC details" no longer sets the flag (S5): FOR THE CHAIR, either the
   button leaves or it only navigates.
4. Cases: one new case (mounted page, paid and free makers, every tab, the three widths, with a plant) and, where the means stand, one
   browser spec; the re-aims of (e) kinds 1 and 2 that red.
First paint: `SettlementDetail` rides the Library's lazy chunk (`AppViews.jsx:53`, `SettlementsPanel.jsx:28`): the first paint does
not move; the Library chunk shrinks by the stack's static imports.

## CHOICES MADE, FOR STRIKING

(none yet)

## RESUME PLAN

1. Fetch the record; read the chair's file (`CHAIR-HANDOFF-TWENTY-FOURTH.md`) for the ruling on M-OUT that names EDITOR OUT.
2. If ruled: build step 2 by the ruling, red first, with the plant; then step 3's pictures in `pictures/`.
3. If no ruling stands: wait for it; build nothing.
