/**
 * fortuneLawWiring.test.js — THE FORTUNE LAW (FS5), WIRED, LANDED DARK, LIT AT THE FLIP (FORTUNE-1, unit U1).
 *
 * ⭐ WHAT THIS FILE PROVES. A fourth birth law, `_fortuneLawVersion`, rides the create boundary
 * beside the density and living-content laws (and the seat law, on its own lane), shaped exactly
 * like the seat law's U1, so every later unit of the build (U2 fortune, U3 standing) can ask "was
 * this world born under the fortune law?" through ONE reader (`src/domain/fortune/fortuneLaw.js`).
 * It landed DARK: its dial sat at the default, so `birthConfig` minted nothing and no byte of any
 * born world, golden or born fixture moved. The light was never a lane's, and never before the
 * seat's law: it came at the flip of 2026-11-23, in the same commit as the seat's.
 *
 * THE ARMS, in the brief's order:
 *   1. CREATE (lit, the product path) — `_fortuneLawVersion: 3` (2 until 2026-12-24) on every birth (its own key only:
 *      the one pin of `birthConfig(null)` is `tests/domain/generationLawsSavedPlace.test.js` (g),
 *      E61 (5), which holds the dark proof that birthConfig writes not one byte more than its mints).
 *   2. CREATE/CLAMP (lit) — an incoming `_fortuneLawVersion` (the Library-Load hop, walked) is
 *      clamped away and the dial's own is minted: an imported marker never decides a birth.
 *   3. READ — the closed membership read, from a config, a settlement's `config` and a
 *      settlement's `_config`; everything that is not an enabled version fails closed to 1.
 *   4. THE REGISTER — `GENERATION_LAWS.fortune` is a WIRED row whose why says the dial is lit.
 *   5. CREATE (lit, fired deliberately) — through the seat file's own seam (a mocked law module,
 *      the boundary re-imported), the mint reaches `birthConfig` and the clamp does not defeat
 *      it; and the real reader still reads a markerless world as 1 under a lit dial.
 *   6. THE TUNING TABLE — `FORTUNE_LAW_TUNING` is deep-frozen, and its two size maps name exactly
 *      the six sizes of the density ladder (read from `TIER_ORDER`, never re-typed here).
 *   7. THE HEADER — the leaf's own text says the law is never lit before the seat's law.
 *
 * @enforced-by this test
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it, vi } from 'vitest';

import {
  birthConfig,
  GENERATION_LAWS,
} from '../../src/domain/density/densityCreateBoundary.js';
import {
  DEFAULT_FORTUNE_LAW_VERSION,
  FORTUNE_LAW_CONFIG_KEY,
  FORTUNE_LAW_TUNING,
  FORTUNE_LAW_VERSIONS,
  GOODS_ACCOUNT_LAW_VERSION,
  NEW_SETTLEMENT_FORTUNE_LAW_VERSION,
  SIZE_RELATIVE_FORTUNE_LAW_VERSION,
  hasGoodsAccount,
  isSizeRelativeFortune,
  newSettlementFortuneLaw,
  readFortuneLawVersion,
  resolveFortuneLawVersion,
} from '../../src/domain/fortune/fortuneLaw.js';
import { TIER_ORDER } from '../../src/domain/density/densityBands.js';
import { isAllowedConfigKey } from '../../src/store/configSlice.js';
// The Library's Load runs a saved `settlement._config` through this before `updateConfig`; the
// clamp arm walks that hop rather than asserting about it (the seat clamp arm's shape).
import { migrateSettlementConfig } from '../../src/lib/settlementConfigMigration.js';

const CONFIG = Object.freeze({ settType: 'town' });
const LEAF_REL = 'src/domain/fortune/fortuneLaw.js';

/** Re-import the create boundary with the fortune law's module replaced by a LIT one: the seam
 *  `seatLawWiring.test.js :: boundaryWithLitSeatLaw` uses for the same proof. The product dial is
 *  never touched; the real module's reader is kept, and only the dial and the mint are lit. Torn
 *  down with the module registry. */
