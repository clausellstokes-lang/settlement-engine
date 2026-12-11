/**
 * factLayers.walker.test.js — W2-A-LEAVES's first guard (the second wave's charter, the amendment of record
 * 292, item 2; the procedure SOP-POOLS-AND-CONDITIONS §1, §7.1): ONE FACT, ONE LEAF, AND NOTHING READS AT
 * OR ABOVE ITS OWN LAYER.
 *
 * THE TABLE. `src/domain/facts/factLayers.js` gives every leaf its layer and the strata it reads;
 * `tests/lint/factLayers.poolTable.json` gives every corpus pool its layer. This walker holds both to the
 * source:
 *   - every vocabulary dimension's home, and every getter of `factsOf`, has a leaf row;
 *   - every leaf's declared reads are EXACTLY what it touches on a fixed grid of sixteen births (six sizes,
 *     calm and under crises), traced by a proxy; a stored field no stratum places is red;
 *   - every corpus pool has a row, and no row outlives its pool.
 * THE LAW, three arms, each against the shrink-only register `tests/lint/factLayers.register.json`:
 *   LEAVES   a leaf that touches a stratum at or above its layer;
 *   POOLS    a pool whose lines declare or name a fact at or above the pool's layer;
 *   READERS  the defence-reader walker generalised to every homed fact: a line outside a fact's home that
 *            answers it again by a name test.
 * The tree must read EXACTLY the register (a cure lowers it the same commit, through
 * `scripts/fact-layers-door.mjs --shrink`), and no arm's total ever rises above its first commit's.
 *
 * What it does not see, said once: a leaf's branch the grid never takes; a pool line's claim in words no
 * vocabulary registers yet (a practitioner, a capture, a margin: the register is a floor until class B
 * registers them); a name test spelled through a helper of another file.
 */
import { describe, expect, test, beforeAll } from 'vitest';
import {
  FAMILIES, POOL_TABLE_REL, REGISTER_REL, bankedReaderLines, corpusPools, gridBirths, keyReadArm, leafArm, leafTouches,
  helperNamesFamily, helperRows, importsOf, lineKey, outsideHomeCalls, poolArm, readJson, readerArm, readsFamily, verdictOf,
} from './factLayers.shared.mjs';
import { linesReading } from './defenceFactReaders.shared.mjs';
import { LEAVES, LEAVES_OWED, STRATA, stratumOf } from '../../src/domain/facts/factLayers.js';
import { FACT_DIMENSIONS } from '../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';

const REGISTER = readJson(REGISTER_REL);
const POOL_TABLE = readJson(POOL_TABLE_REL).rows;
/** Each arm's total at the register's first commit (banked at deb1544eb): it never rises. */
const FIRST = Object.freeze({ leaves: 8, pools: 6, readers: 483 });
/**
 * THE POOLS RE-BASED BY NAME AT STYLE-2-MERGE POINT 49 (the chair's ruling on STOP 49d and on its BLOCK, record 405, in the
 * form of 48b's BLOCK 1, record 383): seven faith pools whose rows the instrument lane's word list raised to the faith
 * reading's layer. FIRST stays; the first-total arm counts the register LESS this list; the listed rows must equal exactly
 * their named rows; the list is pinned at SEVEN and SHRINK-ONLY (an eighth name reds). A walker change at a merge point,
 * authorised by the chair for this one purpose, against the letter of the shrink-only rule (the book, 2k).
 */
