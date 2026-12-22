/** @vitest-environment node */
/**
 * tests/domain/voices/voicesBonds.test.js: THE BONDS OF THE HEART (N-107 point 2, N-108 point 1; START-PEOPLE-VOICES-2 (k)
 * to (o)).
 *
 * Over born towns: the same person in the same town holds the same bonds (a second birth of the same seed); THE OTHER
 * AGREES (a named bond is the other's too, of the same kind and time); every bound of a named pair holds (both grown, no
 * family name in common, no stored family tie, no rival or enemy tie in a present pair); one whose stored secret is of the
 * heart or the family holds none; most people hold none, about one in four any; some hold a spouse and a former spouse;
 * most named pairs are of two genders; nothing is written to the record; the card's line names the other by the record's
 * name and is null for one who holds no bond.
 *
 * THE HEARTH (START-PEOPLE-VOICES-2 (p)): about one card in eight holds it, and only one who holds a bond or kin; it speaks
 * of the person's own bond or kin and names the other through the one name door; ONE SIDE OF A BOND (or of kin) SPEAKS OF
 * IT ON A PAGE.
 *
 * @plant the other's half of a named present bond not written (`bonds.js`, the present loop) reds "the other agrees".
 * @plant the hearth's odds not drawn (`personGrounds.js :: hearthGroundOf`) reds "about one card in eight holds the hearth".
 * @plant a former spouse with a card spoken of by the unnamed pool (`personGrounds.js :: hearthGroundOf`, its `bondOption`)
 *   reds "the hearth names the other wherever the other has a card" (PEOPLE VOICES 3, unit 3).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { bondLineOf, bondsOf, secretIsOfHeart } from '../../../src/domain/voices/bonds.js';
import { GROWN_AT, ageLowerOf, familyNameOf } from '../../../src/domain/voices/roots.js';
import { OWNER_AUDIENCE, voicePlanOf } from '../../../src/domain/voices/voicePlan.js';
import { cardsOf } from '../../../src/domain/voices/cardsOf.js';
import { SAID_LINES } from '../../../src/data/voices/saidLines.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const TIERS = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const ROUTES = Object.freeze(['road', 'river', 'port', 'isolated', 'crossroads']);
const SET = TIERS.flatMap((tier) => Array.from({ length: 8 }, (_, i) => /** @type {[string, string, string]} */ ([`pv-${tier}-${i}`, tier, ROUTES[i % 5]])));

/** @type {any} */ let pipe; /** @type {any} */ let dens;
/** @type {Array<{ seed: string, tier: string, route: string, s: Record<string, any> }>} */ const born = [];
const birth = (/** @type {string} */ seed, /** @type {string} */ settType, /** @type {string} */ route) =>
  pipe.generateSettlementPipeline(dens.birthConfig({ settType, tradeRouteAccess: route }), null, { seed, customContent: {} });
beforeAll(async () => {
  pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const [seed, tier, route] of SET) born.push({ seed, tier, route, s: birth(seed, tier, route) });
}, 300_000);

const byId = (/** @type {Record<string, any>} */ s) => new Map(s.npcs.map((/** @type {any} */ n) => [n.id, n]));

