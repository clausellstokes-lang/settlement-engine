/** @vitest-environment jsdom */
/**
 * handlerNotCrossed.test.jsx — FAITH-CURE AR-28 (the fifteenth chair's ruling of 2026-12-05, 01:20 UTC; vetoable by the owner):
 * A HANDLER IS NOT NAMED WHERE THAT PERSON LEADS OR SITS IN ANOTHER (INDEPENDENT) CRIMINAL POWER OF THE TOWN. The birth deal
 * (`allegiance.js :: handlerPoolOf`) could hand one network's agents to a rival network's own leader or members; the record keeps
 * that handler. Every line of the owner's that prints a handler reads `allegiance.js :: handlerNameableOf`: the view's "who answers to
 * whom" ("through"), its fronts and its ruling three, on the owner's page and in the PDF, and the person card's line ("through"). A
 * front, or a ruler who answers to criminals, stands whole without the name. No word is added.
 *
 * SAVED TOWNS (FAITH-CURE D-2, the birth root cured: allegiance.js :: assignHandlers deals no such handler to a new town). This reader
 * is the belt for a town saved before D-2, so each fixture is a birth of today whose record is given such a handler, as a town of that
 * day holds it. RE-CAST 2026-12-25: the towns are found by what the case needs (two networks, their leaders, their agents), no longer
 * by a seed and the names it bore; those had moved six times with the births. The case of 2026-12-05 stands in each: a network whose
 * leader handles the other's agents, one with no agents of its own among them, and a ruler who answers to criminals.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false },
}));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { dmPowerViewOf } from '../../src/domain/people/patronage.js';
import { criminalPowersOf, handlerNameableOf } from '../../src/domain/people/allegiance.js';
import { houseBacksShownOf } from '../../src/domain/dossier/powerSupport.js';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import { WhoRunsThisTown } from '../../src/pdf/sections/WhoRunsThisTown.jsx';
import { NPCInlineCard } from '../../src/components/new/npcComponents.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(cleanup);

/** @param {number} i @returns {any} */
const city = (i) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city' }), null, { seed: `handler-city-${i}`, customContent: {} });
/** @param {any} t */
const rulingOf = (t) => (t.powerStructure?.factions || []).find((/** @type {any} */ f) => f.isGoverning);
/** The town's criminal powers beside the seat. @param {any} t @returns {string[]} */
const networksOf = (t) => criminalPowersOf(t).map((/** @type {any} */ p) => p.faction).filter((/** @type {string} */ n) => n !== rulingOf(t)?.faction);
/** @param {any} t @param {string} power */
const leaderOf = (t, power) => t.npcs.find((/** @type {any} */ c) => (c.memberships || []).some((/** @type {any} */ m) => m.power === power && m.rank === 1));
/** @param {any} t @param {string} power @returns {any[]} */
const agentsOf = (t, power) => t.npcs.filter((/** @type {any} */ c) => c.allegiance?.power === power);

/**
 * The first town of the seeds whose networks stand as a case needs them: `many`, with two agents or more, a front among them and one
 * who keeps their own handler; `other`, led, with agents of its own or none. No ruler answers to either.
 * @param {(agents: number) => boolean} othersAgents
 */
function townWith(othersAgents) {
  for (let i = 0; i < 400; i++) {
    const t = city(i);
    const nets = networksOf(t).filter((n) => leaderOf(t, n));
    if (nets.length !== 2 || dmPowerViewOf(t)?.rulingThree.some((/** @type {any} */ f) => f.answersTo)) continue;
    for (const [many, other] of [nets, [...nets].reverse()]) {
      const front = agentsOf(t, many).find((c) => c.allegiance.via === 'front');
      const kept = agentsOf(t, many).filter((c) => c !== front && c.allegiance.handler);
      if (front && kept.length && othersAgents(agentsOf(t, other).length)) return { t, many, other, front, kept, seed: i };
    }
  }
  throw new Error('no town of these seeds holds the case');
}

