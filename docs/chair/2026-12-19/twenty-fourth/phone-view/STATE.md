# PHONE VIEW 1: STATE (the lane `lane/phone-view-2026-12-20`, made at `9ba59548ee643c7d70ff034a61b32255bb25b89f`; kept current at every push)

Seated by the twenty-fourth chair's message of 06:05 UTC on 2026-12-20; start file
`docs/chair/2026-12-19/twenty-fourth/prompts/START-PHONE-VIEW-1.txt` on the record at `83384eff6e65`, sha256 matched.
The order: AA-9 point 2 of the chair's file. Look work, on the fast track.

## STEP 1, THE MEASURE (M-VIEW), taken 06:16 UTC on 2026-12-20 on the base tree

### (a) THE TABLE, by kind (the maker's own saved town, a paid maker, the sample town of `e2e/support/pageProof.js`)

Controls counted at 390 by 844 over the 24 tabs and second-row tabs (`census/old-census-9ba59548.json`):

| kind | count at 390 | drawn by | removed today by |
|---|---|---|---|
| the eye, "Hide X" / "Show X" (and the inert "Hidden from readers to start with") | 20 | `src/components/editKit/PartMarks.jsx:58` | a reader; a fresh town; a shared copy; a player's view; kit editing off |
| a secret's eye, "Show N's secret" | 3 | `PartMarks.jsx:158` | the same five |
| the quill, "Edit X" (opens the editing page, or a person's page) | 12 | `PartMarks.jsx:65` | the same five |
| the plus (`data-town-add`): "Add a person", "Add an institution", "Add a trade good", "Add a crisis" | 4 | `src/components/townPages/AddMark.jsx:53` (`kit.owner && kit.editing && door && !canon`) | the same five, and a canon town |
| the town's name, "Edit settlement name" | 1 a tab | `src/components/organic/DossierBar.jsx:70` (`allowRename`, `OutputContainer.jsx:891`) | a reader; a fresh town; a shared copy; a player's view. NOT kit editing off |
| the Sharing page: Public, Private, Hide all secrets Yes/No, title, summary, description and its tools, cover image, Share | 17 | `src/components/gallery/MakerSharing.jsx:318-439`, `CoverImageField.jsx` | a reader; a fresh town; a shared copy; a player's view; the paid editor open. NOT kit editing off |
| the Versions page: "Name this moment", "Take a snapshot" (and "Revert to this snapshot" when a snapshot stands) | 2 | `src/components/settlement/VersionsTab.jsx:283-340` | a fresh town; a shared copy; a player's view. NOT kit editing off |
| the adding pages, the person's page, the editing page | drawn only after a plus or a quill | `townPages/TownAddingPage.jsx`, `TownPersonPage.jsx`, `editKit/EditingPage.jsx` | the same five as the quill |
| the paid editor (`editMode`): Apply an event, Stop Editing, Mark Canon, Reset, Revert to Raw, links of neighbours, Edit Names, the event composer, a crisis's and an institution's Edit | 0 (reached only on a canon town, or by the Library card's "Edit") | `SettlementDetail.jsx:520-640`, `organic/editModeVerbs.jsx`, `settlement/PhaseBadge.jsx` | a reader; a fresh town; a shared copy; a player's view. NOT kit editing off |
| rolls, "Reroll" and "Regenerate"; the pin; the deity panel | 0 on a saved page (`readOnly`) | `NPCsTab.jsx:255`, `HistoryTab.jsx:234`, `OutputContainer.jsx:758` | drawn only on the fresh town (/create) for a paid maker |
| the Forge page's Designer mode | 1 | `WizardEmptyState.jsx:58` | a visitor |
| the Library: Edit, the card's Actions (move to a campaign, record its destruction), the bulk bar's Canonize and Move, a campaign's rename, delete and notes import | | `settlements/SettlementCard.jsx`, `BulkActionBar.jsx`, `CampaignFolder.jsx` | a reader (the page is the maker's own) |
| STAYS by the order: DM notes and their Save; comments; Delete in the Library; search; Jump to; every fold | | | |
| BUYING, NEVER TOUCHED: Narrate with AI / Regenerate the narrative, Export dossier, Export draft, the export sheet, the AI polish card, Upgrade, Reactivate, a frozen town's export | | `NextActionRail.jsx`, `DossierRail.jsx`, `SettlementCard.jsx` | hidden today while purchases are closed, where so |

### (b) WHERE THE SITE DECIDES "A PHONE" IN SCRIPT
`src/hooks/useIsMobile.js` alone (one `matchMedia` per breakpoint, `(max-width: bp - 1px)`, default 640; 492 calls take 640).
No `innerWidth` comparison decides a phone. The sheets turn at `max-width: 600px` (52 rules in 32 files); 640px stands in
two rules only.

### (c) THE ONE SWITCH PROPOSED
One flag in `src/components/SettlementDetail.jsx` (the saved page's one host): `useIsMobile(601)`, which asks
`(max-width: 600px)`, the sheets' own rule, letter for letter; no new number. Under it the page is drawn as it is already
drawn with kit editing off (the existing line 294 that the paid editor uses), its name is not handed a rename, and the paid
editor is drawn off. It redraws on a turn or a widening without a reload (the hook's one listener). NOT REACHED by it: the
Sharing page, the Versions page, the Forge page's Designer mode (STEP 3, as the start file plans); the fresh town's rolls,
pin and deity panel; the Library's changing controls other than Delete. See the chair's word asked, below.

### (d) THE OLD CENSUS
`census/old-census-9ba59548.json`: every tab and second-row tab at 390 by 844, 820 by 1180 and 1440 by 900, the whole
page's accessibility tree with every fold opened (controls by role and spoken name, every heading and paragraph);
`census/old-controls-<width>.txt`, the controls by name with the tabs that draw them. Totals: controls 616 / 640 / 699;
headings 63 and paragraphs 266 at each width.

## STOP: THE CHAIR'S WORD ASKED (06:16 UTC)
The switch is one place for a settlement's pages, but two groups of changing controls stand outside it and are not buying:
the fresh town's rolls (paid makers) and the Library's changing controls other than Delete. Two smallest ways sent by
message.

## THE CHAIR'S RULING OF 06:32 UTC: WAY 2, WIDENED BY ONE RULE (stays if it reads, finds, opens, forges by the one button,
saves to the Library, deletes a town, writes the DM's notes, signs in, is the account's or buys; not drawn if it changes a
town that exists, a town's standing or the Library's order). Leave granted in `OutputContainer.jsx`: one call of the hook and
one `!phone` on `npcAuthoringAllowed`.

## STEP 2, IN HAND (committed locally, not pushed: its case is red by the STOP below)
- `src/components/SettlementDetail.jsx`: `phone = useIsMobile(601)`; Edit mode's kit drawn off; the paid editor drawn off
  (`editMode && !phone`); the hero handed `canEdit && !phone`, `canAuthorNpc && !phone`, no rename.
- `src/components/OutputContainer.jsx`: the hook's one call and `&& !phone` on `npcAuthoringAllowed` (line 29's import
  chain carries the hook's import; line 510 carries the call), no other line.
- `e2e/phone-reads.spec.js`: red on the base (106 changing controls at 390; a roll on the fresh town at 390), green after but
  for "no tab leaves" (below).
- FOUND, NOT BUILT: the pin is drawn on no page of the base (the draft hands OutputContainer no `saveId`); the deity panel
  draws nothing at any width (its door, custom content, is closed). Neither is hidden: nothing to hide.

## STOP (06:39 UTC): A PAGE WITH NO WORDS
On this base the Crisis page of a town with no crisis holds the plus alone (at 601: no word at all). Its tab is listed by the
plus's own reading (`OutputContainer.jsx:568`, `useAddMarkShown`), so with Edit mode drawn off at 390 the tab leaves. Sent to
the chair with the two smallest ways.

## CHOICES MADE, FOR STRIKING
- The paid maker is the census's maker (the widest set of controls).

## RESUME PLAN (a successor ON ANOTHER ACCOUNT starts here alone)
1. Read COMMON (the five files), the start file, AA-9 and every later entry naming PHONE VIEW on the record.
2. `npm ci`; a dev server `npm run dev -- --mode e2e --port 5173`; a scratch Playwright config outside the tree pointing at
   the container's chromium, traces off.
3. The chair's ruling of 06:32 UTC (above) and the ruling on the STOP of 06:39 UTC decide what is left; then STEP 2 to 4.
