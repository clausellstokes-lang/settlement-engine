/** @vitest-environment jsdom */
/**
 * handlerNotCrossed.test.jsx — FAITH-CURE AR-28 (the fifteenth chair's ruling of 2026-12-05, 01:20 UTC; vetoable by the owner):
 * A HANDLER IS NOT NAMED WHERE THAT PERSON LEADS OR SITS IN ANOTHER (INDEPENDENT) CRIMINAL POWER OF THE TOWN. The birth deal
 * (`allegiance.js :: handlerPoolOf`) can hand one network's agents to a rival network's own leader or members; the record keeps
 * that handler (not touched in this release). Every DM line that prints a handler reads `allegiance.js :: handlerNameableOf`:
 * the DM view's "who answers to whom" ("handled by"), its fronts ("handled by"), its ruling three ("through"), on the owner's
 * page and in the PDF, and the person card's DM line ("through"). A power left with no handler keeps its "led by" line; a front
 * or a "through" line reads whole without the name. No word is added.
 *
 * The towns: ACCEPT B's W3-3 "Uaxachuitz" (seed accb-1204-w3-3: a city, culture mesoamerican, magic off), where each network's
 * leader was printed as the handler of the other's agents; and "Breitenholz" (the measure's ar28-create-268: ACCEPT A's Create
 * config at city), the other class: The Underground's agent handled by the Thieves' Guild's leader, a power with no agents of
 * its own and so no group in the tree.
 *
 * SAVED TOWNS (FAITH-CURE D-2, the birth root cured: allegiance.js :: assignHandlers deals no such handler to a new town).
 * This reader is the belt for a town saved before D-2, so each fixture is the D-2 birth with its handlers restored as its
 * record held them when it was saved (BEFORE_D2: the birth at 05013bf60c, agent -> handler, by name). Where a later birth change
 * moved a governing seat the test reads (FAITH-CURE D-4, the council's rolled seats of its claimed kind: Vedavaram's third), the
 * saved seats are restored too (SEATS_BEFORE_D2: the same birth's rank, importance and structural rank, by name), as a save
 * of that day holds them.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false },
}));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { dmPowerViewOf } from '../../src/domain/people/patronage.js';
import { criminalPowersOf, handlerNameableOf } from '../../src/domain/people/allegiance.js';
import { houseBacksShownOf } from '../../src/domain/dossier/powerSupport.js';
import WhoRunsThisTownPanel from '../../src/components/new/tabs/WhoRunsThisTownPanel.jsx';
import { WhoRunsThisTown } from '../../src/pdf/sections/WhoRunsThisTown.jsx';
import { NPCInlineCard } from '../../src/components/new/npcComponents.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

afterEach(cleanup);

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** ACCEPT A's plan row w1-town-1's config (the measure's base), the size set per town. */
const CREATE = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
  contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50,
  priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null,
  defenseScenarioConfig: null, ...RIDERS,
});

