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
      expect(census(container, { advanced: true })).toEqual(held(EXPECTED[tier].folded.filter((r) => !isHelpRow(r))));
      openSections(container, (b) => !notAChoice(b));
      expect(census(container, { advanced: true })).toEqual(held(EXPECTED[tier].opened.filter((r) => !isHelpRow(r))));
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
