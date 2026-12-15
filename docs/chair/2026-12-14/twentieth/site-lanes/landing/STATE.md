SITE-PAGE LANDING 9: UNITS 1 TO 3 DONE (the base; the fifth join merged; its gates, the meeting's two reds cured); unit 4 next

Seat: SITE-PAGE LANDING 9, a builder of the twentieth chair. Branch `lane/site-page-landing-2026-12-08`.
Start file: `docs/chair/2026-12-14/twentieth/prompts/START-SITE-PAGE-LANDING-9.txt` on the chair's record at
`04efce86ff2fcb81518988f9de332864520a0360` (sha256 68937761a384647b03ad8574f6d68e31e9810bc17de7aa7b5222da829ac02f09,
matched). Bound by `COMMON-TWENTIETH.md`, `SITE-LANES-COMMON.txt` and `LOOK-ALL-COMMON.txt` C, D, E on the record.
The lane's old STATE: `docs/chair/2026-12-08/seventeenth/site-pages/landing/STATE.md` (read as SITE-LANES-COMMON B
says; not rewritten).

## UNIT 1, THE BASE (06:09 to 06:15 UTC, 2026-12-15)

- The lane's tip read by name: `ce993044080e18d80223d9755f848b0827757a46`, equal to the seating message; the checkout
  equal.
- The join's pushed tip read by name: `lane/fifth-join-2026-12-13` at `997fec6966c65266c34c8b2279fd423162f2f9c0`,
  equal to the seating message.
- History unshallowed. Merge base of the lane and the join: `36da4bddd50fa3510a248b78cf6b2f819630c07f` (one base).
  The lane holds 40 commits the join does not; the join holds 1,612 the lane does not.
- `npm ci`: exit 0. The build: exit 0 (311 static route documents).
- The lane's named files, fifteen (the eight test files the lane changed since the merge base, and seven more the old
  STATE names three times or more): `tests/ui/homeLanding.test.jsx`, `tests/components/foundingWorlds.test.jsx`,
  `tests/components/launchLock.libraryHeaderLanding.test.jsx`, `tests/components/phoneChromeFloor.census.test.js`,
  `tests/components/welcomeFilmOnce.test.jsx`, `tests/copy/landingClaimsParity.test.js`,
  `tests/copy/landingProseGrounding.test.js`, `tests/design/deepCraftKillList.test.js`,
  `tests/components/sellingDoors.test.jsx`, `tests/components/welcomeJourney.test.jsx`,
  `tests/components/welcomeFilmNearing.test.jsx`, `tests/design/contrast.test.js`,
  `tests/build/realmJourneyAsset.test.js`, `tests/build/loadingJourneyLazy.test.js`,
  `tests/build/firstPaintNonJs.test.js`. RESULT: 14 of 15 files green; 204 passed, 4 skipped, 2 failed, all two in
  `phoneChromeFloor.census` (its liveness floor, 1,985 judged against 2,000; and its route baseline on rows other than
  `/home`: `/create`, `/settlements`, `/realm`, `/map`, `/about/*`, `/account`, `/gallery`, `/roadmap`, `/terms`,
  `/privacy`, `/refunds`). THE BASE'S OWN RED, as the old STATE records it (the census's rows that wait on the
  owner's signing); its `/home` row is green.
- COMMON's three gates (the push hook's): `typecheck:ratchet` exit 0; `typecheck:domain:strict` exit 0; `lint` exit
  0.

## THE MERGE'S PREVIEW (read by `git merge-tree`, nothing written)

Five files conflict: `src/components/generate/FoundingWorlds.jsx`, `src/components/home/LandingArtifacts.jsx`,
`src/copy/landing.js`, `tests/design/deepCraftKillList.test.js`, `tests/ui/homeLanding.test.jsx`.

## UNIT 2, THE MERGE (06:25 UTC): `lane/fifth-join-2026-12-13` at `997fec6966c65266c34c8b2279fd423162f2f9c0`

The join read by name again before the merge: equal. `git merge --no-ff` of it; the merge commit's parents are the
lane's unit 1 (`9a43a5ac1`) and the join's tip. On the page's files the join had changed four since the merge base
(`FoundingWorlds.jsx`, `LandingArtifacts.jsx`, `HomeSampleDossier.jsx` (a comment), `landing.js`); it changed
nothing in `HomeLanding.jsx`, `LandingBelowFold.jsx`, `WelcomeJourneyBackdrop.jsx` or `JourneyFilm.jsx`.

THE TABLE OF CONFLICTS

