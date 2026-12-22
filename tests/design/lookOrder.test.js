// The look's one order helper (unit O1 of LOOK LEDGER 5; the owner's word of 2026-12-12 as the record rules it,
// E-71 point 2 and E-73 point 2): a list of named things stands by its group, the groups A to Z by their label and the
// members A to Z by name inside a group; a caller's sequence of groups stands where the labels are a scale; a group
// the caller names as a catch-all stands after every other. Every arm below has a plant that reds it (the lane's STATE).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { compareNames, orderByGroup, orderByName } from '../../src/design/organic/lookOrder.js';

const SOURCE = readFileSync(new URL('../../src/domain/display/nameOrder.js', import.meta.url), 'utf8');
const names = (list) => list.map((x) => x.name);
const shape = (groups) => groups.map((g) => [g.label, g.members.map((m) => m.name)]);
const item = (name, group) => ({ name, group });

/** Every order of a short list (Heap's method), to prove the result does not depend on the order handed. */
function permutations(list) {
  const out = [];
  const a = [...list];
  const c = new Array(a.length).fill(0);
  out.push([...a]);
  let i = 0;
  while (i < a.length) {
    if (c[i] < i) {
      const j = i % 2 === 0 ? 0 : c[i];
      [a[j], a[i]] = [a[i], a[j]];
      out.push([...a]);
      c[i] += 1;
      i = 0;
    } else {
      c[i] = 0;
      i += 1;
    }
  }
  return out;
}

const deepFreeze = (x) => {
  if (x && typeof x === 'object') {
    Object.values(x).forEach(deepFreeze);
    Object.freeze(x);
  }
  return x;
};