async function boundaryWithLitFortuneLaw() {
  vi.resetModules();
  vi.doMock('../../src/domain/fortune/fortuneLaw.js', async (importOriginal) => {
    const actual = await importOriginal();
    return {
      ...actual,
      NEW_SETTLEMENT_FORTUNE_LAW_VERSION: actual.SIZE_RELATIVE_FORTUNE_LAW_VERSION,
      newSettlementFortuneLaw: () => ({
        [actual.FORTUNE_LAW_CONFIG_KEY]: actual.SIZE_RELATIVE_FORTUNE_LAW_VERSION,
      }),
    };
  });
  return import('../../src/domain/density/densityCreateBoundary.js');
}

function tearDownLitFortuneLaw() {
  vi.doUnmock('../../src/domain/fortune/fortuneLaw.js');
  vi.resetModules();
}

/** Every object reachable from `value` (itself included), arrays among them. */
function objectsWithin(value, seen = []) {
  if (value === null || typeof value !== 'object') return seen;
  seen.push(value);
  for (const child of Object.values(value)) objectsWithin(child, seen);
  return seen;
}

describe('the account of goods and services comes with version 3', () => {
  it('is asked of a version or of a settlement; no world is minted under it yet', () => {
    expect([1, 2, 3, 4, '3', NaN, undefined, null].map(hasGoodsAccount)).toEqual([false, false, true, false, false, false, false, false]);
    expect(hasGoodsAccount({ config: { [FORTUNE_LAW_CONFIG_KEY]: 3 } })).toBe(true);
    expect(hasGoodsAccount({ _config: { [FORTUNE_LAW_CONFIG_KEY]: 3 } })).toBe(true);
    expect(hasGoodsAccount({ config: {} })).toBe(false);
    expect(hasGoodsAccount(newSettlementFortuneLaw())).toBe(true);
  });
});

