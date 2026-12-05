#!/bin/sh
# docs/chair/2026-12-04/fifteenth/close2/tools/join3.sh — THE THIRD JOIN, as rehearsed twice (2026-12-05) and ruled.
#
# Run ONLY on the chair's final shas, in the builder's own checkout on lane/close-2026-12-02, from a CLEAN tree whose
# node_modules is a real directory. It pushes NOTHING (the push is the builder's, after the report). It stops at the first
# failure or at any conflict outside the ruled set, and logs each step's exit and seconds.
#
# THE RULED RESOLUTIONS (REHEARSAL 2 RULED, the chair's ruling 1):
#   - src/domain/summary/settlementQuickGuide.js and src/pdf/lib/viewModel.js: two seats each append ONE end-of-file import
#     (PDF-CURE MS-1 ROUTES 2's exportsAsPrinted; FAITH-CURE D-3b's npcGoalShownOf). Both lines kept, ours first. The
#     script keeps both ONLY where every conflicting line on both sides is an `import` line; anything else stops it.
#   - scripts/.writer-reach-baseline.json and scripts/.observed-shape-readers-baseline.json: the line's side, then each
#     register by its own door (--write) on the clean tree after the merges, in its own commit.
#   - Any other conflict: STOP, report, resolve by the chair's word.
# THE STANDING CHECK (ruling 6): tests/lint whole on each seat's tip BEFORE its merge, in a scratch worktree, its reds
# compared by name with the line's own, so a seat's own debt is named against that seat before it is joined.
# THE CURE (REHEARSAL RULED, ruling 1): tests/security/finalGatesHeld.test.jsx flushes CardVoice's voices import before
# the file ends (finalGatesHeld-cure.patch beside this script), its own commit; CardVoice.jsx is not edited.
#
# Usage: sh join3.sh <shas file> [--from <step>]
#   the shas file holds one `name sha` per line, in join order: merges first (tieveil, live, buyhire, pdf, faith), then
#   `pick <sha>` lines (HEADLINES' picks in order, and any seat's single-commit picks the chair names).
set -u
SHAS="${1:?the final shas file (name sha per line; pick lines last)}"
FROM=1
[ "${2:-}" = "--from" ] && FROM="${3:?--from needs a step number}"
ROOT="$(git rev-parse --show-toplevel)"; cd "$ROOT" || exit 2
HERE="docs/chair/2026-12-04/fifteenth/close2/tools"
SCRATCH="${JOIN_SCRATCH:?JOIN_SCRATCH: a scratch directory OUTSIDE the repository}"
LOG="$SCRATCH/join3-$(date -u +%Y%m%dT%H%M%SZ).log"
TRAILER='Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>'
log() { echo "$*" | tee -a "$LOG"; }
# (its locals are _sn/_sl: a variable named `name` here once overwrote the merge loop's seat name, mis-titling three local
# merge commits and the per-seat lint comparison of Part 1 at 2026-12-05 18:56Z; caught before any push)
step() { _sn="$1"; _sl="$2"; shift 2; [ "$_sn" -lt "$FROM" ] && { log "skip $_sn $_sl"; return 0; }
  _t0=$(date -u +%s); log "== $_sn $_sl ($(date -u +%H:%M:%SZ))"; "$@" < /dev/null >> "$LOG" 2>&1; _c=$?
  log "== $_sn $_sl exit $_c in $(( $(date -u +%s) - _t0 ))s"; return $_c; }
clean() { [ -z "$(git status --porcelain)" ] || { log "dirty tree"; exit 3; }; }
[ "$(git rev-parse --abbrev-ref HEAD)" = "lane/close-2026-12-02" ] || { log "not on lane/close-2026-12-02"; exit 2; }
[ -L node_modules ] && { log "node_modules is a symlink"; exit 4; }
case "$SCRATCH" in "$ROOT"*) log "JOIN_SCRATCH is inside the repository"; exit 2;; esac
grep -v "^#" "$SHAS" | grep -q TBD && { log "the shas file still holds TBD"; exit 2; }

