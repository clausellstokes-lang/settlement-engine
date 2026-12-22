/** @vitest-environment jsdom */
/**
 * goalNotCrossed.test.jsx — FAITH-CURE D-3b (the fifteenth chair's ruling of 2026-12-05 on D-3; vetoable by the owner): on a
 * town SAVED before D-2, a goal line of a crossed pair (an agent whose stored handler leads or sits in another independent
 * criminal power) is withheld where AR-28's belt withholds the pair, and only there: the agent's ALLEGIANCE line that names
 * the crossed handler, and the handler's ALLEGIANCE line aimed at that agent. One function,
 * `npcInteriorityRead.js :: npcGoalShownOf`, reads the belt's own test (`allegiance.js :: handlerNameableOf`). The other
 * half stands, the tie stays, no prose is rewritten, the record is untouched.
 *
 * The saved town: ACCEPT B's W3-3 Uaxachuitz (seed accb-1204-w3-3) as its record stood before D-2. That is the D-2 birth with
 * its pre-D-2 handlers and the four crossed cards' pre-D-2 goals restored (the birth at 05013bf60c), as a save of that day
 * holds them.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false },
}));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { npcGoalShownOf } from '../../src/domain/display/npcInteriorityRead.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { NPCInlineCard } from '../../src/components/new/npcComponents.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(cleanup);

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
// RE-KEYED TO THE SAME CARDS BY ID (NAME FORMS D 4, N-96 (a)): the Mesoamerican-inspired row names every card of Uaxachuitz anew;
// each name below is the new name of the card that bore the old one at ff2447b81 (Zac Chel, Luchtan Coh, Owl Nauat, Akna Tzuc, Ek
// Hau, Tecpatl Kakupacal, Acamapichtli Tut, Huana Coh, Atl Ox, Oc Ixim; "Iztli Cohuoh" is born on neither tree and stays)
/** Uaxachuitz's handlers before D-2 (agent -> handler, by name). */
const HANDLERS_BEFORE_D2 = Object.freeze({ 'Eleven Eagle': 'Five Grass', 'Iztli Cohuoh': 'One Eagle', 'Eleven Serpent': 'Six Vulture', 'Two Rabbit': 'Seven Eagle', 'Four Flower': 'One Eagle', 'Seven Flower': 'Five Flower' });
const A = (/** @type {string} */ kind, /** @type {string} */ key, /** @type {any} */ target) => ({ family: 'ALLEGIANCE', kind, key, target });
/** The four crossed cards' goals before D-2, as the record held them. */
const GOALS_BEFORE_D2 = Object.freeze({
  'Eleven Eagle': { short: 'Win Five Grass one more useful friend this season.', long: 'Know something about everyone who matters here.',
    intent: { short: A('serve_forbidden_patron', 'serve_patron', { kind: 'power', id: 'The Black Circle' }), long: { family: 'PERSONALITY', kind: 'forbidden_patron', key: 'indulge_trait', target: null } } },
  'Two Rabbit': { short: 'Keep every meeting with Seven Eagle secret, even from their closest friends.', long: 'Leave more money at the courthouses than there was when they took charge.',
    intent: { short: A('serve_forbidden_patron', 'serve_patron', { kind: 'power', id: "Thieves' Guild" }), long: { family: 'INSTITUTION', kind: 'solvency', key: 'control_institution', target: { kind: 'house', id: 'Multiple courthouses' } } } },
  'Seven Eagle': { short: "Keep Two Rabbit from learning who really stands behind the Thieves' Guild.", long: 'See the black market out of debt for good, with money set aside for bad years.',
    intent: { short: A('keep_patron', 'keep_agent', { kind: 'npc', id: 'npc_multiple_courthouses' }), long: { family: 'INSTITUTION', kind: 'solvency', key: 'control_institution', target: { kind: 'house', id: 'Black market' } } } },
  'One Eagle': { short: 'Find Four Flower a new piece of work for the Black Circle that pays them both.', long: 'Make the whisper market too sound for any creditor to threaten.',
    intent: { short: A('keep_partnership', 'keep_agent', { kind: 'npc', id: 'npc_inns_and_taverns_district' }), long: { family: 'INSTITUTION', kind: 'solvency', key: 'control_institution', target: { kind: 'house', id: 'Whisper market' } } } },
});
/** @param {any} t @returns {any} the town as saved before D-2 */
function savedBeforeD2(t) {
  const idOf = new Map(t.npcs.map((/** @type {any} */ c) => [c.name, String(c.id)]));
  for (const c of t.npcs) {
    const h = /** @type {Record<string, string>} */ (HANDLERS_BEFORE_D2)[c.name];
    if (c.allegiance && h) c.allegiance.handler = idOf.get(h);
    const g = /** @type {Record<string, any>} */ (GOALS_BEFORE_D2)[c.name];
    if (g) c.goal = structuredClone(g);
  }
  return t;
}
const byName = (/** @type {any} */ t, /** @type {string} */ n) => t.npcs.find((/** @type {any} */ c) => c.name === n);
/** The person card, opened, as the owner's page prints it. @param {any} t @param {any} npc */
function cardText(t, npc) {
  const { container } = render(<NPCInlineCard npc={npc} settlement={t} />);
  fireEvent.click(/** @type {Element} */ (container.querySelector('button[aria-expanded]')));
  const text = container.textContent || '';
  cleanup();
  return text;
}

