# EDIT TABS: STATE (EDIT TABS 1, at work)

Seat: EDIT TABS 1, a builder (security class by guarantee) of the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy), seated
2026-12-18 at about 19:25 UTC. Branch `lane/edit-tabs-2026-12-18`, made at `20e09e08c533efaf56854230e222b595a54f73e6` (the tip of
`lane/edit-kit-2026-12-18`, EDIT KIT 2's heading commit, from which the kit's hand-off is frozen). Start file:
`docs/chair/2026-12-18/twenty-third/prompts/START-EDIT-TABS-1.txt` on the chair's record at `4724b1ed` (sha256 `d1dc0637...211b`,
matched at seating), with its seating message (Z-9 point 11) and Z-1 to Z-9 of the chair's file.

## Where the lane stands

- (1) NPCs: BUILT, pushed alone. The first message (how the tab is hung) went to the chair at about 19:30 UTC before the build.
  WAITING FOR THE CHAIR'S READING of the first hang before tab (2) (the start file's rule on turns).
- (2) Relationships, (3) Power, (4) Overview, (5) Economics, Resources, Outlook, Defense, (6) Institutions, Services, Magic: NOT YET.
- Pictures: NOT YET (RESUME PLAN).

## THE NPCs TAB

Files: `src/components/new/tabs/NPCsTab.jsx` (the person's marks and three fields' words), `src/domain/editKit/kinds/npcs.js`
(new: the kind), `src/domain/editKit/kinds/index.js` (new: every tab's kinds in one place), `src/domain/editKit/partFields.js` (the
kit's file: one import and one spread, FOR THE MERGER). `UnaffiliatesSection.jsx` and `peopleView.js`: not changed.

| part | address | eye | quill | fields (key, lead) |
|---|---|---|---|---|
| each person of the town's roster | `card:npc:<veil id>` (`galleryMemberKey`: the card's id, else `npc.<name slug>`) | yes, on the card's lead line in the fold's head (always stands) | yes, where the roster holds exactly one card by the address | `name` (none), `title` (none), `activeConstraint` ("Constraint") |
| the head ("{n} Key NPCs"), the search, the groups | none | no (no address of its own) | no | none |
| "Without a place here" (the wanderers) | none (the campaign's ledger, no card of the veil) | no | no | none |

What the person's eye does: the page's hiding reads a person's card address as the card's depth (its identity floor stays: name,
role, title), and the server withholds by the member's own entry (`revealDm`). Both withhold the part by its own address.

NO QUILL on a person's lines, by the rules of a hang: the role and the role's archetype word, the house, the standing and the power
tail, the honorific, the house's mark, the ties, the wants and the goal, the whereabouts, the disposition, "How they deal", the
hidden allegiance and its sentence, the replacement sentence (composed as the page draws, or worked out by the engine); the
structural position (the engine's reading of a person's standing in the powers: CHOICES MADE, FOR STRIKING); the person's quote
and roots (the voices' own parts); nothing of how a person looks, talks or fidgets (no field declared, no line printed; G-T4).

WAITS, AND FOR WHOM:
- The secret's eye (the start file's (f)): the server's builder has not stated a secret's mark. No eye on a secret, a goal or
  another private line.
- FOR THE CHAIR'S WORD: a quill on Temperament and Flaw (`personality.dominant`, `personality.flaw`), Goal (`goal`) and the secret
  (`secret.what`). Their words are stored under a key of the record, and the frozen `PART_KINDS` names a field by one key of the
  part (`fields: [key, lead]`, read by `partFields` as a string or a list of strings), so declaring them changes the frozen shape
  (the start file's (h)). Named to the chair in the first message. The secret also keeps its live editor (the paid editor's
  `EditableText`, through the old edit layer, unchanged): two roads to one field would not be one door.

## Cases

| file | case | red first on the base `20e09e08` (the new files copied into a scratch worktree there) | plant (each taken out, the file's sha256 shown equal after) |
|---|---|---|---|
| `tests/security/editTabsNpcs.test.jsx` (11) | G-T1: no provider, a reader's page, a players' page, and a provider not the maker's: no trace of the kit | green on the base (it holds there by construction; it pins that the hang keeps it) | a `data-edit-kit-part` on the person's section outside the kit: red (2) |
| same | G-T1: the tab's markup equals the tab's markup with the kit's parts taken away (the tab as before the hang) | green on the base (equal by construction) | the kit's inert `FieldWords` wrapping its words in a span: red |
| same | G-T1 NOT VACUOUS: the maker's page draws the kit | red | (the two plants above) |
| same | G-T2: a census: every person's eye and quill by its address, on its lead line, and no other mark; the kind's shape and fields; a person held twice takes no quill | red (3) | the quill withheld: red (4) |
| same | G-T3: a census of the tab's writes: every eye's press to `toggleHide`, every quill's to `openPart`, no store key moved, no browser storage, no fold moved | red | a storage write on a press: red |
| same | G-T4: no field of the kind of the look, voice or tell; no line of the tab prints one, in or out of Edit mode, on a reader's page | red (the kind absent); the printing case green on the base (a pin that the hang keeps it) | a "Voice" line: red; a `presentation` field in the kind: red (2) |
| same | G-T5: a person whose name, title and constraint are all deleted keeps its eye and quill, its words and the constraint's lead leave; out of Edit mode the maker's words stand cleaned with the gold quill | red (2) | the marks drawn only where the name stands: red |

Fixture: `tests/fixtures/editTabsTown.js` (new; four people, one without an id, each with marked words of the look, voice and tell).

G-T6, the tab's existing cases by name (31 files: every test that names `NPCsTab`, `partFields`, `PART_KINDS` or the kit): 25
green; red on this tree and red alike on the base `20e09e08` (not of this lane; the kit's STATE lists the first three as red on its
base too): npcAuthoringScope 16, dossierWordsHold 1, silentFamilyRenders 1, phoneChromeFloor.census 3, peopleRollProves 1 (the
counter), organicPeopleTowns 2. None deleted, skipped, weakened or given more time. The linter on the changed files: clean.

Plants' shas: `src/components/new/tabs/NPCsTab.jsx` `bf3463bf...637d`, `src/components/editKit/PartMarks.jsx` (the kit's, planted
and restored only) `f921f89f...7528`, `src/domain/editKit/kinds/npcs.js` `21938072...53e1`: equal before and after each plant.

## WORDS, old beside new

- No new line. The marks' names are the kit's ("Hide {part}", "Show {part}", "Edit {part}"), the part named as the page prints it:
  the person's name ("Hide Alda Reeve", "Edit Alda Reeve"); a person with no name reads "person" (none in the generator's output).

