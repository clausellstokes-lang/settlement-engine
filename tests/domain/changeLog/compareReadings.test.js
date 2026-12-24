/**
 * tests/domain/changeLog/compareReadings.test.js: TWO READINGS OF ONE DOSSIER, LAID SIDE BY SIDE (CHRONICLE 2). Each rule of the comparison by itself,
 * and the one that stands over them all: every line that stands on one side alone is told.
 */
import { describe, expect, it } from 'vitest';
import { compareReadings, linesMoved, listMoved, markOwn } from '../../../src/domain/changeLog/compareReadings.js';
import { tidied } from '../../../src/domain/changeLog/tidyThings.js';

const L = (/** @type {string} */ words, /** @type {string} */ label = '') => ({ ...(label ? { label } : {}), words });
const read = (/** @type {Record<string, any[]>} */ pages) => ({ pages: Object.entries(pages).map(([id, blocks]) => ({ id, blocks })) });
const card = (/** @type {string} */ name, /** @type {any[]} */ lines, /** @type {any} */ rest = {}) => ({ head: 'NPCs', key: `entity-npc-${name}`, name, lines, ...rest });
const moved = (/** @type {any} */ a, /** @type {any} */ b, /** @type {any} */ step = {}) => compareReadings(read(a), read(b), step).things;

describe('what is no change', () => {
  it('the same pages; a card, a line and a list that only moved; a bare count', () => {
    const [a, b] = [card('Ada', [L('greedy', 'Flaw'), L('Smith')]), card('Bo', [L('kind', 'Flaw')])];
    expect(moved({ npcs: [a, b] }, { npcs: [a, b] })).toEqual([]);
    expect(moved({ npcs: [a, b] }, { npcs: [b, { ...a, lines: [...a.lines].reverse() }, { head: 'NPCs', lines: [] }] }).filter((t) => t.lines.length)).toEqual([]);
    expect(moved({ x: [{ head: 'Institutions (23)', lines: [L('one')] }] }, { x: [{ head: 'Institutions (24)', lines: [L('one')] }] })).toEqual([]);
    expect(moved({ x: [{ head: 'A', lines: [L('one'), L('two')] }, { head: 'B', lines: [L('three')] }] }, { x: [{ head: 'A', lines: [L('one')] }, { head: 'B', lines: [L('two'), L('three')] }] })).toEqual([]);
    expect(linesMoved([L('grain, iron and wool', 'Exports')], [L('wool, grain and iron', 'Exports')])).toEqual([]);
  });
});

describe('a card', () => {
  it('on one side alone is told whole, and the heading that came or went with it', () => {
    const over = (/** @type {'add' | 'remove'} */ op) => ({ op, page: 'npcs', head: 'NPCs', lines: [] });
    expect(moved({ npcs: [] }, { npcs: [card('Ada', [L('Smith'), L('greedy', 'Flaw')])] }))
      .toEqual([over('add'), { op: 'add', page: 'npcs', head: 'NPCs', name: 'Ada', id: 'entity-npc-Ada', lines: [{ now: 'Smith' }, { label: 'Flaw', now: 'greedy' }] }]);
    expect(moved({ npcs: [card('Ada', [L('Smith')])] }, {})).toEqual([over('remove'), { op: 'remove', page: 'npcs', head: 'NPCs', name: 'Ada', id: 'entity-npc-Ada', lines: [{ was: 'Smith' }] }]);
    expect(moved({ npcs: [card('Bo', [L('Mason')])] }, { npcs: [card('Bo', [L('Mason')]), card('Ada', [L('Smith')])] }).map((t) => [t.op, t.name])).toEqual([['add', 'Ada']]);
  });
  it('renamed is one card changed, by its address or by the step', () => {
    const one = moved({ npcs: [card('Ada', [L('Smith')], { key: 'k' })] }, { npcs: [card('Eda', [L('Smith')], { key: 'k' })] });
    expect(one).toEqual([{ op: 'change', page: 'npcs', head: 'NPCs', name: 'Eda', id: 'k', lines: [{ label: 'Name', was: 'Ada', now: 'Eda' }] }]);
    const step = moved({ power: [card('Elders', [L('Old')])] }, { power: [card('Wardens', [L('Old')])] }, { renames: [['Elders', 'Wardens']] });
    expect(step.map((t) => [t.op, t.name, t.lines])).toEqual([['change', 'Wardens', [{ label: 'Name', was: 'Elders', now: 'Wardens' }]]]);
  });
  it('of two that share a name, the one that says the same stays', () => {
    const at = (/** @type {string} */ w) => ({ head: 'Guard', name: 'Watch', lines: [L(w)] });
    expect(moved({ d: [at('north gate'), at('south gate')] }, { d: [at('south gate')] })).toEqual([{ op: 'remove', page: 'd', head: 'Guard', name: 'Watch', lines: [{ was: 'north gate' }] }]);
  });
});

