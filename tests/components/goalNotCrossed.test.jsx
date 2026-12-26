/** @vitest-environment jsdom */
/**
 * goalNotCrossed.test.jsx — FAITH-CURE D-3b (the fifteenth chair's ruling of 2026-12-05 on D-3; vetoable by the owner): on a
 * town SAVED before D-2, a goal line of a crossed pair (an agent whose stored handler leads or sits in another independent
 * criminal power) is withheld where AR-28's belt withholds the pair, and only there: the agent's ALLEGIANCE line that names
 * the crossed handler, and the handler's ALLEGIANCE line aimed at that agent. One function,
 * `npcInteriorityRead.js :: npcGoalShownOf`, reads the belt's own test (`allegiance.js :: handlerNameableOf`). The other
 * half stands, the tie stays, no prose is rewritten, the record is untouched.
 *
 * The saved town. RE-CAST 2026-12-25: ACCEPT B's Uaxachuitz (accb-1204-w3-3) holds one criminal power now, so nobody can cross there. As in handlerNotCrossed.test.jsx,
 * the town is found by what the case needs (two networks, their leaders, their agents), no longer by a seed and the names it bore, and its record is given the
 * crossed handlers and the four goal lines as a save of 2026-12-04 held them. A town that lacks the case throws: nothing passes over an empty one.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false },
}));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { criminalPowersOf } from '../../src/domain/people/allegiance.js';
import { npcGoalShownOf } from '../../src/domain/display/npcInteriorityRead.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { NPCInlineCard } from '../../src/components/new/npcComponents.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(cleanup);

/** @param {number} i @returns {any} */
const city = (i) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city' }), null, { seed: `handler-city-${i}`, customContent: {} });
/** The town's criminal powers beside the seat. @param {any} t @returns {string[]} */
const networksOf = (t) => criminalPowersOf(t).map((/** @type {any} */ p) => p.faction).filter((/** @type {string} */ n) => n !== t.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning)?.faction);
/** @param {any} t @param {string} power */
const leaderOf = (t, power) => t.npcs.find((/** @type {any} */ c) => (c.memberships || []).some((/** @type {any} */ m) => m.power === power && m.rank === 1));
/** @param {any} t @param {string} power @returns {any[]} */
const agentsOf = (t, power) => t.npcs.filter((/** @type {any} */ c) => c.allegiance?.power === power);
/** The first city with two networks, each led and each with an agent, and an agent more who keeps their own handler. */
function townOfTwo() {
  for (let i = 0; i < 400; i++) {
    const t = city(i);
    const nets = networksOf(t).filter((n) => leaderOf(t, n));
    if (nets.length !== 2) continue;
    for (const [guild, circle] of [nets, [...nets].reverse()]) {
      const kept = agentsOf(t, guild).find((c) => c.allegiance.handler && c.id !== leaderOf(t, circle).id);
      const crossed = agentsOf(t, guild).find((c) => c !== kept && c.id !== leaderOf(t, circle).id);
      const other = agentsOf(t, circle).find((c) => c.id !== leaderOf(t, guild).id);
      const who = [leaderOf(t, guild), leaderOf(t, circle), kept, crossed, other];
      if (who.every(Boolean) && new Set(who.map((c) => c.id)).size === 5) return { t, guild, circle, ids: { heads: [who[0].id, who[1].id], kept: kept.id, crossed: crossed.id, other: other.id } };
    }
  }
  throw new Error('no city of these seeds holds the case');
}
const A = (/** @type {string} */ kind, /** @type {string} */ key, /** @type {any} */ target) => ({ family: 'ALLEGIANCE', kind, key, target });
const OWN = Object.freeze({ family: 'PERSONALITY', kind: 'forbidden_patron', key: 'indulge_trait', target: null });
/** The other half of the four crossed cards' goals, which nothing withholds (the lines of the save of 2026-12-04). */
const STANDS = Object.freeze({ crossed: 'Leave more money at the courthouses than there was when they took charge.', other: 'Know something about everyone who matters here.',
  guildHead: 'Make the whisper market too sound for any creditor to threaten.', circleHead: 'See the black market out of debt for good, with money set aside for bad years.' });
