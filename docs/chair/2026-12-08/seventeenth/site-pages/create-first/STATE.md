# SITE-PAGE CREATE FIRST: STATE (base `be48e037e3faa304a1d468331358c342d1ddeec4`)

A BUILDER seat of the seventeenth chair: Create's first screen (what a visitor or a member sees at /create before a
mode is chosen), as the accepted sample draws it. A FULL PAINTING: no wash. Branch
`lane/site-page-create-first-2026-12-08`, cut from the join `lane/fourth-join-2026-12-06` at be48e037e3. The two forms
are `lane/site-page-create-2026-12-08`'s. The measure of this screen is that lane's
`docs/chair/2026-12-08/seventeenth/site-pages/create/part0/first.md` (its (a), (ii), (g), (h)) and `part0/common.md`
(its (iv), the Founding Worlds); they are not repeated here.

## UNITS

| Unit | What | Commit |
|---|---|---|
| (A) | Tables (c) to (f) of the first screen | c932dd2c7 |
| (B) | Guards: the census, the act, the old component's markup (`tests/components/createFirstScreen.guards.test.jsx`, fixtures `tests/components/__fixtures__/foundingWorlds.{idle,refused}.html` recorded at the base) | 28d51db2e |
| (C) | The hook `src/hooks/useSampleFork.js`; FoundingWorlds.jsx on it, its markup unchanged | this push |
| (D) | The cards, mounted on this screen | not yet |
| (E) | The two cuts (each its own commit); one gold action | not yet |
| (F) | At 390, the gauge on one row | not yet |

## PART 0, THE FIRST SCREEN'S TABLES (c) TO (f)

Taken on the base by the proof tool (`node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build
--tree ../base --work <w>`, then `take --work <w> --out <run> --chromium /opt/pw-browsers/chromium`), 2026-12-08 about
21:40 UTC. Printed words, proof tool: a visitor 169 (1440 and 390), a member 168, a visitor at the day's cap 258. The
landing 1080 at 1440, 48 at 390.

### (c) IDS AND ANCHORS

