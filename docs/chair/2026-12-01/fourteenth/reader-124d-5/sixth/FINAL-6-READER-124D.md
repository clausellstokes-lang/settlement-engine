# READER 124d, THE SIXTH READING: FINAL on 412d798ac (CUT-3, the guard)

- **Judged:** `lane/stack-124d-person-rename-2026-11-30` at **412d798ac2480925cf4af6729eba5a97436dfeeb** (the remote tip, checked 05:34 UTC on 2026-12-02), against its CUT-3 base 20017cd49, the line `lane/join-2026-11-14` at 08bbea4e7, and production's `master` at db832c8926.
- **Labels:** CONFIRMED means this seat executed it (tools in `sixth/tools/`, rows in `sixth/results/`). PLAUSIBLE means read, not executed.
- **What I changed:** no source and no test on any branch. Every probe ran in a scratch worktree, copied in and removed after; every mutant was planted alone and restored.
- **Where the detail lives:** `NOTES-6.md` holds the census tables. `STATE.md` holds the hours, each from `date -u`.

## THE WORD

**DOES NOT STAND on 412d798ac.**

- **The guard does what K12-S21 rules.** Every act it refuses leaves the record, the AI copy and the campaign state byte for byte (12,120 refused acts in my walk). It refuses nothing the rule's own match would not hit ((3)). Over the chair's alphabet the walk is clean at length 4: 1,800 surviving nodes, 0 failing, 450 of 450 put-backs back.
- **The bar was "every surviving chain", and it fails** in five classes, each a chain with no refused act, each sent as a STOPPER:
  - (1) a service's name;
  - (2) a history event's name;
  - (3) a case or spacing variant of another person's name, which the dossier's key folds;
  - (4) the reverse door, another person renamed so that P's name becomes a form of theirs;
  - (5) the full-name possessive written in the copy, which comes back stripped.
- **Classes (1) to (4) are the line's own**, which the guard was not ruled to close, and the line fails (1), (2) and (4) at more nodes than the tip. My STOPPER 1 said "the line puts them back"; that holds for its 7 references only, and I corrected it at about 06:17 UTC. Class (5) is the tip's own: the line returns those cells byte for byte.
- **Beyond the walk:** L2's "no act a DM can take now produces them" is untrue for the stale class and the short put-back; L8 is too narrow; L6's reach is every clock-bound town ((5)).

## THE FIVE STOPPERS (each CONFIRMED; 1 to 4 sent at once, 5 late)