describe('the bonds of the heart', () => {
  it('the same person in the same town holds the same bonds; nothing is written to the record', () => {
    let held = 0;
    expectNoSeedFailures(collectSeedFailures(born.filter((_, i) => i % 6 === 3), ({ seed, tier, route, s }) => {
      const before = JSON.stringify(s);
      const mine = bondsOf(s);
      for (const n of s.npcs) bondLineOf(s, n);
      expect(JSON.stringify(s), `${seed}: the record unchanged`).toBe(before);
      const again = bondsOf(birth(seed, tier, route));
      held += mine.size;
      expect(JSON.stringify([...again].sort()), seed).toBe(JSON.stringify([...mine].sort()));
    }), 'the same person holds the same bonds and nothing is written');
    expect(held, 'the check met bonds').toBeGreaterThan(0);
  });

  it('the other agrees', () => {
    let named = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const bonds = bondsOf(s);
      for (const [id, b] of bonds) {
        for (const when of /** @type {const} */ (['present', 'past'])) {
          const mine = b[when];
          if (!mine?.other) continue;
          named += 1;
          const theirs = bonds.get(mine.other)?.[when];
          expect(theirs, `${seed} ${id} ${when} ${mine.kind} with ${mine.other}`).toEqual({ kind: mine.kind, other: id });
        }
      }
    }), 'the other side of a named bond agrees');
    expect(named, 'named bonds met').toBeGreaterThan(20);
  });

  it('every bound of a named pair holds; a secret of the heart or the family holds no bond', () => {
    let pairs = 0; let same = 0; let withPast = 0;
    /** @type {Record<string, number>} */ const met = { family: 0, rival: 0, enemy: 0 };
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const npcs = byId(s);
      const ties = /** @type {any[]} */ (s.relationships || []);
      const tiesOf = (/** @type {string} */ a, /** @type {string} */ b) => ties.filter((t) => (t.from === a && t.to === b) || (t.from === b && t.to === a)).map((t) => t.type);
      // THE ANCHOR (PEOPLE VOICES 3, unit 4): the positive form of the three negatives below, through the same `tiesOf`, where a pair holds the kind
      for (const kind of Object.keys(met)) {
        const t = ties.find((x) => x.type === kind);
        if (t) { expect(tiesOf(t.from, t.to), `${seed}: ${kind}`).toContain(kind); met[kind] += 1; }
      }
      for (const [id, b] of bondsOf(s)) {
        const n = npcs.get(id);
        const where = `${seed} ${n?.name}`;
        expect(n, where).toBeTruthy();
        expect(/** @type {number} */ (ageLowerOf(n.physical?.age)), `${where}: grown`).toBeGreaterThanOrEqual(GROWN_AT);
        expect(secretIsOfHeart(n), `${where}: a secret of the heart or the family holds no bond`).toBe(false);
        if (b.present && b.past) withPast += 1;
        for (const when of /** @type {const} */ (['present', 'past'])) {
          const bond = b[when];
          if (!bond?.other) continue;
          const o = npcs.get(bond.other);
          expect(o, `${where}: the other is of the roster`).toBeTruthy();
          if (id > bond.other) continue;
          pairs += 1;
          if (n.gender && n.gender === o.gender) same += 1;
          const fam = familyNameOf(n.name);
          expect(Boolean(fam && fam === familyNameOf(o.name)), `${where} and ${o.name}: no family name in common`).toBe(false); // Boolean (NAMES 2, the chair's naming of 02:09 UTC on 2026-12-21): a one-word name has no family name, and '' is not false
          expect(tiesOf(id, bond.other), `${where} and ${o.name}: no family tie`).not.toContain('family'); // anchored: the same tiesOf answers toContain('family') where a pair holds it (met over the set)
          if (when === 'present') {
            expect(tiesOf(id, bond.other), `${where} and ${o.name}: a present pair, no rival`).not.toContain('rival'); // anchored: the same tiesOf answers toContain('rival') where a pair holds it (met over the set)
            expect(tiesOf(id, bond.other), `${where} and ${o.name}: a present pair, no enemy`).not.toContain('enemy'); // anchored: the same tiesOf answers toContain('enemy') where a pair holds it (met over the set)
          }
          expect(b.present?.other && b.past?.other ? b.present.other !== b.past.other : true, `${where}: two bonds, two people`).toBe(true);
        }
      }
      for (const n of s.npcs) if (secretIsOfHeart(n)) expect(bondsOf(s).has(n.id), `${seed} ${n.name}: secret of the heart`).toBe(false);
    }), 'every bound of a named pair holds');
    expect(pairs, 'named pairs').toBeGreaterThan(10);
    expect(same / pairs, `${same} of ${pairs} named pairs of one gender`).toBeLessThan(0.25);
    expect(withPast, 'some hold a present bond and a past one').toBeGreaterThan(0);
    for (const kind of Object.keys(met)) expect(met[kind], `the births hold a ${kind} tie (the anchor met it)`).toBeGreaterThan(0);
  });

  it('peppered: most hold none, about one in four any', () => {
    let people = 0; let any = 0;
    for (const { s } of born) { people += s.npcs.length; any += bondsOf(s).size; }
    expect(any / people, `${any} of ${people}`).toBeGreaterThan(0.15);
    expect(any / people, `${any} of ${people}`).toBeLessThan(0.33);
  });

  it('the card\'s line: the other by the record\'s name; null for one who holds no bond', () => {
    const forms = new Set();
    for (const { s } of born) {
      const npcs = byId(s);
      const bonds = bondsOf(s);
      for (const n of s.npcs) {
        const line = bondLineOf(s, n);
        const b = bonds.get(n.id);
        if (!b) { expect(line, n.name).toBeNull(); continue; }
        expect(line, n.name).toMatch(/^[A-Z][^.]*\.( [A-Z][^.]*\.)?$/);
        if (b.present?.other) expect(line, n.name).toContain(npcs.get(b.present.other).name);
        if (b.past?.other) expect(line, n.name).toContain(npcs.get(b.past.other).name);
        forms.add(/** @type {string} */ (line).replace(/ to [^.]+\./g, ' to X.').replace(/Courting [^.]+\./, 'Courting X.'));
      }
    }
    expect(forms.size, [...forms].join(' / ')).toBeGreaterThanOrEqual(5);
  });
});