describe('a line', () => {
  it('the same label with other words is one line, was and now', () => {
    expect(linesMoved([L('greedy', 'Flaw'), L('calm', 'Temperament')], [L('proud', 'Flaw'), L('calm', 'Temperament')])).toEqual([{ label: 'Flaw', was: 'greedy', now: 'proud' }]);
  });
  it('without a label: paired by likeness, what has no partner came or went', () => {
    expect(linesMoved([L('The old mill grinds all day.'), L('Rats.'), L('Two dogs.')], [L('The old mill stands still all day.')]))
      .toEqual([{ was: 'The old mill grinds all day.', now: 'The old mill stands still all day.' }, { was: 'Rats.' }, { was: 'Two dogs.' }]);
  });
  it('a short line with another value is one line changed: by its figures, by what stands before its colon, or as the only one left', () => {
    expect(linesMoved([L('· 35%')], [L('· 33%')])).toEqual([{ was: '· 35%', now: '· 33%' }]);
    expect(linesMoved([L('Governed by: Elder Council'), L('Rats.')], [L('Governed by: Guild Warden')])).toEqual([{ label: 'Governed by', was: 'Elder Council', now: 'Guild Warden' }, { was: 'Rats.' }]);
    expect(linesMoved([L('Dominant')], [L('Strong')])).toEqual([{ was: 'Dominant', now: 'Strong' }]);
  });
  it('only the paragraphs that differ, and an equal line said twice is counted', () => {
    expect(linesMoved([L('One stays.'), L('Two goes away.'), L('Three stays.')], [L('One stays.'), L('Three stays.')])).toEqual([{ was: 'Two goes away.' }]);
    expect(linesMoved([L('Same.'), L('Same.')], [L('Same.')])).toEqual([{ was: 'Same.' }]);
  });
  it('a head with no words is told by its own letters', () => {
    expect(linesMoved([], [{ label: 'Stores', words: '' }])).toEqual([{ now: 'Stores' }]);
  });
});

describe('a list in one line', () => {
  it('tells the items that came and went, not the line twice', () => {
    expect(linesMoved([L('grain, iron, wool', 'Exports')], [L('iron, wool, salt', 'Exports')])).toEqual([{ label: 'Exports', was: 'grain' }, { label: 'Exports', now: 'salt' }]);
    expect(linesMoved([L('6 members · first Ada')], [L('7 members · first Ada')])).toEqual([{ was: '6 members', now: '7 members' }]);
    expect(listMoved('Grain and wool', 'Grain, wool and iron')).toEqual({ gone: [], came: ['iron'] });
    expect(listMoved('Bread and ale, salt', 'Salt, bread and ale, wool')).toEqual({ gone: [], came: ['wool'] });
  });
  it('a sentence is no list, nor are two lines that share nothing', () => {
    expect(listMoved('He came, he saw. He left.', 'He came, he saw. He stayed.')).toBeNull();
    expect(listMoved('grain, iron', 'salt, wool')).toBeNull();
    expect(listMoved('greedy', 'proud')).toBeNull();
  });
});

