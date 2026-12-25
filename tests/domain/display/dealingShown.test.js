/**
 * dealingShown.test.js: WHAT A PERSON'S CARD SAYS WHILE NOBODY CAN COME IN.
 *
 * A siege laid by hand on a calm place leaves the stored lines as they were: the toll-keeper of a shut gate must not be said
 * to take the toll and lift the gate, on the page or in the print, and the siege lifted, the line is what it was. The lines the
 * forge deals answer for the siege themselves.
 */
import { describe, expect, test } from 'vitest';
import { dealingShown } from '../../../src/domain/display/dealingShown.js';
import { dealingShown as onThePage } from '../../../src/components/new/npcComponents.jsx';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { DEALING_TWINS } from '../../../src/data/people/dealingTwins.js';
import { TITLE_LINE_DECLARATIONS, TITLE_PRESENTATIONS } from '../../../src/data/people/titleSecretsPresentations.js';
import { fnv1a32 } from '../../../src/kernel/proseHash.js';
import { HANDLER_TIE_LINES } from '../../../src/data/people/handlerTieLines.js';

const LOOK = 'Leaning on the gate with a cash box at their feet. Names the toll before you have stopped.';
const CALM = 'Takes the toll and lifts the gate; heavy carts pay more, and so do people in a hurry.';
const SHUT = 'Remembers who paid the toll without a word, and who argued.';
const keeper = (behaviour = CALM) => ({ id: 'n1', name: 'Ansgar Holt', role: 'the toll-keeper', presentation: { impression: LOOK, behaviour } });
const town = (stress, npc = keeper()) => ({ name: 'Holt', tier: 'town', population: 2000, config: {}, institutions: [], npcs: [npc], stress, stressors: stress });
const SIEGE = [{ type: 'under_siege', name: 'Under siege' }];

describe('how a person deals, while a siege stands', () => {
  test('the calm line gives way to its twin, and nothing stored moves', () => {
    const npc = keeper();
    expect(dealingShown(npc, town([], npc))).toBe(CALM);
    expect(dealingShown(npc, town(SIEGE, npc))).toBe(SHUT);
    expect(npc).toEqual(keeper());
    expect(dealingShown(npc, town([{ type: 'famine', name: 'Famine' }], npc))).toBe(CALM);
  });
  test('a line the maker wrote prints as written', () => {
    const npc = keeper('Weighs every word.');
    expect(dealingShown(npc, town(SIEGE, npc))).toBe('Weighs every word.');
  });
  test('the page and the print read the one function', () => {
    expect(onThePage).toBe(dealingShown);
    const printed = (stress) => buildViewModel({ settlement: town(stress) }).npcs.sorted.map((n) => n.dealing);
    expect(printed([])).toEqual([CALM]);
    expect(printed(SIEGE)).toEqual([SHUT]);
  });
  test('each twin names its row\'s own line', () => {
    const own = new Map(Object.values(TITLE_PRESENTATIONS).flat().map((r) => [r.impression, r.behaviour]));
    expect(Object.keys(DEALING_TWINS).length).toBe(6);
    for (const [look, twin] of Object.entries(DEALING_TWINS)) expect(twin.own, look).toBe(fnv1a32(own.get(look)));
  });
});

describe('lines that need someone to come in are not dealt in a siege', () => {
  test('the carts let across at night; the one who has come back', () => {
    expect(TITLE_LINE_DECLARATIONS.secret['Lets certain carts across at night without the toll and takes part of the load as a bribe']?.excludes).toEqual(['crisis: under_siege']);
    const back = Object.values(HANDLER_TIE_LINES).flatMap((k) => [...k.desc, ...k.tension])
      .filter((row) => /has come back/.test((row.line || row)({ name: 'Ada' }, { name: 'Bo' }, { body: '', members: '', member: '' })));
    expect(back.map((row) => row.excludes)).toEqual([['crisis: under_siege']]);
  });
});
