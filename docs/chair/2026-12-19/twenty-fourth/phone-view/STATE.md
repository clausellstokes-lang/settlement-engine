# PHONE VIEW 1: STATE (the lane `lane/phone-view-2026-12-20`, made at `9ba59548ee643c7d70ff034a61b32255bb25b89f`; kept current at every push)

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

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

## STEP 2, THE SWITCH (the chair's ruling of 06:52 UTC on the STOP of 06:39: WAY A)
- `src/components/SettlementDetail.jsx`: `phone = useIsMobile(601)` (asks `(max-width: 600px)`, the sheets' own rule); Edit
  mode's kit drawn off (the existing line that the paid editor uses); the paid editor drawn off (`editMode && !phone`); the
  hero handed `canEdit && !phone`, `canAuthorNpc && !phone` and no rename. Redraws on a turn or a widening, no reload.
- `src/components/OutputContainer.jsx`, by the chair's leave: the hook's import appended to the line-29 import chain and
  `const phone = useIsMobile(601);` with `&& !phone` on `npcAuthoringAllowed` on line 510. No other line.
- `e2e/phone-reads.spec.js`: the general rule is the hook `[data-town-add]` wherever drawn, any `button.ek-mark`, any
  `[data-town-page]` or `[data-edit-kit-page]`, and any control whose spoken name starts with a changing word (`CHANGING`).
  RED on the base: 106 changing controls at 390; a roll ("Regenerate") on a fresh town at 390. GREEN after: none at 390 on
  any tab; the headings and paragraphs at 390 equal 601's on every tab; at 601 and 1440 the eye, the secret's eye, the quill,
  the plus and the renaming are drawn; the fresh town's roll drawn at 601 and 1440. PLANT: a `data-town-add` button planted
  on the Versions page reds it ("Notes / Versions: data-town-add=plant"); taken out, the file's sha256 equal.
- THE TABS LET OFF AT 390, `LET_OFF_AT_390 = ['Summary / Crisis']`: the case asserts the list equals exactly the tabs absent
  at 390 and that each prints no word at 601.
- FOUND, NOT BUILT: the pin is drawn on no page of the base (the draft hands OutputContainer no `saveId`). The deity panel
  draws nothing at any width (its door, custom content, is closed).

## FOR THE MERGER (made current at 08:29 UTC, after the merge of the town editor's second round on this lane)
- THIS LANE NOW HOLDS `lane/town-second-2026-12-20` at `a539461000637367df939a02acecfe9a6068c64c` (merged here by the chair's
  order of 08:10 UTC; ancestor checked after `git fetch --unshallow`: exactly `9ba59548`; no file met).
- `LET_OFF_AT_390` is ALREADY `[]` (its own commit, signed by the chair at 08:10 UTC): the Crisis page of a town with no crisis
  is listed at 390 with its one line, as every other tab.
- `src/components/OutputContainer.jsx`, this lane's lines: line 29 (the hook's import, in the import chain); line 245 (`const
  phone = useIsMobile(601);` before `townDoor`, and `townDoor && !phone` on `addingKind`); line 510 (`&& !phone` on
  `npcAuthoringAllowed`); the bookmark's `adding={addingKind || phone ? null : ...}`. The door itself stays at every width,
  because the town lane lists the Crisis tab by it.
- The merger still runs both browser files on the combined tree (`e2e/phone-reads.spec.js`, `e2e/phone-reads-pages.spec.js`).
  The general rule (the hook `data-town-add`, the kit's marks, the adding and editing pages, a changing first word) turns red at
  390 on any adding action, die ("Reroll", "Regenerate", "Roll") or editor drawn there.
- NOT HERE YET: the town lane's die (a person's page, the People page's head, History's head) arrives at the next merge; the
  rule already names its words.

