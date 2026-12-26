/** enhancePlan.test.ts: the calls of an enhancement, and the lines of a settlement by address, in every shape a saved settlement may have. */
import { assertEquals, assertThrows } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { askedGroups, linesOf, PART_GROUPS, planEnhancement, readingPrompt, takeCorrections, takePart } from './enhancePlan.ts';
import { makeGate } from './lineGate.ts';
import { partsOfAnswer, REFINEMENT_PASSES } from './prompts.ts';
import { partAnswer } from './testkit.ts';

const TOWN = {
  name: 'Mossgate', tier: 'town', population: 2046, config: {},
  settlementReason: ['The harbour is deep.', 'The road ends here.'],
  coherenceNotes: ['The mill is idle.', { note: 'The granary is full.' }],
  stress: { type: 'siege', label: 'The Siege', summary: 'The Siege holds the road.', crisisHook: 'The bread runs out.' },
  history: { founding: { reason: 'was founded for its harbour', stressNote: null }, historicalEvents: [], currentTensions: [{ type: 'land', description: 'Two claims on one field.' }], historicalCharacter: 'It outlasts its neighbours.' },
  institutions: [{ name: 'Old Mill', desc: 'It grinds grain.' }], npcs: [{ id: 'n1', name: 'Ada Moor', role: 'miller', goal: { short: 'Keep the Old Mill.' } }, { name: 'Bo Reed', secret: { what: 'He owes Ada Moor.' } }],
  powerStructure: { factions: [{ faction: 'Merchants', desc: 'They set prices.' }], conflicts: [{ parties: ['Merchants', 'Gentry'], issue: 'A deed', stakes: 'Land' }], recentConflict: 'The church asks for a veto.' },
  economicViability: { summary: 'It can last.' }, economicState: { safetyProfile: { safetyDesc: 'It is safe.', crimeTypes: [{ type: 'theft', desc: 'Purses are cut.' }] } },
};
const gate = makeGate(TOWN, JSON.stringify(TOWN), '');
const NO_PINS = { pinnedNpcIds: [] };
const payload = (key: string) => REFINEMENT_PASSES[key].extract(TOWN, NO_PINS);

Deno.test('every part of the function belongs to one call, and only one', () => {
  assertEquals(PART_GROUPS.flat().sort(), Object.keys(REFINEMENT_PASSES).sort());
});

Deno.test('the lines of a settlement stand at the address where their text is, whatever shape the save has', () => {
  const lines = linesOf(TOWN);
  const read = (address: string) => address.split('.').reduce((at, k) => (at as Record<string, unknown>)?.[k], TOWN as unknown);
  for (const l of lines) assertEquals(read(l.address), l.text, l.address);
  const at = lines.map((l) => l.address);
  for (const a of ['settlementReason.1', 'coherenceNotes.0', 'coherenceNotes.1.note', 'stress.summary', 'stress.crisisHook', 'history.founding.reason', 'npcs.1.secret.what', 'economicState.safetyProfile.crimeTypes.0.desc']) assertEquals(at.includes(a), true, a);
  assertEquals(lines.find((l) => l.address === 'powerStructure.conflicts.0.issue')!.of, 'Merchants and Gentry: issue');
  assertEquals([linesOf(null), linesOf({ npcs: {}, stress: 7, narrativeNotes: null })], [[], []]);
});

Deno.test('each simulated part takes its answer in the shape it was in', () => {
  for (const key of ['opening', 'coherenceNotes', 'stressors', 'factions', 'conflicts', 'history', 'institutions', 'npcs', 'safety']) {
    const clone = structuredClone(TOWN);
    const { taken, refused } = takePart(key, JSON.stringify(partAnswer(key, payload(key))), TOWN, clone, gate);
    const changed = linesOf(clone).filter((l, i) => l.text !== linesOf(TOWN)[i].text);
    assertEquals([changed.length, refused], [taken, []], key);
    assertEquals(changed.every((l) => l.part === key), true, key);
    assertEquals([Array.isArray(clone.stress), Array.isArray(clone.settlementReason)], [false, true]);
  }
});

Deno.test('an answer that is no JSON, did not come, or holds nothing that may stand is a failed part, and changes nothing', () => {
  const clone = structuredClone(TOWN);
  for (const answer of [undefined, '', '{ half', '{}', '{"items":[{"id":0,"desc":"A mill of 77 stones."}]}']) assertThrows(() => takePart('institutions', answer, TOWN, clone, gate));
  assertEquals(clone, TOWN);
});

Deno.test('the answer of a call is read part by part, by the lines that open them', () => {
  assertEquals(partsOfAnswer('Here you are.\n<<<PART npcs>>>\n{"a":1}\n\n  <<<PART tabNotes>>>  \n{"b":2}'), { npcs: '{"a":1}', tabNotes: '{"b":2}' });
  assertEquals(partsOfAnswer('no part at all'), {});
});

Deno.test('a pinned person is asked for nowhere, and a part with nothing to refine asks for no call', () => {
  const people = askedGroups(TOWN, { pinnedNpcIds: ['n1'] }).flat().find((p) => p.key === 'npcs')!.payload as Array<{ name: string }>;
  assertEquals(people.map((p) => p.name), ['Bo Reed']);
  assertEquals(askedGroups({ name: 'X' }, NO_PINS).flat().map((p) => p.key), ['tabNotes', 'dmCompass']);
});

Deno.test('the plan prices the last reading at all the texts written to their limits, and no more than that is sent', () => {
  const plan = planEnhancement({ settlement: TOWN, summary: { name: 'Mossgate' }, dynamicPreservation: '' });
  assertEquals(plan.calls.map((c) => c.kind), ['thesis', 'parts', 'parts', 'parts', 'parts', 'parts', 'reading']);
  assertEquals(plan.calls.at(-1)!.promptTokens, plan.calls.slice(0, -1).reduce((sum, c) => sum + c.textTokens, 0));
  const clone = structuredClone(TOWN);
  takePart('institutions', '{"items":[{"id":0,"desc":"It grinds grain, slowly."}]}', TOWN, clone, gate);
  takePart('factions', '{"items":[{"id":0,"desc":"They set prices, loudly."}]}', TOWN, clone, gate);
  const all = readingPrompt(TOWN, clone, plan.facts, '', plan.textTokens);
  assertEquals([...all.addresses], ['powerStructure.factions.0.desc', 'institutions.0.desc']);
  assertEquals(readingPrompt(TOWN, clone, plan.facts, '', 50).addresses.size, 1); // room for one line alone
  // A line that was left as it stood is shown beside, and is no line to correct.
  assertEquals([all.prompt.includes('Keep the Old Mill.'), all.addresses.has('npcs.0.goal.short')], [true, false]);
  assertEquals(takeCorrections('{"corrections":[{"address":"npcs.0.goal.short","text":"Keep the Old Mill, always."}]}', TOWN, clone, gate, all.addresses).taken, 0);
});
