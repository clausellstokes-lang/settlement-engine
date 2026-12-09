PC AMEND (the word of the whole read)

# PAGE CHECK CREATE FIRST: STATE (a reader seat of the seventeenth chair)

The lane read: `lane/site-page-create-first-2026-12-08`, Create's first screen, closed `SITE-PAGE CREATE-FIRST BUILT
12974fd508`. TIP 04ac31df2b2264f2a3bfc1283d60c235b88f5976 (`git rev-parse HEAD` at my start). BASE
5d8f21c642590382221dc428b338929791104c3d (the join the lane holds, merged at a1edaaefe; `git merge-base --is-ancestor`
true). The lane's own change is `git diff 5d8f21c642 04ac31df2b`: 22 files. This branch,
`lane/page-check-create-first-2026-12-08`, was created at the tip; it carries only this folder. I changed no source
and no test. Read from 2026-12-08 23:53 to 2026-12-09 00:53 UTC (`date -u`).

## THE WORD OF EACH READING

| Reading | Word | In one line |
|---|---|---|
| 1. Nothing a control does changed | PC AMEND | Every control's role, name, state, target and field is the base's but the two ruled cuts; what every click calls is the base's (43 of 44 scenarios equal, the 44th differs only by the ruled arrow). ONE DIFFERENCE NO RULING NAMES: at 1440 the shell's floating "Scroll to bottom" control now shows on nine states of the first screen. |
| 2. No guarantee was weakened | PC AMEND | Every edited and new arm is red on its own fault (23 plants, each restored byte for byte), the three one-line edits are re-pointings and the fixtures are the base's markup. BUT the refusal walker's edit lets two faults pass on the tip that the same walker convicts at the base: two plants of mine, forms sent to the chair by message only. |
| 3. The words | PC STANDS | The only changed words on the lane's 20 page-widths are the two ruled cuts, printed exactly as the lane's veto rows give them. |
| 4. The lane stayed in its lane | PC STANDS | 22 files, every one the page's own, the hook and the strip's file (ruling 1), one line of copy (ruling 2), or the tests and the shared census of sheets; no engine, dossier, door, ladder, scroll button, sign-in field or stored shape. |
| 5. The proofs are true | PC STANDS | Re-taken and equal: the proof tool (130 equal to the pixel, the 20 moved all the first screen), the words and heights, contrast 78 of 78. Text off the paper, which the lane does not record, re-taken by me: 0 with its plant. The scroll proof, read: as the rule says. |

## READING 1: NOTHING A CONTROL DOES CHANGED (by execution)

METHOD. Both trees built once outside my checkout by the proof tool (`proofPages.mjs build`: base 23:55, tip 23:57
UTC). Each state put on the page by the proof harness itself (`e2e/support/pageProof.js` `prepare`: the fixed clock,
the seeded stream, the mock-auth double for a member, never a real account; the storage seeds; the row's action).
`tools/census.mjs` reads Chromium's full accessibility tree in document order: every node a reader can operate, its role,
accessible name, states, and from its DOM node its target (href, target, type, form, aria-controls, aria-haspopup) and
for a field its type, name and autocomplete. `tools/censusDiff.py` diffs base beside tip.

THE CENSUS: the lane's ten states (create, create-anon-cap, create-member, create-member-back, auth-modal, account-menu,
palette, feedback, surveyor, not-found) and the landing, at 1440 and 390: 22 page-widths, 41 differing lines in all.

| Difference | Where | Named by |
|---|---|---|
| "Forge a town →" becomes "Forge a town" (same role, state, type) | 10 page-widths: a visitor's states but the cap | ruling 2 (the arrow) |
| The footnote's "Sign in" button leaves | 12 page-widths: every visitor state | ruling 2 (the trailing "Sign in"); the header's "Sign In" stays at both widths (read) |
| The shell's "Scroll to bottom" button appears | 9 page-widths: every state at 1440 but the cap | NONE (finding 1 below) |
| Everything else (every field of the sign-in dialog included) | all 22 | identical |
| The landing | 2 | identical |

THE ACT (`tools/act.mjs` on each build, `tools/actDiff.py`): 44 scenarios, 43 EQUAL base beside tip; the 44th
(a visitor's forge) differs only by the button's words, "Forge a town →" to "Forge a town". In each scenario: what is
written (the persisted store's config, the pending-save key), where the reader lands, every sentence printed
(role=alert).

| What was pressed | Base and tip alike |
|---|---|
| "Visit <name>", each of three, on /create and on the landing's strip, a visitor and a member (12) | config written: the sample's size, `_forkedFromSample` its id, no `seed` key; lands on the made town at /create. A visitor's "Visit Black Crag" alone is refused: no town, no move (/create, or /home on the landing), the sentence "A bigger settlement" / "A City is past what an account-less visit forges; it reaches up to a Town. Sign in (free) to reach thorpe, hamlet, village, city, and metropolis." in the strip |
| The same at the visitor's daily cap (3) | the cap does not stop a fork: Mossgate and Cnocby made; Black Crag the same tier sentence |
| A member at the save limit, three saves (2) | made; the fork saves nothing, so the limit answers nothing |
| A save interrupted (a draft laid), a visitor and a member (2) | made |
| The service not reached (every script the act asks for after the click refused) (1) | no town, no move, NO SENTENCE, at the base as at the tip (not this lane's: said once for the chair) |
| "Forge a <size>" after each station, a member (6) and a visitor's town (1) | config written: `settType` thorp, hamlet, village, town, city, metropolis; lands on the made town |
| The gauge by keyboard at 1440 and 390 (Tab, Shift+Tab, Enter, Space, arrows, Home, End) (2) | Tab and Shift+Tab move station to station; Enter and Space press it and the action's words follow; arrows, Home and End do nothing |
| "Basic", "Advanced" (2) | each lands on /create's form, heading "Forge a settlement" |
| The interrupted save's note, a visitor, a visitor at the cap, a member, a member with a save: shown, "Restore", "Discard" (12); a member with no draft (1) | shown in every state with a draft and in none without; "Restore" opens the drafted town; "Discard" clears the key and the note |

THE ORDER OF THE OUTCOMES is the base's: the store's generation lane is not in the lane's diff, and the act moved to
`src/hooks/useSampleFork.js` is the base's code line for line, comments aside (its body and its five store reads
compared mechanically, `diff` empty). The made town itself was not compared by name (my heading probe found none); the
proof tool's create-made page is equal to the pixel at both widths.

NOT A CONTROL, NOTED: the interrupted save's note now carries `role="note"` (the base's ClerkNote had no role).

## READING 2: NO GUARANTEE WAS WEAKENED

FOUND BY `git diff 5d8f21c642 04ac31df2b` over tests, e2e, scripts and stored lists: 10 files under tests (2 fixtures),
none under e2e or scripts, no census, register, baseline or stored figure edited (the phone census is not
re-recorded). Every edited file has a row in the lane's table. Clean runs by name: tip 96 passed, 2 skipped (two arms
that read a build's dist, absent in the plant tree); base, the five existing files: same arm titles and counts
(sampleSettlements 23, refusal walker 13, generateStrayConfigSeed 6, sampleForkPriorities 3, siteGrammarSheet 18 to 20).

| Test | Guarantee before, after (as I read the test) | At least as strong | My plant: red |
|---|---|---|---|
| `tests/data/sampleSettlements.test.js` guard-the-guard | the scan of `src` finds door 1 in the strip's file; after, in the hook (the act moved there) | yes, re-pointed | the hook's call hidden from the scan: guard red; the hook's seed salted by a constant: "every CALL of forkSeedFor passes an identity resolved by forkIdentity" red |
| `tests/store/generateStrayConfigSeed.test.js` | the strip's patch carries no `seed`; after, the hook's | yes, re-pointed | `seed` put into the hook's patch: red |
| `tests/store/sampleForkPriorities.test.js` | the strip passes the sample-fork intent; after, the hook | yes, re-pointed | the intent dropped from the hook's call: red |
| `tests/lint/refusalNoticeCoverage.walker.test.js` (13 lines) | see THE WALKER below | NO, for two kinds of fault | the cards silent: arm 3 red; the hook unattributed: arms 6 and 6a red; two more plants: GREEN on the tip, red at the base (finding 2) |
| `tests/design/siteGrammarSheet.test.js`, two arms added | each new sheet carries its rules, all under `.sg` | additive | a rule outside `.sg` in each sheet: each arm red |
| `tests/components/createFirstScreen.guards.test.jsx` (27 arms, new) | census by name; the act on both mounts; the old markup; the cards on paper; one gold action; the first screen off the ground | new | each arm red on its own fault: census (an added control: both arms; the arrow back: the visitor's), act (seed, patch, intent: the 12 navigate arms; a refusal that navigates: 2; a throw that navigates: 2), markup (one margin: 2), paper (the sheet's surface gone: 3), gold ("Restore" or "Visit" gold: 2 each), ground (`first` listed: 1; the first screen resolved as a form: 1) |
| `tests/components/foundingWorldsCardsPlate.test.jsx` (3, new) | the picture is the old strip's height, full width, cover | new | a square picture: 2 red; the old constant unnamed: 3 red |
| `tests/ui/createFirstGaugeAlternates.test.jsx` (3, new) | at 390 the names alternate, nothing wraps; at 1440 nothing drops | new | no alternation: arm 1; a station claiming width: arm 2; the leader at desk width: the control arm |
| `tests/components/__fixtures__/foundingWorlds.{idle,refused}.html` (new) | the old component's markup | recorded at the base: CONFIRMED (the base's own component, rendered under the same mocks, equals both files) | |

23 plants of the lane's guarded faults, each in a plant worktree outside my checkout (`tools/plantRun.mjs`, specs in
`tools/plants/`), each red on its arm, each restored byte for byte (sha256 equal, `git status` clean).

THE WALKER, WHAT IT WALKED BEFORE AND WALKS NOW (`tools/walkerSurfaces.mjs`, with the tree's own `codeOnly`). At the
base: 7 surfaces (GenerateWizard, HomeHero, SettlementsPanel, edit/EditModeShell, generate/FoundingWorlds,
home/LandingArtifacts, howto/ForgeExactDemo), each judged in arm 6a by its own code. At the tip: 8, the same 7 and
generate/FoundingWorldsCards; the two sample-town components enter only by the new clause (a call of the hook by its
name; by the base's rule the tip has 6), and both pass 6a by the hook's code, neither comparing a key in its own. The
floor (at least 7) is unedited. FINDING 2: two plants of mine, each a fault arm 3 or arm 6a convicts at the base, pass
the whole walker (13 of 13) on the tip; the forms went to the chair by message only.

## READING 3: THE WORDS

My own text diff of the rendered pages (the proof tool's printed text, base beside tip, 20 page-widths):

| Printed, base | Printed, tip | Page-widths | The lane's veto row |
|---|---|---|---|
| "Forge a town →" | "Forge a town" | 10 (a visitor's states but the cap, both widths) | wave 1, "A visitor's button": the same old and new |
| "Free anonymous generations are capped at town size. Sign in to push further. Sign in ." | "Free anonymous generations are capped at town size. Sign in to push further." | 12 (every visitor state) | wave 1, "A visitor's footnote": the same old and new |

Otherwise: three blank lines on each of the 20 (layout), and on three overlays at 1440 the floating control's glyph
"↓" (not a word: finding 1). Words: a visitor 169 to 167, the cap 258 to 256, a member 168 to 168, not-found 198 to
196: the lane's figures.

## READING 4: THE LANE STAYED IN ITS LANE

`git log --first-parent be48e037e3..04ac31df2b`: 23 commits; three merges of the join (fe923b10cc, f86847db28,
a1edaaefec) set aside; one merge of the lane's own remote (96298a1eb4, its second parent 9a90e17e58 a STATE commit).
The files the lane's commits touched are the 22 of the diff (pictures added and removed: none at the tip).

| File | Class | Explained by |
|---|---|---|
| GenerateWizard.jsx (the first-screen branch and two imports), HomeHero.jsx, generate/FoundingWorldsCards.jsx, generate/InterruptedSaveNote.jsx, styles/foundingWorldsCards.css, styles/interruptedSaveNote.css | the page's own | the page |
| hooks/useSampleFork.js (new), generate/FoundingWorlds.jsx (the landing's strip: the act out, the markup kept) | outside the page | ruling 1 |
| copy/en.js, one line | outside the page | ruling 2 (the arrow) |
| tests/design/siteGrammarSheet.test.js | the shared census of sheets | the recipe's step 6 |
| the other tests and fixtures; STATE and tools | the lane's guards and record | reading 2 |

No engine file, no dossier file, no row of the entitlement ladder (tierFacts untouched) and no selling pin edited, no
file a door's table names (the four tables under `tests/helpers/doorSites/` searched), neither floating scroll button,
no sign-in field, no stored shape (the persisted envelope and the draft's reader untouched; the act writes the base's
config, reading 1).

## READING 5: THE PROOFS ARE TRUE

| Proof | Lane's claim | Mine | Word |
|---|---|---|---|
| The proof tool, base beside tip, 150 page-widths | 130 equal to the pixel, text equal; 20 moved, all the first screen | full sitting 00:29 to 00:46 UTC: the same 20 moved, 128 equal, and two not the lane's differed (compendium-custom@1440 by 7 px; gallery-hub-war@1440 by the floating arrow's glyph); those two re-taken alone, twice on each build: equal to the pixel base beside tip and each build beside itself (the sitting's unsteadiness) | re-taken, equal |
| Heights and words | 1188 to 1566, 2329 to 2889; member 1223 to 1628, 2332 to 2932; cap 1548 to 1926, 2945 to 3504; words above | the same | re-taken, equal |
| The landing, the forms, a made town | 0 px at both widths | 0 px | re-taken, equal |
| `tests/design/contrast.test.js` | 78 of 78 | 78 of 78 at the tip and at the base | re-taken, equal |
| Text off the paper | NOT RECORDED in the lane's proofs | the site ground's tool reads against the wash's tone and this screen stands on no wash, so its method with the screen's own paper (`tools/offCard.mjs`, the CARD surface #FFFBF5): 0 of 316,930 pixels under the cards' 50 boxes and 0 of 17,562 under the note's 9 at 1440 (51 and 10 boxes at 390, also 0), a visitor and a member; the plant (both sheets made transparent) counts every pixel | re-taken by me |
| The scroll proof | one sitting turn about; all readings pass | read only: the references are the rule's (at 1440 the base is 1188 px, under two screens of 900, so /terms and /pricing in the seat's tree, the worse of the two; at 390 the base is 2329 px, over two screens of 844, so its own base); three runs each; (i) 16.20 against 19.47 (at most 24.34) and 5.12 against 5.19; (iii) middle runs 1 against 1 and 2, and 0 against 0. (ii) at 1440 passes by the one-frame clause (worst run 1 dropped frame); the lane's added clause "under twice the worse reference" misreads the rule (against /terms and /pricing the bound is the worse of them, 1.28%, not twice it) without changing the pass. Not re-taken: no figure fails the rule | read only |

THE JOIN'S REDS THE LANE LISTS: run on the lane's base 5d8f21c642 and on the tip. `tests/lint/writerReach.walker.test.js`:
red at both, one arm ("stressTypes on _config is missing from the frozen surfaceReach"), failure text identical:
TRUE. `tests/lint/observedShapeReaders.walker.test.js`: GREEN, 47 of 47, at the base and at the tip: the list is STALE
for it (it was red at the lane's earlier base; the row was not re-read after the later merges of the join).

## THE FINDINGS, EACH WITH ITS CURE AS A GUARANTEE

1. (Reading 1) At 1440 the shell's "Scroll to bottom" control shows on nine states of the first screen where the base
   showed none (the screen grew past the shell's rule of 400 px below the window); no ruling in the lane's STATE names
   it. CURE: "Every control the rebuilt screen shows or loses, the shell's included, is named in STATE for the owner's
   veto beside the figure that brings it."
2. (Reading 2) The refusal walker's edit (the hook's clause in its denominator and the hook's code judged with a
   caller in arm 6a) lets two kinds of fault pass on the tip that the walker convicts at the base. CURE: "The walker
   convicts on the tip every fault of arms 3 and 6a that it convicts at the base, for a component that runs the act
   through the hook as for one that binds the entry point itself; a guard-the-guard plants each." The forms: to the
   chair by message only.
3. (Record) The lane's list of the join's reds names observedShapeReaders, green at its base. CURE: "The list of reds
   not the lane's is re-read on the base the lane holds."

## NOT A FINDING, EACH NAMED ONCE

The phone census's row for /create (floored 625 to 622, ruled 5 to 4: a figure the owner signs); the join's reds the
lane lists; the ground's known defect (a fixed layer painted under the footer or header on a page on the paper,
cured on another lane). Seen and not this lane's: when the act's own script cannot be fetched after the click, the fork
prints no sentence, at the base as at the tip.

## COUNTS, AND HOW TO RUN IT AGAIN

Two builds; 22 census page-widths in document order (and one earlier pass in the accessibility tree's own order, set
aside: that order is not the reader's); 44 act scenarios on each build and 11 again; 23 plants of the lane's faults, 2
of mine (and their 2 base analogues), 1 base markup probe; 300 proof page-widths and 8 re-takes; 5 paper measures; 6
clean vitest runs by name (2 for reading 2, 4 for reading 5). Every run here through files, none read through a pipe.

With `S` a scratch folder, `T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs`,
`P=docs/chair/2026-12-08/seventeenth/page-check-create-first/tools`, the base and tip trees at `../base`, `../tip` and a
plant tree at `../plant` (each with the checkout's node_modules hard-linked):
`node $T build --tree ../base --work $S/pb`; the same for the tip into `$S/pt`;
`node $P/census.mjs --repo ../base --work $S/pb --out $S/cb.json --ids create,create-anon-cap,create-member,create-member-back,auth-modal,account-menu,palette,feedback,surveyor,not-found,landing`
(and the tip), `python3 $P/censusDiff.py $S/cb.json $S/ct.json`;
`node $P/act.mjs --repo ../base --work $S/pb --out $S/ab.json` (and the tip), `python3 $P/actDiff.py $S/ab.json $S/at.json`;
`sh $P/runPlants.sh ../plant $S/plants $P/plants/*.json`;
`node $P/walkerSurfaces.mjs ../base` (and `../tip`);
`node $T take --work $S/pb --out $S/rb --chromium /opt/pw-browsers/chromium` (and the tip), `node $T compare $S/rb $S/rt --md $S/proof.md`;
`node $P/offCard.mjs --repo ../tip --work $S/pt --who anon --draft 1 --width 1440` (and 390, and a member).
