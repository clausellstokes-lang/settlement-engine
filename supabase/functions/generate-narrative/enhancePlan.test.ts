/** enhancePlan.test.ts: the calls of an enhancement, its texts and its notes, in every shape a saved settlement may have. */
import { assertEquals, assertThrows } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import {
  askedNotes, callsOf, changesOf, earlierOf, finished, gateOf, NOTE_PARTS, noteLines, type Notes, planEnhancement, readingPrompt, takeCorrections, takeNotes, takeSentences,
  takeTexts, textsOf, textsTokens, type Written,
} from './enhancePlan.ts';
import { CHOICE_KEYS, ENHANCE_CHOICES } from '../_shared/enhancePrice.ts';
import { partsOfAnswer, REFINEMENT_PASSES, textsOfAnswer } from './prompts.ts';
import { partAnswer } from './testkit.ts';

const TOWN = {
  name: 'Mossgate', tier: 'town', population: 2046, config: {},
  settlementReason: ['The harbour is deep.', 'The road ends here.'],
  coherenceNotes: ['The mill is idle.', { note: 'The granary is full.' }],
  stress: { type: 'siege', label: 'The Siege', summary: 'The Siege holds the road.', crisisHook: 'The bread runs out.' },
  history: { founding: { reason: 'was founded for its harbour', stressNote: null }, historicalEvents: [], currentTensions: [{ type: 'land', description: 'Two claims on one field.' }], historicalCharacter: 'It outlasts its neighbours.' },
  institutions: [{ name: 'Old Mill', desc: 'It grinds grain.' }], npcs: [{ id: 'n1', name: 'Ada Moor', role: 'miller', goal: { short: 'Keep the Old Mill.' } }, { id: 'n2', name: 'Bo Reed', secret: { what: 'He owes Ada Moor.' } }],
  conflicts: [{ parties: ['Merchants', 'Gentry'], issue: 'A deed', stakes: 'Land' }],
  powerStructure: { factions: [{ faction: 'Merchants', desc: 'They set prices.' }], conflicts: [{ parties: ['Merchants', 'Gentry'], issue: 'A deed', stakes: 'Land' }], recentConflict: 'The church asks for a veto.' },
  economicViability: { summary: 'It can last.' }, economicState: { safetyProfile: { safetyDesc: 'It is safe.', crimeTypes: [{ type: 'theft', desc: 'Purses are cut.' }] } },
};
const RUN = { settlement: TOWN, summary: { name: 'Mossgate' }, dynamicPreservation: '' };
const PLAN = planEnhancement(RUN);
const gate = gateOf(RUN, PLAN, '');
const by = (words: string) => PLAN.texts.find((t) => t.words === words)!;
const line = (words: string, text: string | null) => JSON.stringify(text === null ? { n: by(words).n, keep: true } : { n: by(words).n, text });

Deno.test('the texts of a run are those a maker can write by hand: no house, no crisis, no outlook, no coherence note', () => {
  const words = PLAN.texts.map((t) => t.words);
  for (const w of ['The harbour is deep.', 'The road ends here.', 'was founded for its harbour', 'Two claims on one field.', 'It outlasts its neighbours.', 'Keep the Old Mill.', 'He owes Ada Moor.', 'They set prices.', 'Land', 'The church asks for a veto.', 'Purses are cut.']) assertEquals(words.includes(w), true, w);
  for (const w of ['It grinds grain.', 'The Siege holds the road.', 'The bread runs out.', 'It can last.', 'The mill is idle.', 'The granary is full.', 'A deed']) assertEquals(words.includes(w), false, w);
  assertEquals(PLAN.texts.map((t) => t.n), words.map((_, i) => i + 1));
  assertEquals([by('Land').about, by('Land').is], ['Merchants and Gentry: A deed', 'what is at stake']);
  for (const settlement of [null, {}, { npcs: {}, stress: 7, history: [] }]) assertEquals(textsOf({ ...RUN, settlement }), []);
});