describe('the hearth', () => {
  const hearthOf = (/** @type {any} */ card) => card.grounds.find((/** @type {any} */ g) => g.ground === 'hearth');
  it('about one card in eight holds the hearth, and only of its own bond or kin', () => {
    let cards = 0; let held = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const bonds = bondsOf(s);
      const names = new Map(s.npcs.map((/** @type {any} */ n) => [n.id, n.name]));
      for (const card of cardsOf(s).filter((c) => c.kind === 'person' && !c.silent)) {
        cards += 1;
        const g = hearthOf(card);
        if (!g) continue;
        held += 1;
        const b = bonds.get(card.id);
        const kind = /^person\.hearth-(.+)$/.exec(g.pool)?.[1];
        const where = `${seed} ${card.npc.name} ${g.pool}`;
        if (kind === 'wed' || kind === 'wed-named') expect(b?.present?.kind, where).toBe('wed');
        if (kind === 'wed-named') expect(g.fill.other, where).toBe(names.get(b?.present?.other));
        if (kind === 'courting') expect(b?.present?.kind, where).toBe('courting');
        if (kind === 'former') expect(b?.past?.kind, where).toBe('former');
        if (kind === 'late') expect(b?.past?.kind, where).toBe('late');
        if (kind === 'kin') {
          const other = s.npcs.find((/** @type {any} */ n) => n.name === g.fill.other);
          expect(other && familyNameOf(other.name), where).toBe(familyNameOf(card.npc.name));
          expect(other.id, where).not.toBe(card.id);
        }
      }
    }), 'the hearth is only of its own bond or kin');
    expect(held / cards, `${held} of ${cards}`).toBeGreaterThan(0.08);
    expect(held / cards, `${held} of ${cards}`).toBeLessThan(0.18);
  });

  // PEOPLE VOICES 3, unit 3 (START-PEOPLE-VOICES-3, UNIT 3): where the other of a bond has a card, the holder always speaks
  // the named pool of its bond, the other named through the one name door; the unnamed pools stand for an other with no card
  it('the hearth names the other wherever the other has a card', () => {
    let named = 0; let unnamed = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const bonds = bondsOf(s);
      const npcs = byId(s);
      for (const card of cardsOf(s).filter((c) => c.kind === 'person' && !c.silent)) {
        const g = hearthOf(card);
        if (!g || g.pool === 'person.hearth-kin') continue;
        const b = bonds.get(card.id);
        const bond = /^person\.hearth-(wed|courting)/.test(g.pool) ? b?.present : b?.past;
        const other = bond?.other ? npcs.get(bond.other) : null;
        const where = `${seed} ${card.npc.name} ${g.pool}`;
        if (other?.name) {
          named += 1;
          expect(g.pool, where).toBe(`person.hearth-${bond.kind}-named`);
          expect(g.fill.other, where).toBe(other.name);
        } else {
          unnamed += 1;
          expect(g.pool, where).toBe(`person.hearth-${bond?.kind}`);
          expect(g.fill.other, where).toBeUndefined();
        }
      }
    }), 'the hearth names the other where the other has a card');
    expect(named, 'hearths of a bond whose other has a card (the case met some)').toBeGreaterThan(0);
    expect(unnamed, 'hearths of a bond whose other has no card (the unnamed pools stand)').toBeGreaterThan(0);
  });

  it('one side of a bond, or of kin, speaks of it on a page', () => {
    const poolOf = new Map(Object.entries(SAID_LINES).flatMap(([pool, lines]) => /** @type {any[]} */ (lines).map((l) => [l.id, pool])));
    let spoken = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      /** @type {Set<string>} */ const ties = new Set();
      for (const q of plan.quotes.values()) {
        if (q.kind !== 'person' || !/^person\.hearth-/.test(String(poolOf.get(q.lineId)))) continue;
        spoken += 1;
        const g = hearthOf(plan.cards.find((c) => c.kind === 'person' && c.id === q.id));
        if (!g.tie) continue;
        expect(ties.has(g.tie), `${seed} ${q.speaker.name}: ${g.tie} spoken of twice`).toBe(false);
        ties.add(g.tie);
      }
    }), 'one side of a bond or of kin speaks of it on a page');
    expect(spoken, 'hearth quotes over the set (the case met some)').toBeGreaterThan(0);
  });
});
