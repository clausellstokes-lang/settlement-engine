# READER VOICES: PAUSE STATE (written 20:34 UTC, date -u, 2026-11-28; the owner's pause, relayed by the chair at 20:22)

## WHERE IT STANDS
- THE REPORT IS DONE: `SECOND-READER-VOICES.txt` on this branch at 8f829ba38, on the code tip 732fd8451 (V-3, V-4 to
  D-2b) against 003fd3b07, sent to the chair 20:32 UTC. Verdict: 8 findings; the engine DOES NOT STAND, because 17
  `tests/lint` files that pass on the base fail on the tip. Its behaviour stands on every measure.
- It includes the judgements asked for: (D) was too wide, and D-2/D-2b cure it (all seven cards print again). V-6 is right
  in aim but too wide, since a line added re-deals speakers. It names the fourteen rules no test holds and the four
  mutants judged equivalent.
- Every number with its tool is in `reader-notes.md`. No run is in progress: the job runner stopped, and the unneeded
  d54b266ab mutant run was killed at 20:32. My scratch worktree /home/user/mut is restored by git.

## QUESTIONS ANSWERED (on d54b266ab whole: C and V, 900 + 900 rendered; on 732fd8451 by replan of all 1,800 saved
## records, plus renders of 240 C towns, the lint dir, 59 mutants and the real build)
(1) Nothing else moved:
- C, all 900, base vs d54b266ab: records, stamps and share projections 0; lines outside the slots 0 on owner,
  player-share and DM-share pages.
- PDF canon_dossier, session and search: 0 on C and V.
- Final-tip samples 180 + 60 against the base: 0.
- The other surfaces (Foundry, AI grounding, Tonight, the search index, gallery, import, clipboard, the workers) have
  byte-identical static closures.
(2) Quote truth: every printed atom was re-asked of its record (0 refused). Cold read 430 (C, d54b266ab) + 79 (changed
  on the final tip). Every false class found is 0 on 732fd8451.
(3) Speakers: lawful, temper = disposition, ruling 3 held; occupier members only on their own house or person card;
  instigators 0; the dead 0.
(4) Stability: two cold runs 900/900; the builder's ten towns 24/24; line plants move only the towns that draw them;
  renames 0, but a ruling-power rename re-deals other cards (finding 5).
(5) DOM = plan (4,788 | 4,580 | 1,223); caps held; the floor always the only quote.
(6) The DM's note: owner tabs and owner search only; 0 on 3,600 share pages, the in-app player view, the PDF map and the
  session.
(7) The walker: the same 14 speaker hits; (G)'s plants red all three guards.
(8) Sameness: top sentence C 3.4%, V 3.8%.
(9) Tests: voices tests 145/145; mutants 35/59 red; tests/lint 17 new reds.
(10) Cost: real builds; first paint −4 B; workers byte-identical; PDF worker +1,334 B; the lines in data-lazy
  (+130,117 B).
(11) Unsaid changes: findings 6, 7, 8.
(12) The rulings: see the report and the notes.

## QUESTIONS LEFT, OR ONLY PARTLY CHECKED
- V, base vs tip pages: a 180-town sample only (0 moved), not all 900. C was all 900.
- The PDF's other three variants (draft_brief, timeline_packet, campaign_state) were not rendered; only canon_dossier.
  No real browser was used (jsdom only).
- THE RUIN FILTER: plan level only. 1,005 of 1,045 quoted houses stay quoted once marked ruined. Whether the Institutions
  tab then shows such a house with its quote was NOT rendered.
- Played-world (campaign) towns: none tested; every corpus is fresh births.
- A session whose store holds custom traditions: checked by reading only (plus the builder's
  cardVoiceSessionPlan.test.jsx).
- The cold read on the final tip covered 79 of its 474 changed quotes; the rest were read on d54b266ab.
- V-6 was judged on MY EMULATION, not the engine's code: chooseSpeaker's pool filtered to those `chooseLine` admits, in
  the uncommitted scratch tree /home/user/v4p.

