/**
 * wizardNewsAuthoring.walker.test.js — A-3 THE AUTHORING-SIDE PRESENCE WALL.
 *
 * Resolution already rejects id-less Wizard News rows, and heraldRouting's older
 * walkers census impactKind/candidateType vocabularies. Neither answered the source-
 * side question: did every newly-authored news object carry the minimum addressable
 * shape, and did a producer that routes on bare `kind` register that kind at all?
 * Peace terms and the 2026-07-31 ten-kind void both crossed that gap.
 *
 * DENOMINATOR: every src/domain or src/store object literal co-locating `kind` +
 * `headline`, except one exact store-side proposal-undo snapshot that is identified
 * and pinned below as a non-authoring false positive.
 * REQUIRED: id + settlementIds + severity, plus an explicitly registered static
 * routing token. Dynamic impactKind/candidateType families remain owned by the
 * existing closed-vocabulary routing walkers; dynamic BARE kinds fail here because
 * no companion walker can see them. A local closed choice (`const kind = flag ? …`)
 * is resolved without executing source.
 *
 * Legacy projection/intermediate shapes stay visible in a frozen exact ledger. The
 * ledger binds each exception to path + line/column + source signature + issue set,
 * and has no update mode. Its 19-row ceiling only shrinks: clean the source and delete
 * the now-stale row; a new site may never buy itself an exception.
 *
 * EXACT RE-PIN 2026-08-03 — THREE ROWS MOVED, NOTHING WAS BOUGHT. The ledger and the
 * one exclusion are location-bound on purpose, so ordinary landed work relocates them
 * and the walker reds until a maintainer re-measures. Re-pinned at MEASURED truth with
 * each cause named; the ceiling is still 19, no row was added, and every issue set is
 * byte-identical to the frozen one, which is what makes this a re-pin and not a
 * widening:
 *   1. `src/store/campaignWorldPulseDeferred.js` proposal-undo EXCLUSION 779 → 852,
 *      SIGNATURE UNCHANGED (`f4ac01180f8aaf35`). Cause: `526c5e31` (WR-3 LINEAGE
 *      CLAIM) grew the file 1030 → 1103 lines above the site. An unchanged signature
 *      is the proof the literal's own bytes never moved — a pure relocation.
 *   2+3. `src/domain/display/chronicleGraph.js` 258 → 260 and 273 → 279, signatures
 *      `891f425c…` → `6a81853b…` and `7e9cd928…` → `e0f59002…`. Cause: `397c184b`
 *      (Lane HR (1)) replaced the two inline noun-phrase fallbacks with the shared
 *      `PULSE_OUTCOME_FALLBACK` / `PULSE_IMPACT_FALLBACK` constants and added a
 *      comment above the first. The signatures changed because the literals really
 *      were edited; the DEBT did not, and that is the check that matters here — both
 *      rows still carry exactly `missing-field:id` plus their unrouted bare kind.
 *
 * EXACT RE-PIN 2026-08-31 — FOUR ROWS MOVED, AND THIS ONE IS THE PUREST CASE YET. The
 * W-SEAT landing act rebased the SEAT-1..4 train onto the build tip, and replaying
 * `038d42d1b` (T3 SEAT-2b, the fifth coup adj) inserted fourteen lines into
 * `src/domain/worldPulse/deploymentReturn.js` ABOVE all four of its frozen rows:
 * `469 → 470`, `509 → 510`, `527 → 528`, `592 → 606`. The arithmetic is legible: `+1`
 * at `:34` (the `foreignSeatCoupAdj` import) shifts every row by one, and `+13` at
 * `~:536` (the D4 comment block and the `foreignSeatAdj` argument) shifts only the last
 * by a further thirteen — 1 + 13 = 14, which is exactly `592 → 606`.
 *   ⭐ ALL FOUR SIGNATURES ARE UNCHANGED (`71a3960d…`, `f6d0d2ee…`, `e89c70fa…`,
 *   `345c4241…`), and `sourceSignature` hashes only the literal's own
 *   whitespace-normalized bytes — so unlike rows 2+3 of the 2026-08-03 re-pin above,
 *   here there is affirmative proof that not one literal was edited. Nothing was
 *   bought and nothing was repaired: the ceiling is still 19, no row was added or
 *   removed, and every column and issue set is byte-identical.
 *   ⚠ RE-MEASURED AT THE LANDING TIP, deliberately, and not mid-train: this ledger is
 *   location-bound, so a re-pin taken before the act's later source-moving cures had
 *   landed would simply have to be paid twice.
 *
 * @enforced-module src/domain/region/wizardNews.js
 * @enforced-module src/domain/realm/heraldRouting.js
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { describe, expect, test } from 'vitest';

import { isExplicitlyRouted } from '../../src/domain/realm/heraldRouting.js';
import {
  censusNewsAuthoringSites,
  debtLedgerRows,
  scanNewsAuthoringSource,
} from './newsAuthoringCensus.shared.mjs';
import { everyRow } from '../helpers/everyRow.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const BASELINE_PATH = join(ROOT, 'tests', 'lint', '.wizard-news-authoring-baseline.json');
const baseline = JSON.parse(readFileSync(BASELINE_PATH, 'utf8'));
const census = censusNewsAuthoringSites(ROOT, isExplicitlyRouted);
const currentDebt = debtLedgerRows(census.sites);

const COMPLETE_BARE_SITE = `
  const receipt = {
    id: 'wizard_news.1.webwar_raid.a.b',
    settlementIds: ['a', 'b'],
    severity: 0.6,
    kind: 'webwar_raid',
    headline: 'A raids B',
  };
`;

function mutantIssues(source) {
  return scanNewsAuthoringSource(source, 'mutant.js', isExplicitlyRouted)
    .flatMap((site) => site.issues);
}

describe('Wizard News authoring presence — static census wall', () => {
  // AO-1 LOCK-THE-WIN 2026-08-12 (CR-AO-5) — THE FOUR FLOORS RE-POINTED TO MEASURED,
  // NOTHING WIDENED. These are shrink-only floors, and the estate has outgrown every
  // one of them: they were frozen at 760/84/83/46, while the census measured at
  // c73c17ef is 999 files, 99 candidate sites, 98 governed sites, 58 distinct paths. A
  // floor trailing reality by 239 files is not a wall — 239 files could leave the
  // denominator and nothing here would red. Re-pointed at MEASURED truth so a shrink
  // below today's reality reds. This is a re-point, not a raise: the scan scope, the
  // one exclusion, the 19-row ledger and every test identity are untouched.
  // DERIVATION: censusNewsAuthoringSites (the same shared census this file runs)
  // executed at c73c17ef against a clean tree, with the files figure cross-checked by
  // `find` and by `git ls-files` — 999 = 999 = 999, zero ignored, zero untracked — so
  // no sibling lane's uncommitted work is inside the number.
  test('the source census is broad and non-vacuous, including the historical blind spots', () => {
    expect(census.files.length).toBeGreaterThanOrEqual(999);
    expect(census.candidateSites.length).toBeGreaterThanOrEqual(99);
    expect(census.sites.length).toBeGreaterThanOrEqual(98);
    expect(new Set(census.sites.map((site) => site.path)).size).toBeGreaterThanOrEqual(58);

    const byPath = new Map();
    for (const site of census.sites) {
      if (!byPath.has(site.path)) byPath.set(site.path, []);
      byPath.get(site.path).push(site);
    }
    // The treaty producer that lived without an id/address, and the exact kind-only
    // families fixed on 2026-07-31, must remain inside this walker's denominator.
    expect(byPath.get('src/domain/worldPulse/peaceTerms.js')?.length).toBeGreaterThanOrEqual(1);
    expect(byPath.get('src/domain/worldPulse/informationStatecraft.js')?.length).toBe(3);
    expect(byPath.get('src/domain/worldPulse/supplyWebWarfare.js')?.length).toBe(4);
    expect(byPath.get('src/domain/worldPulse/momentum.js')?.length).toBe(1);

    // W-A3a: the sole store-local inline author must remain inside the governed
    // denominator and clean. This is a source-authoring site, not a projection.
    expect(byPath.get('src/store/mapSlice.js')).toEqual([
      expect.objectContaining({
        routeField: 'kind',
        routeTokens: ['autoplacement'],
        issues: [],
      }),
    ]);
  });

  // EXACT RE-PIN 2026-08-03: `line` moved 779 → 852, SIGNATURE UNCHANGED. The cause
  // is commit 526c5e31 (WR-3 LINEAGE CLAIM), which added 73 lines above this site
  // (1030 → 1103); the object literal's own bytes never changed, which is exactly
  // what the identical signature proves. Re-anchored at measured truth, not widened.
  // EXACT RE-PIN 2026-08-16, the SAME shape a second time: `line` moved 852 → 859,
  // SIGNATURE UNCHANGED. The cause is EP-2 (advance epoch), which added seven comment
  // lines above this site when it threaded the campaign's pending epoch into the preview
  // literal; the excluded object literal's own bytes never changed, which is what the
  // identical `f4ac01180f8aaf35` proves. Re-anchored at measured truth, not widened.
  // EXACT RE-PIN 2026-09-23, the SAME shape a THIRD time: `line` moved 859 → 936,
  // SIGNATURE UNCHANGED and COLUMN UNCHANGED. The cause is EM-E1, which wired the rewind's
  // registry half into `restorePulseSnapshotOnDraft` — a documented helper, two leaf
  // imports and four lines inside the restore, every one of them ABOVE this site and none
  // inside the excluded literal, whose bytes therefore still hash to `f4ac01180f8aaf35`.
  // The new address was MEASURED by running the census, not computed from a diffstat.
  // Re-anchored at measured truth, not widened; the exclusion is still exactly one.
  // EXACT RE-PIN 2026-09-23, THE SAME SHAPE A FOURTH TIME and the second today: `line` moved
  // 936 → 1010, SIGNATURE UNCHANGED and COLUMN UNCHANGED. The cause is EM-C1c, which wired
  // the rewind's CHRONICLE half into the same chokepoint EM-E1 wired its registry half into
  // (U98) — a documented `collectRetractedChronicleRefs` helper, its call and address set
  // inside the restore, and the filter that drops the undone tick's lines — every one of
  // them ABOVE this site and none inside the excluded literal, whose bytes therefore still
  // hash to `f4ac01180f8aaf35`. MEASURED by running the census. Not widened.
  // EXACT RE-PIN 2026-12-22, THE SAME SHAPE A FIFTH TIME: `line` moved 1010 -> 1011, SIGNATURE UNCHANGED and COLUMN UNCHANGED.
  // The cause is 0fa49d2e9b (ONE 3, an old record comes in folded), which added one line above this site and none inside the
  // literal. MEASURED by running the census. Not widened.
  test('the store-side proposal undo snapshot is the one exact non-authoring exclusion', () => {
    expect(census.candidateSites.length).toBe(census.sites.length + 1);
    expect(census.excludedSites).toEqual([
      expect.objectContaining({
        path: 'src/store/campaignWorldPulseDeferred.js',
        line: 1011,
        column: 23,
        signature: 'f4ac01180f8aaf35',
        routeField: 'kind',
        routeTokens: ['proposal'],
        exclusionReason: 'proposal-undo-snapshot',
      }),
    ]);
  });

  // EXACT RE-PIN 2026-08-30, TE-HERALD-1 car HER-1 — FOUR ROWS RELOCATED AND RE-SIGNED,
  // NO DEBT MOTION, LEDGER STILL 19. The humanization wave rewrote deploymentReturn.js's
  // reader prose, adding three band ladders above the four `failedReturnOutcome` call
  // sites (378 → 469, 418 → 509, 436 → 527, 498 → 592) and dropping the now-unused `roll`
  // argument from each call's object literal.
  // ⚠ THIS IS THE FIRST RE-PIN HERE WHOSE SIGNATURE ALSO MOVED, and that is why the
  // ISSUES are the evidence rather than the signature. The two exact-re-pin notes above
  // could say "SIGNATURE UNCHANGED" because those edits were purely above the site; this
  // one edited the literal's own bytes, so a byte hash MUST move and proves nothing. What
  // proves no debt moved is that all four rows carry BYTE-IDENTICAL `issues` sets before
  // and after — the same three missing fields on all four, plus the same
  // `missing-registration:unrouted:disband` / `:splinter` on the same two rows — each new
  // row has a prior row at the SAME path AND column, and the ledger length is unchanged.
  // Re-anchored at measured truth; nothing widened and the 19-row ceiling is untouched.
  // The debt these rows name is REAL and still owed: it is authoring debt (no id, no
  // settlementIds, no severity, two unrouted kinds), which is a different wave's subject
  // from the prose-numerics debt this lane is paying.
  // EXACT RE-SIGN 2026-08-30, TE-HERALD-1 cars HER-4..7 — ONE ROW, SAME ADDRESS, NEW
  // SIGNATURE, NO DEBT MOTION. magicRegimeLifecycle.js:229:17 keeps its line, its column and
  // its five issues byte-for-byte; only the signature moves (109c48c04cb1f412 ->
  // 84e4ffeb190aadba), because the humanization wave rewrote a reason string INSIDE the entry
  // literal that signature hashes. Ledger still 19, ceiling untouched.
  // ⚠ THIS ONE NEARLY GOT PAST THE LANE, and the lesson is about the instrument rather than
  // the row. The lane's own regeneration tool keyed rows on path:line:column, so a row whose
  // ADDRESS held still while its SIGNATURE changed reported as "no drift" — it under-reported
  // a real red until this walker was queried directly. The tool now keys on the signature too.
  // A re-pin instrument that cannot see the thing it exists to see is worse than none.
  test('the frozen legacy ledger is exact, location-bound, and shrink-only', () => {
    expect(baseline).toMatchObject({ schemaVersion: 1, frozenAt: '2026-08-01' });
    expect(Array.isArray(baseline.entries)).toBe(true);
    expect(baseline.entries.length).toBeLessThanOrEqual(19);
    expect(new Set(baseline.entries.map((entry) => `${entry.path}:${entry.line}:${entry.column}`)).size)
      .toBe(baseline.entries.length);
    expect(
      currentDebt,
      '\nWizard News authoring debt changed. A NEW row must be fixed, never baselined. '
      + 'A removed/relocated row is a win: delete its stale exact baseline entry. '
      + 'Do not raise the 19-row ceiling.\n',
    ).toEqual(baseline.entries);
  });

  test('positive control: a complete registered bare-kind authoring site is clean', () => {
    const sites = scanNewsAuthoringSource(COMPLETE_BARE_SITE, 'control.js', isExplicitlyRouted);
    expect(sites).toHaveLength(1);
    expect(sites[0].routeField).toBe('kind');
    expect(sites[0].routeTokens).toEqual(['webwar_raid']);
    expect(sites[0].issues).toEqual([]);
  });

  test('mutant: removing required %s is caught', () => everyRow([
    ['id', /\n\s*id:[^\n]+/],
    ['settlementIds', /\n\s*settlementIds:[^\n]+/],
    ['severity', /\n\s*severity:[^\n]+/],
  ], (field, remover) => {
    const mutated = COMPLETE_BARE_SITE.replace(remover, '');
    expect(mutantIssues(mutated)).toContain(`missing-field:${field}`);
  }));

  test('mutant: an unregistered impactKind is caught at its authoring object', () => {
    const source = COMPLETE_BARE_SITE.replace(
      "kind: 'webwar_raid',",
      "kind: 'applied',\n    impactKind: 'future_unregistered_impact',",
    );
    expect(mutantIssues(source)).toContain(
      'missing-registration:unrouted:future_unregistered_impact',
    );
  });

  test('mutants: unregistered and unresolved bare-kind producers are both visible', () => {
    const unregistered = COMPLETE_BARE_SITE.replace(
      "kind: 'webwar_raid'",
      "kind: 'future_bare_news_kind'",
    );
    expect(mutantIssues(unregistered)).toContain(
      'missing-registration:unrouted:future_bare_news_kind',
    );

    const dynamic = COMPLETE_BARE_SITE.replace("kind: 'webwar_raid'", 'kind: routeKind');
    expect(mutantIssues(dynamic)).toContain('missing-registration:dynamic-bare-kind');
  });

  test('closed local bare-kind choices resolve, so the wall is strict without false opacity', () => {
    const source = `
      export function receipt(flag) {
        const kind = flag ? 'webwar_raid' : 'webwar_wrong_village';
        return {
          id: 'wizard_news.1.webwar.a.b',
          settlementIds: ['a', 'b'],
          severity: 0.6,
          kind,
          headline: 'A raid is reported',
        };
      }
    `;
    const sites = scanNewsAuthoringSource(source, 'closed-choice.js', isExplicitlyRouted);
    expect(sites).toHaveLength(1);
    expect(sites[0].routeTokens).toEqual(['webwar_raid', 'webwar_wrong_village']);
    expect(sites[0].issues).toEqual([]);
  });
});
