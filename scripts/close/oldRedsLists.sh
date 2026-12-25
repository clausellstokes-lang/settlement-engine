#!/bin/sh
# scripts/close/oldRedsLists.sh: THE REGISTERS THAT ARE TAKEN ONCE, AT THE CLOSE, in the order in which they must run.
#
# Written by the lists lane on 2026-12-25 and left UNRUN there. Run it on the chair's word, on the joined tip, when the forge no
# longer moves and the golden files stand recorded, from a clean and committed tree:
#
#   CLOSE_TRAILER="$(printf 'Co-Authored-By: ...\nClaude-Session: ...')" sh scripts/close/oldRedsLists.sh [--from <step>]
#
# A `door` step runs a command, proves it, and commits its own files. A `hand` step has no command: the script stops there with
# exit 10, says what to do, and goes on with `--from <the next step>`. It stops at the first failure. Each step's reason and
# what moves in it stand in docs/chair/2026-12-25/old-reds/STATE-lists.md, "For the close", under the same number.
set -u
FROM=1; [ "${1:-}" = "--from" ] && FROM="${2:?--from needs a step number}"
cd "$(git rev-parse --show-toplevel)" || exit 2
LOG="${CLOSE_LOG:-${TMPDIR:-/tmp}/close-lists-$(date -u +%Y%m%dT%H%M%SZ).log}"; echo "log: $LOG"
say() { echo "$*" | tee -a "$LOG"; }
due() { [ "$1" -ge "$FROM" ]; }
clean() { [ -z "$(git status --porcelain)" ] || { say "the tree is not clean: commit first"; exit 3; }; }
run() { say "== $STEP: $*"; "$@" >> "$LOG" 2>&1; code=$?; say "   exit $code"; return $code; }
must() { run "$@" || { say "STOPPED at step $STEP (the log says why); go on with --from $STEP"; exit 1; }; }
# a recording run fails by design: the plain run after it is the proof
record() { run env "$@" || true; }
prove() { must npx vitest run --maxWorkers=2 "$@"; }
keep() { subject="$1"; shift; git add -- "$@"; git diff --cached --quiet && { say "   nothing moved"; return 0; }
  git commit -q -m "$subject" -m "${CLOSE_TRAILER:-The close, step $STEP of scripts/close/oldRedsLists.sh}" >> "$LOG" 2>&1 || { say "the commit was refused"; exit 1; }; say "   committed: $subject"; }
hand() { say "== $STEP: BY HAND. $1"; say "   then: sh scripts/close/oldRedsLists.sh --from $((STEP + 1))"; exit 10; }
JOIN=scripts/close/oldRedsLists.mjs

# ---- A. what reads the sources alone ----
STEP=1; if due 1; then clean
  must git apply --3way scripts/close/oldRedsLists.seedLoops.patch
  prove tests/lint/seedLoopTotality.walker.test.js tests/generators/goodsExcludeHolds.test.js tests/domain/townEdit/importCures.test.js tests/domain/townEdit/powerCards.test.js
  keep "Three files say every seed that fails" tests/generators/goodsExcludeHolds.test.js tests/domain/townEdit/importCures.test.js tests/domain/townEdit/powerCards.test.js
fi
STEP=2; if due 2; then clean
  must node scripts/lib/style-law-scan.mjs --record; prove tests/lint/styleLaw.walker.test.js
  keep "The style walker's baseline takes its falls" tests/lint
fi
STEP=3; if due 3; then clean
  must node scripts/stable-pick-ids-door.mjs
  must node scripts/presumed-things-door.mjs --shrink
  must node $JOIN reason "a line of the lanes joined on 2026-12-25, written after the instrument's base and read one by one: its word stands in a table of names or offers that are matched and not printed, on the site's own pages, or under a condition that asks for the very thing" --write
  must node scripts/presumed-things-door.mjs --bank 'after-base: join-2026-12-25' --base HEAD
  for f in src/components/compendium/CompendiumRoll.jsx src/components/compendium/compendiumSearchList.js src/components/generate/searchWords.js src/components/search/SearchPage.jsx src/lib/siteSearch/siteIndex.js src/lib/siteSearch/siteMatch.js; do
    must node scripts/presumed-things-door.mjs --bank-strip not-a-draw "$f" --base HEAD; done
  must node scripts/presumed-things-door.mjs --check; prove tests/lint/presumedThings.walker.test.js
  keep "The register of presumed things takes the joined lines" tests/lint
