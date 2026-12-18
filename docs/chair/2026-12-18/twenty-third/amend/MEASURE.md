# AMEND 1: the measure of a town editor before canon (M1 to M10)

Measured on `lane/amend-2026-12-18` at `3dec08d4758393696e4a9768750d8d9b81c29c67` (the twelfth merge), from 17:05 UTC
on 2026-12-18. No file of the product changes on this lane. Every count below comes from a run of a script under
`scripts/`, with its command beside it. A sentence marked READ was read and not run. Some reading was done by reading
helpers of this seat; what they reported and this seat did not run is marked READ like any other reading, and the
claims that decide the plan were checked by this seat against the file named.

The words used: a TOWN is one generated settlement record. A CHANGE is one of the eight of (M2): add or remove an
institution, a trade good, a crisis, a person. PATH A is a rebuild from the town's settings: the settings changed,
the whole engine run again with the same seed. PATH B is the pinned re-derivation the edit layer already has
(`src/domain/edit/dmLayer.js :: rederive`): the record's own collections held, the engine run again around them.

## (M1) The editor that is there

All READ, but the two gates (checked by this seat in the files named).

**There are two editors.**

1. THE LIVE ONE, "Edit dossier": a boolean toggled by `src/store/settlementSlice.js :: toggleEditMode`, opened by
   `src/lib/viewerAuthority.js :: viewerCanAuthor` (`AUTHORING_TIERS = ['premium', 'founder']`, or a live elevated
   role), drawn by `src/components/SettlementDetail.jsx` and inline controls in the tabs. This is what a paying maker
   has today.
2. THE NEW ONE, the decree editor (`src/components/edit/EditModeShell.jsx`, `CardEditorDialog.jsx`,
   `DecreeRegistryPage.jsx`, over `src/store/editSlice.js` and `src/domain/edit/`): gated by
   `src/store/authSlice.js :: canEditSettlement`, which reads `TIER_GATE[tier].settlementEditor === true &&
   isStaffRole(role)`. Staff only today; anyone else gets the shell's refusal.

**What a paying maker can change today, place by place (the live editor):**

| Place | What can be changed | How it is applied |
|---|---|---|
| People tab | a person's secret | words laid over the record: `settlementSlice.js :: applyUserEditAction` into `_userEdits` (`src/domain/userEdits.js`); no canon check |
| People tab, lifecycle | a person's alignment, temperament, role kind, goal (closed lists); away and back; ransom, rescue, recall | queued: `queueEdit(...)`, the pending bar, then commit (`src/domain/pendingEdits.js :: COMMITTABLE_EDIT_KINDS`) |
| Institutions tab | which powers a house backs | words laid over: `applyUserEditAction('institution', ...)` |
| Crisis tab | a crisis's cast line | words laid over: `applyUserEditAction('crisis', ...)` |
| Header | the town's name | queued: `queueEdit('rename-settlement')` |
| Edit Names panel | a person's or a power's name, carried to their neighbours | rename writers (`settlementRenameHelpers.js`); locked at canon |
| Make Changes (`src/components/settlement/EventComposer.jsx`) | 32 event verbs, among them add and remove an institution, add and kill a person, add a power, apply and resolve a crisis, add and remove a trade good | an event: `settlementSlice.js :: applyEvent`. In a draft it applies at once; in canon it goes on the timeline; in a canon campaign it waits for the next advance. Verbs from `src/domain/events/affordanceManifest.js :: authorableVerbs` |
| People and History tabs | re-roll the cast; re-roll the history | a section rebuild: `settlementRegenAction.js :: regenSectionAction` (draft only), then `src/domain/regenerationDelta.js :: deriveRegenerationDelta` shows before beside after |
| Edit header | "Apply Saved Configuration & Regenerate" | a whole new generation from the stored settings (path A of (M2)); its own note says the result will differ |

The Make Changes events are the nearest thing to the owner's add and remove today. They are a vocabulary of their
own, apart from the operation catalogue: `src/domain/events/mutateEntities.js :: addInstitution` appends a bare row
with no person, no services and no goods, and `removeInstitution` marks the row removed and weakens the powers tied
to it (READ). Neither works out what the house causes downstream.