Deno.test('a pinned person is asked for nowhere; what the maker alone reads is marked for the writer: persons, ties, quarrels, tensions, hooks, and every closed card', () => {
  assertEquals(textsOf({ ...RUN, pinnedNpcIds: ['n1'] }).some((t) => t.part === 'card:npc:n1'), false);
  const gm = ['Two claims on one field.', 'The church asks for a veto.', 'Land', 'Keep the Old Mill.', 'He owes Ada Moor.'];
  assertEquals(PLAN.texts.filter((t) => t.gm).map((t) => t.words), gm);
  const power = by('They set prices.').part.slice(5);
  const closed = textsOf({ ...RUN, held: { cards: [{ card: power, name: 'Merchants' }], texts: ['block:history.founding'] } });
  assertEquals(closed.filter((t) => t.gm && !gm.includes(t.words)).map((t) => t.words), ['They set prices.']);
  assertEquals(textsOf({ ...RUN, held: { cards: [], texts: [by('It outlasts its neighbours.').part] } }).find((t) => t.words === 'It outlasts its neighbours.')!.gm, true);
});

Deno.test('an answer is read line by line: each text stands or falls alone, and a line that cannot be read falls alone', () => {
  assertEquals([...textsOfAnswer('Here:\n{"n":1,"text":"a"}\n {"n":2,"keep":true},\n{"n":3,"text":\n{"n":"4","text":"d"}\n{"n":5,"text":"  "}\n```')], [[1, 'a'], [2, null]]);
  const written: Written = new Map();
  const asked = PLAN.texts;
  const got = takeTexts([line('They set prices.', 'They set prices, loudly.'), line('Land', null), line('Keep the Old Mill.', 'Keep it.'), line('The harbour is deep.', 'The harbour is deep.')].join('\n'), asked, gate, written);
  assertEquals([got.taken, got.kept, got.refused], [1, 2, [{ address: 'card:npc:n1|goal|short', faults: ['name lost: Old Mill'] }]]);
  assertEquals([...written], [[by('They set prices.').n, 'They set prices, loudly.']]);
  // words that are far too many for their place, or none, are no text for it
  const long = takeTexts([line('Land', `Land ${'and more of it '.repeat(40)}`), line('Two claims on one field.', null)].join('\n'), asked, gate, new Map());
  assertEquals(long.refused.map((r) => r.faults), [['too long']]);
});

Deno.test('an answer that did not come, is no text, or holds nothing that may stand is a failed part', () => {
  for (const answer of ['', '{ half', 'I cannot.', line('Keep the Old Mill.', 'Sell it.')]) assertThrows(() => takeTexts(answer, PLAN.texts, gate, new Map()));
  for (const answer of [undefined, '', '{ half', '{}', '{"items":["Guildmaster Ferrick waits."]}']) assertThrows(() => takeNotes('identityMarkers', answer, {}, gate));
});

Deno.test('the notes: every one of them in the shape the page reads, and a line the gate refuses is left out alone', () => {
  const notes: Notes = {};
  assertEquals(askedNotes(TOWN, { pinnedNpcIds: [] }).map((p) => p.key), [...NOTE_PARTS]);
  assertEquals(askedNotes({ name: 'X' }, { pinnedNpcIds: [] }).map((p) => p.key), ['tabNotes', 'dmCompass']);
  for (const { key, payload } of PLAN.notes) assertEquals(takeNotes(key, JSON.stringify(partAnswer(key, payload)), notes, gate).refused, [], key);
  assertEquals(Object.keys(notes).sort(), ['connectionsMap', 'dmCompass', 'frictionPoints', 'identityMarkers', 'narrativeNotes']);
  assertEquals(noteLines(notes).length, 2 + 1 + 1 + 6 + 2);
  const some: Notes = {};
  const got = takeNotes('dmCompass', JSON.stringify({ hooks: ['A door stands open.', 'It is 77 winters old.'], redFlags: ['Do not laugh.'], twist: 'Guildmaster Ferrick did it.' }), some, gate);
  assertEquals([some.dmCompass, got.refused.length], [{ hooks: ['A door stands open.'], redFlags: ['Do not laugh.'], twist: '' }, 2]);
  assertEquals(Object.keys(REFINEMENT_PASSES).filter((k) => (NOTE_PARTS as readonly string[]).includes(k)).length, NOTE_PARTS.length);
});

