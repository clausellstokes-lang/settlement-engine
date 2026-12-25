/** @vitest-environment node */
/**
 * tests/domain/rumors/rumorWords.test.js: THE TOWN'S OWN RUMORS, IN WORDS (RUMORS 1, unit 3; N-108 point 2).
 *
 * The lines' data file is what the table makes (the converter's own check). Over born towns of every tier: every rumor of
 * the set is told; no telling leaves a slot unfilled or holds a long dash or a secret's text; a half right rumor of a person
 * names the wrong one in its telling and the right one in what is so; every rumor says where it is heard, and names no
 * person there; the maker's fold holds its kind, what is so and the card that holds the matter. A HOUSE IS NAMED THROUGH THE
 * ONE DOOR (PEOPLE VOICES 5, unit 3): in a town of a culture whose house names' row is built, where it is heard and the card
 * that holds the matter say the door's name for that town. THE MAKER'S LINE UNDER A DEAD WRONG RUMOR (RUMORS REDESIGN 2;
 * T-6 point 3 (c)): a debt, bad blood between two, a trouble and bad blood between two powers each read their own line.
 */
import { execFileSync } from 'node:child_process';
import { beforeAll, describe, expect, it } from 'vitest';
import { townRumorWordsOf } from '../../../src/domain/rumors/rumorWords.js';
import { townRumorsOf } from '../../../src/domain/rumors/townRumors.js';
import { RUMOR_LINES } from '../../../src/data/rumors/rumorLines.js';
import { institutionSentenceNoun } from '../../../src/domain/display/institutionSentenceNoun.js';
import { powerNameWithArticle } from '../../../src/domain/display/powerSentenceName.js';
import { institutionDisplayNameShownIn } from '../../../src/domain/display/institutionDisplayNameShown.js';
import { spokenNameOf } from '../../../src/domain/voices/personGrounds.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const TIERS = Object.freeze(['hamlet', 'village', 'town', 'city', 'metropolis']);
/** @type {Array<{ seed: string, s: Record<string, any> }>} */ const born = [];
/** A Latin-inspired town whose rumors are heard at a house the door names for it (PEOPLE VOICES 5's field). */
const DOOR_SEED = 'pv5-latin-town-0';
/** @type {Record<string, any>} */ let doorTown = {};
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const tier of TIERS) {
    for (let i = 0; i < 2; i += 1) {
      const seed = `rw-${tier}-${i}`;
      born.push({ seed, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: tier }), null, { seed, customContent: {} }) });
    }
  }
  doorTown = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'latin' }), null, { seed: DOOR_SEED, customContent: {} });
}, 240_000);