## SIGNED BY THE SEAT (N-96)

- Nothing.

## CHOICES MADE, FOR STRIKING

- The structural position takes no quill: it states a person's standing in the powers, which the engine works out (Z-5 point 7).
  The constraint, a stored line of the person's own, takes one.
- A person's part is found in the town's roster (`npcs`) alone; the powers' rosters hold copies of the same people, so a part found
  there too would be two parts and take no quill.
- The person's marks stand at the end of the lead's line, after the pin, as History's stand at the end of their line.
- Every tab's kinds are gathered in `kinds/index.js`, so the kit's file takes one import and one spread once, for every tab.

## FOR THE MERGER

- `src/domain/editKit/partFields.js` (EDIT KIT 2's file, changed beside it): one import line (`import { TAB_KINDS } from
  './kinds/index.js';`) after the import of `CARD_KINDS`, and one line `...TAB_KINDS,` at the end of `PART_KINDS`. Nothing else.

## FOR THE OWNER'S SIGNING

Nothing.

## RESUME PLAN (for a successor on another account, holding none of this account's sessions)

1. `npm ci`. By name: `tests/security/editTabsNpcs.test.jsx` 11 of 11.
2. Read the chair's record for Z entries newer than Z-9 that name EDIT TABS: the chair's reading of the NPCs hang, and its word on
   the nested fields (WAITS above). Build what it rules on NPCs first.
3. Then the tabs in order, each its own kind file under `src/domain/editKit/kinds/` added to `kinds/index.js`, each pushed alone with
   one message to the chair: (2) Relationships (`card:relationship`, `card:conflict`), (3) Power (`card:faction`; none on the kind's
   text or the ratings), (4) Overview (`card:tension`, `card:conflict`; stored words only), (5) Economics, Resources, Outlook,
   Defense (stored words only; the Outlook row of a stored word beside a bar hides its bar where the field holds an edit), (6)
   Institutions, Services, Magic (eyes only, `card:institution` where the veil may close the house). Crisis, Foundations, Daily
   Life, Traditions, Rumors, Guidance, Plot Hooks: the eyes their cards can take, no quill, said here. Each tab's cases in a new file
   `tests/security/editTabs<Tab>.test.jsx`, G-T1 to G-T6, red first, plants taken out with the sha256 equal.
4. Pictures of each tab from the BUILT site (`vite build --mode e2e`, then `vite preview`) at 1440 and 390 px, under
   `docs/chair/2026-12-18/twenty-third/edit-tabs/pictures/` with a README.
