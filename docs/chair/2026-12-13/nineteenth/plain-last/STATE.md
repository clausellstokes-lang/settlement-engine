# PLAIN LAST: STATE (kept current at every push)

## PLAIN LAST 4 (the twentieth chair's seat, successor by pointer of PLAIN LAST 3; this part is newer than everything below it)

Seated 2026-12-14 by the twentieth chair (`session_01ACmDYYYmz4JBoaSY4q4gBe`). Start file
`docs/chair/2026-12-14/twentieth/prompts/START-PLAIN-LAST-4.txt` on the record at `b00f8b576b8a`, sha256
`d0467505...e45a2`, matched. The lane's tip read by name at `a8ca838bf000`, equal to the checkout.

| unit | what | state |
|---|---|---|
| 1 | THE BASE AND THE MEETING WITH THE JOIN | DONE 16:11 UTC: `npm ci` 0; the join's tip `becc57644ed6` merged by git's own fast-forward; the three push gates 0 (lint 0 errors, 40 warnings) |
| 2 | the checkbox's sentence on Share to Gallery | BUILT: the two wordings of the share note, the rest letter for letter; no test pinned the old words, so no pin was re-aimed |
| 3 | the curation panel's labels | CLOSED, nothing built (the chair's T-2): the labels are in the veil's file `src/domain/display/galleryVeil.js`, given to the veil's builder; the chair's signed words are below |
| 4 | the step "Share with your players"; the anchors walker's seven lines | BUILT: red first, one plant (below) |
| 5 | the Delete on a frozen save, measured first | BUILT: measured and sent by message; no rule under `supabase` must change; red first, one plant (below) |
| 6 | THE CLOSE | DONE, the last push |

### UNIT 3, RULED BY THE CHAIR (T-2), FOR THE OWNER'S LIST

The curation panel's section labels live in `CURATE_SECTIONS` of `src/domain/display/galleryVeil.js`, not in
`CurateMode.jsx` (which prints `section.label`). The file is the veil's: NOT BUILT HERE; the words go to the veil's
builder (SERVER-VEIL 33). The chair's signed words: "Engine housekeeping" reads "Checks and records"; "The generation
receipt" reads "Generation receipt" (the Versions tab's own word, no bracket); "Structural issues", "Coherence notes",
"First-survey warnings" and "Pending decrees" stand.

### UNIT 5: THE DELETE ON A FROZEN SAVE (measured first, by message; behaviour: red first, one plant)

- MEASURED, SENT TO THE CHAIR BY MESSAGE: the Library card of a plan-frozen save (`settlements/SettlementCard.jsx`)
  swapped its whole action cluster for Reactivate and Export PDF, so it had no Delete; any other inactive save showed
  Delete shut (`!active`). The delete road (`libraryDeleteHandlers.js`, the batch persist, the RPC
  `mutate_settlement_batch`) holds no frozen check on the client. THE HOSTED SIDE, READ ONLY: migration 179
  (`179_owner_confirmed_privacy_deletes.sql`) already lets an active owner erase any retained row (its delete policy
  has no `access_state` term; its batch delete is "valid for active, inactive_plan, and pending_delete rows"); the 059
  trigger asks the account's status alone. NO RULE UNDER `supabase` MUST CHANGE: built, by the chair's ruling in
  advance. Nothing written under `supabase`.
- BUILT: the card's Delete is one control (`deleteControl`), shown in the frozen branch beside Reactivate and Export
  PDF, open where the save is active or plan-frozen (`canDelete`), with the same one confirming question ("Delete
  "<name>"?", "Yes, delete permanently"). Nothing else of a frozen save changes: it still does not open, select or
  edit, and Reactivate and Export stay. An active save's Delete is unchanged; a save inactive for another reason keeps
  its Delete shut.
- RED FIRST: `libraryRowDateAndDelete` gains the case "a frozen save has the same Delete, with its one confirming
  question, and keeps Reactivate and Export", red on the base, green after. ONE PLANT: `canDelete` back to `active`
  alone reds it; taken out, the file's sha256 equal (`12bb8c01...0ec22`).
- HOLDERS BY NAME (24 files: every test naming the card, the guard, the anchors walker): 3 red, NONE MINE:
  `deepCraftKillList` 2 (borderRadius, boxShadow ceilings), red the same at `8bc00aa75` in a scratch worktree outside
  the tree; the anchors walker's one residue `simulationDrawerPresentation` 2 (another lane's). Lint of the two files 0.
- NAMED, NOT CHANGED (nothing else of a frozen save changes): the frozen row's state line "Frozen until <date>.
  Reactivate or export." does not name Delete; the chair's to word, if at all.

### UNIT 4: THE STEP "Share with your players" (behaviour: red first, one plant)

- MEASURED: on the page that makes a settlement the share controls are not mounted (the wizard's action band is
  embedded and collapses). The players' link is made from a saved settlement's own page in the Library
  (`/settlements/:id`, its "Share to Gallery" panel, then "Unlisted link"); the server makes it for a signed-in, active
  account that owns the saved row, with no tier asked; the Library opens only an active save.
- BUILT: `buildNextSteps` takes `canShareNow` (fails closed) and names one step, id `share`, label "Share with your
  players", right after the save step, with no line beside it. The coach passes it for a signed-in reader whose
  settlement is an active save of theirs (`activeSaveId` found in the library and `isSaveActive`); on that step the
  label itself is the action (a control in the heading's place) and opens the save's own page in the Library by the
  router's own `navigate('settlements', { params: { id } })`. No new road, no stored key, no new import edge (both
  imports are from modules the coach already read).
- A READING TAKEN (N-96 (b)), the chair's to overrule: "opens the sharing the app already holds" is read as opening
  the save's own Library page, where the sharing stands behind its "Share to Gallery" button; opening that panel
  itself on arrival would need a new seam in `SettlementDetail.jsx`, a file outside this unit, so it is not built.
- RED FIRST: the builder's case (`wizardNextSteps`) and the coach's case (`postGenCoach`, a signed-in owner reads it
  second and its label opens `/settlements/s1`) red on the base, green after. ONE PLANT: the frozen-save check
  dropped from the coach (`|| true`) reds "a visitor, an unsaved settlement and a frozen save are never offered the
  step"; taken out, the file's sha256 equal (`39149a9d...f9df2`).
- THE ANCHORS WALKER'S SEVEN LINES, cured by the helper `expectAbsentWithAnchor`, no ceiling raised, no row added:
  `wizardNextSteps` 4 (anchor: the save step, always named), `postGenCoach` 2 (anchor: the walk's other steps),
  `tonightPersonTag` 1 (anchor: `personTagOf(p)`, which the same file asserts present). The walker's one residue is
  `simulationDrawerPresentation` 2, another lane's, red the same at the base.
- HOLDERS BY NAME (16 files: every test naming the coach or the builder, the guard, the edge guard, the guidance and
  bottom-anchored walkers): all green.
- NAMED, NOT BUILT: a check that the account is active (the server asks it; the client holds no such flag).

### SIGNED BY THE SEAT (N-96), PLAIN LAST 4

| file | old | new | cause |
|---|---|---|---|
| `tests/components/wizardNextSteps.test.js` | 4 bare `not.toContain` (export, refine) | `expectAbsentWithAnchor`, anchored on the save step | unit 4: the anchors walker's lines (T-1 3 (d)) |
| `tests/components/postGenCoach.test.jsx` | 2 bare `not.toContain` (export, refine) | `expectAbsentWithAnchor`, anchored on the walk's other steps | the same |
| `tests/domain/tonightPersonTag.test.js` | 1 bare `not.toContain('why[p.why]')` | `expectAbsentWithAnchor`, anchored on `personTagOf(p)` | the same |
| (a reading, N-96 (b)) | "opens the sharing" | opens the save's own Library page | unit 4, above |

### HOLDERS BY NAME, UNIT 2

27 files (every test naming `ShareToGallery`, and the guard `tests/lint/appVoice.walker.test.js`): 3 red in 2 files, NONE
MINE: `playerFilesAtRest` (f) 1 and `phoneChromeFloor.census` 2, red the same by name at `8bc00aa75` (the base) in a
scratch worktree outside the tree. The guard green.

### THE CHAIR'S MESSAGE AFTER THE CLOSE (unit 4 overruled in one point; unit 5's migration named)

- UNIT 4: the press must land on the save's page WITH THE SHARING PANEL OPEN, carried by the router's own passing
  state, nothing stored, no new shape of address; the seam in `src/components/SettlementDetail.jsx` granted for that
  alone; if the router cannot carry a passing state without a new address parameter, a STOP by message, the first
  reading standing meanwhile.
- MEASURED: the router (`src/hooks/useRoute.js`) cannot. `navigate(view, opts)` takes `params`, `replace`, `search`,
  `hash`, `scroll` and always pushes `history.pushState(null, ...)`: no passing state reaches the page. Carrying one
  without a new address needs one option more in `navigate` (a `state` handed to `pushState`), a file outside the
  grant. STOP BY MESSAGE, nothing built; THE FIRST READING STANDS (the step opens the save's Library page).

### THE CHAIR'S MESSAGE OF 17:06 UTC (both open points ruled)

- POINT 1, the share step's panel open on arrival: as T-3 point 4; it waits on the chair's word on the STOP above
  (the router's `state` option). Not built.
- POINT 2, BUILT (words only, N-96 (c)): the frozen row's state line reads "Frozen until <date>. Reactivate, export or
  delete." (was "... Reactivate or export."). No test pinned the old words, so none was re-aimed; the card's
  neighbours and the guard green (24 of 24). The email template's own line ("Reactivate or export a retained
  settlement from your library") is another surface, not ruled, not touched.

### FOR THE OWNER'S CHECKLIST, PLAIN LAST 4 (by the repository alone; nothing hosted was touched)

- THE DELETE ON A FROZEN SAVE (unit 5) RESTS ON MIGRATION `supabase/migrations/179_owner_confirmed_privacy_deletes.sql`
  (its delete policy "Users delete active own settlements" without the `access_state` term, and the batch delete of
  `mutate_settlement_batch` that admits `inactive_plan` rows). The Delete is not deployed before that migration is
  applied: without it the server answers a frozen save's delete with zero rows and the Library reports the delete as
  failed.

### FOR THE JOINER, PLAIN LAST 4

| file | hunk |
|---|---|
| `src/components/ShareToGallery.jsx` | unit 2: the checkbox's sentence |
| `src/components/generate/nextSteps.js`, `src/components/PostGenCoach.jsx` | unit 4: the share step, its gate and its action |
| `tests/components/wizardNextSteps.test.js`, `tests/components/postGenCoach.test.jsx`, `tests/domain/tonightPersonTag.test.js` | unit 4: the new cases; the seven anchored lines |
| `src/components/settlements/SettlementCard.jsx`, `tests/components/libraryRowDateAndDelete.test.jsx` | unit 5: the frozen save's Delete |

No stored picture, sample page, golden or figure is known to redden by these changes; none was taken.

### THE CLOSE OF PLAIN LAST 4 (written 16:45 UTC on 2026-12-14)

- BUILT, each pushed: unit 1 `8bc00aa75`; unit 2 `0976e2f35`; unit 4 `49006ddc7`; unit 5 `052c17a1b`; this close, the
  push after it. Unit 3 CLOSED with nothing built (the chair's T-2 point 6: the veil's file, given to SERVER-VEIL 33).
- FOR THE CHAIR'S SIGNING: none owed (SIGNED BY THE SEAT above, for the chair's one read at the close).
- FOR THE OWNER'S SIGNING: none (no figure, size, golden or picture taken). OLD-NEW.md holds every visible line, old
  beside new: the checkbox's sentence; the step "Share with your players"; the frozen save's Delete; the curation
  panel's two labels as signed (built on the veil's lane).
- THE GUARD: `tests/lint/appVoice.walker.test.js` green at every push; its register untouched (no row added, none
  left).
- REDS SEEN, NONE MINE, each red the same at the base: `playerFilesAtRest` (f) 1, `phoneChromeFloor.census` 2,
  `deepCraftKillList` 2 (borderRadius, boxShadow), the anchors walker's `simulationDrawerPresentation` 2.
- WHAT WAS NOT BUILT, BY ROW: the share step opens the save's Library page and not its share panel itself (a reading
  taken, N-96 (b): the panel's own opening would need a seam in `SettlementDetail.jsx`, outside the unit); the
  client holds no check that the account is active (the server asks it); the frozen row's state line ("Frozen until
  <date>. Reactivate or export.") does not name Delete; the curation panel's labels (the veil's lane).

### RESUME PLAN, PLAIN LAST 4 (for a successor on another account, from this file alone)

1. A full clone; `npm ci`; read on the record (`lane/chair-2026-11-08`) `docs/chair/2026-12-14/twentieth/COMMON-TWENTIETH.md`,
   `prompts/START-PLAIN-LAST-4.txt` beside it with what it takes by pointer, and `CHAIR-HANDOFF-TWENTIETH.md` from T-1
   on; then this part of this file and OLD-NEW.md.
2. The lane's tip is the base; its reds are those under THE CLOSE above (each another lane's).
3. EVERY UNIT OF THIS SEAT IS BUILT OR CLOSED AND PUSHED, THE CLOSE WITH THEM, BUT ONE, OWED TO A SUCCESSOR (the chair's
   message after 17:02 UTC on 2026-12-14; not begun here, by its point 2: the seat stood at its line):
   THE SHARE STEP LANDS WITH THE SHARING PANEL OPEN (T-3 point 4), RULED WORD FOR WORD:
   "1. GRANTED: ONE OPTION IN `src/hooks/useRoute.js :: navigate`, a `state` handed to `history.pushState`, DEFAULT
   NULL, the address unchanged, every other caller as today. Red first there too: one case that a call without the
   option hands null as today, one that a call with it hands the state. No other line of that file moves. The rest as
   you worded it: the coach's share action passes the state that names the sharing panel; `SettlementDetail.jsx` starts
   `shareOpen` from `window.history.state` on mount; nothing stored; red first (the step's press lands with the panel
   open; a plain visit lands with it closed); one plant; the holders of the three files by name."
   The seam in `src/components/SettlementDetail.jsx` is granted for this alone (T-3 point 4 (b)). The coach's action is
   in `src/components/PostGenCoach.jsx` (`actions.share`, which today calls `navigate('settlements', { params: { id:
   activeSaveId } })`). The panel is the `shareOpen` state of `SettlementDetail.jsx` (it starts `false`). Then OLD-NEW's
   note under the share step changes from "Not built yet" to built, and the seat closes again.
