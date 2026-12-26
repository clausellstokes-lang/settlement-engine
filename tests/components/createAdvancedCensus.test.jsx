/** @vitest-environment jsdom */
/**
 * createAdvancedCensus.test.jsx: THE CENSUS OF ADVANCED AT A DESK, AND THE FORGE'S REQUEST FOR EVERY CHOICE.
 *
 * SITE-PAGE CREATE F (2026-12-09), unit 1: the BEFORE of the Advanced form's rebuild onto the sheet. The capture is
 * Basic's own (tests/helpers/createCensus.js, moved there unchanged from createBasicCensus.test.jsx), read with its
 * Advanced options: every control top to bottom (the order of focus: no control of the form carries a tabindex but 0)
 * with its kind, spoken name, printed text, pressed, open and disabled states, a select's choices and starting value,
 * a range's ends; as the form first draws (49 free, 50 paid) and with Fine-tune and the three constraint sections open
 * (389, 390). The expectation was taken through this code on 31da96c5 (Advanced at a desk equal to the base there).
 * SITE-PAGE CREATE M (commit 2b, the one search): re-made by takeAdvanced at its tip, the rows of the owner's point (7)
 * alone moved: one field in (50, 51 as drawn), the three panels' boxes out (387, 388 opened; 1032, 1033 acts).
 * SITE-PAGE CREATE S (cure (m), the owner's word; the chair's ruling E-71): re-made by takeAdvanced at its tip, the rows
 * its measure named alone moved: Institutions' 11 category heads and Trade's two list heads say they are shut (opened,
 * `expanded: "false"`), so the walk opens them where it pressed them and presses every card and good (1415, 1416 acts).
 * MEND 1 (F5) (the twenty-fifth chair's order of 2026-12-21): Trade's one list is "Exports"; the head "Imports" and its 57 presses,
 * a second drawing of the same, are out (385, 386 opened; 1358, 1359 acts); no other row moved.
 * MEND 1 (F6): the list offers what the chosen theme allows: one good fewer (57 to 56 allowed; 1357, 1358 acts).
 *
 * THE REQUEST FOR EVERY CHOICE (the config and the four toggle bags the forge reads, store/settlementGenerateAction.js):
 * 1357 acts free, 1358 paid (MEND 1), every row inside a constraint section opened in its turn. About five minutes a tier on
 * this machine, so it runs when asked by name: CREATE_ADVANCED_REQUESTS=1 (the seat's proofs run it before and after).
 *
 * A rebuild's ruled changes (ruling (2): the ticks off) re-record the rows they name, old beside new in STATE.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: new Proxy({}, { get: () => vi.fn() }), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

import { useStore } from '../../src/store/index.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import { census, openSections, notAChoice, pressedRows, requestOf, takeAdvanced } from '../helpers/createCensus.js';
import { compareNames } from '../../src/design/organic/lookOrder.js';
import EXPECTED from './createAdvancedCensus.expected.json';

const INITIAL = useStore.getState();

/** RE-AIMED (2026-12-22, FORM 1; the owner's words on the form, 23:47 to 00:01 UTC): the dropdowns are groups of pressed
 *  choices (`pressedRows`), and with nothing pressed Balanced is the one chosen, where Random was. */
const held = (stored) => {
  const rows = pressedRows(stored);
  const at = rows.findIndex((r) => r.name === 'Random');
  expect([rows[at].pressed, rows[at + 1].name, rows[at + 1].pressed]).toEqual(['true', 'Balanced', 'false']);
  return rows.map((r, i) => (i === at ? { ...r, pressed: 'false' } : i === at + 1 ? { ...r, pressed: 'true' } : r));
};