describe('D-3b: a saved town\'s goal line of a crossed pair is withheld where the belt withholds the pair', () => {
  /** @type {any} */ let born;
  /** @type {any} */ let saved;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    // THE OLDER LAW OF THE SEAT (RUN 2, 2026-12-22): a settlement saved before D-2 holds two criminal powers of their own names;
    // under today's law crime is one power, so no pair can cross
    const birth = () => generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, culture: 'mesoamerican', magicExists: false, priorityMagic: 0, settType: 'city', ...RIDERS }), _seatLawVersion: 2 }, null, { seed: 'accb-1204-w3-3', customContent: {} });
    born = birth();
    saved = savedBeforeD2(birth());
  }, 180000);

  it('the reader: the four crossed lines withheld, each card\'s other half standing; a true allegiance line kept', () => {
    expect(saved.name).toBe('Chiatzonco'); // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the owner's order to quadruple the pools): the same town's new name; was Uaxachuitz
    const shown = (/** @type {string} */ n) => npcGoalShownOf(saved, byName(saved, n)).goal;
    expect(shown('Eleven Eagle')).toMatchObject({ short: '', long: 'Know something about everyone who matters here.' });
    expect(shown('Two Rabbit')).toMatchObject({ short: '', long: 'Leave more money at the courthouses than there was when they took charge.' });
    expect(shown('Seven Eagle')).toMatchObject({ short: '', long: 'See the black market out of debt for good, with money set aside for bad years.' });
    expect(shown('One Eagle')).toMatchObject({ short: '', long: 'Make the whisper market too sound for any creditor to threaten.' });
    // a card outside the crossed pairs is handed back as it is (the same object)
    expect(npcGoalShownOf(saved, byName(saved, 'Four Flower'))).toBe(byName(saved, 'Four Flower'));
    // the record is untouched
    expect(byName(saved, 'Seven Eagle').goal.short).toBe("Keep Two Rabbit from learning who really stands behind the Thieves' Guild.");
  });

  it('the owner\'s page (the person card) and the PDF / Foundry slice: the line is gone, the other half prints', () => {
    const text = cardText(saved, byName(saved, 'Seven Eagle'));
    expectAbsentWithAnchor(text, 'Keep Two Rabbit from learning', 'Seven Eagle', 'the Black Circle\'s leader keeps no Guild agent on the card');
    const vm = /** @type {any} */ (buildViewModel({ settlement: saved }));
    const people = vm.npcs.all;
    const row = people.find((/** @type {any} */ x) => x.name === 'Seven Eagle');
    expect(row?.motivation).toBe('See the black market out of debt for good, with money set aside for bad years.');
  });

  it('a card left with no goal line reads whole: no "Wants" line on the card, no motivation in the PDF, none on the players\' page', () => {
    const t = savedBeforeD2(structuredClone(saved));
    const zac = byName(t, 'Eleven Eagle');
    zac.goal.long = 'Keep Five Grass satisfied, so that what is known stays hidden.';
    zac.goal.intent.long = A('serve_fear', 'serve_patron', { kind: 'power', id: 'The Black Circle' });
    expect(npcGoalShownOf(t, zac).goal).toMatchObject({ short: '', long: '' });
    const text = cardText(t, zac);
    expectAbsentWithAnchor(text, 'Five Grass', 'Eleven Eagle', 'the card names no crossed handler');
    expect(text).not.toMatch(/Wants\s*$/); // anchored: the card above prints whole and ends on no empty label
    const vm = /** @type {any} */ (buildViewModel({ settlement: t }));
    const people = vm.npcs.all;
    // '' or null: NotableNPCs.jsx's TextRow returns null on either, its compact card and the Foundry page test truthiness
    expect(people.find((/** @type {any} */ x) => x.name === 'Eleven Eagle')?.motivation || null).toBe(null);
    // the players' page: the record's goal is stripped from every public projection before any reader sees it
    const pub = toPublicSafe(t);
    expect(pub.npcs.find((/** @type {any} */ x) => x.name === 'Eleven Eagle')?.goal).toBeUndefined();
  });

  it('a town born after D-2: the reader is a no-op (every card handed back as it is)', () => {
    expect(born.npcs.every((/** @type {any} */ c) => npcGoalShownOf(born, c) === c)).toBe(true);
  });
});