4. THE FROZEN ROW'S LINE of the chair's 17:06 message ("Frozen until <date>. Reactivate, export or delete.") IS BUILT
   AND PUSHED (`cd96627f7`): nothing owed there.

## PLAIN LAST 3 (the successor by pointer of PLAIN LAST 2; this part is newer than everything below it)

Seated 11:32 UTC on 2026-12-14 by the nineteenth chair (`session_01FbPLbd8Yzbwhf42pzargjB`). Start file
`docs/chair/2026-12-13/nineteenth/prompts/START-PLAIN-LAST-3.txt` on the record at `ac6412a944ea`, sha256
`e24ec1f1...990c`, matched. Base: the lane's tip `b478e693a86abe7d4d139c9f75fc91f2ddf4d39a` (PLAIN LAST 2's close), read
by name and equal to the checkout. Its reds are PLAIN LAST 2's (N-96 (d)). The seating message's points (i) to (v),
written by the chair at 11:32 UTC, are newer than the start file and set the order: (iv) and (ii) in one small commit;
sections 4 and 5; section 3 as (iii) rules it; then ruling (b) (the share's sentences).

| unit | what | state |
|---|---|---|
| 1 | THE BASE | DONE 11:43 UTC: `npm ci` 0; the three push gates 0 (strict 1113 of 1113, lint 0 errors 40 warnings, the base's) |
| (iv)+(ii) | the walker's manifest entry; the account preference's line; Quick start's two words of the chair | BUILT, pushed `c129abd43` |
| 11:53 | the chair's message: the stop's two rows SIGNED; merge 39's rows of this lane (the anchors walker, the census) | BUILT, `995ac09a7` |
| section 4 | Reference | BUILT, `32553d2d3` |
| section 5 | Frequently asked questions | BUILT, `32553d2d3` (with section 4: one file holds both) |
| section 3 | The living world, hidden whole behind its shut door, its anchor unpublished (seating (iii)) | BUILT, pushed `0afc54dd7` |
| (b) | the share's sentences in the chair's signed words | BUILT, pushed `2eb8f3b5c` |
| 7 | THE CLOSE | DONE, the last push |

### (iv) AND (ii): ONE SMALL COMMIT

- (iv) THE MANIFEST: `tests/lint/appVoice.walker.test.js` had no entry in `scripts/mutation-coverage-manifest.json`
  (the manifest's totality case red on it at the base, with two other files not this lane's). ADDED in the form the
  manifest's newest entries have: `kind: 'rationale'`, the reason inline (the walker's five plants run in memory beside
  their cured twins on every run; a sweep plant's revert is the forbidden checkout). The totality case now names only
  the two files not this lane's (`houseNameCallers.scan`, `doorFormsWithheld`).
- (iv) THE ACCOUNT PREFERENCE: its description "Pre-check the narrated prose pass on the forge." GOES (the label says
  it). The line it raised in the walkers of presumed things leaves with it: `presumedThings.walker` arm 1's fresh list
  and `presumptionClasses.walker`'s new-line list no longer name it. No row added anywhere.
- (ii) QUICK START: step 5 reads "Before the session, read Overview, NPCs and Power. At the table, press Open Tonight."
  The button's printed label read first: `TONIGHT_COPY.open` is "Open Tonight" (`src/domain/summary/tonightSheet.js`),
  printed on Overview behind the `tableView` flag, which is on by default (`src/lib/flagRegistry.js`). The Constraint
  sentence's brackets lose "neighbours"; its house-voice twin loses "the temper of its neighbours" by the same reason (no
  control sets a neighbour before a forge): a reading, listed (N-96 (b)).
- THIS LANE'S OWN DEBT FOUND AND CURED: the Guide's first two sections (PLAIN LAST 2) left 8 rows of
  `tests/lint/presumedThings.widened.register.json` stale (lines of the old Guide that are gone), red in
  `presumedThings.walker`'s "no stale row". Removed through the register's own door
  (`node scripts/presumed-things-door.mjs --shrink`: "removed 8 stale rows"), the register only shrinking. Green after.
- A STOP ON TWO ROWS (sent 11:52 UTC): the same walker's arm 1 reds on two lines PLAIN LAST 2's Quick start added,
  each a control's printed label: "Forge a draft" (read as the smith) and "Save to Library" (read as the library house).
  SIGNED BY THE CHAIR at 11:54 UTC, these two lines alone; built below.
- HOLDERS BY NAME (31 files: every test reading the Guide's two files or the account's section, the four walkers named
  above): green but `deepCraftKillList` 2 (the base's), `mutationCoverageManifest` 1 and `presumptionClasses.walker` 1
  (each only other lanes' files now), `presumedThings.walker` 1 (the compendium's made file and three tabs, other lanes';
  and the two rows of the stop above).

### THE CHAIR'S MESSAGE OF 11:54 UTC (the stop ruled; merge 39's rows of this lane)

- THE TWO ROWS, SIGNED BY THE CHAIR: banked BY HAND in `tests/lint/presumedThings.widened.register.json` (the door's
  `--bank` refuses a line not at the widening's base, as its rows `after-base: *` were banked by hand before), each under
  a reason of its own in the chair's words: `after-base: guide-label-forge` ("Forge a draft", smith, `476fc65f72a0e16b`)
  and `after-base: guide-label-library` ("Save to Library", house: library, `d8e0a9cad5af7690`), the hashes the door's
  `--check` printed. The door's check then names nothing in the Guide.
- MERGE 39 (a), THE ANCHORS WALKER (`negativeAssertionAnchor.walker`): the absence pins PLAIN LAST 2 re-aimed for the cut
  Tip were bare negatives: `handbookClaimsParity` 5 bare at a ceiling of 2, `howToUseLivingWorld` 3 at 2. CURED, the
  ceilings unmoved: the three new ones in `handbookClaimsParity` and the one in `howToUseLivingWorld` go through
  `expectAbsentWithAnchor`, anchored on the sentence that stands in the Tip's place ("A link adds each settlement to the
  other" in the source; "gives both npc contacts and conflicts that suit the relationship type" rendered). Both files
  now at their ceilings (2 and 2); the walker names neither (its other rows are other lanes' files).
- MERGE 39 (b): the two rows above, and the eight stale rows (first push).
- MERGE 39 (c), THE SAMENESS CENSUS (`scripts/census/sameness-census.register.json`, three slots whose stored sentence is
  "Judged at the first survey; not re-run since."): NOT MOVED, LISTED FOR THE JOIN'S ONE SIGNING. The census's walker is
  green as it stands; the stored sentence is read only by the census's own render (`node scripts/sameness-census.mjs
  --check`, about 900 forges), its file is never edited by hand, and its `--write` would move every slot the tree moved,
  not this one alone. Explained whole by PLAIN LAST 2's unit B row 19 (the caption now "Judged at the first survey.").

### SECTION 4, REFERENCE (words, and two things through shut doors: red first, one plant)

- READ IN THE CODE: the Compendium's tab labels (`CompendiumPanel.jsx`), "More actions", "Pending edits", "Has
  neighbours", "In crisis", "Books and export", "Manage gallery", "Session Mode", "Sign out everywhere", "Save &
  verify", "Customer Support", "Subscription": each printed today.
- "Every catalog the engine uses is in the Compendium. Go straight to a section:" is "Every catalog the simulator uses is
  in the Compendium." (row 30's rule; the second sentence spoke of the list below it). Its register row left
  `tests/lint/appVoice.register.json`; CEILING 23 to 22, CEILING_LINES 24 to 23.
- THE LIBRARY'S "CAMPAIGNS" ROW CUT: Power user's "Campaigns and names" says it once; its "arrow button" and "folder
  header" were parts of the screen. `aboutCurrent`'s pin whose anchor was that row's "Library tab" re-aimed to "In the
  Library" (Quick start's step 7), both forms (SIGNED).
- WHILE A DOOR IS SHUT THE GUIDE HOLDS NO STEP THROUGH IT (5 (e), N-138 (a)): the paragraph that sends a reader to My
  Custom Content is drawn only while that door is open (its words as they were, the name a link again); the group "The
  Realm's map" is drawn only while the Realm is open (its rows as they were), each by `doorClosed`, the doors' one
  record. RED FIRST: `doorsGuideHowToUse` re-aimed (SIGNED): shut, the paragraph's words and the group's heading absent
  (anchored), marks 6 to 4 and, custom content opened alone, 5 to 4; opened, the group's heading prints. RED on the base,
  3 of 4. GREEN on the cure. PLANT: both gates opened (`true &&`, `false ?`): the two shut cases RED on the exclusion;
  taken out, sha256 equal.
- KEPT, read and true: the Navigation rows, the DM Screen row (its door-aware form), the dossier's tabs, Search and
  filters, Canonize, Import, the share entry (NOT TOUCHED, (f)), Gallery listing, Reports, Export PDF, Session Mode, the
  Account page's rows.

### SECTION 5, FREQUENTLY ASKED QUESTIONS (words; the keys are the Account page's FAQ too)

- READ: "Subscription", "Manage subscription", "Customer Support", "Founders' Hall", "Share to Gallery", "Export to
  gallery" printed today; the faster models' lower price is `FAST_AI_COSTS` (`src/config/pricing.js`).
- "Does SettlementForge use AI ...": "the simulation" and "the raw output" take the chair's words for the same thing in
  ruling (b) 3 ("the settlement as simulated"); "the LLM" (the machinery's own name) is "the AI".
- CUT: the closing line "Customer Support is on your Account page." (said in the refund answer and in the Reference's
  "Customer Support" row).
- NOT TOUCHED: "Is my settlement private when I save it?" (a sentence of what a share shows, (f)); the prices and the
  refund's terms (promises read, kept).
- HOLDERS BY NAME (32 files: every test reading the Guide's files or the FAQ's keys, the four walkers, the anchors walker,
  the two re-anchored files): green but `deepCraftKillList` 2 (the base's), `mutationCoverageManifest` 1,
  `presumptionClasses.walker` 1, `presumedThings.walker` 1 (arm 1: the compendium's made file and three tabs) and
  `negativeAssertionAnchor.walker` 1 (house names' and the plain dossier's files): each now names only other lanes' files.

### SECTION 3, THE LIVING WORLD (behaviour, the seating message's (iii), SIGNED BY THE CHAIR: red first, one plant)

- THE ONE QUESTION: `isPublished(id)` in `src/lib/aboutMapping.js`, the About manifest's own module: a unit may name the
  door its whole section stands behind (`door`, a new optional field; only `living` names one, `DOOR.REALM`), and its
  anchor is published only while that door is open, read from `doorClosed` (the doors' one record,
  `src/lib/underDevelopment.js`, a leaf). `publishedUnitsForView(view)` is the list of published anchors. The manifest
  `ABOUT_UNITS` stays whole (the split's totality pins and the blurb table read it unchanged).
- READERS: the Guide's index reads `publishedUnitsForView` (the line goes with the section); the section is drawn under
  `isPublished('living')`, its block mark gone (it marked a section now never drawn shut); `destinationForLegacyTab`, the
  one writer of a link from another address to a Guide anchor (`/how-to?tab=living`, via `routes.js`), sends an
  unpublished anchor to its page's top. No other page links to `#the-living-world` (searched `src`).
- THE EDGE GUARD: `aboutMapping.js` (read by `routes.js`, the first page) now imports `underDevelopment.js`, a leaf that
  imports nothing; `tests/architecture/engineCoreLazyEdge.test.js` by name: GREEN (3 of 3). No other import moved.
- RED FIRST: `doorsGuideHowToUse`, a new case (shut: no `#the-living-world`, no h2, no index link, all anchored;
  `isPublished('living')` false; the legacy link to the Guide's top, `power`'s kept) and the opened case (all return, the
  section's canon sentence with it); marks 4 to 1 (the Navigation's Realm line alone). RED on the base, 4 of 5. GREEN on
  the cure. PLANT: `isPublished` made to ignore the door (`true ||`): the three shut cases RED; taken out, sha256 equal.
- `aboutSplit` (SIGNED BY THE CHAIR, (iii)): the pin that every published anchor renders keeps its assertion letter for
  letter, its loop reading `isPublished`; the DOM pins (the index's list, its count, its labels, the scroll margins on
  each and across both pages) read `publishedUnitsForView`; the legacy link's pin expects the page's top for an
  unpublished anchor; the canon sentence's pin expects the section absent while shut (asserted with the door opened in
  `doorsGuideHowToUse`). `guideGrammar` arm 3 and `howToUseLivingWorld`'s two (the heading by the door; the section's
  content read from `LivingWorldTab` itself, which the Guide mounts as it stands) re-aimed the same way (SIGNED, N-96).
- HOLDERS BY NAME (34 files: section 5's, every test naming the About manifest, the living world's component or its
  anchor, the edge guard): green but the same other lanes' and base's reds as section 5's list.
- NOT REWRITTEN, by the ruling: the section's words and its index line stand behind the door as they were (the index's
  "The premium layer" with them); they are read when the Realm opens.

### RULING (b): THE SHARE'S SENTENCES (words, the chair's signed words; no red first, N-96 (c))

- BUILT letter for letter as signed: the players' link page (`PartyLinkView.jsx`) and its twin in the look's sample
  registry (`organic/samples/look/registry.jsx`); the unlisted bar (`gallery/UnlistedShareBar.jsx`, the sentences
  before it standing); Share to Gallery's visibility note, both branches ("Visitors see the narrated prose"; "The
  gallery shows the <strong>settlement as simulated</strong>.", the bold kept where it stood, the rest of each sentence
  letter for letter); the import's warning WHOLE but "as the server sends it" (`ShareToGallery.jsx`); the live mode's
  line (`gallery/ManageGallery.jsx`).