describe('the fortune law (FS5) is WIRED and lands DARK', () => {
  it('the vocabulary: one key, three versions, the dial at the newest', () => {
    expect(FORTUNE_LAW_CONFIG_KEY).toBe('_fortuneLawVersion');
    expect([...FORTUNE_LAW_VERSIONS]).toEqual([1, 2, 3]);
    expect(Object.isFrozen(FORTUNE_LAW_VERSIONS)).toBe(true);
    expect(DEFAULT_FORTUNE_LAW_VERSION).toBe(FORTUNE_LAW_VERSIONS[0]);
    expect(SIZE_RELATIVE_FORTUNE_LAW_VERSION).toBe(FORTUNE_LAW_VERSIONS[1]);
    expect(DEFAULT_FORTUNE_LAW_VERSION).toBe(1);
    expect(SIZE_RELATIVE_FORTUNE_LAW_VERSION).toBe(2);
    expect([GOODS_ACCOUNT_LAW_VERSION, FORTUNE_LAW_VERSIONS[2]]).toEqual([3, 3]);
    // the lit dial (the flip, 2026-11-23): this arm pinned the default and a mint of {} until that day, and 2 until the account of
    // goods and services came (2026-12-24)
    expect(
      NEW_SETTLEMENT_FORTUNE_LAW_VERSION,
      'the fortune dial is not lit. It was lit at the flip (2026-11-23), never before the seat\'s law,'
      + ' and reverting it is the same one line that moves every born pin at once; revert this arm with it, never before.',
    ).toBe(GOODS_ACCOUNT_LAW_VERSION);
    expect(newSettlementFortuneLaw()).toEqual({ _fortuneLawVersion: 3 });
  });

  // ── 1. CREATE (lit) ──────────────────────────────────────────────────────────
  it('1. CREATE (lit): birthConfig carries _fortuneLawVersion: 3 — its own key only, on a config, null and undefined', () => {
    const born = birthConfig({ ...CONFIG });
    // the lit dial (the flip, 2026-11-23): this arm pinned the marker absent until that day
    expect(Object.hasOwn(born, FORTUNE_LAW_CONFIG_KEY)).toBe(true);
    expect(born[FORTUNE_LAW_CONFIG_KEY]).toBe(GOODS_ACCOUNT_LAW_VERSION);
    expect(isSizeRelativeFortune(born)).toBe(true);
    // ⭐ THE WHOLE VALUE OF `birthConfig(null)` IS PINNED ONCE, NOT HERE (CLOSE-1 JOIN, the chair's E61 (5),
    // COMMON-RULES 14 (c)): `tests/domain/generationLawsSavedPlace.test.js` (g) pins it from every register row's own
    // mint, dark and lit. This arm keeps the fortune law's own key: present on every birth since its dial was lit
    // (absent while it was dark).
    for (const empty of [null, undefined]) {
      expect(birthConfig(empty)[FORTUNE_LAW_CONFIG_KEY], `birthConfig(${empty})`).toBe(GOODS_ACCOUNT_LAW_VERSION);
    }
  });

  // ── 2. CREATE/CLAMP (lit) ────────────────────────────────────────────────────
  it('2. CREATE (THE CLAMP, LIT): an incoming _fortuneLawVersion is clamped away and the dial mints 3 — an imported marker never decides a birth', () => {
    // THE LIT CLAMP (the flip, 2026-11-23): this arm drove an incoming 2 against the dark dial until that day. Lit, the
    // mint re-adds its own, so the adversarial direction is now an imported LAW-1 world's marker (the living-content file's
    // lit clamp arm's shape). Each hop of the Library-Load path is measured, so this arm cannot go green because the
    // path stopped existing: the saved config survives the migration with its marker, and the store's `updateConfig`
    // admits the underscore family by prefix.
    const hydrated = migrateSettlementConfig({ ...CONFIG, [FORTUNE_LAW_CONFIG_KEY]: DEFAULT_FORTUNE_LAW_VERSION });
    expect(
      hydrated[FORTUNE_LAW_CONFIG_KEY],
      'migrateSettlementConfig stopped carrying the marker — this arm no longer tests the'
      + ' Library-Load path it was written for',
    ).toBe(DEFAULT_FORTUNE_LAW_VERSION);
    expect(isAllowedConfigKey(FORTUNE_LAW_CONFIG_KEY)).toBe(true);
    // THE POSITIVE CONTROL: unclamped, that config really is a law-1 world.
    expect(isSizeRelativeFortune(hydrated)).toBe(false);
    expect(resolveFortuneLawVersion(hydrated)).toBe(DEFAULT_FORTUNE_LAW_VERSION);

    const born = birthConfig(hydrated);
    expect(
      born[FORTUNE_LAW_CONFIG_KEY],
      'the incoming marker survived birthConfig — a birth\'s fortune law is no longer the dial\'s law',
    ).toBe(GOODS_ACCOUNT_LAW_VERSION);
    expect(isSizeRelativeFortune(born)).toBe(true);
    expect(resolveFortuneLawVersion(born)).toBe(GOODS_ACCOUNT_LAW_VERSION);
    // …and a marker for a version that HAS NOT SHIPPED loses too, the same rule a future version would arrive by.
    expect(birthConfig(migrateSettlementConfig({ ...CONFIG, [FORTUNE_LAW_CONFIG_KEY]: 4 }))[FORTUNE_LAW_CONFIG_KEY]).toBe(GOODS_ACCOUNT_LAW_VERSION);
    // The clamp takes the marker and NOTHING ELSE: every other incoming key is carried, and the
    // lit laws add exactly their own keys.
    expect(born).toEqual(birthConfig(migrateSettlementConfig({ ...CONFIG })));
  });

  // ── 3. READ ──────────────────────────────────────────────────────────────────
  it('3. READ: resolveFortuneLawVersion reads 2 from a config, a settlement\'s config and its _config; everything else fails closed to 1', () => {
    expect(resolveFortuneLawVersion({ [FORTUNE_LAW_CONFIG_KEY]: 2 })).toBe(2);
    expect(resolveFortuneLawVersion({ config: { [FORTUNE_LAW_CONFIG_KEY]: 2 } })).toBe(2);
    expect(resolveFortuneLawVersion({ _config: { [FORTUNE_LAW_CONFIG_KEY]: 2 } })).toBe(2);
    expect(isSizeRelativeFortune({ [FORTUNE_LAW_CONFIG_KEY]: 2 })).toBe(true);
    expect(isSizeRelativeFortune({ config: { [FORTUNE_LAW_CONFIG_KEY]: 2 } })).toBe(true);
    expect(isSizeRelativeFortune({ _config: { [FORTUNE_LAW_CONFIG_KEY]: 2 } })).toBe(true);

    expect([readFortuneLawVersion(3), isSizeRelativeFortune({ config: { [FORTUNE_LAW_CONFIG_KEY]: 3 } })]).toEqual([3, true]); // version 3 is version 2 with the account

    // FAIL CLOSED — absent, a string, an unshipped version, null, NaN, an empty bag.
    const failClosed = [undefined, '2', '3', 4, null, Number.NaN, {}];
    for (const value of failClosed) {
      expect(readFortuneLawVersion(value), `readFortuneLawVersion(${String(value)})`).toBe(1);
      for (const shape of [
        { [FORTUNE_LAW_CONFIG_KEY]: value },
        { config: { [FORTUNE_LAW_CONFIG_KEY]: value } },
        { _config: { [FORTUNE_LAW_CONFIG_KEY]: value } },
      ]) {
        expect(resolveFortuneLawVersion(shape), `resolve ${JSON.stringify(shape)}`).toBe(1);
        expect(isSizeRelativeFortune(shape)).toBe(false);
      }
    }
    for (const bag of [undefined, null, {}, '2', 3, Number.NaN, { config: null }, { _config: 'x' }]) {
      expect(resolveFortuneLawVersion(bag), `resolve ${String(bag)}`).toBe(1);
      expect(isSizeRelativeFortune(bag)).toBe(false);
    }
    // The explicit default is a v1 world, not a marker of anything else.
    expect(resolveFortuneLawVersion({ [FORTUNE_LAW_CONFIG_KEY]: 1 })).toBe(1);
    // A settlement's own `config` is read FIRST (the order `regenSection` reads), so a
    // markerless config is not overridden by a lit `_config` echo.
    expect(resolveFortuneLawVersion({ config: {}, _config: { [FORTUNE_LAW_CONFIG_KEY]: 2 } })).toBe(1);
  });

  // ── 4. THE REGISTER ──────────────────────────────────────────────────────────
  it('4. GENERATION_LAWS.fortune is a WIRED row that says the dial is lit, and why', () => {
    const row = GENERATION_LAWS.fortune;
    expect(row, 'the create boundary carries no fortune-law row').toBeTruthy();
    expect(row.configKey).toBe('_fortuneLawVersion');
    expect(row.configKey).toBe(FORTUNE_LAW_CONFIG_KEY);
    expect(row.mint).toBe('newSettlementFortuneLaw');
    expect(row.dial).toBe('NEW_SETTLEMENT_FORTUNE_LAW_VERSION');
    expect(row.module).toBe(LEAF_REL);
    expect(row.wiring).toBe('WIRED');
    expect(String(row.why).length).toBeGreaterThan(60);
    // the lit why (the flip, 2026-11-23): this arm matched /\bdark\b/i until that day
    expect(row.why).toMatch(/\bDIAL IS LIT\b/);
    expect(row.why).toMatch(/owner/i);
    // THE TOOTH (the chair's Q6): with the quoted history cut out, the text holds no "dark"
    const history = /This row read ".*" until that day\./;
    expect(row.why).toMatch(history);
    const outside = String(row.why).replace(history, '');
    expect(outside).toMatch(/\bDIAL IS LIT\b/);
    // anchored: the quoted history is matched above and the lit sentence survives the cut, so the read is live
    expect(outside).not.toMatch(/\bdark\b/i);
  });

  // ── 5. CREATE (lit, fired deliberately) ──────────────────────────────────────
  it('5. CREATE (LIT, fired deliberately): the mint reaches birthConfig, and the clamp does not defeat it', async () => {
    // THE ANTI-VACUITY ARM FOR ARMS 1 AND 2: without it "birthConfig writes nothing" is equally
    // true of a boundary that never calls the mint at all.
    const mod = await boundaryWithLitFortuneLaw();
    try {
      const lit = await import('../../src/domain/fortune/fortuneLaw.js');
      expect(lit.NEW_SETTLEMENT_FORTUNE_LAW_VERSION).toBe(SIZE_RELATIVE_FORTUNE_LAW_VERSION);
      expect(lit.newSettlementFortuneLaw()).toEqual({ _fortuneLawVersion: 2 });

      const minted = mod.birthConfig({ ...CONFIG });
      expect(
        minted[FORTUNE_LAW_CONFIG_KEY],
        'the fortune mint is not reaching birthConfig — every dark arm in this file is vacuous',
      ).toBe(SIZE_RELATIVE_FORTUNE_LAW_VERSION);
      expect(lit.isSizeRelativeFortune(minted)).toBe(true);
      // Exactly one key more than the dark birth: the fortune marker, and nothing else moved.
      expect(minted).toEqual({ ...birthConfig({ ...CONFIG }), [FORTUNE_LAW_CONFIG_KEY]: 2 });
      // The mint is spread LAST, so an incoming dark (or unshipped) marker is overruled by the dial.
      expect(mod.birthConfig({ ...CONFIG, [FORTUNE_LAW_CONFIG_KEY]: 1 })[FORTUNE_LAW_CONFIG_KEY]).toBe(2);
      expect(mod.birthConfig({ ...CONFIG, [FORTUNE_LAW_CONFIG_KEY]: 4 })[FORTUNE_LAW_CONFIG_KEY]).toBe(2);
      // READ (LIT dial): the real reader still reads a markerless world as 1 — the version comes
      // from the world's own config and never from the dial.
      expect(lit.resolveFortuneLawVersion({})).toBe(DEFAULT_FORTUNE_LAW_VERSION);
      expect(lit.resolveFortuneLawVersion({ ...CONFIG })).toBe(DEFAULT_FORTUNE_LAW_VERSION);
      expect(lit.isSizeRelativeFortune({ config: { ...CONFIG } })).toBe(false);
    } finally {
      tearDownLitFortuneLaw();
    }
  });

  // ── 6. THE TUNING TABLE ──────────────────────────────────────────────────────
  it('6. FORTUNE_LAW_TUNING is deep-frozen, and its two size maps name exactly the six sizes', () => {
    const within = objectsWithin(FORTUNE_LAW_TUNING);
    // A real denominator: the table, standing, the three maps beneath it and six ranges at least.
    expect(within.length).toBeGreaterThanOrEqual(1 + 1 + 3 + TIER_ORDER.length);
    const thawed = within.filter((node) => !Object.isFrozen(node));
    expect(thawed, 'a nested object of the law\'s table is writable — a DRAFT figure must change'
      + ' only by an edit of the leaf, never by a caller').toEqual([]);

    const sizes = [...TIER_ORDER].sort();
    expect(sizes.length).toBe(6);
    expect(Object.keys(FORTUNE_LAW_TUNING.depthExpectation).sort()).toEqual(sizes);
    expect(Object.keys(FORTUNE_LAW_TUNING.standing.defenceUsualRange).sort()).toEqual(sizes);
    // Each usual range is a [low, high] pair of band names.
    for (const size of TIER_ORDER) {
      const range = FORTUNE_LAW_TUNING.standing.defenceUsualRange[size];
      expect(range, size).toHaveLength(2);
      for (const band of range) expect(typeof band, `${size} ${band}`).toBe('string');
    }
  });

  // ── 7. THE HEADER ────────────────────────────────────────────────────────────
  it('7. the leaf\'s header says the fortune law is never lit before the seat\'s law', () => {
    const text = readFileSync(join(process.cwd(), LEAF_REL), 'utf8');
    const header = text.slice(0, text.indexOf('*/'));
    expect(header).toMatch(/NEVER LIT BEFORE THE SEAT'S LAW/);
    expect(header).toContain('src/domain/seat/seatLaw.js');
    expect(header).toMatch(/A WORLD BORN BEFORE THE LIGHT NEVER CHANGES/);
    // the lit header (the flip, 2026-11-23): this arm matched /\bDARK\b/ until that day; it pins the order the words now state
    expect(header).toMatch(/LIT WITH THE SEAT'S LAW, IN ONE COMMIT, NEVER BEFORE IT/);
    // The leaf imports nothing: no cycle can form through it. The liveness anchor first: the
    // text read is the leaf itself (it declares the mint), so an absent import is the leaf's.
    expect(text).toMatch(/^export function newSettlementFortuneLaw\(\)/m);
    // anchored: the text is proven to be the leaf's own source by the declaration pinned above
    expect(text).not.toMatch(/^\s*import\s/m);
  });
});
