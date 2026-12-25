/** @vitest-environment node */
/**
 * tests/domain/rumors/rumourNames.test.js: THE NAMES IN A RUMOUR'S WORDS.
 *
 * RE-AIMED (the twenty-fifth chair, 2026-12-22): this file held where a PRESSED name goes (townPages/rumourNames.js, QUILLS 2). The owner's words of about
 * 13:56 and 14:20 UTC that day put "#" and a letter in its place on every edit page, so a name now goes in by editKit/hashNames.js, and the
 * rumour's words themselves say whom it names (rumorWords.js). The first three cases hold on that road what they held on the older one; those after
 * them are new, for the rebuilt page: a renamed power keeps its rumours, what a suggestion is, and that it keeps its own pool's rule on sharing.
 */
import { beforeAll, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { foundIn, hashAt, hashNamesOf, wordsOf as wordsIn } from '../../../src/components/editKit/hashNames.js';
import { townRumorsOf, rumorFactsOf, deadWrongDrawOf } from '../../../src/domain/rumors/townRumors.js';
import { townRumorWordsOf, rumorLiftable, rumourNamesOf, readyRumoursOf } from '../../../src/domain/rumors/rumorWords.js';
import { EDIT_RUMOURS, OWN_RUMOUR_PREFIX, RUMOUR_WORDS_MAX, RUMOUR_TRUTH_MAX } from '../../../src/domain/rumors/rumourEdits.js';
import { RUMOR_LINES } from '../../../src/data/rumors/rumorLines.js';

/** @type {any} */ let town;
/** @type {any[]} */ const field = [];
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  const forge = (/** @type {string} */ settType, /** @type {string} */ culture, /** @type {number} */ i) => pipe.generateSettlementPipeline(dens.birthConfig({ settType, culture }), null, { seed: `rr-${culture}-${settType}-${i}`, customContent: {} });
  town = forge('town', 'germanic', 5);
  field.push(town, forge('city', 'norse', 0), forge('city', 'germanic', 1), forge('village', 'celtic', 2), forge('hamlet', 'arabic', 3));
}, 180_000);

const ID = `${OWN_RUMOUR_PREFIX}1`;
const edit = (/** @type {any} */ s, /** @type {any} */ change) => /** @type {any} */ (applyTownChange({ id: 'r1', name: s.name, settlement: s }, change)).town.settlement;
const written = (/** @type {any} */ s, /** @type {string} */ id, /** @type {string} */ words) => edit(s, { kind: EDIT_RUMOURS, rumours: { edits: { [id]: { words } } } });
const added = (/** @type {any} */ s, /** @type {any} */ a) => edit(s, { kind: EDIT_RUMOURS, rumours: { added: [{ id: ID, ...a }] } });
const tellingOf = (/** @type {any} */ s, /** @type {string} */ id) => townRumorWordsOf(s).find((w) => w.id === id);

/** A name found with "#" and pressed: what the line then reads. @param {any[]} names @param {string} before @param {string} [after] */
const put = (names, before, after = '') => {
  const at = /** @type {any} */ (hashAt(before));
  const head = before.slice(0, -at.length);
  return `${head}${wordsIn(foundIn(names, at.query).rows[0], head)}${after}`;
};
const NAMES = [{ name: 'Ben Cole', group: 'NPCs' }, { name: 'Cass', group: 'NPCs' }, { name: 'Old Mill', group: 'Institutions' }, { name: 'Grain', group: 'Trade goods', words: 'grain' }];

test('a rumour of two: the NPC whose name gives way leaves the card and the new one stands there; one named twice is named once', () => {
  // looked for in the field, not pinned to one town by its seed: which NPCs a debt is told of moves with the forge
  let met = 0;
  for (const s of field) for (const r of townRumorsOf(s).filter((/** @type {any} */ x) => x.matter === 'debt')) {
    const all = [...rumorFactsOf(s).people].map(([id, n]) => ({ id, name: String(n.name) }));
    const telling = /** @type {any} */ (tellingOf(s, r.id)).telling;
    const [a, b, more] = all.filter((n) => telling.includes(n.name)).sort((x, y) => telling.indexOf(x.name) - telling.indexOf(y.name));
    if (!b || more) continue;
    met += 1;
    const c = /** @type {any} */ (all.find((n) => !telling.includes(n.name)));
    expect([a.id === b.id, c.id === a.id]).toEqual([false, false]);
    const now = written(s, r.id, telling.replace(a.name, c.name));
    expect(rumourNamesOf(now, r.id)?.people).toEqual([c.id, b.id]);
    expect(tellingOf(now, r.id)?.card).toEqual({ tab: 'NPCs', name: `${c.name}, ${b.name}` });
    expect(rumourNamesOf(written(s, r.id, telling.replace(a.name, b.name)), r.id)?.people).toEqual([b.id]);
  }
  expect(met, 'NOT VACUOUS: the field tells of a debt between two').toBeGreaterThan(0);
});

test('elsewhere the name goes in where the "#" stands and the words are the maker\'s own; a house or a power too, which is no NPC of the card', () => {
  expect(hashAt('Ada Brook owes Ben Cole a cow #cas')).toEqual({ query: 'cas', length: 4 });
  expect(put(NAMES, 'Ada Brook owes Ben Cole a cow #cas', '.')).toBe('Ada Brook owes Ben Cole a cow Cass.');
  expect(put(NAMES, 'Ada Brook owes Ben Cole a cow. #old')).toBe('Ada Brook owes Ben Cole a cow. Old Mill');
  expect(put(NAMES, 'Nobody here sells #gra')).toBe('Nobody here sells grain');
  const of = (/** @type {string} */ group) => hashNamesOf(town).filter((n) => n.group === group).map((n) => n.name);
  expect([of('NPCs').length, of('Institutions').length, of('Powers').length].every((n) => n > 1)).toBe(true);
  for (const name of [of('Institutions')[0], of('Powers')[0]]) {
    const s = added(town, { words: `They met at night: ${name}, and nobody else.` });
    expect([rumourNamesOf(s, ID)?.people, tellingOf(s, ID)?.card]).toEqual([[], { tab: '', name: '' }]);
  }
});