describe('what several pages print', () => {
  it('is told once, at the page of its card, with the others named', () => {
    const line = (/** @type {string} */ w) => L(w, 'Prosperity');
    const things = moved({ overview: [{ head: 'At a glance', lines: [line('Modest')] }], economics: [{ head: 'Standing', lines: [line('Modest')] }] },
      { overview: [{ head: 'At a glance', lines: [line('Poor')] }], economics: [{ head: 'Standing', lines: [line('Poor')] }] });
    expect(things).toEqual([{ op: 'change', page: 'economics', head: 'Standing', lines: [{ label: 'Prosperity', was: 'Modest', now: 'Poor', also: ['overview'] }] }]);
  });
  it('a value is one fact only under one label and one name: a share of one power is not the toll that moved alike, nor one rank the other', () => {
    const at = (/** @type {string} */ share, /** @type {string} */ rank) => ({ economics: [{ head: 'Income sources', lines: [L(share, 'Gate tolls')] }], power: [{ head: 'Powers', name: 'Arcane', lines: [L(share)] }],
      foundations: [{ head: 'Foundations', lines: [L(rank, 'Infrastructure condition')] }], defense: [{ head: 'Defence', name: 'Internal security', lines: [L(rank)] }] });
    expect(moved(at('6%', 'Strong'), at('5%', 'Adequate')).map((t) => [t.page, t.name, t.lines])).toEqual([
      ['economics', undefined, [{ label: 'Gate tolls', was: '6%', now: '5%' }]], ['power', 'Arcane', [{ was: '6%', now: '5%' }]],
      ['foundations', undefined, [{ label: 'Infrastructure condition', was: 'Strong', now: 'Adequate' }]], ['defense', 'Internal security', [{ was: 'Strong', now: 'Adequate' }]]]);
  });
  it('the other page stands at the line it prints, and at the name only where it prints every line of that card', () => {
    const text = (/** @type {string} */ w) => L(`People here say that the mill is ${w} this year.`);
    const both = (/** @type {string} */ w) => ({ npcs: [card('Ada', [text(w), L(w, 'Mood')])], overview: [{ head: 'People', name: 'Ada', lines: [text(w), L(w, 'Mood')] }] });
    expect(moved(both('good'), both('bad')).map((t) => [t.page, t.also, t.lines.map((l) => l.also)])).toEqual([['npcs', ['overview'], [undefined, undefined]]]);
    const part = (/** @type {string} */ w) => ({ npcs: [card('Ada', [text(w), L(w, 'Mood')])], overview: [{ head: 'People', lines: [text(w)] }] });
    expect(moved(part('good'), part('bad')).map((t) => [t.page, t.also, t.lines.map((l) => l.also)])).toEqual([['npcs', undefined, [['overview'], undefined]]]);
  });
  it('but two cards that moved alike are both told, and a second telling with more in it stays', () => {
    const both = moved({ a: [card('Ada', [L('rich', 'Purse')])], b: [card('Bo', [L('rich', 'Purse')])] }, { a: [card('Ada', [L('poor', 'Purse')])], b: [card('Bo', [L('poor', 'Purse')])] });
    expect(both.map((t) => t.name)).toEqual(['Ada', 'Bo']);
    const more = moved({}, { npcs: [card('Ada', [L('Smith')])], power: [{ head: 'Hands', name: 'Ada', lines: [L('Smith'), L('Holds the keys')] }] });
    expect(more.filter((t) => t.name).map((t) => [t.page, t.lines.length])).toEqual([['npcs', 1], ['power', 2]]);
  });
});

it('a page that could not be read is named and left out, the others are compared', () => {
  const a = { pages: [{ id: 'x', failed: /** @type {const} */ (true), blocks: [] }, { id: 'y', blocks: [{ head: 'H', lines: [L('one')] }] }] };
  const b = { pages: [{ id: 'x', blocks: [{ head: 'H', lines: [L('new')] }] }, { id: 'y', blocks: [{ head: 'H', lines: [L('two')] }] }] };
  expect(compareReadings(a, b)).toEqual({ missed: ['x'], things: [{ op: 'change', page: 'y', head: 'H', lines: [{ was: 'one', now: 'two' }] }] });
});