Deno.test('the answer of the notes is read part by part, by the lines that open them', () => {
  assertEquals(partsOfAnswer('Here you are.\n<<<PART npcs>>>\n{"a":1}\n\n  <<<PART tabNotes>>>  \n{"b":2}'), { npcs: '{"a":1}', tabNotes: '{"b":2}' });
  assertEquals(partsOfAnswer('no part at all'), {});
});

Deno.test('the plan prices the last reading at all the texts written to their limits, and every call at what it is sent', () => {
  assertEquals(PLAN.calls.map((c) => c.kind), ['thesis', 'texts', 'notes', 'notes', 'reading']);
  assertEquals(PLAN.calls.at(-1)!.promptTokens, PLAN.calls.slice(0, -1).reduce((sum, c) => sum + c.textTokens, 0));
  assertEquals(PLAN.calls[1].textTokens, textsTokens(PLAN.texts));
  // more texts than one call can read in its time are read in slices, side by side, each text once; the account and the notes with the first
  const town = planEnhancement({ ...RUN, settlement: { ...TOWN, npcs: Array.from({ length: 200 }, (_x, i) => ({ id: `p${i}`, name: `Person ${i}`, goal: { short: 'x' }, secret: { what: 'y' } })) } });
  assertEquals(town.readings.flat().map((t) => t.n), town.texts.map((t) => t.n));
  assertEquals([town.readings.length, town.readings.every((r) => r.length <= 150), town.calls.filter((c) => c.kind === 'reading').length], [3, true, 3]);
  assertEquals([readingPrompt(RUN, town, town.readings[1], new Map(), null, '').addresses.size, planEnhancement({ ...RUN, settlement: { name: 'X' } }).readings], [town.readings[1].length, [[]]]);
  assertEquals(PLAN.texts.every((t) => textsTokens([t]) * 2.7 > t.words.length * 1.5), true);
  // a page is cut where a call would grow too long, never inside a person
  const many = { ...TOWN, npcs: Array.from({ length: 40 }, (_x, i) => ({ id: `p${i}`, name: `Person ${i}`, goal: { short: 'x'.repeat(300) }, secret: { what: 'y'.repeat(300) } })) };
  const calls = callsOf(textsOf({ ...RUN, settlement: many }), 3_200);
  assertEquals([calls.length > 3, calls.every((c) => c.reduce((n, t) => n + t.words.length, 0) <= 3_200)], [true, true]);
  assertEquals(calls.every((c, i) => i === 0 || c[0].part !== calls[i - 1].at(-1)!.part), true);
  // the harder a choice thinks, the smaller its calls, so that each is done in its time
  assertEquals(CHOICE_KEYS.map((k) => ENHANCE_CHOICES[k].callLetters), [3_200, 3_200, 2_200]);
  for (const k of CHOICE_KEYS) assertEquals(planEnhancement({ ...RUN, settlement: many }, k).pages, callsOf(textsOf({ ...RUN, settlement: many }), ENHANCE_CHOICES[k].callLetters));
});

Deno.test('the last reading reads every text as it stands now, and corrects at an address it was shown and through the gate', () => {
  const written: Written = new Map([[by('They set prices.').n, 'They set prices, loudly.']]);
  const notes: Notes = { thesis: 'A town by the sea.' };
  const { prompt, addresses } = readingPrompt(RUN, PLAN, PLAN.texts, written, notes, '');
  assertEquals([addresses.size, prompt.includes('They set prices, loudly.'), prompt.includes('"text":"They set prices."')], [PLAN.texts.length + 1, true, false]);
  // what no maker writes is shown beside, and is no line to correct
  assertEquals([prompt.includes('The bread runs out.'), addresses.has('stress.crisisHook')], [true, false]);
  const at = `t${by('Land').n}`;
  const corrections = [{ address: at, text: 'Land by the harbour' }, { address: 'stress.crisisHook', text: 'No.' }, { address: 'thesis', text: 'A town by the harbour.' }, { address: `t${by('Keep the Old Mill.').n}`, text: 'Sell it.' }];
  const got = takeCorrections(JSON.stringify({ corrections }), PLAN, written, notes, gate, addresses);
  assertEquals([got.taken, got.refused.length, written.get(by('Land').n), notes.thesis], [2, 2, 'Land by the harbour', 'A town by the harbour.']);
  assertThrows(() => takeCorrections('no json', PLAN, written, notes, gate, addresses)); // the run goes on without it
});