test('the maker\'s own words: the words the "#" is typed over give way to the name', () => {
  expect(put(NAMES, '#cas', ' owes Ben Cole a cow.')).toBe('Cass owes Ben Cole a cow.');
  expect(put(NAMES, 'Ada Brook owes Ben Cole #cas', '.')).toBe('Ada Brook owes Ben Cole Cass.');
  expect(put(NAMES, '#cas')).toBe('Cass');
});

test('a power the maker renames keeps its rumours: their ids, the maker\'s own words on them, and their other words but for the name', () => {
  let seen = 0;
  for (const s of field) {
    const r = /** @type {any} */ (townRumorsOf(s).find((x) => /** @type {any} */ (x).power));
    if (!r) continue;
    seen += 1;
    const from = r.power;
    const own = townRumorsOf(s).find((x) => x.id !== r.id);
    const start = own ? written(s, own.id, 'The well is haunted.') : s;
    const to = 'The Lamplit Table';
    const next = edit(start, { kind: 'rename-powers', renames: [[from, to]] });
    expect(townRumorsOf(next).map((x) => x.id)).toEqual(townRumorsOf(s).map((x) => x.id));
    if (own) expect(tellingOf(next, own.id)?.telling).toBe('The well is haunted.');
    expect(/** @type {any} */ (townRumorsOf(next).find((x) => x.id === r.id)).power).toBe(to);
    expect([tellingOf(next, r.id)?.telling, tellingOf(next, r.id)?.so].join(' ')).toMatch(/Lamplit Table/);
  }
  expect(seen, 'NOT VACUOUS: rumours that name a power').toBeGreaterThan(1);
});

test('a suggestion is a whole rumour, each with its truth, none twice and none another rumour of the settlement tells; those of the rumour\'s own pool are that rumour in other words', () => {
  const letters = (/** @type {string} */ x) => x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  let lines = 0; let whole = 0;
  for (const s of field) {
    const [first] = townRumorsOf(s);
    for (const id of [first?.id, ''].filter((x) => x !== undefined)) {
      const ready = readyRumoursOf(s, id);
      const told = townRumorWordsOf(s).filter((w) => w.id !== id).map((w) => letters(w.telling));
      expect(new Set(ready.map((r) => letters(r.words))).size).toBe(ready.length);
      for (const r of ready) {
        expect([r.words, told.includes(letters(r.words)), !!r.truth, /[{}\u2026]/.test(r.words + r.truth), r.words.length <= RUMOUR_WORDS_MAX, r.truth.length <= RUMOUR_TRUTH_MAX])
          .toEqual([r.words, false, true, false, true, true]);
        if (r.line === undefined) { whole += 1; continue; }
        lines += 1;
        const again = edit(s, { kind: EDIT_RUMOURS, rumours: { edits: { [id]: { line: r.line } } } });
        expect([tellingOf(again, id)?.telling, tellingOf(again, id)?.so]).toEqual([r.words, tellingOf(s, id)?.so]);
      }
      if (id === '') expect(ready.every((r) => r.line === undefined), 'a new rumour has no pool of its own').toBe(true);
    }
  }
  expect([lines > 4, whole > 50], 'NOT VACUOUS').toEqual([true, true]);
});

test('a suggestion keeps its own pool\'s rule on sharing: its words offer an eye only where that pool\'s own lines do; words the maker writes are the maker\'s own', () => {
  const SHOWN = ['tell.cold-tie', 'tell.debt'];
  const shapes = Object.entries(RUMOR_LINES).flatMap(([pool, list]) => (/^(?:tell|true|half|false)\./.test(pool) ? list.map((l) => ({ pool,
    says: new RegExp(`^${l.text.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[^}]*\}/g, '.+')}$`, 'iu') })) : []));
  const poolsOf = (/** @type {string} */ words) => shapes.filter((x) => x.says.test(words)).map((x) => x.pool);
  let shown = 0; let held = 0; let own = 0;
  for (const s of field) {
    const may = new Set(deadWrongDrawOf(s));
    for (const { words, truth } of readyRumoursOf(s)) {
      const pools = poolsOf(words);
      expect(pools.length, words).toBeGreaterThan(0);
      const laid = added(s, { words, truth });
      const named = rumourNamesOf(laid, ID)?.people ?? [];
      const open = pools.every((p) => SHOWN.includes(p)) && named.length > 0 && named.every((id) => may.has(id));
      expect([words, rumorLiftable(laid, ID)]).toEqual([words, open]);
      if (open) shown += 1; else held += 1;
      // the maker writes on: where the words are no line of a pool any more, they are the maker's own
      const more = `${words.replace(/[.!?]+$/, '')}, or so I heard it.`;
      if (own < 12 && !poolsOf(more).length) { own += 1; expect([more, rumorLiftable(added(s, { words: more, truth }), ID)]).toEqual([more, true]); }
    }
  }
  expect([shown > 0, held > 0, own > 0], 'NOT VACUOUS: some offer an eye, some do not, and some were written on').toEqual([true, true, true]);
});
