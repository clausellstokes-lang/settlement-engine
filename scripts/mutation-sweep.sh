#!/usr/bin/env bash
# A+ Phase 3 — deliberate-regression mutation sweep.
# For each enforced invariant ("area"), inject a regression, run ONLY the gate
# step that should catch it, assert it goes RED, then revert via git. Proves the
# enforcement spine holds the weight the docs claim. Leaves the tree clean.
#
# Run from repo root on a clean working tree for the touched files.
#
# CI wiring: this runs as the opt-in `mutation-sweep` job in
# .github/workflows/ci.yml — workflow_dispatch + a weekly cron ONLY, never
# per-push, because it runs a gate step once per injected mutation (slow). The
# job's fresh checkout is clean, so the dirty-tree guard below is a no-op there.
#
# SS4 hardening — ATTRIBUTION CONTROL. The old check_caught scored ANY nonzero
# exit as CAUGHT, so a gate erroring for an unrelated reason (a moved vitest
# target exits 1 with "No test files found" — EXECUTED) read as a healthy
# spine. Every area now re-runs its gate on the REVERTED (clean) tree: the red
# must be ATTRIBUTABLE to the mutation (mutated=red AND clean=green). A gate
# that is red either way is reported as GATE-BROKEN, not CAUGHT.
#
# E-A TOTALITY (A+ tranche 2): this sweep is one half of the mutation-coverage
# contract. The other half is scripts/mutation-coverage-manifest.json — every
# correctness-asserting invariant test file in the suite is enumerated there and
# must carry either a planted mutation below (kind:"mutation", label matching a
# check_caught* call here) or a documented rationale / baselined-uncovered entry.
# tests/lint/mutationCoverageManifest.test.js enforces the pairing BOTH ways:
# a label below with no manifest entry reds, a manifest "mutation" claim with no
# label below reds, and a NEW invariant file with no manifest entry reds. Keep
# labels stable — they are the join key.
cd "$(dirname "$0")/.." || exit 2
PASS=0; CLEAR=0; FAIL=0
results=()

# ── Dirty-tree refusal guard ─────────────────────────────────────────────────
# This sweep MUTATES tracked files and reverts each with `git checkout -- <file>`.
# On a dirty tree that revert would DISCARD a maintainer's uncommitted work in
# any of those files. Refuse up front unless the files it touches are clean.
# Override for an intentional throwaway run with MUTATION_SWEEP_ALLOW_DIRTY=1.
#
# TOTALITY: this list must name EVERY check_caught / check_caught_missing target
# below and nothing else — a missing entry is uncommitted-work destruction, a
# stale entry is an over-broad refusal. Hand-maintenance drifted (7 targets were
# missing), so the pairing is now machine-enforced both ways by
# tests/lint/mutationCoverageManifest.test.js. check_caught_planted targets are
# deliberately absent: that variant refuses to overwrite an existing path.
MUTATED_FILES=(
  src/workers/generationRequest.js
  src/generators/steps/index.js
  src/domain/prose/composedWalker.js
  src/domain/prose/passageShapes.js
  src/domain/display/stateProse/composeStateProse.js
  src/data/dossierStateProse/stressors.generated.js
  src/domain/prose/wiringCensus.js
  src/domain/prose/wiringBranch.js
  scripts/prose-rate-corpus.mjs
  scripts/wiring-census.mjs
  scripts/prose-manifest-diff.mjs
  tests/helpers/dossierManifest.js
  src/domain/prose/entryWalker.js
  src/domain/prose/grammarWalker.js
  src/domain/prose/presenceMeasure.js
  src/domain/institutions/institutionTable.js
  src/domain/display/heraldIntegrity.js
  src/domain/userEdits.js
  src/generators/cascadeGenerator.js
  src/data/stressTypes.js
  src/copy/en.js
  src/copy/sectionHelp.js
  src/data/categoryVocabulary.js
  src/data/entityTags.js
  src/domain/display/parityContract.js
  ARCHITECTURE.md
  src/domain/events/undoEvent.js
  src/lib/saves.js
  eslint.config.js
  supabase/config.toml
  src/App.jsx
  scripts/mutation-coverage-manifest.json
  src/domain/display/chroniclersLetter.js
  src/domain/simulationSpine.js
  src/utils/generateWorldBook.js
  src/domain/display/playersFeedAtRest.js
  src/generators/generateSettlementPipeline.js
  src/design/townGlyphs/medieval.js
  src/lib/flagRegistry.js
  tests/copy/.composed-prose-seams-baseline.json
  src/domain/realm/heraldRouting.js
  src/domain/townMap/audienceProjection.js
  src/domain/townScene/sceneProjection.js
  supabase/migrations/182_operational_obligation_health.sql
  supabase/migrations/183_application_command_journal.sql
  supabase/migrations/184_import_reconciliation_commands.sql
  src/store/canonEventCommandTransaction.js
  src/store/campaignImportedCreation.js
  src/domain/display/economyFreshness.js
  src/components/new/tabs/EconomicsTab.jsx
  src/components/new/tabs/SubstrateTab.jsx
  src/store/operationRegistry.js
  src/store/aiChronicleAppend.js
  src/store/neighbourSlice.js
  src/generators/steps/assembleInstitutions.js
  tests/fixtures/distribution-envelopes.manifest.json
  src/domain/display/discourseKernel.js
  src/domain/townMap/arch/params.js
  src/components/nav/arrowGeometry.js
  src/components/nav/ArrowHeader.jsx
  src/components/nav/ArrowControl.jsx
  src/components/generate/WizardOutputToolbar.jsx
  src/domain/explanation.js
  src/domain/townMap/arch/kit.js
  src/domain/townMap/arch/conditionParams.js
  src/domain/dossier/realmEntityWeb.js
  tests/security/aiSpendSafety.pglite.test.js
  tests/security/systemConfigPublicRead.pglite.test.js
  supabase/migrations/087_review_money_hardening.sql
  src/lib/worldExport.js
  src/components/gallery/mapShareSnapshot.js
  src/components/map/MapShareEditorOverlay.jsx
  src/components/gallery/CampaignStatePanel.jsx
  src/components/gallery/CampaignPlayerView.jsx
  src/components/gallery/WorldSectionToggles.jsx
  src/generators/narrative/settlementOriginProse.js
  tests/lint/.coupling-inclusion-baseline.json
  src/domain/certification/couplingRegistryWar.js
  src/domain/spatial/spatialLedgerAccess.js
  src/domain/worldPulse/brokeragePlantHandoff.js
  src/domain/townMap/siteGenesis.js
  src/domain/worldPulse/worldPulseFeedCuration.js
  src/lib/chronicle.js
  src/kernel/prng.js
  src/lib/instantWorld/factionDedup.js
  src/domain/deitySnapshot.js
  src/domain/worldPulse/disposition.js
  src/domain/display/stateProse/dossierMounts.js
  src/domain/content/customContentCharset.generated.js
  tests/fixtures/.golden-freeze-register.json
  src/domain/display/publicSafe.js
  src/components/instant/InstantWorldEntry.jsx
  src/domain/worldPulse/factionDensityKernel.js
  src/generators/foodGenerator.js
  src/generators/economy/foodBalance.js
  src/generators/economy/viability.js
  src/generators/resourceGenerator.js
  src/generators/steps/assembleSettlement.js
  src/generators/hookVariety.js
  src/components/settlements/CampaignFolder.jsx
  src/domain/display/stateProse/generalStateProse.js
  src/domain/facts/tradeAtWork.js
  src/generators/people/rareSecrets.js
  src/domain/display/validationOnPage.js
  src/data/arrivalProse.js
  src/generators/steps/generateNarratives.js
  src/generators/economy/incomeLineSiblings.js
  src/data/faceHonorifics.js
  src/data/people/handlerTieLines.js
  src/generators/power/rulingStructure.js
  src/domain/facts/forceHours.js
  src/generators/people/goals.js
  src/generators/people/poolMap.js
  src/data/institutionDescVariants.js
  src/generators/servicesGenerator.js
  src/generators/npcGenerator.js
  src/components/organic/samples/towns/thorp.ledger.json
  src/components/organic/samples/look/LookSectionList.jsx
  src/components/organic/samples/look/look-people.css
  src/components/organic/samples/look/LookPeople.jsx
  src/components/organic/samples/look/LookInstitutions.jsx
  src/generators/economy/economicState.js
  src/components/new/publicProseCompose.js
  src/domain/display/printedFigures.js
  src/components/auth/authUI.jsx
  src/components/auth/ConfirmEmailPage.jsx
  src/components/SingleDossierSuccessPage.jsx
  src/components/PrivacySettings.jsx
  src/components/CommandPalette.jsx
  src/components/StaffOnlyPage.jsx
  src/components/auth/AuthPanel.jsx
  src/lib/routes.js
  src/components/AccountPage.jsx
  src/copy/pricingPage.js
  src/components/legal/LegalPage.jsx
  src/components/gallery/GalleryList.jsx
  src/components/gallery/galleryUtils.js
  src/components/compendium/CompendiumDashboard.jsx
  src/domain/compendium/searchIndex.js
  src/styles/siteGrammar.css
  src/components/gallery/GalleryHubPage.jsx
  src/components/CompendiumPanel.jsx
  src/components/founders/HallCovenant.jsx
  src/components/howto/AboutManifesto.jsx
  src/components/howto/RoadmapPage.jsx
)
if [ "${MUTATION_SWEEP_ALLOW_DIRTY:-}" != "1" ]; then
  dirty="$(git status --porcelain -- "${MUTATED_FILES[@]}" 2>/dev/null)"
  if [ -n "$dirty" ]; then
    echo "mutation-sweep: refusing to run — files this sweep reverts have uncommitted changes:" >&2
    echo "$dirty" >&2
    echo "Commit or stash them first ('git checkout --' revert would discard them)." >&2
    echo "Set MUTATION_SWEEP_ALLOW_DIRTY=1 to override." >&2
    exit 2
  fi
fi

# check_caught <label> <file> <check-cmd> [expected-full-title]
# Call AFTER the file has been mutated. check-cmd must EXIT NONZERO when the
# regression is present (gate caught it). Always reverts <file> via git, then
# re-runs check-cmd on the clean tree: CAUGHT requires mutated=red AND
# clean=green (attribution), otherwise the gate itself is broken/mistargeted.
#
# PLANT VERIFICATION — a perl substitution whose anchor no longer matches writes
# NOTHING and exits 0. The gate then stays green on an UNMUTATED tree and the
# area scores "MISSED (gate stayed green)": the operator is told the gate is
# weak when in truth the plant never fired. The dirty-tree guard above proves
# every target matched the index before the sweep started (an untracked target
# would have shown as `??` and refused the run), so a target that still matches
# the index here was never mutated — grade that BROKEN, which is
# self-diagnosing. (Under MUTATION_SWEEP_ALLOW_DIRTY=1 the premise does not
# hold, so the check is skipped rather than lying in the other direction.)
check_caught() {
  local label="$1" file="$2" check="$3" expected_title="${4:-}"
  if [ "${MUTATION_SWEEP_ALLOW_DIRTY:-}" != "1" ] && git diff --quiet -- "$file" 2>/dev/null; then
    results+=("BROKEN  GAP  $label  (mutation did not apply — $file is unchanged; stale anchor?)"); FAIL=$((FAIL+1))
    return
  fi
  local mutated_output clean_output
  mutated_output="$(NO_COLOR=1 $check 2>&1)"; local code=$?
  git checkout -- "$file" 2>/dev/null; local restore=$?
  if [ "$restore" -ne 0 ] || ! git diff --quiet -- "$file" 2>/dev/null; then
    results+=("BROKEN  GAP  $label  (target did not restore byte-identically: $file)"); FAIL=$((FAIL+1))
    return
  fi
  clean_output="$(NO_COLOR=1 $check 2>&1)"; local clean=$?
  if [ "$clean" -ne 0 ]; then
    results+=("BROKEN  GAP  $label  (gate red even without the mutation — misattributed/moved target?)"); FAIL=$((FAIL+1))
  elif [ -n "$expected_title" ] && [ "$code" -ne 0 ]; then
    local line trimmed suffix=" > $expected_title" title_matches=0
    while IFS= read -r line || [ -n "$line" ]; do
      trimmed="${line#"${line%%[!$' \t']*}"}"
      if [[ "$trimmed" == FAIL\ * && "$trimmed" == *"$suffix" ]]; then
        title_matches=$((title_matches+1))
      fi
    done <<< "$mutated_output"
    if [ "$title_matches" -eq 1 ]; then
      results+=("CAUGHT  ok   $label"); PASS=$((PASS+1))
    elif [ "$title_matches" -eq 0 ]; then
      results+=("BROKEN  GAP  $label  (missing expected failure: $expected_title)"); FAIL=$((FAIL+1))
    else
      results+=("BROKEN  GAP  $label  (ambiguous expected failure: $expected_title matched $title_matches lines)"); FAIL=$((FAIL+1))
    fi
  elif [ "$code" -ne 0 ]; then
    results+=("CAUGHT  ok   $label"); PASS=$((PASS+1))
  else
    results+=("MISSED  GAP  $label  (gate stayed green)"); FAIL=$((FAIL+1))
  fi
}