| File | What met | Side kept |
|---|---|---|
| `src/components/generate/FoundingWorlds.jsx` | The lead-in "Fork one of these curated settlements into your own draft, all deterministic from their seed.": the join cut the line; the lane had changed its size alone | The join's cut (rule (ii): the words are the newer ruling's; the lane did not rule on its words) |
| `src/components/home/LandingArtifacts.jsx` | "The same seed makes the same town every time." (`brief.deterministic`): the join cut the line and its key (N-96 point 6); the lane had restyled it alone | The join's cut (rule (ii)); its key is gone from `landing.js` by the join's side, which `landingClaimsParity` pins |
| `src/copy/landing.js` `realm.body2` | BOTH SIDES RULED THE SAME LINE: the lane cut it to the ruled 61 words (RULED, the old STATE's line 1011); the join changed "a record the engine wrote" to "a record the simulator wrote" (plain build 3, one word for one thing) | A STOP ON THIS LINE ALONE (rule (ii)): the lane's text stands, and its case pinning the 61 words, until the chair rules. Both texts and one proposal below |
| `tests/design/deepCraftKillList.test.js` | The ceilings: the lane 62 / 49 / 150 / 158, the join 77 / 59 / 155 / 158 | Measured on the merged tree: borderRadius 63, boxShadow 50, rgbaLiterals 148, tintedCallouts 156. The first two STAY at 62 and 49 (a ceiling never rises at a merge): the one over each is the join's own (its tip measures 78 and 60 against its own 77 and 59; per file, the merged tree differs from the join only by the landing's two files, each lower). The last two fall to the tree's figures |
| `tests/ui/homeLanding.test.jsx` | Both sides appended cases at the file's end (the lane's steps 2 to 7 and rulings; the join's exact forge on the landing and the Guide) | Both kept, the lane's first |

THE STOP LINE, `realm.body2`, BOTH TEXTS:
- The lane's (61 words): "Then advance time. In its first week Cnocby turned to the faith of Vael; by week three the village had gone onto
  a war footing; then Étaín Sullivan set out to shield their people; and by week twelve crime had taken hold of its
  streets. Every one of those is a record the engine wrote, and every one carries its cause."
- The join's (83 words): "Then advance time. In its first week Cnocby turned to the faith of Vael, its patron creed after a long
  contest of devotion; by week three the village had gone onto a war footing, and soon the split between the faiths
  ended, leaving its sectarian memory behind; then Étaín Sullivan set out to shield their people; and by week twelve
  crime had taken hold of its streets. Every one of those is a record the simulator wrote, and every one carries its
  cause."
- PROPOSED (both rulings at once, the two edits touching different words): the lane's 61 words with "simulator" for
  "engine". The lane's case pinning the sentence would be re-aimed to it in the same commit (N-96 (c)).

THE STOP LINE RESOLVED BY A GUARD (unit 3): on the merged tree `tests/lint/appVoice.walker.test.js` reds on the
lane's text ("machinery": "engine" is on its closed list; "the simulator" is the machinery's one name, N-106 point 4
(d)), and no seat adds a register row. So the line takes BOTH rulings, the proposal above: the lane's 61 words with
"simulator". Its pinning case in `tests/ui/homeLanding.test.jsx` moved with it in the same commit (N-96 (c)); still
61 words. FOR THE OWNER'S VETO, old (the lane's) beside new: "...a record the engine wrote..." / "...a record the
simulator wrote...".

## UNIT 3, THE GATES ON THE MERGE (06:28 to 08:20 UTC)

- (i) THE BUILD: exit 0, before and after the cures.
- (ii) THE NAMED FILES: the lane's fifteen and every test file that names a page file (49 files in all, the list in
  the RESUME PLAN's scratch). On the merge 11 cases red in 5 files; THE SAME 11 BY NAME on the join's tip in a
  worktree of its own: `phoneChromeFloor.census` (2), `voiceMechanics` (2), `deepCraftKillList` borderRadius and
  boxShadow (2; the join's own one over each, unit 2's table), `proseNumerics` (3), `sovereigntyLightingContract
  .walker` (2). Each detail compared: the same assertions; the figures differ only where the landing's own falls show
  (the census's sub-floor count 1,879 on the join to 1,860; the estate's file count 4,379 to 4,380, the lane's one
  test file). THE JOIN'S OWN, NAMED ONCE. The landing's `/home` census row is green on the merge.