fi
STEP=4; if due 4; then clean
  must node scripts/presumption-classes-door.mjs --shrink
  keep "The register of presumption classes lets its cured rows go" tests/lint/presumptionClasses.register.json
  hand "the register of presumption classes: its lines that no row holds stand in STATE, step 4, each read. The chair either sets register.base and the test's pin to today's tip and raises BASE_CEILING by what it takes (it was 4 on 2026-12-25), then node scripts/presumption-classes-door.mjs --bank debt-at-base; or has the lines declared. Proof: npx vitest run tests/lint/presumptionClasses.walker.test.js. Commit."
fi
STEP=5; if due 5; then clean
  must node $JOIN prose-bytes --write; prove tests/lint/proseCorpusBytes.test.js
  keep "The prose's bytes stand as they are on the disk" scripts/.prose-byte-baseline.json
fi
STEP=6; if due 6; then clean
  must node $JOIN prose-numerics --write
  keep "The figures in prose, taken again by their own scanner" tests/lint/.prose-numerics-baseline.json
  hand "tests/lint/proseNumerics.test.js: the ceilings go DOWN to the figures the last step printed (log: $LOG; on 2026-12-25: 142 -> 138, floatInterpolation 99 -> 95), and the pair of the '+1' arm with them (143 and 100 -> 139 and 96). Proof: that file. Commit."
fi
STEP=7; if due 7; then clean
  must node scripts/wiring-census.mjs; must node scripts/wiring-census.mjs --check
  keep "The wiring census, taken again by its script" docs/content/wiring-census.json
fi
STEP=8; if due 8; then clean
  must node $JOIN growth --write
  hand "the tuning register's causes are written; the script has printed the three ceilings of tests/lint/tuningRegister.walker.test.js (log: $LOG). They are the chair's to raise (on 2026-12-25: UNREGISTERED_NAMED_CEILING 541 -> 584, DECLARED_GROWTH_CEILING 14 -> 45, BARE_DECIMAL_CEILING 6985 -> 6945 down). Commit the register and the test together."
fi
STEP=9; if due 9; then clean
  record TUNING_INVENTORY_REFREEZE='the close of 2026-12' TUNING_INVENTORY_NOTE='the joined lanes of 2026-12-24 and 2026-12-25; each growth by its declared row, no signed value moved' npx vitest run tests/lint/tuningRegister.walker.test.js
  prove tests/lint/tuningRegister.walker.test.js
  keep "The tuning inventory, taken again by its own door" tests/lint/.tuning-inventory.json
fi

# ---- B. what reads the forge ----
STEP=10; if due 10; then clean
  hand "the generation fork register: npx vitest run tests/generators/generationForkCensus.test.js prints the measured rows; the 83rd pair powerEconomyReconcilePass|powerIntent|mutates (63a3c7d1b1) joins, and tests/lint/generationForkRegistry.contract.test.js reads 83 pairs, 27 that mutate. Proof: both files. Commit."
fi
STEP=11; if due 11; then clean
  hand "the counts of the state prose, by measurement, each with a dated line (13 lines of the siege, c1fb5f3bf): proseComposed 3192 -> 3205, the under-claims 2326 -> 2363 (the chair's word: lines that name no fact, no wrong sentence); proseEntryContradiction 3660 -> 3673 and 2952 -> 2962; proseWaveGate 720 -> 725; proseWiringCensus 3192 -> 3205, 29 -> 42, 16 -> 50. Proof: the four files of tests/lint. Commit."
fi
STEP=12; if due 12; then clean
  record UPDATE_SITE_COHERENCE_BASELINE=1 npx vitest run tests/lint/siteCoherenceRatchet.test.js
  hand "tests/lint/.site-coherence-baseline.json by hand from what the last run printed (log: $LOG); the rows that joined, grew and fell, and why, stand in STATE, step 12. A row that is not named there is a finding. Proof: npx vitest run tests/lint/siteCoherenceRatchet.test.js. Commit."
fi
STEP=13; if due 13; then clean
  run node scripts/census/pool-dominance.mjs --bank-new; must node scripts/census/pool-dominance.mjs --tighten
  keep "Which line of a pool stands most often: new pools banked, loose ceilings lowered" scripts/census/pool-dominance.register.json
  hand "five shares rose (STATE, step 13): the chair raises their rows of scripts/census/pool-dominance.register.json, or has more lines written. Proof: npx vitest run tests/lint/poolDominance.walker.test.js. Commit."