## RUNS STILL OWED (exact commands; R = /home/user/rv; every path under it is LOST with this container)
1. The full V base pages run, which would complete (1) for V (about 50 min; four node workers):
   `sh $R/tools/run.sh /home/user/base $R/out/pages-base.mjs $R/plan-V.json $R/out/V-base 4 all`
   then `node $R/tools/an-diff.mjs $R/out/V-base $R/out/V-tip $R/out/diff-V.json`
2. (Optional) d54b266ab's own 42 mutants, superseded by the final tip's 59:
   `python3 -I $R/tools/mutants.py $R/out/mutants.tsv`
3. Everything in "THE COMING DELTA" below.

THE SCRATCH THAT WILL BE LOST:
- $R (a symlink to the session scratchpad rv/):
  - tools/: 60 scripts, listed below.
  - out/: pages runs of C and V on base, d54b266ab and the V-4 tips (~3.5 GB jsonl); plans; the analyses' JSON.
  - logs/
- The worktrees, all detached and mine:
  - /home/user/base (003fd3b07, with a dist/ build)
  - /home/user/tip (d54b266ab, with dist/)
  - /home/user/v2 (45f4bc31a)
  - /home/user/v4 (732fd8451, with dist/)
  - /home/user/v4p (732fd8451 plus my uncommitted V-6 emulation)
  - /home/user/mut (d54b266ab scratch)
  - /home/user/mut4 (732fd8451 scratch)
  - /home/user/chair (6e759af7c, read-only)
  - /home/user/reader (this branch)

THE TOOLS, so a new reader can rebuild them (all plain node or python, none in the repository):
- Harness:
  - build.mjs: esbuild bundle of an entry against a tree, with store, supabase, AI and analytics mocks; `__HAS_VOICES__`;
    optional react-pdf mock.
  - pages.jsx + boot.mjs + run.sh: born as the page battery births them (birthConfig, {seed, customContent:{}}), stamped
    by withPublicProse. OutputContainer is walked for OWNER, PLAYER SHARE (projectShareVeil(toPublicSafe(full:false)),
    readOnly+playerView) and DM SHARE (full:true, readOnly). Lines are taken from a clone with card-voice removed; voice
    elements are recorded with their DOM context, plus the serialised plan and the printed map. Four interleaved parts,
    chunks of 20.
  - sites.jsx + boot-sites.mjs: the real generateSettlementPDF with react-pdf mocked and the tree walked; SessionMode;
    the owner's and player share's dossier search.
  - pview.jsx: the in-app player view.
- Comparisons:
  - an-diff.mjs: base vs tip pages, lockstep.
  - an-diff-seed.mjs: the same, matched by seed for samples.
  - an-sites.mjs: PDF, session and search, base vs tip.
- Re-planning:
  - replan.mjs: a later tip's plan over saved records; exact, 180/180 against the render.
  - plans.mjs: compact plans, with plant modes (rename-people, rename-town, rename-ruler, custom-trad, status-dead,
    no-id).
  - cmp-plans.mjs.
