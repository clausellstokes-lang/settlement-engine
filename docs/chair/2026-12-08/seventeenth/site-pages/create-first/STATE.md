# SITE-PAGE CREATE FIRST: STATE (seat 2 started at `git rev-parse HEAD` = 8954094bcf296899358dcafa58042a8903d5a4ac; base `be48e037e3faa304a1d468331358c342d1ddeec4`)

The first screen is listed nowhere on the ground: it keeps today's painting. (The chair, 22:24 UTC; held by arm 6 of
`tests/components/createFirstScreen.guards.test.jsx`: on a `generate.pages` table listing `basic` and `advanced`, no
mode resolves to ground 'today', a form to the wash; `first` planted into the table: 1 red; restored.)

CLOSED `SITE-PAGE CREATE-FIRST STOP proofs` by seat 2 at its context line (2026-12-08, about 23:20 UTC), as the chair's
22:40 message allows. BUILT AND PUSHED by seat 2: (D), (E1), (E2), (E3), (F), the chair's correction of the picture
(a8e454026), the pictures (19c5cc3e5, sent; the first set 110c09b00 is superseded). NOT DONE: the proofs on the
corrected tree, the pictures' removal, the close. A successor starts from the RESUME PLAN below.
SEAT 2's merges of the join: 25593112d2 at fe923b10cc (bd50d18cc HELD by ancestry), then its new tip 069debb206 at
f86847db28 (the Guide; `WASH_NAMES` and `VIEW_GROUNDS` taken whole, nothing of this lane's in them; the outline
generator's `--check` green).

THE GROUND, HELD (asked of the chair about 22:15 UTC; ANSWERED 22:17: `first` is listed nowhere on the ground): the chair's item 4 lists the page
`first` in `VIEW_GROUNDS.generate.pages`; any line there puts the first screen ON THE WASH (the veil and the paper's
outline), against the sixteenth chair's ruling 4 on Create ("it stays a full painting"), this file's "A FULL PAINTING"
and the recipe's item 7(b). NO LINE IS ADDED; the first screen stands on today's ground. If the chair names an outline
and a width, the line to add is one of its own in the forms lane's entry:
`first: Object.freeze({ wash: '<name>', width: '<width>' }),`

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
| (C) | The hook `src/hooks/useSampleFork.js`; FoundingWorlds.jsx on it, its markup unchanged | 5a115e8ff (sent to the chair) |
| (D) | The cards in the grammar on the hook (`generate/FoundingWorldsCards.jsx`), mounted on this screen | this push (seat 2) |
| (E) | (E1) the arrow 7e6d7b35f; (E2) the trailing "Sign in" e9a2935a8; (E3) one gold action, the note in the grammar 9ac4540da | seat 2 |
| (F) | At 390, the gauge's names alternate under a gold-700 leader (one row held since P17) | dbcc8089f (seat 2) |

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

## THE CARDS (unit D), BY EXECUTION

`src/components/generate/FoundingWorldsCards.jsx` (new): takes `{ onNavigate }`, calls `useSampleFork({ onNavigate })`,
reads nothing else of the store, brings its own `.sg` root and both stylesheets (`siteGrammar.css`, and its own
`src/styles/foundingWorldsCards.css`, every selector under `.sg`). Drawn in the grammar: a working sheet with the house
hairline on the CARD surface (inline, ruling 5: never bare on the painting); `sg-head` with the h2 "Founding Worlds" and
the lead as `sg-deck`; the RefusalNotice under the lead; `sg-cards` (three across, one at 900 px and under), each an
`sg-card` with the picture as THE OLD STRIP in the house ring (the chair, 22:40 UTC, correcting "square" to square
corners: the card's full width at FoundingWorlds.jsx's SAMPLE_PLATE_IMAGE_H, cover, the same crop; the new file holds
the constant and `tests/components/foundingWorldsCardsPlate.test.jsx` holds it equal to the old file's, read from its
source, at 1440 and at 390: 2 of 3 red on the 1:1 tree, green after; the 1:1 rule planted back: 2 red), the h3 name, "tier · terrain" capitalised by class, the teaser, the
tags as a list, and "Visit <name>" ("Visiting…" while busy) in the PLAIN face (Button `variant="secondary"`) at the
card's foot. Every word is the old component's, to the character. `generate/FoundingWorlds.jsx` is unchanged byte for
byte (the landing keeps it; the guards' markup files equal).
GenerateWizard.jsx, the two lines changed (the first-screen branch only): line 36 `import FoundingWorlds from
'./generate/FoundingWorlds.jsx';` became `import FoundingWorldsCards from './generate/FoundingWorldsCards.jsx';`, and
line 375 `<FoundingWorlds onNavigate={onNavigate} />` became `<FoundingWorldsCards onNavigate={onNavigate} />`.
The strip is in GenerateWizard's lazy chunk: the render-blocking sheet stays free of the grammar.

GUARDS ADDED (`tests/components/createFirstScreen.guards.test.jsx`, 12 to 23 arms): the new cards in `CARD_MOUNTS`
(the act's 8 arms run on both mounts); arm 4, a visitor and a member, the strip on the first screen is the grammar's
cards (not the old plate) and every word of it (heading, lead, each name, teaser, tag and "Visit") has an ancestor on
the CARD surface; and with a refusal shown, the notice on the paper too. PLANT (the sheet's inline CARD removed): the 3
surface arms red, 20 green; restored (cmp equal). `tests/design/siteGrammarSheet.test.js`: one arm, the cards' own sheet
under `.sg` with no breach (the recipe's step 6).
GREEN BY NAME on the tip: the guards (23), siteGrammarSheet, createHeadersOnPlates (its first-screen arm renders the
old component, unedited), refusalSaysItOnce, refusalNoticeCoverage.walker, createModeAsksBeforeDiscard,
wizardBackOrigin, generateWizard.smoke, wizard.smoke, deepCraftKillList, lucideTotality, rawButtonBaseline,
publicChromeFloor, negativeAssertionAnchor.walker, sovereigntyLightingContract.walker `-t "EACH-FAMILY PARK DEBT"`;
eslint clean on the four files. refusalNoticeCoverage.walker: the new cards call `useSampleFork(`, so they count as a
surface handed a refusal (its surfaces 7 to 8, by its rule at line 150; the floor `>= 7` at line 311 unedited; green).
PHONE CHROME FLOOR, A FIGURE FOR THE OWNER'S SIGNING (not re-recorded): `/create` floored 625 at the base (row 624,
red at the base already) to 622 on the tip, and `ruled` 5 to 4: the old cards' inline sizes left Create, the new cards
carry theirs by class (14 px and up, the grammar's floor). Every other row of that census is the base's red, unchanged.

HOW ANOTHER PAGE MOUNTS THE CARDS (the empty Gallery, the landing's commons):
1. `import FoundingWorldsCards from '<path>/generate/FoundingWorldsCards.jsx';` (it imports its own two stylesheets).
2. Render `<FoundingWorldsCards onNavigate={onNavigate} />`; it needs nothing else, and the act is the hook's.
3. It is its own `.sg` root with its own room (`.sg.sg-fw`): do not wrap it in another `.sg`; on a wash it may drop the
   inline CARD only by a ruling (ruling 5 holds it on a painting).
4. Add the mount to `CARD_MOUNTS` in `tests/components/createFirstScreen.guards.test.jsx` (the act held on it).
5. The landing's reserve (SAMPLE_PLATE_H) need not move: the picture is the old strip's height (the chair, 22:40 UTC).

## THE CUTS, ONE GOLD ACTION, THE GAUGE (units E and F), BY EXECUTION

(E1) `src/copy/en.js` `hero.v2.ctaTemplate` 'Forge a {tier} →' to 'Forge a {tier}' (only HomeHero reads it; the
landing does not draw HomeHero). The guards' visitor census 'Forge a town →' to 'Forge a town' in the same commit.
(E2) `src/components/HomeHero.jsx`, the anon footnote: the `{onSignIn && (...Sign in ...)}` block and its full stop
removed, the unused `GOLD_TXT` import with it; "Sign in to push further." stays (it is `hero.note`), the header's
"Sign in" stays. The visitor's census 6 to 5 in the same commit: "Town 300–2,500", "Forge a town", "Visit Cnocby",
"Visit Mossgate", "Visit Black Crag". A member's census: 12, unchanged.
(E3) ONE GOLD ACTION: "Forge a town". The interrupted save's note is `src/components/generate/InterruptedSaveNote.jsx`
(its own `.sg` root and `src/styles/interruptedSaveNote.css`), mounted by GenerateWizard's first-screen branch in place
of the ClerkNote block (GenerateWizard: the block of 18 lines from `{restorableDraft && (` to its `)}` became one
`<InterruptedSaveNote draft={restorableDraft} onRestore={handleRestoreDraft} onDiscard={handleDismissDraft} />`, and
one import line). Every word kept ("A save was interrupted", "Your unsaved <tier> \"<name>\" is still here.",
"Restore", "Discard"). Drawn: the CARD surface inline with the house hairline (ruling 5); the left stripe becomes a
rubric head over a hairline (oxblood, Nunito 14 px capitals); "Restore" plain (Button `secondary`), 44 px, ink-deepest,
weight 800; "Discard" ghost, 44 px, weight 600. Arm 5 of the guards (a visitor and a member): the note drawn with its
words on the paper, "Restore" 44 px and 800, "Discard" not 800, and the gold buttons of the screen exactly ["Forge a
town"]. PLANT (Restore back to primary): 2 red; restored (cmp equal). The note's place on the first screen at 1440 and
at 390 is MEASURED in the pictures' run (a browser arm; jsdom cannot hold a place).
AT THE DAY'S CAP: "Create free account →" stands where "Forge a town" stood and is then the screen's one gold action;
the cap's button keeps its arrow (the chair's answer (iii); the arrow's cut is ruled for "Forge a town" alone).
(F) HomeHero's `GaugeStation` takes `lower` (every second station); at phone width only: a station's minimum width 0
with its overflow shown, the lower names' mark 38 px above them with a hairline leader (an `aria-hidden` span, the
rule's GOLD_DEEP = gold-700 #8C6F32), names and figures `nowrap`. The figures were already 12 px (the phone floor, by
`chromeFontSize`): nothing to sign. Desk width unchanged (the control arm). New file
`tests/ui/createFirstGaugeAlternates.test.jsx`: on the base 2 of 3 red (the control green); green on the tip.
GREEN BY NAME (E and F): the guards (25), siteGrammarSheet, homeHeroAnonGauge, homeHeroGaugeOneRow,
homeHeroEngineRefusal, homeHeroInstantOrigin, homeHeroStageBackdrop, homeHeroStaleDeploy, signInUnlocks,
tierFacts.contract, rawButtonBaseline, lucideTotality, deepCraftKillList, publicChromeFloor; eslint clean.
THE NEW TEST FILE'S WALKERS: negativeAssertionAnchor.walker 9 of 9 green before and after; sovereigntyLightingContract
`-t "EACH-FAMILY PARK DEBT"` 1 green before and after. (That walker's arm "THE CENSUS IS AN ASSERTION" is red on the
base and on the tip alike: not mine.) phoneChromeFloor: /create 625 at the base to 622 (unit D, listed for signing),
F and E move it no further.

## FOR THE OWNER'S VETO (old beside new, in a visitor's words; wave 1)

| Where | Today | Rebuilt |
|---|---|---|
| A visitor's button | "Forge a town →" | "Forge a town" |
| A visitor's footnote | "Free anonymous generations are capped at town size. Sign in to push further. Sign in ." | "Free anonymous generations are capped at town size. Sign in to push further." (the header's "Sign in" stays) |
| The sample towns' "Visit <name>" (three) | gold | plain |
| The interrupted save's "Restore" | gold | plain, told by ink and weight |
| The sample towns' cards | plates bare on the painting | three cards in the grammar on one sheet of paper, today's picture strip |
| The first screen's length | 1188 px at 1440, 2329 at 390 | 1453 at 1440, 2532 at 390 (the grammar's type and room) |
| The size gauge at 390 (a member) | six names on one line, figures wrapping | names alternate on two lines under a gold leader, nothing wraps |
| At the day's cap | "Create free account →" | the same, the screen's one gold action; the cap's button keeps its arrow |

## FOR THE OWNER'S SIGNING

`tests/components/phoneChromeFloor.census.test.js`, the row `/create`: recorded 624, the base 625 (red already), the
tip 622, and `ruled` 5 to 4 (unit D: the old cards' inline sizes left Create; the new cards set theirs by class, 14 px
and up). Not re-recorded: the figure is the owner's to sign.

## REDS AT THE BASE THAT ARE NOT MINE (same at base and tip, said once)

`tests/components/phoneChromeFloor.census.test.js` (/create floored 624 to 625, /settlements 869 to 870),
`tests/lint/observedShapeReaders.walker.test.js` (2 arms: reads 2198 against 2197), `tests/lint/writerReach.walker.test.js`
(stressTypes on _config). Compared failure text base beside tip: identical.
Seat 2 adds: `tests/lint/sovereigntyLightingContract.walker.test.js`'s arm "THE CENSUS IS AN ASSERTION" (red at
fe923b10cc and on the tip alike); the phone census's rows for /about/guide, /roadmap, /terms, /privacy, /refunds,
/about/what-this-is, /account, /gallery, /realm, /map, /settlements (the join's, unchanged by this lane).

## THE PROOFS SO FAR (ON THE 1:1 TREE dbcc8089f, BEFORE THE CORRECTION: A REFERENCE, NOT THE PROOF)

The proof tool, fe923b10cc beside dbcc8089f, 150 page-widths: 130 equal to the pixel (the landing, create-basic,
create-advanced, create-made among them); the 20 that moved are all /create's first screen: create, create-anon-cap,
create-member, create-member-back, and auth-modal, account-menu, palette, feedback, surveyor (overlays on /create) and
not-found (/no-such-page draws the first screen under its notice), each at 1440 and 390. Words: a visitor 169 to 167,
at the cap 258 to 256, a member 168 to 168. contrast.test.js and pageClashCensus.walker green.
SCROLL (scrollCost.mjs, 3 runs, worst share, max raster a frame; dropped/frames per run), same served builds:
/create 1440 base 9.09% 21.3 ms (3/33, 1/33, 1/33), tip 15.48% 21.0 ms (13/84, 12/84, 12/84); /create 390 base 0.00%
5.2 ms (0/153 x3), tip 0.00% 5.1 ms (0/246 x3); /terms 1440 base 6.17% 21.7 ms (2, 20, 2 of 324), tip 27.47% 29.5 ms
(38, 89, 4 of 324); /pricing 1440 base 9.26% 19.1 ms (4, 8, 25 of 270), tip 2.22% 18.1 ms (3, 1, 6 of 270); /terms
390 0.43% / 0.22%; /pricing 390 0.39% / 0.59%. /terms and /pricing are unchanged pages: their spread (6% to 27%) is
the run's noise. Read by the rule: /create at 1440 is under two screens on the base (1188 of 900), so it is held
against the worse of /terms and /pricing in the same run (27.47%): 15.48% passes; at 390 0.00% beside 0.00% passes.
THESE ARE ON THE 1:1 TREE: retake them on the corrected tree.

## RESUME PLAN (from this file alone; the branch tip is 19c5cc3e5 or later)

0. SET UP: `npm ci`; a base worktree at fe923b10cc (`git worktree add --detach ../base fe923b10cc`, node_modules
   linked); `T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs`.
1. THE PROOFS ON THE CORRECTED TREE: `node $T build --tree ../base --work <pb> && node $T take ...` and the same for
   the tip, `node $T compare <run-base> <run-tip> --md <proof.md>`: expect the same 130 equal and only the first
   screen's 20 moved. Scroll: serve both e2e builds, `site-ground/tools/scrollCost.mjs --route /create|/terms|/pricing
   --width 1440|390 --runs 3`, read by the share rule above, counts and frames beside every share.
2. Merge the join again if it moved (step 9: keep every lane's `WASH_NAMES`/`VIEW_GROUNDS` lines; this lane adds
   none), the gates by name again (the list in units D, E, F above, the recipe's step 7, viewPages, viewPageGround).
3. Remove the pictures in a commit of their own (`git rm -r .../create-first/pictures`), STATE current, close
   `SITE-PAGE CREATE-FIRST BUILT <sha>` and report to the chair (session_019yED1SKqbHW8cJMgVvEVp3): the sha first, at
   most twelve lines, what a visitor now sees, then the rows for the owner's veto.

## THE OLDER RESUME PLAN (seat 1's; steps 1 to 4 are DONE, kept for the record)


0. SET UP. `git checkout lane/site-page-create-first-2026-12-08 && npm ci`. A base worktree:
   `git worktree add --detach ../base be48e037e3 && ln -s ../settlement-engine/node_modules ../base/node_modules`. The
   base's proof run (about 15 minutes, background it): `T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs;
   node $T build --tree ../base --work <pb> && node $T take --work <pb> --out <run-base> --chromium /opt/pw-browsers/chromium`.
   Read, and no more: the chair's prompt (the seating message's rulings 1 to 7), the start files
   (`git show origin/lane/chair-2026-11-08:docs/chair/2026-12-08/seventeenth/prompts/START-SITE-PAGE-SAMPLED.txt` and
   `START-SITE-PAGE.txt`), the grammar `docs/chair/2026-12-05/sixteenth/site-look-research/samples/grammar/GRAMMAR.md`
   (chair's record) with `src/styles/siteGrammar.css` and `src/components/legal/LegalPage.jsx` (the worked example), the
   sample `samples/create/first-edits.js`, `first-in.css`, `extra.css`, and `src/components/generate/FoundingWorlds.jsx`
   (the markup the cards redraw), `src/hooks/useSampleFork.js`, `tests/components/createFirstScreen.guards.test.jsx`.

1. UNIT (D), THE CARDS. A new file `src/components/generate/FoundingWorldsCards.jsx` (THE NAME IS CHOSEN: the wiring
   pin `tests/components/refusalSaysItOnce.test.jsx:233` asks GenerateWizard's source for `/<FoundingWorlds/`, which
   `<FoundingWorldsCards` meets, and the cards are the sample strip, so that pin holds unedited). It takes
   `{ onNavigate }`, calls `useSampleFork({ onNavigate })` and reads NOTHING else of the store and no page's class (the
   empty Gallery and the landing will mount it later). Draw, in the grammar, every word FoundingWorlds.jsx prints, to
   the character: "Founding Worlds" (h2); "Fork one of these curated settlements into your own draft, all deterministic
   from their seed."; per sample (from `SAMPLE_SETTLEMENTS`) the picture (`tierStockImage(sample.tier)`, alt
   `A ${sample.tier} of the kind ${sample.name} is`) as a PLATE in a hairline frame, square, no shadow; the name (h3);
   `${sample.tier} · ${sample.terrain}` (capitalised by class, no word changed); the teaser; the tags as a list;
   "Visit <name>" ("Visiting…" while busy) in the PLAIN face (Button primitive `variant="secondary"`, the sample's
   `--oc-btn-*` face; NOT primary). The `<RefusalNotice refusal={refusal}>` above the cards, as today. ON PAPER THAT IS
   OPAQUE: the header and the cards stand on a house surface (inline `background` of a theme token such as CARD or
   CARD_HDR, so the plates test's walker would find it) and never bare on the painting (ruling 5). A rule the grammar
   lacks goes in a stylesheet of this component's own under `.sg` (never `siteGrammar.css`). Keep a fixed picture
   height only if the landing's reserve will need it (it is not mounted there yet; say so in STATE).
   MOUNT: in `src/components/GenerateWizard.jsx`, the first-screen branch ONLY (today line 375,
   `<FoundingWorlds onNavigate={onNavigate} />`, and its import at line 36) becomes `<FoundingWorldsCards ...>`; say in
   STATE every line changed (the forms' lane changes the form's section of the same file).
   GUARDS: add `['generate/FoundingWorldsCards.jsx (Create\'s first screen)', FoundingWorldsCards]` to `CARD_MOUNTS` in
   the guards file (the act must hold on both); the census arms stay as they are (6 and 12). Add an arm of your own
   that the new cards' header and every card's text stand on an opaque house surface (the same walk as
   `createHeadersOnPlates.test.jsx`'s `bareTexts`; THAT FILE IS NOT YOURS: it stays green as written because it renders
   the old component). Then, by name: the guards; createHeadersOnPlates; refusalSaysItOnce; refusalNoticeCoverage.walker
   (its denominator rises by one, 7 to 8: say it); createModeAsksBeforeDiscard and wizardBackOrigin (they mock
   FoundingWorlds.jsx to null: once the cards are mounted they render the real cards; if red for a store field, the
   mock list is theirs to keep: STOP and send the case rather than editing them); generateWizard.smoke, wizard.smoke;
   deepCraftKillList; lucideTotality; rawButtonBaseline; phoneChromeFloor and publicChromeFloor censuses (a new file
   with chrome sizes may need a row: that is a figure for the owner's signing, list it, do not sign); the anchor walker
   `tests/lint/negativeAssertionAnchor.walker.test.js` (6 files red at base and tip today, the same six) and the
   sovereignty walker `-t "EACH-FAMILY PARK DEBT"` (green). Push with STATE.

2. UNIT (E). Each its own commit, the census in the guards file moving in the commit that moves it.
   (E1) THE ARROW: the visitor's button prints `t('hero.v2.ctaTemplate')` = `'Forge a {tier} →'` (`src/copy/en.js:80`);
   the arrow is in that string, not the icon (the `trailingIcon` ArrowRight does not render: the signed-in button
   prints none). Cut ` →` from the string; `tests/ui/homeHeroAnonGauge.test.jsx:86` finds the button by the key, so it
   follows. Census: 'Forge a town →' becomes 'Forge a town'.
   (E2) THE TRAILING "Sign in": `src/components/HomeHero.jsx`, the anon footnote, the block `{onSignIn && (<> {' '}
   <Button variant="ghost" ...>Sign in</Button> . </>)}` after `{t('hero.note')}` (about lines 526 to 552): remove it
   and its full stop; "Sign in to push further." stays (it is `hero.note`). Census: the visitor's 6 becomes 5.
   (E3) ONE GOLD ACTION (ruling 3): "Forge a town" stays `variant="primary"`; on the first screen every other action is
   plain: the three "Visit" are plain on the cards already (D); ALSO, in GenerateWizard's first-screen branch, the
   interrupted-save note's "Restore" (`<Button variant="primary" size="sm" onClick={handleRestoreDraft}>`, about line
   355) is a second gold action when it shows: make it `variant="secondary"` and list it for the veto. At the day's cap
   the hero shows "Create free account →" (primary) in place of "Forge a town": it is then the screen's one gold
   action; leave it, and say so in STATE (a state for the chair to confirm).
   Rows for the owner's veto (wave 1): "Forge a town →" to "Forge a town" (the visitor's button); "Free anonymous
   generations are capped at town size. Sign in to push further. Sign in ." to "... Sign in to push further." (the
   header's "Sign in" stays); the three "Visit <name>" gold to plain; "Restore" gold to plain.

3. UNIT (F), AT 390 THE GAUGE ON ONE ROW (the measure's item 21; the sample's `first-in.css`). FIRST LOOK: HomeHero's
   `GaugeStation` already carries "SIX ON ONE ROW AT PHONE WIDTH (P17, measured 2026-12-06)" (a station's minimum width
   `auto` on a phone) and `tests/ui/homeHeroGaugeOneRow.test.jsx` exists: take `create-member@390` on the base and see
   whether the six stand on one row. What the sample adds beyond that: the names alternating on two lines below the rule
   with a hairline leader in gold-700, and the figures 10 px to 12 px. Build only what the base lacks, in HomeHero (Create
   only) or a stylesheet of the first screen's own under `.sg`; the 12 px figure is a size: if a token table pins it,
   list it for the owner's signing.

4. PICTURES FIRST (after D to F): the screen for a visitor and for a member, at 1440 and at 390, the base beside the
   build, the accepted sample as a third panel in the first picture of each width (mount the fragment by
   `samples/grammar/mount.cjs`, GRAMMAR.md says how); at most eight; JPEG 70, each under 200 KB, in
   `docs/chair/2026-12-08/seventeenth/site-pages/create-first/pictures/` with a README in a visitor's words; committed
   and pushed ALONE; send the chair that sha at once.

5. THE PROOFS: `node $T build --tree . --work <pt> && node $T take --work <pt> --out <run-tip> --chromium /opt/pw-browsers/chromium`,
   `node $T compare <run-base> <run-tip> --md <proof.md>`: every page outside the first screen equal to the pixel at
   both widths, the two forms (create-basic, create-advanced) and a made settlement (create-made) among them, the
   landing equal (the commons fallback is the old component). Then `tests/design/contrast.test.js` and
   `tests/lint/pageClashCensus.walker.test.js` by name; text off the paper 0; the measures beside the sample's
   (`samples/create/MEASURES.md`). Merge the join (`git fetch origin lane/fourth-join-2026-12-06 && git merge --no-edit
   FETCH_HEAD`), gates again, the pictures removed in the commit before the close, close `SITE-PAGE CREATE-FIRST BUILT
   <sha>` and report to the chair (session_019yED1SKqbHW8cJMgVvEVp3): the sha first, at most fifteen lines, ending with
   the rows for the owner's veto, old beside new.

6. THE CHAIR, 2026-12-08 21:57 UTC (arrived after the STOP; for the successor):
   (a) THE SCROLL PROOF IS READ AS A SHARE, NOT A COUNT: the share of frames dropped among the frames the run scrolled,
   on the WORST of at least three runs, with the raster time a frame beside it where the tool gives it. A page PASSES
   when the tip's worst share is no more than twice the base's worst share AND its raster time a frame is no more than a
   quarter above the base's. Where the base's page is shorter than two screens, the tip is held, in shares, against
   /terms and /pricing measured in the same run, and passes when its worst share is no more than the worse of those
   two. Write the counts and the frames beside every share.
   (b) WHAT THE JOIN HOLDS IS READ BY ANCESTRY, never by a search of its text. The ground for Create's pages (unit 1b,
   bd50d18cc) is held since the join's merge a87d69e4c0 (tip 741fe2e3c0): `git fetch origin lane/fourth-join-2026-12-06
   && git merge-base --is-ancestor bd50d18cc FETCH_HEAD && echo HELD`. With it the view's page `first` can be listed on
   the ground by the recipe's item 7: merge the join before listing it, and say the sha.