const CAUSE_49D = 'the instrument lane\'s reviewed cure F4 (3ff343284) moved the home of "there is a church" to the faith reading (layer 3); the pool did not change, the word list did';
const HOLDER_49D = 'the corpus lane: a pool that names a church reads the faith reading; the row leaves this list when its pool is cured';
const REBASED_49D = Object.freeze({
  'DS-GEN-7::power_economic: temple economy under a secular seat': Object.freeze({ rows: Object.freeze(['names temple (layer 3)']), cause: CAUSE_49D, holder: HOLDER_49D }),
  'DS-GEN-17::GREAT HOUSE: cathedral': Object.freeze({ rows: Object.freeze(['names temple (layer 3)']), cause: CAUSE_49D, holder: HOLDER_49D }),
  'DS-FTH-4::FLAG: crusaderSynthesis': Object.freeze({ rows: Object.freeze(['names temple (layer 3)']), cause: CAUSE_49D, holder: HOLDER_49D }),
  'DS-FTH-4::FLAG: heresySuppression: hunted': Object.freeze({ rows: Object.freeze(['names temple (layer 3)']), cause: CAUSE_49D, holder: HOLDER_49D }),
  'DS-FTH-4::FLAG: heresySuppression: preached': Object.freeze({ rows: Object.freeze(['names temple (layer 3)']), cause: CAUSE_49D, holder: HOLDER_49D }),
  'DS-FTH-4::FLAG: religiousFraud': Object.freeze({ rows: Object.freeze(['names temple (layer 3)']), cause: CAUSE_49D, holder: HOLDER_49D }),
  'DS-FTH-4::FLAG: mageTheocracy': Object.freeze({ rows: Object.freeze(['names temple (layer 3)']), cause: CAUSE_49D, holder: HOLDER_49D }),
});
const REBASED_49D_CEILING = 7;
/**
 * THE ROWS THE ARM FIRST SAW AT D-9b (the owner's reopened list, 2026-12-05; the chair's ruling D-9b, on 49d's precedent): the
 * reader arm began to read a name test inside a helper a reader calls (`factLayers.shared.mjs :: helperRows`). The CODE did not
 * change, the ARM did: these ten lines stood in the tree before and are a rise BY SIGHT, NOT BY CODE. Banked by hand (the door
 * has no upward arm), each with its disposition by the register's own law: LAWFUL, another sense of the word, read; or a
 * VIOLATION, a second derivation owed to its home, reported to the chair and not cured here. The list is pinned at TEN and
 * SHRINK-ONLY: a row leaves it when its line falls through the door; the door refuses every other rise, as before.
 */