| # | sent (UTC) | the act, which the guard lets through | what fails afterwards | how often |
|---|---|---|---|---|
| 1 | before 05:41:12 | the person takes a SERVICE's exact name ("Hospitality", "Accommodation") | the put-back: the copy's name references stay under the service's name, because `personHoldsNameAlone` counts services as holders and the guard holds none. The line puts those 7 back, but its copy loses the service's own name instead (corrected 06:17) | the walk: 225 of 225 put-backs, 15 of 15 people (the line: 1,800 nodes fail, its copy losing the service's own name) |
| 2 | about 05:44 | the person takes a HISTORY EVENT's name ("The Religious Conflict") | the copy's prose writes the person where it named the event (`history.historicalCharacter`); I2 and lost leaves in the copy; the put-back short. The record keeps the event | the walk: 720 nodes in 6 of 15 people (the line: 1,800 in 15) |
| 3 | about 05:46 | a CASE or SPACING variant of another person's name ("fang sun (the stable keeper)", a doubled or no-break space) | `entityLinks.js :: localNpcId` lower-cases and the first card wins, so one of the two people's dossier links (NPC agency, rivals, a neighbour's contact) opens the other's card; slugs equal | C dp-hamlet-139, both roster orders; every closed name's lower case passes: 80,913 of 80,913 over 806 towns (the census) |
| 4 | about 05:49 | THE REVERSE DOOR: ANOTHER person renamed "<P's name> (the smith)", which makes P's current name a form of the new name: L3's born collision, made by a DM | P's next rename leaves P's sentences under the old name, now the smith's bare base (I2); P's born name is then REFUSED | the 9 act-order towns: the put-back refused in 9 of 9; P's leaves name the smith in 4 (6, 6, 1, 5). The line takes the put-back in 9 but leaves more leaves (4 to 13 per town): this class fails the bar's I2 at the tip, not "worse than the line" by count |
| 5 | about 06:34 | a free name, then the born name put back (no refused act) | in the COPY's prose, a bracketed person's full-name possessive "Itzel Hau (the alewife)'s" comes back as the stripped possessive "Itzel Hau the alewife's"; the meaning is kept, the bytes are not. The generator never writes that form | 224 of 224 grid cells (16 people × 14 positions); the line returns all 3,108 byte for byte. Seen in a 05:47 smoke and not sent until 06:34 |

## (1) THE WALK AT THE TIP

- **The run** (`tools/zz_r6_walk.test.js.txt`, `tools/analyze-r6.py.txt`; rows in `results/walk/`):
  - **Who:** the 15 people of the nine act-order towns who have a namesake of the same base. V dp-city-5's grove elder has none.
  - **R1 (the tip):** every act order up to length 3, the first act never P, no act repeating the name just given, a refused act ENDING its chain. The letters, each the real store's `renameNPC`:
    - the chair's: f "Odalric Venn", fr "Odalric Venn (<role>)", b the bare base, P the born name, x the namesake's full name;
    - h "Old <P>";
    - K12-S21's, each refused: w another person's given name, s a surname, i a house, pw a power's label, q a quarter, t the town;
    - the stored names the guard does not hold: u1 a service's name, u2 a tradition's (none among these towns' stored names, so not walked), u3 a history event's;
    - the variants: cq and cp, the namesake's and the person's own name lower-cased; sq the namesake's with a doubled space; lq "Lord <the namesake>".
  - **R2 (the line, 08bbea4e7):** the same surviving chains.
  - **R3 and R4:** the tip and the line at length 4 over the chair's alphabet and h.
  - **The copy** is built by the server's own `REFINEMENT_PASSES` with the person's seven references planted (shape B). Each node opens from its parent's saved record, campaign state and copy.
- **Refused acts: 10,920, each byte for byte** on record, AI copy and campaign state (1,365 per letter: b, x, w, s, i, pw, q, t; b is held at V dp-city-143, where the namesake IS the bare base). Every chain holding a refused act stops there.
- **Surviving nodes: 12,285** (R1):

| the surviving chains | nodes | failing at the tip (I1, I2, another entity's leaf lost, or a put-back not back) | failing at the line, the same chains |
|---|---|---|---|
| no u-letter (f, fr, P, h, cq, cp, sq, lq in every order) | 5,985 | **0** (I1 0, I2 0, 0 leaves of another entity lost; 735 of 735 put-backs back byte for byte, record and copy, links and id tokens as at birth) | 0 |
| holding u1 (a service's name), not u3 | 2,775 | **225**: every put-back, 15 of 15 people; the copy's name references (`frictionPoints[].who`, `connectionsMap[]`) keep the service's name, 7 leaves each | 1,800: the line's copy loses the service's OWN name to the person's once the person leaves it (I2), 1 leaf at its put-back |
| holding u3 (a history event's name), not u1 | 2,775 | **720**, in 6 of 15 people: the copy's `history.historicalCharacter` writes the person where it named the event (I2, a leaf lost); 90 put-backs short | 1,800, in 15 of 15 |
| holding both | 750 | 216 | 750 |

- **Against the line, by leaf set:** no surviving chain is WORSE at the tip (`results/walk/analysis-r1-r2.txt`). The tip is better wherever the line leaves the person's sentences under a name no longer borne (for example `[cp]`: record 1,020, copy 120 leaf-nodes). By count, the u1 put-back is worse: 7 leaves at the tip against the line's 1.
- **The u-classes are the line's,** left open by the guard. They fail the bar's absolute terms (I2 = 0, the put-back back over every surviving chain), so they are stoppers 1 and 2. My message of 05:41 said "the line puts them back"; that holds for the 7 references only, and I sent the correction at about 06:17 UTC.
- **Render links, every node:**
  - with no u-letter, the only change is the person's own sentences GAINING a link to the person (700 leaf-nodes), where the born text held a form the linker does not read;
  - with a u-letter, the service's or event's OWN name leaf links to the person's card while the person bears that name.
- **Length 4 (R3, R4):** every order up to length 4 over {f, fr, b, P, x, h}, the same 15 people. At the tip: **1,200 refused acts, each byte for byte** (b 600: 560 a form, 40 held at V dp-city-143; x 600); **1,800 surviving nodes, 0 failing** (I1 0, I2 0, no leaf of another entity lost or gained, no link lost or gained on another person); **450 of 450 put-backs back** byte for byte, links and tokens as at birth. The line (R4) over the same surviving chains: 0 failing as well, and no leaf is worse at the tip; the tip is better on 6,300 record and 1,170 copy leaf-nodes (sentences the line leaves under a name no longer borne). The fifth reading's failing sequences (fr > b > f > P and the like) are now ended at b, byte for byte.

## (2) THE FOUR 124e CLASSES

### (a) Keys a person's name makes

- **The census of keys built from a name** was done by a search of `src` (the table in `NOTES-6.md` §4). The only key that folds case is `entityLinks.js :: localNpcId`: it lower-cases a name and the first card wins. It is used for the dossier's NPC-agency links and their rivals (`EngineSections.jsx` lines 348 and 362) and for a neighbour's contact (`neighbourComponents.jsx` line 81).
  - The guard compares with case kept, and so does the record's join. A rename to "fang sun (the stable keeper)" therefore passes. From then on one of the two people's links opens the other's card: CONFIRMED by `zz_r6_casekey` at C dp-hamlet-139, in both roster orders, with every upper-case variant as well (STOPPER 3).
  - The guard's own test pins the hole: `personRenameGuard.test.js` line 140 asserts `'fang sun'` is NOT refused. My mutant Y20 makes the guard fold case; the result is in (6).
- **Doubled spaces and no-break spaces** pass too, and their slugs (`slugifyEntity`) equal the namesake's. A born card holds an id, and the dossier keys by id first, so anchors stay distinct (CONFIRMED). The equal slugs matter only for a card with no id (L4).
- **`linkMentions`** matches exact names, and no variant moves it (CONFIRMED). After every put-back of the walk with no u-letter (735 of them), every leaf links as at birth and the copy's id tokens are as at birth.
- **`galleryMemberKey`** keys by id, else by a name slug: id-less cards only (PLAUSIBLE).
- **React keys built from a name** (the tonight sheet, the PDF, the composer's target field, the successor and power strata lists) compare exact names. Only exact twins meet them, and the guard refuses those for new acts.
- **Generators** (`npcDisplayNames`, `relationshipArchetypes`, `historyGenerator`, the server's `wrapEntityRefsInProse`) key names at birth or at narration, never on a rename.

### (b) The written forms × positions grid

- **The grid** (`tools/zz_r6_grid.test.js.txt`): every written form of the person planted in the copy's own prose (the full name, its possessive, the title forms, the bare base and its possessive, the stripped possessive, the given name, the surname), each at 14 positions (start, after a full stop, `!`, `?`, colon, semicolon and comma, inside straight and curly quotes, in a bracket, after an em dash and a hyphen, mid-sentence, at the end). Two acts through the real store: f for every person of the nine towns (222 people), fr for the 16 bracketed people with a namesake. Then the born name is put back.
- **At the tip every cell returns byte for byte but one class: the FULL-NAME POSSESSIVE of a bracketed person.**
  - "Itzel Hau (the alewife)'s" goes to "Odalric Venn's", then comes back as the STRIPPED possessive, "Itzel Hau the alewife's".
  - That is **224 of 224 cells, 16 people × 14 positions. The line returns all 3,108 such cells byte for byte. STOPPER 5**, sent at about 06:34 UTC. I had seen it in a 05:47 smoke and not sent it then.
  - The meaning is kept. The generator never writes the form, so only the copy's own prose meets it.
- **Elsewhere the tip moves more than the line, and brings it back.** The generator's own stripped possessive moves and returns at the tip (224); the line leaves it under the old name.
- **The one person whose full name the tip KEEPS** under f (14 cells) is V dp-city-143's plain "Rong Xu", whose name is "Rong Xu (the lady)"'s bare base. That is L3's born collision (K12-S2 (2)); the line moves it.

### (c) Conservation after every act; chains that do not end back

- **The walk's conservation check** reads, after every act, every leaf of record and copy that held another entity's stored name at birth.
  - Outside the u-letters, nothing is LOST on either tree. The only GAINS are the "Lord <namesake>" chains, where the namesake's name is read inside the person's new name (700 nodes, the namesake's leaves untouched).
  - With a u-letter, the copy loses the event's name to the person (u3, 720 nodes), or keeps the service's name where it named the person (u1, at the put-back).
- **Chains not ending back:** every put-back with no u-letter returns the record and the copy byte for byte (735 of 735). With a u-letter the record returns (480 of 480) and the copy in 135 of 480. The line's copy returns in none of its u-letter put-backs.

### (d) The undo

- **The undo over the 263** (`tools/zz_r6_undo.test.js.txt`). Each bracketed person takes a free name through the real store, then is undone two ways: by the Versions revert (`recordSnapshot`, then `revertToSnapshot`) and by "Undo last batch" (`queueEdit('rename-npc')`, `commitPendingEdits`, then `revertToSnapshot` to the batch's own token).
  - **The record comes back byte for byte: 263 of 263 on both roads, at the tip and at the line.**
  - **The AI copy comes back 0 of 263 on both trees.** The tip leaves 2,442 copy leaves on the new name, the line 2,220, because the tip's copy follows more of the rename. This is L9, the line's, as named (CONFIRMED).
- **A refused rename through the batch** (x, the namesake's exact name, as a staged 'rename-npc', for the 247 people with a namesake): `failed`, `rename_not_applied`, record and copy byte for byte, 247 of 247. The line applies all 247.

## (3) THE GUARD

- **Every door of G0, by a plant.** The three RENAME doors (the card editor's field, a staged 'rename-npc', the Library's "Edit names") and the NAMING doors (the add-person decree, the composer's Apply and its batch cart, the Surveyor's applied proposal) all call one domain function. The evidence that each refuses x and b:
  - the tip's own tests, which drive each door with a plant (green in the builder's slice, (7));
  - my mutants, which each take ONE door's guard away and are each RED ((6): Y4 to Y15);
  - my own plants: the store door with the walk's every letter (CONFIRMED); the staged batch door, refused, receipt `failed` / `rename_not_applied`, record and copy untouched, 247 of 247 (CONFIRMED, the undo probe); the naming doors' function `personNamingCollision` over every town of C, V and the soak (CONFIRMED, the census); `eventsNamingCollision` itself over 1,800 towns (CONFIRMED, the L6 probe).
  - Every door lets through exactly what the domain function lets through: a service's or a history event's name, a case or spacing variant, and the reverse door (STOPPERS 1 to 4).
- **What it closes per town** (my census through its own `personNamingCollision`, C, V and the soak): over **2,800 towns** (C 900, V 900, the soak 1,000). The heavy counts were taken on 806 of them: every C town to its 768th, then every 50th; the first run was stopped for time (STATE).
  - **A median of 51 names closed per town** (p10 17, p90 276; V's sample 76, the soak's 48.5). **22 of them are single words**, a given name or a surname another person bears: the names a DM most plausibly types. A given name alone is refused wherever anyone else bears it.
  - **It leaves OPEN a median of 64 names the town goes by** (stored name-bearing values): a service's name in **806 of 806** towns and a history event's in **798** (STOPPERS 1 and 2's class in nearly every town).
  - **Every closed name's lower case passes, 80,913 of 80,913,** and every multi-word one's doubled space, 48,594 (STOPPER 3's class in every town).
- **It refuses nothing the rule's own match would not hit.** For each town's first person, the rename guard over every name the town goes by was set against that person's own sentence rule: **78,846 names refused, the rule null for every one: 0 refused where the rule would move** (CONFIRMED; the tip's own test asserts the same over three towns).
- **The refusals as printed:**
  - The card editor, the Library's row and the naming doors print the G2 words as the tip's table gives them (the tip's render tests, green).
  - The staged batch door prints "Outcome Failed / Explanation Rename not applied" (`SettlementWorkbench.jsx :: receiptExplanation`). It gives no reason and says nothing of the name: a door the words did not reach (the receipt CONFIRMED; the render PLAUSIBLE).
  - **L7 holds:** the Surveyor's "Failed:" line prints `operationLabel(opType) (reason)` for every veto, the same expression on the line (`InterpretApplyPanel.jsx` line 417) and the tip (line 422). So "Add an NPC (npc_name_taken)" is the line's form for every Surveyor veto.
  - **The put-back the reverse door refuses** reads "Peiyun Yang is already how this town names Peiyun Yang (the smith), so Name is unchanged": the DM is refused their own born name.
- **Replay never throws:** CONFIRMED (`tools/zz_r6_queue.test.js.txt`). On every 10th town of C and V (180), every name the guard closes for a new person and each one lower-cased (45,648 names) was added by a stored log, one by one through `applyEvent` and all at once through `drainQueuedEvents`: **0 throws, 0 vetoes, 0 refusals, every person added.** The mutator stays the line's, as K12-S23 rules.
- **Towns holding twins stay loadable, editable and renamable away:** yes for loading and editing; not apart: renaming one twin away renames both cards (17 of 17 twin towns saved at master and the line, opened at the tip), the record's join by name, L1, the line's own ((4)).

## (4) STORED RECORDS

- **The run** (`tools/zz_r6_save.test.js.txt`, `zz_r6_open.test.js.txt`, `zz_r6_render.test.jsx.txt`, `queue19.sh.txt`; rows `results/stored/`).
  - **Saved:** the nine act-order towns, saved by each tree's own store at production's `master` (db832c8926), the line and the tip: born; one person renamed to a free name; that person given the namesake's exact name (a twin); the bracket dropped.
  - **Opened:** at the tip (from master and from the line) and at the line (from the tip) by `hydrateFromSave`. The person was then renamed away ("Bertram Ox") and put back, and every resulting record was rendered through `OutputContainer`.
- **Every town loads with the record as stored, nothing thrown:** 27 states from master, 34 from the line, 34 from the tip.
- **Every rename away is taken.** Every put-back is taken except one, by design: a town the line left with a dropped bracket cannot take the bare base back, because it is now the namesake's form (refused in 7 of 8 towns; at V dp-city-143 the drop made twins and both move).
- **Every page renders:** 2,123 views and 93,085 lines, no panel missing, no doubled line. That includes the 17 twin towns and the 8 drop towns from master and the line.
- **A town renamed at the tip opens at the line,** loads equal, renames and renders: 9 of 9.
- **Twins stay loadable and editable. They are NOT renamable apart, on the line as here:**
  - renaming one twin away renames the other's card too (`others` 1 in 17 of 17 twin towns); the record's join by name is L1's class;
  - the put-back brings both back (17 of 17).

## (5) THE LIMITS

- **Numbered without a gap:** the CUT-3 list (`TIP-124d.md`, "THE NAMED LIMITS AT CUT-3") runs L1 to L16 with no gap (read: L14, L15 and L16 share one line).
- **L3 and L6, counted by predicate:** **L6 is TRUE, and its reach is every town** (CONFIRMED, `results/queue/`; the composer's own check `eventsNamingCollision`, then the product's own drain `drainQueuedEvents`, over all 1,800 towns of C and V).
  - **Two namings of one name**, each checked alone against the record, which holds neither: both pass in **1,800 of 1,800** towns. At the tick the drain adds both with no refusal: **an exact twin in 1,800 of 1,800.** The batch cart refuses the same pair in 1,800 of 1,800, because it reads its own earlier newcomers.
  - **A newcomer named by an earlier queued newcomer's bare base** ("Odalric Venn (the cook)", then "Odalric Venn"): both pass and both are added, **1,800 of 1,800**. That is L3's born collision, made at the tick.
  - **L6's "a rename between the queue and the tick" cannot happen:** a person's rename is locked in canon (`renameNpcImpl` returns at once in canon; the Library prints the lock), and only a canon town queues. Read, PLAUSIBLE.
- **L3 by its predicate** (a person born under another entity's printed form or full name, the person left out; my census through `personNamingCollision`): **5, exactly the tip's** (CONFIRMED over 2,800 towns). They are C 0; V 1 (dp-city-143 "Rong Xu", the bare base of "Rong Xu (the lady)"); and the soak 4 (soak1k-749 "Stylianos Chrysoberges", soak1k-814 "Underworld Queen May", soak1k-863 "Dharmaraj Bajaj", soak1k-995 "Tertulla Corvinus"). Each is the bare base of a namesake's bracketed name. A DM can still make the class by hand (STOPPER 4) and at the tick (L6).
- **Each limit, judged:**

| limit | judged | why |
|---|---|---|
| L1 twins: exact twins at birth 0; "the guard closes NEW ones by a rename and by a naming" | TRUE for exact twins at the immediate doors (0 exact twins at birth over 2,800 towns, CONFIRMED); TOO NARROW | case twins pass every door and break the dossier's key (STOPPER 3); exact twins are made through the queue (L6) |
| L2 "no act a DM can take now produces them" (K12-S7's stale class, F2's doubled form, the x > b put-back short) | UNTRUE for the stale class and the short put-back; TRUE for F2 | Two allowed acts still leave a person's no-id leaves under the old name, now naming another person: the reverse door, by K12-S2 (2) (STOPPER 4). Put-backs still end short of birth, by u1 and u3 (STOPPERS 1, 2). F2's doubled form: none in the walk (I1 0 at length 3 and 4) |
| L3 born collisions: 5 | TRUE, counted: 5, each the bare base of a namesake's bracketed name ((5)) | also made by hand: STOPPER 4, and L6's B2 at the tick |
| L4 an entry with no id | PLAUSIBLE (read); latent | the doubled-space slug equality (2a) would meet it |
| L5 engine-named people outside the guard | NOT CHECKED | |
| L6 a queued event not re-checked at the tick | TRUE, counted: two namings queued make an exact twin at the tick in 1,800 of 1,800 towns, and a bare-base pair makes L3's class in 1,800 of 1,800. Its "rename" half is unreachable (canon-locked) | |
| L7 the callers reaching `applyEvent` with ADD_NPC; the Surveyor's code | TRUE as read; the code's form is the line's | (3) |
| L8 a service's name, "a reference left by K12-S14's holder rule" | TRUE as far as it goes; TOO NARROW | It does not say that the put-back is short in EVERY such chain (225 of 225, 15 of 15 people), nor that the bar exempts only twins. It leaves out the history events (STOPPER 2), the same open class with I2 in the copy; traditions were not walked |
| L9 the undo restores the record, never the copy | TRUE (CONFIRMED): record back 263 of 263, the copy 0 of 263, on both trees and both roads | |
| L10 to L16 | NOT RE-CHECKED by this seat (PLAUSIBLE as read) | |

## (6) THE TESTS

- **The converted set-ups (K12-S22 (2))** are 30 sites in 5 files: `personRenameHeldForms`, `personRenameAiCopyHomes`, `personRenameAiCopy`, `personRenameAiCopyBar` and `personRenameAiCopyServerBar`. Diffed from 20017cd49 to 412d798ac:
  - 0 `expect` lines removed and 0 matchers changed;
  - no `skip`, `only`, `todo` or `fails` added;
  - every act the guard now refuses is first ASSERTED refused and byte-equal, then reached by the line's road (`tests/helpers/refusedRenameLegacyRoad.js`).
  - `editSlice.test.js` A3's 7 becomes 8 by its own door, with `name_taken` joining.
  - **No assertion is weakened (CONFIRMED).**
- **K12-S20's guard test** (F3: `personRenameCopyReferences.test.js`, the closed list of the copy's name references read from the passes): **it holds where its scan can see, and is blind past its words** (CONFIRMED by three mutants):
  - Y17 drops `connectionsMap[].via` from the list: RED.
  - Y18 gives a pass a new name field asked as `"<name>"`: RED (both of its tests).
  - **Y19 SURVIVES:** the same new field asked as `"<the one they blame>"` stays green. The scan (`NAMEISH`) finds a name field only by the words name, party, person, people or npc in its placeholder. No such field exists today; a pass that asks for a person in other words would escape the closed list without a red.
- **My mutants**, each planted alone in a scratch worktree of the tip and restored, against the nine files that hold the guard and its doors: **20 planted, 18 RED, 2 SURVIVE** (`results/mutants.txt`; base 77 of 77 green; the tree clean after).
  - **RED:** Y1 to Y3, the guard never refusing or refusing only held names or only forms; Y4 to Y7, each rename seam ignoring, dropping or swallowing the refusal; Y8 to Y10, the add-person decree, the authoring guard and the stand-in of an earlier newcomer; Y11 and Y12, the words; Y13 and Y14, the Surveyor and the composer's Apply blind; Y16, the stand-in gone; Y17 and Y18, F3's list. **Y20**, the guard made to fold case, is RED: the tip's own test pins the case-kept door that STOPPER 3 goes through (`personRenameGuard.test.js` line 140, `'fang sun'` NOT refused).
  - **Y15 SURVIVES:** the composer's batch cart checked against an EMPTY town stays green. The cart's only test collides two newcomers with EACH OTHER ("Odalric Venn", then "Venn"), never a newcomer with the town. The product's cart reads the town (read); no test holds it.
  - **Y19 SURVIVES:** K12-S20's scan, above.

## (7) BIRTHS, `tests/lint`, THE BUILDER's SLICE, FIRST PAINT

- **Births:** 1,800 of 1,800 byte-equal to the line's, seed by seed (C 900, V 900; `results/births-tip-*.jsonl.gz` against the line's rows of the fifth reading). The guard touches no generator (CONFIRMED).
- **First paint, from my own build of the tip** (`npm run build` exit 0; my reader walks the entry and every chunk it reaches by a static import): raw **1,212,774**, gzip 387,436, Brotli 325,118 (quality 11). Against my build of the line (1,211,785 / 386,830 / 324,619): **raw +989**, gzip +606, Brotli +499.
  - The builder's raw +989 is confirmed byte for byte.
  - Its Brotli +563 comes from another setting of the same compressor.
  - The eager first-paint set is identical, 348 = 348; `personRename.js` and `personNameRefusal.js` are not in it (CONFIRMED, `results/eager-set-*.txt`).
- **`tests/lint`, whole:** 3,458 of 3,462 at the tip, exactly the line's 4 by name: `proseComposed.walker` A0b, `proseCorpusBytes` GZIP and RAW, and `siteCoherenceRatchet` C1 (CONFIRMED, `results/lint-tip-412d798ac.txt`).
- **The builder's slice** (the 40 files of `results/cut3/gates.txt`) at the base 20017cd49 and the tip, by test name: **the base 36 files, 422 of 422 green; the tip 40 files, 448 of 448 green** (CONFIRMED, JSON reports in `results/slice/`).
  - Nothing green at the base fails at the tip.
  - Two titles changed, with their pins: `editSlice.test.js` A3, "SEVEN" to "EIGHT (CUT-3: `name_taken` joins)", and `addDecreeIntent.test.js` A5, "(CUT-3: `name_taken` joins)".
  - 26 tests are new: `personRenameGuard` 7, `personRenameCopyReferences` 7, `personNamingRefusal` 7, `personRenameRefusalLine` 3, and one each in `editShellPlusDoor` and the Surveyor's panel.
  - **The builder's "40 files, 448 of 448" is confirmed.**

## (8) THE RULINGS

- **K12-S21 ("the guard IS the rule's own null set for a collision of the new name"): TRUE AS BUILT, TOO NARROW AS A GUARD.**
  - It refuses nothing the rule would not null ((3)).
  - But the rule's null set is not the set of names that break the town:
    - the shields it reads leave out the services, which `personHoldsNameAlone` counts as holders, and the history events, which the copy's prose rewrites on the way back (STOPPERS 1, 2);
    - it compares with case kept while the dossier's key folds case (STOPPER 3);
    - it asks only whether the NEW name is another entity's form, never whether ANOTHER's current name becomes a form of the new name (STOPPER 4).
  - **K12-S21 (2)** ("a born collision made by a DM's hand: refused") is closed for a new person's naming. It is open for a rename of another person (STOPPER 4) and through the queue (L6, B2).
- **K12-S22:**
  - (1) the dead count: right; the tip's test names a dead card.
  - (2) the set-ups by the line's road: right; no assertion weakened.
  - (3) the naming doors guarded: right at authoring; the queue is L6, counted in (5).
  - The words: TOO NARROW. The staged batch door says "Rename not applied", no reason and no name.
- **K12-S23 (the naming doors refuse AT AUTHORING, the mutator the line's): RIGHT ON THE MUTATOR, TOO NARROW AT THE QUEUE.**
  - Replay never throws and never vetoes ((3)).
  - The authoring check reads the record and never the queue of a clock-bound town, so two Applies of one name make exact twins at the tick in every town I ran, while the batch cart, which reads its own newcomers, refuses the same pair. Reading the record plus the queued newcomers at authoring would close it without touching the mutator.
- **CUT-3 (road B: 124d back with the guard): THE GUARD DOES WHAT ITS RULING SAYS, BUT THE BAR IT WAS SET IS NOT MET.**
  - Over the chair's letters the walk is clean: every refusal byte for byte, every surviving chain with no u-letter at I1 0, I2 0, its put-back back.
  - The bar "over every surviving chain" fails on names the guard was never ruled to hold (services, history events), on case variants, and on the reverse door. Each is a class the LINE also fails, mostly worse.
  - So the choice is the chair's and the owner's: widen the guard, or name these as limits with their counts. What would close them, by this seat's reading (I build nothing):
    - hold at least the services' and history events' names for a person's rename; holding every stored name-bearing value (`storedNamesOf`), as the rule's shields already do, would close the class whole but refuses a median of 64 more names per town (the census, (3)), most of them labels no DM types;
    - compare folded for case and spacing, as `localNpcId` does;
    - refuse a rename whose new name makes another entity's CURRENT name one of its printed forms.

## NOT CHECKED

- **u2, a tradition's or festival's name:** no born town of the nine holds one among its stored names (`traditions[].name` is the lived world's), so the walk did not take it. It is the same open class as u3 by reading.
- **The walk beyond length 3 over the full alphabet:** length 4 covers the chair's letters and h only.
- **A real model's narration and the AI daily life:** my copies are built by the server's own passes with the seven references planted; they carry no daily life.
- **The UI fields' own handling of a typed name:** read only. No rename path folds case or internal spacing (`settlementRenameHelpers.js` trims the ends), so the variants reach the store as typed. My plants went through the store's actions, not keystrokes.
- **The batch door's receipt as rendered:** the receipt is CONFIRMED (`failed`, `rename_not_applied`); its words are read from `receiptExplanation`.
- **L5's engine roads** (successors, tick founders and practitioners), **L10 to L16:** not re-measured.
- **The every-leaf column on the 263 at this tip** (the fifth reading's K12-S17 column): queued, then stopped for time. The undo probe covers the free name on the 263 for record and copy; the walk and the grid cover the act orders.
- **Never touched:** cloud rows, the hosted database, the edge bundle, any deploy.