**What the town is rebuilt from, and when.** (a) A section re-roll re-runs the cast or the history over the stored
settings. (b) The pinned re-derivation (`src/store/settlementRederiveAction.js :: regenerateWithLayer` into
`dmLayer.js :: rederive`) re-runs the WHOLE engine with the record's own seed and settings, holding the collections
the layer names (path B of (M2)); its one caller is `editSlice.js :: applyRosterDecreesAtTick`, at a campaign advance.
(c) The whole regenerate from the stored settings (path A).

**What `src/domain/edit/` holds, and what a page reaches:**

| File | What it is | Reached by a page today |
|---|---|---|
| `operations.js` (+ `operationsOffStage.js`, `operationsNpcRename.js`) | the catalogue of 22 operation kinds | through `editSlice.js`, in the staff shell only |
| `dmLayer.js` | the layer of the maker's own changes: `applyEdit`, `mintDmId`, `pinsFrom`, `rederive`, `appendMinted` | staff shell; the advance |
| `registry.js` | the registry of decrees (stage, reorder, withdraw, apply at a tick, revert) | staff shell; the advance |
| `guards.js` | the guard engine | staff shell, run with the EMPTY rule set: no guard fires |
| `guardRules.js` | the five guard rules | no page (tests only) |
| `mergeConsequence.js`, `recordMergeTree.js`, `recordInvariants*.js` | one edit's consequence merged three ways into a saved record; the town's consistency checks | no page (tests only) |
| `recordRegister.js`, `tracePartition.js` | which record keys are generated, saved-only, mergeable; the trace split by step | through `dmLayer.js` |
| `pools.js`, `fieldDeclarations.js` | 11 table pools with a dice; 19 editable fields over 6 kinds of card | staff shell |
| `phantoms.js`, `worldConditions.js`, `directives.js` | phantom neighbours; ten world predicates; the director's pins | staff shell and the world pulse |
| `directions.js`, `eventCatalogue.js` | realm directions; the authorable event catalogue | no page (tests only) |

Of the 22 operation kinds, five have a page, all in the staff shell: `set-field` (it writes the record for a
person's fields and notes only; institution, power and world-fact fields are refused), `add-faction`,
`add-institution`, `add-npc` (staged as decrees and minted at the next advance), and `make-peace`. The other
seventeen have none: `remove-faction`, `remove-institution`, `remove-npc`, the state and status sets, the relationship
set, the rename, the power moves, the off-stage war and trade rows and the two phantom rows.

**What this means for the town editor:** the pieces that come nearest are the staff shell's "+" (an add staged and
minted, a bare row, at an advance only), the Make Changes events (immediate in a draft, but bare and outside the
catalogue), and the dormant three-way merge (`mergeConsequence.js`), which was built for exactly "one edit's
consequence into a saved record" and is reached by nothing.

## (M2) The test that decides the cost

### How it was run

`node docs/chair/2026-12-18/twenty-third/amend/scripts/m2-change-diff.mjs <out.json>`, then
`node docs/chair/2026-12-18/twenty-third/amend/scripts/m2-table.mjs <out.json>` (about 30 seconds). The table is
stored in `results/m2-table.md`. Fourteen towns, fixed seeds `amend-m2-0` to `amend-m2-13`: thorp, hamlet, four
villages, four towns, three cities, two metropolises; seven terrains; six routes (road, isolated, river, port,
mountain pass, crossroads). Every town was generated twice and was equal letter for letter both times.

