/**
 * conflictWalk.test.js: ONE WALK OVER THE CONFLICTS (conflictWalk.js, beside this file: the steps, the seven laws and the walk's own book).
 * The suite walks a few chains of a fixed seed over forged settlements, as many as take a few seconds, and takes again the chains that
 * broke a law before their cure. More chains and other seeds are walked by hand: `WALK_SEED=<any word> WALK_CHAINS=<how many a settlement>
 * WALK_STEPS=<how long>` with this file's name; a chain that breaks a law is printed at its shortest.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { forged } from '../../helpers/forgedTown.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { quarrelChoices } from '../../../src/domain/townEdit/setQuarrel.js';
import { CARD_KINDS } from '../../../src/domain/display/cardKinds.js';
import { replayed, shortest, told, walked } from './conflictWalk.js';

const SEED = process.env.WALK_SEED || 'kept';
const CHAINS = Number(process.env.WALK_CHAINS || 2);
const STEPS = Number(process.env.WALK_STEPS || 9);
const SIZES = process.env.WALK_SEED ? ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'] : ['thorp', 'hamlet', 'village', 'town'];

/** @type {Array<[string, any]>} */
const TOWNS = [];
beforeAll(async () => { for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) if (SIZES.includes(size) || size === 'city') TOWNS.push([size, await forged(size, `seat-kept-${size.length % 2}`)]); }, 120_000);

describe('a chain of a maker\'s steps, in an order drawn by a fixed seed', () => {
  test('after every step the seven laws hold, and the door takes the steps', () => {
    /** @type {string[]} */
    const broke = [];
    let steps = 0, asked = 0;
    /** @type {string[]} */
    const refused = [];
    const sizes = new Set();
    for (const [size, born] of TOWNS.filter(([name]) => SIZES.includes(name))) {
      for (let i = 0; i < CHAINS; i += 1) {
        const out = walked(born, `${SEED}-${size}-${i}`, STEPS);
        steps += out.steps.length; asked += out.asked.all; refused.push(...out.asked.refused); out.sizes.forEach((size_) => sizes.add(size_));
        for (const line of out.broken) {
          const chain = shortest(born, out.steps, line.slice(0, line.indexOf(':')));
          broke.push(`${size}, chain ${i}: ${line}\n${chain.map((step) => `   - ${told(step)}`).join('\n')}`);
        }
      }
    }
    expect(broke.join('\n\n')).toBe('');
    expect(steps).toBeGreaterThan(SIZES.length * CHAINS * 3);
    expect(refused.length / asked, `refused: ${refused.join(', ')}`).toBeLessThan(0.05);
    if (steps > 200) expect([...sizes].filter((size) => ['thorp', 'hamlet', 'village'].includes(String(size))).length, 'places are made small too').toBeGreaterThan(0);
  }, 600_000);
});