/** Every string a react-pdf element tree prints, in order (components are not called: their children are walked). */
const pdfText = (/** @type {any} */ node) => (node == null || typeof node === 'boolean' ? '' : typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(pdfText).join('\n') : pdfText(node.props?.children));
/** The owner's part "Who really runs this city", on the page and in the print. @param {any} t @returns {{ page: string, print: string }} */
function facesOf(t) {
  const part = render(<PowerTab powerStructure={t.powerStructure} settlement={t} narrativeNote={null} publicDossier={false} playerView={false} />).container.querySelector('[data-testid="who-runs-this-town"]');
  const page = [...(part?.querySelectorAll('p') || [])].map((p) => p.textContent).join('\n');
  cleanup();
  return { page, print: pdfText(WhoRunsThisTown({ dm: /** @type {any} */ (dmPowerViewOf(t)), settlement: t })) };
}

/** Every handler the view names that leads or sits in another independent criminal power. @param {any} t */
function crossedPrinted(t) {
  const v = dmPowerViewOf(t);
  const byName = new Map((t.npcs || []).map((/** @type {any} */ c) => [String(c.name), c]));
  const byId = new Map((t.npcs || []).map((/** @type {any} */ c) => [String(c.id), c]));
  const crim = new Set(networksOf(t));
  const crosses = (/** @type {string} */ guild, /** @type {any} */ c) => !!c && (c.memberships || []).some((/** @type {any} */ m) => m.power !== guild && crim.has(m.power));
  return [
    ...(v?.answers || []).flatMap((g) => g.handlers.filter((h) => crosses(g.guild, byId.get(String(h.id)))).map((h) => `tree ${g.guild} · ${h.name}`)),
    ...(v?.fronts || []).filter((f) => f.handler && crosses(f.guild, byName.get(f.handler))).map((f) => `front ${f.guild} · ${f.handler}`),
    ...(v?.rulingThree || []).filter((f) => f.answersTo?.handler && crosses(f.answersTo.guild, byName.get(f.answersTo.handler))).map((f) => `three ${f.name}`),
  ];
}