- THE REGISTER: the import's warning no longer names the machinery, so it is CURED, not re-keyed: its row left
  `tests/lint/appVoice.register.json`; CEILING 22 to 21, CEILING_LINES 23 to 22.
- PINS RE-AIMED to exactly the signed words (SIGNED): `shareHiddenHousesNotice` (the bar's sentence),
  `galleryPostingFree` (the import's warning).
- STAND, NOT TOUCHED: "Update open pages live. Players with the link open see your changes within a few seconds."; the
  copy's `hidingIsNotProtection`; `MapShareEditor.jsx`; `CurateMode.jsx` (the veil's lane).
- NAMED, NOT BUILT (the ruling named the line near 258 alone): Share to Gallery's opt-in checkbox, near line 467, still
  reads "Publish the AI-narrated version instead of the raw simulation. Viewers see your refined prose; ...": the same
  two words of the machinery and "Viewers", for the chair's word.
- (c) NAMED FOR THE SEAT THAT FOLLOWS THE VEIL'S JOINING, NOT BUILT: the curation panel's section labels that name the
  machinery ("Engine housekeeping" and the rows under it), in a file the veil's lane holds.
- A STORED SAMPLE PAGE that may redden (the look's players' face holds the old sentence): FOR THE JOIN'S ONE TAKING, not
  taken.
- HOLDERS BY NAME (52 files: every test naming a changed file, the guard and its neighbours): 20 red, NONE MINE: 17 red
  the same by name at `0afc54dd7` (the tip before this commit) in a scratch worktree outside the tree, since removed
  (`voiceMechanics` 2, `organicHousesTowns` 2, `organicPeopleTowns` 2, `phoneChromeFloor.census` 2, `styleLaw.walker` 1,
  `playerFilesAtRest` 1, `dossierBarLive` 7); the other three (`negativeAssertionAnchor`, `presumedThings` arm 1,
  `presumptionClasses`) name only other lanes' files. No import under `src` moved.

### SIGNED BY THE SEAT (N-96), PLAIN LAST 3

| file | old | new | cause |
|---|---|---|---|
| `scripts/mutation-coverage-manifest.json` | no entry for `tests/lint/appVoice.walker.test.js` | one `rationale` entry | the chair's (iv), N-96 (a) |
| `tests/lint/presumedThings.widened.register.json` | 8 rows of the old Guide's lines | (rows out, by the door's `--shrink`) | the lines are gone (PLAIN LAST 2's sections 1 and 2) |
| (a reading, N-96 (b)) | the Constraint sentence loses "neighbours" | its house-voice twin loses "the temper of its neighbours" too | the same reason, the same sentence in the other voice |
| `tests/components/handbookClaimsParity.test.js`, `tests/ui/howToUseLivingWorld.test.jsx` | four bare `not.toMatch` / `not.toContain` of the cut Tip | `expectAbsentWithAnchor`, anchored on the sentence in its place | merge 39 (a): the anchors walker's ceilings held |
| `tests/lint/appVoice.register.json`, `tests/lint/appVoice.walker.test.js` | the Reference's row; CEILING 23, CEILING_LINES 24 | (row out); 22, 23 | section 4: the line cured |
| `tests/components/doorsGuideHowToUse.test.jsx` | custom content as plain words with a mark; the Realm's map heading with its mark; marks 6 and 5 | both absent while shut (anchored); 4 and 4; the group returns when opened | section 4: 5 (e) |
| `tests/components/aboutCurrent.test.jsx` | anchors `${library} tab` / `{LIBRARY} tab` | `In the ${library}` / `In the {LIBRARY}` | section 4: the Campaigns row left |
| `tests/components/guideGrammar.test.jsx`, `tests/ui/howToUseLivingWorld.test.jsx` | arm 3 over every manifest unit; the living world's heading and content read from the Guide | arm 3 over the published units; the heading by the door; the content from `LivingWorldTab` | section 3: (iii) |
| `tests/lint/appVoice.register.json`, `tests/lint/appVoice.walker.test.js` | the import's warning's row; CEILING 22, CEILING_LINES 23 | (row out); 21, 22 | ruling (b): the line cured |
| `tests/components/gallery/shareHiddenHousesNotice.test.jsx`, `tests/components/galleryPostingFree.test.jsx` | the old sentences | the chair's signed words | ruling (b) |
| (a reading, N-96 (b)) | sections 4 and 5 each pushed alone | one commit, with the 11:54 rows in a commit of their own, one push | one file holds both sections' lines; the owner's line near |

### FOR THE JOINER, PLAIN LAST 3

| file | hunk |
|---|---|
| `scripts/mutation-coverage-manifest.json` | one entry (iv) |
| `src/components/account/AccountPreferencesSection.jsx` | one description gone (iv) |
| `src/components/HowToUse.jsx`, `src/components/howto/HandbookVoiced.jsx` | Quick start step 5; the Constraint sentence in both voices (ii) |
| `tests/lint/presumedThings.widened.register.json` | 8 stale rows out; two rows banked (the chair's 11:54 signing) |
| `tests/components/handbookClaimsParity.test.js`, `tests/ui/howToUseLivingWorld.test.jsx` | anchored negatives (merge 39 (a)) |
| `src/components/HowToUse.jsx`, `src/copy/en.js`, `tests/lint/appVoice.register.json`, `tests/lint/appVoice.walker.test.js`, `tests/components/doorsGuideHowToUse.test.jsx`, `tests/components/aboutCurrent.test.jsx` | sections 4 and 5 |
| `src/lib/aboutMapping.js`, `src/components/HowToUse.jsx`, `tests/components/doorsGuideHowToUse.test.jsx`, `tests/components/aboutSplit.test.jsx`, `tests/components/guideGrammar.test.jsx`, `tests/ui/howToUseLivingWorld.test.jsx` | section 3 |
| `src/components/PartyLinkView.jsx`, `src/components/organic/samples/look/registry.jsx`, `src/components/gallery/UnlistedShareBar.jsx`, `src/components/ShareToGallery.jsx`, `src/components/gallery/ManageGallery.jsx`, `tests/lint/appVoice.register.json`, `tests/lint/appVoice.walker.test.js`, the two pins | ruling (b) |

### THE CLOSE OF PLAIN LAST 3 (written 12:30 UTC on 2026-12-14, near my line by my own estimate)

- BUILT, every unit of my order, each pushed: (iv) and (ii) `c129abd43`; the chair's message on the stop and merge 39's
  rows `995ac09a7`; sections 4 and 5 `32553d2d3`; section 3 `0afc54dd7`; ruling (b) `2eb8f3b5c`; this close, the push
  after it. The chair read the first two pushes and they stand (N-139 point 4 (b) on the record).
- A LABEL CORRECTED BY THE CHAIR (its rule 29): its message signing the two rows bore "11:54 UTC" and was sent at 11:53.
  The two reasons banked in `tests/lint/presumedThings.widened.register.json` quote the message's own label; no ruling
  changes by it.
- THE GUARD AS IT STANDS: `tests/lint/appVoice.register.json` 21 rows, 22 lines; the walker's CEILING 21 and
  CEILING_LINES 22. No Guide line remains in it.
- FOR THE CHAIR'S SIGNING: none owed. FOR THE OWNER'S SIGNING: none (no figure, size, golden or picture taken).
- FOR THE JOIN'S ONE TAKING, NOT TAKEN: the sameness census's three slots of "Judged at the first survey" (held by the
  chair, N-139 point 4 (c)); any stored sample page of the look's players' face (ruling (b) 1's twin); `dossierWordsHold`'s
  rows (the chair's message of 11:53: the join's).
- WHAT WAS NOT BUILT, BY ROW: the opt-in checkbox's line in Share to Gallery ("... instead of the raw simulation. Viewers
  see your refined prose; ..."), not named by ruling (b): for the chair's word. The curation panel's labels that name
  the machinery ("Engine housekeeping"): the veil's lane's file, for the seat after its joining (ruling (c)). The words of
  the living world's section and its index line ("The premium layer: ...") stand unread behind the Realm's door, by
  ruling (iii); they are read when that door opens.

### RESUME PLAN, PLAIN LAST 3 (for a successor on another account, from this file alone)

1. A full clone; `npm ci`; read COMMON (`docs/chair/2026-12-13/nineteenth/COMMON-NINETEENTH.md` on the record
   `lane/chair-2026-11-08`), `prompts/START-PLAIN-LAST-3.txt` there with what it takes by pointer, the chair's entries
   from N-136 on that name PLAIN LAST or this lane, this part of this file and OLD-NEW.md.
2. The lane's tip is the base; its reds are those named under section 5's HOLDERS above (each other lanes').
3. EVERY UNIT OF THIS SEAT IS BUILT AND PUSHED, THE CLOSE WITH THEM. A successor starts from what the chair sends next.
   NAMED, NOT BUILT, each for the chair's word: the opt-in checkbox's line under ruling (b); the curation panel's labels
   (ruling (c), after the veil's joining); the living world's words when the Realm opens. (Section 3 as built: The living
   world, as the seating message's point (iii) rules it (hidden whole while the Realm is shut, by the doors' one
   record, with its index line; its anchor unpublished while shut: the list of published anchors reads the doors'
   record; `aboutSplit`'s pin keeps its assertion letter for letter; a link to the anchor from another page drawn on the
   same condition; red first, one plant).
4. FOR THE JOIN'S ONE SIGNING: the sameness census's three slots of "Judged at the first survey" (above).

## PLAIN LAST 2 (the successor by pointer; this part is newer than everything below it)

Seated 10:40 UTC on 2026-12-14 by the nineteenth chair (`session_01FbPLbd8Yzbwhf42pzargjB`). Start file
`docs/chair/2026-12-13/nineteenth/prompts/START-PLAIN-LAST-2.txt` on the record at `8295c52cab58`, sha256
`1fe4a5c1...6a09`, matched. Base: the lane's tip `7f5cda600c181d44a3320a8e22914be812404313` (PLAIN LAST 1's close), read
by name and equal to the checkout. Its reds are PLAIN LAST 1's (N-96 (d)).

| unit | what | state |
|---|---|---|
| 1 | THE BASE | DONE 10:44 UTC: `npm ci` 0; the three push gates 0 (types 167 of 167, strict 1113 of 1113, lint 0 errors 40 warnings, the base's) |
| A | THE HELPS OF THE PAGE THAT MAKES A SETTLEMENT (the first screens' rows 3, 4, 11) | BUILT, pushed `fe73909eb8` |
| B | THE WORDS THE FIRST SCREENS' READER FOUND (rows 6, 7, 10, 13; and rows 18 to 21 by the seating message) | BUILT, pushed `a2dd0893a5`; ROW 21 BUILT after the chair's signing (11:20 UTC), the close's push |
| C | THE GUIDE'S OWN REWRITE, by sections, with the first screens' rows 24 and 30 (the chair's message of 10:58 UTC; N-136 2 (b), (h)) | SECTION 1, QUICK START: BUILT, pushed `b9d80ce2c8`. SECTION 2, POWER USER: BUILT, pushed `da572caadd`, but ONE TIP, A STOP ON ITS ROW ALONE. Sections 3 to 5 LEFT, by name below |

### UNIT A: THE HELPS (words; red first released, N-96 (c); the baseline's one taking signed by the chair, N-135 2 (e))

- READ AGAINST ITS CONTROL, EACH: six helps (`guidance.compendium.*` in `src/copy/en.js`), worn by `ConfigurationPanel.jsx`'s
  `Lbl topic`. Titles now the control's label letter for letter ("Size", "Trade Route", "Terrain", "Cultural tradition",
  "Regional Threat", "Magic in the World?"); each body two sentences at most; no option the control does not offer (the
  threat's "Plagued" and the magic's four levels gone; no "frontier" terrain); no raw key, no "=" or "≠". The words are
  the chair's for Size, Cultural tradition and Magic, the draft's for Trade Route, Terrain and Regional Threat (OLD-NEW).
- AGE: its "?" is a topic the registry does not know, so it printed "More about settlement-age in the Compendium." (a raw
  key). The cheaper honest cure (N-96 (b)): the one line names the field by the label it prints ("More about Age in the
  Compendium."), `name || topic` in `HelpPopover.jsx`. Drawn without a name (the baseline's arm) nothing moves.
- THE CASE: `tests/copy/sectionHelp.test.js`, one case more: for each `<Lbl topic="x">Label</Lbl>` of the panel whose help
  the registry knows, the title equals the label, the body holds two sentences at most, no quoted raw key and no "=" or
  "≠"; anti-vacuity, six read. RED on the base's helps (five of six wrong: four titles, five bodies over two sentences,
  four with a sign or a raw key); GREEN after.
- THE BASELINE `tests/components/helpPopoverName.base.json`, TAKEN ONCE (signed by the chair, N-135 2 (e)), through the
  test's own draw code (a scratch test, never committed, deleted after): 10 lines moved of 16, the six helps' "open" and
  the "closed" of the four whose title changed (the mark is spoken by its title when no name is handed). Each moved line
  compared by script with the title, the text and the spoken title masked: EQUAL. Age and the unknown topic: byte-equal.
  Nothing else moved.
- HOLDERS BY NAME (18 files: the pills, the baseline's test, the guard `appVoice.walker`, `copyKeyResolution.walker`,
  `guidanceOrigin.walker`, `createBasicCensus`, `createFormFrame`, `magicOneAnswer`, `layeredConfigurationPanel`, the
  Compendium's threat, world inputs, faith and power extras, `copyCorruption`, `vocabularyTotality.walker`,
  `safetySeverity`, `voiceMechanics`, `styleLaw.walker`): green but the base's three by name and body (`voiceMechanics` 2,
  the two sample files' JSX debt; `styleLaw.walker` 1, the two dead allowances of `the-engine`). No import under `src`
  moved.

### UNIT B: THE WORDS THE FIRST SCREENS' READER FOUND (N-134 point 2; rows 18 to 21 by the chair's seating message)

- ROW 6, "from hamlet to metropolis" (found by my own search, `src` whole): three lines of `src/copy/en.js` (the pricing
  page's Wanderer feature, the variant's tagline and its feature) and one of the look's sample data
  (`samples/fixtures.js`). The chair's fourth line of the copy was `authBlurb.freeBody`, gone with PLAIN LAST 1. Each now
  "from thorpe to metropolis". A code comment in `src/data/institutionLadders.js` is not printed: not touched.
- ROW 7, the landing's "Narrate" refusal: heading and door kept; body "Forge a settlement first.".
- ROW 10, the landing's Realm paragraph: "a record the engine wrote" to "a record the simulator wrote"; its register row
  left `tests/lint/appVoice.register.json`; the walker's CEILING 29 to 28 and CEILING_LINES 30 to 29.
- ROW 13, the note under the create page's headline: "Without an account, settlements are capped at town size." and the
  link "Sign in" after it, the stray full stop after the link gone (`HomeHero.jsx`).
- ROW 18, the Session Ledger (BEHAVIOUR: red first, one plant): the panel reads the save's owner key already (no new
  store reader), so it tells a SAVED settlement from an unsaved one, but NOT a visitor from a signed-in reader with an
  unsaved draft (it reads no account). So, as the ruling allows: THE LINE IS SHOWN ONLY WHERE IT IS TRUE, on a saved
  draft ("Canonize this settlement to write a chronicle line.", its words unchanged); an unsaved draft shows no line
  under the disabled "Record it". Two cases in `tests/components/tableLedgerPanel.test.jsx`: GREEN on the cure; PLANT,
  the base's form (`incidentNeedsCanon && (` without the save's test): the unsaved case RED; taken out, sha256 equal.
  OPTIONAL FOLLOW-UP, named, not built: the two unsaved readers' lines ("Sign in ..." / "Save ...") need the account's
  reader in the panel.
- ROW 19, the Outlook: "Judged at the first survey." on the tab AND on its printed twin (`ViabilityAssessment.jsx`: the
  holder of their parity, `g5FirstSurveyPdfTwins`, asks the same words). Pins re-aimed (SIGNED BY THE SEAT).
- ROW 20, the Magic tab's heading "ENVELOPE": "Standing". READ FIRST: the heading stands over SIX rows (Availability,
  Legality, Institutional control, Service cost, Risk, Religious acceptance), so "Access and law" would name three of
  six; "Standing" (how magic stands in the place) names the whole. A word of mine, listed (N-96 (b)).
- ROW 21, AI NOTES: STOPPED at 11:05 UTC (the reader's quote had elided "including shared narration if you publish it;
  otherwise it stays DM-private", a sentence on what a share shows); SIGNED BY THE CHAIR at 11:20 UTC as proposed, the
  share's clause letter for letter; BUILT in the close's push (`NotesTab.jsx`). Its pin in
  `tests/edgeFunctions/contracts.test.js` re-aimed (SIGNED). Holders (the four tests naming `NotesTab`, the contracts,
  the guard): green but `dossierDeviceCeilings` 1, the base's. The frozen sample towns `city.town.json` and
  `thorp.town.json` hold the old sentence: FOR THE JOIN'S ONE TAKING, not taken.
- HOLDERS BY NAME (115 files: every test naming a changed file, the pricing and landing copy tests, the guard and its
  neighbours; 2006 cases): 20 red, ONE MINE, re-aimed (`landingNarrateRefusal`, the ruled sentence) and green on its
  rerun. The other 19 are red BY THE SAME NAMES at `fe73909eb8` in a scratch worktree (`magicMeasuresApart` 1,
  `phoneChromeFloor.census` 2, `voiceMechanics` 2, `deepCraftKillList` 2, `dossierDeviceCeilings` 1,
  `houseNameCallers.scan` 1, `presumedThings.walker` 1, `presumptionClasses.walker` 1, `ruinFilterRoster.walker` 2,
  `sovereigntyLightingContract.walker` 2, `styleLaw.walker` 1, `styleShorthandLonghand.walker` 1, `soakProseRepetition`
  1, `dossierWordsHold` 1), with the same bodies but ONE: `dossierWordsHold`, a stored record of every tab's words, 836
  rows at the base, 956 here: the 124 new rows are all the Magic tab (39) and the Outlook (54) on every page state, the
  two rows this unit re-worded (4 base rows fell away). FOR THE JOIN'S ONE TAKING, not taken by me. No import under
  `src` moved.

### UNIT C, SECTION 1: QUICK START (words; one sitting; `HowToUse.jsx` QuickStart, `howto/HandbookVoiced.jsx`, the nav's line)

- THE STEPS, one act a line, each control by the label the app prints today, read in the code: "Create" (the route's nav
  label), "Basic" / "Advanced" (`generate/ModeSelector.jsx`), "Size", "Trade Route", "Terrain" (`ConfigurationPanel.jsx`),
  "Forge a draft" (`GenerateWizard.jsx`), "Save to Library" (`generate/SaveToLibraryButton.jsx`), "Export PDF"
  (`settlements/SettlementCard.jsx`), "Polish with AI" (`ai.polishCta`), the Advanced step "Institutions"
  (`generate/LayeredConfigurationPanel.jsx`), the Compendium's "Institutions" tab, the dossier's tabs Overview, NPCs,
  Power, Daily Life. Old names gone: "mode", "tier", "Generate", "Export", "the purple button".
- ROW 24 (the chair's message, N-136 2 (b)): CUT, nothing in their place: the plain essay's paragraph on the "Narrative AI
  Prompt" export, its voiced twin, and step 6's "or copy the Narrative AI Prompt for any AI assistant". The tree builds no
  such control (searched: no file outside the Guide's two names it). Sections 2 to 5 hold two more ("Narrative AI
  Prompt and Map AI Prompt exports", Power user step 4): OWED with section 2.
- ROW 30 and the guard: "A generator that keeps a world inside your bounds." (plain and voiced) gone with its title line;
  "what the engine already holds" is "what the simulator already holds". Three register rows left
  (`tests/lint/appVoice.register.json`); CEILING 28 to 25, CEILING_LINES 29 to 26.
- CUT AS (b) RULES: a reassurance and a sentence on the screen (the Tip "You don't need to read every section ..."; its one
  instruction, which tabs are for the table, is step 5); the comparison with rolling tables or a list (plain and voiced:
  selling outside its homes); "sixty-second" in the nav's line (a forecast).
- KEPT, a pin holds each and each is still true: "Your first settlement", "Why it works this way", "The town is
  simulated, so each piece explains the others.", "Every institution, NPC secret", "A struggling frontier town ..."
  (the flagship claim `flagshipCoherence` forges), the voiced "Every institution, every guarded secret" and "A hungry
  frontier town". The forced-institution aside became a Tip of one line (nothing lost).
- (d) PROMISES READ: "on a free account, {price} keeps a saved settlement's PDF" is the old step's promise, kept as it
  stood (the price comes from `tierFacts.js`).
- HOLDERS BY NAME (19 files: every test that reads the Guide's two files, the guard, its neighbours): green but the base's
  six by name and body (`voiceMechanics` 2, `deepCraftKillList` 2, `presumptionClasses.walker` 1, `styleLaw.walker` 1).
  Lint 0 errors on the two files (the import of `serif_`, unused once its title line left, taken out). No import under
  `src` added.

### UNIT C, SECTION 2: POWER USER (words, and one step behind a door: red first, one plant)

- LABELS READ IN THE CODE: "Priorities" and its five (`generate/PrioritySliders.jsx`), "Character" / "Archetype" / the
  chips "Random" and "Custom" (`generate/CharacterPresetCard.jsx`), "Nearby Resources" and its "Random" chip,
  "Settlement Stress" (`ConfigurationPanel.jsx`), the Advanced step "Institutions", "Link a Neighbouring Settlement"
  (`SettlementDetail.jsx`), the relationship types (`store/neighbourSlice.js`), "Edit Names"
  (`settlementDetail/SettlementDetailEditNames.jsx`), the dossier's "Relationships" tab.
- CUT, A CONTROL THE APP DOES NOT HOLD (the chair's rule for row 24, every sentence that names a control): the step
  "click Set as Neighbour ... the Create tab opens with that neighbour active, and the engine adjusts ..." (no control
  writes the neighbour seam: `store/neighbourSlice.js` says its fields are writer-less since R-5b); the step on the
  "Narrative AI Prompt and Map AI Prompt exports" (row 24).
- CUT, A PROMISE THE CODE DOES NOT KEEP, with row 30 ("go with its sentence"): the linking intro "The relationship type
  modifies the economic engine, power weights, and institution probabilities." Linking two saved settlements
  (`SettlementsPanel.jsx` handleLink) writes each side's neighbour network, NPC contacts and conflicts; it does not touch
  economy, power weights or institution odds. Two register rows left; CEILING 25 to 23, CEILING_LINES 26 to 24.
- A STOP ON ONE ROW (since RULED CUT by the chair at 11:22 UTC and built; see THE CLOSE): the Tip "A Rival crowds into the same export markets, hardens the military posture, and
  seeds embedded agents and saboteur powers. A Patron creates dependency chains ... A Cold War seeds clandestine
  intelligence powers ...". `handbookClaimsParity` holds it to the generator's neighbour seam, which no control reaches
  (above); after a link the effects it names are not made. Sent to the chair; it stands as it was until the word.
- WHILE A DOOR IS SHUT THE GUIDE HOLDS NO STEP THROUGH IT (5 (e)): the World Map's step is drawn only while the Realm's
  door is open (`doorClosed(DOOR.REALM)`, the doors' one record), its words as they were; the Library's sentence that
  named "map placement" is gone with the group's rewrite. `doorsGuideHowToUse` re-aimed (SIGNED): with the doors shut
  the step and "map placement" are absent (anchored on "Edit Names"), marks 8 to 6 and, custom content opened alone, 7
  to 5; opened, the step's words print. PLANT: the gate taken out (`true &&`): the shut case RED; put back, sha256 equal.
- CUT AS (b) RULES: the threat's three words (the Regional Threat's help says them, unit A); "Save after generating"
  and "Export PDF from the detail view header" (Quick start says them); the second "Edit Names" step (said once now);
  "The Overview's crisis card carries each active stress" and "the arrow button" (parts of the screen); two examples
  (temple-city, hermit kingdom).
- KEPT, pinned and true: "The five sliders compete for institutional probability", the heresy and shadow-governance
  lines (each on one source line for `handbookClaimsParity`), the forced institution's Tip word for word
  (`forcedHouseHelp`), the isolated town's food, "Forces and exclusions persist through regeneration.". NOT RE-READ
  in the code, kept as the old Guide said them: Edit Names is Cartographer's and reaches a linked neighbour's records.
- HOLDERS BY NAME (17 files: every test reading the Guide, the guard): green but the base's three by name and body
  (`deepCraftKillList` 2, `presumptionClasses.walker` 1). Lint 0 on the changed files.

### SIGNED BY THE SEAT (N-96), PLAIN LAST 2

| file | old | new | cause |
|---|---|---|---|
| `tests/components/helpPopoverName.test.jsx` | the "with `name`" arm swaps only the spoken name | it also swaps the unknown topic's one line, `More about <b>{topic}</b>` to the handed name | unit A: Age's raw key cured (a reading, N-96 (b)); the "without `name`" arm and the base file's two unknown topics unchanged |
| (a reading, N-96 (b)) | "Age, where its help names the reference by a raw key: the reference is named as the app prints it, or the clause goes" | the raw key is the field's; the line names the field by its printed label, the Compendium as the app prints it | the cheaper cure; the base file's unknown-topic lines stay byte-equal |
| `tests/lint/appVoice.register.json`, `tests/lint/appVoice.walker.test.js` | the landing's Realm row; CEILING 29, CEILING_LINES 30 | (row out); 28, 29 | unit B row 10: the line cured |
| `tests/components/landingNarrateRefusal.test.jsx` | `toContain('reads a town that already exists')` | `toContain('Forge a settlement first.')` | unit B row 7: the ruled sentence |
| `tests/components/g5FirstSurveyCopy.test.js`, `g5FirstSurveyPdfTwins.test.js`, `viabilityTabAdjudication.test.jsx` (3), `tests/ui/defenseTabFlow.test.js`, `tests/pdf/labelLadderParity.test.jsx` | "Judged at the first survey; not re-run since." | "Judged at the first survey." | unit B row 19: the ruled sentence |
| (a reading, N-96 (b)) | row 20 "Access and law, or a truer plain label" | "Standing" | the heading stands over six rows, three of which are not access or law |
| (a reading, N-96 (b)) | row 18 "show the line only where it is true" | shown on a saved draft only | the panel reads the save, not the account |
| `tests/lint/appVoice.register.json`, `tests/lint/appVoice.walker.test.js` | the Guide's and the voiced essay's three rows; CEILING 28, CEILING_LINES 29 | (rows out); 25, 26 | unit C section 1: the lines rewritten |
| `tests/lint/appVoice.register.json`, `tests/lint/appVoice.walker.test.js` | the Power user's two rows; 25, 26 | (rows out); 23, 24 | unit C section 2: the lines cut |
| `tests/components/doorsGuideHowToUse.test.jsx` | marks after "map placement come with Cartographer." and the World Map step; counts 8 and 7 | both absent while shut (anchored); 6 and 5; the step prints when opened | unit C section 2: 5 (e), no step through a shut door |
| `tests/edgeFunctions/contracts.test.js` | `/Woven into AI narration as established campaign flavor/`, `/Settlement facts still win/`, `/may therefore appear in generated prose, including shared narration if you publish it/` | `/Woven into AI narration as campaign flavor/`, `/settlement facts win where they conflict/`, `/may appear in generated prose, including shared narration if you publish it/` | unit B row 21: the chair's signed words |
| `tests/components/aboutCurrent.test.jsx` | liveness anchor `{LIBRARY}</strong> tab` | `<strong>Edit Names</strong>` | unit C section 2: the bold Library form left; the exclusion unchanged |

### FOR THE JOINER, PLAIN LAST 2

| file | hunk |
|---|---|
| `src/copy/en.js` | the six helps (unit A) |
| `src/components/compendium/HelpPopover.jsx` | one line: the unknown topic names the field (unit A) |
| `tests/copy/sectionHelp.test.js` | one case (unit A) |
| `tests/components/helpPopoverName.test.jsx`, `tests/components/helpPopoverName.base.json` | the arm's swap; the baseline's one taking (unit A) |
| `src/copy/en.js` | three "from thorpe to metropolis"; the Narrate refusal's body; the create page's note (unit B) |
| `src/copy/landing.js`, `src/components/HomeHero.jsx`, `src/components/organic/samples/fixtures.js` | rows 10, 13, 6 (unit B) |
| `src/components/tableLedger/TableLedgerPanel.jsx`, `tests/components/tableLedgerPanel.test.jsx` | row 18 (unit B) |
| `src/components/new/tabs/ViabilityTab.jsx`, `src/pdf/sections/ViabilityAssessment.jsx` and the five pins | row 19 (unit B) |
| `src/components/new/tabs/MagicTab.jsx` | row 20 (unit B) |
| `tests/lint/appVoice.register.json`, `tests/lint/appVoice.walker.test.js`, `tests/components/landingNarrateRefusal.test.jsx` | unit B |
| `src/components/HowToUse.jsx`, `src/components/howto/HandbookVoiced.jsx`, `tests/lint/appVoice.register.json`, `tests/lint/appVoice.walker.test.js` | unit C, section 1 |
| `src/components/HowToUse.jsx`, `tests/lint/appVoice.register.json`, `tests/lint/appVoice.walker.test.js`, `tests/components/doorsGuideHowToUse.test.jsx`, `tests/components/aboutCurrent.test.jsx` | unit C, section 2 |
| `src/components/new/tabs/NotesTab.jsx`, `tests/edgeFunctions/contracts.test.js` | unit B, row 21 |

STORED PICTURES THAT MAY RED (none run, none taken): any picture of the page that makes a settlement with a "?" opened
(unit A); of the pricing page, the at-cap panel, the landing's Narrate refusal or Realm, the create page's note, the
Session Ledger, the Outlook (tab and print) or the Magic tab (unit B). A STORED CENSUS FIGURE, not taken:
`scripts/census/sameness-census.register.json` names "Judged at the first survey; not re-run since." as the sentence of
three slots (its file says nothing edits it by hand; `--write` at the join).

### THE CLOSE OF PLAIN LAST 2 (at my line, 300,000 by my own estimate)

THE GUIDE'S SECTIONS, ONE BY ONE:
- 1, Quick start (with the nav's line and the house-voice essay): DONE, `b9d80ce2c8`.
- 2, Power user: DONE, `da572caadd`; its Tip on a Rival, a Patron and a Cold War (a STOP sent 11:18 UTC) CUT by the
  chair's ruling of 11:22 UTC, signed, in the last push: one sentence from `handleLink` alone in its place;
  `handbookClaimsParity`'s three pins and `howToUseLivingWorld`'s one re-aimed to its absence (SIGNED BY THE CHAIR), the
  new sentence pinned; the six files green.
- 3, The living world (`howto/LivingWorldTab.jsx` and the section's lead; the nav's line "The premium layer"): LEFT.
  Read first: the whole section stands behind the shut Realm door (its block mark), and 5 (e) hides a section whole
  behind a shut door by the doors' one record; `aboutSplit` pins that every published anchor renders, so the hiding
  meets that pin.
- 4, Reference (register row "Every catalog the engine uses is in the"; the "Campaigns" row says what section 2 now
  says; the Realm's map group behind its door; the share entry's sentences NOT TOUCHED): LEFT.
- 5, Frequently asked questions (the account FAQ's keys, shared with the Account page): LEFT.

THE REGISTER AS IT STANDS: 23 rows, 24 lines (`tests/lint/appVoice.register.json`); the walker's CEILING 23 and
CEILING_LINES 24. The Guide's rows still in it: "Every catalog the engine uses is in the" (section 4).

FOR THE OWNER'S SIGNING: none.

### RESUME PLAN, PLAIN LAST 2 (for a successor on another account, from this file alone)

1. A full clone; `npm ci`; read COMMON (`docs/chair/2026-12-13/nineteenth/COMMON-NINETEENTH.md` on the record
   `lane/chair-2026-11-08`), `prompts/START-PLAIN-LAST-2.txt` there with what it takes by pointer from
   `START-PLAIN-LAST-1.txt`, the chair's entries from N-133 on that name PLAIN LAST or this lane, this file and OLD-NEW.md.
2. The lane's tip is the base; its reds are the three named under unit A.
3. Units A and B are built. ROW 21 (the AI Notes' line, `src/components/new/tabs/NotesTab.jsx`) WAITS ON THE CHAIR'S
   WORD: its sentence holds "including shared narration if you publish it; otherwise it stays DM-private", a sentence
   on what a share shows; build only the words the chair signs, in the same way as rows 18 to 20 (and the look's
   `LookNotes.jsx` if it holds a copy).
4. UNIT C, the Guide by sections (PLAIN LAST 1's start file, unit 5 (a) to (f)), with the chair's rows 24 (no control the
   app does not hold; list each cut) and 30 (the machinery's names take "the simulator" or go). SECTION 1 (Quick start)
   AND SECTION 2 (Power user) ARE BUILT, and unit B's row 21, and section 2's Tip cut by the chair's ruling. OWED, in
   order: SECTION 3, The living world (`howto/LivingWorldTab.jsx`; the nav's
   line "The premium layer"); SECTION 4, Reference (register row "Every catalog the engine uses"; the share entry's
   sentences NOT TOUCHED); SECTION 5, FAQ (the account FAQ's keys, shared with the Account page). Each Guide line the
   register holds leaves as it is rewritten, the ceilings falling by the same. NOT YOURS (the chair, 10:58 UTC): the
   reference's "My Custom Content" tile, the Gallery's line for a link that opens nothing, the empty Library's note, the
   hint under "Polish with AI", the Gallery collections' size word.
5. NOT YOURS UNTIL THE CHAIR'S WORD: the seven sentences on what a share shows, hides or copies.

## PLAIN LAST 1 (history: the predecessor's state at its close, `7f5cda600c18`)


The last seat of the plain surface (the nineteenth chair, `session_01FbPLbd8Yzbwhf42pzargjB`). Start file:
`docs/chair/2026-12-13/nineteenth/prompts/START-PLAIN-LAST-1.txt` on the record (`lane/chair-2026-11-08` at
`63449ed44c99`), sha256 `3432c29b...81da73`. Lane `lane/plain-last-2026-12-14`, made at
`efa3ccd37ad7007459cbb81c8206b34dd8088e33` (the join after merge 33). OLD-NEW.md beside this file is the owner's list.

## UNITS

| unit | what | state |
|---|---|---|
| 1 | THE BASE | DONE 09:37 UTC: `npm ci` 0; the three push gates 0 (lint 0 errors, 40 warnings, the base's) |
| 2 | THE SMALL ROWS (a) to (g) | BUILT, pushed `98f77f90ea` |
| 3 | THE REFERENCE'S SHUT DOORS | BUILT, pushed `30b52d6536` |
| 4 | THE PILLS (9 entries in `src/copy/sectionHelp.js`) | BUILT, pushed `2dae715697` (no line moved; one case more) |
| 5 | THE GUIDE'S OWN REWRITE (5 sections, 8 sub-heads, 20 steps, the living world's file) | NOT BUILT: at 205,000 by my estimate, with unit 5 not begun, the start file's 6 (f) put the guard first; the Guide's lines the guard meets are register rows, OWED |
| 6 | THE GUARD | BUILT, pushed `b9dfa8f981` |
| close | 10:30 UTC at my line; the chair's ruling on the Create page's helps taken back at a stop (RESUME PLAN 5) | CLOSED |

## UNIT 2: THE SMALL ROWS (words; red first released, N-96 (c))

- (a) THE PAGE AFTER A PAYMENT: "Checking the payment."; "Thank you."; and, by the brief's own rule that no provider is
  named on that page, the failed card's remedy says "payment receipt" for "Stripe receipt". No pin held these lines.
- (b) THE DEAD KEY `authBlurb.freeBody`: no reader in `src` (searched, a key built from pieces included: the whole
  `authBlurb` namespace has no reader in `src`; only `freeBody` is this row's). The key left; its one pin, the case
  "free blurb is where full-size generation lives" in `tests/copy/pricingP9.test.js`, asserted on the key alone and left
  with it (SIGNED BY THE SEAT). `copyKeyResolution.walker` green.
- (c) THE CARD UNDER AN UNNARRATED SETTLEMENT'S TITLE (`AIInlineCard`, edit mode): the card keeps its label, its button
  and the price it is handed; the sentence on how a narration arrives, the instruction before it and the reassurance
  after it are gone; handed no price, no paragraph is drawn. The price holder `liveFaultsMarkAndPrice` keeps its
  guarantee (no price unhanded; the handed price printed), its three matches re-aimed (SIGNED BY THE SEAT).
- (d) THE SESSION LEDGER: "Kept verbatim on the receipt. Flavor only." (N-125); its pin in `wordsBuildC.pins` re-aimed.
- (e) THE NEW FRAME'S RAIL: the look's sample rail (`samples/look/LookRail.jsx`) held two copies the live page re-worded
  ("Edited NPCs survive a reroll."; "How this was simulated"): each takes its original's form. No stored sample page holds
  either line (searched); `sectionListLive`, `dossierRailLive` green; `dossierBarLive` 7 red, THE BASE'S SEVEN by name.
- (f) THE PRINTED DOSSIER: E9: the food figures of the Overview's food bar and of Economics and Trade print through
  `foodFigure` (`src/pdf/lib/format.js`, new): from a thousand up the product's `formatCount`, below it `smart` as
  before. The tab's row already printed through `formatCount`; the parity holder `foodFiguresEverySurface` reads the
  PDF's figures with grouping now (its four PDF patterns `(\d+)` to `([\d,]+)`; the figure compared is the same number,
  the commas stripped as the tab's side already did): GREEN, the parity held both ways. `chartProportionCensus` ARM 2:
  four rows' `figure` re-aimed from `smart(...)` to `foodFigure(...)`, the drawn run and the figure still one source
  (SIGNED BY THE SEAT). E13, FOUND BY THE PRINT'S OWN READ (the census's `exports-read.tsv`, pages 7 and 8: "Essential
  Religious Church", "Essential Housing", "Essential Water"): no template composes them; they are a house's tag chips
  printed side by side, and "Essential" is the catalogue's own flag `essential` (a house the catalogue requires), a key.
  The flag is no longer printed; every other tag stands as a word; a house whose only tag is the flag prints no tag row.
- (g) THE EVENT COMPOSER, read by group: three rows built (a patron "above"; a level "below"; "Try again in a moment"
  twice). Every other hint stands (a choice's label, what a choice does in the town, a state). The refusal of a power's
  rename STANDS: it names no machinery, no part of the screen, sells nothing, forecasts nothing.
- HOLDERS BY NAME (every test naming a changed file, 82 files in two runs): green but for the base's reds, each the
  same by case name at `efa3ccd37` in a scratch worktree: `voiceMechanics` 2 (the JSX debt of two sample files, the same
  body), `styleLaw.walker` 1 (two dead allowances of `the-engine`, the same body), `dossierBarLive` 7,
  `houseNameCallers.scan` 1, `safetyReaderBytes` 1 (3300 of 3300 moved at the base too).
- THE EDGE GUARD (N-120 point 2 (b)): one import added under `src` (`src/pdf/lib/format.js` reads
  `src/domain/formatNumber.js`, a leaf with no imports, already read by the PDF's Overview): `engineCoreLazyEdge` run by
  name, GREEN. No edge added.

## UNIT 3: THE REFERENCE'S SHUT DOORS (behaviour: red first, one plant)

- WHICH DOOR AN OPERATION IS OF, SAID ONCE, beside the doors' record: `src/lib/underDevelopmentOperations.js` (new; a
  leaf but for `underDevelopment.js`): the 80 by door (the Realm 64, custom content 15, shared maps 1), the same 80
  names as PLAIN REST 3's STATE (compared by script: equal), each present in the Compendium's data. The smaller honest
  move: one list, no change to the operations' registry and so none to the generated file.
- THE READERS, each through `operationShown` / `shownOperations`: the Operations tab (cards, count, class counts), the
  front page's tile count, the A to Z (the loop's form kept, a guard line inside it, so the label walker still reads
  it), the Compendium's search index, and the About page's count (its sentence would else have said "lists all 158"
  over a list of 78). No word of an operation changed.
- RED FIRST: `tests/components/compendiumShutDoorOperations.test.jsx` (new), 4 cases: anti-vacuity (80, each in the
  data); doors shut, none of the 80 on the tab or in the A to Z and each of the 78 on both, the tab's count 78; the
  search finds none of the 80 and finds an open one; custom content opened by the one helper, its 15 back and the 65
  still out, the count 93. RED at the base tree with the new file alone: 3 of 4 (the anti-vacuity green). GREEN after.
  PLANT: the A to Z's guard line taken out: 2 red; put back, sha256 equal (`fb83355e...bc3dc`).
- THE GENERATED SITEMAP made again by its own command (`node scripts/generate-sitemap.mjs`): 80 URLs out, each an
  operation of a shut door, nothing else (312 to 232 URLs). The baked pages fall by the same 80 (311 to 231).
- HOLDERS BY NAME (every test naming a changed file, 30 files): green but `layerBoundaries` (the base's cycle red, the
  same body line for line at `efa3ccd37`). The edge guard `engineCoreLazyEdge` GREEN; the search index is read by the
  Compendium's lazy pages only (`seoCompendium.js` does not import it): no first-paint byte moves.

## UNIT 4: THE PILLS (words; one sitting)

- THE COUNT: every pill a person can open is an `InfoPill`, handed its text at 18 places in `src` (outside the look's
  samples): 14 hand a `SECTION_HELP.<key>` directly, and 4 are the two wrappers passing on the `pill`/`help` a section
  head is handed. All read one of the nine entries of `src/copy/sectionHelp.js`. The landing's "waypoint" labels are not pills (no "?", no text to open).
- READ, EACH: none speaks of the page, a part of the screen or the machinery (the test's own word list green); none is
  over two sentences; none only repeats its heading ("Who holds power and how firmly." under "Who runs this
  settlement?" adds "how firmly"; the rest add more). NONE MOVES; none goes; none is added (OLD-NEW, unit 4).
- ONE CASE MORE in `tests/copy/sectionHelp.test.js`: NO PILL HOLDS MORE THAN TWO SENTENCES, read where a pill is handed
  its words: every `InfoPill` text and every `pill`/`help` a section head passes is one of the nine (whose two-sentence
  cap the per-entry arm holds), or the two wrappers' own pass-through. Green, 13 of 13. RED BY A PLANT: the Power tab's
  pill handed "Who holds power. How firmly they hold it. And who would take it.": red; taken out, sha256 equal
  (`46fd7944...d8f8`). A LIMIT, named: the scan reads a JSX tag up to its first `>`, so a pill handed inside a head whose
  earlier attribute holds a `>` is not counted (one today, the Economics tab's supply chains head, handed
  `SECTION_HELP.supplyChains`); the per-entry cap still holds its words.

## UNIT 6: THE GUARD (behaviour: red first)

- (a) MEASURED FIRST, what holds the app's voice today: `voiceMechanics` holds punctuation (em dash, bang) by a per-file
  ratchet; `styleLaw.walker` holds struck phrases over the DOSSIER'S WRITERS (its roots are the generators, the data,
  the domain's prose and the dossier's components: a town's own voice among them, the app's copy and pages mostly not);
  `firstDossierNoTeachingCard` holds one card; `sectionHelp` holds the pills; the walker of presumed things holds a
  town's presumed facts. NONE reads the app's own surfaces for these rules without changing its reach, so ONE NEW
  WALKER: `tests/lint/appVoice.walker.test.js`, reading text as the style walker does (its `extractUnits`: strings,
  templates, JSX text, never a comment).
- (b) ITS FIVE RULES, each drawn from the three lanes' OLD-NEW rows (counted by script: a row whose old cell meets the
  rule and whose new cell does not): (i) the machinery's names, a closed list (engine, pipeline, generator, command
  plane, session boundary, "the server"), 48 rows; (ii) a forecast of a wait, a figure of seconds or minutes (a time
  past is a state), 1 row; (iii) the app's "we" (we, we're, we've, we'll, we'd, our, ours, us; the case kept), 23 rows;
  (iv) the old verb for making a settlement ("generate" a settlement, a size, a town...; "generation settings"), 13
  rows; (v) the retired second words ("reroll", "GM"), 6 rows. "The simulator" is no rule's word.
- (c) ITS REACH: `src/copy` and `src/components` (501 files), less the legal pages, the admin's and staff's pages, the
  Realm's map (a shut door's own page), a developer's page and the look's samples. Not read: the generators, the data,
  the domain's writers (a town's voice), `supabase` (never). A LIMIT, named: the Compendium's operations stand in
  `src/store/operationRegistry.js`, outside the reach (their words are made plain when a door opens, N-122 5 (b)).
- (d) RED FIRST, ONE PLANT A RULE, each a line the lanes retired, appended to `src/copy/support.js`: "Roughly 10 to 20
  seconds." (wait-forecast), "Watch the pipeline as it runs." (machinery), "We couldn't verify this dossier" (app-we),
  "Generate any size, from hamlet to metropolis, and save your work." (old-verb), "Edit dossier prose. Edited NPCs
  survive a reroll." (retired-word): EACH RED, naming its own rule and the file; taken out, sha256 equal
  (`f7776016...a2ba16`). The plants also run in memory in the walker on every run, with the cured forms green.
- (e) WHAT THE TREE HELD AGAINST A RULE: 12 lines CURED (OLD-NEW, unit 6), each read where it prints; 30 lines in 29
  rows STAND IN THE REGISTER `tests/lint/appVoice.register.json`, each naming its keeper; the walker reds on a loose
  line, a row met more or less often than its count, a row with no keeper, or rows past the ceiling (29 rows, 30
  lines; the ceiling only falls).
- HOLDERS BY NAME (the walker, every test naming a file the cures touched, the style walker, `voiceMechanics`, 34
  files): green but the base's reds, each the same by case at `efa3ccd37`: `voiceMechanics` 2, `styleLaw.walker` 1
  (back to the base's two dead allowances once this seat's own dead one left: see SIGNED), `deepCraftKillList` 2
  (borderRadius 78, boxShadow 60, the same at the base). No import under `src` moved in this unit.

## FOR THE CHAIR'S SIGNING: THE REGISTER'S FIRST ROWS (by rule, by keeper; 29 rows, 30 lines)

| rule | lines |
|---|---|
| machinery | 13 |
| app-we | 10 |
| old-verb | 6 |
| retired-word | 1 |

| keeper | lines |
|---|---|
| OWED: the Guide's own rewrite (unit 5, not built): the Guide's "generator" once and "engine" three times; the voiced header's "generator" and its paragraph on the narrative | 6 |
| selling's home, a line N-96 point 6 left to the owner (N-105 6 (d)): the pricing subtitle and tagline ("Generate a town in seconds") 4, the landing's Realm stop 1 | 5 |
| a promise about data or money stands (ruling (e)): the feedback note, the card reload, the provider key "read only on the server", the purchase card "We'll generate, export, and email you" | 4 |
| the sign-in's sentences, not this seat's (four "We could not ...") | 4 |
| the research setting's consent (ruling (e)) | 3 |
| a shut door's sentence, the doors' lane's (ruling (c)): custom content 2, the Realm 1 | 3 |
| the welcome card's own line ("on us", twice) | 2 |
| what a share copies, not touched (ruling (d)) | 1 |
| another product's act, another sense (N-105 6 (h)): the About comparison's "does not generate settlements" of Kanka | 1 |
| a line only staff read (ruling (f)) | 1 |

## SIGNED BY THE SEAT (N-96)

| file | old | new | cause |
|---|---|---|---|
| `tests/copy/pricingP9.test.js` | the case "free blurb is where full-size generation lives" (asserts on `authBlurb.freeBody`) | (gone with the key) | row 2 (b): the brief orders the dead key out; the case pinned the key alone |
| `tests/components/liveFaultsMarkAndPrice.test.jsx` | anti-vacuity `/Polish this draft with AI\./`; `/Costs 5 credits,/`; `/Costs 1 credit,/` | `/Polish with AI/` (the card's button); `/Costs 5 credits\./`; `/Costs 1 credit\./` | row 2 (c): the sentence ruled by the brief; the price guarantee unchanged |
| `tests/copy/wordsBuildC.pins.test.js` | DS4: "Kept verbatim on the receipt. Flavor only: the engine does not read it." | "Kept verbatim on the receipt. Flavor only." | row 2 (d): N-125 |
| `tests/pdf/foodFiguresEverySurface.test.jsx` | the PDF's four patterns `PRODUCED\|(\d+)`, `NEEDED`, `DEFICIT`, `provision covers` | `([\d,]+)` | row 2 (f) E9: the figure printed grouped; the number compared unchanged |
| `tests/lint/chartProportionCensus.walker.test.js` | four rows' figure `smart(prod)`, `smart(need)` (Overview, Economics and Trade) | `foodFigure(prod)`, `foodFigure(need)` | row 2 (f) E9: the same variable through the new helper; the pair still one source |
| `tests/ui/compendiumHubs.test.jsx` | three pins `String(CD.operations.count)` (158) | the count a person reads, `shownOperations(...).length` (78) | unit 3: moves by exactly the 80 rows named in `underDevelopmentOperations.js` |
| `tests/lib/doorsCuresSearchLines.test.js` | anchor "the build bakes its pages" `> 300` | `> 200` | unit 3: the baked pages fall by exactly the 80 operations' pages (311 to 231) |
| `public/sitemap.xml` | 312 URLs | 232 URLs (made by its own command) | unit 3: the 80 operations' URLs, each named |
| `tests/ui/accountDataPrivacySection.test.jsx` | the fixture's "could not be deleted from the server." and its match | "could not be deleted." | unit 6: the cured error |
| `tests/ui/privacySettings.test.jsx` | two matches `/could not reach your account/i` | `/your account could not be reached/i` | unit 6: the cured state |
| `scripts/lib/style-law-scan.mjs` | ALLOW `the-engine`: `moments.regen_burst.headline` | (gone: the line no longer carries the phrase) | unit 6: a dead allowance this seat's cure made; the list shrinks |
| (a reading, N-96 (b)) | the card of 2 (c): what "keeps its label, its action and its price" leaves | the instruction and the reassurance go with the forecast | the cheaper of two honest readings |
| (a reading, N-96 (b)) | the page after a payment: "no provider is named on that page" | the failed card's "Stripe receipt" is "payment receipt" too | the brief's own rule for the page |
| (a reading, N-96 (b)) | E13: "the need names a template composes" | the tag chips; the catalogue's flag `essential` not printed | what the print shows; no template exists |

## FOR THE OWNER'S SIGNING

(none yet)

## FOR THE JOINER, BY FILE (every file outside docs this lane changed)

| file | hunk |
|---|---|
| `src/components/SingleDossierSuccessPage.jsx` | three lines (2 (a)) |
| `src/copy/en.js` | `authBlurb.freeBody` out (2 (b)) |
| `tests/copy/pricingP9.test.js` | one case out (2 (b)) |
| `src/components/settlement/AIInlineCard.jsx`, `tests/components/liveFaultsMarkAndPrice.test.jsx` | the card's paragraph (2 (c)) |
| `src/components/tableLedger/TableLedgerPanel.jsx`, `tests/copy/wordsBuildC.pins.test.js` | one line (2 (d)) |
| `src/components/organic/samples/look/LookRail.jsx` | two copies (2 (e)) |
| `src/pdf/lib/format.js`, `src/pdf/sections/Overview.jsx`, `src/pdf/sections/EconomicsTrade.jsx`, `tests/pdf/foodFiguresEverySurface.test.jsx`, `tests/lint/chartProportionCensus.walker.test.js` | E9 |
| `src/pdf/sections/Institutions.jsx` | E13 |
| `tests/copy/sectionHelp.test.js` | unit 4: one case |
| `tests/lint/appVoice.walker.test.js` (new), `tests/lint/appVoice.register.json` (new), `scripts/lib/style-law-scan.mjs`, `src/copy/en.js`, `src/components/AccountPage.jsx`, `src/components/account/AccountPreferencesSection.jsx`, `src/components/primitives/EditableText.jsx`, `src/components/PrivacySettings.jsx`, `tests/ui/accountDataPrivacySection.test.jsx`, `tests/ui/privacySettings.test.jsx` | unit 6 |
| `src/lib/underDevelopmentOperations.js` (new), `src/components/compendium/RegistryHubs.jsx`, `src/components/compendium/CompendiumDashboard.jsx`, `src/domain/compendium/searchIndex.js`, `src/components/howto/AboutManifesto.jsx`, `public/sitemap.xml`, `tests/components/compendiumShutDoorOperations.test.jsx` (new), `tests/ui/compendiumHubs.test.jsx`, `tests/lib/doorsCuresSearchLines.test.js` | unit 3 |
| `src/components/settlement/eventComposer/EventComposerCorruptionFields.jsx`, `EventComposerRelationshipExtras.jsx`, `applyOutcome.js` | 2 (g) |

STORED PICTURES THAT MAY RED (none run, none taken): any picture of the Compendium's Operations tab, its front page or
its A to Z (unit 3); any picture of the page after a payment, of the edit mode's inline
card, of the Session Ledger's form, of the printed dossier's Overview, Economics and Trade or Institutions pages. A
stale e2e name: `e2e/phone-horizontal-overflow.spec.js` asks for the control "How this was simulated", which the live
page names "How it was made" (PLAIN DOSSIER's row; not changed by this seat): for the join's browser run.

## A SLIP, SAID

- The message for unit 2's push gave its time as 10:10 UTC without reading the clock; `date -u` read 10:08 after it.
  Labels only; nothing moved.

## WHAT WAS NOT BUILT, BY ROW

- `authBlurb`'s other three keys have no reader either: not this row's (the brief names one key); named.
- The refusal of a power's rename: read, stands (2 (g)).

## RESUME PLAN (for a successor on another account, from this file alone)

1. A full clone; `npm ci`; read COMMON (`docs/chair/2026-12-13/nineteenth/COMMON-NINETEENTH.md` on the record
   `lane/chair-2026-11-08`), `prompts/START-PLAIN-LAST-1.txt` there with what it takes by pointer, the chair's entries
   from N-128 on that name PLAIN LAST or this lane, this file and OLD-NEW.md.
2. The lane's tip is the base; the base's reds are listed under unit 2 (COMMON point 16 (d)).
3. Units 2, 3, 4 and 6 are built. OWED: UNIT 5, THE GUIDE'S OWN REWRITE (`src/components/HowToUse.jsx`, its
   `howto/` files, the voiced header `howto/HandbookVoiced.jsx`), whole as the start file's unit 5 words it, (a) to
   (f). Push it by sections, each whole. As each Guide line the guard registered is rewritten, its row leaves
   `tests/lint/appVoice.register.json` and the walker's CEILING and CEILING_LINES fall by the same (the six OWED rows).
4. The register's first rows wait for the chair's signing (FOR THE CHAIR'S SIGNING above). No seat adds a row
   without the chair's word.
5. THE CHAIR'S RULING OF 10:12 UTC (the entry after N-132, point 2 (b)), FOR THIS SEAT, BEFORE THE GUIDE: EVERY HELP ON
   THE PAGE THAT MAKES A SETTLEMENT IS READ AGAINST ITS CONTROL (title = the control's label; no option the control
   does not offer; two sentences at most); one case more in the pills' test. READ AND DRAFTED, TAKEN BACK, A STOP ON
   THIS ROW ALONE: the six helps (`guidance.compendium.*` in `src/copy/en.js`, worn by `ConfigurationPanel.jsx`'s
   `Lbl topic`) are pinned by a STORED MARKUP BASELINE, `tests/components/helpPopoverName.base.json` (12 cases red on
   the draft), which a seat may not take again (COMMON point 1; point 16 kept (2)). THE DRAFT, for the successor once
   the baseline's one taking is ruled: Size / "Thorp through metropolis. Each size sets how many institutions, NPCs,
   and districts a settlement holds, and which stressors are likely."; Trade Route / "How goods, news, and trouble
   move through the settlement. A crossroads brings variety, a river brings food, and an isolated place has thin
   services and deep secrets."; Terrain / "What the settlement can produce, defend, and rely on. Coastal towns import
   grain; mountain holds export stone."; Cultural tradition / "Names, naming patterns, the flavor of institutions,
   and the kinds of power. It shapes the prose of the place more than its figures."; Regional Threat / "In a Safe
   Heartland monsters are rumor; on an Active Frontier patrols are out. In an Embattled Region the militia is the most
   important institution and people lock their doors at dusk."; Magic in the World? / "Yes: magic shapes which
   institutions stand and which NPCs appear. No: a historical settlement, with no magic." THE CASE: in
   `tests/copy/sectionHelp.test.js`, for each `<Lbl topic="x">Label</Lbl>` of ConfigurationPanel whose
   `guidance.compendium.<camel x>` is registered, the title equals the label and the body holds two sentences at most
   (anti-vacuity: six read); red on today's helps (four titles differ; four bodies run past two sentences), green on
   the draft. Pins to re-aim with it: `compendiumFaith`, `compendiumPowerExtras`, `compendiumMonsterThreat`,
   `vocabularyTotality.walker`, `safetySeverity` name the old words (run them by name).
6. NOT YOURS UNTIL THE CHAIR'S WORD: the seven sentences on what a share shows, hides or copies (PLAIN REST 1's STATE).