# ONE TREE AT A TIME (the chair's ruling of 2026-12-05, FAITH-CURE's experiment): the executed-corpus walkers
# (writerReach, observedShapeReaders, the news / prose contracts) interfere when two trees run them at once on one machine.
# Every suite run below is sequential; `alone` refuses to start one while any other vitest is alive on the machine.
alone() { if pgrep -f "vitest" > /dev/null; then log "STOP: another vitest is running ($(pgrep -fa vitest | head -2 | cut -c1-120)); one tree at a time"; exit 5; fi; }
# lint reds by name, for the standing check (a tree's tests/lint whole; names only)
lint_names() { # lint_names <tree> <out>
  alone
  (cd "$1" && sh scripts/gate-tail.sh npx vitest run tests/lint > "$2.log" 2>&1)
  full=$(sed 's/\x1b\[[0-9;]*m//g' "$2.log" | grep -o 'full log: [^ ]*' | awk '{print $3}')
  sed 's/\x1b\[[0-9;]*m//g' "$full" | grep -E '^ FAIL ' | sed 's/^ FAIL  //' | sort -u > "$2"; }

# the ruled resolution of an end-of-file import conflict: keep both sides when every conflicting line is an import
keep_both_imports() { # keep_both_imports <file>
  awk '/^<<<<<<< /{c=1;next} /^=======$/&&c{next} /^>>>>>>> /&&c{c=0;next} c&&!/^import /{bad=1} {print} END{exit bad}' "$1" > "$1.join3" \
    && mv "$1.join3" "$1" || { rm -f "$1.join3"; return 1; }; }