- Analyses:
  - an-tip.mjs: DOM vs plan, caps, shares, speakers.
  - an-truth.mjs: every atom re-asked; card words; speaker rules (DEPENDS_V4=1 for V-4's 'depends').
  - q-cures.mjs: each cure's target.
  - q-d2.mjs, q-dwidth.mjs, q-v2*.mjs: D-2, (D)'s width, V-2/C-2.
  - q-hunger.mjs, q-misfit.mjs, q-depends.mjs, q-variety.mjs, q-rule3.mjs, q-occupier.mjs.
  - an-same.mjs: sameness. textlint.mjs.
  - readsheet.mjs and moved-sheet.mjs: cold-read sheets.
  - lrules.mjs: L-2, L-3, L-5. seatslot.mjs.
- Plants and mutants:
  - plant-lines.py, plant-add.py, plant-add2.py: line plants.
  - g-plants.py: V-4 (G)'s guards.
  - mutants.py, mutants4.py: 59 mutants. Their exact edits for the fourteen unheld and four equivalent ones are in
    reader-notes.md.
- Cost:
  - sizes.mjs: first paint, workers, the lines' chunk, from dist/.
  - fpdiff.mjs, ecx.mjs, closure.mjs: static closures base vs tip.
- Queue:
  - runner.sh: one heavy job at a time from jobs/*.sh.
  - v4-setup.sh, an-v4.sh, final.sh: set up and analyse a later tip.

## WHAT A NEW READER MUST CHECK ON THE COMING DELTA (V-5, V-6, V-7, A3 + B3, the tuning door), against 732fd8451

V-5:
- Each of the FOURTEEN unheld rules now has a behaviour case that reds on its mutant. Apply each mutant, exactly as
  recorded in reader-notes.md ("THE TWELVE … AND THE FOUR", plus lawful-no-veil-4 and lawful-ousted-4), to the new tip
  and run the voices tests: each must red.
- "Criminal and hideable houses silent" must be held in tests/security.
- The four equivalents stay as judged (session-dm-on, D-own-card-speaks, C-losers-kept, occupier-rule-off).
- The tuning survivors are named for the owner's signing.

V-6 (a card draws its speaker only from those who could say one of its lines):
- Measure no-line (42|34 before; expect 0), the fractured crisis's quotes (my emulation: 13|12 towns) and the ripple onto
  other cards (my emulation: 39|22 cards).
- THE STABILITY PLANT: one 'anyone' line (four versions) added to `crisis.seat` (plant-add2.py). On 732fd8451, 0 speakers
  move; under my emulation, 31 speakers move in 24 towns.
- Read how the builder's pool-edit test changed. Does any test still assert "a line added to a pool moves no speaker",
  and where not?

V-7 (the 17 lint reds, by kind):
- `npx vitest run tests/lint` whole on the new tip: green but for the line's three. proseComposed, proseCorpusBytes and
  siteCoherenceRatchet fail on the base too.
- THE RUIN FILTER: re-run the ruin plant. Mark every quoted house `_worldPulseInactive: true`, then `status: 'ruined'`,
  and replan: expect 0 quoted. RENDER one town with a ruined house to see what its card shows.
- The draw keys: they now pass `key:`. Check the key still leads with pickKeyOf (the town's id) and the plans did not move.
- The legacy faction read (cardsOf.js:364 `factions`) and the arcane tokens (houseFamily.js:29).
- The two "a stranger" versions re-worded: the id guard banks them by its door; the walker's classes.
- Sanctioned or banked reads with reasons: defence facts, fact layers, disposition (writerReach).
- Test hygiene: anchors (voicesShareSilent.test.jsx 78, 85), seed loops (cardVoiceSession.test.jsx:40 and five more),
  the module-scope cwd roots moved to the house helper.
- Registers by their doors: the proseNumerics line shifts (OutputContainer 986→995, npcComponents), proseWiringCensus,
  the mutation-coverage manifest (two entries), the sovereignty file count (3841 vs 3827).
- The any-casts are TYPED, not banked: voicePlan.js 22, cardsOf.js 13, cardWords.js 1.

A3 + B3 (B-2: six member lines for seat-secure; I-2: five hired-force lines with the card word `hired force`):
- Imported through the generator, ids append-only, the id guard by its door.
- Every new version's classes through the walker. The `hired force` ids are all in the catalogue (cardwords.mjs).
- Re-measure: seat-secure.5's share (88/103 C, 63/79 V; ruled ≤¼); watch lines on hired houses; the person kind's top
  share (5.0|5.2%); V's top sentence (34 towns).
- With V-6 in, an import can move speakers: count the towns whose speakers move across the import.

THE TUNING DOOR:
- `tests/lint/.tuning-inventory.json` refrozen by TUNING_INVENTORY_REFREEZE with a note: CRISIS_CAST_TUNING's dependents
  only (cardsOf.js imports STAKE_REASONS from crisisCast.js since V-2); no value moved.
- tuningRegister.walker green; VOICES_TUNING still draft, signedAt null.

EVERY MEASURE AGAIN on the new tip:
- Records 0; lines outside the slots 0 (a rendered sample against the base).
- DOM = plan; shares 0; the cure targets 0 (q-cures); D-2 (q-d2); C-2 instigators 0.
- The voices tests; the mutants.
- The real build: first paint, both workers, the lines' chunk, the plan chunk.
