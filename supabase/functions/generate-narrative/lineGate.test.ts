/** lineGate.test.ts: what a rewritten line must hold before it is taken: its names, its numbers, no strangers, no marks of a fence. */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { faultsOf, makeGate, namesOfRecord, numbersIn } from './lineGate.ts';

const TOWN = {
  name: 'Mossgate', npcs: [{ id: 'n1', name: 'Ada Moor' }], institutions: [{ name: 'Taverns (5-20)' }, { name: 'The Salt Works' }],
  powerStructure: { factions: [{ faction: 'Noble Council' }] }, economicState: { primaryExports: ['Sea salt', 'Furs and pelts (transit)'] },
  history: { historicalEvents: [{ name: 'The Shortage', yearsAgo: 92 }] }, stress: { label: 'Plague' }, spatialLayout: { quarters: [{ name: 'Market Quarter', landmarks: ['Tannery Row'] }] },
};
const gate = makeGate(TOWN, 'A shortage 92 years ago; a population of 2,046; 45% is covered.', 'Bring in the Order of the Heron, 300 strong.');

Deno.test('the names of the record: people, houses, powers, places, wares, crises, happenings, without their brackets and articles', () => {
  assertEquals(namesOfRecord(TOWN).sort(), ['Ada Moor', 'Furs and pelts', 'Market Quarter', 'Mossgate', 'Noble Council', 'Plague', 'Salt Works', 'Sea salt', 'Shortage', 'Tannery Row', 'Taverns']);
  assertEquals(namesOfRecord(null), []);
  assertEquals(namesOfRecord({ npcs: {}, institutions: 'x', stress: 3 }), []);
});

Deno.test('numbers are read by value, in figures and in words', () => {
  const read = (t: string) => { const n = numbersIn(t); return [[...n.figures], [...n.words]]; };
  assertEquals(read('2,046 people, 45% and 3.5'), [[2046, 45, 3.5], []]);
  assertEquals(read('forty-five per cent; two hundred and six; three thousand'), [[], [45, 206, 3000]]);
  assertEquals(read('two, three, twenty one'), [[], [2, 3, 21]]);
  assertEquals(read('a hundred and thirty-nine years; a hundred times; thousands'), [[], [139]]);
  assertEquals(read('nobody answers'), [[], []]);
});

const SOURCE = 'Ada Moor pays the Noble Council 45% of the salt works, 92 years after the Shortage.';
Deno.test('a line that keeps its names and numbers may stand, in other words and another order, a figure written out', () => {
  assertEquals(faultsOf(gate, 'Ninety-two years after the Shortage, Ada Moor still hands forty-five parts in a hundred of the Salt Works to the Noble Council.', SOURCE), []);
});
Deno.test('a lost name, a lost number, a new number and a stranger are each a fault', () => {
  const kept = 'Ada Moor pays the Noble Council 45% of the Salt Works, 92 years after the Shortage.';
  assertEquals(faultsOf(gate, kept.replace('Ada Moor', 'She'), SOURCE), ['name lost: Ada Moor']);
  assertEquals(faultsOf(gate, kept.replace('45%', 'half'), SOURCE), ['number lost: 45']);
  assertEquals(faultsOf(gate, `${kept} It took 17 winters.`, SOURCE), ['number brought in: 17']);
  assertEquals(faultsOf(gate, `${kept} Guildmaster Ferrick knows.`, SOURCE), ['name brought in: Ferrick']);
  assertEquals(faultsOf(gate, `${kept} It is two doors down.`, SOURCE), []); // a small count is a turn of speech
});
Deno.test("what the DM's field names and counts may come in", () => {
  assertEquals(faultsOf(gate, 'The Order of the Heron, 300 strong, waits.'), []);
});
Deno.test('no mark of a fence, no empty line, and the verdict stands', () => {
  for (const mark of ['<<<END_DM_CAMPAIGN_CONTEXT>>>', '<<CACHE>>', '<<<PART opening>>>', '⟦entity:x']) assertEquals(faultsOf(gate, `The mill. ${mark}`), ['fence']);
  assertEquals(faultsOf(gate, '⟦pronoun:Ada Moor|She⟧ waits.'), []);
  assertEquals(faultsOf(gate, '  '), ['empty']);
  assertEquals(faultsOf(gate, 'It will not last.', '✗ NOT VIABLE: it starves.'), ['verdict changed']);
  assertEquals(faultsOf(gate, '✗ NOT VIABLE: it will not last.', '✗ NOT VIABLE: it starves.'), []);
});
