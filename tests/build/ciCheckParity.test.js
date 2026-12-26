/**
 * tests/build/ciCheckParity.test.js — `npm run check` ↔ parallel CI parity.
 *
 * The local gate (`npm run check`) is fail-fast. CI fans the same evidence into
 * independent validation/type/lint/test/build jobs and joins them behind the one
 * required `check` aggregate. The duplication remains machine-pinned here.
 *
 * This pins the parity in BOTH directions for the steps the two surfaces share:
 *   - every `npm run <step>` in the local chain appears in exactly one gate group;
 *   - every group step is in the local chain;
 *   - the required aggregate needs every group and runs even after a failed need.
 * Adding a step to one surface without the other turns this RED.
 *
 * Other CI-only jobs remain outside this parity surface.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { checkStepsFromPackage } from '../../scripts/implementation-gate.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const GATE_JOB_IDS = [
  'check-validation',
  'check-types',
  'check-lint',
  'check-tests',
  'check-build',
];

/** The `npm run <step>` step names chained in the package.json `check` script. */
function checkScriptSteps() {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  return checkStepsFromPackage(pkg);
}

/**
 * Slice ci.yml down to the body of ONE top-level job by name.
 *
 * We parse the YAML with targeted string scanning rather than importing a YAML
 * package: `yaml` is not a declared dependency, so importing it made this
 * load-bearing parity test depend on an undeclared module (it happened to
 * resolve transitively). We only need the `run:` lines of the `check` job's
 * steps, which is cheap to extract by hand.
 *
 * Jobs are the 2-space-indented keys under `jobs:` (e.g. `  check:`). A job's
 * body runs from its header line until the next line indented ≤ 2 spaces that
 * isn't blank/comment — i.e. the next job header. This isolates the `check`
 * job from the sibling `e2e` / `deno-tests` / `redeploy` jobs so their commands
 * never bleed into the parity check.
 */
function jobBody(yaml, jobName) {
  const lines = yaml.split('\n');
  const headerIdx = lines.findIndex((l) => (
    new RegExp(`^  ${jobName}:\\s*(?:#.*)?$`).test(l)
  ));
  if (headerIdx === -1) return null;
  const body = [];
  for (let i = headerIdx + 1; i < lines.length; i += 1) {
    const line = lines[i];
    // A non-blank line indented by 2 spaces or fewer starts the next job.
    if (line.trim() !== '' && /^ {0,2}\S/.test(line)) break;
    body.push(line);
  }
  return body.join('\n');
}

/** Extract only executable `run:` values, including YAML block scalars. */
function runCommands(job) {
  if (typeof job !== 'string') return [];
  const lines = job.split('\n');
  const commands = [];
  for (let index = 0; index < lines.length; index += 1) {
    const match = /^(\s*)(?:-\s*)?run:\s*(.*?)\s*$/.exec(lines[index]);
    if (!match) continue;
    const value = match[2];
    if (!/^[|>][+-]?$/.test(value)) {
      commands.push(value);
      continue;
    }

    const parentIndent = match[1].length;
    const block = [];
    let cursor = index + 1;
    for (; cursor < lines.length; cursor += 1) {
      const line = lines[cursor];
      const indentation = line.match(/^ */)[0].length;
      if (line.trim() && indentation <= parentIndent) break;
      block.push(line.trimStart());
    }
    commands.push(block.join('\n'));
    index = cursor - 1;
  }
  return commands;
}