/** The people of the case, by their part in it. @param {any} t @param {any} at */
function castOf(t, at) {
  const by = (/** @type {any} */ id) => t.npcs.find((/** @type {any} */ c) => c.id === id);
  return { guildHead: by(at.ids.heads[0]), circleHead: by(at.ids.heads[1]), kept: by(at.ids.kept), crossed: by(at.ids.crossed), other: by(at.ids.other) };
}
/** The town as saved before D-2: each network's leader handles an agent of the other, and the four goals name the pairs. @param {any} t @param {any} at @returns {any} */
function savedBeforeD2(t, at) {
  const c = castOf(t, at);
  c.crossed.allegiance.handler = String(c.circleHead.id);
  c.other.allegiance.handler = String(c.guildHead.id);
  const goal = (/** @type {any} */ card, /** @type {string} */ short, /** @type {any} */ intent, /** @type {string} */ long) => { card.goal = { short, long, intent: { short: intent, long: { ...OWN } } }; };
  goal(c.other, `Win ${c.guildHead.name} one more useful friend this season.`, A('serve_forbidden_patron', 'serve_patron', { kind: 'power', id: at.circle }), STANDS.other);
  goal(c.crossed, `Keep every meeting with ${c.circleHead.name} secret, even from their closest friends.`, A('serve_forbidden_patron', 'serve_patron', { kind: 'power', id: at.guild }), STANDS.crossed);
  goal(c.circleHead, `Keep ${c.crossed.name} from learning who really stands behind them.`, A('keep_patron', 'keep_agent', { kind: 'npc', id: String(c.crossed.id) }), STANDS.circleHead);
  goal(c.guildHead, `Find ${c.other.name} a new piece of work that pays them both.`, A('keep_partnership', 'keep_agent', { kind: 'npc', id: String(c.other.id) }), STANDS.guildHead);
  const own = t.npcs.find((/** @type {any} */ x) => String(x.id) === String(c.kept.allegiance.handler));
  goal(c.kept, `Win ${own.name} one more useful friend this season.`, A('serve_forbidden_patron', 'serve_patron', { kind: 'power', id: at.guild }), STANDS.other);
  return t;
}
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
  /** @type {any} */ let at;
  /** @type {ReturnType<typeof castOf>} */ let cast;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    at = townOfTwo();
    born = at.t;
    saved = savedBeforeD2(structuredClone(born), at);
    cast = castOf(saved, at);
  }, 180000);

  it('the reader: the four crossed lines withheld, each card\'s other half standing; a true allegiance line kept', () => {
    const shown = (/** @type {any} */ c) => npcGoalShownOf(saved, c).goal;
    for (const part of /** @type {const} */ (['other', 'crossed', 'circleHead', 'guildHead'])) expect(shown(cast[part]), part).toMatchObject({ short: '', long: STANDS[part] });
    // a card outside the crossed pairs, whose line names their own handler, is handed back as it is (the same object)
    expect(cast.kept.goal.short).toMatch(/^Win .+ one more useful friend this season\.$/);
    expect(npcGoalShownOf(saved, cast.kept)).toBe(cast.kept);
    // what its maker chose is theirs to say, though it holds the same name (R1 TIES)
    const own = { ...cast.crossed, _userEdits: { 'goal.short': {} } };
    expect(npcGoalShownOf(saved, own).goal.short).toBe(cast.crossed.goal.short);
    // and typed before the mark was kept: words with no want of the forge's beside them
    const { short: _dealt, ...others } = cast.crossed.goal.intent;
    const older = { ...cast.crossed, goal: { ...cast.crossed.goal, intent: others } };
    expect(npcGoalShownOf(saved, older).goal.short).toBe(cast.crossed.goal.short);
    expect(npcGoalShownOf(saved, { ...older, replacedNpc: 'Ann Reed' }).goal.short).toBe('');
    // the record is untouched
    expect(cast.circleHead.goal.short).toBe(`Keep ${cast.crossed.name} from learning who really stands behind them.`);
  });

  it('the owner\'s page (the person card) and the PDF / Foundry slice: the line is gone, the other half prints', () => {
    const text = cardText(saved, cast.circleHead);
    expectAbsentWithAnchor(text, `Keep ${cast.crossed.name} from learning`, cast.circleHead.name, 'one network\'s leader keeps no agent of the other on the card');
    const vm = /** @type {any} */ (buildViewModel({ settlement: saved }));
    const people = vm.npcs.all;
    const row = people.find((/** @type {any} */ x) => x.name === cast.circleHead.name);
    expect(row?.motivation).toBe(STANDS.circleHead);
  });

  it('a card left with no goal line reads whole: no "Wants" line on the card, no motivation in the PDF, none on the players\' page', () => {
    const t = structuredClone(saved);
    const { other, guildHead } = castOf(t, at);
    other.goal.long = `Keep ${guildHead.name} satisfied, so that what is known stays hidden.`;
    other.goal.intent.long = A('serve_fear', 'serve_patron', { kind: 'power', id: at.circle });
    expect(npcGoalShownOf(t, other).goal).toMatchObject({ short: '', long: '' });
    const text = cardText(t, other);
    expectAbsentWithAnchor(text, `${guildHead.name} satisfied`, other.name, 'the card names no crossed handler');
    expectAbsentWithAnchor(text, `Win ${guildHead.name}`, other.name, 'nor in the other half');
    expect(text).not.toMatch(/Wants\s*$/); // anchored: the card above prints whole and ends on no empty label
    const vm = /** @type {any} */ (buildViewModel({ settlement: t }));
    const people = vm.npcs.all;
    // '' or null: NotableNPCs.jsx's TextRow returns null on either, its compact card and the Foundry page test truthiness
    expect(people.find((/** @type {any} */ x) => x.name === other.name)?.motivation || null).toBe(null);
    // the players' page: the record's goal is stripped from every public projection before any reader sees it
    const pub = toPublicSafe(t);
    const theirs = pub.npcs.filter((/** @type {any} */ x) => x.name === other.name || x.name === cast.kept.name);
    expect(theirs.length, 'anchored: the players\' page holds these people').toBeGreaterThan(0);
    expect(theirs.map((/** @type {any} */ x) => x.goal)).toEqual(theirs.map(() => undefined));
  });

  it('a town born after D-2: the reader is a no-op (every card handed back as it is)', () => {
    expect(born.npcs.every((/** @type {any} */ c) => npcGoalShownOf(born, c) === c)).toBe(true);
  });
});