How each change was made (the script's head says the same):

| Change | Path A (settings, whole run again) | Path B (pinned re-derivation) |
|---|---|---|
| Add institution | `_institutionToggles[tier::shelf::name] = {require:true}`, an absent catalogue row of the town's tier | the layer's own `add-institution` mint (`applyEdit`), then `rederive` |
| Remove institution | the same toggle `{allow:false, forceExclude:true}`, the present row with the most people | the pin closure of `pinsFrom`, the row taken out of the held `institutions` |
| Add trade good | `_goodsToggles[tier_good_name] = {force:true}` | none: no layer op names a good |
| Remove trade good | `_goodsToggles[tier_good_name] = false`, a present export | none |
| Add crisis | `selectedStressesRandom:false`, the town's crises plus one | (the layer's world-fact `stressors` enters as settings, so it is path A) |
| Remove crisis | the same, the town's crises less one (4 towns had one) | as above |
| Add person | none: no setting makes a person | the layer's own `add-npc` mint, then `rederive` |
| Remove person | none | the pin closure, the person taken out of the held `npcs` |
| Controls | the crises named as they already are | everything held as it already is |

A person is UNTOUCHED when the change does not name them: not the added or removed person, not a person of the added
or removed institution. A person is REDRAWN when any of these moved: role, temperament, looks, goal, secret,
institution, hooks, memberships, standing.

### The table (results/m2-table.md, run at 17:13 UTC)

| change (path) | towns | applied | parts moved (mean) | gov changed | powers set changed | people ids kept | UNTOUCHED people redrawn | ties kept | conflicts kept | history kept | arrival redrawn |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A add institution | 14 | 14/14 | 14.9 | 10 | 11 | 424/492 | 337/424 | 117/491 | 4/19 | 65/70 | 8 |
| A remove institution | 14 | 14/14 | 14.8 | 10 | 10 | 416/492 | 329/416 | 108/491 | 4/19 | 64/70 | 7 |
| A add trade good | 14 | 6/14 | 2.9 | 0 | 0 | 492/492 | 0/492 | 491/491 | 19/19 | 70/70 | 0 |
| A remove trade good | 9 | 0/9 | 2.2 | 0 | 0 | 433/433 | 0/433 | 433/433 | 15/15 | 54/54 | 0 |
| A add crisis | 14 | 14/14 | 18.4 | 0 | 14 | 486/492 | 476/486 | 133/491 | 1/19 | 38/70 | 13 |
| A remove crisis | 4 | 3/4 | 13.8 | 0 | 3 | 111/112 | 106/111 | 25/111 | 1/5 | 9/14 | 3 |
| A control | 14 | 14/14 | 2.6 | 0 | 0 | 492/492 | 0/492 | 491/491 | 19/19 | 70/70 | 0 |
| B add institution | 14 | 13/14 | 8.7 | 0 | 1 | 491/492 | 270/491 | 243/491 | 7/19 | 69/70 | 3 |
| B remove institution | 14 | 12/14 | 10.2 | 1 | 2 | 479/492 | 271/477 | 263/491 | 7/19 | 61/70 | 3 |
| B add person | 14 | 14/14 | 1.0 | 0 | 0 | 492/492 | 1/492 | 491/491 | 19/19 | 70/70 | 0 |
| B remove person | 14 | 14/14 | 1.6 | 0 | 0 | 478/492 | 1/478 | 465/491 | 17/19 | 70/70 | 0 |
| B control | 14 | 14/14 | 0.1 | 0 | 0 | 492/492 | 1/492 | 491/491 | 19/19 | 70/70 | 0 |

"parts moved" counts top-level parts of the record whose content differs (the trace and the receipt left out); the
controls show the floor (path A's 2.6 are the settings themselves and the crisis's stored copy). No town was renamed
by any change. No person's NAME moved under any change: the names column of the full JSON reads 0 everywhere.

What moved in untouched people, summed over the fourteen towns (the same run):

| change (path) | goal | secret | hooks | memberships | standing | temperament | goal redrawn although every power it names still stands |
|---|---|---|---|---|---|---|---|
| A add institution | 309 | 35 | 35 | 116 | 62 | 34 | 270 |
| A remove institution | 301 | 45 | 33 | 113 | 60 | 35 | 263 |
| A add crisis | 406 | 177 | 422 | 61 | 43 | 0 | 406 |
| B add institution | 233 | 42 | 3 | 33 | 29 | 2 | 233 |
| B remove institution | 225 | 44 | 19 | 40 | 37 | 45 | 224 |

### What it says, in plain words