fi
STEP=14; if due 14; then clean
  PAGES="${CLOSE_PAGES:-${TMPDIR:-/tmp}/close-pages}"; mkdir -p "$PAGES"
  # exit 1 is a row that rose: the hand below reads it
  run node scripts/page-clash-census.mjs --workers=4 --out="$PAGES"; [ -f "$PAGES/counts.json" ] || { say "the pages were not drawn"; exit 1; }
  hand "the page census is drawn into $PAGES (its table: $LOG). The row 'siege in force / siege coming' rises from 0 and is true by a ruling (STATE, step 14): the chair writes its count and that reason into scripts/.page-clash-census.json, and the same for any other row that rose and is read true. SAMPLE of scripts/page-clash-census.mjs takes a page of each line that still prints (on 2026-12-25: C:dp-village-43 for V:dp-hamlet-124, C:dp-metropolis-146 for C:dp-metropolis-30), and tests/lint/pageClashCensus.walker.test.js its lines of those pages. Then: node scripts/page-clash-census.mjs --from=$PAGES --write. Proof: that file. Commit."
fi
STEP=15; if due 15; then clean
  record LOOK_HOUSES_TOWNS=1 npx vitest run tests/design/organicHousesTowns.test.jsx
  record LOOK_PEOPLE_TOWNS=1 npx vitest run tests/design/organicPeopleTowns.test.jsx
  prove tests/design/organicHousesTowns.test.jsx tests/design/organicPeopleTowns.test.jsx
  record UPDATE_ORGANIC_SAMPLES=1 npx vitest run tests/design/organicSamples.test.js
  prove tests/design/organicSamples.test.js
  keep "The sample pages' towns and pages, taken again" src/components/organic/samples docs/samples
fi

# ---- C. the contracts of the shapes, under the owner's signature ----
STEP=16; if due 16; then clean
  hand "the news of the year, in one act and signed (Owner-Signed; before it: 854831d65, 814d120f8, 494208f54, 3100faba0): scripts/lib/news-headline-contract.mjs, news-voice-contract.mjs and prose-family-contract.mjs with their baselines in tests/lint and the figures of the walkers (introductions 404 -> 395 or 396 on 2026-12-25; the regional log's root reach). Proof: tests/lint/newsHeadlineContract.walker.test.js, newsVoiceContract, proseFamilyContract. Commit."
fi
STEP=17; if due 17; then clean
  hand "the shapes' register, schema 49 -> 50, two acts as 533a45557e and 9fe08215c9: package.json, a source of the detector, moved at 888dda53d. Act 1: the rung (check-observed-shape-readers.mjs, observed-shape-baseline.mjs, migrate-observed-shape-readers.mjs, three tests). Act 2: the review of the new rows, signed, and the figures of tests/lint/observedShapeReaders.walker.test.js. Every new read had its writer on 2026-12-25 (STATE, step 17). Commit each."
fi
STEP=18; if due 18; then clean
  run node scripts/check-writer-reach.mjs --report
  hand "the writers' reach, signed: read the report (log: $LOG) against STATE, step 18, then node scripts/check-writer-reach.mjs --rebank --charter=<the row of the owner's word>, and the figures of tests/lint/writerReach.walker.test.js by measurement (1759 -> 1794 and 1407 -> 1406 on 2026-12-25). Proof: that file. Commit."
fi

# ---- D. last, what counts the tree itself ----
STEP=19; if due 19; then clean
  must node $JOIN mutation --write; prove tests/lint/mutationCoverageManifest.test.js
  keep "Every guard of the joined copy has its row" scripts/mutation-coverage-manifest.json
fi
STEP=20; if due 20; then clean
  if ! run npx vitest run tests/lint/sourceCitationIntegrity.walker.test.js; then
    hand "the roster of the records that are not read has grown (each signed record of the close is one more under tree): archivalExclusionAtFreeze in tests/lint/.source-citation-baseline.json and the header of its walker, named by file. An address past the end of a file is cured in its document, never banked. Commit."
  fi
fi
STEP=21; if due 21; then clean
  # shellcheck disable=SC2046
  prove $(grep '^## tests/' docs/chair/2026-12-25/old-reds/lists.md | cut -c4-)
  say "== the lists stand. log: $LOG"
fi
