/** @vitest-environment node */
/**
 * tests/domain/rumors/townRumors.test.js: THE TOWN'S OWN RUMORS, THE SET (N-108 point 2; RUMORS 1, unit 2).
 *
 * Over born towns of every tier: the same town always holds the same set; the count follows the size and is never filled
 * with a rumor the record cannot hold; the mix by kind stays within its bounds; every limit holds, each with one plant the
 * guard refuses; a true rumor's matter is in the record and no rumor holds a secret's text; a dead wrong rumor's target is
 * drawn before the truth is read (the note alone reads it); nothing is written to the record. A RUMOR NAMES NO HOUSE THE
 * ROSTER'S FILTER TAKES OUT (PEOPLE VOICES 5, unit 4): every house a town's rumors name, ruined two ways, is named by none.
 * The houses of crime the record does not name, and the catalogue's entries that hold `slave` or `enslaved`, are named
 * here by their catalogue ids alone.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { townRumorsOf, deadWrongDrawOf, rumorAdmitted, rumorFactsOf, rumorMattersOf, FALSE_MATTERS, RARE_SOURCES } from '../../../src/domain/rumors/townRumors.js';
import { RUMORS_TUNING } from '../../../src/domain/rumors/rumorsTuning.js';
import { secretIsPast } from '../../../src/domain/voices/roots.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { CRIMINAL_KINDS } from '../../../src/domain/voices/houseFamily.js';

const TIERS = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const PER_TIER = 3;
// RE-AIMED 2026-12-23 (the forge's figures set for the opening): no town of the first three a tier tells a true rumor of a secret now (a rare
// source is at hand in each), so the floor of that case takes the lowest further seed of the two families that tell one
const FURTHER = Object.freeze([['thorp', 7], ['hamlet', 8]]);
/** @type {Array<{ seed: string, tier: string, s: Record<string, any> }>} */ const born = [];
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  const bear = (/** @type {string} */ tier, /** @type {number} */ i) => {
    const seed = `rm-${tier}-${i}`;
    born.push({ seed, tier, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: tier }), null, { seed, customContent: {} }) });
  };
  for (const tier of TIERS) for (let i = 0; i < PER_TIER; i += 1) bear(tier, i);
  for (const [tier, i] of FURTHER) bear(String(tier), Number(i));
}, 240_000);

/** @param {unknown} v @returns {any} */
const clone = (v) => JSON.parse(JSON.stringify(v));
/** @param {any} v @returns {any} */
function deepFreeze(v) {
  if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.freeze(v); for (const x of Object.values(v)) deepFreeze(x); }
  return v;
}