/** Read unconditional npm-run segments from actual shell command bodies. */
function npmRunStepsFromJob(job) {
  const names = [];
  for (const command of runCommands(job)) {
    const runnable = command
      .split('\n')
      .map((line) => (/^\s*#/.test(line) ? '' : line.replace(/\s+#.*$/, '')))
      .join('\n');
    for (const match of runnable.matchAll(
      /(?:^|&&|;|\n)\s*npm run ([A-Za-z0-9:_-]+)(?=\s|$)/g,
    )) names.push(match[1]);
  }
  return names;
}

/** Direct phase commands bypass package-script ownership and are never allowed in gate jobs. */
function directGateCommandsFromJob(job) {
  const escapes = [];
  for (const command of runCommands(job)) {
    const runnable = command
      .split('\n')
      .map((line) => (/^\s*#/.test(line) ? '' : line.replace(/\s+#.*$/, '')))
      .join('\n');
    for (const segment of runnable.split(/&&|\|\||;|\n|\|/)) {
      const direct = segment.trim();
      if (
        /^(?:(?:npx|npm\s+exec)\s+)?vitest\b/.test(direct)
        || /^(?:(?:npx|npm\s+exec)\s+)?vite\s+build\b/.test(direct)
        || /^node\s+scripts\/check-test-ratchet\.mjs\b/.test(direct)
      ) escapes.push(direct);
    }
  }
  return escapes;
}

/**
 * ── THE ENFORCEMENT DIMENSION ────────────────────────────────────────────────────
 * ⛔ WHY PARITY ALONE IS NOT COVERAGE. `npmRunStepsFromJob` reads the step TOKEN out
 * of a run body, so `npm run lint || true` still yields `lint` and parity holds
 * perfectly while enforcement is gone: the step runs, fails, and the job goes green.
 * `directGateCommandsFromJob` cannot see it either — it looks for raw runners, and it
 * SPLITS on `||`, so the escape hatch is discarded as a delimiter before anything is
 * matched. A CI gate can therefore be silently disarmed without moving either
 * existing assertion.
 *
 * This scan reads the three shapes that disarm a step while leaving its token in
 * place: `|| true`, `; true`, and a step-level `continue-on-error: true`. The
 * presence dimension above is untouched — the two are orthogonal and both are
 * needed.
 *
 * @param {string} job a job body from `jobBody`
 * @returns {string[]} one row per escape, quoting the offending text
 */
/**
 * ⚠ SCOPED TO GATE STEPS, AND THE NARROWING IS MEASURED RATHER THAN ASSUMED. The
 * first spelling of this scan read the WHOLE job and convicted ci.yml immediately —
 * on `continue-on-error: true` over the step
 *
 *     - name: Audit dev dependencies (non-blocking visibility)
 *       run: npm audit --audit-level=high
 *
 * which is not a gate step at all. `npm audit` and `npm ci` are deliberately outside
 * the parity surface (the comment on `ciCheckJobSteps` says so), and a dev-dependency
 * audit that is non-blocking BY NAME is the intended shape, not a disarmed gate. So
 * the scan is scoped to steps whose own command is an `npm run <step>` — never
 * silenced by an allowlist keyed on job or step name, which would have hidden the
 * next real instance too.
 */
function enforcementEscapesFromJob(job) {
  if (typeof job !== 'string') return [];
  const escapes = [];
  const lines = job.split('\n');
  // A step begins at a `- ` list item; its body runs to the next one at that indent.
  const starts = [];
  for (let i = 0; i < lines.length; i += 1) {
    const m = /^(\s*)-\s/.exec(lines[i]);
    if (m) starts.push({ i, indent: m[1].length });
  }
  for (let s = 0; s < starts.length; s += 1) {
    const { i, indent } = starts[s];
    let end = lines.length;
    for (let k = i + 1; k < lines.length; k += 1) {
      const m = /^(\s*)-\s/.exec(lines[k]);
      if (m && m[1].length <= indent) { end = k; break; }
      if (lines[k].trim() && /^ */.exec(lines[k])[0].length <= indent && !/^\s*-\s/.test(lines[k])) { end = k; break; }
    }
    const step = lines.slice(i, end).join('\n');
    const runnable = step
      .split('\n')
      .map((line) => (/^\s*#/.test(line) ? '' : line.replace(/\s+#.*$/, '')))
      .join('\n');
    // Only a step that actually drives a package script is a GATE step.
    if (!/\bnpm run [A-Za-z0-9:_-]+/.test(runnable)) continue;
    for (const line of runnable.split('\n')) {
      if (!/\bnpm run [A-Za-z0-9:_-]+/.test(line)) continue;
      if (/\|\|\s*true\b/.test(line)) escapes.push(`|| true — ${line.trim()}`);
      else if (/;\s*true\s*(?:$|;)/.test(line)) escapes.push(`; true — ${line.trim()}`);
    }
    for (const match of runnable.matchAll(/^\s*continue-on-error:\s*(\S+)\s*$/gm)) {
      if (!/^false$/i.test(match[1])) {
        escapes.push(`continue-on-error — ${match[0].trim()} on a step running ${/\bnpm run [A-Za-z0-9:_-]+/.exec(runnable)[0]}`);
      }
    }
  }
  return escapes;
}

/**
 * The `npm run <step>` names invoked by the parallel CI gate groups.
 *
 * A step's `run:` may chain commands, and CI runs MORE than `npm run` steps in
 * the check job (e.g. `npm ci` and `npm audit …`). We pull only the
 * `npm run <step>` tokens,
 * matching what the package.json `check` script chains — `npm ci` / `npm audit`
 * are intentionally excluded (they are `npm ci`/`npm audit`, not `npm run <x>`).
 */
function ciCheckJobSteps() {
  const ci = readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8');
  const bodies = GATE_JOB_IDS.map((jobName) => {
    const body = jobBody(ci, jobName);
    expect(body, `ci.yml must declare a top-level ${jobName} job`).toBeTruthy();
    return body;
  });
  return bodies.flatMap(npmRunStepsFromJob);
}

describe('npm run check ↔ parallel ci.yml gate parity', () => {
  it('every local step runs exactly once across the parallel gate jobs', () => {
    const scriptSteps = checkScriptSteps();
    const ciSteps = ciCheckJobSteps();
    expect(scriptSteps.length, 'check script should chain npm-run steps').toBeGreaterThan(0);
    expect(new Set(scriptSteps).size, 'local check must not duplicate a step').toBe(scriptSteps.length);
    for (const step of scriptSteps) {
      expect(
        ciSteps.filter((candidate) => candidate === step),
        `local gate step "npm run ${step}" must occur exactly once in parallel CI`,
      ).toHaveLength(1);
    }

    const sourceIndex = scriptSteps.indexOf('test:ratchet');
    const buildIndex = scriptSteps.indexOf('build');
    const distIndex = scriptSteps.indexOf('verify:dist');
    expect(sourceIndex, 'local source-test phase must be present').toBeGreaterThanOrEqual(0);
    expect(sourceIndex, 'local source tests must run before artifact construction').toBeLessThan(buildIndex);
    expect(buildIndex, 'local build must run before strict dist verification').toBeLessThan(distIndex);

    const ci = readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8');
    const testsSteps = npmRunStepsFromJob(jobBody(ci, 'check-tests'));
    const buildSteps = npmRunStepsFromJob(jobBody(ci, 'check-build'));
    expect(testsSteps.filter((step) => ['test', 'test:ratchet', 'build', 'verify:dist'].includes(step)))
      .toEqual(['test:ratchet']);
    expect(buildSteps.filter((step) => ['test', 'test:ratchet', 'build', 'verify:dist'].includes(step)))
      .toEqual(['build', 'verify:dist']);
    expect(
      directGateCommandsFromJob(jobBody(ci, 'check-tests')),
      'check-tests must not bypass source-phase ownership with a raw/direct runner or build',
    ).toEqual([]);
    expect(
      directGateCommandsFromJob(jobBody(ci, 'check-build')),
      'check-build must reach build and strict dist only through their package scripts',
    ).toEqual([]);
  });

  it('no gate job DISARMS a step it still names (|| true, ; true, continue-on-error)', () => {
    // The enforcement dimension, over the same five jobs the parity arms read. A step
    // whose token is present but whose failure is swallowed is worse than an absent
    // step: parity reports full coverage and the gate reports success.
    const ci = readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8');
    const disarmed = [];
    for (const jobName of GATE_JOB_IDS) {
      const body = jobBody(ci, jobName);
      expect(body, `ci.yml must declare a top-level ${jobName} job`).toBeTruthy();
      for (const escape of enforcementEscapesFromJob(body)) disarmed.push(`${jobName}: ${escape}`);
    }
    expect(disarmed, `gate steps whose failure is swallowed:\n${disarmed.join('\n')}`).toEqual([]);
  });

  it('every parallel gate step is part of the local check script', () => {
    const scriptSteps = new Set(checkScriptSteps());
    const ciSteps = ciCheckJobSteps();
    expect(ciSteps.length, 'parallel gate jobs should run npm-run steps').toBeGreaterThan(0);
    for (const step of ciSteps) {
      expect(
        scriptSteps.has(step),
        `parallel CI runs "npm run ${step}" but the local gate does not`,
      ).toBe(true);
    }
  });

  it('the required aggregate needs every group and cannot be skipped by a failed need', () => {
    const ci = readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8');
    const aggregate = jobBody(ci, 'check');
    expect(aggregate).toBeTruthy();
    expect(aggregate).toMatch(/name:\s*Validate, test, build/);
    expect(aggregate).toMatch(/if:\s*always\(\)/);

    const needs = aggregate.match(/^\s*needs:\s*\[([^\]]+)\]\s*$/m)?.[1]
      .split(',').map((id) => id.trim());
    expect(needs, 'aggregate must have one explicit needs list').toEqual(GATE_JOB_IDS);

    const resultBindings = [...aggregate.matchAll(
      /^\s+([A-Z][A-Z0-9_]+):\s*\$\{\{\s*needs\.([A-Za-z0-9_-]+)\.result\s*\}\}\s*$/gm,
    )].map((match) => ({ env: match[1], job: match[2] }));
    expect(resultBindings.map(({ job }) => job)).toEqual(GATE_JOB_IDS);
    const aggregateRuns = runCommands(aggregate).join('\n');
    for (const { env } of resultBindings) {
      expect(aggregateRuns, `${env} must be consumed by the aggregate verdict`).toContain(`"$${env}"`);
    }
    expect(aggregateRuns).toMatch(/test "\$result" = success \|\| exit 1/);
  });

  it('derives parity only from executable run fields', () => {
    const synthetic = [
      '    name: npm run name-only',
      '    env:',
      '      NOTE: npm run env-only',
      '    steps:',
      '      # npm run comment-only',
      '      - run: npm run real-one',
      '      - run: |',
      '          echo "npm run quoted-only"',
      '          npm run real-two && npm run real-three',
    ].join('\n');
    expect(npmRunStepsFromJob(synthetic)).toEqual(['real-one', 'real-two', 'real-three']);

    // ── THE ENFORCEMENT CONTROL, in this file's own synthetic idiom ────────────────
    // A job that keeps every step TOKEN and enforces none of them. The parity scan
    // above reports it as perfectly compliant, which is precisely why the enforcement
    // scan has to exist and why its control is a DISARMED job rather than a clean one.
    const disarmed = [
      '    steps:',
      '      - run: npm run lint || true',
      '      - run: npm run typecheck:ratchet ; true',
      '      - name: soft build',
      '        continue-on-error: true',
      '        run: npm run build',
    ].join('\n');
    expect(npmRunStepsFromJob(disarmed), 'the disarmed job still reports every step token')
      .toEqual(['lint', 'typecheck:ratchet', 'build']);
    expect(directGateCommandsFromJob(disarmed), 'and the direct-runner scan still sees nothing')
      .toEqual([]);
    const escapes = enforcementEscapesFromJob(disarmed);
    expect(escapes).toHaveLength(3);
    expect(escapes[0]).toContain('|| true');
    expect(escapes[1]).toContain('; true');
    expect(escapes[2]).toContain('continue-on-error');

    // NEGATIVE CONTROL: an ordinary armed job reports nothing, so the scan is not
    // simply "reject every job".
    const armed = [
      '    steps:',
      '      - run: npm run lint',
      '      - name: build',
      '        continue-on-error: false',
      '        run: npm run build && npm run verify:dist',
    ].join('\n');
    expect(enforcementEscapesFromJob(armed)).toEqual([]);

    // THE NARROWING, PINNED SO IT CANNOT QUIETLY WIDEN AGAIN. A non-blocking step
    // that drives something OTHER than a package script — ci.yml's dev-dependency
    // audit is the live instance — is not a disarmed gate step and must not be
    // reported. This is the one exemption the scan makes, and it is made by SHAPE
    // (the step runs no `npm run`) rather than by a name-keyed allowlist.
    const nonGateSoftStep = [
      '    steps:',
      '      - name: Audit dev dependencies (non-blocking visibility)',
      '        run: npm audit --audit-level=high',
      '        continue-on-error: true',
    ].join('\n');
    expect(enforcementEscapesFromJob(nonGateSoftStep)).toEqual([]);
    // …and the moment such a step DOES drive a gate script, it is reported again.
    const gateSoftStep = nonGateSoftStep.replace('npm audit --audit-level=high', 'npm run lint');
    expect(enforcementEscapesFromJob(gateSoftStep)).toHaveLength(1);

    const directEscapes = [
      '    steps:',
      '      - run: npx vitest run tests/build/',
      '      - run: vite build',
      '      - run: node scripts/check-test-ratchet.mjs --verify-dist',
    ].join('\n');
    expect(directGateCommandsFromJob(directEscapes)).toEqual([
      'npx vitest run tests/build/',
      'vite build',
      'node scripts/check-test-ratchet.mjs --verify-dist',
    ]);
  });

  it('gives the measured full-suite ratchet enough CI timeout headroom', () => {
    // THE DIRECTION OF THIS PIN: it exists so the cap cannot drift back BELOW the measured
    // suite, so it is raised with a fresh measurement and never lowered to match a run that was
    // cut. A cut run is not evidence that a smaller cap suffices. The rule the cap follows is the
    // longest CONCLUDED run × 1.5, rounded up to the next 15.
    // HISTORY: 135 on the serial job from 2026-09-20 (82m08s × 1.5 → 135). By 2026-11-19 the
    // serial step concluded at 113m45s and 132m33s and was CUT at 134m28s twice, so the suite
    // was SHARDED (CI-SHARD) rather than given another cap: the suite now runs in the matrix job
    // `check-tests-shard`, six shards, and `check-tests` is the verdict over their merged report.
    // The shard cap is the estimate the job's comment carries (the largest local shard is 19.1%
    // of the suite; 19.1% of 132m33s plus set-up = 26m20s × 1.5 → 45), TIGHTENED by the same
    // rule at the first concluded shard figure; the verdict runs no test and carries 10.
    // THE HOUSE RULE APPLIED (point 76, 2026-11-20): the longest concluded shard is shard 6 at 36m04s
    // (run 44659169256 at 85fccf898; 36m01s the run before); × 1.5 = 54m06s → 60. The job is found by
    // its identity (`check-tests-shard`), never by position, so the pin follows the job, not a line.
    // TWELVE SHARDS SINCE 2026-12-22 (the chair): four of six were cut at 60 on run 51056404164 (57m41s the longest that
    // concluded), so the suite was split again and the cap was not raised; half of 57m41s x 1.5 = 43m30s stands under it.
    const ci = readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8');
    const shardJob = jobBody(ci, 'check-tests-shard');
    const verdictJob = jobBody(ci, 'check-tests');
    expect(shardJob, 'ci.yml must declare the check-tests-shard matrix job').toBeTruthy();
    expect(shardJob).toMatch(/^\s*timeout-minutes:\s*60\s*$/m);
    expect(verdictJob).toMatch(/^\s*timeout-minutes:\s*10\s*$/m);
  });

  it('the sharded ratchet judges ALL twelve shards once, and the verdict cannot be skipped', () => {
    // What the serial job guaranteed and the sharded shape must keep: ONE verdict, over the
    // WHOLE source phase, by the ratchet's own code. The partition itself is vitest's sequencer
    // and the merge refuses an overlap, a missing shard and a wrong count
    // (tests/lint/vitestShardMerge.test.js drives each refusal); this pins the WIRING.
    const ci = readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8');
    const shardJob = jobBody(ci, 'check-tests-shard');
    const verdictJob = jobBody(ci, 'check-tests');
    const shardList = shardJob.match(/^\s*shard:\s*\[([^\]]+)\]\s*$/m)?.[1].split(',').map((s) => Number(s.trim()));
    expect(shardList, 'the matrix must list its shards explicitly').toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(shardJob).toMatch(/^\s*fail-fast:\s*false\s*$/m);
    const shardRuns = runCommands(shardJob).join('\n');
    expect(shardRuns).toMatch(/node scripts\/test-ratchet-shard\.mjs\s*\\?\s*"\$\{\{ matrix\.shard \}\}" 12 /);
    // The shard keeps everything the serial job carried: the database, its URL, the ledger ref.
    expect(shardJob).toMatch(/^\s*postgres:\s*$/m);
    expect(shardJob).toMatch(/CUSTOM_CONTENT_CONCURRENCY_DATABASE_URL:/);
    expect(shardRuns).toContain('+refs/heads/review-fixes-2026-07-08:refs/heads/review-fixes-2026-07-08');

    expect(verdictJob.match(/^\s*needs:\s*\[([^\]]+)\]\s*$/m)?.[1].trim()).toBe('check-tests-shard');
    expect(verdictJob, 'the verdict must run after a failed shard, to fail closed with a reason')
      .toMatch(/^\s*if:\s*\$\{\{\s*!cancelled\(\)\s*\}\}\s*$/m);
    const verdictRuns = runCommands(verdictJob).join('\n');
    expect(verdictRuns).toMatch(/node scripts\/merge-vitest-shard-reports\.mjs --count 12 /);
    expect(verdictRuns).toMatch(/npm run test:ratchet -- --from-log "\$RUNNER_TEMP\/test-ratchet-merged\.json"/);
    expect(verdictJob).toMatch(/SHARDS_RESULT:\s*\$\{\{\s*needs\.check-tests-shard\.result\s*\}\}/);
    expect(verdictRuns).toContain('if [ "$SHARDS_RESULT" != success ]; then');
  });

  it('the browser cases run in twelve parts, and the deploy gates\' one verdict passes on nothing less than all of them', () => {
    // 2026-12-22 (the chair): the one job was cut at 45 minutes with 112 of its 627 cases done (run 51056404164), so the
    // cases run as Playwright's own `--shard` parts and `e2e` keeps the id and the name that ci.yml's deploy job and
    // scripts/vercel-ignore-build.mjs require. A part that is red, cut or skipped makes the matrix anything but `success`.
    // 2026-12-26: twelve parts, since four of the eight were cut at 45 minutes in two runs (ci.yml has the measures).
    const ci = readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8');
    const parts = jobBody(ci, 'e2e-shard');
    const verdict = jobBody(ci, 'e2e');
    expect(parts, 'ci.yml must declare the e2e-shard matrix job').toBeTruthy();
    const list = parts.match(/^\s*shard:\s*\[([^\]]+)\]\s*$/m)?.[1].split(',').map((n) => Number(n.trim()));
    expect(list, 'the matrix must list its parts explicitly').toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(parts).toMatch(/^\s*fail-fast:\s*false\s*$/m);
    const partRuns = runCommands(parts).join('\n');
    expect(partRuns).toMatch(/npx playwright test --project=chromium --shard=\$\{\{ matrix\.shard \}\}\/12 --reporter=github,json/);
    expect(partRuns, 'the phone\'s audit runs too').toMatch(/npx playwright test e2e\/mobile-pointer-targets\.spec\.js --project=mobile-safari/);
    expect(parts, 'and in one part alone').toMatch(/matrix\.shard == 1/);
    expect(verdict).toMatch(/^\s*name:\s*Chromium end-to-end\s*$/m);
    expect(verdict.match(/^\s*needs:\s*\[([^\]]+)\]\s*$/m)?.[1].trim()).toBe('e2e-shard');
    expect(verdict, 'the verdict must run after a failed part, to fail closed with a reason')
      .toMatch(/^\s*if:\s*\$\{\{\s*!cancelled\(\)\s*\}\}\s*$/m);
    expect(verdict).toMatch(/PARTS_RESULT:\s*\$\{\{\s*needs\.e2e-shard\.result\s*\}\}/);
    const verdictRuns = runCommands(verdict).join('\n');
    expect(verdictRuns).toContain('if [ "$PARTS_RESULT" != success ]; then');
    expect(verdictRuns).toMatch(/exit 1/);
  });

  it('the two browser jobs run in Playwright\'s image at the LOCKFILE\'s exact version, and their install is the launch probe with its fallback', () => {
    // CI-FIT point 75 (2026-11-20): the jobs' `npx playwright install --with-deps` spent 43m38s
    // (e2e) and 9m45s (performance) in APT at 29ec255fe; the browsers took about 10 s. Both jobs
    // now run in `mcr.microsoft.com/playwright:v<version>-noble`, which carries the browsers and
    // their libraries. An image of ANOTHER version carries browsers this playwright-core does not
    // launch (every launch would fall back to the slow install, silently restoring the cost), so
    // the tag is pinned here to package-lock.json: a Playwright bump that forgets the workflow,
    // or the reverse, turns this red.
    const ci = readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8');
    const lock = JSON.parse(readFileSync(join(ROOT, 'package-lock.json'), 'utf8'));
    const versions = ['node_modules/@playwright/test', 'node_modules/playwright', 'node_modules/playwright-core']
      .map((key) => lock.packages?.[key]?.version);
    // LIVENESS ANCHOR: the lockfile really names one Playwright version, so the equalities below
    // cannot pass on an undefined read.
    expect(versions[0], 'package-lock.json must lock @playwright/test').toMatch(/^\d+\.\d+\.\d+$/);
    expect(new Set(versions).size, `the three Playwright packages must lock one version: ${versions.join(', ')}`).toBe(1);
    const expected = `mcr.microsoft.com/playwright:v${versions[0]}-noble`;

    const probes = { 'e2e-shard': ['chromium', 'webkit'], performance: ['chromium'] };
    for (const [id, browsers] of Object.entries(probes)) {
      const job = jobBody(ci, id);
      expect(job, `ci.yml must declare the ${id} job`).toBeTruthy();
      const images = [...job.matchAll(/^\s*container:\s*\n\s*image:\s*(\S+)\s*$/gm)].map((m) => m[1]);
      expect(images, `${id} runs in exactly one container, the lockfile's Playwright image`).toEqual([expected]);
      const runs = runCommands(job);
      // The install step is the probe, naming exactly the browsers the job launches; the old
      // install survives ONLY as the probe's fallback (in the script), never as a step of its own.
      expect(runs).toContain(`node scripts/ensure-playwright-browsers.mjs ${browsers.join(' ')}`);
      expect(runs.filter((run) => /playwright install/.test(run)), `${id} must not install on the runner directly`).toEqual([]);
      // The anti-vacuity guards stay: the probe cannot make a job pass that ran no test.
      expect(runs.filter((run) => /scripts\/check-e2e-not-vacuous\.mjs --results /.test(run)).length,
        `${id} keeps its runtime "is not vacuous" guard`).toBeGreaterThan(0);
    }
  });

  it('every setup-node use reads the repository runtime pin', () => {
    const ci = readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8');
    const setupCount = (ci.match(/uses:\s*actions\/setup-node@/g) || []).length;
    const pinCount = (ci.match(/node-version-file:\s*['"]?\.nvmrc/g) || []).length;
    // LIVENESS ANCHOR. Both the absence below and the equality at the end are satisfied
    // by an EMPTY workflow (no literal versions, and 0 === 0), so the whole test would
    // survive ci.yml being renamed away. Prove the file really sets Node up first.
    expect(setupCount).toBeGreaterThan(0);
    // anchored: the workflow is proven live and setup-node-bearing by the count above
    expect(ci).not.toMatch(/node-version:\s*['"]?\d/);
    expect(pinCount).toBe(setupCount);
  });
});
