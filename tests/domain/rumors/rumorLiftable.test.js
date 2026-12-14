/** @vitest-environment node */
/**
 * tests/domain/rumors/rumorLiftable.test.js: THE ONE PREDICATE OF WHAT A MAKER MAY LIFT, AND ITS GUARANTEE (RUMORS
 * REDESIGN 1, unit 4; T-1 point 3 (a), N-145 point 2, N-127 point 4 (d)).
 *
 * THE GUARANTEE: A LIFTED RUMOR'S WORDS DO NOT TELL ITS KIND. Among the rumors `rumorLiftable` admits, none is told by
 * a frame fewer than three kinds may take, none is of a subject fewer than three kinds take, and none names a person a
 * rumor of every kind may not name; proven over every pool of lines the product holds, and over born towns of every
 * culture, where the admitted hold every kind. It fails closed: a town, a rumor or an id it does not know is refused.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { townRumorsOf, deadWrongDrawOf, OPEN_MATTERS, FALSE_MATTERS, RUMOR_KINDS, RUMOR_SOURCES } from '../../../src/domain/rumors/townRumors.js';
import { rumorFrameOf, rumorLiftable } from '../../../src/domain/rumors/rumorWords.js';
import { RUMOR_LINES } from '../../../src/data/rumors/rumorLines.js';
import { CRIMINAL_KINDS } from '../../../src/domain/voices/houseFamily.js';
import { CULTURES } from '../../../src/data/worldFactOptions.js';

const TIERS = Object.freeze(['village', 'town', 'city']);
/** @type {Array<{ seed: string, s: Record<string, any> }>} */ const born = [];
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const culture of CULTURES) {
    for (const tier of TIERS) {
      const seed = `lf-${culture}-${tier}`;
      born.push({ seed, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: tier, culture }), null, { seed, customContent: {} }) });
    }
  }
}, 240_000);

/** Every matter a rumor of any kind can hold. */
const MATTERS = Object.freeze([...new Set([...RUMOR_SOURCES, ...FALSE_MATTERS, ...Object.values(CRIMINAL_KINDS).map((k) => `crime.${k}`)])]);
/** The persons a rumor's words name, by its kind and matter. @param {any} r @returns {string[]} */
const namedOf = (r) => (r.kind === 'false' ? [r.target, r.other] : r.kind === 'half' && r.matter === 'secret' ? [r.wrong]
  : r.kind === 'half' && r.matter === 'cold-tie' ? [r.person, r.wrong] : [r.person, r.other]).filter(Boolean);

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
    for (const { seed, s: town } of born) {
      for (const r of townRumorsOf(town).filter((x) => rumorLiftable(town, x.id))) {
        const f = /** @type {{ pool: string, at: number }} */ (rumorFrameOf(town, r));
        expect([...(kindsOf.get(f.pool) || [])].sort(), `${seed} ${r.id}: ${f.pool}`).toEqual([...RUMOR_KINDS].sort());
        for (const kind of RUMOR_KINDS) expect(rumorFrameOf(town, { ...r, kind }), `${seed} ${r.id} as ${kind}`).toEqual(f);
        admitted += 1;
      }
    }
    expect(admitted).toBeGreaterThan(30);
  });

  it('over born towns of every culture, among the admitted none is tellable by kind, and the admitted hold every kind', () => {
    /** @type {Map<string, Set<string>>} */ const takes = new Map();
    // the kinds that take a subject: a true rumor takes every source, a dead wrong one its own matters, and the field shows
    // the rest
    for (const m of MATTERS) {
      takes.set(m, new Set([...(RUMOR_SOURCES.includes(m) ? ['true'] : []), ...(FALSE_MATTERS.includes(m) ? ['false'] : [])]));
    }
    for (const { s } of born) for (const r of townRumorsOf(s)) takes.get(r.matter)?.add(r.kind);
    /** @type {Record<string, number>} */ const byKind = { true: 0, half: 0, false: 0 };
    let tellable = 0;
    for (const { seed, s } of born) {
      const mayName = new Set(deadWrongDrawOf(s));
      for (const r of townRumorsOf(s).filter((x) => rumorLiftable(s, x.id))) {
        const where = `${seed} ${r.id} ${r.kind} ${r.matter}`;
        const subject = [...(takes.get(r.matter) || [])].length === RUMOR_KINDS.length;
        const named = namedOf(r);
        const persons = named.length > 0 && named.every((id) => mayName.has(id));
        expect({ subject, persons }, where).toEqual({ subject: true, persons: true });
        if (!subject || !persons) tellable += 1;
        byKind[r.kind] += 1;
      }
    }
    expect(tellable).toBe(0);
    for (const k of RUMOR_KINDS) expect(byKind[k], k).toBeGreaterThan(0);
  });
});