The first screen carries NO element id and no in-page anchor (searched: `id=` in HomeHero.jsx, WizardEmptyState.jsx,
ModeSelector.jsx, FoundingWorlds.jsx: none). It carries one test id, `data-testid="founding-worlds-plate"`
(FoundingWorlds.jsx), read by no e2e file; and named regions: `section[aria-label="Founding worlds"]`,
`section[aria-label="Anonymous settlement generator"]` (a visitor's hero), `section[aria-label="Welcome back. Instant
generator"]` inside `section[aria-label="Forge a settlement"]` (a member), `[role=group][aria-label="Settlement size"]`
(the gauge). Links into /create: every one is the bare path `/create` (or `onNavigate('generate')`), never a hash; the
list of sites is the measure's `part0/basic.md` (c) (31 sites). All resolve to this screen when no mode is held, and
keep doing so: no route, path or id is changed by this lane.

### (d) THE PINS (tests that read a file this lane changes)

By `grep -rlE <name> tests e2e scripts`. "Moves" says whether this lane's change moves it.

| File changed | Pins | Moves |
|---|---|---|
| `generate/FoundingWorlds.jsx` (unit C: the act leaves; the markup stays) | foundingWorlds, foundingWorldsForkRefusal, createHeadersOnPlates (first-screen part), refusalDoesNotTravel, refusalSaysItOnce, tierStockImageCards, silentRefusalSurfaces: RENDER it, stay green. phoneChromeFloor and publicChromeFloor censuses (rows for the file: the markup is unchanged, figures unchanged). observedShapeReaders baseline (names the file) | `tests/store/generateStrayConfigSeed.test.js:104`, `tests/store/sampleForkPriorities.test.js:109`, `tests/data/sampleSettlements.test.js:329` READ ITS SOURCE for the fork's code; `tests/lint/refusalNoticeCoverage.walker.test.js` finds surfaces by their store reads. These four follow the code to the hook: the assertion of each unchanged, the path re-targeted (unit C; listed for the chair) |
| `GenerateWizard.jsx` (its first-screen branch only, units D and E) | refusalSaysItOnce:233 (`/<FoundingWorlds/` in the source: the new cards are `FoundingWorldsCards`, which it still matches, and they are the sample strip, so its meaning holds unedited), createModeAsksBeforeDiscard and wizardBackOrigin (mock FoundingWorlds.jsx to null), generateWizard.smoke, wizard.smoke, createHeadersOnPlates (forms' part: not mine) | at unit D |
| `HomeHero.jsx` (units E, F) | homeHeroAnonGauge (names `hero.v2.ctaTemplate`), homeHeroGaugeOneRow, homeHeroEngineRefusal, homeHeroInstantOrigin, homeHeroStageBackdrop, homeHeroStaleDeploy, rawButtonBaseline, lucideTotality, deepCraftKillList, phoneChromeFloor, publicChromeFloor, signInUnlocks, tierFacts.contract, e2e flow-a, flow-b, mobile-pointer-targets | at units E, F |
| `src/copy/en.js` (`hero.v2.ctaTemplate`, unit E) | homeHeroAnonGauge:86 (reads the key, not the string) | no |

### (e) WHO ELSE RENDERS IT

`generate/FoundingWorlds.jsx`: Create's first screen (GenerateWizard.jsx:375, static) AND the landing's commons fallback
(home/LandingBelowFold.jsx:69 lazy, :301 warmed, :329 mounted when the gallery is thin). The proof build's landing shows
it ("Founding Worlds" prints once in landing@1440). `HomeHero.jsx`: only WizardEmptyState. `WizardEmptyState.jsx`: only
GenerateWizard. `ModeSelector.jsx`: GenerateWizard and WizardEmptyState. So a change inside FoundingWorlds.jsx moves the
landing; a change inside HomeHero, WizardEmptyState or the first-screen branch of GenerateWizard moves only /create.

### (f) THE WORDS (by `tools/words.mjs <run> create create-member`)

The fragment is the product's own screen with the chair's record's `samples/create/first-edits.js` applied, so (f) is
the product's printed lines with that file's swaps. Every row not shown below is SAME (70 rows: 27 a visitor's, 43 a
member's). No SAMPLE-NEW row. No GONE row that no ruling names. Of the file's eight swaps, six print nothing at this base
(their words were already ruled and built: "Generate a <size>", "Basic Generate", "Advanced Generate", the "Pick a
size" line, "Start somewhere already alive.", ": no two the same").

| The product prints (a visitor) | The fragment prints | Mark |
|---|---|---|
| Forge a town → | Forge a town | RULED: the seventeenth chair, ruling 2 (the arrow cut, a visitor); unit E |
| Free anonymous generations are capped at town size. Sign in to push further. Sign in . | Free anonymous generations are capped at town size. Sign in to push further. | RULED: the seventeenth chair, ruling 2 (the trailing "Sign in" cut, a visitor); unit E |

A member's screen: every row SAME.

## THE GUARDS (unit B), BY EXECUTION

`tests/components/createFirstScreen.guards.test.jsx`, 12 arms, GREEN at the base: the census by name (a visitor 6:
"Town 300–2,500", "Forge a town →", "Sign in", "Visit Cnocby", "Visit Mossgate", "Visit Black Crag"; a member 12: six
stations, "Forge a town", "Basic", "Advanced", three "Visit"); the act on each mount of the cards (a visitor and a member
times three samples: `updateConfig` gets `{...migrateSettlementConfig(forkConfigFor(sample)), _forkedFromSample: id}`,
`generateSettlement` gets `forkSeedFor(sample, forkIdentity(user id))` with `{intent: sampleFork, at: FOUNDING_WORLDS}`,
then `onNavigate('generate')` once; a refusal and a throw never navigate); the old component's markup, idle and with a
refusal, equal to the files recorded at the base. PLANT (the seed salted by the constant 'anon' and one margin changed in
FoundingWorlds.jsx): 8 of 12 red; restored byte for byte (`git diff` empty).

## THE HOOK (unit C), BY EXECUTION

`src/hooks/useSampleFork.js` holds the act of "Visit <name>" (the store reads, the busy id, the fork, the refusal's
attribution), moved unchanged from FoundingWorlds.jsx with its history; it returns `{ forkSample, busyId, refusal }`.
FoundingWorlds.jsx keeps its markup line for line (only `refusal={refusal}` in place of the inline `raisedHere(...)`).
Its store reads are the hook's only: `generateSettlement`, `updateConfig`, `auth.user?.id`, `lastRefusal`,
`clearRefusal`. The landing's lazy edge pulls nothing new (the hook's imports were FoundingWorlds.jsx's own).

PROOF. The guards: 12 of 12 green on the tip (the markup files equal). The proof tool, the base beside the tip's tree
(built dirty, 6 files): landing@1440 and @390, create@1440 and @390, create-member@1440 and @390: 0 pixels changed,
text equal, words equal (1080, 48, 169, 168). The landing at 1440 shows the commons (prints "Founding Worlds").
Green by name: foundingWorlds, foundingWorldsForkRefusal, createHeadersOnPlates (both arms), refusalDoesNotTravel,
refusalSaysItOnce, tierStockImageCards, silentRefusalSurfaces, generateStrayConfigSeed, sampleForkPriorities,
sampleSettlements, refusalNoticeCoverage.walker (13 of 13). eslint clean on the changed files.

FOUR GUARDS FOLLOW THE CODE TO THE HOOK (assertion unchanged; for the chair's veto). Each read FoundingWorlds.jsx's
SOURCE for the fork's code, which now lives in the hook:
- `tests/store/generateStrayConfigSeed.test.js:104` and `tests/store/sampleForkPriorities.test.js:109`: the path read
  is `src/hooks/useSampleFork.js`.
- `tests/data/sampleSettlements.test.js:329` (guard-the-guard: door 1 of the fork doors): `src/hooks/useSampleFork.js`.
- `tests/lint/refusalNoticeCoverage.walker.test.js`: a component that calls `useSampleFork(` counts as a surface that
  can be handed a refusal (else the floor of 7 falls to 6 and the cards leave the walk), and in arm 6a the hook's code
  is judged with such a component's. PLANT (the hook renders `lastRefusal` unattributed): arms 6 and 6a red; restored.

## FOR THE OWNER'S VETO (old beside new, in a visitor's words; wave 1)

None yet (unit E adds the two cuts).

## FOR THE OWNER'S SIGNING

None yet.

## REDS AT THE BASE THAT ARE NOT MINE (same at base and tip, said once)

`tests/components/phoneChromeFloor.census.test.js` (/create floored 624 to 625, /settlements 869 to 870),
`tests/lint/observedShapeReaders.walker.test.js` (2 arms: reads 2198 against 2197), `tests/lint/writerReach.walker.test.js`
(stressTypes on _config). Compared failure text base beside tip: identical.

## RESUME PLAN

1. `npm ci`; a base worktree at be48e037e3 (`git worktree add --detach ../base be48e037e3`, `ln -s ../settlement-engine/node_modules ../base/node_modules`); the base's proof run as in part 0.
2. Units in order (B) to (F), one push each with this file current. Gates by name through `sh scripts/gate-tail.sh`.