const CAUSE_D9B = 'the walker now sees a name test inside a helper a reader calls';
const REBASED_D9B = Object.freeze([
  Object.freeze({ file: "src/domain/display/defenseDisplay.js", family: "magic", disposition: "lawful",
    line: "export const isArcaneSupportRow = (cap) => cap?.label === 'Arcane Support';",
    reason: "seen when the arm began to read a helper a reader calls (D-9b, the chair's declared widening, 2026-12-05): another sense of the word, read: the printed defence row's own label, read by the row's filter and the PDF Defense head; whether the row stands is decided where it is built, from the magic home (magicWorksAt), not by this test" }),
  Object.freeze({ file: "src/domain/display/stateProse/powerStateProse.js", family: "crime", disposition: "lawful",
    line: "return role === 'criminal revenue stream'",
    reason: "seen when the arm began to read a helper a reader calls (D-9b, the chair's declared widening, 2026-12-05): another sense of the word, read: the operation-role reader's own fallback label (criminalOpRole.js :: criminalOpEcon) mapped to its pool key; it asks nothing of the town's crime" }),
  Object.freeze({ file: "src/domain/foodways.js", family: "mill", disposition: "lawful",
    line: "const stoppedBy = (failed) => (failed === 'grain' || failed === 'mill' ? ['grain', 'mill']",
    reason: "seen when the arm began to read a helper a reader calls (D-9b, the chair's declared widening, 2026-12-05): another sense of the word, read: 'mill' is a food-source atom of the failed-source fact (factVocabulary.js :: failed, FOOD_SOURCE_ATOMS), the food record's source, not the mill house" }),
  Object.freeze({ file: "src/domain/tradeRouteSemantics.js", family: "docks", disposition: "lawful",
    line: "if (terrain === 'coastal' || (route === 'port' && terrain !== 'riverside')) return 'maritime';",
    reason: "seen when the arm began to read a helper a reader calls (D-9b, the chair's declared widening, 2026-12-05): another sense of the word, read: the world law's water rule that the docks home itself reads through (facts/water.js imports and calls waterAccessKind); 'port' is the trade-route value the home answers by" }),
  Object.freeze({ file: "src/domain/facts/supplyStory.js", family: "docks", disposition: "violation",
    line: "const onCoast = (record) => str(record?.config?.tradeRouteAccess) === 'port' || str(record?.config?.terrainOverride) === 'coastal';",
    reason: "seen when the arm began to read a helper a reader calls (D-9b, the chair's declared widening, 2026-12-05): a second derivation of this family's fact by a name test outside its home, reported to the chair and not cured here; owed to the docks home's water reading (facts/water.js)" }),
  Object.freeze({ file: "src/domain/people/cardVeil.js", family: "crime", disposition: "violation",
    line: "return str(inst.category).toLowerCase() === 'criminal' || str(inst.priorityCategory).toLowerCase() === 'criminal';",
    reason: "seen when the arm began to read a helper a reader calls (D-9b, the chair's declared widening, 2026-12-05): a second derivation of this family's fact by a name test outside its home, reported to the chair and not cured here; owed to the crime home's reader of a house (corruption.js :: isCriminalInstitution)" }),
  Object.freeze({ file: "src/domain/people/cardVeil.js", family: "crime", disposition: "violation",
    line: "return p.hidden === true || str(p.category).toLowerCase() === 'criminal';",
    reason: "seen when the arm began to read a helper a reader calls (D-9b, the chair's declared widening, 2026-12-05): a second derivation of this family's fact by a name test outside its home, reported to the chair and not cured here; owed to the crime home's reader of a power (crimeSignal.js)" }),
  Object.freeze({ file: "src/domain/seat/seatTable.js", family: "crime", disposition: "violation",
    line: "return p.hidden === true || (typeof p.category === 'string' && p.category.toLowerCase() === 'criminal');",
    reason: "seen when the arm began to read a helper a reader calls (D-9b, the chair's declared widening, 2026-12-05): a second derivation of this family's fact by a name test outside its home, reported to the chair and not cured here; owed to the crime home's reader of a power (crimeSignal.js); a test pins it equal to cardVeil.js :: isVeiledPower" }),
  Object.freeze({ file: "src/domain/voices/houseFamily.js", family: "crime", disposition: "violation",
    line: "if (category === 'Criminal') return 'criminal';",
    reason: "seen when the arm began to read a helper a reader calls (D-9b, the chair's declared widening, 2026-12-05): a second derivation of this family's fact by a name test outside its home, reported to the chair and not cured here; owed to the crime home's reader of a house (corruption.js :: isCriminalInstitution)" }),
  Object.freeze({ file: "src/domain/display/systemStateLinesShown.js", family: "crime", disposition: "violation",
    line: "if (seatLensOf(s)?.rulingPower === 'criminal') return true;",
    reason: "seen when the arm began to read a helper a reader calls (D-9b, the chair's declared widening, 2026-12-05): a second derivation of this family's fact by a name test outside its home, reported to the chair and not cured here; owed to the crime home's reader of a governing criminal seat (crimeSignal.js :: criminalSeatGoverns)" }),

]);
const REBASED_D9B_CEILING = 10;
/** The mark each declared row's reason opens with. */
const WIDENED = 'seen when the arm began to read a helper a reader calls (D-9b, the chair\'s declared widening, 2026-12-05)';

/** @type {Awaited<ReturnType<typeof gridBirths>>} */ let births;
/** @type {Awaited<ReturnType<typeof leafArm>>} */ let leaves;
beforeAll(async () => {
  births = await gridBirths();
  leaves = await leafArm(births);
}, 120000);