1. **Path A, the rebuild from settings, breaks rule R1 for institutions and crises.** One added or removed
   institution redraws about four people in five whom the change does not name (337 of 424), redraws three ties in
   four, and replaces almost every conflict (4 of 19 kept). The government changed in 10 of 14 towns and the set of
   powers in 11. One added crisis redraws nearly every person (476 of 486), mostly their goals and hooks. The names
   and the ids hold; the people behind them do not. A goal can follow a crisis honestly, but 270 of the goals redrawn
   by an added institution named only powers that still stand. Temperament, which reads nothing of a house, moved for
   34 people. That is uncaused change, counted.
2. **Why, by the code** (checked by this seat): each step draws from its own stream, forked from the seed by the
   step's name (`src/generators/pipeline.js :: runPipeline`, line 267, `rng.fork(name)`), so a change in one step
   does not shift the start of another's draws. But inside a step the draws run one after another and depend on what
   came before: the institution roster draws once per catalogue row in order, and a forced row takes no draw, so every
   row after it re-rolls (`src/generators/steps/assembleInstitutions.js`, its own comment near line 605 says so);
   and the people's goals, ties and secrets are dealt over a roster-wide list of lines already taken, so one new house
   changes what is left for the others. A changed roster then changes power, which changes goals, conflicts and ties.
3. **Trade goods have no working settings path.** The goods toggle adds a good in 6 of 14 towns and removes it in 0
   of 9: an export comes from several writers (the goods table, the town's resources and chains, the route lists),
   and the toggle reaches only the first. Where it did act, nothing else moved (0 people, 0 ties): a good is read
   late and by little.
4. **A crisis is not always the maker's to remove.** In one of four towns the famine came back: a crisis can be
   brought by the town's own state (its food), not only by a draw. R4 must list it with its reason.
5. **Path B holds people well, and holds nothing else.** Adding or removing a PERSON by path B moves nothing but that
   person and their own ties (26 ties lost over 14 removals, each naming the removed person; two conflicts lost). The
   control moves one field in one town (a person's absent `institution` read back as `null`), so the floor is clean.
   But path B's held set is only the collection named and what the runner demands with it (`npcs` and
   `relationships` for a person). An institution held or dropped in path B still redraws 270 of 491 people, because
   the people are not held with it and are dealt again over the changed roster. In 1 of 14 towns the added
   institution did not stay (a later pass of the engine took it out again); in 2 of 14 the removed one came back.
6. **The person path B adds is a bare row.** `node docs/chair/2026-12-18/twenty-third/amend/scripts/m2-newcomer.mjs`:
   the `add-npc` mint puts on the roster exactly `{id, name, role, status}`, with no temperament, looks, goal, secret,
   hooks, memberships and no tie. The owner's "with full detail and ties" is not there today.
7. **Ids.** A person's id is made from the name of their house (`npc_<house>`, `_2` on a repeat), so it holds across
   a rebuild while the house stands (424 of 492 kept in path A; the rest are the people of a house added or dropped
   and the people a changed power structure brings or takes). Institutions and powers carry no id at all: they are
   known by name (READ, (M7)).

**THE COST IT DECIDES.** A town editor cannot be built on a rebuild from settings, nor on today's pinned path alone,
without breaking R1 for every institution and crisis change. It needs its own SCOPED operations, one per kind of
change, that hold the rest of the record and work out only what the change causes: for a person, path B already does
this (and lacks only the detail and the ties); for an institution, a crisis and a trade good, a scoped operation does
not exist and is the bulk of the work. (M6) and (M10) say what it takes.

## (M3) The catalogues

PENDING: written at the next push.

## (M4) What reads what

PENDING: written at the next push.

## (M5) The pools

PENDING: written at the next push.

## (M6) Rule R5 against the engine

PENDING: written at the next push.

## (M7) The maker's words and hides across a rebuild

PENDING: written at the next push.

## (M8) Canon

PENDING: written at the next push.

## (M9) Free and paid

PENDING: written at the next push.

## (M10) A plan in units

PENDING: written at the next push.