describe('the town\'s own rumors: the set', () => {
  it('the same town holds the same set, whatever object carries it', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const a = townRumorsOf(s);
      expect(townRumorsOf(clone(s)), seed).toEqual(a);
      expect(townRumorsOf(s), seed).toBe(a);
    }), 'the same town holds the same set');
  });

  it('the count follows the size, and a town of a hamlet or more holds at least two', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, tier, s }) => {
      const n = townRumorsOf(s).length;
      const most = RUMORS_TUNING.countByTier[/** @type {keyof typeof RUMORS_TUNING.countByTier} */ (tier)];
      expect(n, `${seed}: ${n}`).toBeLessThanOrEqual(most);
      if (tier !== 'thorp') expect(n, `${seed}: ${n}`).toBeGreaterThanOrEqual(2);
      if (['town', 'city', 'metropolis'].includes(tier)) expect(n, `${seed}: ${n}`).toBe(most);
    }), 'the count follows the size');
  });

  it('the mix by kind stays within its bounds over the births', () => {
    const all = born.flatMap(({ s }) => townRumorsOf(s));
    const share = (/** @type {string} */ k) => all.filter((r) => r.kind === k).length / all.length;
    expect(all.length).toBeGreaterThan(60);
    expect(share('true'), 'true').toBeGreaterThanOrEqual(0.3);
    expect(share('true'), 'true').toBeLessThanOrEqual(0.55);
    for (const k of ['half', 'false']) {
      expect(share(k), k).toBeGreaterThanOrEqual(0.15);
      expect(share(k), k).toBeLessThanOrEqual(0.4);
    }
  });

  it('every rumor passes the limits: a false one names no violent matter and never the seat\'s head', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const facts = rumorFactsOf(s);
      for (const r of townRumorsOf(s)) {
        expect(rumorAdmitted(r, facts), `${seed} ${r.id}`).toBe(true);
        if (r.kind === 'false') {
          expect(FALSE_MATTERS, `${seed} ${r.id}`).toContain(r.matter);
          expect(facts.seatHeads.has(r.target), `${seed} ${r.id}`).toBe(false);
        }
        if (r.kind === 'half' && r.wrongIs === 'person') expect(facts.seatHeads.has(r.wrong), `${seed} ${r.id}`).toBe(false);
      }
    }), 'every rumor passes the limits');
  });

  it('PLANTS: each limit refuses a rumor planted to break it', () => {
    const { s } = /** @type {{ s: any }} */ (born.find(({ s: x }) => townRumorsOf(x).some((r) => r.kind === 'false')
      && townRumorsOf(x).some((r) => r.kind === 'half' && r.wrongIs === 'person')));
    const facts = rumorFactsOf(s);
    const rumors = townRumorsOf(s);
    const aFalse = /** @type {any} */ (rumors.find((r) => r.kind === 'false'));
    const aHalf = /** @type {any} */ (rumors.find((r) => r.kind === 'half' && r.wrongIs === 'person'));
    const head = [...facts.seatHeads][0];
    expect(head, 'the seat has a head').toBeTruthy();
    expect(rumorAdmitted(aFalse, facts)).toBe(true);
    expect(rumorAdmitted({ ...aFalse, target: head }, facts), 'a false rumor of the seat\'s head').toBe(false);
    expect(rumorAdmitted({ ...aFalse, matter: 'crime.killing' }, facts), 'a false rumor of a violent matter').toBe(false);
    expect(rumorAdmitted({ ...aFalse, matter: 'crime.smuggling' }, facts), 'a false rumor off the short list').toBe(false);
    expect(rumorAdmitted({ ...aHalf, wrong: head }, facts), 'a half right rumor that accuses the seat\'s head').toBe(false);
    expect(rumorAdmitted({ ...aHalf, matter: 'crime.killing' }, facts), 'a half right rumor that accuses one of a violent matter').toBe(false);
    for (const catalogId of ['kidnapping_ring', 'human_trafficking_network', 'outlaw_shelter', 'slave_market', 'slave_market_district']) {
      expect(rumorAdmitted({ ...aFalse, kind: 'true', matter: 'crime.smuggling', house: catalogId }, facts), catalogId).toBe(false);
    }
    expect(rumorAdmitted({ ...aFalse, kind: 'true', matter: 'trouble', trouble: 'slave_revolt' }, facts), 'slave_revolt').toBe(false);
    expect(rumorAdmitted({ ...aFalse, kind: 'true', matter: 'want', want: 'enslaved_people' }, facts), 'enslaved_people').toBe(false);
  });

  it('no rumor is drawn from a house of crime with no kind, nor from a catalogue entry that holds slave or enslaved', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const kindless = new Set((s.institutions || []).filter((/** @type {any} */ i) => i.category === 'Criminal' && !Object.hasOwn(CRIMINAL_KINDS, String(i.catalogId || ''))).map((/** @type {any} */ i) => i.catalogId));
      for (const r of townRumorsOf(s)) {
        const text = JSON.stringify(r);
        expect(/slave|enslaved/i.test(text), `${seed} ${r.id}`).toBe(false);
        for (const id of kindless) expect(text.includes(`"${id}"`), `${seed} ${r.id} ${id}`).toBe(false);
      }
    }), 'no rumor is drawn from a kindless house of crime or a slave entry');
  });

  it('a true rumor\'s matter is in the record, and no rumor holds a secret\'s text', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const byId = new Map(s.npcs.map((/** @type {any} */ n) => [n.id, n]));
      const secrets = s.npcs.flatMap((/** @type {any} */ n) => (n.secret && typeof n.secret === 'object' ? [n.secret.what, n.secret.stakes] : [n.secret])).filter((/** @type {any} */ t) => typeof t === 'string' && t.length > 12);
      for (const r of townRumorsOf(s)) {
        const where = `${seed} ${r.id} ${r.matter}`;
        const text = JSON.stringify(r);
        for (const t of secrets) expect(text.includes(t), where).toBe(false);
        if (r.kind !== 'true') continue;
        if (r.matter === 'secret') expect(byId.get(r.person)?.secret, where).toBeTruthy();
        if (r.matter.startsWith('crime.')) expect(s.institutions.some((/** @type {any} */ i) => i.category === 'Criminal' && i.catalogId === r.house), where).toBe(true);
        if (r.matter === 'cold-tie' || r.matter === 'debt') {
          const t = s.relationships.find((/** @type {any} */ x) => x.id === r.tie);
          expect(t, where).toBeTruthy();
          if (r.matter === 'debt') expect([t.from, t.to], where).toEqual([r.person, r.other]);
        }
        if (r.matter === 'cold-power') expect(s.powerStructure.factionRelationships.some((/** @type {any} */ x) => x.pair.includes(r.power) && x.pair.includes(r.otherPower)), where).toBe(true);
        if (r.matter === 'trouble') expect((s.stress?.cast?.stakes || []).some((/** @type {any} */ k) => k.factionId === r.power && k.stake === 'gains'), where).toBe(true);
        if (r.matter === 'want') expect(s.economicState.factionWants, where).toContain(r.want);
      }
    }), 'a true rumor\'s matter is in the record, and no rumor holds a secret\'s text');
  });

  it('a dead wrong rumor\'s target is drawn before the truth is read: the draw stands when the truth is planted away', () => {
    let seen = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const draw = deadWrongDrawOf(s);
      // each dead wrong rumor takes the draw's next place; one of the town's powers names no person (RUMORS REDESIGN 2)
      const falses = townRumorsOf(s).filter((r) => r.kind === 'false');
      const targets = falses.map((r, k) => (r.target ? r.target : draw[k]));
      expect(draw.slice(0, targets.length), seed).toEqual(targets);
      // the plant: every secret that is not of a past taken away, every debt turned round
      const planted = clone(s);
      for (const n of planted.npcs) if (n.secret && !secretIsPast(n)) delete n.secret;
      for (const t of planted.relationships) if (t.type === 'debtor_creditor') [t.from, t.to] = [t.to, t.from];
      expect(deadWrongDrawOf(planted), seed).toEqual(draw);
      seen += targets.length;
    }), 'a dead wrong rumor\'s target is drawn before the truth is read');
    expect(seen).toBeGreaterThan(10);
  });

  it('the note of a dead wrong rumor reads the truth: something in it where the record holds a matter of the one named', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      for (const r of townRumorsOf(s).filter((x) => x.kind === 'false')) {
        if (!r.target) { expect(r.so, `${seed} ${r.id}: a rumor of the town's powers holds no person's note`).toBeNull(); continue; }
        const npc = s.npcs.find((/** @type {any} */ n) => n.id === r.target);
        const debtor = s.relationships.some((/** @type {any} */ t) => t.type === 'debtor_creditor' && t.from === r.target);
        expect(r.so, `${seed} ${r.id}`).toBe(npc.secret || debtor ? 'something' : 'nothing');
      }
    }), 'the note of a dead wrong rumor reads the truth');
  });

  it('a town\'s rumors lead with what few towns hold (N-112 point 1 (e)): no true rumor of a secret while a rare source stands unused', () => {
    let secrets = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, tier, s }) => {
      const matters = rumorMattersOf(s);
      const count = RUMORS_TUNING.countByTier[/** @type {keyof typeof RUMORS_TUNING.countByTier} */ (tier)];
      const cap = Math.max(1, Math.ceil(count * RUMORS_TUNING.sourceShare));
      const set = townRumorsOf(s);
      set.forEach((r, i) => {
        if (r.kind !== 'true' || r.source !== 'secret') return;
        secrets += 1;
        for (const src of RARE_SOURCES) {
          const before = set.slice(0, i).filter((x) => x.source === src).length;
          expect(before, `${seed} ${r.id}: ${src}`).toBeGreaterThanOrEqual(Math.min(matters[src].length, cap));
        }
      });
    }), 'a town\'s rumors lead with what few towns hold');
    expect(secrets).toBeGreaterThan(0);
  });

  it('a rumor names no house the roster\'s filter takes out, and the limits still read the whole roster (PEOPLE VOICES 5, unit 4)', () => {
    const refsOf = (/** @type {any} */ r) => [r.house, r.wrongHouse, r.place && r.place.name].filter(Boolean);
    const RUINS = /** @type {const} */ ([
      ['the world pulse stamp', (/** @type {any} */ i) => ({ ...i, _worldPulseInactive: true, status: 'ruined' })],
      ['a closed status alone', (/** @type {any} */ i) => ({ ...i, status: 'removed' })],
    ]);
    for (const [how, ruin] of RUINS) {
      let ruined = 0; let told = 0;
      expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
        const named = new Set(townRumorsOf(s).flatMap(refsOf));
        const kindless = (/** @type {any} */ i) => i.category === 'Criminal' && !Object.hasOwn(CRIMINAL_KINDS, String(i.catalogId || ''));
        const r = clone(s);
        r.institutions = (r.institutions || []).map((/** @type {any} */ i) => (named.has(i.name) || named.has(i.catalogId) || kindless(i) ? ruin(i) : i));
        ruined += r.institutions.filter((/** @type {any} */ i) => named.has(i.name) || named.has(i.catalogId)).length;
        for (const x of townRumorsOf(r)) {
          for (const k of refsOf(x)) expect(named.has(k), `${seed} (${how}) ${x.id} names ${k}`).toBe(false);
          told += 1;
        }
        expect([...rumorFactsOf(r).excludedPeople].sort(), `${seed} (${how})`).toEqual([...rumorFactsOf(s).excludedPeople].sort());
      }), `a rumor names no house the roster's filter takes out (${how})`);
      expect(ruined, how).toBeGreaterThan(0);
      expect(told, how).toBeGreaterThan(0);
    }
  });

  it('nothing is written to the record', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const before = JSON.stringify(s);
      const frozen = deepFreeze(clone(s));
      expect(() => townRumorsOf(frozen), seed).not.toThrow();
      expect(JSON.stringify(s), seed).toBe(before);
    }), 'nothing is written to the record');
  });
});
