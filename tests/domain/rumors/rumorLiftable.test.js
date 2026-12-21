/** @vitest-environment node */
/**
 * tests/domain/rumors/rumorLiftable.test.js: THE ONE PREDICATE OF WHAT A MAKER MAY LIFT, AND ITS GUARANTEE (RUMORS
 * REDESIGN 1, unit 4; T-1 point 3 (a), N-145 point 2, N-127 point 4 (d)).
 *
 * THE GUARANTEE: A LIFTED RUMOR'S WORDS DO NOT TELL ITS KIND. Among the rumors `rumorLiftable` admits, none is told by
 * a frame fewer than three kinds may take, none is of a subject fewer than three kinds take, and none names a person a
 * rumor of every kind may not name; proven over every pool of lines the product holds, and over born towns of every
 * culture, where the admitted hold every kind. It fails closed: a town, a rumor or an id it does not know is refused.
 * THE SECOND STEP (RUMORS REDESIGN 2; T-6 point 3): it reads every thing a rumor names as it reads its persons: each power
 * and the trouble it names is one a rumor of every kind may name (a power of the town's roster; a trouble the town holds),
 * a rumor of either subject names no person, and a field or a subject it does not know is refused (planted into a town's
 * set). Over a field of every culture the second step's two subjects are lifted, of every kind; the classes its measure
 * closed (start file point 3 (iv)) are not.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { townRumorsOf, deadWrongDrawOf, rumorFactsOf, OPEN_MATTERS, FALSE_MATTERS, RUMOR_KINDS, RUMOR_SOURCES } from '../../../src/domain/rumors/townRumors.js';
import { rumorFrameOf, rumorLiftable, OPEN_TROUBLES } from '../../../src/domain/rumors/rumorWords.js';
import { RUMOR_LINES } from '../../../src/data/rumors/rumorLines.js';
import { CRIMINAL_KINDS } from '../../../src/domain/voices/houseFamily.js';
import { CULTURES } from '../../../src/data/worldFactOptions.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

/** A town's set planted by a case below; every other town is read as the product reads it. */
const { PLANTED } = vi.hoisted(() => ({ PLANTED: /** @type {WeakMap<object, any[]>} */ (new WeakMap()) }));
vi.mock('../../../src/domain/rumors/townRumors.js', async (importOriginal) => {
  const m = /** @type {any} */ (await importOriginal());
  return { ...m, townRumorsOf: (/** @type {any} */ s) => (s && typeof s === 'object' && PLANTED.has(s) ? PLANTED.get(s) : m.townRumorsOf(s)) };
});

const TIERS = Object.freeze(['village', 'town', 'city']);
/** @type {Array<{ seed: string, s: Record<string, any> }>} */ const born = [];
/** THE SECOND STEP'S FIELD: every culture, the tiers that hold the most of a town's troubles and powers. */
/** @type {Array<{ seed: string, s: Record<string, any> }>} */ const second = [];
/** The two subjects the second step opens (T-6 point 3 (a)). */
const SECOND = Object.freeze(['trouble', 'cold-power']);
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const culture of CULTURES) {
    for (const tier of TIERS) {
      const seed = `lf-${culture}-${tier}`;
      born.push({ seed, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: tier, culture }), null, { seed, customContent: {} }) });
    }
    for (const tier of ['town', 'city', 'metropolis']) {
      for (let i = 0; i < 2; i += 1) {
        const seed = `ss-${culture}-${tier}-${i}`;
        second.push({ seed, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: tier, culture }), null, { seed, customContent: {} }) });
      }
    }
  }
  // two births of the measure's field that hold a liftable half right and dead wrong trouble (measured after T-7 point 2:
  // over 528 towns the opened kind of trouble gives 8 true, 2 half right and 3 dead wrong liftable rumors)
  for (const [seed, tier, culture] of [['rr-arabic-metropolis-2', 'metropolis', 'arabic'], ['rr-norse-city-0', 'city', 'norse']]) {
    second.push({ seed, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: tier, culture }), null, { seed, customContent: {} }) });
  }
}, 240_000);

/** Every matter a rumor of any kind can hold. */
const MATTERS = Object.freeze([...new Set([...RUMOR_SOURCES, ...FALSE_MATTERS, ...Object.values(CRIMINAL_KINDS).map((k) => `crime.${k}`)])]);
/** The persons a rumor's words name, by its kind and matter. @param {any} r @returns {string[]} */
const namedOf = (r) => (r.kind === 'false' ? [r.target, r.other] : r.kind === 'half' && r.matter === 'secret' ? [r.wrong]
  : r.kind === 'half' && r.matter === 'cold-tie' ? [r.person, r.wrong] : [r.person, r.other]).filter(Boolean);
/**
 * EVERY THING A RUMOR NAMES IS ONE A RUMOR OF EVERY KIND MAY NAME: of the second step's subjects, no person, every power of
 * the town's roster and the trouble one the town holds; of any other, every person one the dead wrong draw may name.
 * @param {Record<string, any>} s @param {any} r @returns {boolean}
 */