describe('lookOrder: A to Z as E-71 point 2 (c) words it', () => {
  it('(1) capitals are not counted', () => {
    expect(names(orderByName([{ name: 'brewery' }, { name: 'Abbey' }, { name: 'CARTWRIGHT' }], (x) => x.name)))
      .toEqual(['Abbey', 'brewery', 'CARTWRIGHT']);
    expect(compareNames('salt', 'SALT')).toBe(0);
  });

  it('(2) accents are not counted', () => {
    expect(names(orderByName([{ name: 'Trade & entrepôt' }, { name: 'Trade & entrepot works' }, { name: 'Éclat' }, { name: 'Ford' }], (x) => x.name)))
      .toEqual(['Éclat', 'Ford', 'Trade & entrepôt', 'Trade & entrepot works']);
    expect(compareNames('entrepôt', 'entrepot')).toBe(0);
  });

  it('(3) a leading "The", "A" or "An" is not counted, and only as a whole word', () => {
    const list = ['The Mill', 'An Inn', 'A Bakery', 'Theatre', 'Anvil', 'Apothecary', 'Lantern'].map((name) => ({ name }));
    expect(names(orderByName(list, (x) => x.name)))
      .toEqual(['Anvil', 'Apothecary', 'A Bakery', 'An Inn', 'Lantern', 'The Mill', 'Theatre']);
    expect(compareNames('The Mill', 'mill')).toBe(0);
    expect(compareNames('the mill', 'Mill')).toBe(0);
  });

  it('(4) digits by value', () => {
    const list = ['Ward 10', 'Ward 2', 'Ward 1', 'Ward 02a', 'Ward 9'].map((name) => ({ name }));
    expect(names(orderByName(list, (x) => x.name))).toEqual(['Ward 1', 'Ward 2', 'Ward 02a', 'Ward 9', 'Ward 10']);
    expect(compareNames('12 Oaks', '3 Oaks')).toBeGreaterThan(0);
    expect(compareNames('Ward 100000000000000000001', 'Ward 99999999999999999999')).toBeGreaterThan(0);
  });

  it('(5) equal names stand in the order handed', () => {
    const list = [{ name: 'Salt', id: 1 }, { name: 'Iron', id: 2 }, { name: 'salt', id: 3 }, { name: 'The Salt', id: 4 }];
    expect(orderByName(list, (x) => x.name).map((x) => x.id)).toEqual([2, 1, 3, 4]);
    const turned = [list[3], list[1], list[2], list[0]];
    expect(orderByName(turned, (x) => x.name).map((x) => x.id)).toEqual([2, 4, 3, 1]);
  });

  it('(6) the same result on every device: the file asks no language of the device', () => {
    expect(SOURCE).toMatch(/^export function compareNames\(/m);
    expect(SOURCE).not.toMatch(/localeCompare|Intl\b|toLocale(Lower|Upper)Case|navigator|\blocale\b/); // anchored: the line above proves SOURCE is the module that compares the names
  });
});

describe('lookOrder: a list by group (E-73 point 2 (a), (c), (f))', () => {
  const list = [
    item('Wool trade', 'Trade & entrepôt'),
    item('Bread', 'Food security'),
    item('Scriptorium', 'Knowledge & information'),
    item('Grain import', 'Trade & entrepôt'),
    item('Apothecary', 'Healing & medicine'),
    item('Cartwright', 'Service economy'),
    item('Ale', 'Food security'),
    item('Barber', 'Service economy'),
  ];
  const ruled = [
    ['Food security', ['Ale', 'Bread']],
    ['Healing & medicine', ['Apothecary']],
    ['Knowledge & information', ['Scriptorium']],
    ['Service economy', ['Barber', 'Cartwright']],
    ['Trade & entrepôt', ['Grain import', 'Wool trade']],
  ];

  it('(7) the groups A to Z by their label, the members A to Z by name inside, each group once', () => {
    const groups = orderByGroup(list, { nameOf: (x) => x.name, groupOf: (x) => x.group });
    expect(shape(groups)).toEqual(ruled);
    expect(groups.reduce((n, g) => n + g.members.length, 0)).toBe(list.length);
  });

  it('(8) the same list in any order comes back the same', () => {
    const small = list.slice(0, 6);
    const first = shape(orderByGroup(small, { nameOf: (x) => x.name, groupOf: (x) => x.group }));
    const all = permutations(small);
    expect(all.length).toBe(720);
    for (const p of all) expect(shape(orderByGroup(p, { nameOf: (x) => x.name, groupOf: (x) => x.group }))).toEqual(first);
  });

  it('(9) a sequence the caller hands (a scale) stands; a label it does not hold follows, A to Z', () => {
    const stages = [item('Timber', 'Processed'), item('Ore', 'Raw'), item('Tools', 'Finished'), item('Clay', 'Raw'), item('Dye', 'Unstaged')];
    const groups = orderByGroup(stages, { nameOf: (x) => x.name, groupOf: (x) => x.group, sequence: ['Raw', 'Processed', 'Finished'] });
    expect(shape(groups)).toEqual([['Raw', ['Clay', 'Ore']], ['Processed', ['Timber']], ['Finished', ['Tools']], ['Unstaged', ['Dye']]]);
  });

  it('(10) a catch-all stands after every other group, several in the order the caller names them', () => {
    const people = [
      item('Odo', 'In no power'), item('Brann', 'The Wardens'), item('Ysolde', 'Unranked members'),
      item('Aldo', 'Merchant guild'), item('Cyra', 'Unranked members'), item('Bea', 'In no power'),
    ];
    const groups = orderByGroup(people, {
      nameOf: (x) => x.name, groupOf: (x) => x.group, catchAll: ['Unranked members', 'In no power'],
    });
    expect(shape(groups)).toEqual([
      ['Merchant guild', ['Aldo']], ['The Wardens', ['Brann']],
      ['Unranked members', ['Cyra', 'Ysolde']], ['In no power', ['Bea', 'Odo']],
    ]);
    const withScale = orderByGroup(people, {
      nameOf: (x) => x.name, groupOf: (x) => x.group, sequence: ['The Wardens', 'Merchant guild'], catchAll: ['In no power', 'Unranked members'],
    });
    expect(withScale.map((g) => g.label)).toEqual(['The Wardens', 'Merchant guild', 'In no power', 'Unranked members']);
  });

  it('(11) it changes nothing it is handed', () => {
    const handed = deepFreeze(list.map((x) => ({ ...x })));
    const before = JSON.stringify(handed);
    const opts = deepFreeze({ nameOf: (x) => x.name, groupOf: (x) => x.group, sequence: ['Service economy'], catchAll: ['Food security'] });
    const groups = orderByGroup(handed, opts);
    const flat = orderByName(handed, (x) => x.name);
    expect(JSON.stringify(handed)).toBe(before);
    expect(flat).not.toBe(handed);
    expect(groups[0].members[0]).toBe(handed.find((x) => x.name === 'Barber'));
  });

  it('(12) a name is what the caller prints: the helper reads nothing of a thing but through nameOf and groupOf', () => {
    const read = [];
    const watched = (name, group, key) => new Proxy({ name, group, key }, {
      get(target, prop) { read.push(prop); return target[prop]; },
    });
    const printed = new Map();
    const things = [watched('Wool trade', 'Trade', 'aaa'), watched('Ale', 'Food', 'zzz'), watched('Bread', 'Food', 'bbb')];
    things.forEach((t, i) => printed.set(t, [['Wool trade', 'Trade'], ['Ale', 'Food'], ['Bread', 'Food']][i]));
    read.length = 0;
    const groups = orderByGroup(things, { nameOf: (t) => printed.get(t)[0], groupOf: (t) => printed.get(t)[1] });
    const flat = orderByName(things, (t) => printed.get(t)[0]);
    expect(read).toEqual([]);
    expect(groups.map((g) => [g.label, g.members.map((t) => printed.get(t)[0])])).toEqual([['Food', ['Ale', 'Bread']], ['Trade', ['Wool trade']]]);
    expect(flat.map((t) => printed.get(t)[0])).toEqual(['Ale', 'Bread', 'Wool trade']);
    expect(() => orderByName([{ name: {} }], (x) => x.name)).toThrow(TypeError);
  });

  it('(13) it draws nothing and reads no town: the file imports the one table of plain letters alone', () => {
    expect(SOURCE).toMatch(/^export function orderByGroup\(/m);
    expect(SOURCE.match(/^\s*import\b.*|\brequire\(.*/gm), 'the one table of plain letters (R92), a leaf that imports nothing').toEqual(["import { plainLetters } from '../../domain/display/plainLetters.js';"]); // anchored: the line above proves SOURCE is the module whose head is read
  });

  // THE AMENDMENT (the chair's ruling of 2026-12-12, E-76): a name and a group's label are read as the page prints them.
  it('(14) a number is read as its digits', () => {
    const list = [{ n: 'Ward 3' }, { n: 12 }, { n: 'Ale' }, { n: 2 }];
    expect(orderByName(list, (x) => x.n).map((x) => x.n)).toEqual([2, 12, 'Ale', 'Ward 3']);
    expect(compareNames(12, '12')).toBe(0);
    expect(orderByGroup([{ n: 'a', g: 2 }, { n: 'b', g: 'Ale' }], { nameOf: (x) => x.n, groupOf: (x) => x.g }).map((g) => g.label)).toEqual(['2', 'Ale']);
  });

  it('(15) null, undefined, true and false are the empty name', () => {
    const list = [{ n: 'Bread', id: 1 }, { n: null, id: 2 }, { n: undefined, id: 3 }, { n: true, id: 4 }, { n: false, id: 5 }];
    expect(orderByName(list, (x) => x.n).map((x) => x.id)).toEqual([2, 3, 4, 5, 1]);
    for (const v of [null, undefined, true, false]) expect(compareNames(v, '')).toBe(0);
  });

  it('(16) anything else throws', () => {
    for (const v of [{}, [], () => 'x', Symbol('x'), 1n]) {
      expect(() => orderByName([{ n: v }], (x) => x.n), String(typeof v)).toThrow(TypeError);
      expect(() => orderByGroup([{ n: 'a', g: v }], { nameOf: (x) => x.n, groupOf: (x) => x.g }), String(typeof v)).toThrow(TypeError);
    }
  });

  it('(17) a thing with an empty label stands in one group after every named group and before the catch-alls', () => {
    const list = [item('Odo', 'In no power'), item('Zed', null), item('Brann', 'Wardens'), item('Ann', ''), item('Cyra', undefined), item('Aldo', 'Abbey')];
    const groups = orderByGroup(list, { nameOf: (x) => x.name, groupOf: (x) => x.group, catchAll: ['In no power'] });
    expect(shape(groups)).toEqual([['Abbey', ['Aldo']], ['Wardens', ['Brann']], ['', ['Ann', 'Cyra', 'Zed']], ['In no power', ['Odo']]]);
    const scaled = orderByGroup(list, { nameOf: (x) => x.name, groupOf: (x) => x.group, sequence: ['Wardens', 'Abbey'] });
    expect(scaled.map((g) => g.label)).toEqual(['Wardens', 'Abbey', 'In no power', '']);
  });
});