describe('AR-28: a handler is not named where that person leads or sits in another criminal power of the town', () => {
  /** Two networks, each with agents: the leader of each handles agents of the other. @type {ReturnType<typeof townWith>} */ let two;
  /** Two networks, one with no agents of its own: its leader handles an agent of the other. @type {ReturnType<typeof townWith>} */ let one;
  /** The houses' backing lines of the first town before its record was given those handlers. @type {string} */ let backsBefore;
  const backsOf = (/** @type {any} */ t) => { const rows = houseBacksShownOf(t); return JSON.stringify(rows instanceof Map ? [...rows] : rows); };

  beforeAll(async () => {
    await loadGenerationLawPayloads();
    two = townWith((n) => n > 0);
    backsBefore = backsOf(two.t);
    two.front.allegiance.handler = String(leaderOf(two.t, two.other).id);
    for (const c of agentsOf(two.t, two.other)) c.allegiance.handler = String(leaderOf(two.t, two.many).id);
    one = townWith((n) => n === 0);
    one.front.allegiance.handler = String(leaderOf(one.t, one.other).id);
  }, 180000);

  it('the view: neither leader handles the other\'s agents; the power keeps its leader; one\'s own people still handle', () => {
    const v = /** @type {any} */ (dmPowerViewOf(two.t));
    const other = v.answers.find((/** @type {any} */ g) => g.guild === two.other);
    expect(other.boss.name).toBe(leaderOf(two.t, two.other).name);
    expect(other.handlers).toEqual([]);
    const own = new Set(two.kept.map((c) => String(c.allegiance.handler)));
    const many = v.answers.find((/** @type {any} */ g) => g.guild === two.many);
    expect(new Set(many.handlers.map((/** @type {any} */ h) => h.id))).toEqual(own);
    expect(v.fronts.find((/** @type {any} */ f) => f.id === String(two.front.id)).handler).toBeNull();
    expect(crossedPrinted(two.t)).toEqual([]);
    expect(two.front.allegiance.handler, 'the record keeps the handler').toBe(String(leaderOf(two.t, two.other).id));
  });

  it('the owner\'s page and the print: no crossed "through"; the front reads whole, and ends on its power', () => {
    const own = two.t.npcs.find((/** @type {any} */ c) => String(c.id) === String(two.kept[0].allegiance.handler)).name;
    for (const [face, text] of Object.entries(facesOf(two.t))) {
      expectAbsentWithAnchor(text, `through ${leaderOf(two.t, two.other).name}`, `through ${own}`, `${face}: the other network's leader handles none of these agents`);
      const lines = text.split('\n').map((line) => line.trim());
      expect(lines.filter((line) => line === two.other || line.startsWith(`${two.other} · `)), `${face}: a power whose only handler may not be named stands nowhere in the groups`).toEqual([]);
      expect(lines.filter((line) => line.includes(` · ${two.front.name} · fronts for `)), face).toHaveLength(1);
      expect(lines.find((line) => line.includes(` · ${two.front.name} · fronts for `)), `${face}: nothing stands after the power`).toMatch(new RegExp(`fronts for (?:the )?${two.many.replace(/^The /, '')}$`, 'i'));
    }
  });

  it('the other class: a network with no agents of its own, whose leader handles another\'s, is named by no line; the network\'s own still handles', () => {
    const v = /** @type {any} */ (dmPowerViewOf(one.t));
    expect(v.answers.map((/** @type {any} */ g) => g.guild)).toEqual([one.many]);
    expect(v.answers[0].handlers.some((/** @type {any} */ h) => h.id === String(leaderOf(one.t, one.other).id))).toBe(false);
    expect(crossedPrinted(one.t)).toEqual([]);
    const own = one.t.npcs.find((/** @type {any} */ c) => String(c.id) === String(one.kept[0].allegiance.handler)).name;
    for (const [face, text] of Object.entries(facesOf(one.t))) expectAbsentWithAnchor(text, `through ${leaderOf(one.t, one.other).name}`, `through ${own}`, `${face}: the leader of a network without agents handles nobody`);
  });

  it('a ruler who answers to criminals: a rival network\'s leader is not named, and the ruler stands under the power alone; a handler who sits in a criminal SEAT is named', () => {
    const t = structuredClone(two.t);
    const second = /** @type {any} */ (dmPowerViewOf(t)).rulingThree.find((/** @type {any} */ f) => f.rank === 2);
    const card = t.npcs.find((/** @type {any} */ c) => String(c.id) === second.id);
    card.allegiance = { ...two.front.allegiance, via: 'office', handler: String(leaderOf(t, two.other).id) };
    const three = () => /** @type {any} */ (dmPowerViewOf(t)).rulingThree.find((/** @type {any} */ f) => f.id === second.id).answersTo;
    expect(three()).toEqual({ guild: two.many, handler: null });
    expect(crossedPrinted(t)).toEqual([]);
    for (const [face, text] of Object.entries(facesOf(t))) {
      const lines = text.split('\n').map((line) => line.trim());
      expectAbsentWithAnchor(text, `through ${leaderOf(t, two.other).name}`, `second in ${/^The /.test(rulingOf(t).faction) ? 'the ' : ''}`, `${face}: the ruler's line names no rival network's leader`);
      const at = lines.findIndex((line) => line === two.many || line.startsWith(`${two.many} · `));
      const row = lines.findIndex((line) => line.startsWith(second.name) && line.includes(', second in '));
      expect(at, face).toBeGreaterThan(-1);
      expect(row, `${face}: under the power they answer to`).toBeGreaterThan(at);
    }
    // a criminal seat is no rival network: an old council that was bought, and the network's own handler who sits in it too
    const own = t.npcs.find((/** @type {any} */ c) => String(c.id) === String(two.kept[0].allegiance.handler));
    delete t.powerStructure.seat;
    rulingOf(t).category = 'criminal';
    own.memberships = [...own.memberships.filter((/** @type {any} */ m) => m.power !== rulingOf(t).faction), { power: rulingOf(t).faction, rank: null, share: 0.1 }];
    card.allegiance.handler = String(own.id);
    expect(criminalPowersOf(t).map((/** @type {any} */ p) => p.faction), 'the premise: a criminal seat').toContain(rulingOf(t).faction);
    expect(three()).toEqual({ guild: two.many, handler: own.name });
  });

  it('the houses\' "Backs" lines are the record\'s, unchanged by the reader', () => {
    expect(backsBefore.length, 'the town has such lines').toBeGreaterThan(20);
    expect(backsOf(two.t)).toBe(backsBefore);
  });

  it('the reader: a rival network\'s leader or member is not nameable; one\'s own, a criminal seat\'s, and a stranger\'s are', () => {
    const town = { powerStructure: { factions: [
      { faction: 'Corrupt Council', category: 'criminal', isGoverning: true }, { faction: "Thieves' Guild", category: 'criminal' },
      { faction: 'The Underground', category: 'criminal' }, { faction: 'Merchant Guilds', category: 'economic' },
    ] } };
    const nameable = handlerNameableOf(town);
    const card = (/** @type {Array<[string, number | null]>} */ ms) => ({ memberships: ms.map(([power, rank]) => ({ power, rank })) });
    expect(nameable("Thieves' Guild", card([['The Underground', 1]]))).toBe(false);
    expect(nameable("Thieves' Guild", card([['The Underground', null]]))).toBe(false);
    expect(nameable("Thieves' Guild", card([["Thieves' Guild", 2], ['The Underground', null]]))).toBe(false);
    expect(nameable("Thieves' Guild", card([["Thieves' Guild", 2]]))).toBe(true);
    expect(nameable("Thieves' Guild", card([["Thieves' Guild", null], ['Corrupt Council', null]]))).toBe(true);
    expect(nameable("Thieves' Guild", card([['Merchant Guilds', null]]))).toBe(true);
    expect(nameable('Whisper market', card([]))).toBe(true);
  });

  it('the person card\'s DM line: "answers to …" without "through" where the handler sits in a rival network; named otherwise', () => {
    const factions = [{ faction: 'Council', category: 'government', isGoverning: true }, { faction: "Thieves' Guild", category: 'criminal' }, { faction: 'The Underground', category: 'criminal' }];
    const agent = (/** @type {string} */ handler) => ({ id: 'npc_a', name: 'Ada Vell', role: 'clerk', allegiance: { power: "Thieves' Guild", house: 'Black market', vector: 'greed', via: 'retainer', handler } });
    const crossed = { id: 'npc_h1', name: 'Bram Coil', role: 'fence', memberships: [{ power: "Thieves' Guild", rank: 2 }, { power: 'The Underground', rank: 1 }] };
    const own = { id: 'npc_h2', name: 'Cora Lisk', role: 'fence', memberships: [{ power: "Thieves' Guild", rank: 2 }] };
    const lineOf = (/** @type {string} */ handler) => {
      const npc = agent(handler);
      const town = { id: 'town-1', name: 'Testford', npcs: [npc, crossed, own], relationships: [], powerStructure: { factions, conflicts: [] } };
      const { container } = render(<NPCInlineCard npc={npc} settlement={town} />);
      fireEvent.click(/** @type {Element} */ (container.querySelector('button[aria-expanded]')));
      const text = container.textContent || '';
      cleanup();
      return text;
    };
    expect(lineOf('npc_h2')).toContain("answers to Thieves' Guild, through Cora Lisk");
    expectAbsentWithAnchor(lineOf('npc_h1'), ', through Bram Coil', "answers to Thieves' Guild", 'the card names no rival network\'s leader as the go-between');
  });
});