describe('the layer table covers every leaf and every pool', () => {
  test('every vocabulary dimension\'s home and every factsOf getter has a leaf row', () => {
    const homes = new Set(Object.values(FACT_DIMENSIONS).map((d) => d.home));
    for (const h of homes) expect(LEAVES[h], `the dimension home '${h}'`).toBeTruthy();
    for (const getter of Object.keys(factsOf({}))) expect(LEAVES[getter], `the factsOf getter '${getter}'`).toBeTruthy();
    for (const owed of Object.keys(LEAVES_OWED)) expect(LEAVES[owed], `'${owed}' is written: move it from LEAVES_OWED`).toBeUndefined();
  });
  test('every leaf declares exactly the strata it touches, and every stored field it reads is placed', () => {
    // CLOSE-SWEEP S4 item 2: EVERY failing leaf, collected (a loop that stopped at the first hid four leaves behind legalHouse)
    const failing = Object.entries(leaves).filter(([, v]) => v.undeclared.length || v.unread.length || v.unplaced.length)
      .map(([id, v]) => ({ id, undeclared: v.undeclared, unread: v.unread, unplaced: v.unplaced }));
    expect(failing).toEqual([]);
    for (const [id, row] of Object.entries(LEAVES)) {
      for (const r of row.reads) expect(STRATA[r], `${id} reads '${r}'`).toBeTypeOf('number');
      expect(Number.isInteger(row.layer) && row.layer >= 1, id).toBe(true);
    }
  });
  test('every corpus pool has a row in the pool table, and no row outlives its pool', async () => {
    const pools = await corpusPools();
    const ids = new Set(pools.map((p) => p.id));
    expect(pools.filter((p) => !POOL_TABLE[p.id]).map((p) => p.id)).toEqual([]);
    expect(Object.keys(POOL_TABLE).filter((k) => !ids.has(k))).toEqual([]);
    for (const [id, row] of Object.entries(POOL_TABLE)) expect(row.layer === 'W' || (Number.isInteger(row.layer) && row.layer >= 2), id).toBe(true);
  });
});