describe('the town\'s own rumors, in words', () => {
  it('the lines\' data file is what the table makes', () => {
    expect(() => execFileSync('node', ['scripts/gen-rumor-lines.mjs', '--check'], { stdio: 'pipe' })).not.toThrow();
  });

  it('every rumor is told, whole, and holds no secret', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const set = townRumorsOf(s);
      const words = townRumorWordsOf(s);
      expect(words.map((w) => w.id), seed).toEqual(set.map((r) => r.id));
      const secrets = s.npcs.flatMap((/** @type {any} */ n) => (n.secret && typeof n.secret === 'object' ? [n.secret.what, n.secret.stakes] : [])).filter((/** @type {any} */ t) => typeof t === 'string' && t.length > 12);
      const names = s.npcs.map((/** @type {any} */ n) => n.name).filter(Boolean);
      for (const w of words) {
        const all = [w.telling, w.heard, w.kind, w.so, w.card.tab, w.card.name];
        for (const t of all) {
          expect(t, `${seed} ${w.id}`).toBeTruthy();
          expect(/[{}\u2013\u2014]/.test(t), `${seed} ${w.id}: ${t}`).toBe(false);
          for (const x of secrets) expect(t.includes(x), `${seed} ${w.id}`).toBe(false);
        }
        expect(/^[A-Z]/.test(w.telling) && /[.!?]$/.test(w.telling), `${seed} ${w.id}: ${w.telling}`).toBe(true);
        for (const n of names) expect(w.heard.includes(n), `${seed} ${w.id}: ${w.heard}`).toBe(false);
        expect(['True', 'Half right', 'False'], `${seed} ${w.id}`).toContain(w.kind);
      }
    }), 'every rumor is told, whole, and holds no secret');
  });

  it('a half right rumor of a person names the wrong one in its telling and the right one in what is so', () => {
    let seen = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const words = new Map(townRumorWordsOf(s).map((w) => [w.id, w]));
      const nameOf = (/** @type {unknown} */ id) => s.npcs.find((/** @type {any} */ n) => n.id === id)?.name;
      for (const r of townRumorsOf(s).filter((x) => x.kind === 'half' && x.wrongIs === 'person')) {
        const w = /** @type {any} */ (words.get(r.id));
        const right = r.matter === 'secret' ? nameOf(r.person) : nameOf(r.other);
        expect(w.telling, `${seed} ${r.id}`).toContain(nameOf(r.wrong));
        expect(w.telling, `${seed} ${r.id}`).not.toContain(right); // anchored: the same telling holds the wrong name on the line above
        expect(w.so, `${seed} ${r.id}`).toContain(right);
        seen += 1;
      }
    }), 'a half right rumor of a person names the wrong one in its telling and the right one in what is so');
    expect(seen).toBeGreaterThan(0);
  });

  it('within one town no telling and no hearing prints twice (N-112 point 1)', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const words = townRumorWordsOf(s);
      for (const field of /** @type {const} */ (['telling', 'heard'])) {
        const seen = words.map((w) => w[field]);
        expect(new Set(seen).size, `${seed} ${field}: ${seen.join(' | ')}`).toBe(seen.length);
      }
    }), 'within one town no telling and no hearing prints twice');
  });

  it('every telling names what is the town\'s own: a person, a power, a house, a good or the town (N-112 point 1 (c))', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const own = [s.name, ...s.npcs.map((/** @type {any} */ n) => n.name), ...s.powerStructure.factions.flatMap((/** @type {any} */ f) => [f.faction, powerNameWithArticle(f.faction, false)]),
        ...s.institutions.map((/** @type {any} */ i) => institutionSentenceNoun(i.name, s)), ...(s.economicState?.factionWants || [])]
        .filter((/** @type {unknown} */ x) => typeof x === 'string' && x.length > 2).map((/** @type {string} */ x) => x.toLowerCase());
      for (const w of townRumorWordsOf(s)) {
        expect(own.some((x) => w.telling.toLowerCase().includes(x)), `${seed} ${w.id}: ${w.telling}`).toBe(true);
      }
    }), 'every telling names what is the town\'s own');
  });

  it('a rumour is heard at a place: a house named by its keeper is the keeper\'s, an armed body has its post', () => {
    const { s } = born.find(({ s: town }) => town.tier === 'village') || born[2];
    const heardAt = (/** @type {string} */ name, /** @type {string} */ category) => townRumorWordsOf({ ...s, id: `only-${name}`, institutions: [{ id: 'x', catalogId: name, name, category, status: 'active' }] }).map((w) => w.heard);
    for (const [name, category, words] of [['Priest (resident)', 'Religious', "the priest's"], ['Midwife', 'Crafts', "the midwife's"], ['Village watch', 'Defense', "the village watch's post"], ['Wayside inn', 'Economy', 'the wayside inn']]) {
      const heard = heardAt(name, category);
      expect(heard.length, name).toBeGreaterThan(0);
      for (const line of heard) expect(line.toLowerCase(), name).toContain(words);
      for (const line of heard) expect(line, name).not.toMatch(/\b(?:priest|midwife|watch)\b(?!'s| post)/);
    }
  });

  it('a house is named through the one door, as the town prints it (PEOPLE VOICES 5, unit 3; N-73 point 1 (c))', () => {
    const s = doorTown;
    const words = new Map(townRumorWordsOf(s).map((w) => [w.id, w]));
    let moved = 0; let houses = 0;
    for (const r of townRumorsOf(s)) {
      const w = /** @type {any} */ (words.get(r.id));
      if (r.place && r.place.name) {
        const door = institutionSentenceNoun(r.place.name, s);
        expect(w.heard, `${DOOR_SEED} ${r.id}`).toContain(door);
        if (door !== institutionSentenceNoun(r.place.name)) moved += 1;
      }
      if (r.card.kind === 'house') {
        const inst = s.institutions.find((/** @type {any} */ i) => i.catalogId === r.card.id || i.name === r.card.id);
        expect(w.card.name, `${DOOR_SEED} ${r.id}`).toBe(institutionDisplayNameShownIn(inst, s));
        houses += 1;
      }
    }
    // the town holds a house the door names otherwise, so the arm is not vacuous
    expect(moved).toBeGreaterThan(0);
    expect(houses).toBeGreaterThan(0);
  });

  it('every rumor pool holds five lines at the least', () => {
    for (const [pool, lines] of Object.entries(RUMOR_LINES)) {
      if (/^(tell|true|half|false|heard|teller)\b/.test(pool)) expect(lines.length, pool).toBeGreaterThanOrEqual(5);
    }
  });
  it('THE MAKER\'S LINE UNDER A DEAD WRONG RUMOR (T-6 point 3 (c)): a debt, bad blood between two, a trouble and bad blood between two powers each read their own line; every other keeps its two', () => {
    const LINES = /** @type {Record<string, (r: any, n: (id: string) => string, p: (x: string) => string, t: (x: string) => string) => string>} */ ({
      debt: (r, n) => `${n(r.target)} owes nobody.`,
      'cold-tie': (r, n) => `${n(r.target)} and ${n(r.other)} are not at odds.`,
      trouble: (r, n, p, t) => `${t(r.trouble)} does not profit ${p(r.power)}.`,
      'cold-power': (r, n, p) => `There is no bad blood between ${p(r.power)} and ${p(r.otherPower)}.`,
    });
    /** @type {Record<string, number>} */ const seen = {};
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const words = new Map(townRumorWordsOf(s).map((w) => [w.id, w]));
      const n = (/** @type {string} */ id) => spokenNameOf(s.npcs.find((/** @type {any} */ x) => x.id === id));
      const p = (/** @type {string} */ x) => powerNameWithArticle(x, false);
      const t = (/** @type {string} */ x) => { const l = String(RUMOR_LINES[`noun.trouble.${x}`]?.[0]?.text); return `${l.charAt(0).toUpperCase()}${l.slice(1)}`; };
      for (const r of /** @type {any[]} */ (townRumorsOf(s).filter((x) => x.kind === 'false'))) {
        const so = String(words.get(r.id)?.so);
        const where = `${seed} ${r.id} ${r.matter}`;
        if (Object.hasOwn(LINES, r.matter)) expect(so, where).toBe(LINES[r.matter](r, n, p, t));
        else expect([`What ${n(r.target)} has to hide is on their card.`, `Nothing stands against ${n(r.target)}.`], where).toContain(so);
        seen[Object.hasOwn(LINES, r.matter) ? r.matter : 'other'] = (seen[Object.hasOwn(LINES, r.matter) ? r.matter : 'other'] || 0) + 1;
      }
    }), 'the maker\'s line under a dead wrong rumor');
    for (const m of ['debt', 'cold-tie', 'other']) expect(seen[m], m).toBeGreaterThan(0);
  });
});