/**
 * RE-AIMED 2026-12-22 (RUN 2; the second pass's rows 388, 392, 535 and 1305): nineteen houses print under a new name at the head of
 * their services, and the heads stand A to Z by the name printed. Each stored head on the left must be there, and is read under its
 * new name; every other row, and the number of rows, is the stored one.
 * RE-AIMED 2026-12-23 (RUN 9, 3faa094465, rows 336 and 393): the arena and the docks print one name on every page, "Great arena" (was "Colosseum and arena") and
 * "Docks and wharves" (was "Docks and port facilities").
 * RE-AIMED 2026-12-26 (6842e0c3f8, the names the pages print): "and" is written out in the names of the bowyers, on this form as on every page.
 */
const RENAMED_HEADS = Object.freeze({
  'Access to external mill': 'Access to a mill', 'Advanced water infrastructure': 'Great aqueducts', 'Aqueduct or water system': 'Aqueduct and cisterns',
  'Barge and river transport company': 'Bargemen\u2019s company', 'Cemetery network': 'Outer cemeteries', 'Colosseum/arena': 'Great arena',
  'Docks/port facilities': 'Docks and wharves', 'Druid Circle': 'Druid circle', 'Elder Grove Council': 'Elder grove council',
  'Hospital network': 'City hospitals', 'Multiple adventurers\u2019 guilds': 'Adventurers\u2019 guilds', 'Multiple court buildings': 'Court buildings',
  'Multiple garrisons': 'Garrisons', 'Multiple market squares': 'Market squares', 'Multiple monasteries': 'Monasteries',
  'Palace/government complex': 'Palace and government complex', 'Small prison/stocks': 'Small prison and stocks',
  'Warden\u2019s Lodge': 'Warden\u2019s lodge', 'Weavers/Textile workers': 'Weavers and textile workers',
  'Bowyer & fletcher': 'Bowyer and fletcher', 'Bowyers & fletchers (guild)': 'Bowyers and fletchers (guild)',
});
/**
 * RE-AIMED 2026-12-24 (the names of resources): five resources print under a shorter name, and their group stands A to Z by the
 * name printed. Each stored name on the left must be there; every other row, and the number of rows, is the stored one.
 */
const RENAMED_GROUNDS = Object.freeze({
  'Hot springs / healing waters': 'Hot springs', 'Magical ley line node': 'Ley line', 'Mineral hot springs': 'Mineral springs',
  'Oasis and water rights': 'Oasis', 'Strategic crossroads': 'Crossroads',
});
const withRenamedGrounds = (rows) => {
  const from = rows.findIndex((r) => r.name === 'Ancient grove');
  const to = rows.findIndex((r) => r.name === 'Strategic crossroads');
  const group = rows.slice(from, to + 1);
  expect(Object.keys(RENAMED_GROUNDS).filter((name) => !group.some((r) => r.name === name)), 'every renamed resource was stored').toEqual([]);
  const now = group.map((r) => (Object.hasOwn(RENAMED_GROUNDS, r.name) ? { ...r, name: RENAMED_GROUNDS[r.name], text: RENAMED_GROUNDS[r.name] } : r));
  return [...rows.slice(0, from), ...now.sort((a, b) => compareNames(a.name, b.name)), ...rows.slice(to + 1)];
};
const withRenamedHeads = (rows) => {
  const isHead = (r) => r.kind === 'button' && / services$/.test(r.name) && / allowed\u25b4$|\d allowed/.test(r.text);
  const at = rows.findIndex(isHead);
  const heads = rows.filter(isHead);
  expect(rows.slice(at, at + heads.length).every(isHead), 'the heads of the services stand in one run').toBe(true);
  const old = heads.map((r) => r.name.replace(/ services$/, ''));
  expect(Object.keys(RENAMED_HEADS).filter((name) => !old.includes(name)), 'every renamed head was stored').toEqual([]);
  const now = heads.map((r, i) => {
    const name = Object.hasOwn(RENAMED_HEADS, old[i]) ? RENAMED_HEADS[old[i]] : old[i];
    return { ...r, name: `${name} services`, text: r.text.replace(old[i], name) };
  });
  return [...rows.slice(0, at), ...now.sort((a, b) => compareNames(a.name.replace(/ services$/, ''), b.name.replace(/ services$/, ''))), ...rows.slice(at + heads.length)];
};