describe('the chains that broke a law before their cure', () => {
  const first = (/** @type {any} */ s) => s.conflicts[0];
  const hide = (/** @type {any} */ c, /** @type {string | null} */ field = null) => ({ kind: 'hide', issue: c.issue, parties: c.parties, field });
  const crisis = (/** @type {string} */ type, add = true) => ({ kind: add ? 'add-crisis' : 'remove-crisis', change: { kind: add ? 'add-crisis' : 'remove-crisis', type } });
  const asked = (/** @type {any} */ born, /** @type {any[]} */ steps) => { const broken = replayed(born, steps); return broken === null ? ['a step was refused, or a law broke before the last step'] : broken; };

  test('what a crisis brought stands on after that crisis left from under a later one', () => {
    for (const [size, born] of TOWNS) expect(asked(born, [crisis('occupied'), crisis('famine'), crisis('occupied', false)]), size).toEqual([]);
  }, 120_000);

  test('a conflict whose whole card, or one part of it, its maker holds back; then another size, or a power of it renamed', () => {
    let seen = 0;
    for (const [size, born] of TOWNS) {
      const c = first(born);
      if (!c) continue;
      const other = size === 'city' ? { size: 'town', population: 2400 } : { size: 'city', population: 9000 };
      for (const field of [null, 'stakes']) {
        expect(asked(born, [hide(c, field), { kind: 'change-place', change: { kind: 'change-place', ...other } }]), `${size}, another size`).toEqual([]);
        expect(asked(born, [hide(c, field), { kind: 'rename-powers', change: { kind: 'rename-powers', renames: [[c.parties[0], 'The Quiet Hands 1']] } }]), `${size}, renamed`).toEqual([]);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(4);
  }, 120_000);

  test('the seat goes round: another ruler, the first one, a third, the second again; and rulers and crises in turn', async () => {
    const city = await forged('city', 'seat-kept-1');
    const chosen = (/** @type {string} */ power, first = false) => ({ kind: first ? 'choose-first' : 'choose-ruler', change: { kind: 'choose-ruler', power } });
    const [first, ...others] = [city.powerStructure.governingName, ...rulerChoicesOf(city).filter((/** @type {any} */ r) => !r.on).map((/** @type {any} */ r) => r.id)];
    // every pair of other rulers: the second visit of a ruler finds the conflicts of the first visit
    let seen = 0;
    for (const a of others.slice(0, 4)) for (const b of others.slice(0, 4)) {
      if (a === b) continue;
      expect(asked(city, [chosen(a), chosen(first, true), chosen(b), chosen(a)]), `${a}, ${first}, ${b}, ${a}`).toEqual([]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(5);
    // a ruler, a crisis, the first ruler, a second crisis, the first crisis off from under it, another ruler, the second crisis off, the first ruler
    const [a, b] = others;
    expect(asked(city, [chosen(a), crisis('famine'), chosen(first, true), crisis('succession_void'), crisis('famine', false), chosen(b), crisis('succession_void', false), chosen(first, true)])).toEqual([]);
  }, 300_000);

  test('a conflict one part of which its maker holds back; a crisis that takes it out; another size; a second crisis; the first off, then the second', () => {
    let seen = 0;
    for (const [size, born] of TOWNS.filter(([name]) => name !== 'city')) {
      const c = first(born);
      if (!c) continue;
      const steps = [hide(c, 'stakes'), crisis('famine'), { kind: 'change-place', change: { kind: 'change-place', size: 'metropolis', population: 40000 } }, crisis('insurgency'), crisis('famine', false), crisis('insurgency', false)];
      expect(asked(born, steps), size).toEqual([]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(2);
  }, 300_000);

  test('words on a conflict, or a conflict its maker chose; another size that calls one of its powers otherwise; then a crisis, or another ruler', () => {
    let seen = 0;
    for (const [size, born] of TOWNS) {
      const c = born.conflicts.find((/** @type {any} */ x) => x.parties.some((/** @type {string} */ n) => ['Elders', 'Officials', 'Manor', 'Gentry', 'Nobility'].includes(n)));
      if (!c) continue;
      const other = ['thorp', 'hamlet', 'village'].includes(size) ? { size: 'town', population: 900 } : { size: 'village', population: 300 };
      const id = String(CARD_KINDS.conflict.idOf(c));
      const may = quarrelChoices(born, id);
      const about = may?.kinds.find((k) => k.key !== may.about)?.key;
      const [words, chosen] = [{ kind: 'words', issue: c.issue, parties: c.parties }, { kind: 'set-quarrel', change: { kind: 'set-quarrel', id, from: may?.from, to: may?.to, about } }];
      for (const own of [words, chosen]) for (const more of [crisis('famine'), { kind: 'choose-ruler', change: { kind: 'choose-ruler', power: 'Merchants' } }]) {
        const steps = [own, { kind: 'change-place', change: { kind: 'change-place', ...other } }];
        expect(asked(born, steps), `${size}, ${own.kind}`).toEqual([]);
        const broken = replayed(born, [...steps, more]);
        if (broken !== null) { expect(broken, `${size}, ${own.kind}, ${more.kind}`).toEqual([]); seen += 1; }
      }
    }
    expect(seen).toBeGreaterThan(3);
  }, 120_000);

  test('another ruler, then a siege that stops what a conflict is over: it goes, though no working would draw it under that ruler', async () => {
    const town = await forged('town', 'pr-1');
    let stopped = 0;
    for (const { id: power } of rulerChoicesOf(town).filter((/** @type {any} */ r) => !r.on)) {
      const chosen = { kind: 'choose-ruler', change: { kind: 'choose-ruler', power } };
      if (/** @type {any} */ (walkedTo(town, [chosen]))?.conflicts.some((/** @type {any} */ c) => c.issue === 'Use of a shared yard and cart-way')) stopped += 1;
      expect(asked(town, [chosen, crisis('under_siege')]), power).toEqual([]);
      expect(asked(town, [chosen, crisis('under_siege'), crisis('under_siege', false)]), power).toEqual([]);
    }
    expect(stopped, 'NOT VACUOUS').toBeGreaterThan(0);
  }, 120_000);

  test('another ruler, the conflict held back as it stands then, the step undone, done again', () => {
    let seen = 0;
    for (const [size, born] of TOWNS) {
      for (const { id: power } of rulerChoicesOf(born).filter((/** @type {any} */ r) => !r.on).slice(0, 2)) {
        const chosen = { kind: 'choose-ruler', change: { kind: 'choose-ruler', power } };
        const away = /** @type {any} */ (walkedTo(born, [chosen]));
        const c = away && first(away);
        if (!c) continue;
        expect(asked(born, [chosen, hide(c), { kind: 'undo' }, { kind: 'redo' }]), `${size}, ${power}`).toEqual([]);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(2);
  }, 120_000);
});

/** The record a chain leaves, through the walk's own steps; null where one is refused. @param {any} born @param {any[]} steps */
function walkedTo(born, steps) {
  // the walk keeps its record to itself: the same steps are taken through the door the walk uses
  let s = born;
  for (const step of steps) {
    const done = /** @type {any} */ (applyTownChange({ id: 'walk', settlement: s }, step.change));
    if (!done.ok) return null;
    s = JSON.parse(JSON.stringify(done.town.settlement));
  }
  return s;
}