// UAXACHUITZ RE-KEYED TO THE SAME CARDS BY ID (NAME FORMS D 4, N-96 (a)): the Mesoamerican-inspired row names every card anew; each
// name of that town in this file is the new name of the card that bore the old one at ff2447b81 (Zac Chel, Luchtan Coh, Owl Nauat,
// Akna Tzuc, Ek Hau, Tecpatl Kakupacal, Acamapichtli Tut, Huana Coh, Atl Ox, Oc Ixim; "Iztli Cohuoh", born on neither tree, left the map on 2026-12-22)
/** Each fixture's handlers as its record held them before D-2 (the birth at 05013bf60c), agent -> handler, by name. */
// RE-AIMED 2026-12-21 by NAMES WIRE 3 (the owner's order to quadruple the pools): the same three towns by seed under their new names, here and below: Chiatzonco was Uaxachuitz,
// Nordwarden Breitenholz, Charmura Vedavaram (and Periyaner Nandakudi)
const BEFORE_D2 = Object.freeze({
  Chiatzonco: { 'Eleven Eagle': 'Five Grass', 'Eleven Serpent': 'Six Vulture', 'Two Rabbit': 'Seven Eagle', 'Four Flower': 'One Eagle', 'Seven Flower': 'Five Flower' },
  // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the merge of the names lane into the new births): the cards by the places they hold (the network's
  // leader, its second, their agents) under their new names; Charmura's five other agents keep the handlers of their birth, none of them crossed
  Nordwarden: { 'Folcward Mangolt': 'Volfmar Schenkel', 'Kilint Waldmann': 'Hovawib Josefs' },
  Charmura: { Chandramukha: 'Bhāratīdevī daughter of Shashi', 'Ambaraprabha daughter of Milla': 'Sūryamatī daughter of Sujji' },
});
/** Each fixture's governing seats as its record held them before D-2 (the birth at 05013bf60c), where a later birth moved them. */
const SEATS_BEFORE_D2 = Object.freeze({
  Charmura: { Chandramukha: { rank: 3, importance: 'notable', structuralRank: 'inner_circle' }, 'Chandrasekhar son of Tilakaraja': { rank: null, importance: 'minor', structuralRank: 'member' } },
});
/** The town as saved before D-2: the D-2 birth with BEFORE_D2's handlers and SEATS_BEFORE_D2's seats restored. @param {any} t @returns {any} */
function savedBeforeD2(t) {
  const map = /** @type {Record<string, string>} */ (/** @type {any} */ (BEFORE_D2)[t.name]);
  const idOf = new Map(t.npcs.map((/** @type {any} */ c) => [c.name, String(c.id)]));
  for (const c of t.npcs) if (c.allegiance && map[c.name]) c.allegiance.handler = idOf.get(map[c.name]);
  const seats = /** @type {Record<string, any>} */ (/** @type {any} */ (SEATS_BEFORE_D2)[t.name] || {});
  const gov = (t.powerStructure?.factions || []).find((/** @type {any} */ f) => f.isGoverning)?.faction;
  for (const c of t.npcs) {
    const was = seats[c.name];
    if (!was) continue;
    const m = (c.memberships || []).find((/** @type {any} */ x) => x.power === gov);
    if (m) m.rank = was.rank;
    c.importance = was.importance;
    c.structuralRank = was.structuralRank;
  }
  return t;
}

/** Every string a react-pdf element tree prints, in order (components are not called: their children are walked). */
const pdfText = (/** @type {any} */ node) => (node == null || typeof node === 'boolean' ? '' : typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(pdfText).join('\n') : pdfText(node.props?.children));

/** The measure's instrument: every handler the DM view prints that leads or sits in another independent criminal power. @param {any} t */
function crossedPrinted(t) {
  const v = dmPowerViewOf(t);
  const byName = new Map((t.npcs || []).map((/** @type {any} */ c) => [String(c.name), c]));
  const byId = new Map((t.npcs || []).map((/** @type {any} */ c) => [String(c.id), c]));
  const gov = (t.powerStructure?.factions || []).find((/** @type {any} */ f) => f.isGoverning)?.faction;
  const crim = new Set(criminalPowersOf(t).map((/** @type {any} */ p) => p.faction).filter((/** @type {string} */ n) => n !== gov));
  const crosses = (/** @type {string} */ guild, /** @type {any} */ c) => !!c && (c.memberships || []).some((/** @type {any} */ m) => m.power !== guild && crim.has(m.power));
  return [
    ...(v?.answers || []).flatMap((g) => g.handlers.filter((h) => crosses(g.guild, byId.get(String(h.id)))).map((h) => `tree ${g.guild} · ${h.name}`)),
    ...(v?.fronts || []).filter((f) => f.handler && crosses(f.guild, byName.get(f.handler))).map((f) => `front ${f.guild} · ${f.handler}`),
    ...(v?.rulingThree || []).filter((f) => f.answersTo?.handler && crosses(f.answersTo.guild, byName.get(f.answersTo.handler))).map((f) => `three ${f.name}`),
  ];
}