function seatOf(tier, calls) {
  return {
    ...INITIAL, settlement: null, wizardMode: 'advanced',
    auth: { ...INITIAL.auth, tier, role: 'user', user: { id: 'u1' } },
    generateSettlement: async (...args) => { calls.push(args); return null; },
  };
}
const drawOf = (seat) => () => { cleanup(); useStore.setState(seat, true); return render(<GenerateWizard isMobile={false} />).container; };

afterEach(() => { cleanup(); useStore.setState(INITIAL, true); });

describe('Create, Advanced at a desk: the census of the form (50/51 as drawn; 385/386 with every section open)', () => {
  for (const tier of ['free', 'premium']) {
    test(`${tier}: every control, its kind, name, states, order and choices, folded and opened`, () => {
      const container = drawOf(seatOf(tier, []))();
      // RE-AIMED (FIX 1; POP-UPS 4, the owner's order "Remove the ? And their associated text"; the form of the Basic census's
      // re-aim): the six "Help: ..." rows left the form, so the census is the stored one less exactly those rows (free 49 and
      // 386 less 6, premium 50 and 387 less 6); the stored file is read as it stands.
      const isHelpRow = (r) => r.kind === 'button' && r.text === '?' && /^Help: /.test(r.name);
      expect(EXPECTED[tier].folded.filter(isHelpRow).length).toBe(6);
      expect(EXPECTED[tier].opened.filter(isHelpRow).length).toBe(6);
      // Set to the new truth (8305b15db3, 2026-12-24: the Library's "New campaign" is hidden): a member with no campaign has nothing to choose, so
      // the one select, "Campaign", is not drawn; a member's stored census holds it once, a free account's never.
      const isNoCampaign = (r) => r.kind === 'select' && /^CampaignNone/.test(r.name);
      for (const how of ['folded', 'opened']) expect(EXPECTED[tier][how].filter(isNoCampaign).length).toBe(tier === 'premium' ? 1 : 0);
      const drawn = (r) => !isHelpRow(r) && !isNoCampaign(r);
      expect(census(container, { advanced: true })).toEqual(held(EXPECTED[tier].folded.filter(drawn)));
      openSections(container, (b) => !notAChoice(b));
      // RE-AIMED 2026-12-25: one institution more offers a service, the Household levy, by b04432ed7a: its row stands after the Household elder's, and nothing else moved
      const before = EXPECTED[tier].opened;
      const elder = before.findIndex((r) => r.kind === 'button' && r.name === 'Household elder services');
      expect([elder > 0, before.some((r) => /^Household levy/.test(r.name))], 'anchored: the stored census holds the one and not the other').toEqual([true, false]);
      const opened = [...before.slice(0, elder + 1), { ...before[elder], name: 'Household levy services', text: before[elder].text.replace('Household elder4', 'Household levy1') }, ...before.slice(elder + 1)];
      expect(census(container, { advanced: true })).toEqual(withRenamedGrounds(withRenamedHeads(held(opened.filter(drawn)))));
    });
  }
});

describe.skipIf(!process.env.CREATE_ADVANCED_REQUESTS)('Create, Advanced at a desk: the forge receives the same request for every choice', () => {
  for (const tier of ['free', 'premium']) {
    test(`${tier}: each act on the opened form, the request after it`, () => {
      const calls = [];
      const seat = seatOf(tier, calls);
      const restore = () => useStore.setState({
        config: seat.config, institutionToggles: seat.institutionToggles, categoryToggles: seat.categoryToggles,
        goodsToggles: seat.goodsToggles, servicesToggles: seat.servicesToggles, wizardMode: 'advanced', settlement: null,
      });
      const got = takeAdvanced({ draw: drawOf(seat), getConfig: () => requestOf(useStore.getState()), restore, forged: () => calls });
      expect(got.requests.length).toBe(EXPECTED[tier].requests.length);
      expect(got.requests).toEqual(EXPECTED[tier].requests);
    }, 900000);
  }
});
