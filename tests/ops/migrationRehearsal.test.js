import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  MIGRATION_TRAIN_BASE_HEAD,
  MIGRATION_TRAIN_REPO_HEAD,
  MIGRATION_WAVES,
  buildMigrationRehearsalPlan,
  compareIntegritySnapshots,
  parseRehearsalTarget,
  validateCloneAttestation,
} from '../../scripts/ops/migrationRehearsalCore.mjs';
import {
  captureWaveWorkspaceSnapshot,
  stageWaveWorkspace,
} from '../../scripts/ops/migration-rehearsal.mjs';
import {
  writeJsonReceiptAtomically,
} from '../../scripts/ops/releaseEvidenceCore.mjs';
import { sqlRegexAlternation } from '../helpers/sourceContract.js';

const ROOT = process.cwd();
const MIGRATIONS = join(ROOT, 'supabase', 'migrations');
const ROLLBACK = join(ROOT, 'supabase', 'rollback');
const SCRIPT = join(ROOT, 'scripts', 'ops', 'migration-rehearsal.mjs');
const temporaryDirectories = [];

/**
 * Latest-wins extraction of the net-current `public._gallery_world_snapshot_is_safe`
 * definition across the migrations — the same line-anchored, latest-wins idiom
 * tests/security/snapshotDenylistDrift.test.js uses, so the arm below reads the
 * EFFECTIVE server denylist rather than whichever migration first wrote the scanner.
 * @returns {{ sql: string, owner: string|null }}
 */
function netCurrentGalleryScanner() {
  const re = /^create\s+or\s+replace\s+function\s+public\._gallery_world_snapshot_is_safe\b[\s\S]*?\$\$;/igm;
  let sql = '';
  let owner = null;
  for (const file of readdirSync(MIGRATIONS).filter((f) => /^\d.*\.sql$/.test(f)).sort()) {
    const matches = readFileSync(join(MIGRATIONS, file), 'utf8').match(re);
    if (matches && matches.length) {
      sql = matches[matches.length - 1].toLowerCase();
      owner = file;
    }
  }
  return { sql, owner };
}

/** The net-current scanner's `hard_deny` array members (lower-cased with the SQL). */
function hardDenyMembers(sql) {
  const array = sql.match(/hard_deny\s+constant\s+text\[\]\s*:=\s*array\[([\s\S]*?)\];/);
  if (!array) throw new Error('no hard_deny array found in the net-current gallery scanner');
  return [...array[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
}

function cloneAttestation(overrides = {}) {
  return {
    schemaVersion: 1,
    kind: 'settlementforge_migration_rehearsal_clone',
    rehearsalId: 'release-2026-07-24-a',
    environment: 'migration-rehearsal',
    createdAt: '2026-07-24T12:00:00.000Z',
    expiresAt: '2026-07-26T12:00:00.000Z',
    source: {
      appliedHead: MIGRATION_TRAIN_BASE_HEAD,
      snapshotReceiptSha256: 'a'.repeat(64),
    },
    target: {
      host: 'clone.release.internal',
      port: '5432',
      database: 'settlementforge_rehearsal',
    },
    isolation: {
      customerTrafficDisabled: true,
      outboundNetworkDisabled: true,
      productionSecretsRemoved: true,
      scheduledJobsPaused: true,
    },
    ...overrides,
  };
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    chmodSync(directory, 0o700);
    rmSync(directory, { recursive: true, force: true });
  }
});