Deno.test('finished: the settlement as it was sent with every new text in its place; the words beside it say what stood there, and what a maker wrote is named as taken over', () => {
  const edits = [{ part: 'card:npc:n1', field: ['goal', 'short'], html: '<p>Sell the Old Mill.</p>' }, { part: 'card:npc:n2', field: ['secret', 'what'], html: '<p>None.</p>' }];
  const run = { ...RUN, settlement: { ...TOWN, publicProse: { stale: true } }, edits };
  const plan = planEnhancement(run);
  const n = plan.texts.find((t) => t.own && t.words === 'Sell the Old Mill.')!.n;
  const { result, words, over } = finished(run, plan, new Map([[n, 'Sell the Old Mill by spring.'], [plan.texts[0].n, plan.texts[0].was]]), { thesis: 'Ada Moor waits.' });
  assertEquals(words, [{ part: 'card:npc:n1', field: ['goal', 'short'], was: 'Keep the Old Mill.', text: 'Sell the Old Mill by spring.' }]);
  assertEquals([over, 'publicProse' in result, result.npcs[0].goal.short, result.institutions], [[edits[0]], false, 'Sell the Old Mill by spring.', TOWN.institutions]);
  assertEquals(result.thesis, '⟦entity:n1|Ada Moor⟧ waits.');
});

Deno.test('what an earlier enhancement said stands beside its place, and the log is told in plain lines without what is no life of the settlement', () => {
  const changes = [
    { at: '2026-12-20T10:00:00Z', acts: [{ of: 'power', act: 'choose', name: 'Merchants', was: 'Gentry' }, { of: 'eye', act: 'change', name: 'Ada Moor' }, { of: 'share', act: 'add', name: 'x' }, { of: 'tie', act: 'add', name: 'Ada Moor', other: 'Bo Reed' }] },
    { at: '2026-12-21T10:00:00Z', acts: null, own: [{ name: 'Ada Moor', label: 'Wants now', was: 'Buy it.', now: 'Keep it.' }, {}] }, null as never,
  ];
  assertEquals(changesOf(changes), ['2026-12-20: power chosen: Merchants (before: Gentry)', '2026-12-20: tie new: Ada Moor and Bo Reed', '2026-12-21: Ada Moor, Wants now: Keep it. (before: Buy it.)']);
  const then = { ...TOWN, npcs: [{ id: 'n1', name: 'Ada Moor', goal: { short: 'Buy the Old Mill.' } }] };
  const before = earlierOf({ data: then, narration: { aiSettlement: { thesis: 'Then.', narrativeNotes: { power: 'P', odd: 3 } }, enhancement: { words: [{ part: 'card:npc:n1', field: ['goal', 'short'], text: 'Buy it, stone by stone.' }, 7] } }, changes }, PLAN.texts)!;
  assertEquals([before.earlier.opening, before.earlier.notes, before.earlier.changes.length], ['Then.', { power: 'P' }, 3]);
  assertEquals([...before.texts], [['card:npc:n1|goal|short', { earlier: 'Buy it, stone by stone.', then: 'Buy the Old Mill.' }]]);
  assertEquals([earlierOf(null, PLAN.texts), earlierOf({}, PLAN.texts)!.earlier], [null, { opening: '', notes: {}, changes: [] }]);
});

Deno.test('a text that is new altogether is read sentence by sentence', () => {
  assertEquals(takeSentences('The sea is grey. It is 77 winters old! "Who waits?" Nobody.', gate), { text: 'The sea is grey. "Who waits?" Nobody.', refused: ['number brought in: 77'] });
});