describe('guard-the-guard: each arm reds its planted fault', () => {
  test('LEAVES: a layer-1 leaf that reads the cast is a violation; an undeclared read and an unplaced field are caught', () => {
    const record = /** @type {Record<string, any>} */ ({ ...births[0][1], plantedField: { x: 1 } });
    const plant = { layer: 1, module: 'plant', exported: 'f', call: /** @type {const} */ ('record'), reads: ['institutions'] };
    const modules = { plant: { f: (/** @type {any} */ r) => [r.institutions.length, r.npcs.length, r.plantedField.x] } };
    const touches = leafTouches(plant, record, modules, stratumOf);
    const v = verdictOf(plant, touches, STRATA);
    expect(v.violations).toEqual(['npcs']);
    expect(v.undeclared).toEqual(['npcs']);
    expect(v.unplaced).toEqual(['UNPLACED:plantedField']);
    // the control: a layer-4 leaf may read the cast
    expect(verdictOf({ ...plant, layer: 4, reads: ['institutions', 'npcs'] }, ['institutions', 'npcs'], STRATA).violations).toEqual([]);
    // a stored leaf may hand on its own stratum, and never one above it
    expect(verdictOf({ layer: 2, reads: ['defenseProfile'], stored: true }, ['defenseProfile'], STRATA).violations).toEqual([]);
    expect(verdictOf({ layer: 2, reads: ['npcs'], stored: true }, ['npcs'], STRATA).violations).toEqual(['npcs']);
  });
  test('LEAVES: a back-written field carries its own layer, not its object\'s', () => {
    expect(stratumOf('economicState.safetyProfile.crimeTypes')).toBe('economicState.safetyProfile');
    expect(stratumOf('culturalIdentity.foodways')).toBe('culturalIdentity.foodways');
    expect(stratumOf('powerStructure.criminalCaptureState.rung')).toBe('powerStructure.criminalCaptureState');
    expect(stratumOf('economicState.foodSecurity')).toBe('economicState');
  });
  test('POOLS: a base-reading line that names the garrison is fine; the same line in a pool below it is red; an unplaced pool is red', async () => {
    const plant = [{ id: 'PLANT::a', variants: [{ text: 'The garrison drills at dawn.' }], meta: {} },
      { id: 'PLANT::b', variants: [{ text: 'Grain is dear.', marks: [] }], meta: { declares: ['other npc'] } },
      { id: 'PLANT::c', variants: [{ text: 'Nothing.' }], meta: {} }];
    const table = { 'PLANT::a': { layer: 1, src: 'plant' }, 'PLANT::b': { layer: 3, src: 'plant' } };
    const red = await poolArm(plant, table);
    expect(red.violations['PLANT::a']).toEqual(['names garrison (layer 1)']);
    expect(red.violations['PLANT::b']).toEqual(['declares other npc (layer 4)']);
    expect(red.unplaced).toEqual(['PLANT::c']);
    const green = await poolArm(plant.slice(0, 2), { 'PLANT::a': { layer: 2, src: 'plant' }, 'PLANT::b': { layer: 5, src: 'plant' } });
    expect(green.violations).toEqual({});
  });
  test('POOLS by their KEY: a pool placed below what its key reads is red; a key site that is gone is red', async () => {
    const table = { ...POOL_TABLE, 'DS-POW-6::capture reached a LEADER': { layer: 3, src: 'plant' } };
    expect((await keyReadArm(table)).violations['DS-POW-6::capture reached a LEADER']).toEqual(['key reads powerStructure.criminalCaptureState (layer 4)']);
    const gone = [{ file: 'src/domain/display/stateProse/powerStateProse.js', site: /plantedKeyFunction\(/, reads: ['npcs'], pools: [] }];
    expect((await keyReadArm(POOL_TABLE, gone)).rotted).toHaveLength(1);
  });
  test('READERS: a private name test of a homed fact is caught; a home and a bare name are not', () => {
    expect(readsFamily('market', "const hasMarket = names.some((n) => n.includes('market'));")).toBe(true);
    expect(readsFamily('faith', "const church = insts.find((i) => /church|temple/i.test(i.name));")).toBe(true);
    expect(readsFamily('crime', "if (hasInst('thieves guild')) return 'organized';")).toBe(true);
    expect(readsFamily('magic', "const wiz = roster.filter((n) => n.startsWith('wizard'));")).toBe(true);
    expect(readsFamily('market', 'const hasMarket = facts.market;')).toBe(false);
    expect(readsFamily('guild', "const g = names.some((n) => n.includes(\"thieves' guild\"));")).toBe(false);
    // a word held in a constant is read as the word (the defence-reader walker's own resolution)
    expect(linesReading("const W = 'tavern';\nconst inn = names.some((n) => n.includes(W));\n", (line) => readsFamily('tavern', line))).toBe(1);
    expect(Object.keys(FAMILIES).length).toBeGreaterThan(10);
  });
  test('READERS (REVIEW-W2A F6): a call of the home\'s own reader is the home\'s; a private helper over words is not; a swap is a new line', () => {
    expect(readsFamily('faith', outsideHomeCalls("get sacredHouse() { return hasInstitution(record, 'temple'); },"))).toBe(false);
    expect(readsFamily('tavern', outsideHomeCalls("...(facts.hasInstitution('tavern') ? ['the tavern'] : []),"))).toBe(false);
    // the generator's private helper over a list of words is a name test of its own
    expect(readsFamily('mill', outsideHomeCalls("if (hasResource(['river_mills']) && hasInstitution(['mill'])) agriMod += 0.08;"))).toBe(true);
    // banked by content: the same count with one line swapped for another is not the register
    const banked = { 'src/x.js': { crime: [{ line: "const f = factions.find((x) => /thieves/.test(x.name));", reason: 'r' }] } };
    const swapped = { 'src/x.js': { crime: [lineKey("  const s = names.some((n) =>  n.includes('smuggler'));")] } };
    expect(swapped).not.toEqual(bankedReaderLines(banked)); // anchored: the same file and family, one line each
    expect(bankedReaderLines(banked)['src/x.js'].crime).toHaveLength(1);
  });
  test('READERS (D-9b): a name test inside a helper a reader calls is a row of the helper\'s file; a helper no reader calls, or one only a home calls, is not', () => {
    const veil = { rel: 'src/x/veil.js', imports: new Map(), lines: [
      "export const isCrooked = (p) => p.category === 'criminal';",
      'export function isRunner(p) {',
      "  return p.trade === 'smuggling';",
      '}',
    ] };
    const page = (/** @type {string} */ rel, /** @type {string[]} */ lines) => ({ rel, lines,
      imports: importsOf("import { isCrooked, isRunner as runs } from '../x/veil.js';", rel) });
    const caller = page('src/y/page.js', ['const shown = powers.filter((p) => !isCrooked(p));', 'const ran = rows.some(runs);']);
    expect(helperRows([veil, caller])).toEqual({ 'src/x/veil.js': { crime: new Set([
      "export const isCrooked = (p) => p.category === 'criminal';", "  return p.trade === 'smuggling';"]) } });
    // the line alone names no word and the helper alone calls nothing: each line is blind on its own
    expect(caller.lines.some((l) => readsFamily('crime', l))).toBe(false);
    expect(veil.lines.some((l) => readsFamily('crime', l))).toBe(false);
    expect(veil.lines.filter((l) => helperNamesFamily('crime', l))).toHaveLength(2);
    // negatives beside it: no caller; a caller that calls it outside a test call; a caller that is the family's home
    expect(helperRows([veil])).toEqual({});
    expect(helperRows([veil, page('src/y/page.js', ['const c = isCrooked(p);'])])).toEqual({});
    expect(helperRows([veil, page('src/domain/crimeSignal.js', ['const shown = powers.filter((p) => !isCrooked(p));'])])).toEqual({});
    // the caller must import it from the helper's own file: the same name from another module is not it
    expect(helperRows([veil, { ...caller, imports: importsOf("import { isCrooked } from '../z/other.js';", caller.rel) }])).toEqual({});
  });
});

describe('nothing reads at or above its own layer (shrink-only)', () => {
  test('LEAVES: the tree reads exactly the register', () => {
    const now = Object.fromEntries(Object.entries(leaves).filter(([, v]) => v.violations.length).map(([k, v]) => [k, v.violations]));
    expect(now).toEqual(REGISTER.leaves);
  });
  test('POOLS: the tree reads exactly the register, with no pool unplaced and no atom unlayered', async () => {
    const r = await poolArm(await corpusPools(), POOL_TABLE);
    expect(r.unplaced).toEqual([]);
    expect(r.unlayered).toEqual([]);
    expect(r.violations).toEqual(REGISTER.pools);
  });
  test('POOLS by their KEY (REVIEW-W2A F5): no key reads at or above its pool\'s layer, and no key site has rotted', async () => {
    const k = await keyReadArm(POOL_TABLE);
    expect(k.rotted).toEqual([]);
    expect(k.violations).toEqual({});
  });
  test('READERS: every file reads exactly its banked LINES (by content, each with its reason), and no file reads outside the register', () => {
    expect(readerArm()).toEqual(bankedReaderLines(REGISTER.readers));
    for (const fams of Object.values(REGISTER.readers)) for (const rows of Object.values(fams)) for (const row of rows) expect(row.reason.length).toBeGreaterThan(20);
  });
  /**
   * F2 SHOWN, B1 (the sixteenth chair's ruling of 2026-12-06, on MIRROR ROWS 1's terms): a LOOK-TWIN MIRROR row stands only
   * in a file of the proving directory, and only while a file its own `PROVING_TWIN` names holds a banked row of the same
   * family reading the same line (whitespace aside) under any other reason; at most the ruled two. Red first on a planted
   * row with no live counterpart.
   */
  test('⛔ LOOK-TWIN MIRROR: every twin row has its live tab\'s banked row beside it, and there are at most the ruled two', async () => {
    const MIRROR = 'LOOK-TWIN MIRROR';
    const PROVING = 'src/components/organic/proving/';
    const { PROVING_TWIN } = await import('../../src/components/organic/proving/economicsView.js');
    const twinsOf = (file) => (file === `${PROVING}economicsView.js` ? [...PROVING_TWIN] : []);
    const bare = (line) => String(line).replace(/\s+/g, '');
    /** @param {Record<string, Record<string, Array<{ line: string, reason: string }>>>} readers */
    const orphans = (readers) => Object.entries(readers).flatMap(([f, fams]) => Object.entries(fams).flatMap(([fam, rows]) => rows
      .filter((r) => r.reason.startsWith(MIRROR))
      .filter((r) => !twinsOf(f).some((lf) => (readers[lf]?.[fam] || []).some((x) => !x.reason.startsWith(MIRROR) && bare(x.line) === bare(r.line))))
      .map((r) => `${f} ${fam} ${r.line}`)));
    const count = (readers) => Object.values(readers).flatMap((fams) => Object.values(fams).flat()).filter((r) => r.reason.startsWith(MIRROR)).length;
    // the real register
    expect(orphans(REGISTER.readers), 'a look-twin row mirrors a row its live tab holds banked; nothing else is banked under it').toEqual([]);
    expect(count(REGISTER.readers)).toBeGreaterThan(0);
    expect(count(REGISTER.readers)).toBeLessThanOrEqual(2);
    // planted: a twin row whose line the live tab does not bank, in another family, and one outside the proving directory
    const V = `${PROVING}economicsView.js`;
    const planted = { ...REGISTER.readers, [V]: { ...REGISTER.readers[V], market: [{ line: "const black = names.some((n) => n.includes('black market'));", reason: `${MIRROR}: planted` }] },
      'src/data/planted.js': { magic: [{ line: ": flowFilter === 'magic' ? chains.filter(c => c.status === 'magically_sustained' || c.magicNote)", reason: `${MIRROR}: planted` }] } };
    expect(orphans(planted)).toEqual([`${V} market const black = names.some((n) => n.includes('black market'));`,
      "src/data/planted.js magic : flowFilter === 'magic' ? chains.filter(c => c.status === 'magically_sustained' || c.magicNote)"]);
    expect(count(planted)).toBeGreaterThan(2);
  });
  test('no arm\'s total ever rises above its first commit\'s', () => {
    const count = (/** @type {Record<string, string[]>} */ o) => Object.values(o).reduce((s, l) => s + l.length, 0);
    expect(count(REGISTER.leaves)).toBeLessThanOrEqual(FIRST.leaves);
    const unlisted = Object.fromEntries(Object.entries(REGISTER.pools).filter(([k]) => !Object.hasOwn(REBASED_49D, k)));
    expect(count(unlisted)).toBeLessThanOrEqual(FIRST.pools);
    const readers = Object.values(REGISTER.readers).reduce((s, f) => s + Object.values(/** @type {Record<string, unknown[]>} */ (f)).reduce((a, b) => a + b.length, 0), 0);
    expect(readers - REBASED_D9B.length).toBeLessThanOrEqual(FIRST.readers);
  });
  test('the rows first seen at D-9b: each declared row is banked EXACTLY with its disposition\'s reason, no other row carries the widening\'s mark, and the list never grows past ten', () => {
    expect(REBASED_D9B.length).toBeLessThanOrEqual(REBASED_D9B_CEILING);
    for (const row of REBASED_D9B) {
      const banked = (REGISTER.readers[row.file]?.[row.family] || []).filter((/** @type {{ line: string }} */ r) => r.line === row.line);
      expect(banked, `${row.file} ${row.family}`).toEqual([{ line: row.line, reason: row.reason }]);
      expect(['lawful', 'violation']).toContain(row.disposition);
      expect(row.reason.startsWith(row.disposition === 'lawful' ? `${WIDENED}: another sense of the word, read: ` : `${WIDENED}: a second derivation`), row.line).toBe(true);
    }
    // anchored: the declaration's rows are the register's, so this count of the mark reads the same rows, and no more
    const marked = Object.values(REGISTER.readers).flatMap((f) => Object.values(/** @type {Record<string, Array<{ reason: string }>>} */ (f)).flat())
      .filter((r) => r.reason.startsWith(WIDENED));
    expect(marked).toHaveLength(REBASED_D9B.length);
    expect(CAUSE_D9B.length).toBeGreaterThan(40);
  });
  test('the pools re-based by name at point 49: each listed pool reads EXACTLY its named rows, and the list never grows past seven', () => {
    const names = Object.keys(REBASED_49D);
    expect(names.length).toBeLessThanOrEqual(REBASED_49D_CEILING);
    for (const [k, v] of Object.entries(REBASED_49D)) {
      expect(REGISTER.pools[k], k).toEqual([...v.rows]);
      expect(v.cause.length + v.holder.length, k).toBeGreaterThan(40);
    }
  });
});