const namesMayOf = (s, r) => {
  if (SECOND.includes(r.matter)) {
    const roster = (s.powerStructure?.factions || []).map((/** @type {any} */ f) => f?.faction);
    const held = (Array.isArray(s.stress) ? s.stress : s.stress ? [s.stress] : []).map((/** @type {any} */ st) => st?.type);
    const powers = [r.power, r.otherPower, r.rightPower].filter(Boolean);
    return [r.person, r.other, r.target, r.wrong].every((x) => !x) && powers.length > 0 && powers.every((p) => roster.includes(p))
      && (r.matter === 'trouble' ? held.includes(r.trouble) : !r.trouble);
  }
  const mayName = new Set(deadWrongDrawOf(s));
  const named = namedOf(r);
  return named.length > 0 && named.every((id) => mayName.has(id));
};

describe('the one predicate of what a maker may lift', () => {
  it('fails closed: a town, a rumor or an id it does not know is refused', () => {
    const { s } = born[0];
    const r = /** @type {any} */ (townRumorsOf(s)[0]);
    for (const bad of [null, undefined, 0, '', 'rumor.999', 'rumor.', {}, { id: 'rumor.999', kind: 'true', matter: 'debt' }]) {
      expect(rumorLiftable(s, /** @type {any} */ (bad)), String(JSON.stringify(bad))).toBe(false);
    }
    for (const town of [null, undefined, {}, [], 'town']) expect(rumorLiftable(/** @type {any} */ (town), r.id)).toBe(false);
    // the predicate reads the town's own rumor by its id, never the fields a caller hands it
    const refused = townRumorsOf(s).find((x) => !rumorLiftable(s, x.id));
    if (refused) expect(rumorLiftable(s, { ...refused, matter: OPEN_MATTERS[0], kind: 'true' })).toBe(false);
  });

  it('PROVEN OVER EVERY POOL OF LINES: an admitted rumor is told only from a pool every kind takes, at a place no kind moves', () => {
    /** @type {Map<string, Set<string>>} */ const kindsOf = new Map(Object.keys(RUMOR_LINES).map((p) => [p, new Set()]));
    const { s } = born[0];
    for (const kind of RUMOR_KINDS) {
      for (const matter of MATTERS) {
        const f = rumorFrameOf(s, { id: 'rumor.1', kind, matter });
        if (f) /** @type {Set<string>} */ (kindsOf.get(f.pool)).add(kind);
      }
    }
    let admitted = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s: town }) => {
      for (const r of townRumorsOf(town).filter((x) => rumorLiftable(town, x.id))) {
        const f = /** @type {{ pool: string, at: number }} */ (rumorFrameOf(town, r));
        expect([...(kindsOf.get(f.pool) || [])].sort(), `${seed} ${r.id}: ${f.pool}`).toEqual([...RUMOR_KINDS].sort());
        for (const kind of RUMOR_KINDS) expect(rumorFrameOf(town, { ...r, kind }), `${seed} ${r.id} as ${kind}`).toEqual(f);
        admitted += 1;
      }
    }), 'an admitted rumor is told only from a pool every kind takes, at a place no kind moves');
    expect(admitted).toBeGreaterThan(30);
  });

  it('over born towns of every culture, among the admitted none is tellable by kind, and the admitted hold every kind', () => {
    /** @type {Map<string, Set<string>>} */ const takes = new Map();
    // the kinds that take a subject: a true rumor takes every source, a dead wrong one its own matters, and the field shows
    // the rest
    for (const m of MATTERS) {
      takes.set(m, new Set([...(RUMOR_SOURCES.includes(m) ? ['true'] : []), ...(FALSE_MATTERS.includes(m) ? ['false'] : [])]));
    }
    for (const { s } of [...born, ...second]) for (const r of townRumorsOf(s)) takes.get(r.matter)?.add(r.kind);
    /** @type {Record<string, number>} */ const byKind = { true: 0, half: 0, false: 0 };
    let tellable = 0;
    expectNoSeedFailures(collectSeedFailures([...born, ...second], ({ seed, s }) => {
      for (const r of townRumorsOf(s).filter((x) => rumorLiftable(s, x.id))) {
        const where = `${seed} ${r.id} ${r.kind} ${r.matter}`;
        const subject = [...(takes.get(r.matter) || [])].length === RUMOR_KINDS.length;
        const persons = namesMayOf(s, r);
        expect({ subject, persons }, where).toEqual({ subject: true, persons: true });
        if (!subject || !persons) tellable += 1;
        byKind[r.kind] += 1;
      }
    }), 'among the admitted none is tellable by kind');
    expect(tellable).toBe(0);
    for (const k of RUMOR_KINDS) expect(byKind[k], k).toBeGreaterThan(0);
  });
  it('THE SECOND STEP: over a field of every culture, bad blood between two powers is lifted of every kind, and a trouble of the town only while a kind of trouble is opened (T-6 point 3 (a); T-20 point 2 (a))', () => {
    /** @type {Record<string, Set<string>>} */ const kinds = Object.fromEntries(SECOND.map((m) => [m, new Set()]));
    /** @type {Record<string, Set<string>>} the kinds that lift each kind of trouble */ const byTrouble = {};
    expectNoSeedFailures(collectSeedFailures([...born, ...second], ({ seed, s }) => {
      const facts = rumorFactsOf(s);
      for (const r of /** @type {any[]} */ (townRumorsOf(s).filter((x) => SECOND.includes(x.matter) && rumorLiftable(s, x.id)))) {
        const where = `${seed} ${r.id} ${r.kind} ${r.matter}`;
        expect(namesMayOf(s, r), where).toBe(true);
        // THE CLASSES THE MEASURE CLOSED (start file point 3 (iv)): a trouble that names the seat's own power; a trouble
        // of a kind the measure did not show taken by every kind; bad blood in a town of two powers, which no half right
        // rumor can speak of
        if (r.matter === 'trouble') {
          expect([r.power, r.rightPower].filter((p) => facts.seatNames.has(p)), where).toEqual([]);
          expect(OPEN_TROUBLES, where).toContain(r.trouble);
          (byTrouble[r.trouble] ||= new Set()).add(r.kind);
        } else {
          expect(facts.roster.length, where).toBeGreaterThan(2);
        }
        kinds[r.matter].add(r.kind);
      }
    }), 'the second step\'s lifted rumors name only what every kind may name, outside the closed classes');
    // bad blood between two powers is lifted of every kind; a trouble is lifted of every kind while a kind of trouble is
    // opened, and NO TROUBLE IS LIFTED WHILE NONE IS OPENED (RUMORS REDESIGN 4: the town's debt closed by the measure on the
    // one door's deal, T-20 point 2 (a))
    expect([...kinds['cold-power']].sort(), 'cold-power').toEqual([...RUMOR_KINDS].sort());
    expect([...kinds.trouble].sort(), 'trouble').toEqual(OPEN_TROUBLES.length ? [...RUMOR_KINDS].sort() : []);
    // A KIND OF TROUBLE STAYS OPENED ONLY WHERE ALL THREE KINDS STILL TAKE IT (RUMORS REDESIGN 3; T-7 point 2): every kind of
    // trouble lifted over the field is lifted of every kind
    for (const [trouble, held] of Object.entries(byTrouble)) expect([...held].sort(), trouble).toEqual([...RUMOR_KINDS].sort());
  });

  it('FAILS CLOSED ON A FIELD, A SUBJECT OR A THING NAMED IT DOES NOT KNOW: each planted into a town\'s set is refused', () => {
    const lifted = second.flatMap(({ s }) => townRumorsOf(s).filter((r) => SECOND.includes(r.matter) && rumorLiftable(s, r.id)).map((r) => ({ s, r })));
    const someone = (/** @type {Record<string, any>} */ s) => String(deadWrongDrawOf(s)[0]);
    const notHeld = (/** @type {Record<string, any>} */ s) => ['famine', 'plague_onset', 'wartime', 'insurgency'].find((x) => ![s.stress].flat().some((st) => st?.type === x));
    let planted = 0;
    // each subject a rumor is lifted of (RUMORS REDESIGN 4: no trouble is lifted while none is opened, T-20 point 2 (a), which
    // the second step's case asserts; bad blood between two powers always)
    const subjects = SECOND.filter((m) => lifted.some((x) => x.r.matter === m));
    expect(subjects).toContain('cold-power');
    for (const matter of subjects) {
      const { s, r } = /** @type {{ s: Record<string, any>, r: any }} */ (lifted.find((x) => x.r.matter === matter));
      const plants = /** @type {Array<[string, Record<string, any>]>} */ ([
        ['a field it does not know', { ...r, note: 'planted' }],
        ['a field of another subject', { ...r, house: Object.keys(CRIMINAL_KINDS)[0] }],
        ['a person named', { ...r, person: someone(s) }],
        ['a power not of the roster', { ...r, power: 'The Planted Company' }],
        ['a trouble the town does not hold', { ...r, trouble: notHeld(s) }],
        ['a subject it does not know', { ...r, matter: 'gossip' }],
      ]);
      // the control: the same rumor planted unchanged is lifted, so a refusal below is the plant's alone
      const control = JSON.parse(JSON.stringify(s));
      PLANTED.set(control, [r]);
      expect(rumorLiftable(control, r.id), `${matter}: the control`).toBe(true);
      for (const [what, plant] of plants) {
        const town = JSON.parse(JSON.stringify(s));
        PLANTED.set(town, [plant]);
        expect(rumorLiftable(town, r.id), `${matter}: ${what}`).toBe(false);
        planted += 1;
      }
    }
    expect(planted).toBe(6 * subjects.length);
  });
});