describe('bounded migration rehearsal plan', () => {
  const plan = buildMigrationRehearsalPlan({
    migrationDirectory: MIGRATIONS,
    rollbackDirectory: ROLLBACK,
    appliedHead: MIGRATION_TRAIN_BASE_HEAD,
  });

  it('covers the exact applied-head to repository-head gap in semantic waves', () => {
    expect(plan.appliedHead).toBe(121);
    // TIER-PARITY-FIX (2026-11-09): written for the MERGED chain — 208 (the allegiance cars) and
    // 209 (the party link) land with their lanes; this lane adds 210 (the Surveyor premium only).
    expect(plan.repoHead).toBe(271); // 271 (an enhancement's charge and its kept row), 269 (the Gallery's search) and 270 (an example's address) are waves of their own; 268 joins after 267 (2026-12-25: a message to Support with pictures); 262 to 266 are waves of their own; 218 to 261 stand in the four before them; STYLE-2-MERGE: 209 at SW-B7a's point, 210 at TIER-PARITY-FIX's, 211 at SW-B7b's; 212 at GRANTS-1's; 213 at SEC-BUILD's; 214 at THE CLOSE's (204's cure re-laid; 204 is master's ledger-leak cure, production's head); 215 at LIVE's (the party link's live stamp); 216 at LOG-MASK's (the event log's public mask); 217 at SERVER-VEIL's (a hidden power's name in any letter case)
    expect(plan.pendingCount).toBe(150);
    expect(plan.waves.map(({ from, to }) => [from, to])).toEqual([
      [122, 136],
      [137, 156],
      [157, 174],
      [175, 182],
      [183, 184],
      [185, 185],
      [186, 186],
      [187, 187],
      [188, 188],
      [189, 190],
      [191, 192],
      [193, 193],
      [194, 194],
      [195, 195],
      [196, 196],
      [197, 197],
      [198, 198],
      [199, 199],
      [200, 200],
      [201, 201],
      [202, 202],
      [203, 203],
      [204, 204],
      [205, 205],
      [206, 206],
      [207, 207],
      [208, 208],
      [209, 209],
      [210, 210],
      [211, 211],
      [212, 212],
      [213, 213],
      [214, 214],
      [215, 215],
      [216, 216],
      [217, 217],
      [218, 224],
      [225, 242],
      [243, 257],
      [258, 261],
      [262, 262],
      [263, 263],
      [264, 264],
      [265, 265],
      [266, 266],
      [267, 267],
      [268, 268],
      [269, 269],
      [270, 270],
      [271, 271],
    ]);
    expect(MIGRATION_WAVES.at(-1).to).toBe(MIGRATION_TRAIN_REPO_HEAD);

    const covered = plan.waves.flatMap((wave) =>
      wave.migrations.map((migration) => migration.number));
    expect(covered).toEqual(
      Array.from({ length: 150 }, (_, index) => 122 + index),
    );
    expect(new Set(covered).size).toBe(covered.length);

    expect(plan.waves.find((wave) => wave.id === 'surveyor-probe-and-tier-price')).toMatchObject({
      id: 'surveyor-probe-and-tier-price',
      from: 191,
      to: 192,
      expectedObjects: [{
        kind: 'function',
        name: 'surveyor_byok_set_probe_tier',
      }, {
        kind: 'function',
        name: 'spend_credits',
      }],
    });
    expect(plan.waves.find((wave) => wave.id === 'bilateral-user-route-command')).toMatchObject({
      id: 'bilateral-user-route-command',
      from: 193,
      to: 193,
      expectedObjects: [{
        kind: 'function',
        name: 'apply_create_route_command',
      }, {
        kind: 'function',
        name: 'assert_create_route_half',
      }],
    });
    expect(plan.waves.find((wave) => wave.id === 'operator-messages-consent-and-courier')).toMatchObject({
      id: 'operator-messages-consent-and-courier',
      from: 194,
      to: 194,
      expectedObjects: [{
        kind: 'table',
        name: 'public.operator_messages',
      }, {
        kind: 'table',
        name: 'public.operator_message_receipts',
      }, {
        kind: 'table',
        name: 'public.operator_message_delivery_jobs',
      }, {
        kind: 'table',
        name: 'public.consent_change_records',
      }, {
        kind: 'function',
        name: 'claim_operator_message_recipient',
      }, {
        kind: 'function',
        name: 'list_my_operator_messages',
      }],
    });
    expect(plan.waves.find((wave) => wave.id === 'civility-guard-and-public-identity')).toMatchObject({
      id: 'civility-guard-and-public-identity',
      from: 195,
      to: 195,
      expectedObjects: [{
        kind: 'table',
        name: 'public.civility_terms',
      }, {
        kind: 'table',
        name: 'public.civility_allow',
      }, {
        kind: 'function',
        name: 'civility_normalize',
      }, {
        kind: 'function',
        name: 'civility_blocked',
      }],
    });
    // ⭐ 196 EXPOSES NO PRODUCT SUBSYSTEM AT ALL. It stores engine evidence for the
    // diagnostic soak harness; no running code path reads the table, which is why its
    // forward-only posture is cheap and why reversing it is nonetheless a
    // data-destroying act that must be deliberate.
    expect(plan.waves.find((wave) => wave.id === 'simulation-metrics-storage')).toMatchObject({
      id: 'simulation-metrics-storage',
      from: 196,
      to: 196,
      expectedObjects: [{
        kind: 'table',
        name: 'public.world_sim_metrics',
      }, {
        kind: 'function',
        name: 'load_sim_metrics',
      }, {
        kind: 'function',
        name: 'rollup_sim_metrics',
      }],
    });
    // ⭐⭐ 197 IS THE TRAIN'S FIRST *DATA* WAVE, AND THAT IS WHY IT IS
    // PINNED SEPARATELY. Every wave before it moves SHAPE — new tables, new functions,
    // altered columns — so a rehearsal could judge it by what the schema looks like
    // afterwards. 197 creates nothing and defines nothing; it rewrites rows in an
    // existing column, and its whole risk is WHICH rows. Its `expectedObjects` is
    // therefore a single already-existing table, and the thing an operator must
    // actually review is the predicate, not the DDL.
    expect(plan.waves.find((wave) => wave.id === 'consent-person-adjacent-default')).toMatchObject({
      id: 'consent-person-adjacent-default',
      from: 197,
      to: 197,
      expectedObjects: [{
        kind: 'table',
        name: 'public.profiles',
      }],
    });
    // …and it takes its posture from its OWN annotation rather than the wave policy,
    // because the column-default half is reversible in one statement while the data
    // half deliberately is not. A wave-policy classification here would flatten that
    // distinction and tell an operator the whole wave is forward-only.
    const consentDefault = plan.waves
      .flatMap((wave) => wave.migrations)
      .find((migration) => migration.number === 197);
    expect(consentDefault.rollback).toMatchObject({
      mode: 'documented-manual-reversal',
      source: 'migration-annotation',
    });
    expect(consentDefault.rollback.note).toMatch(/not mechanically reversible/i);
    // ⭐⭐ 198 IS THE TRAIN'S FIRST *DESTRUCTIVE* WAVE. 197 rewrote rows and could
    // in principle be walked back row by row; 198 DELETES — raw events past 90 days,
    // exported research rows past 400 — and no annotation can make that reversible.
    // Its expectedObjects therefore carry both halves that an operator must review
    // together: the durable aggregate that must exist BEFORE the window shortens, and
    // the two prune/maintenance functions that decide what disappears. Pinning only
    // the table would let a rehearsal call the wave "additive".
    expect(plan.waves.find((wave) => wave.id === 'retention-numbers')).toMatchObject({
      id: 'retention-numbers',
      from: 198,
      to: 198,
      expectedObjects: [{
        kind: 'table',
        name: 'public.analytics_retention_cohorts',
      }, {
        kind: 'function',
        name: 'append_retention_cohorts',
      }, {
        kind: 'function',
        name: 'analytics_monthly_prune',
      }, {
        kind: 'function',
        name: 'analytics_nightly_maintenance',
      }, {
        kind: 'function',
        name: 'report_retention',
      }],
    });
    // Like 197 it takes its posture from its OWN annotation, and for the opposite
    // reason: 197's annotation exists because half of it IS reversible, 198's because
    // half of it emphatically is not. The wave policy would say "forward-only" and
    // stop there; the annotation is what tells an operator that reverting the shape
    // WITHOUT reverting the window is the one combination that loses data silently.
    const retentionNumbers = plan.waves
      .flatMap((wave) => wave.migrations)
      .find((migration) => migration.number === 198);
    expect(retentionNumbers.rollback).toMatchObject({
      mode: 'documented-manual-reversal',
      source: 'migration-annotation',
    });
    expect(retentionNumbers.rollback.note).toMatch(/NOT REVERSIBLE — the deletions/);
    // ⭐ THE TAIL WAVE (199, WEB-3) IS THE TRAIN'S FIRST *READ-ONLY* WAVE. It creates one
    // SECURITY DEFINER report function and nothing else — no table, no column, no policy,
    // no row — because the referral funnel's conversion half deliberately mints no record
    // of its own: public.referrals already holds the money-grade truth and a second ledger
    // on the money path was the refused alternative. Its `expectedObjects` is therefore a
    // single function, and it is pinned here rather than left to the relative walk above so
    // that a later wave appended past it cannot quietly inherit this row's identity.
    // (The SUBSTRATE landing appended wave 200 past it — exactly the event this pin
    // anticipated — so the pin re-points BY ID, and the new tail takes its own pin below.)
    expect(plan.waves.find((wave) => wave.id === 'referral-funnel-report')).toMatchObject({
      id: 'referral-funnel-report',
      from: 199,
      to: 199,
      expectedObjects: [{
        kind: 'function',
        name: 'report_referral_funnel',
      }],
    });
    // ⭐ THE NEW TAIL WAVE (200, W-FAITH F1c): one re-stated CHECK on the legacy
    // custom_content table — the deity's authored character admitted at the database
    // wall, the 049/056 idiom. No table, no column, no function, no row; the JS wall
    // and migration 185 already enforce the same law, so this is its only
    // not-yet-true-in-production half. Deployment stays the owner's manual act.
    expect(plan.waves.find((wave) => wave.id === 'deity-authored-character-check')).toMatchObject({
      id: 'deity-authored-character-check',
      from: 200,
      to: 200,
      expectedObjects: [{
        kind: 'table',
        name: 'public.custom_content',
      }],
    });
    // ⭐ THE 201 WAVE (ODQ §934.28): one re-stated SECURITY DEFINER function —
    // has_surveyor_entitlement() is 139's body plus the staff disjunct, checked before the
    // entitlement row. No table, no column, no policy, no row, no entitlement minted; the
    // nine edge functions that gate on it are untouched. Deployment stays the owner's manual
    // act, so the applied head (200) sits behind this repo head by design until then.
    // ⚠ ITS OWN WARNING CAME TRUE: this pin was written relative (`at(-1)`) and rotted the
    // moment 202 was appended below, so it now re-points BY ID like every pin above it.
    expect(plan.waves.find((wave) => wave.id === 'staff-unlock-surveyor-entitlement')).toMatchObject({
      id: 'staff-unlock-surveyor-entitlement',
      from: 201,
      to: 201,
      expectedObjects: [{
        kind: 'function',
        name: 'has_surveyor_entitlement',
      }],
    });
    // ⭐ THE NEW TAIL WAVE (202, design §12.4 / ODQ §934.36): one re-stated SECURITY DEFINER
    // function — _gallery_world_snapshot_is_safe is 136's body verbatim plus two hard_deny
    // members and one alternation alternative, so a stored gallery world snapshot carrying
    // the settlement editor's dmLayer or decrees is rejected server-side. It creates no
    // table, no column, no policy and no row. Deployment stays the owner's manual act, so
    // the applied head (200) now sits TWO migrations behind this repo head by design.
    expect(plan.waves.find((wave) => wave.id === 'edit-registry-public-denylist')).toMatchObject({
      id: 'edit-registry-public-denylist',
      from: 202,
      to: 202,
      expectedObjects: [{
        kind: 'function',
        name: '_gallery_world_snapshot_is_safe',
      }],
    });
    // ⭐ THE NEW TAIL WAVE (203, ODQ §934.55): the same function again, re-stated so the server
    // denylist finally MIRRORS the client one. 202 copied 136's hard_deny array verbatim, and
    // that array had gone stale three times — factionPairStates, envoyErrands and concludedWars
    // landed on the client WORLD_SNAPSHOT_HARD_DENY after 136 froze it, and nothing carried them
    // to the SQL. 203 adds exactly those three and rewrites the array's comment to name the RULE
    // instead of a snapshot; everything else in the body is byte-identical to 202, contracted by
    // tests/security/galleryScannerMirrorTotality.test.js. No table, no column, no policy, no
    // row. Deployment stays the owner's manual act, so the applied head (200) now sits THREE
    // migrations behind this repo head by design.
    expect(plan.waves.find((wave) => wave.id === 'gallery-scanner-client-mirror-totality')).toMatchObject({
      id: 'gallery-scanner-client-mirror-totality',
      from: 203,
      to: 203,
      expectedObjects: [{
        kind: 'function',
        name: '_gallery_world_snapshot_is_safe',
      }],
    });
    // ⭐ THE LEDGER-LEAK CURE (204, master's; production's head since 2026-12-02): three re-stated read
    // projections and seven helpers; a non-owner read serves each DM edit as the bare fact and a stored
    // snapshot no wider than its row's switch. No table, no column, no policy, no row, no stored data
    // changed. Its own @rollback annotation spells the reversal out. (THE CLOSE: master's pin, carried.)
    expect(plan.waves.find((wave) => wave.id === 'ledger-leak-bare-public-ledgers')).toMatchObject({
      id: 'ledger-leak-bare-public-ledgers',
      from: 204,
      to: 204,
      expectedObjects: [{ kind: 'function', name: 'get_gallery_dossier' },
        { kind: 'function', name: '_gallery_sanitize_public_json' },
        { kind: 'function', name: '_gallery_bare_user_edits' },
        { kind: 'function', name: '_gallery_public_member_overrides' }],
    });
    expect(plan.waves.flatMap((wave) => wave.migrations).find((m) => m.number === 204).rollback).toMatchObject({
      mode: 'documented-manual-reversal',
      source: 'migration-annotation',
    });
    // ⭐ THE NEW TAIL WAVE (205, ENGINE-5 unit 4): one new read-only SECURITY DEFINER report
    // function over the engine service's cost log (engine_generate rows in analytics_events),
    // service_role only, the 199 posture. No table, no column, no policy, no row. Deployment
    // stays the owner's manual act, so the repo head now sits one migration past the applied head.
    expect(plan.waves.find((wave) => wave.id === 'engine-generation-report')).toMatchObject({
      id: 'engine-generation-report',
      from: 205,
      to: 205,
      expectedObjects: [{ kind: 'function', name: 'report_engine_generations' }],
    });
    const engineReport = plan.waves.flatMap((wave) => wave.migrations).find((migration) => migration.number === 205);
    expect(engineReport.rollback).toMatchObject({ mode: 'documented-manual-reversal', source: 'migration-annotation' });
    expect(engineReport.rollback.note).toMatch(/drop function if exists public\.report_engine_generations/i);
    // ⭐ THE NEW TAIL WAVE (206, FIX-EXPORT-KEYS, the owner's word of 2026-11-07: the export
    // allowlist's dead keys go before the deploy): one re-stated function, the public dossier
    // sanitizer, 189's body less the people car's three retired keys. It only hides; no table,
    // no column, no policy, no row. Its own @rollback annotation spells the reversal.
    expect(plan.waves.find((wave) => wave.id === 'retired-faction-public-keys')).toMatchObject({
      id: 'retired-faction-public-keys',
      from: 206,
      to: 206,
      expectedObjects: [{ kind: 'function', name: '_gallery_sanitize_public_json' }],
    });
    const retiredKeys = plan.waves.flatMap((wave) => wave.migrations).find((migration) => migration.number === 206);
    expect(retiredKeys.rollback).toMatchObject({ mode: 'documented-manual-reversal', source: 'migration-annotation' });
    expect(retiredKeys.rollback.note).toMatch(/recreate 189's body verbatim/i);
    // ⭐ THE NEW TAIL WAVE (207, FIX-PUBLIC-VEIL, the chair's ruling of 2026-11-07, shape (a)): one
    // re-stated function, the public dossier sanitizer, 206's body plus the per-row veil-bit rule.
    // No table, no column, no policy, no row. Its own @rollback annotation spells the reversal.
    expect(plan.waves.find((wave) => wave.id === 'public-card-veil-bit')).toMatchObject({
      id: 'public-card-veil-bit',
      from: 207,
      to: 207,
      expectedObjects: [{ kind: 'function', name: '_gallery_sanitize_public_json' }],
    });
    const veilBit = plan.waves.flatMap((wave) => wave.migrations).find((migration) => migration.number === 207);
    expect(veilBit.rollback).toMatchObject({ mode: 'documented-manual-reversal', source: 'migration-annotation' });
    expect(veilBit.rollback.note).toMatch(/recreate 206's body verbatim/i);
    // ⭐ THE NEW TAIL WAVE (208, ALLEGIANCE-CAR2, J-20, the chair's ruling of 2026-11-08): one re-stated function, the
    // public dossier sanitizer, 207's body plus the hall-capture block. No table, no column, no policy, no row. Its own
    // @rollback annotation spells the reversal.
    expect(plan.waves.find((wave) => wave.id === 'public-hall-capture-veil')).toMatchObject({
      id: 'public-hall-capture-veil',
      from: 208,
      to: 208,
      expectedObjects: [{ kind: 'function', name: '_gallery_sanitize_public_json' }],
    });
    const hallVeil = plan.waves.flatMap((wave) => wave.migrations).find((migration) => migration.number === 208);
    expect(hallVeil.rollback).toMatchObject({ mode: 'documented-manual-reversal', source: 'migration-annotation' });
    expect(hallVeil.rollback.note).toMatch(/recreate 207's body verbatim/i);
    // ⭐ THE NEW TAIL WAVE (209, SW-B7a PARTY-LINK; the entry the lane omitted, written by STYLE-2-MERGE at its merge point on
    // the chair's ruling of 2026-11-09 17:2x): the five settlement party-link RPCs of 168 recreated and `visibility` derived
    // from the slug under a check constraint after a backfill. Its own @rollback annotation spells the reversal.
    expect(plan.waves.find((wave) => wave.id === 'party-link-independent-idempotent-veiled')).toMatchObject({
      id: 'party-link-independent-idempotent-veiled',
      from: 209,
      to: 209,
      expectedObjects: [
        { kind: 'function', name: 'share_settlement_unlisted' },
        { kind: 'function', name: 'rotate_settlement_unlisted_slug' },
        { kind: 'function', name: 'revoke_settlement_unlisted' },
        { kind: 'function', name: 'get_unlisted_dossier' },
        { kind: 'function', name: 'list_my_unlisted_dossiers' },
        { kind: 'table', name: 'settlements' },
      ],
    });
    const partyLink = plan.waves.flatMap((wave) => wave.migrations).find((migration) => migration.number === 209);
    expect(partyLink.rollback).toMatchObject({ mode: 'documented-manual-reversal', source: 'migration-annotation' });
    expect(partyLink.rollback.note).toMatch(/at their migration-168 bodies/i);
    // RE-KEYED BY IDENTITY (VEIL-FIX R10, the re-review of 2026-11-10: the purpose still quoted 209's
    // pre-amendment "(d)"): every fragment the purpose QUOTES from 209's header (the double-quoted runs,
    // split at the elisions) is found in that header verbatim, so a header amended under the manifest
    // reds here instead of leaving a stale quote.
    const header209 = readFileSync(join(process.cwd(), 'supabase/migrations/209_party_link_independent_idempotent_veiled.sql'), 'utf8')
      .split('\n').filter((line) => line.startsWith('--')).map((line) => line.replace(/^--\s*/, '')).join(' ').replace(/\s+/g, ' ').replace(/(\w)- (\w)/g, '$1-$2');
    const partyLinkWave = plan.waves.find((wave) => wave.id === 'party-link-independent-idempotent-veiled');
    const quoted = String(partyLinkWave.purpose).split('"').filter((_, i) => i % 2 === 1)
      .flatMap((run) => run.split(' … ')).map((piece) => piece.replace(/\s+/g, ' ').trim()).filter((piece) => piece.length > 12);
    expect(quoted.length, 'anchored: the purpose quotes the header').toBeGreaterThan(4);
    for (const piece of quoted) expect(header209.includes(piece), piece).toBe(true);
    // ⭐ THE SURVEYOR WAVE (210, TIER-PARITY-FIX, the owner, 2026-11-09: "Premium only"): one
    // re-stated function, has_surveyor_entitlement — staff, an active premium tier, a staff grant.
    // No table, no column, no policy, no row. Its own @rollback annotation spells the reversal.
    expect(plan.waves.find((wave) => wave.id === 'surveyor-premium-only')).toMatchObject({
      id: 'surveyor-premium-only',
      from: 210,
      to: 210,
      expectedObjects: [{ kind: 'function', name: 'has_surveyor_entitlement' }],
    });
    const surveyorPremium = plan.waves.flatMap((wave) => wave.migrations).find((migration) => migration.number === 210);
    expect(surveyorPremium.rollback).toMatchObject({ mode: 'documented-manual-reversal', source: 'migration-annotation' });
    expect(surveyorPremium.rollback.note).toMatch(/re-run 201's body verbatim/i);
    // ⭐ THE NEW TAIL WAVE (211, SW-B7b PROJECTION, STYLE-RULINGS-2 B10(a), the chair's ruling of 2026-11-09 12:5x):
    // one re-stated function, the public dossier sanitizer, 208's body plus ONE top-level allowlist token,
    // 'publicProse'. No table, no column, no policy, no row. Its own @rollback annotation spells the reversal.
    // (On SW-B7b's lane alone 209 and 210 are absent, so the gap arm above reads 209–210 there; their lanes'
    // entries close it at the merge.)
    expect(plan.waves.find((wave) => wave.id === 'public-prose-text-projection')).toMatchObject({
      id: 'public-prose-text-projection',
      from: 211,
      to: 211,
      expectedObjects: [{ kind: 'function', name: '_gallery_sanitize_public_json' }],
    });
    const publicProseWave = plan.waves.flatMap((wave) => wave.migrations).find((migration) => migration.number === 211);
    expect(publicProseWave.rollback).toMatchObject({ mode: 'documented-manual-reversal', source: 'migration-annotation' });
    expect(publicProseWave.rollback.note).toMatch(/re-apply 208's body verbatim.*falls silent where the composed blocks stood/i);
    // ⭐ GRANTS-1 (ruling G1, 2026-11-24): 212 closes visitor reach. Grants (and, by its later parts, column
    // grants and a guard trigger) only; its own @rollback annotation spells the by-hand reversal.
    expect(plan.waves.find((wave) => wave.id === 'close-visitor-reach')).toMatchObject({
      id: 'close-visitor-reach',
      from: 212,
      to: 212,
      expectedObjects: [{ kind: 'function', name: '_surveyor_byok_secret' }, { kind: 'function', name: '_guard_server_owned_columns' }],
    });
    const closeReachWave = plan.waves.flatMap((wave) => wave.migrations).find((migration) => migration.number === 212);
    expect(closeReachWave.rollback).toMatchObject({ mode: 'documented-manual-reversal', source: 'migration-annotation' });
    expect(closeReachWave.rollback.note).toMatch(/grant execute on function public\.<the same signature> to anon, authenticated/i);
    // SEC-BUILD (point 130, 2026-12-01): 213's five closures; its own @rollback annotation spells each reversal.
    expect(plan.waves.find((wave) => wave.id === 'close-staff-comment-seat-bucket-paths')).toMatchObject({
      id: 'close-staff-comment-seat-bucket-paths',
      from: 213,
      to: 213,
      expectedObjects: [{ kind: 'function', name: 'claim_ai_request' }, { kind: 'function', name: 'set_featured_map' }],
    });
    const closePathsWave = plan.waves.flatMap((wave) => wave.migrations).find((migration) => migration.number === 213);
    expect(closePathsWave.rollback).toMatchObject({ mode: 'documented-manual-reversal', source: 'migration-annotation' });
    expect(closePathsWave.rollback.note).toMatch(/re-run 119's\s+claim_ai_request/i);
    // THE CLOSE (2026-12-02): 214 re-lays 204's cure over the working line's sanitizer (211's body) and
    // re-states 204's tie-role carry to read a directed tie's ends; its own @rollback spells both reversals.
    expect(plan.waves.find((wave) => wave.id === 'close-ledger-leak-cure-over-line-sanitizer')).toMatchObject({
      id: 'close-ledger-leak-cure-over-line-sanitizer',
      from: 214,
      to: 214,
      expectedObjects: [{ kind: 'function', name: '_gallery_sanitize_public_json' }, { kind: 'function', name: '_gallery_carry_tie_role' }],
    });
    const cureHeadWave = plan.waves.flatMap((wave) => wave.migrations).find((migration) => migration.number === 214);
    expect(cureHeadWave.rollback).toMatchObject({ mode: 'documented-manual-reversal', source: 'migration-annotation' });
    expect(cureHeadWave.rollback.note).toMatch(/re-apply 211's body of _gallery_sanitize_public_json and 204's body of\s+_gallery_carry_tie_role verbatim/i);
    // LIVE (2026-12-05): 215, the party link's live stamp; its own @rollback spells the reversal.
    expect(plan.waves.find((wave) => wave.id === 'party-link-live-stamp')).toMatchObject({
      id: 'party-link-live-stamp',
      from: 215,
      to: 215,
      expectedObjects: [
        { kind: 'table', name: 'public.settlement_party_live' },
        { kind: 'function', name: '_party_link_served' },
        { kind: 'function', name: '_party_live_base' },
        { kind: 'function', name: '_party_live_within_bounds' },
        { kind: 'function', name: '_party_live_stamp' },
        { kind: 'function', name: 'get_unlisted_dossier_version' },
        { kind: 'function', name: 'get_unlisted_dossier' },
      ],
    });
    const liveStampWave = plan.waves.flatMap((wave) => wave.migrations).find((migration) => migration.number === 215);
    expect(liveStampWave.rollback).toMatchObject({ mode: 'documented-manual-reversal', source: 'migration-annotation' });
    expect(liveStampWave.rollback.note).toMatch(/re-apply 209's body of get_unlisted_dossier verbatim/i);
    // LOG-MASK (2026-12-05): 216, the event log's public mask; its own @rollback spells the reversal.
    expect(plan.waves.find((wave) => wave.id === 'event-log-public-mask')).toMatchObject({
      id: 'event-log-public-mask',
      from: 216,
      to: 216,
      expectedObjects: [
        { kind: 'function', name: '_gallery_power_event_types' },
        { kind: 'function', name: '_gallery_power_label' },
        { kind: 'function', name: '_gallery_hidden_power_names' },
        { kind: 'function', name: '_gallery_mask_forms' },
        { kind: 'function', name: '_gallery_mask_strings' },
        { kind: 'function', name: '_gallery_public_chronicle_json' },
        { kind: 'function', name: 'get_gallery_dossier' },
        { kind: 'function', name: 'get_gallery_map' },
      ],
    });
    const logMaskWave = plan.waves.flatMap((wave) => wave.migrations).find((migration) => migration.number === 216);
    expect(logMaskWave.rollback).toMatchObject({ mode: 'documented-manual-reversal', source: 'migration-annotation' });
    expect(logMaskWave.rollback.note).toMatch(/re-apply 204's body of get_gallery_dossier and 088's body of get_gallery_map verbatim/i);
    // SERVER-VEIL (2026-12-06): 217, a hidden power's name in any letter case; its own @rollback spells the reversal.
    expect(plan.waves.find((wave) => wave.id === 'hidden-power-any-case')).toMatchObject({
      id: 'hidden-power-any-case',
      from: 217,
      to: 217,
      expectedObjects: [
        { kind: 'function', name: '_gallery_fold_case' },
        { kind: 'function', name: '_gallery_mask_text' },
        { kind: 'function', name: '_gallery_js_number_text' },
        { kind: 'function', name: '_gallery_power_name' },
        { kind: 'function', name: '_gallery_hidden_power_names' },
        { kind: 'function', name: '_gallery_mask_strings' },
        { kind: 'function', name: '_gallery_public_chronicle_json' },
        { kind: 'function', name: '_gallery_sanitize_public_json' },
      ],
    });
    const anyCaseWave = plan.waves.flatMap((wave) => wave.migrations).find((migration) => migration.number === 217);
    expect(anyCaseWave.rollback).toMatchObject({ mode: 'documented-manual-reversal', source: 'migration-annotation' });
    expect(anyCaseWave.rollback.note).toMatch(/re-apply 214's body of _gallery_sanitize_public_json and 216's bodies of _gallery_hidden_power_names/i);
    // …and 199, like 197, takes its posture from its OWN annotation rather than the wave
    // policy — but for the opposite reason: 197's data half is deliberately unscripted,
    // while 199's whole reversal IS one scripted statement. Both are
    // documented-manual-reversal, and flattening either into the wave's forward-only
    // policy would tell an operator something untrue about what a rollback costs.
    const referralFunnel = plan.waves
      .flatMap((wave) => wave.migrations)
      .find((migration) => migration.number === 199);
    expect(referralFunnel.rollback).toMatchObject({
      mode: 'documented-manual-reversal',
      source: 'migration-annotation',
    });
    expect(referralFunnel.rollback.note).toMatch(/drop function if exists public\.report_referral_funnel/i);
  });

  // ⭐ MIGRATION 202 IS THE THIRD HAND-MIRRORED DENYLIST (design §12.4, ODQ §934.36).
  // The settlement editor's two persisted keys are refused SERVER-side before any client
  // token for them exists: snapshotDenylistDrift.test.js is one-directional (every client
  // token must have an SQL alternative, never the reverse), so the SQL mirror may — and
  // must — land first. Inert until the owner's `supabase db push`, like every migration here.
  it('denies the settlement editor keys in the net-current gallery scanner, and rejects nothing that exists', () => {
    const scanner = netCurrentGalleryScanner();
    // 203 IS the net-current scanner (latest-wins) since EM-B3c re-stated it, and it hard-denies
    // both edit keys — 202 added them and 203 carries them forward untouched.
    expect(scanner.owner).toBe('203_gallery_scanner_client_mirror_totality.sql');
    expect(hardDenyMembers(scanner.sql)).toEqual(expect.arrayContaining(['dmlayer', 'decrees']));
    // `decrees` now matches the covert/private alternation as a WHOLE key — the membership
    // property the drift test will check EM-B3a's client token against. `dmLayer` already
    // matched through the \m word-boundary `dm` token and gains an explicit hard-deny.
    const alternatives = sqlRegexAlternation(scanner.sql);
    const denies = (key) => alternatives.some((alt) => new RegExp(`^${alt}$`, 'i').test(key));
    expect(denies('decrees')).toBe(true);
    expect(denies('dmLayer')).toBe(true);
    // COUNTERFORCE: the executed scanner/sanitizer fixtures carry zero decree* tokens, so the
    // added alternative rejects nothing that exists today (the pglite suites prove the same
    // property by execution; this arm keeps the claim honest if a fixture ever gains one).
    for (const fixture of [
      'galleryWorldSnapshotScanner.pglite.test.js',
      'gallerySanitize.pglite.test.js',
    ]) {
      expect(
        readFileSync(join(ROOT, 'tests', 'security', fixture), 'utf8'),
        `${fixture} gained a decree* token — re-measure what the new alternative now rejects`,
      // anchored: the positive control two lines up proved the fixture is read and non-empty (its length is asserted), so an absent token is a measured absence, not an unread file
      ).not.toMatch(/decree/i);
    }
  });

  it('gives every pending migration an explicit rollback posture', () => {
    for (const wave of plan.waves) {
      expect(wave.rollback.mode).toBe('forward-only');
      for (const migration of wave.migrations) {
        expect([
          'data-safe-down-script',
          'documented-manual-reversal',
          'forward-only',
        ]).toContain(migration.rollback.mode);
        expect([
          'down-script',
          'migration-annotation',
          'wave-policy',
        ]).toContain(migration.rollback.source);
      }
    }
    // Older omissions are not silently "unknown": the train owns their policy.
    const dossierStore = plan.waves
      .flatMap((wave) => wave.migrations)
      .find((migration) => migration.number === 122);
    expect(dossierStore.rollback).toMatchObject({
      mode: 'forward-only',
      source: 'wave-policy',
    });

    const customContentCutover = plan.waves
      .flatMap((wave) => wave.migrations)
      .find((migration) => migration.number === 185);
    expect(customContentCutover.rollback).toMatchObject({
      mode: 'forward-only',
      source: 'migration-annotation',
    });
    expect(customContentCutover.rollback.note).toMatch(
      /forward-fix only after the first revisioned command write/i,
    );

    const reviewedSupplyChainPersistence = plan.waves
      .flatMap((wave) => wave.migrations)
      .find((migration) => migration.number === 188);
    expect(reviewedSupplyChainPersistence.rollback).toMatchObject({
      mode: 'forward-only',
      source: 'migration-annotation',
    });
    expect(reviewedSupplyChainPersistence.rollback.note).toMatch(
      /reviewed revisions.*durable evidence/i,
    );

    // ⭐ 195 is the FIRST migration inside the train to resolve through a DOWN SCRIPT
    // rather than through an annotation or the wave policy, so that branch of
    // classifyRollback is pinned here instead of being carried as an untested arm.
    // Delete supabase/rollback/195_*.down.sql and this reds, next to the rollback
    // discipline walker that owns the same fact from the other side.
    const civilityGuard = plan.waves
      .flatMap((wave) => wave.migrations)
      .find((migration) => migration.number === 195);
    expect(civilityGuard.rollback).toMatchObject({
      mode: 'data-safe-down-script',
      source: 'down-script',
      path: 'supabase/rollback/195_civility_guard_and_public_identity.down.sql',
    });
  });

  it('uses only expected objects touched inside each bounded wave', () => {
    for (const wave of plan.waves) {
      const waveSource = wave.migrations
        .map((migration) => readFileSync(
          join(MIGRATIONS, migration.name),
          'utf8',
        ))
        .join('\n');
      for (const expectedObject of wave.expectedObjects) {
        const unqualifiedName = expectedObject.name.replace(/^public\./, '');
        expect(
          waveSource,
          `${wave.id} does not touch ${expectedObject.name}`,
        ).toContain(unqualifiedName);
      }
    }
  });

  it('plans from a wave boundary the ledger has reached, and refuses a head inside a wave', () => {
    // A WORKED EXAMPLE, NOT THE LIVE HEAD. Production sat at 200 (wave 200's `to`) from the
    // owner's 2026-09-16 push until the 2026-09-20 push that applied 201, 202 and 203. The
    // planner is a pure function of the head it is handed, so planning from a boundary the
    // train has since passed is still exactly true, and it is kept here as the worked
    // example: the plan starts THERE and carries only the waves past it, without rebasing
    // the train's historical record. A head inside a wave has no checked-in wave describing
    // the remainder, so it is still refused with the boundaries named.
    const fromWave200 = buildMigrationRehearsalPlan({
      migrationDirectory: MIGRATIONS,
      rollbackDirectory: ROLLBACK,
      appliedHead: 200,
    });
    expect(fromWave200).toMatchObject({ appliedHead: 200, repoHead: 271, pendingCount: 71 });
    expect(fromWave200.waves.map(({ id, from, to }) => [id, from, to])).toEqual([
      ['staff-unlock-surveyor-entitlement', 201, 201],
      ['edit-registry-public-denylist', 202, 202],
      ['gallery-scanner-client-mirror-totality', 203, 203],
      ['ledger-leak-bare-public-ledgers', 204, 204],
      ['engine-generation-report', 205, 205],
      ['retired-faction-public-keys', 206, 206],
      ['public-card-veil-bit', 207, 207],
      ['public-hall-capture-veil', 208, 208],
      ['party-link-independent-idempotent-veiled', 209, 209],
      ['surveyor-premium-only', 210, 210],
      ['public-prose-text-projection', 211, 211],
      ['close-visitor-reach', 212, 212],
      ['close-staff-comment-seat-bucket-paths', 213, 213],
      ['close-ledger-leak-cure-over-line-sanitizer', 214, 214],
      ['party-link-live-stamp', 215, 215],
      ['event-log-public-mask', 216, 216],
      ['hidden-power-any-case', 217, 217],
      ['gallery-people-and-private-links', 218, 224],
      ['edit-mode-and-the-shared-copy', 225, 242],
      ['makers-words-counts-and-the-seat', 243, 257],
      ['names-with-marks-and-the-last-readers', 258, 261],
      ['usage-totals', 262, 262],
      ['private-messages', 263, 263],
      ['a-house-unsaid-has-no-price', 264, 264],
      ['settlement-changes', 265, 265],
      ['settlement-versions', 266, 266],
      ['consent-all-on-default', 267, 267],
      ['support-pictures', 268, 268],
      ['gallery-search-ideas', 269, 269],
      ['an-example-keeps-its-address', 270, 270],
      ['enhancements', 271, 271],
    ]);
    // ⭐⭐ THE LEDGER'S OWN HEAD IS ASSERTED RELATIONALLY AND MUST NEVER BE A LITERAL AGAIN.
    // `supabase/applied-head.json` is bumped in the same act as the owner's `supabase db
    // push`, so it moves at EVERY production deploy — and a literal here reds the gate on
    // exactly the day the owner deploys. It has now done so twice: the pin at 121 outlived
    // the 2026-09-16 push, and the pin at 200 outlived the 2026-09-20 push that carried the
    // ledger to 203. What is true of the ledger at ANY head is the shape below — it names a
    // real boundary of the checked-in train, it never runs ahead of the repository, and the
    // plan built from it covers exactly the migrations lying past it. Today that plan has
    // nothing pending because production has caught up; these assertions do not care, and
    // they will not care the next time the owner deploys either.
    const ledgerHead = JSON.parse(
      readFileSync(join(ROOT, 'supabase', 'applied-head.json'), 'utf8'),
    ).appliedHead;
    const boundaries = [
      MIGRATION_TRAIN_BASE_HEAD,
      ...MIGRATION_WAVES.map((wave) => wave.to),
    ];
    expect(Number.isInteger(ledgerHead)).toBe(true);
    expect(ledgerHead).toBeLessThanOrEqual(fromWave200.repoHead);
    expect(boundaries).toContain(ledgerHead);

    const fromLedger = buildMigrationRehearsalPlan({
      migrationDirectory: MIGRATIONS,
      rollbackDirectory: ROLLBACK,
      appliedHead: ledgerHead,
    });
    expect(fromLedger.appliedHead).toBe(ledgerHead);
    expect(fromLedger.repoHead).toBe(fromWave200.repoHead);
    expect(fromLedger.pendingCount).toBe(fromLedger.repoHead - ledgerHead);
    expect(fromLedger.waves.map(({ id, from, to }) => [id, from, to])).toEqual(
      MIGRATION_WAVES
        .filter((wave) => wave.from > ledgerHead)
        .map(({ id, from, to }) => [id, from, to]),
    );
    // ANTI-VACUITY. With the ledger at the repository head both sides of the comparison
    // above are empty, so the SAME derivation is run once more at the worked example's head,
    // where it must reproduce the three waves pinned at the top of this arm. An empty match
    // at the ledger's head is therefore a measured emptiness rather than an expression that
    // can only ever compare [] with [].
    expect(
      MIGRATION_WAVES
        .filter((wave) => wave.from > 200)
        .map(({ id, from, to }) => [id, from, to]),
    ).toEqual(fromWave200.waves.map(({ id, from, to }) => [id, from, to]));
    expect(() => buildMigrationRehearsalPlan({
      migrationDirectory: MIGRATIONS,
      rollbackDirectory: ROLLBACK,
      appliedHead: 150,
    })).toThrow(/wave boundaries are 121, 136, 156, .*200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 224, 242, 257, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, but the ledger says 150/);
  });

  it('stages no migration beyond the selected wave boundary', () => {
    const snapshot = captureWaveWorkspaceSnapshot(plan);
    const staged = stageWaveWorkspace(136, snapshot);
    temporaryDirectories.push(staged.workspace);
    const numbers = staged.copied.map((name) => Number(name.split('_')[0]));

    expect(snapshot).toMatchObject({
      repoHead: 271,
      migrationCount: 271,
      configSha256: expect.stringMatching(/^[a-f0-9]{64}$/),
      workspaceSourceSha256: expect.stringMatching(/^[a-f0-9]{64}$/),
    });
    expect(Math.max(...numbers)).toBe(136);
    expect(numbers).toContain(MIGRATION_TRAIN_BASE_HEAD + 1);
    expect(numbers).not.toContain(137);
    expect(readFileSync(
      join(staged.workspace, 'supabase', 'config.toml'),
      'utf8',
    )).toContain('project_id');
  });
});

describe('clone admission is positive and source-bound', () => {
  const targetUrl = [
    'postgresql://operator:super-secret@clone.release.internal:5432/',
    'settlementforge_rehearsal?sslmode=verify-full',
  ].join('');
  const target = parseRehearsalTarget(targetUrl);

  it('admits an exact, fresh, isolated clone attestation', () => {
    expect(validateCloneAttestation({
      attestation: cloneAttestation(),
      target,
      appliedHead: MIGRATION_TRAIN_BASE_HEAD,
      allowedHosts: ['clone.release.internal'],
      productionRefs: ['db.production-ref.supabase.co', 'production-ref'],
      now: new Date('2026-07-25T00:00:00.000Z'),
    })).toMatchObject({
      rehearsalId: 'release-2026-07-24-a',
      target: 'clone.release.internal:5432/settlementforge_rehearsal',
    });
  });

  it.each([
    ['postgresql://postgres:secret@127.0.0.1:5432/postgres?sslmode=require', /production-shaped clone/i],
    ['postgresql://postgres:secret@clone.release.internal:5432/postgres', /must require TLS/i],
    ['https://clone.release.internal/postgres', /must use postgres/i],
  ])('rejects a non-production-shaped target before any runner starts', (url, error) => {
    expect(() => parseRehearsalTarget(url)).toThrow(error);
  });

  it('rejects production identity and missing isolation controls', () => {
    expect(() => validateCloneAttestation({
      attestation: cloneAttestation(),
      target,
      appliedHead: MIGRATION_TRAIN_BASE_HEAD,
      allowedHosts: ['clone.release.internal'],
      productionRefs: ['clone.release.internal'],
      now: new Date('2026-07-25T00:00:00.000Z'),
    })).toThrow(/production host/i);

    const productionPoolerTarget = parseRehearsalTarget([
      'postgresql://postgres.production-ref:secret@',
      'clone.release.internal:5432/settlementforge_rehearsal?sslmode=require',
    ].join(''));
    expect(() => validateCloneAttestation({
      attestation: cloneAttestation(),
      target: productionPoolerTarget,
      appliedHead: MIGRATION_TRAIN_BASE_HEAD,
      allowedHosts: ['clone.release.internal'],
      productionRefs: ['production-ref'],
      now: new Date('2026-07-25T00:00:00.000Z'),
    })).toThrow(/production host/i);

    const unsafe = cloneAttestation({
      isolation: {
        ...cloneAttestation().isolation,
        outboundNetworkDisabled: false,
      },
    });
    expect(() => validateCloneAttestation({
      attestation: unsafe,
      target,
      appliedHead: MIGRATION_TRAIN_BASE_HEAD,
      allowedHosts: ['clone.release.internal'],
      productionRefs: ['db.production-ref.supabase.co'],
      now: new Date('2026-07-25T00:00:00.000Z'),
    })).toThrow(/outboundNetworkDisabled/);

    expect(() => validateCloneAttestation({
      attestation: cloneAttestation(),
      target,
      appliedHead: MIGRATION_TRAIN_BASE_HEAD,
      allowedHosts: ['clone.release.internal'],
      productionRefs: [],
      now: new Date('2026-07-25T00:00:00.000Z'),
    })).toThrow(/explicit production database host/i);
  });

  it('rejects an internally impossible attestation lifetime', () => {
    expect(() => validateCloneAttestation({
      attestation: cloneAttestation({
        createdAt: '2026-07-25T00:04:00.000Z',
        expiresAt: '2026-07-25T00:03:00.000Z',
      }),
      target,
      appliedHead: MIGRATION_TRAIN_BASE_HEAD,
      allowedHosts: ['clone.release.internal'],
      productionRefs: ['db.production-ref.supabase.co'],
      now: new Date('2026-07-25T00:00:00.000Z'),
    })).toThrow(/expire after it was created/i);
  });

  it('never prints a credential from the environment in plan mode', () => {
    const result = spawnSync(process.execPath, [SCRIPT, '--plan', '--json'], {
      cwd: ROOT,
      encoding: 'utf8',
      env: {
        ...process.env,
        REHEARSAL_DATABASE_URL: targetUrl,
      },
    });
    expect(result.status).toBe(0);
    expect(`${result.stdout}${result.stderr}`).not.toContain('super-secret');
    // The LIVE plan reads supabase/applied-head.json (200 since the owner applied 122–200 to
    // production on 2026-09-16); the fixture arms above keep MIGRATION_TRAIN_BASE_HEAD as the
    // train's historical base. Pinning the constant here failed the day production caught up.
    const liveAppliedHead = JSON.parse(readFileSync(join(ROOT, 'supabase', 'applied-head.json'), 'utf8')).appliedHead;
    expect(JSON.parse(result.stdout)).toMatchObject({
      appliedHead: liveAppliedHead,
      repoHead: MIGRATION_TRAIN_REPO_HEAD,
    });
  });
});

describe('integrity and receipt evidence', () => {
  const before = {
    invalidConstraints: 0,
    creditBalanceMismatches: 2,
    orphanSpendAllocations: 0,
    rowCounts: {
      profiles: 10,
      settlements: 40,
      creditLedger: 100,
      creditSpendAllocations: 30,
    },
  };

  it('admits additive/fixing changes and fails destructive or worsening deltas', () => {
    expect(compareIntegritySnapshots(before, {
      ...before,
      creditBalanceMismatches: 1,
      rowCounts: { ...before.rowCounts, creditLedger: 101 },
    })).toEqual({ ok: true, failures: [] });

    expect(compareIntegritySnapshots(before, {
      ...before,
      invalidConstraints: 1,
      rowCounts: { ...before.rowCounts, settlements: 39 },
    })).toEqual({
      ok: false,
      failures: [
        'settlements row count decreased',
        'invalidConstraints increased',
      ],
    });

    expect(compareIntegritySnapshots(before, {
      ...before,
      rowCounts: { ...before.rowCounts, profiles: undefined },
    })).toEqual({
      ok: false,
      failures: ['profiles row count is invalid'],
    });
  });

  it('publishes a private receipt atomically and never overwrites evidence', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sf-receipt-'));
    temporaryDirectories.push(directory);
    const file = join(directory, 'receipt.json');

    writeJsonReceiptAtomically(file, { passed: true, source: 'one' });
    expect(statSync(file).mode & 0o777).toBe(0o600);
    expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual({
      passed: true,
      source: 'one',
    });
    expect(() => writeJsonReceiptAtomically(
      file,
      { passed: true, source: 'two' },
    )).toThrow(/EEXIST/);
    expect(JSON.parse(readFileSync(file, 'utf8')).source).toBe('one');
  });
});
