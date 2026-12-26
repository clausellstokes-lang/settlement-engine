/** @vitest-environment jsdom */
/**
 * balanceCodes.test.jsx: what `settlement_measured` says of a settlement is what its pages print. Settlements of every size under every crisis
 * are forged, their pages drawn, and each code held against the words on them. A settlement of an older law is not measured, a field that a
 * settlement does not hold is left out, no word outside the lists is sent, and an event that cannot be sent holds nothing back.
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

const sent = vi.hoisted(() => ({ events: /** @type {any[]} */ ([]), fails: false }));
vi.mock('../../src/lib/analytics.js', async (importOriginal) => ({ ...(await importOriginal()), track: (/** @type {string} */ name, /** @type {any} */ props) => { if (sent.fails) throw new Error('no way out'); sent.events.push([name, props]); } }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { kindWordOf } from '../../src/components/new/tabs/powerView.js';
import { healthPip } from '../../src/components/settlements/livingWorldSignals.js';
import { FOOD_SECURITY_BANDS, LEGITIMACY_BANDS, READINESS_BANDS } from '../../src/data/bandLadders.js';
import { CRISIS_KINDS } from '../../src/domain/facts/crisisKind.js';
import { FACTION_ARCHETYPES } from '../../src/domain/factionArchetypes.js';
import { PRICE_STEPS } from '../../src/domain/display/priceWords.js';
import { powersStrongestFirst } from '../../src/domain/display/powersStrongestFirst.js';
import { SAFETY_RUNG } from '../../src/domain/display/safetyShown.js';
import { statusCase } from '../../src/domain/display/labelCase.js';
import { HEALTH_CUTS } from '../../src/domain/state/healthWord.js';
import { EVENTS } from '../../src/lib/analytics.js';
import { balanceOf, measured } from '../../src/lib/balanceCodes.js';
import { BALANCE_VALUES, FORGED_VALUES } from '../../src/lib/forgedValues.js';
import { asCode } from '../../src/lib/suggestionTally.js';
import { forgedTown, ofTheLawBefore } from '../helpers/forgedForPrices.js';

/** @type {any[]} */ const TOWNS = [];
const SIZES = FORGED_VALUES.tier;
beforeAll(async () => {
  // every size calm, under each crisis, and under two at once: 120 in all
  const crises = [[], [], [], ...CRISIS_KINDS.map((k) => [k]), ['under_siege', 'famine'], ['plague_onset', 'indebted']];
  for (const [i, selectedStresses] of crises.entries()) for (const settType of SIZES) TOWNS.push(await forgedTown(`balance-${i}-${settType}`, { settType, selectedStresses }));
}, 600_000);
beforeEach(() => { sent.events.length = 0; sent.fails = false; });

/** A page as the maker reads it. @param {any} Tab @param {any} settlement @param {any} [more] */
function drawn(Tab, settlement, more = {}) {
  const el = document.createElement('div');
  el.innerHTML = renderToStaticMarkup(<Tab settlement={settlement} publicDossier={false} playerView={false} {...more} />);
  return el;
}
const textOf = (/** @type {Element} */ el) => (el.textContent || '').replace(/\s+/g, ' ').trim();
const share = (/** @type {number} */ part, /** @type {number} */ all) => { const of = (100 * part) / all; return !part ? 'none' : of < 10 ? 'under_10' : of < 25 ? '10_to_24' : of < 50 ? '25_to_49' : '50_or_more'; };
const count = (/** @type {number} */ n) => (!n ? 'none' : n < 3 ? String(n) : n < 6 ? '3_to_5' : '6_or_more');
const named = (/** @type {any} */ town) => `${town.tier} ${town.config._seed ?? ''}`;

// Each case draws the pages of all 120 settlements, which takes longer than the runner's usual 20 seconds on a busy machine (2026-12-26); nothing asked is less.
vi.setConfig({ testTimeout: 300_000 });

describe('the codes are what the pages print', () => {
  test('120 settlements of every size', () => {
    expect(TOWNS).toHaveLength(120);
    expect(new Set(TOWNS.map((t) => t.tier))).toEqual(new Set(SIZES));
    expect(TOWNS.filter((t) => !balanceOf(t))).toEqual([]);
  });

  test('Services: the share of the prices above and below the usual one, and the highest', () => {
    const WORDS = { 'a quarter more': 'quarter_more', 'one and a half times the usual': 'half_more', double: 'double', triple: 'triple' };
    const tops = new Set();
    for (const town of TOWNS) {
      const prices = [...drawn(ServicesTab, town, { services: town.availableServices }).querySelectorAll('.lk-services-price')].map((p) => /^Price: ([^.]+)/.exec(textOf(p))?.[1].trim());
      const above = prices.filter((p) => Object.hasOwn(WORDS, String(p)));
      const below = prices.filter((p) => p === 'half' || p === 'a quarter less');
      const top = Object.keys(WORDS).filter((w) => above.includes(w)).pop();
      expect(prices.length - above.length - below.length, named(town)).toBe(prices.filter((p) => p === 'usual').length);
      expect(balanceOf(town), named(town)).toMatchObject({ dearer: share(above.length, prices.length), cheaper: share(below.length, prices.length), top_price: top ? WORDS[/** @type {keyof typeof WORDS} */ (top)] : prices.includes('usual') ? 'usual' : 'less' });
      tops.add(top);
    }
    expect(tops.size).toBeGreaterThan(2);
  });

  test('Institutions: those marked "Stopped", "Short of" and "Trade dependent"', () => {
    const seen = { stopped: 0, short: 0, bought: 0 };
    for (const town of TOWNS) {
      const cards = [...drawn(InstitutionsTab, town).querySelectorAll('[data-testid="institution-card"]')];
      expect(cards).toHaveLength(town.institutions.length);
      const lead = (/** @type {RegExp} */ re) => cards.filter((c) => re.test(textOf(c.querySelector('[data-testid="institution-desc"]') || document.createElement('i')))).length;
      const marks = { stopped: lead(/^Stopped /), short: lead(/^Short of /), bought: cards.filter((c) => textOf(/** @type {Element} */ (c.querySelector('.lk-entry__lead'))).includes('Trade dependent')).length };
      expect(balanceOf(town), named(town)).toMatchObject({ stopped: count(marks.stopped), short: count(marks.short), bought: count(marks.bought) });
      for (const k of /** @type {const} */ (['stopped', 'short', 'bought'])) seen[k] += marks[k];
    }
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(10);
  });

  test('the Library\'s health, the readiness word, the word for legitimacy and the number of conflicts', () => {
    let counted = 0;
    for (const town of TOWNS) {
      const said = /** @type {Record<string, string>} */ (balanceOf(town));
      expect(said.health, named(town)).toBe(asCode(healthPip(town)?.label));
      expect(said.defence, named(town)).toBe(asCode(textOf(/** @type {Element} */ (drawn(DefenseTab, town).querySelector('.lk-defense-posture__word')))));
      const power = textOf(drawn(PowerTab, town, { powerStructure: town.powerStructure }));
      expect(power, named(town)).toContain(statusCase(town.powerStructure.publicLegitimacy.label));
      expect(said.legitimacy).toBe(asCode(town.powerStructure.publicLegitimacy.label));
      const conflicts = /Active conflicts \((\d+)\)/i.exec(power);
      expect(said.conflicts, named(town)).toBe(count(Number(conflicts?.[1] ?? 0)));
      if (conflicts) counted += 1;
    }
    expect(counted).toBeGreaterThan(20);
  });

  test('the first power\'s kind is the word the Power page gives it, and its lead the points between the first two', () => {
    const leads = new Set();
    for (const town of TOWNS) {
      const said = /** @type {Record<string, string>} */ (balanceOf(town));
      const [first, second] = powersStrongestFirst(town.powerStructure.factions);
      expect(BALANCE_VALUES.strongest).toContain(said.strongest);
      const word = kindWordOf(first.faction, said.strongest, first);
      if (word) expect(textOf(drawn(PowerTab, town, { powerStructure: town.powerStructure })), named(town)).toContain(word);
      const gap = second ? first.power - second.power : null;
      expect(said.lead, named(town)).toBe(gap === null ? 'alone' : gap < 2 ? 'level' : gap <= 5 ? 'slight' : gap <= 14 ? 'clear' : 'far');
      const by = (town.townPlaces?.unity || []).find((/** @type {any} */ r) => r.power === first.faction)?.by ?? 0;
      expect(said.unity, named(town)).toBe(by > 0 ? 'gains' : by < 0 ? 'loses' : 'even');
      leads.add(said.lead);
    }
    expect(leads.size).toBeGreaterThan(2);
  });

  test('every field is said of every one of them, and none is outside its list', () => {
    for (const town of TOWNS) {
      const said = /** @type {Record<string, string>} */ (balanceOf(town));
      expect(Object.keys(said), named(town)).toEqual(Object.keys(BALANCE_VALUES));
      for (const [field, code] of Object.entries(said)) expect(BALANCE_VALUES[field], `${named(town)} ${field}`).toContain(code);
    }
  });
});

describe('the lists', () => {
  test('are the site\'s own words', () => {
    const codes = (/** @type {Iterable<string>} */ words) => [...new Set([...words].map(asCode))].sort();
    const is = (/** @type {string} */ field, /** @type {Iterable<string>} */ words) => expect([...BALANCE_VALUES[field]].sort(), field).toEqual(codes(words));
    is('health', [...Object.keys(HEALTH_CUTS), 'Critical']);
    is('safety', Object.keys(SAFETY_RUNG));
    is('food', Object.values(FOOD_SECURITY_BANDS).map((b) => b.label));
    is('defence', READINESS_BANDS.map((b) => b.label));
    is('legitimacy', LEGITIMACY_BANDS.map((b) => b.label));
    is('strongest', Object.values(FACTION_ARCHETYPES));
    is('prosperity', FORGED_VALUES.prosperity);
    expect(BALANCE_VALUES.top_price).toEqual(['less', ...PRICE_STEPS.slice(PRICE_STEPS.indexOf('usual'))]);
    // from low to high
    const rungs = BALANCE_VALUES.safety.map((code) => Object.entries(SAFETY_RUNG).find(([word]) => asCode(word) === code)?.[1]);
    expect(rungs).toEqual([...rungs].sort());
    for (const [field, bands] of /** @type {const} */ ([['defence', READINESS_BANDS], ['legitimacy', LEGITIMACY_BANDS]])) expect(BALANCE_VALUES[field]).toEqual(bands.map((b) => asCode(b.label)).reverse());
  });
});

describe('what is sent', () => {
  test('one event of codes alone: the moment, where the settlement stands and how; no name, no number and no seed', () => {
    const town = TOWNS[20 * 6 - 1];
    measured('forged', town);
    expect(sent.events).toHaveLength(1);
    const [name, props] = sent.events[0];
    expect(name).toBe(EVENTS.SETTLEMENT_MEASURED);
    expect(props).toMatchObject({ moment: 'forged', size: 'metropolis', culture: town.config.culture, ...balanceOf(town) });
    expect(Object.keys(props).sort()).toEqual(['moment', 'size', 'culture', 'terrain', 'trade_route', 'crises', ...Object.keys(BALANCE_VALUES)].sort());
    expect(Object.values(props).flat().filter((v) => !/^[a-z0-9_]+$/.test(v))).toEqual([]);
  });

  test('a settlement of an older law, an empty record and none are not measured', () => {
    for (const s of [ofTheLawBefore(TOWNS[0]), {}, null, undefined]) measured('changed', s);
    expect(sent.events).toEqual([]);
  });

  test('a field the settlement does not hold is left out, and a word outside its list is other', () => {
    const { conflicts: _c, institutions: _i, ...town } = TOWNS[3];
    const said = /** @type {Record<string, string>} */ (balanceOf({ ...town, availableServices: {}, powerStructure: { ...town.powerStructure, factions: [], publicLegitimacy: { label: 'Loved by Lady Mirelle' } } }));
    expect(said.legitimacy).toBe('other');
    expect(['stopped', 'short', 'bought', 'strongest', 'lead', 'unity', 'conflicts'].filter((field) => field in said)).toEqual([]);
    expect(said.health).toBeDefined();
  });

  test('nothing is thrown, whatever fails', () => {
    sent.fails = true;
    expect(() => measured('forged', TOWNS[0])).not.toThrow();
    expect(() => measured('forged', { ...TOWNS[0], powerStructure: { factions: [null, 7] } })).not.toThrow();
  });
});