it('a heading that came with lines that only moved is told all the same', () => {
  expect(moved({ x: [{ head: 'A', lines: [L('one')] }] }, { x: [{ head: 'B', lines: [L('one')] }] })).toEqual([{ op: 'remove', page: 'x', head: 'A', lines: [] }, { op: 'add', page: 'x', head: 'B', lines: [] }]);
});

it('the maker\'s own lines and cards are marked, and nothing else', () => {
  const things = moved({ npcs: [card('Ada', [L('greedy', 'Flaw'), L('blunt', 'How they deal')])] }, { npcs: [card('Ada', [L('proud', 'Flaw'), L('gentle', 'How they deal')]), card('Bo', [L('new')])] });
  const own = markOwn(things, { lines: [{ name: 'Ada', label: 'Flaw', was: 'greedy', now: 'proud' }], cards: [{ op: 'add', name: 'Bo', page: 'npcs' }] });
  expect(own.map((t) => [t.name, t.own || false, t.lines.map((l) => l.own || false)])).toEqual([['Ada', false, [true, false]], ['Bo', true, [false]]]);
});

it('every line that stands on one side alone is told, whatever the two sides hold', () => {
  let seed = 7;
  const next = (/** @type {number} */ n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  const words = ['mill', 'ferry', 'guild', 'grain', 'watch', 'toll', 'priest', 'salt', 'thaw', 'wharf'];
  const said = () => Array.from({ length: 1 + next(5) }, () => words[next(words.length)]).join(next(3) ? ' ' : ', ');
  const side = () => read(Object.fromEntries(['a', 'b', 'c'].map((p) => [p, Array.from({ length: next(5) }, () => ({ head: words[next(4)], ...(next(2) ? { name: `N${next(4)}`, ...(next(2) ? { key: `k${next(6)}` } : {}) } : {}),
    lines: Array.from({ length: next(5) }, () => L(said(), next(2) ? words[next(3)] : '')) }))])));
  const items = (/** @type {any} */ r) => new Set(r.pages.flatMap((/** @type {any} */ p) => p.blocks.flatMap((/** @type {any} */ b) => [b.head, b.name, ...b.lines.flatMap((/** @type {any} */ l) => l.words.split(', '))])).filter(Boolean));
  for (let run = 0; run < 400; run += 1) {
    const [a, b] = [side(), side()];
    const { things } = compareReadings(a, b);
    const told = (/** @type {'was' | 'now'} */ s) => things.flatMap((t) => [t.head, t.name, ...t.lines.map((l) => l[s])]).filter(Boolean).flatMap((w) => [w, ...String(w).split(', ')]);
    const [x, y] = [items(a), items(b)];
    for (const w of x) if (!y.has(w)) expect(told('was'), `run ${run}: ${w} went untold`).toContain(w);
    for (const w of y) if (!x.has(w)) expect(told('now'), `run ${run}: ${w} came untold`).toContain(w);
  }
});

it('a count inside a heading or a label is no change; a card named by a whole sentence is known by its likeness', () => {
  expect(moved({ s: [{ head: 'Civic (14) 3 disrupted', lines: [L('A row')] }] }, { s: [{ head: 'Civic (15) 4 disrupted', lines: [L('A row')] }] })).toEqual([]);
  expect(moved({ s: [{ head: 'Civic (14) 1 scarce, 2 stopped', lines: [L('A row')] }] }, { s: [{ head: 'Civic (15) 3 trade dependent, 2 short', lines: [L('A row')] }] })).toEqual([]);
  const at = (/** @type {string} */ name) => ({ head: 'Tensions', name, lines: [L('Two sides', 'Sides')] });
  expect(moved({ o: [at('The right of the council to rule is questioned by all.')] }, { o: [at('The right of the council to rule is questioned by few.')] }).map((t) => [t.op, t.lines]))
    .toEqual([['change', [{ was: 'The right of the council to rule is questioned by all.', now: 'The right of the council to rule is questioned by few.' }]]]);
});

it('of a sentence that changed a clause the whole sentence is told, before and after', () => {
  const [was, now] = ['city', 'hamlet'].map((size) => `Nobody thinks of the walls and gates as ornament; the ${size} knows what they are for and checks them.`);
  expect(linesMoved([{ words: was }], [{ words: now }])).toEqual([{ was, now }]);
});

/** A list the page draws as items. */
const list = (/** @type {string[]} */ items, label = '') => ({ ...L(items.join(items.some((i) => i.includes(',')) ? '; ' : ', '), label), items });

describe('one place of a card that says something else', () => {
  it('is told before and now, a value with a value and a sentence with a sentence, in their order', () => {
    const stays = L('He keeps the gate and the bridge.');
    expect(linesMoved([L('Decent'), stays, L('The hall is full.'), L('Quiet')], [L('Very weak'), stays, L('Nobody comes any more.'), L('Loud')]))
      .toEqual([{ was: 'Decent', now: 'Very weak' }, { was: 'The hall is full.', now: 'Nobody comes any more.' }, { was: 'Quiet', now: 'Loud' }]);
    expect(linesMoved([L('He came by the river road.')], [L('Born to the oldest house here.')])).toEqual([{ was: 'He came by the river road.', now: 'Born to the oldest house here.' }]);
  });
  it('a value and a sentence are never one line, nor are more on one side than on the other', () => {
    expect(linesMoved([L('Running')], [L('Scarce in the famine.')])).toEqual([{ was: 'Running' }, { now: 'Scarce in the famine.' }]);
    expect(linesMoved([L('Decent')], [L('Very weak'), L('Alone')])).toEqual([{ was: 'Decent' }, { now: 'Very weak' }, { now: 'Alone' }]);
  });
  it('a tie to one person is no tie to another, unless the step gave the person a new name', () => {
    const tie = (/** @type {string} */ who, /** @type {string} */ kind) => ({ words: `${who} holds a tie to them: ${kind}`, of: who });
    expect(linesMoved([tie('Ada', 'Rivals')], [tie('Bo', 'Friends')])).toEqual([{ was: 'Ada holds a tie to them: Rivals' }, { now: 'Bo holds a tie to them: Friends' }]);
    expect(linesMoved([tie('Ada', 'Rivals')], [tie('Ada', 'Friends')])).toEqual([{ label: 'Ada holds a tie to them', was: 'Rivals', now: 'Friends' }]);
    expect(linesMoved([tie('Ada', 'Rivals')], [tie('Eda', 'Rivals')], [['Ada', 'Eda']])).toEqual([{ was: 'Ada holds a tie to them: Rivals', now: 'Eda holds a tie to them: Rivals' }]);
  });
  it('of a row of parts only the part that differs, with the one that took its place', () => {
    expect(linesMoved([L('Port duties: 36% \u00b7 Gate tolls: 5% \u00b7 Fairs')], [L('Port duties: 35% \u00b7 Gate tolls: 5% \u00b7 Fairs')])).toEqual([{ label: 'Port duties', was: '36%', now: '35%' }]);
    expect(linesMoved([L('36% \u00b7 Tolls on ships and carts', 'Port duties')], [L('35% \u00b7 Tolls on ships and carts', 'Port duties')])).toEqual([{ label: 'Port duties', was: '36%', now: '35%' }]);
  });
  it('a label of one and of several is one label', () => {
    expect(linesMoved([list(['Smith Ada'], 'Connection')], [list(['Smith Ada', 'Mason Bo'], 'Connections')])).toEqual([{ label: 'Connections', now: 'Mason Bo' }]);
  });
});

describe('a list the page draws as items', () => {
  const [oils, candles] = ['Incense, ritual oil, and vestment materials', 'Incense and votive candles'];
  it('is compared item by item, a name with a comma or an "and" in it whole', () => {
    expect(linesMoved([list(['Iron', oils], 'Imports')], [list([candles, 'Iron'], 'Imports')])).toEqual([{ label: 'Imports', was: oils }, { label: 'Imports', now: candles }]);
    expect(linesMoved([list(['Iron', candles], 'Imports')], [list([candles, 'Iron'], 'Imports')])).toEqual([]);
  });
  it('an item that took a word after it is one item changed; a list with nothing left of it tells what went and what came', () => {
    expect(linesMoved([list(['Fresh bread (scarce)', 'Ale'], 'Services')], [list(['Fresh bread', 'Ale'], 'Services')])).toEqual([{ label: 'Services', was: 'Fresh bread (scarce)', now: 'Fresh bread' }]);
    expect(linesMoved([list(['Elders'], 'Backs')], [list(['Religion'], 'Backs')])).toEqual([{ label: 'Backs', was: 'Elders' }, { label: 'Backs', now: 'Religion' }]);
    expect(linesMoved([list(['The Guard', 'Ale'], 'Backs')], [list(['The Quiet Hands', 'Ale'], 'Backs')], [['The Guard', 'The Quiet Hands']])).toEqual([{ label: 'Backs', was: 'The Guard', now: 'The Quiet Hands' }]);
  });
});

describe('a card, once more', () => {
  it('of a quarrel whose sides changed places is the same card', () => {
    const quarrel = (/** @type {string} */ name) => ({ head: 'Active conflicts', name, lines: [L('Who takes the tolls', 'Issue')] });
    expect(moved({ relationships: [quarrel('Officials against Merchants')] }, { relationships: [quarrel('Merchants against Officials')] })).toEqual([]);
    expect(moved({ relationships: [quarrel('Officials and Merchants')] }, { relationships: [quarrel('Merchants and Officials')] })).toEqual([]);
  });
  it('under another heading says so', () => {
    expect(moved({ npcs: [card('Ada', [L('Smith')]), card('Bo', [])] }, { npcs: [card('Bo', []), card('Ada', [L('Smith')], { head: 'Artisans' })] }).map((t) => [t.name, t.lines])).toEqual([['Ada', [{ was: 'NPCs', now: 'Artisans' }]]]);
  });
});

describe('every letter of a line counts', () => {
  it('a number in brackets, a capital, a name after an "and"', () => {
    expect(linesMoved([L('The mill is haunted (3 ghosts).')], [L('The mill is haunted (5 ghosts).')])).toEqual([{ was: 'The mill is haunted (3 ghosts).', now: 'The mill is haunted (5 ghosts).' }]);
    expect(linesMoved([L('the duke is the traitor')], [L('the Duke is the traitor')])).toEqual([{ was: 'the duke is the traitor', now: 'the Duke is the traitor' }]);
    expect(linesMoved([L('Behind this power (26)')], [L('Behind this power (25)')])).toEqual([{ was: 'Behind this power (26)', now: 'Behind this power (25)' }]);
    expect(moved({ npcs: [card('ada', [], { key: 'k' })] }, { npcs: [card('Ada', [], { key: 'k' })] })[0].lines).toEqual([{ label: 'Name', was: 'ada', now: 'Ada' }]);
  });
  it('a line that is no list is told whole, though a word of it went', () => {
    const at = (/** @type {string} */ who) => L(`already at odds: in their own quarrel with ${who}`, 'Stakes');
    expect(linesMoved([at('Religion and the Manor')], [at('Religion')])).toEqual([{ label: 'Stakes', was: 'already at odds: in their own quarrel with Religion and the Manor', now: 'already at odds: in their own quarrel with Religion' }]);
    expect(linesMoved([L('Short of precious metals and iron')], [L('Short of precious metals')])).toEqual([{ was: 'Short of precious metals and iron', now: 'Short of precious metals' }]);
    expect(linesMoved([L('Massive walls and fortifications, Citadel, Garrisons', 'Defence')], [L('Massive walls and fortifications, Garrisons', 'Defence')])).toEqual([{ label: 'Defence', was: 'Citadel' }]);
  });
  it('of the maker\'s notes no line is taken apart, and one that went from the one to the other is told in both', () => {
    const notes = (/** @type {string[]} */ dm, /** @type {string[]} */ campaign) => ({ notes: [{ head: 'DM notes', lines: dm.map((w) => L(w)) }, { head: 'Campaign context', lines: campaign.map((w) => L(w)) }] });
    expect(moved(notes(['The mill burns.', 'wolves, bears and goblins'], []), notes(['wolves and goblins'], ['The mill burns.'])).map((t) => [t.head, t.lines]))
      .toEqual([['DM notes', [{ was: 'The mill burns.' }, { was: 'wolves, bears and goblins', now: 'wolves and goblins' }]], ['Campaign context', [{ now: 'The mill burns.' }]]]);
  });
});

describe('what a line is about', () => {
  it('a tie of two long names is no sentence: another tie is another card', () => {
    const tie = (/** @type {string} */ name) => ({ head: 'Ties', name, lines: [L('Genuine Respect')] });
    expect(moved({ relationships: [tie('Ah Tzam Cetz and Ah Kukil Pol')] }, { relationships: [tie('Ah Tzam Cetz and Ah Uooh May')] }).map((t) => [t.op, t.name])).toEqual([['remove', 'Ah Tzam Cetz and Ah Kukil Pol'], ['add', 'Ah Tzam Cetz and Ah Uooh May']]);
  });
  it('a stake is another only of the same power; a row keeps the part that says whose it is', () => {
    const stake = (/** @type {string} */ of, /** @type {string} */ rest) => ({ label: 'Stakes', words: `${of} ${rest}`, of });
    expect(linesMoved([stake('The Artisans', 'are split: they hold the stores'), stake('Religion', 'gains')], [stake('The Grain Holders', 'are split: they hold the stores'), stake('Religion', 'gains')]))
      .toEqual([{ label: 'Stakes', was: 'The Artisans are split: they hold the stores' }, { label: 'Stakes', now: 'The Grain Holders are split: they hold the stores' }]);
    const lever = (/** @type {string} */ who) => ({ label: 'What it turns on', words: `Garrisons \u00b7 held by ${who}`, of: 'Garrisons' });
    expect(linesMoved([lever('Ada')], [lever('Bo')])).toEqual([{ label: 'What it turns on', was: 'Garrisons \u00b7 held by Ada', now: 'held by Bo' }]);
    const head = (/** @type {string} */ words) => L(words, 'Head');
    expect(linesMoved([head('Ada, the smith')], [head('Ada, the smith \u00b7 also second in the Officials')])).toEqual([{ label: 'Head', was: 'Ada, the smith', now: 'also second in the Officials' }]);
    expect(linesMoved([head('Ada, the smith \u00b7 also third in the Merchants')], [head('Ada, the smith')])).toEqual([{ label: 'Head', was: 'Ada, the smith \u00b7 also third in the Merchants', now: 'Ada, the smith' }]);
    expect(linesMoved([L('Elder Council \u00b7 Stable', 'Governed by')], [L('Elder Council \u00b7 Desperate (hunger)', 'Governed by')])).toEqual([{ label: 'Governed by', was: 'Elder Council \u00b7 Stable', now: 'Desperate (hunger)' }]);
    expect(linesMoved([L('Ada, the smith (Forge) \u00b7 brings coin')], [L('Ada, the smith (Forge) \u00b7 brings news')], [], { rows: true })).toEqual([{ label: 'Ada, the smith (Forge)', was: 'brings coin', now: 'brings news' }]);
  });
  it('one place of the card with a name of its own is before and now, whatever its kind; a place that says other things beside it is not', () => {
    const at = (/** @type {string} */ words, /** @type {string} */ spot, /** @type {any} */ rest = {}) => ({ words, spot, ...rest });
    expect(linesMoved([at('Running', '@state')], [at('Scarce in the famine.', '@state')])).toEqual([{ was: 'Running', now: 'Scarce in the famine.' }]);
    expect(linesMoved([at('Running', 'P.line')], [at('Scarce in the famine.', 'P.line')])).toEqual([{ was: 'Running' }, { now: 'Scarce in the famine.' }]);
    const goods = (/** @type {string} */ label, /** @type {string[]} */ items) => ({ ...list(items, label), spot: '@yields' });
    expect(linesMoved([goods('Outputs', ['Honey', 'Wax'])], [goods('Normally yields', ['Honey', 'Wax'])])).toEqual([{ was: 'Outputs', now: 'Normally yields', said: 'Honey, Wax' }]);
    expect(linesMoved([goods('Outputs', ['Honey', 'Wax'])], [goods('Normally yields', ['Honey', 'Mead'])])).toEqual([{ was: 'Outputs', now: 'Normally yields', said: 'Honey' }, { label: 'Normally yields', was: 'Wax' }, { label: 'Normally yields', now: 'Mead' }]);
  });
  it('a price that is not there says none', () => {
    expect(linesMoved([L('Bread')], [L('Bread'), L('usual', 'Price')])).toEqual([{ label: 'Price', was: 'none', now: 'usual' }]);
    expect(linesMoved([L('double', 'Price')], [])).toEqual([{ label: 'Price', was: 'double', now: 'none' }]);
  });
  it('a heading and a label with a name the step gave anew are one heading and one label', () => {
    const [was, now] = [['Manor', 'the Manor'], ['The Quiet Hands', 'the Quiet Hands']].map(([head, said]) => ({ npcs: [{ head, name: 'Ada', key: 'a', lines: [L(`third of ${said}`)] }], power: [{ head: 'Borrowed strength', lines: [L('a little stronger', head)] }] }));
    const things = moved(was, now, { renames: [['Manor', 'The Quiet Hands']] });
    expect(things.map((t) => [t.op, t.head, t.name, t.lines])).toEqual([['change', 'The Quiet Hands', undefined, [{ was: 'Manor', now: 'The Quiet Hands' }]], ['change', 'The Quiet Hands', 'Ada', [{ was: 'third of the Manor', now: 'third of the Quiet Hands' }]],
      ['change', 'Borrowed strength', undefined, [{ was: 'Manor', now: 'The Quiet Hands', said: 'a little stronger' }]]]);
  });
});

describe('what differs, put in order', () => {
  it('a heading that came or went stands before the first name under it, and is no thing of its own', () => {
    const things = tidied(moved({ npcs: [] }, { npcs: [card('Ada', [L('Smith')]), card('Bo', [])] }));
    expect(things.map((t) => [t.op, t.over || '', t.name])).toEqual([['add', 'NPCs', 'Ada'], ['add', '', 'Bo']]);
    expect(tidied(things)).toEqual(things);
  });
  it('the names one card lists under one label stand in one line, a semicolon between where one holds a comma', () => {
    const lines = ['Blacksmiths', 'Inns'].map((was) => ({ label: 'Institutions behind this power', was }));
    expect(tidied([{ op: 'change', page: 'power', name: 'Artisans', lines: [...lines, { label: 'Imports', now: 'Oil, fine' }, { label: 'Imports', now: 'Salt' }] }])[0].lines)
      .toEqual([{ label: 'Institutions behind this power', was: 'Blacksmiths, Inns' }, { label: 'Imports', now: 'Oil, fine; Salt' }]);
  });
  it('names under one label stand in one line, but not where one of them says something of itself', () => {
    const lines = ['Garrisons \u00b7 held by Ada', 'Town gates', 'Town walls'].map((now) => ({ label: 'What it turns on', now }));
    expect(tidied([{ op: 'change', page: 'crisis', name: 'Siege', lines }])[0].lines).toEqual(lines);
    expect(tidied([{ op: 'change', page: 'crisis', name: 'Siege', lines: lines.slice(1) }])[0].lines).toEqual([{ label: 'What it turns on', now: 'Town gates, Town walls' }]);
  });
  it('what is said of one name on one page is one block, at the place of the first', () => {
    const thing = (/** @type {any} */ op, /** @type {string} */ name, /** @type {any} */ line) => ({ op, page: 'power', name, lines: [line] });
    expect(tidied([thing('change', 'Elders', { was: 'Strong', now: 'Weak' }), thing('change', 'Guild', { now: 'One' }), thing('remove', 'Elders', { was: 'Holds the seat' })])
      .map((t) => [t.op, t.name, t.lines])).toEqual([['change', 'Elders', [{ was: 'Strong', now: 'Weak' }, { was: 'Holds the seat' }]], ['change', 'Guild', [{ now: 'One' }]]]);
  });
});