## THE MERGE STEP (the chair's order of 08:10 UTC)
- (1) THE MERGE: `2af9c2d2`, a plain merge of `a5394610`; no meeting (OutputContainer.jsx merged by lines apart).
- (2) RED FIRST on the merged tree (`2af9c2d2`): "an adding page open at 601 draws the town's own page at 390" RED (re-aimed to
  open the adding page by the bookmark's `[data-town-add]` action, the plus having left the page: its note in the case); the
  saved town's 390 case RED on its let-off list (the Crisis tab now listed) and, with the list emptied, GREEN: the bookmark's
  adding action ("Add NPC") stood in the page at 390 with no size, drawn to no one.
- (3) THE CURE, `9f6bb97e`, FOR STRIKING: not the chair's pick. Nulling the door at its source took the Crisis tab away at 390
  again (red: "no tab leaves but those let off" received "Summary / Crisis"), since the town lane lists that tab by the door.
  The cure stands one step lower, in two lines of the hot file: the adding page (`addingKind`) and the bookmark's adding action
  (`adding`) are not drawn at a phone's width; `phone` moved up to line 245; nothing of the town lane's own files changes.
  THE CHAIR'S CORRECTION OF 08:41 UTC names this same cure (the door stays; `addingKind` and `adding` follow `phone`): built so
  before it arrived.
- (4) `LET_OFF_AT_390 = []`, `4176ddc0`.
- (4b) THE CASE MORE (the chair's word of 08:41 UTC), `e2e/phone-reads-pages.spec.js`: at 390 the bookmark draws no "Actions"
  that holds nothing (Overview, Crisis, NPCs, Institutions, Economics). RED on the merged tree before the cure ("Summary /
  Crisis: an "Actions" with nothing in it": the town lane's sheet hid the line, the part stood), GREEN after; the hot file's
  sha256 equal after the cure was laid back.
- (5) PROOF: both browser files 22 of 22 green at 390, 601 and 1440; the 48 crops at 820 and 1440 taken on the merged tree
  before the cure and after it: EQUAL byte for byte. The unit cases: see THE UNIT CASES AFTER THE MERGE.
- (6) THE PICTURES, `pictures/merged-0810/`: `390-Crisis.jpg` (its tab and its one line), `390-People.jpg` (no adding action;
  with none left the bookmark draws no Actions), `390-beside-601-People.jpg` (at 601 the adding action "Add NPC" stands).

## THE UNIT CASES AFTER THE MERGE (`4176ddc0`): the same 57 files by name: 19 red, every one among the 29 red on the base
`9ba59548` by name; none new. Ten of the base's reds pass here (the two of `townPagesTradeMark` and the eight `r2r-`/`r2s-`
births of `governmentNameTwinPage127` / the house-name walks), by the town lane's own changes.

## STEP 3, THE PAGES THE SWITCH DOES NOT REACH
- THE SHARING PAGE (`src/components/gallery/MakerSharing.jsx`): at a phone's width each label with what is chosen under it,
  in the values' own words (Public or Private; Yes or No; the title, summary and description as typed), every hint line the
  form prints beside it; no switch, no field, no "New link"; the bookmark's Share, Update and Stop sharing not handed;
  "Preview as reader" and the copy of the link stay.
- THE VERSIONS PAGE (`src/components/settlement/VersionsTab.jsx`): no naming of a moment, no snapshot, no revert; the list
  and Compare stay.
- THE FORGE PAGE (`src/components/GenerateWizard.jsx`): no Designer mode; the store's designer drawn as the plain Forge page;
  the pick of a size and the one button stay.
- THE LIBRARY: `SettlementCard.jsx` (no Edit, no Actions with its moves and its record of destruction, no end of a locked
  town's share), `BulkActionBar.jsx` (no Add to campaign, no Canonize; Export, Delete, Done stay), `CampaignFolder.jsx` (no
  rename, no delete of a campaign, no import of notes; the campaign's exports stay), `SettlementsPanel.jsx` (no New campaign).
- AN ADDING PAGE open at 601 draws the town's own page at 390 (Edit mode drawn off closes it); there is no address of an
  adding page or of an editor on this base (both are the page's state).
- CASES: `e2e/phone-reads-pages.spec.js` (13 cases): on the base RED at 390 for the Library, Sharing, Versions, Forge and the
  adding page (5 red), its twins at 601 and 1440 green (8); after, 13 green. `tests/ui/phoneLibraryBulk.test.jsx` (3): on the
  base red at 390, green after.
- THE UNIT CASES that mock a width, 57 files read by name (each imports a changed component or names a roll): 29 red, the SAME
  29 red by name on the base (`9ba59548`), none new.

## THE CENSUS AGAIN (07:35 UTC): at 820 and 1440 the 24 tabs' trees EQUAL the old census, tab for tab. At 390 they differ by
the controls not drawn, the Crisis tab let off, and on the Sharing page by the fields' own notes ("Left blank, it takes the
settlement's name.", "Shown whole on its Gallery card.", "0 / 160", "Shown in its Community tab.", "0 / 4,000") and the
cover image's label, which go with their fields; every heading and paragraph stands.

## WHAT IS NOT DRAWN AT A PHONE'S WIDTH, FOR THE OWNER'S STRIKING (counts on the sample town at 390)
| group | count |
|---|---|
| the eye ("Hide X", "Show X") | 20 |
| a secret's eye ("Show N's secret") | 3 |
| the quill ("Edit X") and the editing page, the person's page | 12 |
| the plus marks and the adding pages | 4 |
| the town's renaming ("Edit settlement name") | 1 a tab |
| the Crisis tab of a town with no crisis (its page held the plus alone; back at the merge) | 1 |
| the paid editor (Apply an event, Stop Editing, Mark Canon, Reset, Revert to Raw, neighbours, Edit Names) | 0 here |
| the fresh town's rolls ("Reroll", "Regenerate") | 1 here |
| Sharing: Public, Private, Yes, No, title, summary, description and its 8 tools, cover image, New link, Share, Update shared page ("Stop sharing" STAYS in the Actions, with its question, by the chair's ruling of 07:51) | 17 here |
| Versions: Name this moment, Take a snapshot, Revert to this snapshot | 2 here, and one a snapshot |
| Forge: Designer mode | 1 |
| Library: a card's Edit and Actions; New campaign; a campaign's Rename and Delete; Import notes; bulk Add to campaign, Canonize | 1 each |

## STOP NOT RAISED, A FINDING SENT (07:38 UTC): AN EDITOR OPEN WHEN THE WINDOW NARROWS
Measured at 601: "Edit The settlement" opened, words typed, the window narrowed to 390: the editing page STAYS, with the typed
words (its Save in the bookmark's Actions); widened again, the words stand. Nothing built; sent to the chair with the
smallest ways.

## THE CHAIR'S RULING OF 07:51 UTC: A SHARE IS ENDED AT EVERY WIDTH (a control stays if it takes back what others can see)
- `MakerSharing.jsx`: "Stop sharing" handed to the bookmark's Actions at a phone's width as at 601 (same words, state and
  handler); its question drawn in the read form when asked, with both answers, as the form draws it. Share, Update and New
  link stay off. `SettlementCard.jsx`: the locked town's end of its share drawn at every width again, with its question.
- `e2e/phone-reads.spec.js`: `CHANGING` now also holds Stop, Share, Update and New link; `LET_OFF_BY_NAME = ['Stop sharing']`
  beside `LET_OFF_AT_390`, with its one line why.
- `e2e/phone-reads-pages.spec.js`, 3 cases more (390, 601, 1440): a shared town's Sharing page offers "Stop sharing" and
  asking it draws its question; no Share, Update or New link at 390; a locked shared town's card offers the end of its share
  and its question. RED at 390 on `2d17f23a`, green at 601 and 1440; after the change 22 of 22 green (both files).

## THE OPEN EDITOR (the chair's ruling of 07:51 UTC): WAY (a), LEFT AS IT IS. An editor open at 601 stays open, with its words,
when the window narrows to 390. Nothing built.

## STEP 4, THE PICTURES (07:47 UTC), `pictures/`: 27 pairs at 390 by 844, scale 2, OLD on the left and NEW on the right,
each with one line of what left: every tab and second-row tab (24), the Library, the Forge page signed in, a fresh town
with its menu open. (The small "flags" control is the dev server's own, drawn alike in both.)

## THE PIXELS AT 820 AND 1440: the 48 crops (24 tabs at each width, the viewport at the page's top), taken on the base and on
this tree, are EQUAL byte for byte.

## THE FIRST PAINT (the js and css files `dist/index.html` names, 9 files), on the tree with the ruling of 07:51 built: raw
1,348,829 before and after, EQUAL; gzip -9 421,277 before, 421,285 after (8 more); Brotli 11 353,165 before, 353,261 after
(96 more). The rises come only from the content-hash names of the changed lazy chunks, which the entry names: with every hash
name normalized the 9 files are equal letter for letter. No raw byte rises (the chair's rule of 07:51: a raw rise is a stop).

## THE PICTURES THE CHAIR ASKED AT 07:51, `pictures/asked-0751/` (the Sharing pair retaken at 08:04 with "Gone:" in its line, a town shared by its private link): a settlement's Overview; the Sharing page of a shared town
with its Actions open ("Stop sharing" among them); Versions; the Library (a card, a locked shared town, a campaign's head);
the Forge page signed in. Each old beside new at 390 by 844, scale 2, with its line of what left.

## FOR THE OWNER'S ONE SIGNING (the chair's word of 08:04 UTC; the seat signs nothing)
- THE FIRST PAINT, compressed (the 9 files `dist/index.html` names; raw EQUAL at 1,348,829): gzip -9 421,277 on the base,
  421,285 at `8685fd19` (8 more; 421,295 at `a321db7e`, 18 more); Brotli 11 353,165 on the base, 353,261 at `8685fd19`
  (96 more). The cause is the content-hash names of the changed lazy chunks alone. No cure owed (the chair, 08:04 UTC).

## CHOICES MADE, FOR STRIKING
- The paid maker is the census's maker (the widest set of controls).
- (Struck by the chair at 07:51 UTC: the end of a locked town's share stays at a phone's width.)
- The Sharing page drops the cover image's label and the fields' own notes with their fields, and prints the description as
  plain words.
- A designer asked for by the store at a phone's width draws the plain Forge page; the store's choice is kept and drawn again
  above a phone's width.
- The Library's campaign exports and the bulk Export stay (export is of buying, untouched).

## RESUME PLAN (a successor ON ANOTHER ACCOUNT starts here alone)
1. Read COMMON (the five files), the start file, AA-9 and every later entry naming PHONE VIEW on the record.
2. `npm ci`; a dev server `npm run dev -- --mode e2e --port 5173`; a scratch Playwright config outside the tree pointing at
   the container's chromium, traces off.
3. A second dev server of the base on port 5176 from a worktree at `9ba59548` for every red-first run.
4. CLOSED after the merge step of the chair's order of 08:10 UTC. Nothing is left of the start file or the order. A successor
   reads FOR THE MERGER first; the lane already holds the town editor's second round at `a5394610`.