resolve_or_stop() { # after a conflicted merge: the ruled set only
  for f in $(git diff --name-only --diff-filter=U); do
    case "$f" in
      src/domain/summary/settlementQuickGuide.js|src/pdf/lib/viewModel.js)
        keep_both_imports "$f" || { log "STOP: $f conflicts beyond end-of-file imports"; return 1; }; git add "$f"; log "   resolved $f (both imports)";;
      docs/chair/*/STATE.md)
        # the chair's ruling (2026-12-05): a seat's own STATE log keeps both, ours first, ONLY IF both sides are append-only
        # against the merge base (proven by git's own three stages, byte for byte); the result is base + ours' tail + theirs' tail.
        git show :1:"$f" > "$SCRATCH/st.base" && git show :2:"$f" > "$SCRATCH/st.ours" && git show :3:"$f" > "$SCRATCH/st.theirs" \
          && node "$HERE/keep-both-appended.mjs" "$f" "$SCRATCH/st.base" "$SCRATCH/st.ours" "$SCRATCH/st.theirs" >> "$LOG" 2>&1 \
          || { log "STOP: $f is not append-only on both sides (see the log)"; return 1; }
        git add "$f"; log "   resolved $f (append-only, both kept, ours first)";;
      scripts/mutation-coverage-manifest.json)
        # the chair's ruling (GUARD-LINE): a hot file for every lane; keep BOTH sides' rows, never drop one. A key both sides
        # give DIFFERENT values is a STOP. The lanes whose rows met are logged.
        git show :2:"$f" > "$SCRATCH/mcm.ours.json" && git show :3:"$f" > "$SCRATCH/mcm.theirs.json" \
          && node "$HERE/keep-both-json-rows.mjs" "$f" "$SCRATCH/mcm.ours.json" "$SCRATCH/mcm.theirs.json" >> "$LOG" 2>&1 \
          || { log "STOP: the mutation manifest cannot keep both sides (a key with two values, or a kept-both text that will not parse; see the log)"; return 1; }
        git add "$f"; log "   resolved $f (both sides' rows kept)";;
      scripts/.writer-reach-baseline.json|scripts/.observed-shape-readers-baseline.json)
        git checkout --ours -- "$f" && git add "$f"; log "   resolved $f (the line's side; its door follows)";;
      *) log "STOP: conflict outside the ruled set: $f"; return 1;;
    esac
  done; }

# ── 1. the line's own lint reds (the standing check's base) ──────────────────────────────────────────────────────
clean
# a resumed run (--from) names the line's tip in JOIN_BASE, so the GUARD-LINE door still reads every picked message since it
JOIN_BASE=${JOIN_BASE:-$(git rev-parse HEAD)}
if [ -n "${JOIN_REUSE_SEAT_LINT:-}" ] && [ -s "$SCRATCH/lint-line.txt" ]; then log "   reusing the finished line lint ($SCRATCH/lint-line.txt)"
else step 1 line-lint lint_names "$ROOT" "$SCRATCH/lint-line.txt" || true; fi
i=1
while read -r name sha; do
  case "$name" in ""|\#*) continue;; esac; i=$((i + 1))
  if [ "$name" = "pick" ]; then
    [ "$i" -lt "$FROM" ] && continue
    if ! step "$i" "pick $sha" git cherry-pick -x "$sha"; then
      resolve_or_stop || exit 1
      git -c core.editor=true cherry-pick --continue >> "$LOG" 2>&1 || { log "STOP: the pick $sha does not conclude"; exit 1; }
      log "   pick $sha concluded with the ruled resolutions"
    fi
    # THE NAMED STEP FOR GUARD-LINE (the chair, 2026-12-05): the LOCAL, unpushed picked copy of 064657d3a6 is reworded before
    # anything is pushed: its message's limit-3 sentence (the chair's forwarded text in GUARDLINE_ORIGINAL_SENTENCE, a file)
    # is replaced by the ruled wording; every other byte kept; the final message printed into the log for the join report.
    case "$sha" in 064657d3a6*)
      [ -f "${GUARDLINE_ORIGINAL_SENTENCE:-/nonexistent}" ] || { log "STOP: GUARDLINE_ORIGINAL_SENTENCE (the chair's forwarded sentence, a file) is missing"; exit 1; }
      node "$HERE/reword-guardline.mjs" "$GUARDLINE_ORIGINAL_SENTENCE" "$SCRATCH/guardline.msg" >> "$LOG" 2>&1 || { log "STOP: the GUARD-LINE reword refused (see the log)"; exit 1; }
      git commit -q --amend -F "$SCRATCH/guardline.msg" || { log "STOP: the GUARD-LINE amend failed"; exit 1; }
      log "   GUARD-LINE picked copy reworded; its final message:"; git log -1 --format=%B >> "$LOG";;
    esac
    continue
  fi
  # ── each seat: the standing check on its tip, then its merge ──────────────────────────────────────────────────
  if [ "$i" -ge "$FROM" ]; then
    wt="$SCRATCH/seat-$name"; rm -rf "$wt"; git worktree add -q --detach "$wt" "$sha" < /dev/null && ln -s "$ROOT/node_modules" "$wt/node_modules"
    if [ -n "${JOIN_REUSE_SEAT_LINT:-}" ] && [ -s "$SCRATCH/lint-$name.txt" ]; then log "   reusing the finished standing lint of $name ($SCRATCH/lint-$name.txt)"
    else step "$i" "lint on $name's tip $sha" lint_names "$wt" "$SCRATCH/lint-$name.txt" || true; fi
    comm -13 "$SCRATCH/lint-line.txt" "$SCRATCH/lint-$name.txt" > "$SCRATCH/lint-$name-own.txt"
    log "   $name's own reds (not on the line): $(wc -l < "$SCRATCH/lint-$name-own.txt") (list: $SCRATCH/lint-$name-own.txt)"
    git worktree remove --force "$wt"
    clean
    if ! step "$i" "merge $name $sha" git merge --no-ff --no-edit -m "merge(close2 third join): $name ($sha)

$TRAILER" "$sha"; then
      resolve_or_stop || exit 1
      git -c core.editor=true commit --no-edit >> "$LOG" 2>&1 || { log "STOP: the merge of $name does not conclude"; exit 1; }
      log "   merge $name concluded with the ruled resolutions"
    fi
  fi
done < "$SHAS"
# THE GUARD-LINE DOOR (the chair, 2026-12-05): after the picks, the old limit-3 sentence (GUARDLINE_ORIGINAL_SENTENCE, a scratch
# file, never a pushed one) has 0 hits in the joined tree and in the picked commits' messages since the line's tip.
if [ -f "${GUARDLINE_ORIGINAL_SENTENCE:-/nonexistent}" ] || { log "STOP: GUARDLINE_ORIGINAL_SENTENCE missing"; exit 1; }; then
  node "$HERE/guardline-door.mjs" "$GUARDLINE_ORIGINAL_SENTENCE" "$JOIN_BASE" >> "$LOG" 2>&1 || { log "STOP: the old GUARD-LINE sentence survives (see the log)"; exit 1; }
  log "   $(tail -1 "$LOG")"
fi

# PARTS (the chair, 2026-12-05): JOIN_STOP_AFTER_PICKS=1 holds here, after the merges, the picks and the GUARD-LINE door,
# before any door: Part 2 resumes with --from <the next step number> once the remaining picks are in the shas file.
if [ -n "${JOIN_STOP_AFTER_PICKS:-}" ]; then log "== HOLD after the picks ($(git rev-parse --short HEAD)); resume Part 2 with --from"; exit 0; fi
# ── the join doors, AFTER ALL MERGES, each its own commit ─────────────────────────────────────────────────────────
# ORDER (rehearsal 3, proven): the observed-shape door FIRST (it re-derives the one corpus's meta that writer reach's
# register is compared against), then writer reach. Writer reach is shrink-only (--write) unless the chair has chartered a
# rebank: REBANK_CHARTER="§NNN …" with REBANK_EXPECT=<file of `+identity` / `-identity` lines>. Then the CHARTER'S PROOF runs
# first: the banked dark cohort's set difference, before vs after the rebank, must equal REBANK_EXPECT EXACTLY, or the
# register is restored and the join STOPS. The § commit itself is docs-only, the builder's, before this step.
D=100
clean
# THE TWO GENERATED INPUTS FIRST (rehearsal 6, proven: the observed-shape register records its execution inputs, the soak
# distillate among them; a distillate re-made AFTER that door reds its provenance drift classifier). So the landing town and
# the soak prior are re-derived ONCE, right after every merge and pick and BEFORE every door that reads src/, each its own
# commit; doors.sh step 1 then only checks them. Their diffs (by leaf; by dimension family) go into the join report.
LF=src/components/home/landingFixture.js
LF_SEED=$(grep -oE '"seed": *"[^"]+"' "$LF" | head -1 | sed -E 's/.*"([^"]+)"$/\1/')
LF_WEEKS=$(grep -oE '"weeks": *[0-9]+' "$LF" | head -1 | grep -oE '[0-9]+$')
LF_TYPE=$(grep -oE '"settType": *"[^"]+"' "$LF" | head -1 | sed -E 's/.*"([^"]+)"$/\1/')
cp "$LF" "$SCRATCH/landingFixture.before.js"
step $((D - 2)) landing-fixture node scripts/generate-landing-fixture.mjs --seed "$LF_SEED" --weeks "$LF_WEEKS" --type "$LF_TYPE" --emit || exit 1
[ -n "$(git status --porcelain -- "$LF")" ] && git commit -q -m "chore(generated): the landing page's stored town re-derived by its own door at the third join (seed $LF_SEED; its diff by leaf in the join report for the owner's veto)

$TRAILER" -- "$LF"
DIST=src/domain/data/intentAtlas.distillate.json; cp "$DIST" "$SCRATCH/intentAtlas.distillate.before.json"
step $((D - 1)) intent-atlas-distillate node scripts/distill-intent-atlas.mjs || exit 1
[ -n "$(git status --porcelain -- "$DIST")" ] && git commit -q -m "chore(generated): the intent atlas distillate re-made by its documented default run at the third join (an input of the engine bundle; its diff by dimension family in the join report)

$TRAILER" -- "$DIST"
clean
alone; step $D observed-shape-readers node scripts/check-observed-shape-readers.mjs --write || exit 1
[ -n "$(git status --porcelain)" ] && git commit -q -m "chore(registers): observed-shape readers by their own door at the third join

$TRAILER" -- scripts/.observed-shape-readers-baseline.json
clean
WR=scripts/.writer-reach-baseline.json
alone
if step $((D + 1)) writer-reach-write node scripts/check-writer-reach.mjs --write; then
  [ -n "$(git status --porcelain)" ] && git commit -q -m "chore(registers): writer reach by its own door at the third join

$TRAILER" -- "$WR"
elif [ -n "${REBANK_CHARTER:-}" ] && [ -f "${REBANK_EXPECT:-/nonexistent}" ]; then
  cp "$WR" "$SCRATCH/wr-before.json"
  step $((D + 1)) "writer-reach REBANK under ${REBANK_CHARTER}" node scripts/check-writer-reach.mjs --rebank "--charter=${REBANK_CHARTER}" || { git checkout -- "$WR"; exit 1; }
  node -e '
    const fs = require("fs"); const ids = (f) => new Set(JSON.parse(fs.readFileSync(f)).darkUnregistered.map((r) => r.identity));
    const a = ids(process.argv[1]), b = ids(process.argv[2]);
    const got = [...[...b].filter((x) => !a.has(x)).map((x) => `+${x}`), ...[...a].filter((x) => !b.has(x)).map((x) => `-${x}`)].sort();
    const want = fs.readFileSync(process.argv[3], "utf8").split("\n").map((l) => l.trim()).filter(Boolean).sort();
    console.log(`cohort ${a.size} -> ${b.size}; got ${JSON.stringify(got)}`);
    process.exit(JSON.stringify(got) === JSON.stringify(want) ? 0 : 1);' "$SCRATCH/wr-before.json" "$WR" "$REBANK_EXPECT" >> "$LOG" 2>&1 \
    || { log "STOP: the dark cohort's difference is not exactly the chartered set (see the log); the register is restored"; git checkout -- "$WR"; exit 1; }
  log "   the charter's proof holds: $(tail -1 "$LOG")"
  git commit -q -m "chore(registers): writer reach re-banked under ${REBANK_CHARTER} at the third join (the charter's proof: the cohort's difference is exactly the chartered set)

$TRAILER" -- "$WR"
else
  log "STOP: writer reach refuses growth and no chartered rebank (REBANK_CHARTER + REBANK_EXPECT) was given"; exit 1
fi
clean
# THE GENERATION MOVEMENT (the chair's ruling R3 (4)): on the fully joined tree, the instrumented count of FAITH's D-4 pass
# is re-taken in SCRATCH (fam-d4: a probe copy of seatTheClaimedKind, never committed): every golden / fence / hook row that
# moved against the line is one where the pass moved a seat, or one another merged unit accounts for; any other row is a STOP.
# FAITH alone (rehearsal 3): golden 14/525, fence 18/360 (c7902da3 -> c9ed50d0), hooks 7/60, each exactly the pass's.
# ── the cure, its own commit ──────────────────────────────────────────────────────────────────────────────────────
step $((D + 2)) finalGatesHeld-cure git apply "$HERE/finalGatesHeld-cure.patch" || exit 1
git commit -q -m "fix(close2, the third join): finalGatesHeld flushes CardVoice's voices import before the file ends (the PAGE x LIVE clash, test-only)

$TRAILER" -- tests/security/finalGatesHeld.test.jsx
# ── the proofs ────────────────────────────────────────────────────────────────────────────────────────────────────
step $((D + 3)) md5-214 node "$HERE/md5-214.mjs"
alone; step $((D + 4)) chain-cl4-live npx vitest run tests/security/pendingChainHeads.pglite.test.js tests/security/closeBareOrderEquivalence.pglite.test.js tests/security/partyLiveVersion.pglite.test.js tests/security/closeHead214.pglite.test.js || exit 1
for r in 1 2 3; do alone; step $((D + 5)) "security whole, run $r of 3" sh scripts/gate-tail.sh npx vitest run tests/security || exit 1; done
step $((D + 6)) finalGatesHeld-alone npx vitest run tests/security/finalGatesHeld.test.jsx || exit 1
step $((D + 7)) typecheck-ratchet npm run -s typecheck:ratchet || exit 1
step $((D + 8)) typecheck-domain-strict npm run -s typecheck:domain:strict || exit 1
step $((D + 9)) lint-joined lint_names "$ROOT" "$SCRATCH/lint-joined.txt" || true
comm -13 "$SCRATCH/lint-line.txt" "$SCRATCH/lint-joined.txt" > "$SCRATCH/lint-joined-new.txt"
log "   joined-tree reds not on the line: $(wc -l < "$SCRATCH/lint-joined-new.txt") (each to be classed: U3 stored / a seat's debt / a clash)"
# THE SWEEP ON THE FULLY JOINED TREE (the chair, 2026-12-05): every registered golden surface and every committed-versus-fresh
# artefact, so a surface the joined births move is found here and not after. Each red is named and classed: a surface in the
# plan (its door), or one of the register's rowless surfaces (a STOP to the chair: it needs a signed record by the golden door).
for t in tests/build tests/property "tests/interior tests/pdf/goldenViewModel.test.js tests/domain/routeNetworkDormancy.test.js"; do
  alone; step $((D + 10)) "sweep: $t" sh scripts/gate-tail.sh npx vitest run $t || true
done
step $((D + 11)) build npm run build || exit 1
step $((D + 12)) sizes env VERIFY_DIST=1 npx vitest run tests/build/vendorPdfLazy.test.js tests/build/generationWorkerLazy.test.js || true
log "== join3 done ($(date -u +%H:%M:%SZ)); log $LOG; push NOTHING before the report"