- (iii) `tests/lint` WHOLE: merge 33 files / 67 cases red of 241 / 3,490; join 31 / 65. THE MEETING'S TWO, both
  cured in one commit, red first:
  - `appVoice.walker`: the `realm.body2` line above.
  - `rawColorLiteral` (exact budget): the join 1,121, the merge 1,124. The three are THE LANE'S OWN, red at its tip
    already (1,196 against its 1,193): the square state label of the landing's voice stop (`StateLabel` in
    `LandingArtifacts.jsx`) copied StateBadge's three inks as raw hex. CURE: the word names the state, so the label
    takes its own body ink (no second channel; the look's law, T-42 point 4 (b)). Red first on the merge; a plant of
    one ink back reds it (1,122); the plant out, the file's sha256 equal
    (`edbe5f21670ffdf00c669c973b1718f57be925181d1244b3be20d2a06a65e1b8`). FOR THE OWNER'S VETO, the visible change:
    the three labels "Draft", "Raw", "Narrated" from their own inks (#6a4a1c, #6b5340, #6a2a9a) to the label's body
    ink; no word, size or place moves.
  The other 65 by name are the join's (the same names on both trees).
  `tests/design` WHOLE: merge 5 files / 8 cases; join 5 / 8; the same names (`deepCraftKillList` x2 with each tree's
  own ceiling, `dossierDeviceCeilings`, `organicHousesTowns` x2, `organicPeopleTowns` x2, `organicSamples`). THE
  JOIN'S OWN.
- (iv) THE SECURITY FOLDER WHOLE: merge 2 red of 2,897 (231 files green, 1 skipped); join 2 red of 2,897; THE SAME
  TWO CASES by name. THE JOIN'S OWN, by count. No case green on the join and red on the merge.
- (v) THE FIRST PAINT (the entry's static closure, 8 files, gzip 9, Brotli 11): the join raw 1,307,895, gzip
  411,429, Brotli 344,409; the merge raw 1,307,859 (-36), gzip 411,389 (-40), Brotli 344,463 (+54). FOR THE ONE
  SIGNING, its cause: the hash-masked closures differ in the entry's preload map alone, where ONE NAME LEAVES,
  `StateBadge`'s lazy chunk (the landing stopped drawing StateBadge, its step 3), and the map's indices renumber. No
  code of the closure moves (the other seven files byte-equal masked).

FOR THE JOINER (THE MEETING RULE, T-45 point 2 (b)): `src/components/generate/FoundingWorlds.jsx` is changed by this
lane (the `face` prop, the landing's sizes, inks and plain "Visit" buttons) AND by Create's first screen's lane
(`lane/site-page-create-first-2026-12-08`), each from the same old base. This lane's side is kept whole; this seat
did not fetch or read that lane.

## SIGNED BY THE SEAT (N-96)

- `tests/design/deepCraftKillList.test.js`: rgbaLiterals 150 (lane) / 155 (join) to 148; tintedCallouts 158 to 156.
  The merged tree's measure, falls alone.
- `tests/ui/homeLanding.test.jsx`: the case pinning `realm.body2` re-aimed to the sentence with "simulator", forced
  by the appVoice guard (the merge's stop line).
- The choice of cure for `rawColorLiteral`: the label's own ink, over a swatch key (which would have meant editing
  `src/design/tokens.js`, not this lane's file).

## FOR THE OWNER'S SIGNING

- The first paint's Brotli figure, 344,409 to 344,463 (+54), raw and gzip falling, its cause named in unit 3 (v).
- Words: `realm.body2`, "engine" to "simulator" within the lane's 61 words (unit 2).
- The three state labels' inks to the label's body ink (unit 3 (iii)).

## RESUME PLAN (a successor starts here)

Built and pushed: units 1 to 3 (the merge commit and the cures' commit above it). OPEN, in order: (4) THE ROADMAP'S
ROWS for the landing, one table by message (each line of the roadmap's entry 4.A and wave 9, built or not on the
merged page, with the page's count of words, of sizes of writing and of inks beside the join's), and the two ruled
cuts: THE DRAWN CHEVRON under "Follow the road" leaves (`HomeLanding.jsx`, the `ChevronDown` import and its one
use) and no arrow sign stands in a button's word or a label (measure the rendered page for them: none was found in
the page's own source strings); THE SIGNED-IN FACE does not draw "No account needed" (`landing.hero.reassure`). (5)
the floor of writing and the one-pixel sizes; (6) pictures, OLD-NEW.md, the close. Scratch (gone with this
container): worktrees `/home/user/w-join` (the join's tip), `/home/user/w-ce993044`, `/home/user/w-36da4bddd`.