# check_clear <label> <file> <check-cmd> <expected-passed-count>
# Negative-control variant: the planted and restored forms must both stay green
# and must each report the exact two-file and test-count summaries.
check_clear() {
  local label="${1:-<missing-label>}"
  if [ "$#" -ne 4 ]; then
    results+=("BROKEN  GAP  $label  (check_clear requires exactly four arguments)"); FAIL=$((FAIL+1))
    return
  fi
  local file="$2" check="$3" expected_count="$4"
  if ! [[ "$expected_count" =~ ^[1-9][0-9]*$ ]] \
      || [ "${#expected_count}" -gt 16 ] \
      || { [ "${#expected_count}" -eq 16 ] && [[ "$expected_count" > 9007199254740991 ]]; }; then
    results+=("BROKEN  GAP  $label  (expected passed count is not a positive safe integer: $expected_count)"); FAIL=$((FAIL+1))
    return
  fi
  if [ "${MUTATION_SWEEP_ALLOW_DIRTY:-}" != "1" ] && git diff --quiet -- "$file" 2>/dev/null; then
    results+=("BROKEN  GAP  $label  (mutation did not apply — $file is unchanged; stale anchor?)"); FAIL=$((FAIL+1))
    return
  fi
  local mutated_output clean_output
  mutated_output="$(NO_COLOR=1 $check 2>&1)"; local code=$?
  git checkout -- "$file" 2>/dev/null; local restore=$?
  if [ "$restore" -ne 0 ] || ! git diff --quiet -- "$file" 2>/dev/null; then
    results+=("BROKEN  GAP  $label  (target did not restore byte-identically: $file)"); FAIL=$((FAIL+1))
    return
  fi
  clean_output="$(NO_COLOR=1 $check 2>&1)"; local clean=$?

  local expected_files="Test Files 2 passed (2)"
  local expected_tests="Tests $expected_count passed ($expected_count)"
  local mutated_files=0 mutated_tests=0 clean_files=0 clean_tests=0
  local output line normalized
  for output in "$mutated_output" "$clean_output"; do
    local files=0 tests=0
    while IFS= read -r line || [ -n "$line" ]; do
      normalized="${line//$'\t'/ }"
      while [[ "$normalized" == *"  "* ]]; do normalized="${normalized//  / }"; done
      normalized="${normalized#"${normalized%%[! ]*}"}"
      normalized="${normalized%"${normalized##*[! ]}"}"
      [ "$normalized" = "$expected_files" ] && files=$((files+1))
      [ "$normalized" = "$expected_tests" ] && tests=$((tests+1))
    done <<< "$output"
    if [ "$output" = "$mutated_output" ] && [ "$mutated_files" -eq 0 ] && [ "$mutated_tests" -eq 0 ]; then
      mutated_files=$files; mutated_tests=$tests
    else
      clean_files=$files; clean_tests=$tests
    fi
  done

  if [ "$code" -ne 0 ]; then
    results+=("BROKEN  GAP  $label  (negative control red while planted: exit $code)"); FAIL=$((FAIL+1))
  elif [ "$mutated_files" -ne 1 ] || [ "$mutated_tests" -ne 1 ]; then
    results+=("BROKEN  GAP  $label  (planted summaries wrong: files=$mutated_files tests=$mutated_tests)"); FAIL=$((FAIL+1))
  elif [ "$clean" -ne 0 ]; then
    results+=("BROKEN  GAP  $label  (negative control red after restoration: exit $clean)"); FAIL=$((FAIL+1))
  elif [ "$clean_files" -ne 1 ] || [ "$clean_tests" -ne 1 ]; then
    results+=("BROKEN  GAP  $label  (restored summaries wrong: files=$clean_files tests=$clean_tests)"); FAIL=$((FAIL+1))
  else
    results+=("CLEAR   ok   $label"); CLEAR=$((CLEAR+1))
  fi
}

# check_caught_missing <label> <file> <check-cmd>
# Variant for areas whose mutation is "the artifact went MISSING" (rename /
# renumber). Moves the file aside, expects red, restores, expects green.
check_caught_missing() {
  local label="$1" file="$2" check="$3"
  mv "$file" "$file.mutsweep.bak"
  $check >/dev/null 2>&1; local code=$?
  mv "$file.mutsweep.bak" "$file"
  $check >/dev/null 2>&1; local clean=$?
  if [ "$clean" -ne 0 ]; then
    results+=("BROKEN  GAP  $label  (gate red even with the file restored)"); FAIL=$((FAIL+1))
  elif [ "$code" -ne 0 ]; then
    results+=("CAUGHT  ok   $label"); PASS=$((PASS+1))
  else
    results+=("MISSED  GAP  $label  (gate stayed green)"); FAIL=$((FAIL+1))
  fi
}

# check_caught_planted <label> <path> <content> <check-cmd>
# Variant for areas whose mutation is "a NEW offending artifact LANDED" (a
# migration without RLS, an unmetered edge function). Writes <content> to <path>
# (creating parent dirs), expects red, deletes it (and any dir it created),
# expects green. The planted path must not previously exist — refuses otherwise
# so it can never delete a real file.
check_caught_planted() {
  local label="$1" file="$2" content="$3" check="$4"
  if [ -e "$file" ]; then
    results+=("BROKEN  GAP  $label  (planted path already exists — refusing to overwrite: $file)"); FAIL=$((FAIL+1))
    return
  fi
  local dir; dir="$(dirname "$file")"
  local made_dir=0
  if [ ! -d "$dir" ]; then mkdir -p "$dir"; made_dir=1; fi
  printf '%s\n' "$content" > "$file"
  $check >/dev/null 2>&1; local code=$?
  rm -f "$file"
  if [ "$made_dir" -eq 1 ]; then rmdir "$dir" 2>/dev/null; fi
  $check >/dev/null 2>&1; local clean=$?
  if [ "$clean" -ne 0 ]; then
    results+=("BROKEN  GAP  $label  (gate red even with the planted file removed)"); FAIL=$((FAIL+1))
  elif [ "$code" -ne 0 ]; then
    results+=("CAUGHT  ok   $label"); PASS=$((PASS+1))
  else
    results+=("MISSED  GAP  $label  (gate stayed green)"); FAIL=$((FAIL+1))
  fi
}

echo "Running mutation sweep…"

# 1. Determinism — domain wall-clock ban (eslint)
printf '\nconst _mut = new Date();\n' >> src/domain/userEdits.js
check_caught "determinism/domain new Date()" src/domain/userEdits.js "npx eslint src/domain/userEdits.js"

# 2. Determinism — generators Math.random ban (eslint)
printf '\nconst _mut = Math.random();\n' >> src/generators/cascadeGenerator.js
check_caught "determinism/generators Math.random()" src/generators/cascadeGenerator.js "npx eslint src/generators/cascadeGenerator.js"

# 3. Data-layer purity — no runtime imports from src/data (eslint)
printf "\nimport { random as _m } from '../generators/rngContext.js';\n" >> src/data/stressTypes.js
check_caught "data-purity/src/data->generators import" src/data/stressTypes.js "npx eslint src/data/stressTypes.js"

# 4. Tag governance — dead priorityCategory (closed-set drift; vitest)
perl -0pi -e "s/  'criminal',\n/  'criminal',\n  'zzz_dead_role',\n/" src/data/categoryVocabulary.js
check_caught "data-schema.4/dead priorityCategory" src/data/categoryVocabulary.js "npx vitest run tests/data/categoryGovernance.test.js"

# 5. Orphan tag — entityTags vocabulary that nothing emits/selects (vitest)
perl -0pi -e "s/  PUBLIC_AUTHORITY: 'public_authority',\n/  PUBLIC_AUTHORITY: 'public_authority',\n  ZZZ_ORPHAN: 'zzz_orphan',\n/" src/data/entityTags.js
check_caught "data-schema.5/orphan TAG" src/data/entityTags.js "npx vitest run tests/data/dataVocabularyCoverage.test.js"

# 6. PDF parity — SHARED_FIELDS canonPath drift (vitest)
perl -0pi -e "s/canonPath: '/canonPath: 'zzz.broken./g" src/domain/display/parityContract.js
check_caught "pdf/parity canonPath drift" src/domain/display/parityContract.js "npx vitest run tests/pdf/viewModelParity.test.js"

# 7. Meta-pin — completeness claim with no @enforced-by (vitest)
printf '\nThis guarantee is machine-enforced.\n' >> ARCHITECTURE.md
check_caught "enforcement/meta-pin naked claim" ARCHITECTURE.md "npx vitest run tests/docs/enforcement-claims.test.js -t seventh --no-file-parallelism --reporter=verbose" "the banked naked-claim debt is frozen PER CLAIM — a seventh cannot hide inside it"

# 8. Undo inverse — drop a snapshot key so an event's undo is no longer a
#    byte-exact inverse (vitest whole-object round-trip pin, domain.5)
perl -0pi -e "s/CHANGE_RULING_POWER: Object.freeze\(\['powerStructure'\]\)/CHANGE_RULING_POWER: Object.freeze([])/" src/domain/events/undoEvent.js
check_caught "domain.5/undo inverse round-trip" src/domain/events/undoEvent.js "npx vitest run tests/domain/events/undoRoundTrip.test.js"

# 9. Faction-key precedence — a hand-rolled reversed `.name || .faction` read
#    (SS4; the class regrew twice by hand — the scan must catch the next one)
printf '\nconst _mutF = { name: "a", faction: "b" };\nexport const _mutName = _mutF.name || _mutF.faction;\n' >> src/generators/cascadeGenerator.js
check_caught "faction-key/reversed name-precedence read" src/generators/cascadeGenerator.js "npx vitest run tests/lint/factionNamePrecedenceScan.test.js"

# 10. Ghost column — a settlements column written but never read back (SS4;
#     the gallery opt-in data loss, generalized into a standing walker)
perl -0pi -e "s/  if \(entry.seed !== undefined\) row.seed = entry.seed;\n/  if (entry.seed !== undefined) row.seed = entry.seed;\n  if (entry.zzz !== undefined) row.zzz_ghost = entry.zzz;\n/" src/lib/saves.js
check_caught "state-lifecycle/ghost settlements column" src/lib/saves.js "npx vitest run tests/lib/savesColumnParity.test.js"

# 11. Determinism-ban shadow — a later flat-config block whose glob overlaps
#     src/domain silently REPLACES the whole determinism ban (last-wins). The
#     coverage pin must catch the shadow the moment it lands.
perl -0pi -e "s/  \.\.\.sizeBaselineOverrides,\n/  { files: ['src\/domain\/**\/*.js'], rules: { 'no-restricted-syntax': 'off' } },\n  ...sizeBaselineOverrides,\n/" eslint.config.js
check_caught "determinism/eslint last-wins shadow block" eslint.config.js "npx vitest run tests/lint/determinismBanCoverage.test.js"

# 12. Security runIf vacuity — a renumbered migration must red the reference
#     walker LOUDLY instead of silently skipping the runIf-gated suite (SS4;
#     runIf(false) with a guaranteed-fail test was EXECUTED to exit 0).
check_caught_missing "security/runIf migration renumber" supabase/migrations/087_review_money_hardening.sql "npx vitest run tests/security/migrationRefIntegrity.meta.test.js"

# 13. Security invariant — a LOOSENED verify_jwt platform gate (C4). Flip an
#     authenticated surface's config.toml pin true→false: the deploy source of
#     truth now says "no JWT" for a money/account endpoint. The census must red —
#     proving the security spine (not just its existence) catches a weakening,
#     the gap the sweep otherwise leaves against RLS/JWT/sanitizer invariants.
perl -0pi -e "s/\[functions.account-actions\]\nverify_jwt = true/[functions.account-actions]\nverify_jwt = false/" supabase/config.toml
check_caught "security/verify_jwt platform gate loosened" supabase/config.toml "npx vitest run tests/edgeFunctions/verifyJwtPins.test.js"

# ── E-A totality areas (14-22) — one planted mutation per invariant family the
# ── first 13 left unproven; see scripts/mutation-coverage-manifest.json ───────

# 14. Size ratchet — a baselined file grows ONE effective line past its frozen
#     tolerance-0 ceiling (explanation.js is frozen at its exact current count; the
#     baseline-honesty test must red on any drift, either direction). Retargeted from
#     src/App.jsx, which fell under its 600 layer ceiling when the painted arrow header
#     moved out of the shell (2026-09-16) and left the baseline.
printf '\nconst _mutSizeSweep = 1;\n' >> src/domain/explanation.js
check_caught "size-ratchet/explanation.js grows past frozen ceiling" src/domain/explanation.js "npx vitest run tests/lint/sizeBaseline.test.js"

# 15. Domain strict ratchet — a new implicit-any strict error lands in the
#     strict-clean domain kernel (ceiling 0). Gate = the enforcing script
#     itself, run bare (never piped — exit code is the signal).
printf '\nexport function _mutStrictProbe(q) { return q; }\n' >> src/domain/userEdits.js
check_caught "domain-strict/new implicit-any error" src/domain/userEdits.js "node scripts/check-domain-strict.mjs"

# 16. Committed-secrets scan — a synthetic AWS access-key shape lands in a
#     tracked text file (the scanner reads the working tree of tracked files,
#     so the uncommitted mutation is exactly what it must catch).
#     ⚠ The probe is built by CONCATENATION (the scanner's own idiom): this
#     script is itself a tracked text file in the scan corpus, so a contiguous
#     key literal here would red the gate on the CLEAN tree (proven: the first
#     totality run scored this area BROKEN for exactly that reason).
printf '\nmutation probe: %s\n' "AKIA""ABCDEFGHIJKLMNOP" >> ARCHITECTURE.md
check_caught "secrets/committed AWS key shape" ARCHITECTURE.md "npx vitest run tests/security/committedSecretsScan.test.js"

# 17. Whole-schema RLS census — a migration CREATES a public table and never
#     enables row level security (the unauthorized-access habitat).
check_caught_planted "security/public table without RLS" \
  supabase/migrations/zzz_mutation_sweep_probe.sql \
  "create table public.zzz_mutsweep_probe (id uuid primary key);" \
  "npx vitest run tests/security/publicTableRlsCensus.test.js"

# 18. AI metering census — a new edge function spends credits with NO
#     ai_usage_events insert (COGS burns invisibly; the census must red).
check_caught_planted "ai-cost/unmetered spend_credits function" \
  supabase/functions/zzz-mutsweep-probe/index.ts \
  "const r = await supabase.rpc('spend_credits', { amount: 1 });" \
  "npx vitest run tests/edgeFunctions/aiMeteringCensus.test.js"

# 19. Determinism — a localeCompare CALL in a seeded producer tree (host-ICU
#     collation forks same-seed worlds across devices/locales).
printf '\nexport const _mutLocale = (a, b) => a.localeCompare(b);\n' >> src/generators/cascadeGenerator.js
check_caught "determinism/localeCompare in generators" src/generators/cascadeGenerator.js "npx vitest run tests/lint/localeCompareGuard.test.js"

# 20. Determinism — a transcendental (Math.pow) lands in the domain kernel
#     (implementation-approximated per spec; forks same-seed worlds across
#     ENGINES while same-engine goldens stay green).
printf '\nexport const _mutTrans = Math.pow(2, 3);\n' >> src/domain/userEdits.js
check_caught "determinism/transcendental Math.pow in domain" src/domain/userEdits.js "npx vitest run tests/lint/transcendentalMathBaseline.test.js"

# 21. Voice mechanics — an exclamation point lands in the common copy registry.
#     The filtered registry assertion must own this exact red.
perl -0pi -e "s/    save:        'Save',/    save:        'Save!',/" src/copy/en.js
check_caught "voice/exclamation in scanned data prose" src/copy/en.js "npx vitest run tests/copy/voiceMechanics.test.js -t en.registry --no-file-parallelism --reporter=verbose" "en registry is clean"

# 22. Type-hygiene ratchet — a JSDoc any-cast lands in the strict-clean domain
#     (the suppression-debt counter must red on growth).
printf '\n/** @type {any} */\nexport const _mutAny = 0;\n' >> src/domain/userEdits.js
check_caught "type-hygiene/any-cast in domain" src/domain/userEdits.js "npx vitest run tests/lint/domainAnyCastBaseline.test.js"

# 23. THE MANIFEST ITSELF — a mutation-coverage label is tampered into a phantom
#     (claims coverage the sweep does not provide). The meta-test must red on
#     both the phantom claim and the now-orphaned sweep label — proving the
#     totality contract's own enforcer has teeth.
perl -0pi -e "s/faction-key\/reversed name-precedence read/zzz-phantom-label/" scripts/mutation-coverage-manifest.json
check_caught "meta/manifest label tampered" scripts/mutation-coverage-manifest.json "npx vitest run tests/lint/mutationCoverageManifest.test.js"

# 24. State-lifecycle totality — an UNREGISTERED persisted family lands in the
#     campaign record (the new-campaign envelope gains a key absent from
#     CAMPAIGN_RECORD_REGISTRY). The E-C round-trip walker must red: every
#     persisted family needs registered migrate + undo policies.
#     (Re-anchored 2026-07-27: the envelope literal moved from campaignSlice's
#     createCampaign into buildNewCampaign in campaignImportedCreation.js; the
#     old anchor made the plant a silent no-op and the step scored MISSED.
#     The python raises on a missing anchor so a future move fails LOUD.)
python3 - <<'PYEOF'
src_path = 'src/store/campaignImportedCreation.js'
src = open(src_path).read()
i = src.index("export function buildNewCampaign")
j = src.index("pendingSync: true,", i) + len("pendingSync: true,")
open(src_path, 'w').write(src[:j] + "\n    __mutLifecycleProbe: 1," + src[j:])
PYEOF
check_caught "state-lifecycle/unregistered campaign family" src/store/campaignImportedCreation.js "npx vitest run tests/store/lifecycleRoundTrip.test.js"

# 25. AI-wall census — a NEW model-calling edge function appears with no wall
#     disposition (the N-1 sweep class: a surface added after the census).
#     The E-D source scan must red on the undispositioned surface.
check_caught_planted "ai-wall/new model-calling surface unwalled" \
  supabase/functions/zzz-mutsweep-aiwall/index.ts \
  'export const probe = "callAnthropic"; // transient mutation-sweep probe' \
  "npx vitest run tests/security/aiSurfaceSourceScan.test.js"

# 26. Narrative parity — the letter composer's headline path drifts by one
#     character (the string-corruption class): every letter beat key stops
#     matching the book/recorded multiset. The E-G decade walker must red on
#     beat-set parity. (NOTE: a diff-floor off-by-one was tried first and
#     absorbed by the fixture's tick cadence — beat-KEY drift is the proven
#     mutation for this walker.)
perl -i -pe "s/headline: String\(e\.headline \|\| 'A matter of the realm'\),/headline: String(e.headline || 'A matter of the realm').slice(0, -1),/" src/domain/display/chroniclersLetter.js
check_caught "narrative/letter headline drift breaks beat parity" src/domain/display/chroniclersLetter.js "npx vitest run tests/simulation/narrativeParity.test.js"

# 27. Discourse lexicon totality (tranche 3c) — a known relation type loses its
#     connective family: drop reframe's RELATION_FOR_TYPE mapping so the live
#     vocabulary is no longer fully covered. The lexicon totality walker must red
#     (a known type with no family = deposit-and-consume).
perl -i -pe "s/^  reframe: 'adversative',\n//" src/domain/display/discourseKernel.js
check_caught "discourse/lexicon relation-type coverage gap" src/domain/display/discourseKernel.js "npx vitest run tests/lint/discourseLexiconCoverage.test.js"

# 28. Massing silhouette totality (TRANCHE M, M-0 — the institution silhouette
#     law) — a NEW glyph kind lands in the medieval library with no massing
#     silhouette spec. Every named kind must map to a composite form (or the
#     explicit generic default), so the dimensional map never renders a wrong
#     generic shape for a new institution. The M-0 silhouette walker must red.
perl -0pi -e "s/  'house-a': cottage\(\),\n/  'house-a': cottage(),\n  zzz_mutsweep_orphan: cottage(),\n/" src/design/townGlyphs/medieval.js
check_caught "massing/silhouette totality unmapped kind" src/design/townGlyphs/medieval.js "npx vitest run tests/lint/townMapMassingSilhouette.walker.test.js"



# 29. K-1 kernel LOD-ladder totality — a NEW arch grammar ruleset lands under
#     arch/rulesets/ with no LOD-ladder + mesh-budget walker coverage. Every
#     ruleset must be a KNOWN, LOD-checked, budgeted kind (no un-walked kind ships),
#     so the registration totality must red on an unregistered ruleset file.
check_caught_planted "kernel/unwalked arch ruleset" \
  src/domain/townMap/arch/rulesets/_mutsweepOrphan.js \
  "export const orphanRuleset = () => ({ name: 'orphan', symbols: ['a'], axiom: { sym: 'a', scope: { origin: [0,0,0], frameRef: { frameIndex: 0, reflect: 0 }, size: [1,1,1] }, attrs: { materialRole: 'ashlar', params: {} } }, rules: { a: [] }, events: [] });" \
  "npx vitest run tests/lint/archLodLadder.walker.test.js"

# 30. K-3 param-contract SECURITY invariant — the covert-corruption band is opened
#     from [0,0] to allow > 0, which would let covert corruption dress the map (the
#     dossier leak). The frozen-contract test must red: covert is EXACTLY 0, forever.
perl -0pi -e "s/corruptionCovert: \{ kind: 'scalar', lo: 0, hi: 0 \}/corruptionCovert: { kind: 'scalar', lo: 0, hi: 1 }/" src/domain/townMap/arch/params.js
check_caught "kernel/param-contract covert leak" src/domain/townMap/arch/params.js "npx vitest run tests/architecture/archParamContract.test.js"

# 31. K-3 statuary SCOPE law — an existing abstract kit form is renamed to a named
#     figure ('royalEffigy'), outside the allowed abstract-form vocabulary. Product
#     scope forbids depicting a named character; the statuary census must red.
perl -0pi -e "s/  skull: \(b, role\) =>/  royalEffigy: (b, role) =>/" src/domain/townMap/arch/kit.js
check_caught "kernel/statuary named-figure" src/domain/townMap/arch/kit.js "npx vitest run tests/architecture/archStatuaryScopeCensus.test.js"

# 32. Neutral-neighbour single-writer — a SECOND module mints an implicit neutral
#     neighbour (owner order 2026-07-22: the default is a read-time reading, minted
#     only in effectiveNeighbours.js). A forked minter could leak an implicit entry
#     into neighbourNetwork → the map/road/regional-graph surfaces that read raw
#     links, so the single-writer source scan must red on any other minter.
check_caught_planted "neutral-neighbour/second implicit minter" \
  src/domain/relationships/_mutsweepImplicitNeutral.js \
  "export const evil = (id) => ({ [IMPLICIT_NEUTRAL_FLAG]: true, targetId: id, linkId: 'implicit_neutral__x__' + id });" \
  "npx vitest run tests/lint/implicitNeutralSingleSource.test.js"

# 33. Composed prose seams (cycle-3 wave 3) — the generator-output seam baseline
#     is tampered (a banked defect-class key is renamed), so the live scan of the
#     generator pipeline no longer matches the committed baseline. The shrink-only
#     ratchet must red: the T4 seam-debt counts are exact, and any drift from the
#     banked baseline (a grown seam, or an un-banked ONE-REGEN shrink) fails.
perl -0pi -e "s/\"braceToken\"/\"braceTokenTAMPERED\"/" tests/copy/.composed-prose-seams-baseline.json
check_caught "copy/composed-prose-seam baseline drift" tests/copy/.composed-prose-seams-baseline.json "npx vitest run tests/copy/composedProseSeams.test.js"

# 34. K-4 drift covert-security — the single geometry writer (conditionParams.js) is
#     made to read cv.corruptionCovert (in place of the recorded history mark), which
#     would let covert corruption drive the map's STRUCTURE — the dossier leak the
#     covert negative control forbids. The drift-totality walker's covert source scan
#     must red: no drift module ever reads corruptionCovert.
perl -0pi -e "s/Math.round\(cv.historyMark\)/Math.round(cv.corruptionCovert)/" src/domain/townMap/arch/conditionParams.js
check_caught "kernel/drift covert leak" src/domain/townMap/arch/conditionParams.js "npx vitest run tests/lint/archDriftTotality.walker.test.js"

# 35. Determinism — a randomness draw (Math.random) lands in the same-seed PDF
#     export (cycle-3 wave 6, the M21 class): the same viewmodel would emit a
#     different document each render. The pdf entropy source-scan must red on any
#     new offending artifact under src/pdf/ (the sibling of the localeCompare ban).
check_caught_planted "determinism/Math.random in pdf export" \
  src/pdf/_mutsweepEntropyProbe.jsx \
  "export const _m = Math.random();" \
  "npx vitest run tests/lint/pdfEntropyGuard.test.js"

# 36. INSPECTOR-ADDRESS-WEB no-fabrication — the address-chain resolver's degrade
#     path is made to INVENT a faction for an unmatched npc (in place of dropping
#     the level). The no-fabrication walker must red: a fabricated faction/power
#     level naming no real faction of the settlement is the exact violation of the
#     owner's "never guess a faction" constraint (THE NEWS ADDRESS LAW, 2026-07-22).
perl -0pi -e "s/return null; \/\/ no-fabrication: an unmatched npc DROPS the faction level, never invents one/return { id: 'zzz.fab', currentName: 'zzz_fabricated_faction', type: 'faction', tab: 'power' };/" src/domain/dossier/realmEntityWeb.js
check_caught "address-web/fabricated faction level" src/domain/dossier/realmEntityWeb.js "npx vitest run tests/lint/realmEntityWebNoFabrication.walker.test.js"

# 37. HERALD ROUTING totality (THE REALM INSPECTOR = NEWSPAPER, 2026-07-22) — a
#     minted candidateType loses its section: drop `conquest` from EXACT_SECTION so
#     the source-scanned literal is no longer explicitly routed (it falls to the
#     silent events catch-all). The routing totality walker must red — a producer
#     kind with no conscious classification is the exact no-orphan violation.
perl -0pi -e "s/ conquest: 'war',//" src/domain/realm/heraldRouting.js
check_caught "realm/herald routing no-orphan" src/domain/realm/heraldRouting.js "npx vitest run tests/lint/heraldRouting.walker.test.js"

# 38. Game Grade promotion safety — a proof-only workbench is flipped on in the
#     shipped flag defaults. The promotion contract must keep incomplete surfaces
#     behind their proof flag until every named acceptance blocker is closed.
perl -0pi -e "s/  settlementWorkbench: false,/  settlementWorkbench: true,/" src/lib/flagRegistry.js
check_caught "game-grade/proof-only flag promoted" src/lib/flagRegistry.js "npx vitest run tests/domain/gameGradePromotionContract.test.js"

# 39. Application-command identity — disable the fingerprint-conflict guard so
#     the journal treats same-id/different-behavior input as an ordinary replay.
#     The executed migration suite must reject that divergent identity and prove
#     the original save projection is not replaced.
perl -0pi -e "s/if v_row\\.fingerprint <> p_fingerprint then/if false then -- mutation-sweep: bypass fingerprint conflict/" supabase/migrations/183_application_command_journal.sql
check_caught "commands/journal conflict contract drift" supabase/migrations/183_application_command_journal.sql "npx vitest run tests/security/applicationCommandJournal.pglite.test.js"

# 40. Import reconciliation — disable the reviewed-vs-current membership
#     comparison so a stale topology is admitted into the rehome transaction.
#     The executed migration suite must catch the resulting write, not merely a
#     drift in the reason string returned by the stale branch.
perl -0pi -e "s/if v_actual_ids is distinct from v_expected_ids then/if false then -- mutation-sweep: admit stale membership topology/" supabase/migrations/184_import_reconciliation_commands.sql
check_caught "commands/import topology-stale drift" supabase/migrations/184_import_reconciliation_commands.sql "npx vitest run tests/security/importReconciliationCommands.pglite.test.js"

# 41. Obligation objectives — move the webhook critical boundary from 60 to 61
#     minutes in both report/list functions. The exact-boundary executed SQL test
#     must red rather than allowing a one-minute false-warning window.
perl -0pi -e "s/v_webhook_critical_age constant interval := interval '60 minutes';/v_webhook_critical_age constant interval := interval '61 minutes';/g" supabase/migrations/182_operational_obligation_health.sql
check_caught "obligations/webhook critical-age boundary drift" supabase/migrations/182_operational_obligation_health.sql "npx vitest run tests/security/operationalObligationHealth.pglite.test.js"

# 42. Town-map audience wall — admit an explicitly hidden hazard to the
#     player-visible vocabulary. The projection invariant must catch the hidden
#     derived fact before any 2D handout, fog view, or 3D compiler can consume it.
perl -0pi -e "s/visibility === 'player';/visibility === 'player' || visibility === 'hidden';/" src/domain/townMap/audienceProjection.js
check_caught "town-map/player projection admits hidden hazard" src/domain/townMap/audienceProjection.js "npx vitest run tests/security/townMapPlayerProjection.test.js"

# 43. Town-scene audience wall — make an unknown audience fail open to the DM
#     projection. The scene security suite's negative control carries a real
#     covert sentinel, so this mutation must expose it and red the gate.
perl -0pi -e "s/  return 'public';/  return 'dm';/" src/domain/townScene/sceneProjection.js
check_caught "town-scene/unknown audience fails open to dm" src/domain/townScene/sceneProjection.js "npx vitest run tests/security/townScenePlayerSafe.test.js"

# 44-46. RETIRED by TE-STRIP-1 (owner ruling, ODQ §725): the fog player surface
#     and the 3D scene root/canvas lived in src/components/townMap/, which left
#     with the legacy settlement map. Their three plants and the tests that
#     caught them are removed together; the numbering below is left undisturbed
#     so every surviving label keeps its stable join key.

# 47. R-2 edit-prose queue spine — a NEW registered prose path lands in
#     EDITABLE_FIELDS (settlement) with no explicit queue-wiring decision. The
#     wired-subset lockstep pin must red: for the three queue-wired kinds the
#     wired set EQUALS the registry, so a registered path can never silently
#     ship lever-less (or worse, wired without a lifecycle trace).
perl -0pi -e "s/    'arrivalScene',\n/    'arrivalScene',\n    'zzzMutsweepProsePath',\n/" src/domain/userEdits.js
check_caught "edit-prose/wired-subset lockstep drift" src/domain/userEdits.js "npx vitest run tests/store/editProseQueueSpine.test.js"

# ── Capability-remediation (R-3/R-4) standing plants ─────────────────────────
# Steps 48-54 were carried as kind:"rationale" entries with EXECUTED build-time
# proof while their targets were uncommitted in the live shared tree (the E-A
# amendment at b0fc33e1: an untracked/dirty mutation target is ineligible, because
# check_caught's `git checkout --` revert would destroy concurrent work rather
# than restore the plant). The program folded at b0a137db, every target below is
# now tracked and clean, so the deferred upgrade lands here.

# 48. R-3 narrative-stamp single writer — re-inline a direct
#     appendEventNarrativeSnapshot call at the command lane. The single-writer
#     source scan must red: both lanes stamp through stampPreEventNarrative, and
#     a second direct writer is exactly how the two lanes' parity drifted before.
perl -0pi -e "s/  return stampPreEventNarrative\(beforeSave, \{/  if (beforeSave === undefined) appendEventNarrativeSnapshot(beforeSave, {});\n  return stampPreEventNarrative(beforeSave, {/" src/store/canonEventCommandTransaction.js
check_caught "narrative/stamp re-inlined at the command lane" src/store/canonEventCommandTransaction.js "npx vitest run tests/store/narrativeStampParity.test.js"

# 49. R-3 economy stale-window detector — empty the rebuild-boundary vocabulary,
#     so no trail source can ever clear an accumulated economy shift. The
#     boundary pins must red (a regenerate no longer resets the window).
perl -0pi -e "s/const REBUILD_SOURCES = new Set\(\['regenerate'\]\);/const REBUILD_SOURCES = new Set([]);/" src/domain/display/economyFreshness.js
check_caught "economy-freshness/rebuild boundary vocabulary emptied" src/domain/display/economyFreshness.js "npx vitest run tests/domain/economyFreshness.test.js"

# 50. R-3/R-4 economy stale-window notes — silence the shared note leaf at the
#     tallies surface. The EconomicsTab pin, the same-sentence pin and the
#     five-surface one-copy-unit pin must all red: a tally surface may not show a
#     stale read-model with no freshness sentence.
perl -0pi -e "s|<EconomyFreshnessNote settlement=\{s\} variant=\"tallies\" />|<span />|" src/components/new/tabs/EconomicsTab.jsx
check_caught "economy-freshness/tallies note silenced at EconomicsTab" src/components/new/tabs/EconomicsTab.jsx "npx vitest run tests/components/economyFreshnessNote.test.jsx"

# 51. R-4 advertised-undo walker — re-advertise the de-advertised updatePlacement
#     row (undoToken:'mapUndo', undoState:'action'). The walker must red on both
#     sides: the advertiser carries no hand-audited ARMING entry, and the
#     de-advertised regression guard sees the promise return.
perl -0pi -e "s/(opType:'updatePlacement'[^\n]*?)undoToken:null, undoState:'none'/\${1}undoToken:'mapUndo', undoState:'action'/" src/store/operationRegistry.js
check_caught "undo-arming/de-advertised updatePlacement re-advertises mapUndo" src/store/operationRegistry.js "npx vitest run tests/store/advertisedUndoArming.walker.test.js"

# 52. R-4 dead-operation ratchet — land a registered operation no file in src
#     consumes. The shrink-only ledger must red on JOINS: an unreachable op may
#     not ship, and may not be laundered into the frozen owner-queue-#21 list.
#     ANCHOR (R-5b): re-pointed from `replaceAllPlacements` to
#     `clearAllPlacementsLocal` when the former was RETIRED out of the registry.
#     The anchor must name a row that still exists — a perl substitution whose
#     pattern no longer matches inserts nothing, and check_caught would then be
#     grading an UNMUTATED tree, i.e. reporting a pass for a probe that never ran.
perl -0pi -e "s/\n  clearAllPlacementsLocal: \{/\n  probeOrphanOp: { opType:'probeOrphanOp', label:\"Probe orphan op\", description:\"Mutation-sweep probe row: registered, consumed by nothing.\", klass:'mechanical', slice:'mapSlice', targetScope:'campaign', receiptRef:null, undoToken:null, undoState:'none' },\n  clearAllPlacementsLocal: {/" src/store/operationRegistry.js
check_caught "dead-op/unconsumed registry row joins the frozen ledger" src/store/operationRegistry.js "npx vitest run tests/store/deadOperationRatchet.test.js"

# 53. R-4 saved-settlement patch-key walker — write a key the allowlist refuses at
#     a real call site. updateSavedSettlement refuses the patch ATOMICALLY and no
#     caller reads the envelope, so in production the whole write vanishes; the
#     live source census must red rather than let that ship silently.
perl -0pi -e "s/get\(\)\.updateSavedSettlement\(saveId, \{ aiData: nextAiData \}\);/get().updateSavedSettlement(saveId, { aiData: nextAiData, aiRevisionCount: 1 });/" src/store/aiChronicleAppend.js
check_caught "patch-keys/call site writes an unadmitted key" src/store/aiChronicleAppend.js "npx vitest run tests/store/savedSettlementPatchKeysWalker.test.js -t censused --no-file-parallelism --reporter=verbose" "(a) every censused call-site key is admitted by SAVED_SETTLEMENT_PATCH_KEYS"

# 54. R-4 config single-door scan — plant a fifth direct config-draft writer
#     outside the enumerated exemptions. The exact-set scan must red: a write that
#     never passes isAllowedConfigKey is the bypass R-3's one-validated-door claim
#     depends on not existing.
perl -0pi -e "s/    set\(state => \{ state\.importedNeighbour = null; \}\),/    set(state => { state.importedNeighbour = null; state.config.rogueKey = 1; }),/" src/store/neighbourSlice.js
check_caught "config-door/fifth direct draft writer" src/store/neighbourSlice.js "npx vitest run tests/store/configDirectWriterExemptions.scan.test.js"

# 55. Net-current extractor anchor walker — append an UNANCHORED corpus
#     extractor to an anchored suite. The habitat walker must red: a
#     create-or-replace regex without a line-start anchor takes a migration
#     header's prose quote as a function body (the wave L-5 mis-extract class;
#     098/101 carry live prose quotes today).
printf '\n%s\n%s\n' 'const mutProbeUnanchored = /create\s+or\s+replace\s+function\s+public\.mut_probe\b[\s\S]*?\$\$;/i;' 'void mutProbeUnanchored;' >> tests/security/aiSpendSafety.pglite.test.js
check_caught "extractor-anchor/unanchored corpus extractor planted" tests/security/aiSpendSafety.pglite.test.js "npx vitest run tests/lint/netCurrentExtractorAnchor.walker.test.js"

# 56. PGlite hook-timeout ratchet — append an UNGUARDED boot hook to a guarded
#     suite. The ratchet must red: a hook that boots PGlite while inheriting
#     vitest's 10000ms hookTimeout sits ON the boot-noise band under gate load
#     (the F4 flaky-red class), and the burned-down inventory tolerates zero
#     new unguarded hooks anywhere in the corpus.
printf '\n%s\n' 'beforeAll(async () => { const mutProbeDb = new PGlite(); void mutProbeDb; });' >> tests/security/systemConfigPublicRead.pglite.test.js
check_caught "pglite-hook-timeout/unguarded boot hook planted" tests/security/systemConfigPublicRead.pglite.test.js "npx vitest run tests/security/pgliteHookTimeoutRatchet.test.js"

# ── Epistemic-prevention + deity-doctrine post-fold standing plants ──────────
# These five gates carried executed build-time proof while their gate or target
# files were untracked/dirty. Fold 5f8dc783 made every target tracked and clean,
# so the E-A amendment now permits attribution-controlled standing plants.

# 57. Effect reachability — restore the historical over-broad protection law at
#     custom subsumption. Exact custom references may supersede ordinary custom
#     provenance; the generic protection predicate makes that authored effect
#     unreachable. The pinned corpus must report the one dead stratum by receipt.
perl -0pi -e "s/!isProtectedFromCustomSubsumption\(candidate, \{\n\s+exactTarget: Boolean\(target\.refId\),\n\s+\}\)/!isProtectedGenerationEntity(candidate)/" src/generators/steps/assembleInstitutions.js
check_caught "epistemic/effect reachability custom subsumption killed" src/generators/steps/assembleInstitutions.js "npx vitest run tests/generators/effectReachability.coverage.test.js --no-file-parallelism"

# 58. Distribution-envelope power — make the first registered upper bound sit
#     exactly on its expected count. loosenPending keeps the tighter-than-derived
#     shape admissible, isolating the zero-margin / under-2-sigma POWER failure.
perl -0pi -e 's/("id": "capture\.ordinaryCity\.corrupted"[\s\S]*?"bound": )7(,\n\s+"margin": )6\.008([\s\S]*?"loosenPending": )false/${1}1${2}0${3}true/' tests/fixtures/distribution-envelopes.manifest.json
check_caught "epistemic/distribution bound collapsed to zero margin" tests/fixtures/distribution-envelopes.manifest.json "npx vitest run tests/lint/distributionEnvelopePower.test.js --no-file-parallelism"

# 59. Anchored negatives — land one bare absence assertion in a scanned tree.
#     The habitat walker must refuse it because an empty subject would pass for
#     the wrong reason and the new file has no frozen allowance.
check_caught_planted "epistemic/unanchored negative assertion planted" \
  tests/property/_mutsweepUnanchoredNegative.test.js \
  "import { expect, test } from 'vitest'; test('mutation probe', () => { expect([]).not.toContain('mutsweep'); });" \
  "npx vitest run tests/lint/negativeAssertionAnchor.walker.test.js --no-file-parallelism"

# 60. Seed-loop totality — land a corpus loop that asserts inline and therefore
#     stops at the first failing seed. The zero-habitat walker must refuse it.
check_caught_planted "epistemic/bare seed loop planted" \
  tests/property/_mutsweepBareSeedLoop.test.js \
  "import { expect, test } from 'vitest'; test('mutation probe', () => { for (const seed of ['a', 'b']) { expect(seed).toBeTruthy(); } });" \
  "npx vitest run tests/lint/seedLoopTotality.walker.test.js --no-file-parallelism"

# 61. Deity doctrine — reintroduce a premade pool module under the retired
#     generator habitat. Scan 1 must reject the DEITY_POOL producer while the
#     legacy persisted-pantheon reader remains untouched.
check_caught_planted "deity-doctrine/premade deity pool module reintroduced" \
  src/generators/data/_mutsweepDeityPool.js \
  "export const DEITY_POOL = Object.freeze([]);" \
  "npx vitest run tests/lint/noPremadeDeityPool.walker.test.js --no-file-parallelism"

# ── The public display identity + the civility veil (lane C) ─────────────────

# 62. Public display identity — land a SECOND file that reads the avatar pointer.
#     §1's guarantee is that a name and an image are one identity under one
#     consent; the census of avatar readers must therefore refuse an undeclared
#     one, because a surface that composes name and image itself is the surface
#     that keeps showing a face after consent is withdrawn.
check_caught_planted "identity/undeclared avatar reader planted" \
  src/lib/_mutsweepAvatarReader.js \
  "export const avatarPointer = (row) => row.avatar_url;" \
  "npx vitest run tests/lint/publicIdentitySingleRender.walker.test.js --no-file-parallelism"

# 63. The public-payload veil seam — take the veil off the world export's payload
#     BOUNDARY, restoring the exact defect shape VH-1 closed: a veiled dossier
#     with a raw hoisted name beside it, so one payload carries the same string
#     masked in one field and plain in its sibling. The totality pin must red on
#     the plain occurrence, not merely on the missing mark.
perl -0pi -e 's/return veilPublicPayload\(\{\n    format: WORLD_EXPORT_FORMAT/return \(\{\n    format: WORLD_EXPORT_FORMAT/' src/lib/worldExport.js
check_caught "civility-veil/public payload boundary unveiled" src/lib/worldExport.js "npx vitest run tests/security/publicPayloadVeilTotality.test.js --no-file-parallelism"

# ── The first-contact prose seams (lane PS) ─────────────────────────────────

# 64. Spine frame doubling — put the frame word back INSIDE the deriver, which
#     is the exact shape that shipped "It is currently strained by / Strained by
#     under Siege, infiltrated." to every first-run user. The frame belongs to
#     SPINE_RUNGS and to nothing else; the moment a deriver authors one too, the
#     rail prints it twice. The render pin reads the <dt>/<dd> pair out of the
#     DOM, so it is the assertion that can see the doubling at all — a test of
#     the deriver's return value alone cannot, which is why the defect shipped.
perl -0pi -e 's/  if \(joined\) return joined;/  if (joined) return `Strained by \${joined}`;/' src/domain/simulationSpine.js
check_caught "prose/spine frame word doubled into the body" src/domain/simulationSpine.js "npx vitest run tests/components/pipelineRailSpineProse.test.jsx --no-file-parallelism"

# 65. The seed-slot guard removed — restore the shape that let a caller write
#     generateSettlementPipeline({ seed, settType }) and have the seed silently
#     dropped, because `seed` is not a config key. This is not hypothetical: it
#     is how the spine's real-generation pins and its jsdom render pin were
#     spelled, so both ran unseeded for their whole life while asserting
#     seed-stable prose. Nothing could red, because no assertion can tell "this
#     seed produces this world" from "some world produced something acceptable"
#     when the seed never arrives. The contract pin's negative controls
#     (options.seed honoured, config._seed replay untouched, distinct seeds
#     diverge) mean this plant cannot be satisfied by breaking generation.
perl -0pi -e "s/if \(config && typeof config === 'object' && 'seed' in config\)/if (false)/" src/generators/generateSettlementPipeline.js
check_caught "generation/pipeline seed-slot guard removed" src/generators/generateSettlementPipeline.js "npx vitest run tests/generators/pipelineSeedSlotContract.test.js --no-file-parallelism"

# 66. The splice guard's SENTENCE-BREAK refusal deleted — nounPhrase() is the one
#     chokepoint every noun slot in the spine draws through, and this is the
#     refusal that keeps a narrative body out of a one-line slot. Its absence is
#     the shape that shipped "People fear a return of the settlement is under
#     active siege. Every resource decision is a military decision. ..." to
#     first-run users. The guard has TWO independent refusals (this and the
#     MAX_PHRASE_CHARS cap), and the suite used to prove only their CONJUNCTION:
#     deleting either, or both, left every assertion green, because the vignette
#     that motivated the guard trips both at once. The claiming pins use fixtures
#     that trip EXACTLY ONE refusal each, so each deletion is caught alone.
perl -0pi -e "s/  if \(\/\[\.!\?\]\\\\s\/\.test\(trimmed\)\) return null;\n//" src/domain/simulationSpine.js
check_caught "prose/spine splice guard sentence-break check deleted" src/domain/simulationSpine.js "npx vitest run tests/domain/simulationSpine.test.js --no-file-parallelism"

# 67. The splice guard's LENGTH cap deleted — the OTHER half of nounPhrase()'s
#     refusal, and the half that had a pin but no standing plant. Area 66 above
#     proves only the sentence-break refusal; a deletion of MAX_PHRASE_CHARS
#     survived every run of this sweep because nothing here had ever removed it.
#     The cap is what refuses a body that is long but grammatically ONE sentence
#     — an authored tension label running to 100 characters carries no terminator
#     to catch, so the sibling refusal cannot see it and the whole paragraph
#     lands in a one-line slot.
#     The gate runs BOTH claiming files: simulationSpine.test.js's GUARD 1
#     fixture (over-long, deliberately terminator-free) and, since lane RT-1,
#     historyBeats.test.js's refused-label mirror pin — the beat imports this
#     very function, so deleting the cap makes the mirror name the label where
#     it should name the type. Measured before landing: 2 red in the spine
#     suite, 1 red in the beats suite.
#     MANIFEST NOTE: this label is claimed by the meta entry
#     `meta:spine-max-phrase-chars-cap`, not by a test-file entry. The invariant
#     is a SECOND independent rule inside a file whose single manifest slot is
#     already spent on area 66 — see scripts/mutation-coverage-manifest.json.
perl -0pi -e "s/  if \(trimmed\.length > MAX_PHRASE_CHARS\) return null;\n//" src/domain/simulationSpine.js
check_caught "prose/spine splice guard LENGTH cap deleted" src/domain/simulationSpine.js "npx vitest run tests/domain/simulationSpine.test.js tests/domain/historyBeats.test.js --no-file-parallelism"

# 68. The origin corpus SHRINKS — delete two variants from the crossroads arm,
#     taking it 5 -> 3. Lane RR's shift record NARRATED the corpus size (eight
#     arms of five) and nothing asserted it; the narration was itself wrong (it
#     said 45 for 8 x 5 = 40), which is how a reader discovers that a narrated
#     count is not a guard. The three sibling pins are all structurally blind to
#     this: `pin:no-power-of-two-pool` asks only "n > 1 and not a power of two",
#     and THREE satisfies both; `pin:variant-reachability` is satisfied because
#     the three survivors are all still reachable; `pin:channels-token` counts
#     token-carrying variants per pool, not variants. Only the ROAD arm had an
#     independent size witness (pin:corpus-diversity's exact toBe(5)), which is
#     why this plant shrinks CROSSROADS — an arm with no other guard, so the red
#     is attributable to `pin:corpus-size-totality` alone.
#     Measured before landing: crossroads 5 -> 3, EXACTLY 1 red (19 passed).
#     MANIFEST NOTE: this label is claimed by the meta entry
#     `meta:origin-corpus-size-totality`. tests/generators/settlementOriginProse.test.js
#     is not an enumerated invariant file under the naming rule (its basename
#     carries none of the tokens), so it takes no test-file entry of its own.
perl -0pi -e 's/\n[^\n]*Founded at a junction on the oldest logic[^\n]*\n[^\n]*It exists because travellers had to stop somewhere[^\n]*//' src/generators/narrative/settlementOriginProse.js
check_caught "prose/origin corpus pool shrinks below five" src/generators/narrative/settlementOriginProse.js "npx vitest run tests/generators/settlementOriginProse.test.js --no-file-parallelism"

# ── The cross-layer coupling inclusion ratchet (CW-0w slice 2) ──────────────

# 69. An unregistered cross-layer import lands in a real layer module. Plant a
#     WAR-family module that reads the FAITH layer with no couplingRegistry row
#     naming it. The same-commit registry obligation is enforced by nothing but
#     this walker, so a MISSED here means the registry can go quietly partial
#     while CW-1's layer counting and CW-3's aliveness floors still treat it as
#     the layer authority.
check_caught_planted "coupling/unregistered cross-layer import planted" \
  src/domain/worldPulse/warMutsweepInclusionLeak.js \
  "import { sacredClaimFor } from './sacredClaim.js'; export const leak = sacredClaimFor;" \
  "npx vitest run tests/lint/couplingInclusion.walker.test.js --no-file-parallelism"

# 70. The inclusion inventory is made to GROW instead of shrink: delete a frozen
#     pair whose import is still live, which is how a maintainer would silently
#     re-license a legacy edge. The walker must treat the survivor as NEW and
#     demand its registry row.
perl -0pi -e 's/\{\n    "importer": "src\/domain\/worldPulse\/generosityKernel\.js",\n    "imported": "src\/domain\/worldPulse\/beliefMap\.js",\n    "direction": "[^"]*"\n  \},\n  //' tests/lint/.coupling-inclusion-baseline.json
check_caught "coupling/inclusion baseline entry deleted while its import lives" tests/lint/.coupling-inclusion-baseline.json "npx vitest run tests/lint/couplingInclusion.walker.test.js --no-file-parallelism"

# 70a. THE COUNT-NEUTRAL RETARGET EXCEPTION, PROVEN. A retargeted baseline entry is the
#      one edit permitted to change an entry's `imported` without banking and re-minting,
#      and it is licensed by a `note` joined both ways to BASELINE_RETARGETS. Strip the
#      note and the exception becomes exactly what a silent repoint looks like. It shipped
#      as a comment for one day and checked nothing; a MISSED here means it is prose again
#      and any future lane can repoint any entry at anything.
perl -0pi -e 's/,\n    "note": "RETARGETED[^"]*"\n  \}/\n  }/' tests/lint/.coupling-inclusion-baseline.json
check_caught "coupling/retarget note stripped from the baseline entry" tests/lint/.coupling-inclusion-baseline.json "npx vitest run tests/lint/couplingInclusion.walker.test.js --no-file-parallelism"

# 70b. AN ARGUED-UNLAYERED SUBSTRATE REACHES INTO A PORT. An ARGUED_UNLAYERED module has
#      no layer, so scanCrossLayerPairs cannot see it on either side and every edge
#      through it leaves the inventory — which means each admission SUBTRACTS coverage.
#      The substrate argument ("owns no subject, spoken by every port") is bought by
#      declaring an exact `reads` set, so plant the read the declaration forbids:
#      spatialLedgerAccess.js, admitted 2026-08-07 as a zero-import namespace leaf,
#      is made to read WAR. A MISSED here means an argued module can quietly become a
#      cross-layer consumer whose couplings nothing will ever name.
printf "\nimport { embattlementActive } from './embattlement.js';\nexport const mutsweepReach = embattlementActive;\n" >> src/domain/spatial/spatialLedgerAccess.js
check_caught "coupling/argued-unlayered substrate reads a port undeclared" src/domain/spatial/spatialLedgerAccess.js "npx vitest run tests/lint/couplingInclusion.walker.test.js --no-file-parallelism"

# 71. The registry's desk and the paper's routing are pulled apart: retag WR-6's
#     alliance-risk row from the war desk to trade while its kind keeps routing
#     to war. This is the belief_misjudgment-under-faith misfile class in
#     miniature — the registry keeps reading as the desk authority while the
#     Herald files the story elsewhere, and nothing else in the estate compares
#     the two.
perl -0pi -e "s/  intendedDesk: 'war',\n  kinds: \['coalition_entry_priced'\],/  intendedDesk: 'trade',\n  kinds: ['coalition_entry_priced'],/" src/domain/certification/couplingRegistryWar.js
check_caught "coupling/registry desk pulled away from heraldRouting" src/domain/certification/couplingRegistryWar.js "npx vitest run tests/lint/couplingDesk.walker.test.js --no-file-parallelism"

# 72. IN-0a — THE HANDOFF SEVERED. The paid plant's envelope reaches the lie writer
#     only because brokeragePlantHandoff carries it off the PRIOR pulse's applied
#     receipt (the kernel mouths are banked; nothing hands it over). Move the
#     transport window off the one-week lag and the carry silently returns nothing
#     forever: the commission still charges its patron, the act still narrates, and
#     the world plants NOTHING — which is exactly the live defect IN-0a was built to
#     close, restored in one token. The pins must see the road go dead.
perl -0pi -e 's/now - commissionedAtTick !== PLANT_HANDOFF_LAG_TICKS/now - commissionedAtTick !== 99/' src/domain/worldPulse/brokeragePlantHandoff.js
check_caught "info/paid plant handoff severed at the transport window" src/domain/worldPulse/brokeragePlantHandoff.js "npx vitest run tests/domain/brokeragePlantHandoffPins.test.js --no-file-parallelism"

# 73. IN-0a — THE HISTORY READ INVERTED. `appliedPlantEnvelopesAt` takes the LAST
#     pulse record because `appendPulseHistory` appends newest-last and keeps 80.
#     Reading the HEAD instead reads an eleven-month-old record forever: the carry
#     silently returns nothing, and the lane is dead with every commission still
#     being charged. This survived the wave's whole pin set once — every fixture
#     built a ONE-row history, on which the two spellings are the same object — so
#     it is planted here permanently rather than trusted to a reviewer's eye.
perl -0pi -e 's/const record = asObject\(rows\[rows\.length - 1\]\);/const record = asObject(rows[0]);/' src/domain/worldPulse/brokeragePlantHandoff.js
check_caught "info/plant handoff reads the OLDEST pulse record instead of the newest" src/domain/worldPulse/brokeragePlantHandoff.js "npx vitest run tests/domain/brokeragePlantHandoffPins.test.js --no-file-parallelism"

# 74. IN-0a — THE RECORD DOOR LOOSENED. The consume-once guard is a PAIR (the record's
#     own tick, and the commission's tick inside it) and defence in depth blinds
#     mutants: loosening this half alone left the whole pin file green until the
#     doors were pinned individually. A lower bound here lets one commission be
#     carried on every later tick of its life instead of exactly one.
perl -0pi -e 's/if \(wholeTick\(record\.tick\) !== now - PLANT_HANDOFF_LAG_TICKS\) return \[\];/if (!(Number(record.tick) <= now - PLANT_HANDOFF_LAG_TICKS)) return [];/' src/domain/worldPulse/brokeragePlantHandoff.js
check_caught "info/plant handoff record door relaxed from exact age to a lower bound" src/domain/worldPulse/brokeragePlantHandoff.js "npx vitest run tests/domain/brokeragePlantHandoffPins.test.js --no-file-parallelism"

# 75. SCW-0 — THE SITE-COHERENCE CONTRADICTION RATCHET, upgraded from a rationale to a
#     STANDING PLANT. Delete the `coal` alternative from the mountain arm's export test:
#     every settlement that reached mountain-flank BECAUSE it exports coal silently falls
#     through to the biome default, so three frozen (terrain, siteKind, decisiveToken) rows
#     VANISH and the same settlements reappear under three grown biome rows. The ratchet's
#     identity-keyed bidirectional comparison must red on both halves at once. The liveness
#     census (tests/lint/exportTokenCoverage.test.js) stays GREEN through this same mutant —
#     `coal` is still spelled elsewhere in the source it derives from — which is the
#     liveness/identity split working as designed and the reason that sibling keeps its
#     rationale while this one does not.
perl -0pi -e 's{/ore\|iron\|stone\|mine\|silver\|gold\|coal/i}{/ore|iron|stone|mine|silver|gold/i}' src/domain/townMap/siteGenesis.js
check_caught "site-coherence/coal dropped from the mountain-flank export arm" src/domain/townMap/siteGenesis.js "npx vitest run tests/lint/siteCoherenceRatchet.test.js --no-file-parallelism"

# 76. AO-6 — one applied-headline producer twin is removed. The raw-analysis
#     setup lets the filtered A6 pin own this exact red rather than a beforeAll
#     closure throw owning it accidentally.
perl -0pi -e "s@  \\[/\\\\bmay press a challenge to the government\\\\b/, 'presses a challenge to the government'\\],\\n@@" src/domain/worldPulse/worldPulseFeedCuration.js
check_caught "corpus-coverage/headline rewrite row deleted" src/domain/worldPulse/worldPulseFeedCuration.js "npx vitest run tests/lint/newsHeadlineContract.walker.test.js -t A6 --no-file-parallelism --reporter=verbose" "A6 closes the sole live challenge gap with the exact producer twin"

# 77. AO-6 — one applied summary home retains prospective/modal voice after its
#     kind leaves the membership set. The completion pin must name the red.
perl -0pi -e "s/'npc_bargain', //" src/domain/worldPulse/worldPulseFeedCuration.js
check_caught "corpus-coverage/modal summary admitted under indicative home" src/domain/worldPulse/worldPulseFeedCuration.js "npx vitest run tests/lint/newsVoiceContract.walker.test.js -t debt-free --no-file-parallelism --reporter=verbose" "contract -> cure -> bank completion is aligned and debt-free"

# 78. AO-6 — the pure Chronicle return projection silently loses summaryText.
#     The post-AO-5 Chronicle denominator must name the red.
perl -0pi -e 's/    summaryText,\n//' src/lib/chronicle.js
check_caught "corpus-coverage/chronicle summaryText projection deleted" src/lib/chronicle.js "npx vitest run tests/lint/proseFamilyContract.walker.test.js -t A7 --no-file-parallelism --reporter=verbose" "A7 closes the pure Chronicle create-and-append road at 7 7 7"

# 79. AO-6 — order-only source churn is semantically inert because the summary
#     kinds form a set. Both News walkers must remain exactly 16/16 green before
#     and after restoration.
perl -0pi -e "s/'npc_bargain', 'npc_exploit'/'npc_exploit', 'npc_bargain'/" src/domain/worldPulse/worldPulseFeedCuration.js
check_clear "corpus-coverage/summary impact set order swap stays clear" src/domain/worldPulse/worldPulseFeedCuration.js "npx vitest run tests/lint/newsVoiceContract.walker.test.js tests/lint/newsHeadlineContract.walker.test.js --no-file-parallelism" 16

# 37. MAP-SURFACE TERMINAL CENSUS — settlement-map vocabulary returns OUTSIDE the
#     allowlist (ODQ §725/§772, DESIGN_MAP_MODULE_SPLIT §11.4). The strip's promise is
#     not "those files are gone" — it is that the vocabulary may only live inside the
#     surfaces the rulings RETAINED. The plant writes the retired model builder's name
#     into the seeded-PRNG kernel, which is tracked, clean, joins MUTATED_FILES in the
#     same edit (so the E-A attribution control applies) and is deliberately NOT on the
#     allowlist — it is engine substrate that has no business naming a map surface. The
#     census must red on the FILE, not on a count, which is what makes it survive the
#     WEAVE program adding realm-surface map words by design.
perl -0pi -e "s/^ \* prng\.js — Seeded pseudo-random number generator wrapper\./ * prng.js — Seeded pseudo-random number generator wrapper. buildTownMapModel/m" src/kernel/prng.js
check_caught "map-surface/vocabulary outside the allowlist" src/kernel/prng.js "npx vitest run tests/lint/settlementMapSurfaceAllowlist.walker.test.js"

# 38. THE NO-DOUBLE-COUNT LAW (W-FAITH D1 / ODQ §866). ⚠ RE-POINTED AT F3c. This area
#     used to plant the embed CARRY and convict F2c's tripwire; F3c took that act, so
#     the old plant is now the shipped code and the tripwire is deleted. What remains
#     under guard is the law the tripwire was never about: `authoredTemper` may be READ
#     for meaning in exactly ONE src module, the seam. A second reader — here, a
#     consumer reaching around `deityTemper` for the raw key — is perfectly functional
#     at runtime, which is precisely why only a source census can see it. It is also
#     the concrete shape of D1's double-count risk: that consumer would hold the
#     authored word AND the derived one for the same term.
#     `disposition.js` is the chosen host because it is the war-appetite consumer whose
#     movement made the field mechanical in the first place, so a stray raw read there
#     is the most plausible version of this mistake, not a contrived one.
perl -0pi -e "s/^export function computeAggressiveness\(/const rawAuthoredTemper = (s) => s?.config?.primaryDeitySnapshot?.authoredTemper;\nvoid rawAuthoredTemper;\nexport function computeAggressiveness(/m" src/domain/worldPulse/disposition.js
check_caught "faith-temper/a second semantic reader of authoredTemper" src/domain/worldPulse/disposition.js "npx vitest run tests/domain/deityTemperConsumerCensus.walker.test.js --no-file-parallelism --reporter=verbose" "exactly ONE src module makes a semantic read of authoredTemper"

# 39. THE FOUR-WRITER CARRY, AND THE PATH THAT LOSES IT SILENTLY (W-FAITH F3c / ODQ
#     §866). The carry's whole safety argument is ATOMICITY: six authored-character
#     keys reach all four deity-embed writers in one act. Three of the four are
#     commit-time writers whose omission a DM would eventually notice; the fourth,
#     `deitySnapshotFrom`, is ALSO the restore-from-world builder, so a key that fails
#     to reach it survives every assign and every organic conversion and then vanishes
#     the first time a DM restores an ousted patron — no error, no receipt, and a
#     green parity test if that test only knew the commit writers.
#     The plant removes the shared picker from that one writer. It is the exact bug
#     F2c named as "the sharper half", and the round-trip assertion is what sees it.
perl -0pi -e "s/^    \.\.\.authoredCharacterEmbedKeys\(raw\),\$//m" src/domain/deitySnapshot.js
check_caught "faith-embed/the restore path drops the authored-character keys" src/domain/deitySnapshot.js "npx vitest run tests/domain/deityEmbedWriterParity.test.js --no-file-parallelism --reporter=verbose" "⛔ THE RESTORE ROUND-TRIP — a persisted embed re-picked through the builder loses nothing"

# 47. Determinism — the instantWorld composer's ban (ODQ 764.2 / 759.4, lane T9).
#     instantWorld mints a whole starting realm from a seed and sat outside EVERY
#     determinism block: src/lib/ carries only the size ratchet, so the composer and
#     its faction-dedup leaf were governed by nothing on this axis. The new
#     eslint.config.js block reds nothing on the clean tree — it is a ratchet over
#     code that is already correct — which is exactly why it needs a plant: a scope
#     that convicts nothing today is indistinguishable from a scope that convicts
#     nothing ever. A raw draw in the composer forks the same-seed world THE PROMISE
#     says is that seed's starting world forever.
printf '\nconst _mut = Math.random();\n' >> src/lib/instantWorld/factionDedup.js
check_caught "determinism/instantWorld Math.random()" src/lib/instantWorld/factionDedup.js "npx eslint src/lib/instantWorld/factionDedup.js"

# 48. TRAIN 1 C2 — THE MOUNT REGISTRY'S TOTALITY LAW. dossierMounts.js is the dossier's
#     router, and its whole claim is that every corpus block is either MOUNTED at a
#     position or DECLARED DARK, with no third state. The failure it forecloses is the
#     quiet one: a block leaves the dark list (or a new block arrives) and nothing on the
#     page ever renders it, while the darkness figure the gate reads goes on looking
#     healthy because the list got SHORTER. A shrink-only ratchet alone cannot see that —
#     shrinking is the direction it exists to permit — so the totality join against the
#     corpus is the arm that must red, and this plant is what proves it does. Strike
#     DS-CND-1 from the dark half without mounting it anywhere.
perl -0pi -e "s/  'DS-STR-1', 'DS-STR-2', 'DS-CND-1',\n/  'DS-STR-1', 'DS-STR-2',\n/" src/domain/display/stateProse/dossierMounts.js
check_caught "dossier-mounts/a corpus block leaves the dark list with no mount" src/domain/display/stateProse/dossierMounts.js "npx vitest run tests/lint/dossierMountRegistry.walker.test.js --no-file-parallelism"

# 72. CHARSET Car 1 — the charset is DERIVED from a renderer, so the arm that matters is
#     "every shipped name is printable in the dossier PDF". Strike one measured range from
#     the DOSSIER surface only; the census must then name the codepoints it can no longer
#     draw. Proved before landing: with the plant, 2 of 5 arms red and the message names
#     U+00C1 U+00C9 U+00CD U+00D3 U+00D6 U+00DA U+00DC U+00DE; restored, 5/5 green.
perl -0pi -e 's/"ranges": "D 20-7E A0-AC AE-132 /"ranges": "D 20-7E A0-AC /' src/domain/content/customContentCharset.generated.js
check_caught "naming-charset/a range leaves the dossier surface and a shipped name stops printing" src/domain/content/customContentCharset.generated.js "npx vitest run tests/data/namingDataCharset.test.js --no-file-parallelism"

# 73. TE-GOLDEN-1 car 2 — THE ROSTER-CLOSURE LAW. The golden freeze register's whole claim
#     is that every same-seed instrument in tests/ is EITHER enrolled with a register row OR
#     carries an affirmative written exclusion — no third state, because silence is not a
#     disposition. The failure it forecloses is the quiet one: an edit to the exclusion roster
#     clobbers one spelling with another, so the roster still READS as maintained (same length,
#     every row well-formed, every listed spelling still live in the tree) while one instrument
#     has silently stopped being covered. A schema check cannot see that and neither can a
#     length floor — only the join against the live AST census can, and this plant is what
#     proves it does. Collapse the UPDATE_MOUNT_BASELINE row onto the LIGHTING_CENSUS_REFREEZE
#     spelling: UPDATE_MOUNT_BASELINE goes unclaimed, and because the surviving spelling is
#     still live in the tree the stale-exclusion arm stays GREEN, so the red is attributable to
#     the closure arm ALONE.
#     ⭐ THE OTHER DIRECTION IS ALREADY COVERED IN-TREE, which is why this plant takes the
#     register side: the walker ships PLANT_NEW_SPELLING, an in-memory source minting an
#     unenrolled spelling, asserted on every gate run. Tree-gains-an-instrument is proved
#     there; roster-loses-a-member is proved here. Neither alone closes the law.
#     Measured before landing (lane GOLDENLAND, 2026-09-04): planted => EXACTLY 1 red of 84,
#     naming the arm and the file; restored cmp-exact => 84 passed.
perl -0pi -e 's/"UPDATE_MOUNT_BASELINE"/"LIGHTING_CENSUS_REFREEZE"/' tests/fixtures/.golden-freeze-register.json
check_caught "golden-freeze/the exclusion roster loses a spelling while reading as maintained" tests/fixtures/.golden-freeze-register.json "npx vitest run tests/lint/goldenFreeze.walker.test.js --no-file-parallelism" "every golden-adjacent env spelling in tests is enrolled or written-excluded"

# 74. §913 L-MAT-FIX — THE LIVING-CONTENT ROSTER PUBLISHED BY ONE ALLOWLIST ROW. The
#     fail-closed root allowlist in publicSafe.js is the ONLY thing standing between
#     `settlement.customContentRoster` and every public / gallery / anonymous read. The
#     roster records EVERY reviewed living-content definition in scope for a run — adopted
#     or NOT — so it is the author's unadopted homebrew library rather than a property of
#     the town, and every row carries the five stable, account-scoped
#     CUSTOM_DEFINITION_IDENTITY_KEYS that are exactly what would let an observer correlate
#     one private definition across two published worlds. There is no second line of
#     defence: the deeper denylist strips NOTHING here (no roster key matches
#     PRIVATE_KEY_RE, which that test's third arm MEASURES off a real generated row rather
#     than assuming), so one key added to PUBLIC_TOPLEVEL_KEYS publishes the library.
#     The failure this forecloses is the quiet one — the key is added in good faith by
#     someone growing the public dossier, nothing errors, no surface changes shape, and the
#     leak is visible only to whoever diffs two published worlds. A constant-only arm would
#     be a weak witness for it, which is why the named red below is the BEHAVIOURAL one:
#     it generates a LIT world through the real pipeline, proves the roster IS there, and
#     only then proves the projection dropped it.
#     Measured before landing (lane L-MAT-FIX, 2026-09-07): planted => EXACTLY 2 red of 6 —
#     the allowlist arm and the ⭐ BEHAVIOURAL arm, the only two an added root key can
#     reach; the provenance, denylist-census, R-D and DM-FULL arms stayed GREEN, so the
#     named red is attributable to this mutation rather than to a whole-file collapse.
#     Restored via `git checkout --` => 6 passed.
perl -0pi -e "s/'structuralViolations', 'thesis', 'tier',/'structuralViolations', 'thesis', 'tier', 'customContentRoster',/" src/domain/display/publicSafe.js
check_caught "security/the living-content roster becomes an allowlisted public key" src/domain/display/publicSafe.js "npx vitest run tests/security/livingContentRosterPublicDrop.test.js" "⭐ BEHAVIOURAL: a LIT world really carries a roster, and the default projection drops it"

# 75. INSTR-912 car 1 — THE SAME-ENTRY WALKER'S TOTALITY ARM. The Brackwater lesson is that
#     only a CLOSED COLUMN licenses a quantifier, and the arm that carries it is one branch
#     reading `col.closed`. The failure it forecloses is the quiet one: the branch stops
#     consulting the flag and every "every household", "everyone" and "the only person" in
#     the estate becomes licensed, while the four Brackwater fixtures go on looking healthy
#     because they still produce SOME findings. Strike the flag read.
#     Measured before landing (lane INSTR-912, 2026-09-07): planted => 6 red of 19,
#     including all four Brackwater tables and the anti-vacuity guard; restored => 19 passed.
perl -0pi -e 's/    \} else if \(!col\.closed\) \{/    } else if (false) {/' src/domain/prose/entryWalker.js
check_caught "prose-entry-walker/the totality arm stops reading the column's closed flag" src/domain/prose/entryWalker.js "npx vitest run tests/lint/proseEntryContradiction.walker.test.js --no-file-parallelism"

# 76. INSTR-912 car 2 — THE SEGMENT DEFINITION. Control 4's calibration reproduces PROBE_ALL's
#     407/708 and 79/708 to the unit, and it can only do that while a SEGMENT means exactly
#     what check-pair.mjs:43 means by it: a SENTENCE. Drift it to a clause split and the
#     figures move while every arm still reports something. Measured: planted => 1 red of 42,
#     naming control 4; restored => 42 passed.
perl -0pi -e "s/    \.split\(\/\(\?<=\[\.\?!\]\)\\\\s\+\(\?=\[A-Z\\\"'\(\]\)\/\)\.filter\(Boolean\)\.length;/    .split(\/(?<=[.?!;])\\\\s+\/).filter(Boolean).length;/" src/domain/prose/grammarWalker.js
check_caught "prose-move-grammar/the segment definition drifts from a sentence to a clause" src/domain/prose/grammarWalker.js "npx vitest run tests/lint/proseMoveGrammar.walker.test.js --no-file-parallelism"

# 77. INSTR-912 car 3 — THE LOADERS' EXACTNESS. A register loader that silently reads one row
#     short turns an honest OWED into a false green: the walker still runs, still reports, and
#     measures a corpus that is not the corpus. R4b's count is asserted as the integer 50, so
#     removing one disclosure line must red. Measured: planted => 1 red of 10; restored => 10.
perl -0pi -e "s/    'What was said is what was so\.',\n//" src/domain/display/heraldIntegrity.js
check_caught "prose-register-loaders/a disclosure line leaves R4b and the exact count breaks" src/domain/display/heraldIntegrity.js "npx vitest run tests/lint/proseRegisterLoaders.walker.test.js --no-file-parallelism"

# 78. INSTR-912 car 4 — PERSONS ARE NEVER CLOSED. The institution table's one unbreakable
#     claim is that `whoIsCounted.closed` is false on every settlement forever, because the
#     population is a number and there is nothing to close. Close it and the Brackwater kicker
#     becomes licensed everywhere. CORRECTED (INSTR-912 car 10; the comment read "1 red of 12"
#     and had never been executed): planted => 4 red of 18, `whoIsCounted is OPEN on every
#     tier` by name; restored cmp-exact => 18 passed.
perl -0pi -e "s/        closed: false,\n        values: Object\.freeze\(band \? \[band\] : \[\]\),/        closed: true,\n        values: Object.freeze(band ? [band] : []),/" src/domain/institutions/institutionTable.js
check_caught "institution-table/the persons column closes and the Brackwater quantifier becomes licensed" src/domain/institutions/institutionTable.js "npx vitest run tests/lint/institutionTable.walker.test.js --no-file-parallelism"

# 79. INSTR-912 car 5 — THE PUBLISHED LEXICON IS A PARTITION. The presence measure's third
#     line is the spread ACROSS SENSES, and it means nothing unless every counted noun belongs
#     to exactly one of five buckets. Rename a bucket and the partition silently becomes four
#     senses while the per-hundred-words figure goes on looking the same. Measured: planted =>
#     1 red of 9; restored => 9 passed.
perl -0pi -e "s/  smell: Object\.freeze\(\[/  smellRemoved: Object.freeze([/" src/domain/prose/presenceMeasure.js
check_caught "prose-presence/a sense leaves the published lexicon and the spread stops being a partition" src/domain/prose/presenceMeasure.js "npx vitest run tests/lint/proseMeasures.walker.test.js --no-file-parallelism"

# 80. INSTR-912 car 8 — A POOL THE CENSUS CANNOT READ MUST SAY SO. The wiring census's one
#     unbreakable claim is the owner's own: a pool whose selecting predicate is not
#     recoverable is reported WIRING-UNRESOLVED, never inferred. The failure this forecloses
#     is the quietest one an instrument has: the fallthrough starts answering RESOLVED, the
#     census claims total coverage of 708 pools, and every downstream arm — arm D's licence,
#     C-sibling's premise, the MISSING tier the authoring wave is sized from — reads a
#     confident answer built on nothing. The three rung readers go on working, so the row
#     count, the variant histogram and the fill census all stay correct while the census
#     silently stops distinguishing what it read from what it did not. Strike the status.
#     Measured before landing (lane INSTR-912, 2026-09-07): planted => 5 red of 21.
#     ⚠ THE ROSTER WAS WRONG BY ONE AND IS CORRECTED HERE (car 10, cure 20): the five were the
#     anti-vacuity split, control (c1)'s UNRESOLVED pool, control (c1c)'s "a key NEITHER rung
#     names", control (d)'s mixed fixture and the grammar walker's D/wiring arm. C-SIBLING'S
#     PREMISE GATE STAYED GREEN — so this plant is NOT evidence that C-sibling consumes the
#     census, and no other plant proves it either. RE-EXECUTED at car 10's tip: planted =>
#     7 red of 26 — the anti-vacuity split, controls (c1), (c1c), (c1e), (c1f), (d) and the
#     grammar walker's arm D. C-sibling stayed green a second time, on a file with five more
#     assertions than the first run. Restored cmp-exact => 26 passed.
#     ⛔ RE-ANCHORED AT MEASURE CAR 3 (the fold's R2, cure 3). Car 0e inserted `branchReads: [],`
#     between `predicate: []` and `fieldsRead: []` (wiringCensus.js:719) and this anchor
#     stopped matching: executed standalone against the committed bytes, md5
#     0a28c398a1b6cff56183212bed8fa7fd BEFORE and AFTER — the plant mutated nothing and the
#     sweep reported it as a BROKEN GAP nobody read. Car 11's lesson, which this sweep quotes
#     to itself, bit the one plant on the file the lane RE-SHAPED. Re-anchored and re-executed:
#     md5 moves, the walker reds.
perl -0pi -e 's/    predicate: \[\],\n    branchReads: \[\],\n    fieldsRead: \[\],\n    status: WIRING_STATUS\.UNRESOLVED,/    predicate: [],\n    branchReads: [],\n    fieldsRead: [],\n    status: WIRING_STATUS.RESOLVED,/' src/domain/prose/wiringCensus.js
check_caught "prose-wiring-census/an unrecoverable predicate reads as RESOLVED and the census claims total coverage" src/domain/prose/wiringCensus.js "npx vitest run tests/lint/proseWiringCensus.walker.test.js --no-file-parallelism"

# 81. INSTR-912 car 9 — A COLUMN CLOSES ONLY WHERE EVERY SOURCE THE SPEC NAMES IS READ.
#     Plant #78 covers the persons column, which is open by LAW; these three cover the
#     columns that are open by MEASUREMENT, which is where the arm can go quietly vacuous.
#     `whatItDoes` reads one of the six sources CLERK-LAWS §1.2 names for it, so it is
#     `closed: false` — and a hand-written `true` beside a five-source shortfall is exactly
#     the over-licence the honesty rule exists to forbid (a closed column licenses a
#     quantifier over it). The plant writes the flag by hand instead of deriving it.
#     Measured before landing (lane INSTR-912, 2026-09-08): planted => 2 red of 17 — the
#     closed-implies-sources-read arm and the three-columns-open arm; restored cmp-exact
#     => 17 passed. RE-EXECUTED at car 10's tip: 2 red of 18, the same two arms by name.
perl -0pi -e "s/        closed: sourcesAllRead\('whatItDoes'\),/        closed: true,/" src/domain/institutions/institutionTable.js
check_caught "institution-table/a partially-filled column is closed by hand and over-licenses a quantifier" src/domain/institutions/institutionTable.js "npx vitest run tests/lint/institutionTable.walker.test.js --no-file-parallelism"

# 82. INSTR-912 car 9 — A SOURCE DECLARED READ MUST ACTUALLY BE READ. `whatItCounts` closes
#     BECAUSE all three of its §1.2 sources are read, and the third of them — the fired
#     `economicState` income row — was the one car 4 left on the table (a town holds `Market
#     Taxes`, `Church Tithes` and `Gate Tolls` and the duty column refused every one). The
#     quiet failure is a source roster that still SAYS `read: true` while the code stops
#     consulting it: the column stays closed, the census still prints, and the duty the world
#     holds silently leaves the table again. The plant strikes the read and leaves the
#     declaration standing. Measured: planted => 1 red of 17, on the positive twin;
#     restored cmp-exact => 17 passed. RE-EXECUTED at car 10's tip: 1 red of 18, same arm.
perl -0pi -e "s/\.\.\.dutyRows\.map\(\(s\) => s\.name\), \.\.\.incomeDuties/...dutyRows.map((s) => s.name)/" src/domain/institutions/institutionTable.js
check_caught "institution-table/a column source declared read stops being read and the duty leaves the table" src/domain/institutions/institutionTable.js "npx vitest run tests/lint/institutionTable.walker.test.js --no-file-parallelism"

# 83. INSTR-912 car 9 — THE RUIN FILTER MUST ROUTE THROUGH THE COLUMNS, NOT ONLY THE ROWS.
#     The table's roster is the LIVE roster, so a ruined citadel carries no wall duty — and
#     the first cut applied that to the ROWS while building the service COLUMNS from the
#     unfiltered bag. Over 30 settlements, 23 service rows named an institution the roster
#     does not hold (`(lawless)`, `(informal)`, `(street gang)`, `(arcane underground)`,
#     `(smuggling)`), and `census-city`'s `whatItDoes` carried `Arcane services (illicit)` on
#     that ground. Zero were duty-kind, so the Brackwater class did not fire — which is
#     precisely why it would have stayed latent until a duty-kind row appeared. The plant
#     removes the column filter. Measured: planted => 1 red of 17; restored cmp-exact
#     => 17 passed. RE-EXECUTED at car 10's tip: 1 red of 18, the ruin-filter arm by name.
perl -0pi -e "s/  const services = allServices\.filter\(\(row\) => !row\.institution \|\| liveNames\.has\(row\.institution\)\);/  const services = allServices;/" src/domain/institutions/institutionTable.js
check_caught "institution-table/the ruin filter leaves the service columns and an absent institution licenses a duty" src/domain/institutions/institutionTable.js "npx vitest run tests/lint/institutionTable.walker.test.js --no-file-parallelism"

# 84. INSTR-912 car 10 — "RESOLVED" MUST NEVER AGAIN BE READ AS "RECOVERED". Plant #80 covers
#     the STATUS: a pool the census cannot read must say so. This plant covers the quieter
#     half, which #80's split cannot see by construction: the status stays right, the ladder
#     goes on reaching its rungs, the anti-vacuity split still reads 318/390 — and the
#     PREDICATE comes back empty. That is exactly the tip cars 8 and 9 shipped, where 143 of
#     310 RESOLVED rows carried `predicate: []` while the receipt, this walker's own assertion
#     message and the wave's tier table all said the selecting predicate had been RECOVERED.
#     The plant strikes the predicate on rungs one and two and leaves everything else
#     standing. Measured before landing (lane INSTR-912, 2026-09-08): planted => 9 red of 26 —
#     the two new integers ("RESOLVED" IS NOT "RECOVERED"), the summary's supporting integers,
#     controls (c1b), (c1b2), (c1c), (c1d) and (c3), the fact index and the co-occurrence arm.
#     ⭐ THE ANTI-VACUITY SPLIT (318 / 390) AND THE TIER TABLE STAY GREEN — which is the whole
#     point of the plant: this is the blindness #80 cannot see, and it is what shipped.
#     Restored cmp-exact => 26 passed.
perl -0pi -e 's/        predicate: qualify\(\[\.\.\.guardRows, \.\.\.extra\], fn, callArgs\),/        predicate: [],/' src/domain/prose/wiringCensus.js
check_caught "prose-wiring-census/a resolved pool loses its predicate and RESOLVED still reads as RECOVERED" src/domain/prose/wiringCensus.js "npx vitest run tests/lint/proseWiringCensus.walker.test.js --no-file-parallelism"

# 85. INSTR-912 car 10 — A SOURCE READ ONLY INTO A STRING NOBODY ASSERTS IS NOT READ.
#     `whatItCounts.closed` is DERIVED from "every source CLERK-LAWS §1.2 names is read", and
#     its third source — `economicState.treasury.coinFlows.taxed` — reaches only the column's
#     `basis` string. On every generated settlement the ledger is absent (a world-pulse
#     structure no generator writes), so the ABSENT branch is taken everywhere and replacing
#     the read with `NaN` left the whole file green: a column closed in the over-licensing
#     direction §L.2 item 62 forbids, resting on a read no arm could see go dark. Plant #82
#     covers the fired income row and plant #81 covers the derivation the flag itself rests on;
#     this is the third source. The plant strikes the read and leaves the source roster's
#     `read: true` standing. Measured before landing (lane INSTR-912, 2026-09-08):
#     planted => 1 red of 18, the present-branch arm by name; restored cmp-exact => 18 passed.
#     ⚠ THE TARGET MOVED AT CAR 11 and this plant moved with it. Car 9 read the ledger at
#     `settlement.treasury`, a path NO writer in the estate produces; car 11 re-pointed the
#     read to `settlement.economicState.treasury`, where `advanceTreasury` actually writes it.
#     The plant's pattern is the NEW line — a plant whose regex no longer matches mutates
#     nothing and reports CLEAR, which is the silent way a standing plant dies.
perl -0pi -e "s/  const taxedCoin = Number\(settlement\?\.economicState\?\.treasury\?\.coinFlows\?\.taxed\);/  const taxedCoin = NaN;/" src/domain/institutions/institutionTable.js
check_caught "institution-table/the third column source stops being read and the closed flag does not notice" src/domain/institutions/institutionTable.js "npx vitest run tests/lint/institutionTable.walker.test.js --no-file-parallelism"

# 86. MEASURE car 0 — A COVERT READING MUST NEVER READ AS AN ORDINARY ONE. The wiring
#     census's `covert` column is what makes ARCH §2.5's projector refusal executable: a pool
#     whose READS names `compromisedSecurityInstitutions().covert`, `npc.corrupt` or any
#     covert impairment may hold no unmarked variant, because on the player face it must not
#     be a candidate at all and nothing it does — including what it prevented — may be
#     observable there. This plant makes `isCovertPath` answer `false` for everything. Every
#     other column stays exactly right: the status, the rung, the predicate, the tier table
#     and the anti-vacuity split are all unmoved, and the census simply stops being able to
#     see the one class of reading that can leak a DM fact onto a player page. Measured before
#     landing (lane MEASURE, 2026-09-08): planted => 2 red of 47 — the covert control by name
#     and the committed-JSON identity arm; restored cmp-exact => 47 passed.
perl -0pi -e "s/  if \(COVERT_SOURCES\.some\(\(source\) => chain\.includes\(source\)\)\) return true;\n  return chain\.split\('\.'\)\.includes\('covert'\);/  return false;/" src/domain/prose/wiringCensus.js
check_caught "prose-wiring-census/a covert reading reads as an ordinary one and an unmarked variant passes" src/domain/prose/wiringCensus.js "npx vitest run tests/lint/proseWiringCensus.walker.test.js --no-file-parallelism"

# 87. MEASURE car 0 — A DEFAULT MUST NEVER WEAR A READING'S CLOTHES. The `absent` column
#     generalises the mount registry's own test (dossierMounts.js:56-80) to the field grain:
#     a read that supplies its own fallback (`config.monsterThreat || 'frontier'`) cannot tell
#     an absent producer value from the fallback, so a modifier predicate over it is a
#     projector error unless written `present AND …`. This plant makes the `default` verdict
#     answer `measured` instead — a one-token change that leaves the `not-produced` limb, the
#     rung attribution, the tier table and every other integer standing while the whole finding
#     class goes quiet. It is the exact shape of every dead arm this subsystem has shipped.
#     Measured before landing (lane MEASURE, 2026-09-08): planted => 3 red of 47 — the
#     fallback control, the corpus absence distribution, and the committed-JSON identity arm;
#     restored cmp-exact => 47 passed.
perl -0pi -e "s/ return 'default';/ return 'measured';/" src/domain/prose/wiringCensus.js
check_caught "prose-wiring-census/a defaulting read reports as a measurement and the absence class goes quiet" src/domain/prose/wiringCensus.js "npx vitest run tests/lint/proseWiringCensus.walker.test.js --no-file-parallelism"

# 88. MEASURE car 0 — AN ATTACH SET MUST EXCLUDE THE SPINES THAT ALREADY TEST THE FACT. The
#     derived attach set is what keeps the authored corpus LINEAR (ARCH §6.2, E-F1): a modifier
#     reading one fact attaches to every RESOLVED spine of its block whose own `tests` EXCLUDE
#     that fact, and a spine that already tests it would be restating itself in the second
#     sentence. This plant drops the exclusion, so every attach set becomes every spine and
#     ATTACH COVERAGE reads 100 % everywhere — the friendliest possible number, and the one
#     that would let car 9 author a modifier onto the very spine that already says its fact.
#     Measured before landing (lane MEASURE, 2026-09-08): planted => 3 red of 47 — the attach
#     control, the corpus coverage arm (DS-STR-1 stops being a finding), and the committed-JSON
#     identity arm; restored cmp-exact => 47 passed.
perl -0pi -e "s/        \.filter\(\(s\) => !\(s\.reads \|\| s\.fieldsRead \|\| \[\]\)\.includes\(field\)\)/        .filter(() => true)/" src/domain/prose/wiringCensus.js
check_caught "prose-wiring-census/an attach set keeps the spines that already test the fact" src/domain/prose/wiringCensus.js "npx vitest run tests/lint/proseWiringCensus.walker.test.js --no-file-parallelism"

# 89. MEASURE car 0e — `reads` MUST BE THE SELECTING BRANCH'S FIELDS AND NOT THE WHOLE
#     FUNCTION'S. SITTING §O.1 re-cut the grain: ARCH §4.4 defines a pool's `tests` as "every
#     field the SELECTING BRANCH evaluates", and car 8 implemented the KEY FUNCTION's whole
#     reading set, so on a block whose pools come from ONE ladder every spine carried the same
#     read set and no fact of that block could attach anywhere (26 of the 50 composable
#     blocks, DS-DEF-11 among them). This plant puts the function-wide reading back on every
#     predicate row. Nothing else moves — the status, the rung, the predicate, the tier table
#     and the anti-vacuity split are untouched — and the fact budget, the attach coverage, the
#     absence distribution and the join all quietly return to the pre-ruling numbers.
#     Measured before landing (lane MEASURE, 2026-09-08): planted => 9 red of 50; restored
#     cmp-exact => 50 passed.
perl -0pi -e "s/        \.\.\.form\.path\.flatMap\(\(g\) => guardFields\(g, fn\.params, readAliases\)\),/        ...readings(fn, callArgs),/" src/domain/prose/wiringCensus.js
check_caught "prose-wiring-census/reads answers the whole key function on a row whose branch was recovered" src/domain/prose/wiringCensus.js "npx vitest run tests/lint/proseWiringCensus.walker.test.js --no-file-parallelism"

# 90. MEASURE car 0e — THE BRANCH PATH MUST NOT ENTER A SIBLING BLOCK IT ONLY WALKED PAST.
#     `branchPath` recurses over REGIONS precisely so that a literal sitting AFTER an `if`
#     block does not inherit the guards INSIDE it: at `defenseStateProse.js:747` the UNWALLED
#     literals must read {walls, tier} and never the gate or the monster family, which they
#     never see. This plant drops the upper bound of the containment test, so any literal at
#     or after a consequent's start reads as being INSIDE it and the reader recurses into a
#     region it should have stepped over — the exact failure a backwards scan to the nearest
#     `if` would have. It is the quietest possible corruption: every read set grows, none
#     disappears, and the census still answers on every row.
#     Measured before landing (lane MEASURE, 2026-09-08): planted => 8 red of 50; restored
#     cmp-exact => 50 passed.
perl -0pi -e "s/    if \(at >= start && at < end\) \{/    if (at >= start) {/" src/domain/prose/wiringBranch.js
check_caught "prose-wiring-census/the branch path enters a sibling block it only walked past" src/domain/prose/wiringBranch.js "npx vitest run tests/lint/proseWiringCensus.walker.test.js --no-file-parallelism"

# 91. MEASURE car 0e — A PER-TIER SILENCE MUST NOT BE CALLED LAWFUL WITHOUT ITS GROUND.
#     SITTING §O.5: a pool silent at a size where its block mounts is LAWFUL only when its own
#     RUNG spoke at that size and chose another value class (the field could not hold this
#     pool's value there); with no such sibling the rung said NOTHING at that size and the row
#     is MISSING-AT-TIER, which is the authoring wave's. This plant answers LAWFUL for every
#     silence, which is the friendliest number available: the wave's list empties, the fourth
#     tier goes to zero, and the instrument reports a clean bill on 347 rows it never tested.
#     Measured before landing (lane MEASURE, 2026-09-08): planted => 1 red of 50 — the
#     classification arm, driven on its fixture, which is the only arm that runs the live rule
#     (the corpus figures are committed DATA and a plant cannot move them); restored cmp-exact
#     => 50 passed.
perl -0pi -e "s/      const lawful = \(spokeAt\.get\(tier\) \|\| new Set\(\)\)\.has\(rung\.id\);/      const lawful = true;/" scripts/prose-rate-corpus.mjs
check_caught "prose-wiring-census/every per-tier silence is called lawful and the wave's list empties" scripts/prose-rate-corpus.mjs "npx vitest run tests/lint/proseWiringCensus.walker.test.js --no-file-parallelism"

# 92. MEASURE car 0f — THE ALIAS DRAFT'S IDENTIFIER MATCH IS A CASE- AND SEPARATOR-INSENSITIVE
#     READING, AND WITHOUT IT THE ONLY STRONG EVIDENCE THE DRAFT HAS DISAPPEARS. SITTING §O.2
#     chartered a MEASUREMENT of what a normalisation between the relation table's PRODUCER
#     TOKENS (`system:food_security`, `condition:famine`) and the desks' READ PATHS
#     (`eco.foodSecurity.stockpile`) would buy. Car 0 measured the raw leaf join at 0 rows on
#     both endpoints precisely because it compared segments with no case reading; `aliasKey` is
#     that reading and nothing else. This plant drops the `.toLowerCase()`, so every camelCase
#     segment loses its capitals to the character filter (`foodSecurity` -> `foodecurity`) and
#     the three identifier candidates -- including ARCH §5.2's own worked gate edge -- vanish
#     while the docblock and generator-write rows carry on. The draft still prints, still
#     answers, and has quietly lost the half a sitting would ratify.
#     Measured before landing (lane MEASURE, 2026-09-08): planted => 2 red of 52; restored
#     cmp-exact => 52 passed.
perl -0pi -e "s/export const aliasKey = \(token\) => String\(token\)\.toLowerCase\(\)\.replace/export const aliasKey = (token) => String(token).replace/" scripts/wiring-census.mjs
check_caught "prose-wiring-census/the alias draft stops reading case and its identifier evidence disappears" scripts/wiring-census.mjs "npx vitest run tests/lint/proseWiringCensus.walker.test.js --no-file-parallelism"

# 93. MEASURE car 1 — THE CLASSIFIER'S ORDER IS ITS SPECIFICATION. `classifyCell` answers with
#     the FIRST verdict that fits, strongest first: a cell whose POOL changed also has new
#     words and usually a new variant, so testing WORDING-ONLY before REPLACED lets a signed
#     car report "only the wording moved" about a cell that now speaks a different fact. That
#     is the whole reason the composed-prose model can be accepted on a classification instead
#     of on a diff. This plant moves the WORDING-ONLY test to the front. Every count still
#     prints, every cell still gets a verdict, and the instrument has quietly stopped being
#     able to tell a rewrite from a replacement.
#     Measured before landing (lane MEASURE, 2026-09-08): planted => 1 red of 11; restored
#     cmp-exact => 11 passed.
perl -0pi -e "s/  if \(base\.pool !== tip\.pool\) return 'REPLACED';/  if (base.textSha !== tip.textSha) return 'WORDING-ONLY';/" scripts/prose-manifest-diff.mjs
check_caught "dossier-prose-manifest/the classifier tests wording before replacement and cannot tell them apart" scripts/prose-manifest-diff.mjs "npx vitest run tests/property/dossierProseManifest.test.js --no-file-parallelism"

# 94. MEASURE car 1 — THE CELL'S VARIANT IS IDENTIFIED FROM THE RENDERED SENTENCE, AND THE
#     TEMPLATE READER IS THE WHOLE IDENTIFICATION. `eligibleVariants` filters by slot ANCHORING
#     and by state DIMENSIONS, neither visible outside the desk call, so the manifest cannot
#     recompute the draw; it matches the rendered sentence against each variant's template
#     instead, and `vid`, `index` and every `pieces` entry follow from that match. This plant
#     makes `templateMatches` answer true for everything: every cell then "resolves" to the
#     first variant of its pool, the whole manifest re-keys onto a fiction, and the ambiguity
#     counter — the one arm that would notice — is answering about the same fiction.
#     Measured before landing (lane MEASURE, 2026-09-08): planted => 3 red of 11 — the
#     resolution arm, the drift arm and the template reader's own control; restored cmp-exact
#     => 11 passed.
perl -0pi -e "s/  return new RegExp\(\`\^\\\$\{source\}\\\$\`\)\.test\(String\(rendered\)\);/  return true;/" tests/helpers/dossierManifest.js
check_caught "dossier-prose-manifest/the template reader matches everything and every cell resolves to a fiction" tests/helpers/dossierManifest.js "npx vitest run tests/property/dossierProseManifest.test.js --no-file-parallelism"

# 95. MEASURE car 2 — A BYTE THAT ENTERS THE CORPUS MUST BE SEEN, AND UNTIL THIS RATCHET
#     LANDED NOTHING IN THE ESTATE COULD SEE ONE. ARCH-COMPOSED-PROSE §10 grows the six
#     dossier state leaves from 641,410 raw bytes toward a declared ceiling of about 2.8 MB.
#     The three first-paint budgets measure the ENTRY CLOSURE, which the corpus is absent
#     from by construction (it rides data-lazy), and scripts/.size-baseline.json is a max-
#     LINES instrument whose ceilingFor() returns null for src/data/**, so the corpus sat
#     outside every existing ruler: a wave that quadrupled it would have measured green
#     everywhere. This plant lengthens ONE authored sentence by fifteen repetitions of a
#     clause, +1,110 raw bytes — the smallest realistic shape of the rewrite wave's own
#     growth, and deliberately a repetitive one, because that is the payload the compressed
#     half is least able to see. The leaf still parses, the three blocks still export, every
#     other prose gate stays green, and the corpus has quietly grown.
#     Measured before landing (lane MEASURE, 2026-09-08): planted => 1 red of 17 — the RAW
#     exact arm, naming the leaf and the new count; the GZIP band did NOT fire (+64 B against
#     a 129 B band), which is why RAW is the exact ruler here; restored cmp-exact => 17 passed.
perl -0pi -e "s{It is receding\. What remains is the damage rather than the danger\.}{'It is receding. What remains is the damage rather than the danger.' . (' The ledgers still carry the entry and the streets still carry the memory.' x 15)}e" src/data/dossierStateProse/stressors.generated.js
check_caught "prose-corpus-bytes/a leaf grows by a kilobyte and the byte ratchet does not see it" src/data/dossierStateProse/stressors.generated.js "npx vitest run tests/lint/proseCorpusBytes.test.js --no-file-parallelism"

# 96. SEAM car 3a — THE COMPOSER'S ORDER MAY NOT BE A LOCALE'S. The composed model ranks
#     modifier candidates within a salience band by the kernel's 32-bit digest of key 5 and
#     breaks an EXACT tie by CODE-UNIT comparison of the candidate key. `localeCompare`
#     collates through the host's ICU/CLDR tables, so two devices can order the same two keys
#     differently and compose two DIFFERENT sentences from one seed — the same-seed,
#     every-device promise broken at the one place in the composer where two strings are
#     compared at all. This plant swaps the tie-break for a collation.
#     WHY A SOURCE FENCE AND NOT A BEHAVIOURAL ARM: the tie limb is unreachable on today's
#     content (no block ships pool metadata, so no modifier can seat), so no composed output
#     moves and no manifest can see it. A scan of the module is the only instrument that can.
#     Measured before landing (lane SEAM, 2026-09-08; cp backup, cp restore, never the
#     checkout family; md5 2a193234ea2ea7ef54b1fb1b6bfd4097 before and after): clean tree =>
#     9 passed; planted => EXACTLY 1 red, the banned-API arm by name, 8 passed; and
#     tests/lint/localeCompareGuard.test.js reds independently (1 of 3); restored
#     cmp-identical => 9 passed.
perl -0pi -e "s/  return a\.key < b\.key \? -1 : 1;/  return a.key.localeCompare(b.key);/" src/domain/display/stateProse/composeStateProse.js
check_caught "compose-state-prose-fence/the composer's tie-break becomes a locale collation and the seam stops being device-stable" src/domain/display/stateProse/composeStateProse.js "npx vitest run tests/lint/composeStateProseFence.test.js --no-file-parallelism"

# 97. SEAM car 5 -- AN UNESTABLISHED JOIN MAY NOT BE REPORTED AS A REFUSED ONE. Arm A2 licenses
#     a `consequence` or `tension` joint against the relation table for (the spine's PRIMARY
#     field, the modifier's field), with the direction read. It has THREE answers and not two:
#     both endpoints in the table's own vocabulary and no row joining them is a FAIL, because
#     the question was asked and answered; endpoints the table has never heard of are WITHHELD,
#     because the join is UNESTABLISHED rather than negative. That second answer is the shipped
#     state -- car 0's F1 measured that NONE of the 165 engine relation rows joins a desk read
#     root, source (d) empty -- so a walker that collapsed the two would report every authorable
#     joint in the estate as a failure and would blame authors for a table nobody has ratified.
#     This plant moves the unestablished limb from WITHHELD to FAIL: every other arm stays
#     green, the counts stay the same, and the one distinction the channel exists to carry is
#     gone.
#     Measured before landing (lane SEAM, 2026-09-08; cp backup, cp restore, never the checkout
#     family; md5 b40a9dc406ab010407da8bf602cc36a8 before and after): clean tree => 66 passed;
#     planted => EXACTLY 1 red, the shipped-state arm by name, 65 passed; restored cmp-identical
#     => 66 passed.
perl -0pi -e "s/emit\(out, row\(id, 'A2', 'WITHHELD', 'unestablished join'/emit(out, row(id, 'A2', 'FAIL', 'unestablished join'/" src/domain/prose/composedWalker.js
check_caught "prose-composed-walker/an unestablished relation join is reported as a refused one" src/domain/prose/composedWalker.js "npx vitest run tests/lint/proseComposed.walker.test.js --no-file-parallelism"

# ── REWRITE car 8a-2 · THE PASSAGE SHAPE IS RESCUED INSTEAD OF LICENSED ────────────────
#     The owner's ruling (b) on passage shapes is one sentence and it is the whole design:
#     "A SHAPE IS LICENSED BY THE COMPOSITION, NEVER RESCUED BY IT". Shape 2 puts the added
#     fact FIRST, so the reader meets it with no spine to hang it on, and the only thing that
#     makes it readable is the added sentence handing a noun forward into the spine. Remove
#     that guard and every unit becomes eligible for sentence-first — the shape stops being
#     licensed by the composition and starts being available to it, which is the failure the
#     module exists to refuse and which no distribution table would show as anything but a
#     healthy-looking rise in shape 2's share.
#     The plant is ONE CHARACTER: `> 0` becomes `>= 0`, so `nounCarry` reports a carry on
#     every pair including pairs sharing no word at all.
#     Measured before landing (lane REWRITE, 2026-09-09; cp backup, cp restore, never the
#     checkout family; md5 dae4ad49fd1af7510aa59c14f1bdfd98 before and after): clean tree =>
#     11 passed; planted => EXACTLY 1 red, "SHAPE 2 NEEDS THE NOUN CARRY", 10 passed;
#     restored cmp-identical => 11 passed.
perl -0pi -e "s/carries: shared\.length > 0/carries: shared.length >= 0/" src/domain/prose/passageShapes.js
check_caught "prose-passage-shapes/a passage shape is rescued by the composition instead of licensed by it" src/domain/prose/passageShapes.js "npx vitest run tests/lint/prosePassageShapes.walker.test.js --no-file-parallelism"

# ── THE PINNED FOOTER (owner orders 2026-09-16) ───────────────────────────────────────
# 98. A BOTTOM-ANCHORED LAYER MAY NOT FORGET THE PINNED FOOTER. On desktop the global footer
#     is sticky and its links row (THE BAND) floats at the viewport bottom, so every fixed
#     layer anchored to that edge composes the band's measured height through aboveFooter()
#     or FOOTER_INSET; at a bare `bottom: 72` the scroll-button stack (the owner's own square
#     arrow) lands on the footer's links. The walker freezes LIFTED and EXEMPT per file,
#     exact in both directions. The plant strips the lift from that very stack, which moves
#     one App.jsx site from LIFTED to EXEMPT's unnamed remainder.
#     Measured before landing (2026-09-16; cp backup, cp restore, never the checkout family;
#     md5 7e9f63ff538589deb2c31dd876b472fd before and after): clean tree => 11 passed;
#     planted => 2 red, the LIFTED and EXEMPT exact arms, the EXEMPT arm naming the stack by
#     line, 9 passed; restored cmp-identical => 11 passed.
#     RE-ANCHORED by the painted arrow header (2026-09-16): the stack's desktop branch also
#     clears the 640-1023 bottom bar now (aboveBottomNav), so the plant strips both lifts.
#     Re-measured (cp backup, cp restore; md5 c3a9b3978d70e9e2f423123d127205b3 before and
#     after): clean tree => 13 passed; planted => 2 red, the LIFTED and EXEMPT exact arms,
#     11 passed; restored cmp-identical => 13 passed.
perl -0pi -e "s/bottom: aboveFooter\(isMobile \? bottomClearance\(CHROME\.fabLift \+ 56\) : aboveBottomNav\(SP\.lg \+ 56\)\), right: SP\.lg, zIndex: 200,/bottom: isMobile ? bottomClearance(CHROME.fabLift + 56) : SP.lg + 56, right: SP.lg, zIndex: 200,/" src/App.jsx
check_caught "bottom-anchored-chrome/the scroll-button stack drops its footer lift and lands on the pinned band" src/App.jsx "npx vitest run tests/lint/bottomAnchoredChrome.walker.test.js --no-file-parallelism" "EXEMPT is exact: an un-lifted layer not named here is the collision the order forbids"

# 99. THE FOOTER FLOATS ONLY ITS LINKS ROW. The owner's follow-up order keeps only the links
#     row in view and shows the home button and the copyright line when the page is scrolled
#     all the way down. The mechanism is one declaration: the sticky footer's bottom offset is
#     minus THE TUCK (FOOTER_TUCKED_BOTTOM), never a literal 0. The plant writes `bottom: 0`,
#     which is exactly the first order's whole-footer-pinned shape: nothing fails to render
#     and every rect-free assertion elsewhere stays green, so only the style contract sees it.
#     Measured before landing (2026-09-16; cp backup, cp restore, never the checkout family;
#     md5 7e9f63ff538589deb2c31dd876b472fd before and after): clean tree => 23 passed;
#     planted => 2 red, (a)'s sticky-offset arm and (c)'s mobile /terms arm, 21 passed;
#     restored cmp-identical => 23 passed.
#     Re-measured with the painted arrow header (2026-09-16; the footer now pins only from
#     1024 px and the file gained a 640-1023 arm; md5 c3a9b3978d70e9e2f423123d127205b3 before
#     and after): clean => 25 passed; planted => 3 red, (a), (c)'s mobile arm and (c)'s 640-1023
#     arm, 22 passed; restored cmp-identical => 25 passed.
perl -0pi -e "s/bottom: FOOTER_TUCKED_BOTTOM, zIndex:/bottom: 0, zIndex:/" src/App.jsx
check_caught "pinned-footer/the footer pins whole again instead of floating only its links row" src/App.jsx "npx vitest run tests/components/pinnedFooter.test.jsx --no-file-parallelism" "sticky with a bottom of minus the tuck, on the header layer, outside any header, nav still labelled"

# ── THE PAINTED ARROW HEADER (owner orders 2026-09-16) ────────────────────────────────
# "Replace the arrow ribbon entirely with the following image ... I do not want you to
# emulate it." The header is the owner's painting, laid out by components/nav/arrowGeometry.js
# from tables measured on the shipped pixels, with controls laid over the painted regions.
# Every plant below was measured before landing with a cp backup and a cp restore (never the
# checkout family); each restored file was cmp-identical to its backup, with the md5 named.

# 100. A PAINTED WORD'S HIT REGION MAY NOT SLIDE ONTO A CORD BINDING. NAV_HIT is measured
#      binding edge to binding edge; nudging Create's right edge 22 columns onto binding 2
#      would make a click on the cord route to Create. The asset test re-reads the strip's
#      pixels and finds cord columns inside the region.
#      Measured (md5 2486f6430b2dfbe47bbd5d8584b1fdab): clean => 23 passed; planted => 2 red
#      ((c) the binding/region cord arm, (d) the word-extent arm), 21 passed; restored => 23.
perl -0pi -e "s/generate: Object\.freeze\(\{ x0: 547, x1: 668 \}\)/generate: Object.freeze({ x0: 547, x1: 690 })/" src/components/nav/arrowGeometry.js
check_caught "arrow-header/a painted word's hit region slides onto a cord binding" src/components/nav/arrowGeometry.js "npx vitest run tests/build/arrowHeaderAssets.test.js --no-file-parallelism" "every binding is mostly cord columns with dark edges, and no painted-word region or the plate carries cord"

# 101. A SLOT CUT MAY NOT LAND ON A PAINTED WORD. Wood is inserted only at columns with FE
#      columns of plain wood on both sides; moving the 1234 cut to 1260 puts a crossfade on
#      Gallery's G. The asset test re-reads the columns around every cut.
#      Measured (md5 2486f6430b2dfbe47bbd5d8584b1fdab): clean => 23 passed; planted => 1 red,
#      22 passed; restored => 23 passed.
perl -0pi -e "s/Object\.freeze\(\{ x: 1234, shares: 1 \}\)/Object.freeze({ x: 1260, shares: 1 })/" src/components/nav/arrowGeometry.js
check_caught "arrow-header/a slot cut lands on a painted word" src/components/nav/arrowGeometry.js "npx vitest run tests/build/arrowHeaderAssets.test.js --no-file-parallelism" "every cut, and the compact join, has FE columns of plain wood on both sides"

# 102. THE FEATHER'S HANG LAYER TAKES NO POINTER EVENTS. It is a sticky layer over the top
#      of every page (the Realm mode switch, Library's Back to list, the wizard's Back sit
#      under it when scrolled); with pointer events it would swallow those clicks while
#      every control still rendered. The declaration is one of two (ArrowPaint's clip wrapper
#      carries the other): e2e/arrow-header.spec.js's hit test reds only when both go
#      (executed), so this plant proves the contract arm that keeps the layer's own.
#      Measured (md5 21e4f81435a37213cc536ea246382e94): clean => 20 passed; planted => 1 red,
#      19 passed; restored => 20 passed.
perl -0pi -e "s/zIndex: 35, height: 0, flexShrink: 0, pointerEvents: 'none' \}\}/zIndex: 35, height: 0, flexShrink: 0 }}/" src/components/nav/ArrowHeader.jsx
check_caught "arrow-header/the feather's hang layer takes pointer events" src/components/nav/ArrowHeader.jsx "npx vitest run tests/components/arrowHeader.test.jsx --no-file-parallelism" "the header's next sibling: sticky at the header length, aria-hidden, no pointer events, height 0, z 35"

# 103. A PAINTED REGION'S FOCUS RING MAY NOT FALL BACK TO THE HOUSE BRONZE. The bronze is
#      1.26:1 on the median wood; the regions set --sf-focus to INK (with the PARCH_100 inner
#      band on keyboard focus). Deleting the override leaves a ring nobody can see and every
#      control still focusable.
#      Measured (md5 64bf959779db8be1da2e5163b9cb44c0): clean => 20 passed; planted => 1 red,
#      19 passed; restored => 20 passed.
perl -0pi -e "s/        '--sf-focus': INK,\n//" src/components/nav/ArrowControl.jsx
check_caught "arrow-header/a painted region's focus ring falls back to the house bronze" src/components/nav/ArrowControl.jsx "npx vitest run tests/components/arrowHeader.test.jsx --no-file-parallelism" "every control sets --sf-focus to INK and the hover wash, and never switches the ring off"

# 104. A RETIRED HEADER HEIGHT MAY NOT REGAIN A CONSUMER. CHROME.headerDesktop left with the
#      ribbon; a consumer does not throw, it computes `undefinedpx` and the sticky bar lands
#      under the painting. The plant puts the dossier toolbar back on the retired token.
#      Measured (md5 4783499804b9ce068040da2d250c4b92): clean => 9 passed; planted => 1 red,
#      8 passed; restored => 9 passed.
perl -0pi -e "s/position: 'sticky', top: HEADER_H, zIndex: 40,/position: 'sticky', top: CHROME.headerDesktop, zIndex: 40,/" src/components/generate/WizardOutputToolbar.jsx
check_caught "arrow-header/a retired header height regains a consumer" src/components/generate/WizardOutputToolbar.jsx "npx vitest run tests/lint/arrowHeaderRetirement.test.js --no-file-parallelism" "(a) no src file consumes a retired module, token or CHROME height"

# ── THE LAUNCH-LOCKED PILL HOSTS (owner orders 2026-09-17, "Fix the small visual defects") ──
# 105. A LAUNCH-LOCKED BUTTON MUST BE ABLE TO WRAP ITS PILL. The Button primitive is nowrap
#      and the a11y floor `button { min-width: 24px }` replaces a flex item's min-content
#      minimum, so a locked Button in a box narrower than label plus pill spills out of both
#      sides and a clipping ancestor cuts both ends: the Realm sidebar's Instant World card
#      read "ee Premium". The plant deletes that card's closed-only wrap, which is exactly the
#      shipped defect; everything still renders and the button is still disabled with its pill.
#      Measured before landing with a cp backup and a cp restore (never the checkout family;
#      md5 986b6146145563020491b68f77bd77ac before and after): clean => 8 passed; planted =>
#      2 red, the WRAPS and EXEMPT exact arms, 6 passed; restored cmp-identical => 8 passed.
perl -0pi -e "s/          style=\{premiumReachClosed \? \{ flexWrap: 'wrap' \} : undefined\}\n//" src/components/instant/InstantWorldEntry.jsx
check_caught "launch-pill-host/the Instant World reach loses its wrap and clips in the Realm sidebar" src/components/instant/InstantWorldEntry.jsx "npx vitest run tests/lint/launchPillHostWrap.walker.test.js --no-file-parallelism" "EXEMPT is exact: an un-wrapped Button host not named here clips when its box is narrow"

# 106. THE RAIL'S WORDS MAY NOT CROSS INTO THE GENERATION WORKER. The worker-headroom car
#      split stepMetadata.js in two: STEP_METADATA's summary(ctx) closures run in the worker,
#      STEP_PRESENTATION's 22 labels + 22 descriptions are the Pipeline Rail's and belong to
#      the main thread. The worker reads meta.summary alone and emits { id, index, summary },
#      so the words were 2.9 kB of copy riding into dist/assets/generation.worker-*.js for a
#      thread that renders nothing. The regression is ONE IMPORT and it is silent: the tables
#      stay split, the rail still works, the bytes come back. The byte ceiling in
#      tests/build/generationWorkerLazy.test.js is DIST-GATED, so it is mute on every run that
#      does not build, and it reports "over by N bytes" rather than naming the module.
#      Plant the import the worker's own entry would most plausibly grow.
#      ⭐ THE FENCE TAKES BOTH NAMES, and the plant is why that matters: the rail reaches the
#      table through presentationForStep() and never names STEP_PRESENTATION, so a fence on the
#      table alone would have watched a name nothing uses while the accessor stood open.
#      Measured before landing with a cp backup and a cp restore (never the checkout family;
#      md5 d95215a51793f8a3fdd6639ef9d2bc54 before and after): clean => 4 passed; planted =>
#      2 red (the engine-tree ban and the exact-readers arm), 2 passed; restored => 4 passed.
perl -0pi -e "s/import \{ metaForStep \} from '\.\.\/generators\/steps\/stepMetadata\.js';/import { metaForStep, STEP_PRESENTATION } from '..\/generators\/steps\/stepMetadata.js';/" src/workers/generationRequest.js
check_caught "step-presentation/an engine module reaches the rail's words and 2.9 kB returns to the worker bundle" src/workers/generationRequest.js "npx vitest run tests/lint/stepPresentationEngineFence.walker.test.js --no-file-parallelism" "no module in the engine trees names the table or its accessor"

# 107. THE SAME FENCE, THE WHOLESALE DOOR (review 12). A name-grep is not a fence: an engine
#      module can take BOTH tables without writing either name. `export * from
#      './stepMetadata.js'` in the steps barrel is the most plausible shape of it - the barrel
#      already exists to re-export the pipeline's steps - and a star re-export is a reference to
#      every export, so rollup keeps STEP_PRESENTATION while plant #106's symbol arms stay GREEN
#      and the 2.9 kB comes back unannounced. None existed in the tree when this was planted.
#      Measured before landing with a cp backup and a cp restore (never the checkout family;
#      md5 0882db64d89137ab5a916d3a35945055 before and after): clean => 6 passed; planted =>
#      2 red (the wholesale re-export arm by name and the exact-readers arm), 4 passed;
#      restored byte-identical => 6 passed.
perl -0pi -e "s/import '\.\/resolveConfig\.js';/export * from '.\/stepMetadata.js';\nimport '.\/resolveConfig.js';/" src/generators/steps/index.js
check_caught "step-presentation/a barrel re-exports stepMetadata.js wholesale and the rail's words ride in unnamed" src/generators/steps/index.js "npx vitest run tests/lint/stepPresentationEngineFence.walker.test.js --no-file-parallelism" "no module in the engine trees RE-EXPORTS stepMetadata.js wholesale"

# 108. THE OTHER HALF OF THE SAME DOOR (review 12). A NAMESPACE IMPORT is the import-side twin
#      of #107 and it lands in the worker's own entry, which already imports this module for
#      `metaForStep` - so the regression is one extra line beside a line that belongs there.
#      The dynamic form `await import('./stepMetadata.js')` is refused by the same arm and is
#      the QUIETEST of the three: it splits rather than inlines, so it would not move the byte
#      ceiling at all, and a new worker lazy edge is its own byte decision (WORKER_LAZY_EDGES is
#      frozen at one row). Measured with a cp backup and a cp restore (md5
#      d95215a51793f8a3fdd6639ef9d2bc54 before and after): clean => 6 passed; planted => 2 red
#      (the namespace arm by name and the exact-readers arm), 4 passed; restored => 6 passed.
perl -0pi -e "s/import \{ metaForStep \} from '\.\.\/generators\/steps\/stepMetadata\.js';/import { metaForStep } from '..\/generators\/steps\/stepMetadata.js';\nimport * as stepMetaNamespace from '..\/generators\/steps\/stepMetadata.js';/" src/workers/generationRequest.js
check_caught "step-presentation/the worker entry takes stepMetadata.js as a namespace and every export is kept" src/workers/generationRequest.js "npx vitest run tests/lint/stepPresentationEngineFence.walker.test.js --no-file-parallelism" "no module in the engine trees takes stepMetadata.js as a NAMESPACE"

# 109. THE SPECIFIER IS NOT ALWAYS A QUOTED STRING (review 13). Plants #106-#108 are anchored on
#      a specifier in single or double quotes; a BACKTICK specifier with no substitution is the
#      same import and walks past all three matchers. Nothing else changes: the module is loaded
#      whole, the namespace holds every export, STEP_PRESENTATION survives. The perl program is
#      single-quoted so the backticks stay literal to the shell (\x27 is the apostrophe).
#      Measured with a cp backup and a cp restore (never the checkout family; md5
#      d95215a51793f8a3fdd6639ef9d2bc54 before and after): clean => 7 passed; planted => 2 red
#      (the namespace arm by name and the exact-readers arm), 5 passed; restored => 7 passed.
perl -0pi -e 's/import \{ metaForStep \} from \x27\.\.\/generators\/steps\/stepMetadata\.js\x27;/import { metaForStep } from \x27..\/generators\/steps\/stepMetadata.js\x27;\nconst stepMetaTpl = await import(`..\/generators\/steps\/stepMetadata.js`);/' src/workers/generationRequest.js
check_caught "step-presentation/a BACKTICK specifier walks past every quote-anchored matcher" src/workers/generationRequest.js "npx vitest run tests/lint/stepPresentationEngineFence.walker.test.js --no-file-parallelism" "no module in the engine trees takes stepMetadata.js as a NAMESPACE"

# 110. AND THE SHAPE NO GREP CAN READ (review 13). A COMPUTED specifier - here the path assembled
#      from two fragments and joined, so the module name never appears in the file at all - is the
#      one form that defeats every matcher in the fence by construction. ⭐ THE PROOF IS THAT THIS
#      PLANT REDS EXACTLY ONE ARM: the symbol, re-export and namespace arms all stay GREEN, which
#      is precisely the hole, and only the computed-specifier register sees it. That register is a
#      MEASUREMENT rather than a ban (the engine dirs carry 24 dynamic imports and zero computed
#      specifiers today), because no walker in src/ governs the shape and a fence may not invent
#      an estate-wide prohibition on its own.
#      Measured with a cp backup and a cp restore (md5 d95215a51793f8a3fdd6639ef9d2bc54 before and
#      after): clean => 7 passed; planted => 1 red, 6 passed; restored => 7 passed.
perl -0pi -e 's/import \{ metaForStep \} from \x27\.\.\/generators\/steps\/stepMetadata\.js\x27;/import { metaForStep } from \x27..\/generators\/steps\/stepMetadata.js\x27;\nconst stepMetaSpec = [\x27..\/generators\/steps\/step\x27, \x27Metadata.js\x27].join(\x27\x27);\nconst stepMetaAny = await import(stepMetaSpec);/' src/workers/generationRequest.js
check_caught "step-presentation/a COMPUTED specifier pulls the module in and no grep can say so" src/workers/generationRequest.js "npx vitest run tests/lint/stepPresentationEngineFence.walker.test.js --no-file-parallelism" "no dynamic import in the engine trees has a COMPUTED specifier"

# 111. THE PHONE CHROME FLOOR, AS A FACT ABOUT THE SOURCE. `dossierPhoneFloorAllViews` can only
#      measure a line once its own text reaches 45 characters, so whether a sub-12px size is a
#      violation is decided by the fixture seed's string lengths rather than by the source. The
#      census (tests/components/phoneChromeFloor.census.test.js) reads source instead and demands
#      every sub-floor `fontSize` literal pass through chromeFontSize/proseFontSize or carry a
#      written `// phone-floor:` ruling. SubstrateTab's BandPill is the plant target because its
#      7px pico step is the smallest in the dossier and the file holds exactly one wrapped pico
#      site, so the anchor is unambiguous. Measured before landing with a cp backup and a cp
#      restore (never the checkout family): clean => bare 0; planted => bare 1 naming
#      SubstrateTab.jsx:82; restored byte-identical by md5 => bare 0.
perl -0pi -e "s/fontSize: chromeFontSize\(FS\.pico, mobile\)/fontSize: FS.pico/" src/components/new/tabs/SubstrateTab.jsx
check_caught "phone-floor/a sub-floor size loses its helper and renders at its desktop step on a phone" src/components/new/tabs/SubstrateTab.jsx "npx vitest run tests/components/phoneChromeFloor.census.test.js --no-file-parallelism" "every sub-floor size passes through a helper or carries a written ruling"

# 112. THE IRREVERSIBLE READ TAKES THE RAW ROSTER (EM-B1k2). `advanceFactionDensity`'s tick-start
#      base is the roster `readFactionLifecycle` decides a PERMANENT dissolution from, and §810.4
#      R18 admits only irreversible causes. Reverting the one token to `asObject(item.settlement)`
#      hands the law the OFF-STAGE participation view again, so a house whose SOLE member is
#      merely SHELVED has its dissolution PROPOSED.
#      ⭐ WHY THE CONVICTION IS AT THE PRODUCTION AND NOT AT THE BEAT. EM-B1k's raw write base
#      still REFUSES that beat downstream (`stillEmpty` over `fresh`), so a plant judged on the
#      tick's output would read as MISSED while the defect was fully present — the habitat this
#      packet removed is precisely a proposal that survives because something else catches it.
#      A1 therefore wraps `readFactionLifecycle` itself and reads back the roster the mover chose
#      to hand it. A4 reds beside it through the same defect's second door (the `fresh` fallback,
#      where the confirmation re-reads the projection too), which is why the expected title pins
#      A1 by name rather than counting reds.
#      Measured with a cp backup and a cp restore (never the checkout family, because this tree is
#      shared and `git checkout --` would discard a lane's uncommitted work; md5
#      9e05e7e19eb149f46d39eaf307b68a22 before and after): clean => 5 passed; planted => 2 red (A1
#      by name and A4), 3 passed, title_matches=1; restored => 5 passed.
perl -0pi -e 's/asObject\(asObject\(item\.save\)\.settlement \|\| item\.settlement\)/asObject(item.settlement)/' src/domain/worldPulse/factionDensityKernel.js
check_caught "irreversible-raw-roster/the R18 law reads the participation view and proposes a dissolution" src/domain/worldPulse/factionDensityKernel.js "npx vitest run tests/domain/irreversibleRawRoster.contract.test.js --no-file-parallelism" "A1 — the dissolution is never PROPOSED: the law reads the raw roster, so a shelved sole member mints no reaction"

# 113. CITATION INTEGRITY. Land an UNTRACKED module under scripts/ carrying a
#      `<path>:<line>` address past the end of the file it names. The EOF arm must
#      convict it. The plant is untracked on purpose: the walker reads FROM DISK
#      rather than from the git index precisely so its own mutant is visible, and
#      an index-based walk would pass this sweep while seeing nothing. No existing
#      file is touched, so this variant needs no MUTATED_FILES row.
#      THE LINE NUMBER IS AN ARITHMETIC EXPANSION, not a literal, so that the
#      address is NOT written contiguously in THIS file: spelled out, it would be
#      a genuine past-EOF citation here and the gate would convict its own plant
#      text. The shell writes the resolved number into the planted module.
check_caught_planted "citations/past-EOF address planted in live code" \
  scripts/_mutsweepStaleCitation.mjs \
  "// The census roster is assembled in scripts/wiring-census.mjs:$((999999))." \
  "npx vitest run tests/lint/sourceCitationIntegrity.walker.test.js --no-file-parallelism"

# 114. THE PILL COPY LAW (X-42, the owner 2026-11-02: the ? pills "in simple direct
#      language", one or two sentences, "don't make it meta"). The Systems Health pill is
#      given an em dash, which tests/copy/sectionHelp.test.js forbids on every pill (no
#      figure, no dash, no meta word, at most two sentences); the copy test must red.
perl -0pi -e "s/viability and defense/viability — and defense/" src/copy/sectionHelp.js
check_caught "copy/section-help pill copy law" src/copy/sectionHelp.js "npx vitest run tests/copy/sectionHelp.test.js"

# 115. THE STAND-IN IS NOT A MILL (FOOD-2, the food base numbers). The grain-processor read is
#      swapped for a bare name match, so "Access to external mill" counts as a mill and lengthens
#      the stores by a quarter; tests/generators/foodBaseNumbers.test.js must red.
perl -0pi -e "s/const hasMill           = hasImportProcessor\(institutions \|\| \[\], 'grain', \{\}\);/const hasMill           = hasInst('mill');/" src/generators/foodGenerator.js
check_caught "food/the stand-in mill extends no stores" src/generators/foodGenerator.js "npx vitest run tests/generators/foodBaseNumbers.test.js --no-file-parallelism"

# 116. PRESERVED SOURCES LENGTHEN THE STORES BY A QUARTER EACH (FOOD-3, food diversity). The
#      quarter becomes a half; tests/generators/foodDiversity.test.js must red.
perl -0pi -e "s/Math\.min\(3, preservedSources\) \/ 4\)/Math.min(3, preservedSources) \/ 2)/" src/generators/foodGenerator.js
check_caught "food/preserved sources lengthen the stores by a quarter month each" src/generators/foodGenerator.js "npx vitest run tests/generators/foodDiversity.test.js --no-file-parallelism"

# 117. SURPLUS ONLY WHEN A PLACE GROWS MORE THAN IT EATS (FOOD-1, the food record). The record's
#      one surplus condition is loosened by two percent, so a metropolis one percent short is
#      called a surplus; tests/generators/foodRecord.test.js must red.
perl -0pi -e "s/growsMoreThanEats: need > 0 && input\.dailyProduction > need,/growsMoreThanEats: need > 0 \&\& input.dailyProduction > need * 0.98,/" src/generators/economy/foodBalance.js
check_caught "food/the record's surplus condition is grows-more-than-eats" src/generators/economy/foodBalance.js "npx vitest run tests/generators/foodRecord.test.js --no-file-parallelism"

# 118. THE CATALOGUE DECIDES WHAT IS A MARKET (SIZE-3, the small-place market). Any tagged
#      institution passes the market check, so "Subsistence farming" seats a market;
#      tests/generators/smallPlaceMarket.test.js must red.
perl -0pi -e "s/return tags\.includes\('market'\) \|\| \(tags\.includes/return tags.length > 0 || tags.includes('market') || (tags.includes/" src/generators/economy/viability.js
check_caught "size/the catalogue decides what is a market" src/generators/economy/viability.js "npx vitest run tests/generators/smallPlaceMarket.test.js --no-file-parallelism"

# 119-123. THE REVIEW-INTAKE LANE'S FIVE CURE PINS (lane/review-intake-2026-11-06; plants landed
#      2026-11-07 on lane/review-intake-plants-2026-11-07). Each plant is the inverse of its cure.
# 119. A GAP SAYS WHICH KIND (f8f0afe0f). An imported input is classed missing again, so the
#      "runs on imported" line is written as "lacks access"; gapSaysWhichKind must red.
perl -0pi -e "s/  \) return 'imported';\n  return 'missing';/  ) return 'missing';\n  return 'missing';/" src/generators/resourceGenerator.js
check_caught "review-intake/a gap says which kind" src/generators/resourceGenerator.js "npx vitest run tests/generators/gapSaysWhichKind.test.js --no-file-parallelism"

# 120. THE RECEIPT READS THE TRACE IT PERSISTED (67cafec07). The trace copy moves back AFTER the
#      receipt, so the receipt reports "No step trace was persisted" on a world that carries one.
perl -0pi -e 's/(  if \(Array\.isArray\(ctx\.simulationTrace\) && ctx\.simulationTrace\.length\) \{\n    settlement\.simulationTrace = ctx\.simulationTrace;\n  \}\n)(.*?      generationRepairs: ctx\.generationRepairs,\n    \},\n  \);\n)/$2$1/s' src/generators/steps/assembleSettlement.js
check_caught "review-intake/the receipt reads the trace it persisted" src/generators/steps/assembleSettlement.js "npx vitest run tests/generators/receiptReadsPersistedTrace.test.js --no-file-parallelism"

# 121. NO ROSTER CARRIES ONE SECRET OR ONE GOAL TWICE (9ae0609e4). The draw-site primitive stops
#      refusing what the roster holds, so the population draws repeat again over the 1,000 births.
perl -0pi -e 's/    if \(!held \|\| held\.size === 0\) return pool\[start\];/    if (true) return pool[start];/' src/generators/hookVariety.js
check_caught "review-intake/no roster carries one secret or one goal twice" src/generators/hookVariety.js "npx vitest run tests/generators/rosterDuplicateDraws.test.js --no-file-parallelism"

# 122. WATER IS READ FROM THE RECORD (9f7867088). The record's water rows stop counting as a
#      supply, so a hills town with Multiple water sources is told its Brewery lacks water.
perl -0pi -e 's/  const hasWater = native\.some\(\(inst\) => WATER_ROW_NAMES\.has\(nativeSemanticName\(inst\)\)\)\n/  const hasWater = false\n/' src/generators/economy/viability.js
check_caught "review-intake/water is read from the record" src/generators/economy/viability.js "npx vitest run tests/generators/waterDependencyFromRecord.test.js --no-file-parallelism"

# 123. A HOLDER CITATION RESOLVES BY SYMBOL (0d4731d98). The producer index stops emitting the
#      `path :: symbol` form, so the two symbol-cited holder rows resolve to nothing.
perl -0pi -e 's/      const bySymbol = write\.symbol \? `\$\{rel\} :: \$\{write\.symbol\}` : .{2};/      const bySymbol = "";/' scripts/wiring-census.mjs
check_caught "review-intake/a holder citation resolves by symbol" scripts/wiring-census.mjs "npx vitest run tests/lint/holderCitesBySymbol.test.js --no-file-parallelism"

# 124. THE LIBRARY ADVANCES NOTHING (LIBRARY-SIMPLE, 2026-11-10; the owner: "No longer does it
#      advance time."). The campaign folder reads the campaign advance again, so the Library is
#      one wire away from an advance the owner took out of it.
perl -0pi -e 's/(  const faithUnlocked = useStore\(resolveFaithUnlocked\);\n)/$1  const advanceCampaignWorld = useStore(s => s.advanceCampaignWorld);\n/' src/components/settlements/CampaignFolder.jsx
check_caught "library-simple/the Library reads no campaign advance" src/components/settlements/CampaignFolder.jsx "npx vitest run tests/lint/libraryAdvancesNothing.walker.test.js --no-file-parallelism" "the Library advances nothing (owner, 2026-11-10) > no Library file reaches a campaign advance"

# 125. THE FOUNDING IS TOLD ONCE, BY THE HISTORY (BAR5-WORLD (a), 2026-11-16). The road arm's origin row is put back
#      to the words the guard was written against ("Founded roadside, ..."), so the Overview founds the town again above a
#      History that names no road; tests/generators/bar5WorldLines.test.js must red (the pool arm by name, and the three
#      towns the detector fired in at the base). Measured in a scratch worktree (CLOSE-WALKERS, 2026-11-18, base 70e557d5b):
#      clean => 6 passed; planted => 2 red, 4 passed, title_matches=1; restored byte-identically => 6 passed.
perl -0pi -e "s/'It stands roadside, where the day is measured in traffic/'Founded roadside, where the day is measured in traffic/" src/generators/narrative/settlementOriginProse.js
check_caught "bar5-world/the road arm's origin row founds no town" src/generators/narrative/settlementOriginProse.js "npx vitest run tests/generators/bar5WorldLines.test.js --no-file-parallelism" "no row of the road arm founds the town; the row says where it stands"

# 126. FORTY TO SIXTY YEARS IS TWO GENERATIONS (BAR7-LINES low.generation, 2026-11-17). `yearBand`'s two-generations
#      reading is switched off, so forty-five years is "a generation old" again; tests/generators/bar7Lines.test.js must red.
#      Measured in a scratch worktree (CLOSE-WALKERS, 2026-11-18): clean => 7 passed; planted => 1 red, 6 passed,
#      title_matches=1; restored => 7 passed.
perl -0pi -e "s/return generation\.id === 'a_generation' && years >= 40 \?/return false ?/" src/domain/display/stateProse/generalStateProse.js
check_caught "bar7-lines/forty to sixty years is two generations" src/domain/display/stateProse/generalStateProse.js "npx vitest run tests/generators/bar7Lines.test.js --no-file-parallelism" "low.generation: forty to sixty years is two generations; the band keeps its id"

# 127. THE KILNS ARE ANSWERED BY A HOUSE THAT FIRES A KILN (BAR7-SCENES item 1, 8k.trade, 2026-11-17). The generic
#      `kilns` key reads every kiln-trade house again, so working Glassmakers answer "the kilns are lit" beside a short
#      Potter, Brickmaker and Charcoal burner; tests/generators/bar7Scenes.test.js must red. Measured in a scratch worktree
#      (CLOSE-WALKERS, 2026-11-18): clean => 14 passed; planted => 1 red, 13 passed, title_matches=1; restored => 14 passed.
perl -0pi -e "s/const answering = key === 'kilns' \? kilnHousesAnswering\(houses\) : houses;/const answering = houses;/" src/domain/facts/tradeAtWork.js
check_caught "bar7-scenes/the kilns are answered by a house that fires a kiln" src/domain/facts/tradeAtWork.js "npx vitest run tests/generators/bar7Scenes.test.js --no-file-parallelism" "rand-32's houses, planted: the Potter, the Brickmaker and the Charcoal burner all short beside working Glassmakers: no \"kilns are lit\""

# 128. A MAGIC ROW STANDS ONLY WHERE MAGIC WORKS (SECRETS-1, 2026-11-17). The dealer's world-law filter stops reading a
#      row's `magic` flag, so a world without magic is dealt magic rows; tests/generators/rareSecretsLaw.test.js must red.
#      Measured in a scratch worktree (CLOSE-WALKERS, 2026-11-18): clean => 22 passed; planted => 1 red, 21 passed,
#      title_matches=1; restored => 22 passed.
perl -0pi -e 's/const lawful = rows\.filter\(\(r\) => \(!r\.magic \|\| place\.magic\) && /const lawful = rows.filter((r) => /' src/generators/people/rareSecrets.js
check_caught "rare-secrets/a magic row stands only where magic works" src/generators/people/rareSecrets.js "npx vitest run tests/generators/rareSecretsLaw.test.js --no-file-parallelism" "a world without magic holds no magic row (planted, every row; and over a hundred seeds of a large roster)"

# 129. ONE HOUSE, ONE MATERIAL, ONE GAP LINE (BAR8-J-ROWS G1, 2026-11-17). Both strikes of the told goods at print are
#      reverted (`resourceGapLines`: the no-chain house's and the chained house's), so "No iron ore reaches the mine."
#      prints beside "The mine is worked out ..."; tests/generators/bar8Rows.test.js must red. Measured in a scratch worktree
#      (CLOSE-WALKERS, 2026-11-18): clean => 6 passed; planted => 3 red, 3 passed, title_matches=1; restored => 6 passed.
perl -0pi -e 's/const left = goods\.filter\(\(x\) => !told\.nouns\.has\(x\.noun\)\);/const left = goods;/; s/const left = nouns\.filter\(\(n\) => !told\.nouns\.has\(n\)\);/const left = nouns;/' src/domain/display/validationOnPage.js
check_caught "bar8-j-rows/one house, one material, one gap line" src/domain/display/validationOnPage.js "npx vitest run tests/generators/bar8Rows.test.js --no-file-parallelism" "no town prints the general line beside the story line of the same house; the story line still prints"

# 130. "NOBODY LOOKS HUNGRY" WANTS THE FOOD BAND SECURE OR BETTER (BAR8-SCENES item 7, 9g.food-soft, 2026-11-17). The
#      row's `food: >= secure` need is taken off, so a prosperous metropolis whose band is pressured is admitted it;
#      tests/generators/bar8Scenes.test.js must red. Measured in a scratch worktree (CLOSE-WALKERS, 2026-11-18):
#      clean => 25 passed; planted => 1 red, 24 passed, title_matches=1; restored => 25 passed.
perl -0pi -e 's/(nobody looks hungry\.\x27, )needs: \[\x27food: [^\x27]*secure\x27\], /$1/' src/data/arrivalProse.js
check_caught "bar8-scenes/nobody looks hungry wants the food band secure or better" src/data/arrivalProse.js "npx vitest run tests/generators/bar8Scenes.test.js --no-file-parallelism" "bar0-metropolis-calm-rand-29: a prosperous metropolis whose food band is pressured"

# 131. WHERE THE FISH IS BOUGHT IN, THE CATCH ROW IS ITS INLAND ALTERNATIVE (BAR8-FISH-ROWS, BR24, 2026-11-17). The
#      narratives step no longer calls `boughtFishRowsInPlace`, so a Fish market whose grounds are spent and whose fish is
#      bought in sells "Fresh fish retail ... the morning catch" again; tests/generators/bar8FishRows.test.js must red.
#      Measured in a scratch worktree (CLOSE-WALKERS, 2026-11-18): clean => 9 passed; planted => 4 red, 5 passed,
#      title_matches=1; restored => 9 passed.
perl -0pi -e 's/^  boughtFishRowsInPlace\(/  if (0) boughtFishRowsInPlace(/m' src/generators/steps/generateNarratives.js
check_caught "bar8-fish-rows/where the fish is bought in the catch row is its inland alternative" src/generators/steps/generateNarratives.js "npx vitest run tests/generators/bar8FishRows.test.js --no-file-parallelism" "BOUGHT: the fish bought in, the Fish market sells its \"Preserved fish\" with its own words, and no morning catch"


# 132. THE FISHED-OUT INCOME LINE ASKS THE FISH STORY FIRST (BAR8 J-INCOME-2 item 2, 11b, the sixth chair's point 54, 2026-11-17). The rites line
#      is put back where every fishery is fished out, so "rites keep the catch coming, and it is landed and sold here" prints
#      again; tests/generators/bar8Income.test.js must red.
#      Measured in a scratch worktree (LASTCLOSE-SIGN, 2026-11-19, the tree of 319d75ac1): clean => 10 passed; planted => 2 red, 8 passed,
#      title_matches=1; restored byte-identically => 10 passed.
perl -0pi -e 's/if \(f\.fisheryExhausted\) return bought\(\/\\bsalt\(\?:ed\)\? fish\\b\/i\) \? FISH_BOUGHT_LINE : \x27\x27;/if (f.fisheryExhausted) return FISH_RITES_LINE;/' src/generators/economy/incomeLineSiblings.js
check_caught "bar8-income/the fished-out income line asks the fish story first" src/generators/economy/incomeLineSiblings.js "npx vitest run tests/generators/bar8Income.test.js --no-file-parallelism" "a constructed record: bought in, the bought line; nothing bought, no sentence; a live fishery keeps its line"

# 133. "EMIR" IS THE ARABIC LORD OF ONE SEX (BAR8 K-PEOPLE 14g, BR14, C36170, point 50). The woman's title is put back to "Emir";
#      tests/generators/bar8People.test.js must red.
#      Measured in a scratch worktree (LASTCLOSE-SIGN, 2026-11-19, the tree of 319d75ac1): clean => 12 passed; planted => 1 red, 11 passed,
#      title_matches=1; restored byte-identically => 12 passed.
perl -0pi -e 's/\{ male: "Emir", female: "Emira" \}/{ male: "Emir", female: "Emir" }/' src/data/faceHonorifics.js
check_caught "bar8-people/the arabic lord of one sex" src/data/faceHonorifics.js "npx vitest run tests/generators/bar8People.test.js --no-file-parallelism" "a woman who holds the seat is Emira, a man Emir, on the resolver and on the card door"

# 134. A TIE LINE THAT HOLDS SOMEONE INSIDE DECLARES THE PRISON, EACH LINE ALONE (BAR8 PEOPLE-2 13b, point 58). The held friend's
#      description (C37891) loses its `needs: ['prison']`; tests/generators/bar8People2.test.js must red.
#      Measured in a scratch worktree (LASTCLOSE-SIGN, 2026-11-19, the tree of 319d75ac1): clean => 6 passed; planted => 1 red, 5 passed,
#      title_matches=1; restored byte-identically => 6 passed.
perl -0pi -e 's/ needs: \[\x27prison\x27\] \}, (\/\/ BAR8 K-PEOPLE \(13b, C37891\))/ }, $1/' src/data/people/handlerTieLines.js
check_caught "bar8-people-2/the held friend declares the prison" src/data/people/handlerTieLines.js "npx vitest run tests/generators/bar8People2.test.js --no-file-parallelism" "every line that holds someone inside declares \`prison\`; the three of them are found"

# 135. THE ELECTED REEVE ANSWERS TO A NOBLE ONLY WHERE ONE STANDS (BAR8-K-POWERS 14d, C44634, point 49). Every reeve takes the
#      "under noble oversight" line again; tests/generators/bar8Powers.test.js must red.
#      Measured in a scratch worktree (LASTCLOSE-SIGN, 2026-11-19, the tree of 319d75ac1): clean => 5 passed; planted => 1 red, 4 passed,
#      title_matches=1; restored byte-identically => 5 passed.
perl -0pi -e 's/\x27Elected Reeve\x27: noblePower > \(tier === \x27town\x27 && !hasNobleInst \? 10 : 5\) \|\| hasNobleInst \?/\x27Elected Reeve\x27: true ?/' src/generators/power/rulingStructure.js
check_caught "bar8-powers/the elected reeve answers to a noble only where one stands" src/generators/power/rulingStructure.js "npx vitest run tests/generators/bar8Powers.test.js --no-file-parallelism" "14d: the Elected Reeve answers to a noble only where one stands"

# 136. THE WATCH ON ITS ROUNDS BY DAY ONLY WHERE THE FORCE WALKS BY DAY (BAR8-K-WATCH 13e, C42053, point 48). The atom stops
#      reading the force's night-only text, so a night watch walks "most hours of the day" again; tests/generators/bar8Watch.test.js
#      must red.
#      Measured in a scratch worktree (LASTCLOSE-SIGN, 2026-11-19, the tree of 319d75ac1): clean => 10 passed; planted => 5 red, 5 passed,
#      title_matches=1; restored byte-identically => 10 passed.
perl -0pi -e 's/return houses\.some\(\(f\) => !nightOnlyText\(f\?\.desc\) && !mustersOnlyAtNeed\(f\?\.desc\)\);/return houses.some((f) => !mustersOnlyAtNeed(f?.desc));/' src/domain/facts/forceHours.js
check_caught "bar8-watch/the watch on its rounds by day only where the force walks by day" src/domain/facts/forceHours.js "npx vitest run tests/generators/bar8Watch.test.js --no-file-parallelism" "the atom \`force walks by day\` reads the force's own text (constructed rosters)"

# 137. A DEPENDENCY GOAL PRESUMES A SUPPLY ONLY OF A GOOD BROUGHT IN OR HAD (FAULTS-NEED item 2, 11e.wantBuy, point 61). The
#      refusal where the need list names the good is taken off, so "Buy {resource} at the market" is dealt beside "Needed, and
#      not brought in"; tests/generators/faultsNeed.test.js must red.
#      Measured in a scratch worktree (LASTCLOSE-SIGN, 2026-11-19, the tree of 319d75ac1): clean => 11 passed; planted => 1 red, 10 passed,
#      title_matches=1; restored byte-identically => 11 passed.
perl -0pi -e 's/\.map\(\(c\) => \(unmet \? \{ \.\.\.c, refused: true \} : c\)\)\);/.map((c) => c));/' src/generators/people/goals.js
check_caught "faults-need/a dependency goal presumes a supply only of a good brought in or had" src/generators/people/goals.js "npx vitest run tests/generators/faultsNeed.test.js --no-file-parallelism" "the towns of the sample: no card wants a supply of a good the page says is needed and not brought in; dependency goals still deal"

# 138. THE FISHMONGER TALKS OF THE BOATS AND THE CATCH ONLY WHERE A CATCH IS LANDED (FAULTS-PEOPLE FR5, point 62). The settle step
#      no longer prints the row's twin where its declaration refuses the row; tests/generators/faultsPeople.test.js must red.
#      Measured in a scratch worktree (LASTCLOSE-SIGN, 2026-11-19, the tree of 319d75ac1): clean => 9 passed; planted => 2 red, 7 passed,
#      title_matches=1; restored byte-identically => 9 passed.
perl -0pi -e 's/if \(twin && card\.presentation\?\.behaviour === /if (0 && twin && card.presentation?.behaviour === /' src/generators/people/poolMap.js
check_caught "faults-people/the fishmonger talks of the catch only where a catch is landed" src/generators/people/poolMap.js "npx vitest run tests/generators/faultsPeople.test.js --no-file-parallelism" "settleTitleLines on a constructed card: the twin in the slot where no catch is landed; the boats where it is"

# 139. THE FAIR OFFERS NO LUXURY THE NEED LIST SAYS IS NOT BROUGHT IN (FAULTS-ROWS FR3, point 65). The fair's first line drops
#      its `need not brought in: luxury` exclusion, so "Luxury goods available." prints beside "Needed, and not brought in:
#      luxury goods."; tests/generators/faultsRows.test.js must red.
#      Measured in a scratch worktree (LASTCLOSE-SIGN, 2026-11-19, the tree of 319d75ac1): clean => 15 passed; planted => 2 red, 13 passed,
#      title_matches=1; restored byte-identically => 15 passed.
perl -0pi -e 's/(\{ text: "Regional merchants\. Luxury goods available\.", excludes: Object\.freeze\(\[\x27crisis: under_siege\x27), \x27need not brought in: luxury\x27\]\)/$1])/' src/data/institutionDescVariants.js
check_caught "faults-rows/the fair offers no luxury the need list says is not brought in" src/data/institutionDescVariants.js "npx vitest run tests/generators/faultsRows.test.js --no-file-parallelism" "UNMET: the twin prints in the line's place, beside the page's own \"Needed, and not brought in\" luxury"

# 140. THE NAME SLOT CLAIMS NO FIELD (FAULTS-TOOLS item 1, the chair's ruling CL25, point 60). The matcher stops striking the name
#      slots, so "{settlement}" claims the record's `settlement` field again; tests/generators/faultsTools.test.js must red.
#      Measured in a scratch worktree (LASTCLOSE-SIGN, 2026-11-19, the tree of 319d75ac1): clean => 8 passed; planted => 3 red, 5 passed,
#      title_matches=1; restored byte-identically => 8 passed.
perl -0pi -e 's/const body = NAME_SLOTS\.reduce\(\(t, slot\) => t\.split\(`\{\$\{slot\}\}`\)\.join\(\x27 \x27\), String\(text \|\| \x27\x27\)\);/const body = String(text || \x27\x27);/' src/domain/prose/entryWalker.js
check_caught "faults-tools/the name slot claims no field" src/domain/prose/entryWalker.js "npx vitest run tests/generators/faultsTools.test.js --no-file-parallelism" "the NAME SLOT claims no field; a slot naming a field, and the bare word, still do"

# 141. THE HOLDING CELLS HOLD "PENDING TRIAL" ONLY WHERE A COURT SITS (FAULTS-WATCH item 7, FR22 (3), point 66). The twin
#      "Short-term detention until a fine is paid." is no longer written where no court sits; tests/generators/faultsWatch.test.js
#      must red.
#      Measured in a scratch worktree (LASTCLOSE-SIGN, 2026-11-19, the tree of 319d75ac1): clean => 26 passed; planted => 2 red, 24 passed,
#      title_matches=1; restored byte-identically => 26 passed.
perl -0pi -e 's/if \(svc\?\.name === \x27Holding cells\x27 && svc\.desc === HOLDING_CELLS_PENDING_TRIAL\) svc\.desc = HOLDING_CELLS_UNTIL_FINE;/if (0) svc.desc = HOLDING_CELLS_UNTIL_FINE;/' src/generators/servicesGenerator.js
check_caught "faults-watch/the holding cells hold pending trial only where a court sits" src/generators/servicesGenerator.js "npx vitest run tests/generators/faultsWatch.test.js --no-file-parallelism" "every town of the guard that holds the row: the twin exactly where no court sits, the original exactly where one does"

# 142. A CRISIS STAKE'S VERB TAKES ITS POWER'S NUMBER (NAMES-3 item 3, NAMES-4 brief 2; the seventh chair's CV1 and CV4). The
#      stakes' fill hands its power to the agreement form under the slot the four stakes no longer name, so every one of them
#      prints the singular verb for a plural power ("the Merchant Guilds is about to"); tests/data/powerNumberAgreement.test.js must red.
#      Measured in this checkout (NAMES-4, 2026-11-20): clean => 18 passed; planted => 1 red, 17 passed, title_matches=1;
#      restored byte-identically => 18 passed.
perl -0pi -e 's/fillAgreement\(effect\.stakes, \{ power: govFaction \}\)/fillAgreement(effect.stakes, { faction: govFaction })/' src/generators/npcGenerator.js
check_caught "names/a crisis stake's verb takes its power's number" src/generators/npcGenerator.js "npx vitest run tests/data/powerNumberAgreement.test.js --no-file-parallelism" "NAMES-4: the secrets as generateCrimeLevel deals them (its own \`{has}\`), in both numbers, differ only by number, the right way round"

# 143. THE F2 SAMPLE PAGES' FROZEN TOWNS NAME THEIR SEED (F2 SHOWN B2, the sixteenth chair's ruling of 2026-12-06). The thorp's
#      frozen record (the one the F2 sample pages render the proving ledger from) is re-labelled with another seed, so a record
#      no longer says which birth it froze; tests/design/organicLedgerTowns.test.jsx must red on the thorp's own test.
#      Measured in this checkout (DOSSIER-LOOK 4, 2026-12-06): clean => 4 passed; planted => 1 red, 3 passed, title_matches=1;
#      restored byte-identically => 4 passed.
perl -0pi -e 's/"seed":"look-thorp"/"seed":"look-thorp-planted"/' src/components/organic/samples/towns/thorp.ledger.json
check_caught "look-f2/a frozen sample town names the birth it froze" src/components/organic/samples/towns/thorp.ledger.json "npx vitest run tests/design/organicLedgerTowns.test.jsx --no-file-parallelism" "the thorp record exists, names its town and states, stays under its size bound, and still prints a page"

# 144. THE SECTION LIST IS READ FROM WHAT THE PAGE PRINTS (F3, law R2, DOSSIER-LOOK 5, 2026-12-06; re-aimed at the second
#      cut's code by DOSSIER-LOOK 6, the same day). The F3 sample's list is given an entry for the Shadow economy wherever an
#      Economics page does not print that section (the players' page withholds it), so a withheld section gets an entry with
#      no address; tests/design/organicSectionList.test.jsx must red on R2.
#      Measured in this checkout (DOSSIER-LOOK 6, 2026-12-06): clean => 12 passed; planted => 4 red (R1, R2, R3, R9), 8 passed,
#      the R2 title once; restored byte-identically (sha256) => 12 passed.
perl -0pi -e "s/const heads = entriesOf\\(columnHtml, names\\);/const heads = [...entriesOf(columnHtml, names), ...(tab !== 'economics' || columnHtml.includes('id=\"economics-shadow\"') ? [] : [{ id: 'economics-shadow', words: 'Shadow economy' }])];/" src/components/organic/samples/look/LookSectionList.jsx
check_caught "look-f3/the section list is read from what the page prints" src/components/organic/samples/look/LookSectionList.jsx "npx vitest run tests/design/organicSectionList.test.jsx --no-file-parallelism" "R2 · built from what the page prints: a withheld section has no entry and no id; every entry lands on an id printed once"

# 145. THE VOICE IS ONE DEVICE (ORDER 3, the chair, 2026-12-06). People's quote is indented again by a rule of its own tab's
#      sheet that does not name the voice (the card's line, then the voice); tests/design/organicVoice.test.jsx must red on
#      the arm that lets no rule but the voice's own sheet reach a quote. Measured in this checkout (DOSSIER-LOOK 5,
#      2026-12-06): clean => 4 passed; planted => 1 red, 3 passed, the title once; restored byte-identically => 4 passed.
perl -0pi -e 's/\z/.lk-people-line + div { margin-left: 1.5rem; }\n/' src/components/organic/samples/look/look-people.css
check_caught "look-voice/a card's quote is placed by its one sheet alone" src/components/organic/samples/look/look-people.css "npx vitest run tests/design/organicVoice.test.jsx --no-file-parallelism" "no rule but the voice's own sheet reaches a quote, its byline or its DM note (whatever its specificity)"

# 146. A BYLINE NEVER REPEATS ITS OWN CARD'S PERSON (UNIT 2, the voice's one amendment, the sixteenth chair, 2026-12-06).
#      People's card stops telling the voice whose card it is, so each person's own quote prints a byline that repeats the
#      name the card's head prints one line above it; tests/design/organicVoice.test.jsx must red on the byline arm.
#      Measured in this checkout (DOSSIER-LOOK 6, 2026-12-06): clean => 5 passed; planted => 1 red, 4 passed, the title once;
#      restored byte-identically (sha256) => 5 passed.
perl -0pi -e 's/ by=\{p\.voice\.by\} own=\{p\.name\} \/>/ by={p.voice.by} \/>/' src/components/organic/samples/look/LookPeople.jsx
check_caught "look-voice/a byline never repeats its own card's person" src/components/organic/samples/look/LookPeople.jsx "npx vitest run tests/design/organicVoice.test.jsx --no-file-parallelism" "a byline never names its own card's person; a quote spoken by anyone else keeps its byline"

# 147. ONE FORM FOR A LABEL (UNIT 5, the sixteenth chair's ruling, 2026-12-06). Institutions' "Connection" gets its colon
#      back (the owner's word keeps; only its colon went), so a capitals label on six look pages ends in a colon again;
#      tests/design/organicOneForm.test.jsx must red on the walk. Measured in this checkout (DOSSIER-LOOK 7, 2026-12-06):
#      clean => 1 passed; planted => 1 red (195 "Connection" labels end in a colon, the six Institutions pages), the
#      title once; restored byte-identically (sha256) => 1 passed.
perl -0pi -e 's/\.replace\(\/\\s\*:\\s\*\$\/, \x27\x27\) : null;/ : null;/' src/components/organic/samples/look/LookInstitutions.jsx
check_caught "look-one-form/no colon after a capitals label on a look page" src/components/organic/samples/look/LookInstitutions.jsx "npx vitest run tests/design/organicOneForm.test.jsx --no-file-parallelism" "every look page, every capitals label: none ends in a colon, none is followed by a colon run"

# 148. A CARD SAYS A THING ONCE, KIND 2 (UNIT 6, the sixteenth chair's word, 2026-12-06). People's Standing row stops
#      dropping the standing its card's head prints, so six cards say "first of …" twice; tests/design/organicOneForm.test.jsx
#      must red on KIND 2.
#      Measured in this checkout (DOSSIER-LOOK 7, 2026-12-06): clean => 4 passed; planted => 1 red, 3 passed, the title
#      once; restored byte-identically (sha256) => 4 passed.
perl -0pi -e 's/it\.label === \x27Standing\x27 && standing && /it.label === \x27Standing\x27 && false && /' src/components/organic/samples/look/LookPeople.jsx
check_caught "look-once/the standing row keeps only what the head does not print" src/components/organic/samples/look/LookPeople.jsx "npx vitest run tests/design/organicOneForm.test.jsx --no-file-parallelism" "KIND 2 · the head keeps its standing; the Standing row keeps only what the head does not print"

# 149. A CARD SAYS A THING ONCE, KIND 3. The Disposition row is dropped whatever it says, so a person whose Disposition
#      differs from their Temperament loses a fact; tests/design/organicOneForm.test.jsx must red on KIND 3 (the arm on a
#      person built in the test: no card on the sample pages differs).
#      Measured in this checkout (DOSSIER-LOOK 7, 2026-12-06): clean => 4 passed; planted => 1 red, 3 passed, the title
#      once; restored byte-identically (sha256) => 4 passed.
perl -0pi -e 's/text\(it\)\.toLowerCase\(\) === text\(temper\)\.toLowerCase\(\)/true/' src/components/organic/samples/look/LookPeople.jsx
check_caught "look-once/two traits print once only where they carry one word" src/components/organic/samples/look/LookPeople.jsx "npx vitest run tests/design/organicOneForm.test.jsx --no-file-parallelism" "KIND 3 · Temperament and Disposition with the same word print one row, \"Temperament\"; where they differ, both print"

# 150. A CARD SAYS A THING ONCE, KIND 4 (the twin). A flow card's Contributes line names its own card again ("Contributes
#      to Spellcasting Services, 3% of income" under the head "Spellcasting Services"); tests/design/organicOneForm.test.jsx
#      must red on KIND 4.
#      Measured in this checkout (DOSSIER-LOOK 7, 2026-12-06): clean => 4 passed; planted => 1 red, 3 passed, the title
#      once; restored byte-identically (sha256) => 4 passed.
perl -0pi -e 's/incomeDisplayName\(incomeEntry\) === shown\.label \? null :/false ? null :/' src/components/new/tabs/EconomicsTab.jsx
check_caught "look-once/a flow line never names its own card" src/components/new/tabs/EconomicsTab.jsx "npx vitest run tests/design/organicOneForm.test.jsx --no-file-parallelism" "KIND 4 · a flow line does not name its own card; a line naming another card's income keeps the name"

# 151. ONE FORM FOR A LABEL, THE TWIN'S CAMPAIGN FIELD LIST (the chair's ruling of 2026-12-06 on DOSSIER-LOOK 7's named
#      item). Live trade flow's "Inbound" gets its colon back; it prints on no look page, so tests/design/organicOneForm.test.jsx
#      must red on its source arm. Measured in this checkout (DOSSIER-LOOK 7, 2026-12-06): clean => 5 passed; planted =>
#      1 red, 4 passed, the title once; restored byte-identically (sha256) => 5 passed.
perl -0pi -e "s/\{ label: 'Inbound', value:/{ label: 'Inbound:', value:/" src/components/new/tabs/EconomicsTab.jsx
check_caught "look-one-form/the twin spells no label with a colon" src/components/new/tabs/EconomicsTab.jsx "npx vitest run tests/design/organicOneForm.test.jsx --no-file-parallelism" "the twin spells no label with a colon, its campaign-only field list included (it prints on no look page)"

# 152. THE LIST ON INSTITUTIONS TAKES ITS CATEGORY RUNS AND THE FABRIC'S LABEL (UNIT 7, the sixteenth chair's ruling (a) on
#      DOSSIER-LOOK 7's LOOK STOP 7, 2026-12-06). The fabric's first house loses its run's address, so the city's list
#      drops "The fabric of the place" and a fabric house falls under "Religious"; tests/design/organicSectionList.test.jsx
#      must red on R12. Measured in this checkout (DOSSIER-LOOK 7, 2026-12-06): clean => 13 passed; planted => 4 red (R1,
#      R9, R11, R12), 9 passed, the R12 title once; restored byte-identically (sha256) => 13 passed.
perl -0pi -e 's/return houses\.map\(\(h, i\) => \(label != null \? \(i === 0 \?/return houses.map((h, i) => (label != null ? (false ?/' src/components/organic/samples/look/LookInstitutions.jsx
check_caught "look-f3/the list on Institutions takes its runs and the fabric's label" src/components/organic/samples/look/LookInstitutions.jsx "npx vitest run tests/design/organicSectionList.test.jsx --no-file-parallelism" "R12 · Institutions lists its category runs in page order, then the fabric's own label; nothing new in the body; four categories and twelve houses"

# 153. THE MARK AT THE FOOT OF THE PAGE (SECTION LIST 3, unit 1, the sixteenth chair's ruling on LOOK STOP 4, 2026-12-06).
#      The line stops coming down within the last screen of scroll (it stays at the band's foot + 96 to the page's end), so a
#      section near the foot is never marked and the page's end does not mark the last entry; the one definition the page's
#      script carries (MARK_SOURCE) is what is planted; tests/design/organicSectionList.test.jsx must red on R13.
#      Measured in this checkout (DOSSIER-LOOK 8, 2026-12-06): see the manifest entry meta:look-f3-mark-foot.
perl -0pi -e 's/  if \(t > 0\) line \+= /  if (false) line += /' src/components/organic/samples/look/LookSectionList.jsx
check_caught "look-f3/the line comes down to the heads at the foot of the page" src/components/organic/samples/look/LookSectionList.jsx "npx vitest run tests/design/organicSectionList.test.jsx --no-file-parallelism" "R13 · the mark at the foot of the page: one pure function the page's script carries verbatim; laws (i) to (v) over made layouts"

# 154. A RUN PRINTS ITS CATEGORY ONCE (SECTION LIST 3, unit 2, the sixteenth chair's, for the owner's veto, 2026-12-06).
#      The F3 Institutions roll stops asking for it, so every house of a run prints its category again (the fabric's roll
#      still once); tests/design/organicSectionList.test.jsx must red on R14.
#      Measured in this checkout (DOSSIER-LOOK 8, 2026-12-06): see the manifest entry meta:look-f3-run-category-once.
perl -0pi -e 's/const rollRepeats = once \? repeatsOf/const rollRepeats = false ? repeatsOf/' src/components/organic/samples/look/LookInstitutions.jsx
check_caught "look-f3/a run prints its category once" src/components/organic/samples/look/LookInstitutions.jsx "npx vitest run tests/design/organicSectionList.test.jsx --no-file-parallelism" "R14 · a run prints its category once: the first house of a run prints it, the houses after it none; nothing else moves"
# 143. A GOOD THE GOODS PANEL EXCLUDES IS NOT SOLD ABROAD (TOGGLES (b), the fifteenth chair's ruling of 2026-12-05; B2 the join
#      debt). The economy no longer strikes the excluded good after the service exports and the finished-goods bonus join the
#      export lists; tests/generators/goodsExcludeHolds.test.js must red.
#      Measured in a scratch worktree (TOGGLES B2, 2026-12-05, over 82caecd145): clean => 4 passed; planted => 4 red,
#      title_matches=1; restored byte-identically => 4 passed.
perl -0pi -e 's/list\.splice\(0, list\.length, \.\.\.strikeExcludedGood\(list, key, val\)\);/list.splice(0, list.length, ...list);/' src/generators/economy/economicState.js
check_caught "toggles/a good the goods panel excludes is not sold abroad" src/generators/economy/economicState.js "npx vitest run tests/generators/goodsExcludeHolds.test.js --no-file-parallelism" "every birth"

# 144. A FILE MADE FOR PLAYERS IS MADE FROM THE SAME RECORD AS THE PLAYERS' PAGE AT REST (PLAYER-FILES, the fifteenth
#      chair's ruling of 2026-12-05). The Player Book's call to the end is dropped; tests/security/playerFilesAtRest.test.js
#      must red.
#      Measured in this checkout (PLAYER-FILES, 2026-12-05): clean => 6 passed; planted => 2 red, 4 passed,
#      title_matches=1; restored byte-identically => 6 passed.
perl -0pi -e 's/const projected = player \? playersRecordAtRest\(save\.settlement \|\| \{\}\) :/const projected = player ? (save.settlement || {}) :/' src/utils/generateWorldBook.js
check_caught "player-files/a file made for players is made from the same record as the players' page at rest" src/utils/generateWorldBook.js "npx vitest run tests/security/playerFilesAtRest.test.js --no-file-parallelism" "(a) the Player Book"

# 145. A FILE MADE FOR PLAYERS IS MADE FROM THE SAME RECORD AS THE PLAYERS' PAGE AT REST: ITS REALM FEED (PLAYER-FILES, the
#      fifteenth chair's ruling (B) of 2026-12-05). The house's display and label forms are no longer read;
#      tests/security/playerBookFeedAtRest.test.js must red.
#      Measured in a scratch worktree (PLAYER-FILES, 2026-12-05): clean => 5 passed; planted => 1 red, 4 passed,
#      title_matches=1; restored byte-identically => 5 passed.
perl -0pi -e 's/ \|\| namesForm\(line\)//' src/domain/display/playersFeedAtRest.js
check_caught "player-files/the realm feed of a file made for players reads every name form of a hidden house" src/domain/display/playersFeedAtRest.js "npx vitest run tests/security/playerBookFeedAtRest.test.js --no-file-parallelism" "the houses: every name form, any case, dropped whole in both places"

# 146. THE SCREEN'S PLAYER FACE READS THE REALM FEED AS A FILE MADE FOR PLAYERS DOES (SCREEN-FEED, the sixteenth chair's
#      seat of 2026-12-05). The Letter's call to the players' feed is dropped, so a players' letter reads the projected feed
#      as kept; tests/security/screenLetterFeedAtRest.test.jsx must red.
#      Measured in this checkout (SCREEN-FEED 2, 2026-12-06): clean => 4 passed; planted => 3 red, 1 passed,
#      title_matches=1; restored byte-identically => 4 passed.
perl -0pi -e 's/: playersFeedAtRest\(held\.filter\(\(e\) => e != null && typeof e === .object.\), Array\.isArray\(members\) \? members : \[\]\);/: held;/' src/domain/display/chroniclersLetter.js
check_caught "screen-feed/the screen's player face reads the realm feed as a file made for players does" src/domain/display/chroniclersLetter.js "npx vitest run tests/security/screenLetterFeedAtRest.test.jsx --no-file-parallelism" "a two-member campaign: a hidden house and a hidden power, absent on the player face, present on the DM face"

# 147. THE PLAYER EXPORT'S REALM SNAPSHOT READS THE FEED AS A FILE MADE FOR PLAYERS DOES (SCREEN-FEED, the sixteenth
#      chair's seat of 2026-12-05). The export's call to the players' feed is dropped, so the 'player' variant's chronicle
#      prints the snapshot's lines as kept; the realm-snapshot arm of tests/security/playerExportFeedAtRest.test.js must
#      red. The check names that arm alone (the file's whole-file arm is red on content outside the feed, owed by the
#      projection's cure, the chair's ruling of 2026-12-06).
#      Measured in this checkout (SCREEN-FEED 2, 2026-12-06): clean => 1 passed, 3 skipped; planted => 1 red, 3 skipped,
#      title_matches=1; restored byte-identically. The block moved into domain/display/playersChronicleAtRest.js, the one
#      function the export and the map share both call (SCREEN-FEED 3, 2026-12-06); the plant now drops the export's call
#      to it. Measured in this checkout: clean => 1 passed, 3 skipped; planted => 1 red, 3 skipped, title_matches=1;
#      restored byte-identically.
perl -0pi -e 's/  if \(!full\) realm\.snapshot = playersChronicleAtRest\(realm\.snapshot, members\);\n//' src/lib/worldExport.js
check_caught "screen-feed/the player export's realm snapshot reads the feed as a file made for players does" src/lib/worldExport.js "npx vitest run tests/security/playerExportFeedAtRest.test.js --no-file-parallelism -t snapshot.names" "real campaigns from births: the player export's realm snapshot names no hidden house and no hidden power; the owner's names each"

# 148. THE CHRONICLE A MAP SHARE PUBLISHES IS READ THROUGH THE PLAYERS' FEED OVER THE CAMPAIGN'S MEMBER RECORDS, AS THE
#      PLAYER EXPORT'S IS (SCREEN-FEED 3, the sixteenth chair's ruling of 2026-12-06, row A). The share's call to
#      domain/display/playersChronicleAtRest.js is dropped, so the snapshot a share publishes prints the serializer's lines
#      as kept; tests/security/mapShareFeedAtRest.test.jsx must red.
#      Measured in this checkout (SCREEN-FEED 3, 2026-12-06): clean => 3 passed; planted => 3 red, title_matches=1;
#      restored byte-identically => 3 passed.
perl -0pi -e 's/  return playersChronicleAtRest\(serializeWorldSnapshotPublic\(worldState, regionalGraph, list, sections\), list\);/  return serializeWorldSnapshotPublic(worldState, regionalGraph, list, sections);/' src/components/gallery/mapShareSnapshot.js
check_caught "screen-feed/the chronicle a map share publishes is read through the players' feed" src/components/gallery/mapShareSnapshot.js "npx vitest run tests/security/mapShareFeedAtRest.test.jsx --no-file-parallelism" "a hidden house and a hidden power: absent from the page a share publishes, present in the owner's snapshot"

# 149. THE PLAYERS' FEED TAKES THE REALM'S OWN FACTION ID (JOIN-DEBTS, the sixteenth chair's ruling of 2026-12-06: the id's
#      FORM split from its READS in domain/dossier/realmEntityWeb.js). The feed hands the form the power's `name` instead of
#      its own `faction`, so a hidden power's id is no longer the realm's and the feed keeps it;
#      tests/security/playersFeedFactionIdTwin.test.js arm (2) must red.
#      Measured by hand in a scratch tree with this perl line (JOIN-DEBTS, 2026-12-06): clean => 2 passed; planted =>
#      1 red (arm (2), the title below), 1 passed; restored byte-identically. Not yet run through check_caught itself.
perl -0pi -e 's/, row\.faction, index\)/, row.name, index)/' src/domain/display/playersFeedAtRest.js
check_caught "join-debts/the players' feed takes the realm's own faction id" src/domain/display/playersFeedAtRest.js "npx vitest run tests/security/playersFeedFactionIdTwin.test.js --no-file-parallelism" "(2) for every hidden power, the feed strips the helper's id from a list and empties a field that is it"

# 150. A STAMPED PLAYERS' PAGE STATES ITS INCOME MIX FROM THE SHARES IT PRINTS (FIGURES, the sixteenth chair's ruling SENTENCE
#      FOLLOWS THE FIGURE). The stamp's served record is taken before the players' figures are re-taken (the resting veil applied
#      to the public projection, without the re-take), so the income-mix rung reads the born shares where the page prints the
#      re-taken ones; tests/security/incomeMixFollowsPrintedShares.test.js must red.
#      Measured in this checkout (FIGURES 3, 2026-12-06, the tree of 1e1fcce499): clean => 1 passed; planted => 1 red (15 of 600
#      births named), title_matches=1; restored byte-identically.
perl -0pi -e 's/import \{ projectShareVeil, writeShareVeil \} from (\x27\.\.\/\.\.\/domain\/display\/galleryVeil\.js\x27);/import { projectShareVeil, writeShareVeil, applyVeil, resolveVeil, defaultVeilFor } from $1;/; s/servedRecord: publicDossier \? null : projectShareVeil\(toPublicSafe\(settlement\), writeShareVeil\(\{\}, \[\]\)\),/servedRecord: publicDossier ? null : applyVeil(toPublicSafe(settlement), resolveVeil(defaultVeilFor(toPublicSafe(settlement)), [])),/' src/components/new/publicProseCompose.js
check_caught "figures/the stamp's income mix follows the shares the page prints" src/components/new/publicProseCompose.js "npx vitest run tests/security/incomeMixFollowsPrintedShares.test.js --no-file-parallelism" "over 600 births: the stamp's income-mix rung is the rung of the leading share the page prints"

# 151. A ROSTER WHOSE POWERS CARRY NO FIGURE PRINTS WHAT AN EMPTY ROSTER PRINTS (FIGURES F1, the sixteenth chair's ruling NAME IT,
#      PIN IT). A row with no figure is given a default weight in the shares of the printed rows, so the roster prints rows and
#      shares; tests/security/figurelessRosterReadsEmpty.test.js must red.
#      Measured in this checkout (FIGURES 3, 2026-12-06, the tree of 1e1fcce499): clean => 3 passed; planted => 3 red, title_matches=1;
#      restored byte-identically. Re-anchored with unit 3 (a finite figure is read) and measured again there: the same.
perl -0pi -e 's/(    if \(typeof w !== \x27number\x27 \|\| !Number\.isFinite\(w\) \|\| w < 0\) return null;)/    if (w === undefined) { weights.push(1); continue; }\n$1/' src/domain/display/printedFigures.js
check_caught "figures/a figureless roster reads as empty" src/domain/display/printedFigures.js "npx vitest run tests/security/figurelessRosterReadsEmpty.test.js --no-file-parallelism" "(b) a born town with every figure removed: the unstamped page is byte for byte the empty roster's"

# 152. A PLAYERS' INCOME ROW AND POWER ROW CARRY NO FIGURE BUT THE SHARE THE PAGE PRINTS (FIGURES, the AMEND of 2026-12-06, unit 2).
#      The re-take keeps the figures a row was born with besides its printed share; tests/security/playersRowsCarryOnlyPrintedShare.test.js
#      must red.
#      Measured in this checkout (FIGURES 3, 2026-12-06, the cure on bdc9cb2705): clean => 2 passed; planted => 1 red, 1 passed,
#      title_matches=1; restored byte-identically.
perl -0pi -e 's/\n    for \(const born of bornFigures\) delete out\[born\];//' src/domain/display/printedFigures.js
check_caught "figures/a players' row carries no figure but its printed share" src/domain/display/printedFigures.js "npx vitest run tests/security/playersRowsCarryOnlyPrintedShare.test.js --no-file-parallelism" "every players' record the re-take returns, on every road: no income or power row carries a figure but its printed share"

# 153. A ROSTER WITH A FRACTIONAL FIGURE STILL PRINTS (FIGURES, the AMEND of 2026-12-06, unit 3). The shares of the printed rows
#      read only whole figures again, so a roster a campaign has left with a non-whole figure prints no power at all;
#      tests/security/fractionalRosterPrints.test.js must red.
#      Measured in this checkout (FIGURES 3, 2026-12-06, the cure on acb416271b): clean => 2 passed; planted => 2 red, title_matches=1;
#      restored byte-identically.
perl -0pi -e 's/(    if \(typeof w !== \x27number\x27 \|\| )!Number\.isFinite\(w\)( \|\| w < 0\) return null;)/$1!Number.isInteger(w)$2/' src/domain/display/printedFigures.js
check_caught "figures/a roster with a fractional figure still prints" src/domain/display/printedFigures.js "npx vitest run tests/security/fractionalRosterPrints.test.js --no-file-parallelism" "(b) campaigns advanced twelve months: every member's players' page prints its powers, whole shares summing to 100, and no stamped sentence says the seat has no rival while its page reads one"

# 154. THE SNAPSHOT A MAP SHARE MAKES PRINTS A MEMBER'S NAME WHERE A NAME BELONGS (SHARE, the sixteenth chair's seat,
#      unit 2). The share overlay's member view drops the save id, so every name lookup of the snapshot and of the
#      realm-arc digest falls back to the raw id; tests/security/mapShareSnapshotWithholds.test.jsx must red.
#      Measured in this checkout (SHARE, 2026-12-06): clean => 4 passed; planted => 2 red (the editor's arm and the
#      control); restored byte-identically => 4 passed.
perl -0pi -e 's/\.map\(s => \(\{ id: s\.id, name: s\.name, tier: s\.tier, settlement: s\.settlement \}\)\);/.map(s => ({ name: s.name, tier: s.tier, settlement: s.settlement }));/' src/components/map/MapShareEditorOverlay.jsx
check_caught "share/the snapshot a map share makes prints a member's name where a name belongs" src/components/map/MapShareEditorOverlay.jsx "npx vitest run tests/security/mapShareSnapshotWithholds.test.jsx --no-file-parallelism" "AS THE EDITOR MAKES IT: no section names a hidden power, a hidden house or a withheld title, and no name field prints a save id"

# 155. THE LIVING-WORLD PANEL OF A MAP SHARE PRINTS NO SAVE ID (SHARE 2, the sixteenth chair's seat, unit A). A public
#      channel's chip is titled with the channel's two raw ids again; tests/security/campaignPanelPrintsNoSaveId.test.jsx
#      must red. Measured in this checkout (SHARE 2, 2026-12-06): clean => 4 passed; planted => 3 red (no save id, the
#      chips by the ruling, the planted one-end and no-end chips); restored byte-identically => 4 passed.
perl -0pi -e 's/title=\{channelTitle\(c, held\)\}/title={`\$\{human(c?.type)\}: \$\{c?.from\} to \$\{c?.to\}`}/' src/components/gallery/CampaignStatePanel.jsx
check_caught "share/the living-world panel of a map share prints a name where the page holds one, and never a save id" src/components/gallery/CampaignStatePanel.jsx "npx vitest run tests/security/campaignPanelPrintsNoSaveId.test.jsx --no-file-parallelism" "NO SECTION PRINTS A SAVE ID: the party road and the gallery road (its header tabs pressed), on the snapshot as the editor makes it and as a row stored before the cure holds it"

# 156. EVERY SNAPSHOT THE MAP SHARE EDITOR CAN MAKE IS STORED (SHARE 2, the sixteenth chair's seat, unit B). The
#      chronicle's row is put back into the sections the editor offers; tests/security/mapShareStoredSections.test.jsx
#      (the twin pin: every offered key is stored by the chain's own check) must red. Measured in this checkout (SHARE 2,
#      2026-12-06): clean => 5 passed; planted => 4 red (at publish, at save, the persisted list, the twin pin);
#      restored byte-identically => 5 passed.
perl -0pi -e 's/(  \[\x27worldClock\x27, \x27World clock\x27, [^\n]*\n)/$1  [\x27chronicle\x27, \x27Chronicle\x27, \x27The headline log of what happened each tick across the realm.\x27],\n/' src/components/gallery/WorldSectionToggles.jsx
check_caught "share/every snapshot the map share editor can make is stored, at publish and at save" src/components/gallery/WorldSectionToggles.jsx "npx vitest run tests/security/mapShareStoredSections.test.jsx --no-file-parallelism" "THE TWIN PIN: every key the editor offers and every key the client admits is stored by the chain's own check, a snapshot holding that section alone"

# 157. A MAP SHARE'S PLAYERS' PAGES PRINT A SETTLEMENT BY A NAME THEY HOLD, OR NOT AT ALL, FOR ANY STORED ROW (SHARE 3,
#      the sixteenth chair's seat). The party link's player view prints the stored realm-arc digest raw again, past the
#      helper; tests/security/mapShareStoredRowNames.test.jsx must red. Measured in this checkout (SHARE 3, 2026-12-06):
#      see the lane's STATE, SHARE 3's plants; restored byte-identically => 11 passed.
perl -0pi -e 's/\{digest && <div style=\{\{ fontSize: FS\.sm, color: INK, fontStyle: \x27italic\x27, lineHeight: 1\.5 \}\}>\{digest\}<\/div>\}/{realmArcSummary && <div style={{ fontSize: FS.sm, color: INK, fontStyle: \x27italic\x27, lineHeight: 1.5 }}>{realmArcSummary}<\/div>}/' src/components/gallery/CampaignPlayerView.jsx
check_caught "share/a map share prints a settlement by a name its page holds, or not at all, for any stored row" src/components/gallery/CampaignPlayerView.jsx "npx vitest run tests/security/mapShareStoredRowNames.test.jsx --no-file-parallelism" "A ROW STORED BEFORE THE CURE: no save id on the party link or on the gallery (the card, the opened detail, its header tabs), the panel and the stored digest each place it is printed"

# SITE-DEFECTS A, P2. THE SIGN-IN FAMILY'S TYPED FIELDS DRAW THE HOUSE'S FOCUS MARK (the sixteenth chair's site-defects
#      lane A, 2026-12-06). The Input primitive's inline `outline: none` is put back, which beats the ring in
#      styles/a11y.css; tests/ui/authFieldFocusContract.test.jsx must red.
#      Measured in this checkout (SITE-DEFECTS A, 2026-12-06): clean => 2 passed; planted => 2 red, title_matches=1;
#      restored byte-identically => 2 passed.
perl -0pi -e "s/        background: swatch\.white,\n        boxSizing: 'border-box',\n      }}\n    \/>/        background: swatch.white, outline: 'none',\n        boxSizing: 'border-box',\n      }}\n    \/>/" src/components/auth/authUI.jsx
check_caught "site-defects-a/the sign-in family's typed fields leave the house focus ring in place" src/components/auth/authUI.jsx "npx vitest run tests/ui/authFieldFocusContract.test.jsx --no-file-parallelism" "the email field sets no inline outline of its own"

# SITE-DEFECTS A, P3. ONE LINK EACH WAY BETWEEN SIGN IN AND REGISTER, IN THE BODY'S INK, UNDERLINED (the sixteenth chair's
#      site-defects lane A, 2026-12-06). FooterLink goes back to GOLD with no underline;
#      tests/ui/authCrossLinkContract.test.jsx must red.
#      Measured in this checkout (SITE-DEFECTS A, 2026-12-06): clean => 3 passed; planted => 3 red, title_matches=1;
#      restored byte-identically => 3 passed.
perl -0pi -e "s/        color: 'inherit', fontWeight: 600, textDecoration: 'underline', fontFamily: sans,/        color: GOLD, fontWeight: 600, textDecoration: 'none', fontFamily: sans,/" src/components/auth/authUI.jsx
check_caught "site-defects-a/the sign-in and register cross-links are in the body ink and underlined" src/components/auth/authUI.jsx "npx vitest run tests/ui/authCrossLinkContract.test.jsx --no-file-parallelism" "a footer link takes the body ink and is underlined"

# SITE-DEFECTS A, P23. THE SIGN-IN FAMILY'S WAYS BACK TO SIGN IN ARE ONE SPELLING, IN SENTENCE CASE (the sixteenth chair's
#      site-defects lane A, 2026-12-06). /verify-email's refusal goes back to "Go to Sign In";
#      tests/ui/authLinkBackSpellingContract.test.jsx must red.
#      Measured in this checkout (SITE-DEFECTS A, 2026-12-06): clean => 3 passed; planted => 2 red, 1 passed,
#      title_matches=1; restored byte-identically => 3 passed.
perl -0pi -e "s/      goSignIn:   'Go to sign in',/      goSignIn:   'Go to Sign In',/" src/copy/en.js
check_caught "site-defects-a/the sign-in family's ways back to sign in are one sentence-case spelling" src/copy/en.js "npx vitest run tests/ui/authLinkBackSpellingContract.test.jsx --no-file-parallelism" "verify and confirm offer the same words on the same refusal"

# SITE-DEFECTS A, P7. THE CONFIRM-EMAIL HEADING FOLLOWS THE PAGE'S STATE (the sixteenth chair's site-defects lane A,
#      2026-12-06). The heading goes back to "Email confirmed" in every state;
#      tests/ui/confirmEmailHeadingContract.test.jsx must red.
#      Measured in this checkout (SITE-DEFECTS A, 2026-12-06): clean => 3 passed; planted => 2 red, 1 passed,
#      title_matches=1; restored byte-identically => 3 passed.
perl -0pi -e "s/title=\{confirmed \? t\('auth\.confirm\.title'\) : t\('auth\.verify\.title'\)\}/title={t('auth.confirm.title')}/" src/components/auth/ConfirmEmailPage.jsx
check_caught "site-defects-a/the confirm-email heading follows the page's state" src/components/auth/ConfirmEmailPage.jsx "npx vitest run tests/ui/confirmEmailHeadingContract.test.jsx --no-file-parallelism" "a link that could not be confirmed is not headed \"Email confirmed\""

# SITE-DEFECTS A, P6. THE PAGE AFTER CHECKOUT TITLES ITSELF BY ITS STATE (the sixteenth chair's site-defects lane A,
#      2026-12-06). The page no longer names its state to lib/seo.js, so the tab keeps the routing table's word;
#      tests/ui/checkoutTitleContract.test.jsx must red.
#      Measured in this checkout (SITE-DEFECTS A, 2026-12-06): clean => 2 passed; planted => 1 red, 1 passed, title_matches=1;
#      restored byte-identically => 2 passed.
perl -0pi -e "s/    setViewStateTitle\('dossier-success', stateTitle\);/    void stateTitle;/" src/components/SingleDossierSuccessPage.jsx
check_caught "site-defects-a/the page after checkout titles itself by its state" src/components/SingleDossierSuccessPage.jsx "npx vitest run tests/ui/checkoutTitleContract.test.jsx --no-file-parallelism" "a purchase that could not be verified is not titled complete"

# SITE-DEFECTS A, P9. ACCOUNT › DATA STATES EACH DEFAULT AS THE SWITCH HOLDS IT (the sixteenth chair's site-defects lane A,
#      2026-12-06). The research row says "It's on by default" again beside the switch v3 draws off;
#      tests/ui/privacyDefaultWordsContract.test.jsx must red.
#      Measured in this checkout (SITE-DEFECTS A, 2026-12-06): clean => 2 passed; planted => 2 red, title_matches=1;
#      restored byte-identically => 2 passed.
perl -0pi -e "s/It's off by default; you can turn it on or off here at any time\./It's on by default; you can turn it off here at any time./" src/components/PrivacySettings.jsx
check_caught "site-defects-a/account data states each default as the switch holds it" src/components/PrivacySettings.jsx "npx vitest run tests/ui/privacyDefaultWordsContract.test.jsx --no-file-parallelism" "research is off when untouched, and no line says it is on by default"

# SITE-DEFECTS A, P15. THE COMMAND PALETTE OFFERS NO PAGE A SIGNED-OUT VISITOR CANNOT OPEN (the sixteenth chair's
#      site-defects lane A, 2026-12-06). The palette stops reading the router's 'auth' guard;
#      tests/ui/paletteSignedOutContract.test.jsx must red.
#      Measured in this checkout (SITE-DEFECTS A, 2026-12-06): clean => 2 passed; planted => 1 red, 1 passed,
#      title_matches=1; restored byte-identically => 2 passed.
perl -0pi -e "s/    if \(r\.guard === 'auth' && !signedIn\) continue;\n//" src/components/CommandPalette.jsx
check_caught "site-defects-a/the command palette offers no page a signed-out visitor cannot open" src/components/CommandPalette.jsx "npx vitest run tests/ui/paletteSignedOutContract.test.jsx --no-file-parallelism" "a signed-out visitor is not offered Account"

# SITE-DEFECTS A, P27. THE STAFF-ONLY REFUSAL ENDS IN ONE LINK ONWARD (the sixteenth chair's site-defects lane A,
#      2026-12-06). The notice's link to Create is dropped, so it says whose page it is and stops;
#      tests/ui/staffRefusalOnwardContract.test.jsx must red.
#      Measured in this checkout (SITE-DEFECTS A, 2026-12-06): clean => 1 passed; planted => 1 red, title_matches=1;
#      restored byte-identically => 1 passed.
perl -0pi -e 's/\n        actions=\{\(\n.*?\n        \)\}//s' src/components/StaffOnlyPage.jsx
check_caught "site-defects-a/the staff-only refusal ends in one link onward" src/components/StaffOnlyPage.jsx "npx vitest run tests/ui/staffRefusalOnwardContract.test.jsx --no-file-parallelism" "it ends in one link onward, to Create, in the words the product prints"

# SITE-DEFECTS A, SECTION G. NO SIGN-IN FIELD REPEATS ITS LABEL AS ITS PLACEHOLDER (the sixteenth chair's site-defects
#      lane A, 2026-12-06). The email field's placeholder, "Email address" under the label "Email address", comes back;
#      tests/ui/authLabelPlaceholderContract.test.jsx must red.
#      Measured in this checkout (SITE-DEFECTS A, 2026-12-06): clean => 2 passed; planted => 2 red, title_matches=1;
#      restored byte-identically => 2 passed.
perl -0pi -e "s/<Input type=\"email\" label=\{t\('auth\.placeholder\.email'\)\} value=/<Input type=\"email\" label={t('auth.placeholder.email')} placeholder={t('auth.placeholder.email')} value=/" src/components/auth/AuthPanel.jsx
check_caught "site-defects-a/no sign-in field repeats its label as its placeholder" src/components/auth/AuthPanel.jsx "npx vitest run tests/ui/authLabelPlaceholderContract.test.jsx --no-file-parallelism" "the signin form names each field once"

# SITE-DEFECTS A, SECTION G. THE SIGN-IN FAMILY NAMES EACH MAILED LINK ONCE (the sixteenth chair's site-defects lane A,
#      2026-12-06). The recovery's close calls the reset link a "secure link" again (re-aimed 2026-12-14: the reset page's
#      subtitle it named left with the plain surface's S4);
#      tests/copy/authMailedLinkNames.test.js must red.
#      Measured in this checkout (SITE-DEFECTS A, 2026-12-06): clean => 2 passed; planted => 1 red, 1 passed,
#      title_matches=1; restored byte-identically => 2 passed.
perl -0pi -e "s/Check your email for a reset link\./Check your email for a secure link./" src/copy/en.js
check_caught "site-defects-a/the sign-in family names each mailed link once" src/copy/en.js "npx vitest run tests/copy/authMailedLinkNames.test.js --no-file-parallelism" "every \"<kind> link\" in the auth copy is one of the three names"

# SITE-DEFECTS A, SECTION G. THE ACCOUNT PAGE NAMES ITS SUBSCRIPTION SECTION ONE WAY (the sixteenth chair's site-defects
#      lane A, 2026-12-06). The section heading goes back to "Subscription & Credits" under the list's "Subscription";
#      tests/ui/accountSubscriptionNameContract.test.jsx must red.
#      Measured in this checkout (SITE-DEFECTS A, 2026-12-06): clean => 1 passed; planted => 1 red, title_matches=1;
#      restored byte-identically => 1 passed.
perl -0pi -e "s/    subscriptionHeading:   'Subscription',/    subscriptionHeading:   'Subscription & Credits',/" src/copy/en.js
check_caught "site-defects-a/the account page names its subscription section one way" src/copy/en.js "npx vitest run tests/ui/accountSubscriptionNameContract.test.jsx --no-file-parallelism" "its heading is the word the section list prints"

# SITE-DEFECTS A, P30. CREATE AND THE SIGN-IN FAMILY ARE TITLED BY THEIR OWN HEADINGS (the sixteenth chair's
#      site-defects lane A, 2026-12-06). Create goes back to the bare site name, and /confirm-email stops naming its
#      confirmed state to lib/seo.js; tests/ui/routeTitleContract.test.jsx must red on each. The manifest joins one
#      label per test file, so the sweep keeps the routing-table plant; the confirm-email plant's figures are in STATE-A.
#      Measured in this checkout (SITE-DEFECTS A2, 2026-12-06): see STATE-A.md's P30 row for both plants' figures.
perl -0pi -e "s/  if \(!r\) return SITE_NAME;/  if (!r || view === DEFAULT_VIEW) return SITE_NAME;/" src/lib/routes.js
check_caught "site-defects-a/create is titled by its own heading" src/lib/routes.js "npx vitest run tests/ui/routeTitleContract.test.jsx --no-file-parallelism" "the title is the heading Create prints"

# SITE-DEFECTS A, P30. THE ACCOUNT PAGE IS TITLED BY THE SECTION IT SHOWS (the sixteenth chair's site-defects
#      lane A, 2026-12-06). The page stops naming its section to lib/seo.js, so every section reads "Account" again;
#      tests/ui/accountSectionTitleContract.test.jsx must red.
#      Measured in this checkout (SITE-DEFECTS A2, 2026-12-06): see STATE-A.md's P30 row.
perl -0pi -e 's/signedIn \? `/false ? `/' src/components/AccountPage.jsx
check_caught "site-defects-a/the account page is titled by the section it shows" src/components/AccountPage.jsx "npx vitest run tests/ui/accountSectionTitleContract.test.jsx --no-file-parallelism" "two sections are not titled alike"

# SITE-DEFECTS A, P30. THE ROUTE'S ERROR BOX TITLES THE TAB (the sixteenth chair's site-defects lane A, 2026-12-06).
#      The box stops naming itself to lib/seo.js, so the tab keeps the route's own title over the error;
#      tests/components/routeErrorTitleContract.test.jsx must red.
#      Measured in this checkout (SITE-DEFECTS A2, 2026-12-06): see STATE-A.md's P30 row.
perl -0pi -e "s/\{ setViewStateTitle\(view, ROUTE_ERROR_HEADING\); return/{ void ROUTE_ERROR_HEADING; return/" src/App.jsx
check_caught "site-defects-a/the route's error box titles the tab" src/App.jsx "npx vitest run tests/components/routeErrorTitleContract.test.jsx --no-file-parallelism" "a page that could not be loaded is not titled as the page"

# SITE-DEFECTS A, NOTE 4. THE SIGN-UP QUESTION PICKERS LEAVE THE HOUSE FOCUS RING IN PLACE (the sixteenth chair's
#      site-defects lane A, 2026-12-06; P2's rule carried to the auth Select). The inline `outline: none` returns;
#      tests/ui/authSelectFocusContract.test.jsx must red.
#      Measured in this checkout (SITE-DEFECTS A2, 2026-12-06): see STATE-A.md's note-4 row.
perl -0pi -e "s/background: swatch\.white, color: INK,\n/background: swatch.white, color: INK, outline: 'none',\n/" src/components/auth/authUI.jsx
check_caught "site-defects-a/the sign-up question pickers leave the house focus ring in place" src/components/auth/authUI.jsx "npx vitest run tests/ui/authSelectFocusContract.test.jsx --no-file-parallelism" "each question picker takes focus with no inline outline of its own"

# 158. PRICING SELLS THE LIVING REALM AS THE CODE RUNS IT (SITE-DEFECTS C, P10, the sixteenth chair, 2026-12-06).
#      The old server claim is planted back into Pricing; tests/copy/livingWorldClaim.test.js must red.
#      Measured in this checkout (2026-12-06): clean => 3 passed; planted => 1 red, 2 passed, title_matches=1;
#      restored byte-identically => 3 passed.
perl -0pi -e 's/when you come back after a week or a season the time has passed/every month of simulation is a month of our servers doing it/' src/copy/pricingPage.js
check_caught "site-defects-c/P10 Pricing sells the living realm as the code runs it" src/copy/pricingPage.js "npx vitest run tests/copy/livingWorldClaim.test.js --no-file-parallelism" "Pricing says time has passed when you come back, and names no server"

# 159. LINKS ON TERMS AND PRIVACY ARE THE BODY INK, UNDERLINED (SITE-DEFECTS C, P1, the sixteenth chair, 2026-12-06).
#      The legal link loses its colour and draws in the browser blue again; tests/design/legalLinkInk.test.jsx must red.
#      Measured in this checkout (2026-12-06): clean => 4 passed; planted => 2 red, 2 passed, title_matches=1;
#      restored byte-identically => 4 passed.
perl -0pi -e 's/<a href=\{href\} style=\{\{ color: BODY, /<a href={href} style={{ /' src/components/legal/LegalPage.jsx
check_caught "site-defects-c/P1 links on Terms and Privacy are the body ink, underlined" src/components/legal/LegalPage.jsx "npx vitest run tests/design/legalLinkInk.test.jsx --no-file-parallelism" "Terms: every link draws in the body ink with an underline"

# 160. THE GALLERY SEARCH BOX COMES FIRST IN THE KEYBOARD ORDER (SITE-DEFECTS C, P11, the sixteenth chair, 2026-12-06).
#      The filter sidebar is written before the search strip again; tests/design/galleryFocusOrder.test.jsx must red.
#      Measured in this checkout (2026-12-06): clean => 4 passed; planted => 2 red, 2 passed, title_matches=1;
#      restored byte-identically => 4 passed.
# RE-KEYED (SITE-PAGE GALLERY 2, 2026-12-08): the list stands in the site grammar; the phone's filter fold is written
# before the search and sort (the find row's two lines swapped).
perl -0pi -e 's/(        <GalleryFindFields [^\n]*\/>\n)(        \{folded && <GallerySidebar form="phone" [^\n]*\n)/$2$1/s' src/components/gallery/GalleryList.jsx
check_caught "site-defects-c/P11 the Gallery search box comes first in the keyboard order" src/components/gallery/GalleryList.jsx "npx vitest run tests/design/galleryFocusOrder.test.jsx --no-file-parallelism" "GalleryList.jsx: the search strip is written before the filter sidebar"

# 161. A GALLERY FILTER CHIP NAMES A VALUE AS CREATE NAMES IT (SITE-DEFECTS C, P12, the sixteenth chair, 2026-12-06).
#      The Rolling Hills chip reads Hills again; tests/design/galleryFilterNames.census.test.jsx must red.
#      Measured in this checkout (2026-12-06): clean => 2 passed; planted => 1 red, 1 passed, title_matches=1;
#      restored byte-identically => 2 passed.
perl -0pi -e 's/  hills: \x27Rolling Hills\x27,/  hills: \x27Hills\x27,/' src/components/gallery/galleryUtils.js
check_caught "site-defects-c/P12 a Gallery filter chip names a value as Create names it" src/components/gallery/galleryUtils.js "npx vitest run tests/design/galleryFilterNames.census.test.jsx --no-file-parallelism" "every Terrain chip reads Create’s word for the same terrain"

# 162. THE COMPENDIUM HUB LAYS TWO COLUMNS ON A PHONE (SITE-DEFECTS C, P18, the sixteenth chair, 2026-12-06).
#      The phone branch is dropped, so three 100 px columns return at 390; tests/design/compendiumHubPhone.test.jsx must red.
#      Measured in this checkout (2026-12-06): clean => 1 passed; planted => 1 red, title_matches=1;
#      restored byte-identically => 1 passed.
perl -0pi -e 's/gridTemplateColumns: mobile \? \x27repeat\(2, minmax\(0, 1fr\)\)\x27 : /gridTemplateColumns: /' src/components/compendium/CompendiumDashboard.jsx
check_caught "site-defects-c/P18 the Compendium hub lays two columns on a phone" src/components/compendium/CompendiumDashboard.jsx "npx vitest run tests/design/compendiumHubPhone.test.jsx --no-file-parallelism" "lays the twelve drawers in two columns at phone width"

# 163. A TIER ENTRY LANDS ON ITS OWN ROW (SITE-DEFECTS C, P19, the sixteenth chair, 2026-12-06).
#      The tier entries anchor to the section head again; tests/design/compendiumTierEntryAnchor.test.jsx must red.
#      Measured in this checkout (2026-12-06): clean => 2 passed; planted => 2 red, title_matches=1;
#      restored byte-identically => 2 passed.
perl -0pi -e 's/anchor: \x60tier-\$\{t\.id\}\x60,/anchor: \x27tiers\x27,/' src/domain/compendium/searchIndex.js
check_caught "site-defects-c/P19 a tier entry lands on its own row" src/domain/compendium/searchIndex.js "npx vitest run tests/design/compendiumTierEntryAnchor.test.jsx --no-file-parallelism" "the Village entry is the Village row, not the table"

# 164. THE GALLERY GIVES A POPULATION IN ONE FORM AND COUNTS VOTES IN WORDS (SITE-DEFECTS C, P24, the sixteenth chair,
#      2026-12-06). The population label falls back to the short 2.4k form; tests/design/galleryCountWords.test.jsx must red.
#      Measured in this checkout (2026-12-06): clean => 3 passed; planted => 2 red, 1 passed, title_matches=1;
#      restored byte-identically => 3 passed.
perl -0pi -e 's/  return \x60\$\{formatCount\(value\)\} pop\.\x60;/  return \x60\${formatNumber(value)} pop\x60;/' src/components/gallery/galleryUtils.js
check_caught "site-defects-c/P24 the Gallery gives a population in one form and counts votes in words" src/components/gallery/galleryUtils.js "npx vitest run tests/design/galleryCountWords.test.jsx --no-file-parallelism" "a card gives the population in the dossier’s one form"

# 165. A GALLERY HUB READS BACK TO GALLERY WITH NO ARROW SIGN (SITE-DEFECTS C, P34, the sixteenth chair, 2026-12-06).
#      The hub link back reads its old arrow and wording again; tests/design/galleryHubBackLink.test.jsx must red.
#      Measured in this checkout (2026-12-06): clean => 1 passed; planted => 1 red, title_matches=1;
#      restored byte-identically => 1 passed.
#      RE-AIMED (SITE-PAGE GALLERY 10, 2026-12-15, the hubs' form): the way back is now a plain link above the title; the
#      plant writes the old wording into that link. Measured: clean => 1 passed; planted => 1 red; restored => 1 passed.
perl -0pi -e 's/\{t\(\x27gallery\.backToList\x27\)\}<\/a>/← Full gallery<\/a>/' src/components/gallery/GalleryHubPage.jsx
check_caught "site-defects-c/P34 a Gallery hub reads Back to gallery with no arrow sign" src/components/gallery/GalleryHubPage.jsx "npx vitest run tests/design/galleryHubBackLink.test.jsx --no-file-parallelism" "reads \"Back to gallery\", as the dossier does, with no arrow sign"

# 166. EACH COMPENDIUM SEARCH BOX SAYS WHAT IT SEARCHES (SITE-DEFECTS C, P35, the sixteenth chair, 2026-12-06).
#      The section page box reads Search... again; tests/design/compendiumSearchWords.test.jsx must red.
#      Measured in this checkout (2026-12-06): clean => 2 passed; planted => 1 red, 1 passed, title_matches=1;
#      restored byte-identically => 2 passed.
perl -0pi -e 's/searchBar\(\x27Search this section\x27, \x27Search this section\x27\)/searchBar(\x27Search catalog\x27, \x27Search...\x27)/' src/components/CompendiumPanel.jsx
check_caught "site-defects-c/P35 each Compendium search box says what it searches" src/components/CompendiumPanel.jsx "npx vitest run tests/design/compendiumSearchWords.test.jsx --no-file-parallelism" "a section page’s box reads \"Search this section\", its name and its words alike"

# 167. ONE NAME FOR ONE COVENANT (SITE-DEFECTS C, P36, the sixteenth chair, 2026-12-06).
#      The Hall heads its clauses The covenant again; tests/design/covenantNames.census.test.jsx must red.
#      Measured in this checkout (2026-12-06): clean => 3 passed; planted => 1 red, 2 passed, title_matches=1;
#      restored byte-identically => 3 passed.
perl -0pi -e 's/        The Founders’ Covenant\n      <\/h2>/        The covenant\n      <\/h2>/' src/components/founders/HallCovenant.jsx
check_caught "site-defects-c/P36 one name for one covenant" src/components/founders/HallCovenant.jsx "npx vitest run tests/design/covenantNames.census.test.jsx --no-file-parallelism" "the Hall’s clauses are \"The Founders’ Covenant\""

# 168. THE COMPENDIUM SAYS THORPE (SITE-DEFECTS C, P38, the sixteenth chair, 2026-12-06).
#      The tier entry prints the artifact label again; tests/design/compendiumTierWord.test.jsx must red.
#      Measured in this checkout (2026-12-06): clean => 3 passed; planted => 1 red, 2 passed, title_matches=1;
#      restored byte-identically => 3 passed.
perl -0pi -e 's/term: TIER_WORD\[t\.id\] \|\| t\.label, category: \x27Tier\x27/term: t.label, category: \x27Tier\x27/' src/domain/compendium/searchIndex.js
check_caught "site-defects-c/P38 the Compendium says Thorpe" src/domain/compendium/searchIndex.js "npx vitest run tests/design/compendiumTierWord.test.jsx --no-file-parallelism" "the tier entry reads \"Thorpe\" at its unchanged address"

# 169. THE SITE GRAMMAR'S SHEET BREAKS NONE OF ITS LAWS (SITE-GROUND 4, unit 3, the seventeenth chair, 2026-12-08).
#      A rounded corner is planted on the grammar's sheet; tests/design/siteGrammarSheet.test.js must red.
#      Measured in this checkout (2026-12-08): clean => 14 passed; planted => 2 red, 12 passed, title_matches=1;
#      restored byte-identically => 14 passed.
perl -0pi -e 's/\z/\n.sg .sg-sheet { border-radius: 4px; }\n/' src/styles/siteGrammar.css
check_caught "site-ground/S4 the site grammar's sheet breaks none of its laws" src/styles/siteGrammar.css "npx vitest run tests/design/siteGrammarSheet.test.js --no-file-parallelism" "breaks none of the sheet's laws"
# 169. EVERY SECTION OF ABOUT STANDS UNDER THE GRAMMAR'S RULE (SITE-PAGE ABOUT, the seventeenth chair, 2026-12-08).
#      The rule before each band is dropped; tests/design/aboutGrammar.test.jsx must red (arm (c)).
#      Measured in this checkout (2026-12-08): clean => 5 passed; planted => 1 red, 4 passed;
#      restored byte-identically (sha256) => 5 passed.
perl -0pi -e 's/\{!first && <hr className="sg-rule" \/>\}//' src/components/howto/AboutManifesto.jsx
check_caught "site-page-about every section of About stands under the grammar rule" src/components/howto/AboutManifesto.jsx "npx vitest run tests/design/aboutGrammar.test.jsx --no-file-parallelism" "the two drawings stand as plates"

# 170. EACH STATE OF THE ROADMAP STANDS UNDER THE GRAMMAR'S RULE (SITE-PAGE ABOUT, the seventeenth chair, 2026-12-08).
#      The rule before each state's section is dropped; tests/design/roadmapGrammar.test.jsx must red (arm (c)).
#      Measured in this checkout (2026-12-08): clean => 4 passed; planted => 1 red, 3 passed;
#      restored byte-identically (sha256) => 4 passed.
perl -0pi -e 's/            <hr className="sg-rule" \/>\n            <section/            <section/' src/components/howto/RoadmapPage.jsx
check_caught "site-page-about each state of the Roadmap stands under the grammar rule" src/components/howto/RoadmapPage.jsx "npx vitest run tests/design/roadmapGrammar.test.jsx --no-file-parallelism" "each state is a section under the rule"
# 169. WORDS-BUILD C'S RULED ROWS STAND IN THE SOURCE (WORDS-BUILD C3, the seventeenth chair, 2026-12-08).
#      RULED-7 S6: the reactivation refusal drops its "Try again." and reads its old line again;
#      tests/copy/wordsBuildC.pins.test.js must red on that row.
#      Measured in this checkout (WORDS-BUILD C3, 2026-12-08): clean => 169 passed; planted => 1 red, 168 passed,
#      title_matches=1; restored byte-identically => 169 passed.
perl -0pi -e "s/    reactivateFail:      'That settlement was not reactivated\. Try again\.',/    reactivateFail:      'That settlement could not be reactivated. Try again.',/" src/copy/en.js
check_caught "words-build-c/RULED-7 S6 the reactivation refusal says Try again" src/copy/en.js "npx vitest run tests/copy/wordsBuildC.pins.test.js --no-file-parallelism" "RULED-7 S6: src/copy/en.js"

# 171. THE STYLE GUIDE SAYS WHAT THE CODE HOLDS (docs/BRAND_AND_STYLE.md, 2026-12-24).
#      The title of a page grows by one pixel; tests/docs/brandAndStyle.test.js must red, since the guide says 32 px.
#      Measured in this checkout (2026-12-24): clean => 10 passed; planted => 1 red, 9 passed; restored => 10 passed.
perl -0pi -e 's/font-size: 32px/font-size: 33px/' src/styles/siteGrammar.css
check_caught "docs/the style guide says what the code holds" src/styles/siteGrammar.css "npx vitest run tests/docs/brandAndStyle.test.js --no-file-parallelism" "quotes rules that stand in the files it names"

echo ""
echo "── Mutation sweep results ──────────────────────────────"
for r in "${results[@]}"; do echo "  $r"; done
echo "────────────────────────────────────────────────────────"
echo "  CAUGHT: $PASS    CLEAR: $CLEAR    MISSED/BROKEN: $FAIL"
# Leftover check. Scoped to MUTATED_FILES (so it can never drift from the areas
# above — the old hand-kept directory list omitted tests/ and scripts/, where five
# areas mutate) plus a tree-wide sweep for surviving PLANTED probes and .bak
# rescue copies, every one of which carries a mutsweep marker in its path.
leftover_mutations="$(git status --porcelain -- "${MUTATED_FILES[@]}" 2>/dev/null)"
leftover_plants="$(git status --porcelain --untracked-files=all 2>/dev/null | grep -Ei 'mutsweep|mutation_sweep' || true)"
if [ -n "$leftover_mutations$leftover_plants" ]; then
  echo "  WARNING: tree not clean after sweep:"
  [ -n "$leftover_mutations" ] && echo "$leftover_mutations"
  [ -n "$leftover_plants" ] && echo "$leftover_plants"
fi
if [ "$FAIL" -eq 0 ]; then echo "  spine holds: every injected regression was caught and every negative control stayed clear."; else echo "  SPINE GAP: $FAIL regression(s) slipped past the gate or the gate is broken."; fi
exit "$FAIL"