describe('AR-28: a handler is not named where that person leads or sits in another criminal power of the town', () => {
  /** @type {any} */ let uax;
  /** @type {any} */ let breit;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    uax = savedBeforeD2(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, culture: 'mesoamerican', magicExists: false, priorityMagic: 0, settType: 'city', ...RIDERS }), null, { seed: 'accb-1204-w3-3', customContent: {} }));
    breit = savedBeforeD2(generateSettlementPipeline(birthConfig({ ...CREATE, settType: 'city' }), null, { seed: 'ar28-create-268', customContent: {} }));
  }, 180000);

  it('the fixtures: each network\'s leader is the stored handler of the other\'s agents; the record keeps them', () => {
    expect(uax.name).toBe('Chiatzonco');
    const card = (/** @type {string} */ name) => uax.npcs.find((/** @type {any} */ c) => c.name === name);
    expect(card('Five Grass').memberships.some((/** @type {any} */ m) => m.power === "Thieves' Guild" && m.rank === 1)).toBe(true);
    expect(card('Seven Eagle').memberships.some((/** @type {any} */ m) => m.power === 'The Black Circle' && m.rank === 1)).toBe(true);
    expect(card('Eleven Eagle').allegiance).toMatchObject({ power: 'The Black Circle', handler: String(card('Five Grass').id) });
    expect(card('Two Rabbit').allegiance).toMatchObject({ power: "Thieves' Guild", handler: String(card('Seven Eagle').id) });
    expect(breit.name).toBe('Nordwarden');
    const hovawib = breit.npcs.find((/** @type {any} */ c) => c.name === 'Hovawib Josefs');
    expect(hovawib.memberships.some((/** @type {any} */ m) => m.power === "Thieves' Guild" && m.rank === 1)).toBe(true);
    expect(breit.npcs.some((/** @type {any} */ c) => c.allegiance?.power === 'The Underground' && c.allegiance.handler === String(hovawib.id))).toBe(true);
  });

  it('Uaxachuitz, the view: neither leader handles the other\'s agents; The Black Circle keeps its "led by"; own people still handle', () => {
    const v = /** @type {any} */ (dmPowerViewOf(uax));
    const circle = v.answers.find((/** @type {any} */ g) => g.guild === 'The Black Circle');
    expect(circle.boss.name).toBe('Seven Eagle');
    expect(circle.handlers).toEqual([]);
    const guild = v.answers.find((/** @type {any} */ g) => g.guild === "Thieves' Guild");
    expect(guild.handlers.map((/** @type {any} */ h) => h.name)).toEqual(['Six Vulture', 'Five Flower']);
    expect(v.fronts.map((/** @type {any} */ f) => [f.name, f.handler])).toEqual([['Four Flower', null], ['Eleven Serpent', 'Six Vulture']]);
    expect(crossedPrinted(uax)).toEqual([]);
  });

  it('Uaxachuitz, the owner\'s page: no crossed "handled by"; the front reads whole', () => {
    const text = render(<WhoRunsThisTownPanel settlement={uax} />).container.textContent || '';
    expectAbsentWithAnchor(text, 'handled by Five Grass', 'The Black Circle · led by Seven Eagle', 'the Thieves\' Guild\'s leader handles no Black Circle agent');
    expectAbsentWithAnchor(text, 'handled by Seven Eagle', 'handled by Six Vulture', 'the Black Circle\'s leader handles no Thieves\' Guild agent');
    expectAbsentWithAnchor(text, 'fronts for The Black Circle · handled by', 'fronts for Thieves\' Guild · handled by Six Vulture', 'the Black Circle\'s front names no crossed handler');
  });

  it('Uaxachuitz, the PDF twin: the same rows; the front\'s line ends without a separator', () => {
    const text = pdfText(WhoRunsThisTown({ dm: /** @type {any} */ (dmPowerViewOf(uax)) }));
    expectAbsentWithAnchor(text, 'handled by Five Grass', 'The Black Circle · led by Seven Eagle', 'PDF: the Thieves\' Guild\'s leader handles no Black Circle agent');
    expectAbsentWithAnchor(text, 'handled by Seven Eagle', 'handled by Six Vulture', 'PDF: the Black Circle\'s leader handles no Thieves\' Guild agent');
    // RE-AIMED 2026-12-22 (RUN 2, row 1088): a power named in the print's line takes its article, and no second "The".
    expect(text).toMatch(/· Four Flower · fronts for the Black Circle$/m);
  });

  it('Breitenholz, the other class: the Thieves\' Guild (no agents, no group) leads no Underground line; the network\'s own still handles', () => {
    const v = /** @type {any} */ (dmPowerViewOf(breit));
    expect(v.answers.map((/** @type {any} */ g) => g.guild)).toEqual(['The Underground']);
    expect(v.answers[0].handlers.map((/** @type {any} */ h) => h.name)).toEqual(['Volfmar Schenkel']);
    expect(crossedPrinted(breit)).toEqual([]);
    const text = render(<WhoRunsThisTownPanel settlement={breit} />).container.textContent || '';
    expectAbsentWithAnchor(text, 'handled by Hovawib Josefs', 'handled by Volfmar Schenkel', 'Breitenholz: the Thieves\' Guild\'s leader handles no Underground agent');
  });

  it('the ruling three\'s "through": Vedavaram withholds a rival network\'s leader; Endagebeya keeps a handler who sits in a criminal SEAT', () => {
    const born = (/** @type {number} */ i, /** @type {string} */ settType) => generateSettlementPipeline(birthConfig({ ...CREATE, settType }), null, { seed: `ar28-create-${i}`, customContent: {} });
    const veda = savedBeforeD2(born(430, 'city'));
    expect(veda.name).toBe('Charmura');
    const bharati = veda.npcs.find((/** @type {any} */ c) => c.name === 'Bhāratīdevī daughter of Shashi');
    expect(bharati.memberships.some((/** @type {any} */ m) => m.power === 'The Black Circle' && m.rank === 1)).toBe(true);
    expect(veda.npcs.find((/** @type {any} */ c) => c.name === 'Chandramukha').allegiance).toMatchObject({ power: "Thieves' Guild", handler: String(bharati.id) });
    const three = /** @type {any} */ (dmPowerViewOf(veda)).rulingThree;
    expect(three.find((/** @type {any} */ f) => f.name === 'Chandramukha').answersTo).toEqual({ guild: "Thieves' Guild", handler: null });
    expect(crossedPrinted(veda)).toEqual([]);
    const page = render(<WhoRunsThisTownPanel settlement={veda} />).container.textContent || '';
    expectAbsentWithAnchor(page, 'through Bhāratīdevī daughter of Shashi', 'answers to The Black Circle through Sūryamatī daughter of Sujji', 'Vedavaram: the third\'s line names no rival network\'s leader');
    // the PDF twin: the third's row ends on its guild, no "through" and no separator after it (the walker splits a Text's parts by line)
    expect(pdfText(WhoRunsThisTown({ dm: /** @type {any} */ (dmPowerViewOf(veda)) }))).toContain("Third · Chandramukha, the ferryman\n\n · answers to the Thieves' Guild\n"); // RE-AIMED 2026-12-22 (RUN 2, row 1088): the power takes its article
    cleanup();
    // RE-ANCHORED (births (d) re-deal, 2026-12-21, the chair's ruling D): the births re-deal Nandahalli (ar28-create-239), whose
    // third now answers through a handler of the guild alone, no seat; ar28-create-234 (a city, Krasnotsy) is the lowest of
    // ar28-create-0..399 (city and metropolis) whose ruling three keeps a handler who sits in the guild AND in the town's governing
    // criminal power, the guild not the seat (was Nandahalli: Rakesh Chakravarti through Dharmaraj Devdas, of the Senate)
    // MEASURED ON THE WORDS BASE (the births lane and the names lanes both moved this anchor): ar28-create-234 stays the lowest
    // that holds the premise on the merged tree; the town, its third and the handler are named anew
    // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the merge of the names lane): the same birth and the same two cards' places under their new names (was
    // Krasnotsy: Stepan Stepanov through Veronika Cvjetkovi\u0107)
    // RE-KEYED 2026-12-23 (RUN 22): was ar28-create-234 (Svetloaw, Yan Glebov through Ksenia Vladislavova), whose three hold no such handler now;
    // -1294 is the lowest of the cities ar28-create-0..1599 that hold the premise (no metropolis of 0..399 does): the opening's figures
    // (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
    const nanda = born(1294, 'city');
    expect(nanda.name).toBe('Endagebeya');
    const kept = /** @type {any} */ (dmPowerViewOf(nanda)).rulingThree.find((/** @type {any} */ f) => f.name === 'Amata Giyorgis daughter of Walda Gabreel');
    const seat = nanda.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning);
    expect(seat.category, 'the premise: a criminal seat').toMatch(/criminal/);
    expect(nanda.npcs.find((/** @type {any} */ c) => c.name === kept.answersTo?.handler).memberships.map((/** @type {any} */ m) => m.power), 'the premise: the handler sits in the guild and in the criminal seat').toEqual(expect.arrayContaining(['The Hidden Hand', seat.faction]));
    expect(kept.answersTo).toEqual({ guild: 'The Hidden Hand', handler: 'Lazab Warqa daughter of Matewos' });
  }, 120000);

  it('the house "Backs" lines are the record\'s, unchanged by the reader', () => {
    const smuggling = houseBacksShownOf(uax);
    const rows = smuggling instanceof Map ? smuggling.get('Smuggling network') : /** @type {any} */ (smuggling)?.['Smuggling network'];
    expect((rows || []).map((/** @type {any} */ r) => r.faction)).toContain("Thieves' Guild");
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
