/** @vitest-environment jsdom */
/**
 * createBasicCensus.test.jsx: THE CENSUS OF BASIC'S CONTROLS, AND THE FORGE'S REQUEST.
 *
 * SITE-PAGE CREATE B (2026-12-08). Create's Basic form is recomposed from five stacked cards onto one working sheet.
 * A layout change must move no control: this census holds every control the form draws, in its order, with its kind,
 * its spoken name and (for a select) its choices and its starting value, for a free and a paid account, at a desk and
 * on a phone: 36 controls, and 42 with the three custom choices unfolded (37 and 43 until STRICT C took Age's empty note) (part0/basic.md (ii), measured on the built
 * page by the measure seat and taken here through the real store, so the expectation is the base's own).
 *
 * MEND 1 (D) (the twenty-fifth chair's order of 2026-12-21): on arrival "Balanced" is no longer pressed; no other row moved.
 *
 * THE FORGE'S REQUEST: the same filled form sends the forge the same request. The real store's config is the request
 * (generateSettlement reads it); the arm fills every field through the form, presses "Forge a draft" and holds the
 * config the forge was handed, and the arguments it was called with.
 *
 * Red where it can red: a reordered choice, a dropped control, a renamed spoken name or a changed request each fail
 * an equality below (the census is one array compared whole).
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';

const M = vi.hoisted(() => ({ mobile: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => M.mobile, getIsMobile: () => M.mobile }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: { homepageView: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

import { useStore } from '../../src/store/index.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import EXPECTED from './createBasicCensus.expected.json';
// The capture (nameOf, census, choose) is the one shared with the Advanced census (SITE-PAGE CREATE F moved it, unchanged).
import { nameOf, census, choose, pressedRows } from '../helpers/createCensus.js';

const INITIAL = useStore.getState();

/** The filled form: one choice in each group, none of them its starting value. */
const FILL = ['City (2,000–15,000)', 'Port', 'Coastal', 'Norse-inspired', 'Grim', 'Newly founded', 'Embattled region', 'No'];

function seat({ tier }) {
  useStore.setState({
    ...INITIAL,
    settlement: null,
    wizardMode: 'basic',
    auth: { ...INITIAL.auth, tier, role: 'user', user: { id: 'u1' } },
  }, true);
}

/** Unfold the three custom choices: Size Custom, Themes Custom…, Age Custom years. */
function unfold(root) {
  choose(root, 'Custom…', 'Size'); choose(root, 'Custom…', 'Themes'); choose(root, 'Custom years');
}

/** A row of the stored census that was a "?" mark beside a label: a button printing "?" and spoken "Help: ...". */
const isHelpRow = (r) => r.kind === 'button' && r.text === '?' && /^Help: /.test(r.name);

beforeEach(() => { M.mobile = false; });
afterEach(() => { cleanup(); useStore.setState(INITIAL, true); });

/** RE-AIMED 2026-12-22 (RUN 2; the owner's words on the form, 23:47 to 00:01 UTC, built at 036184f634): with nothing pressed Balanced is
 *  the one chosen; the stored row said none was. */
const balancedChosen = (rows) => {
  expect(rows.filter((r) => r.name === 'Balanced').map((r) => r.pressed)).toEqual(['false']);
  return rows.map((r) => (r.name === 'Balanced' ? { ...r, pressed: 'true' } : r));
};
describe("Create, Basic: the census of the form's controls (36; 42 unfolded)", () => {
  for (const tier of ['free', 'premium']) {
    for (const mobile of [false, true]) {
      test(`${tier}, ${mobile ? 'phone' : 'desk'}: every control, its kind, name, order and choices`, () => {
        M.mobile = mobile;
        seat({ tier });
        const { container } = render(<GenerateWizard isMobile={mobile} />);
        const rows = census(container);
        // RE-AIMED (POP-UPS 8, the small list's point (5); PHONE VIEW 1, GenerateWizard.jsx: at a phone's width Designer mode is
        // not drawn, the pick of a size and the one button stay): was the same 30 and 36 rows as the desk; on the phone no row of
        // Basic's form is drawn and nothing unfolds, and the six sizes stand.
        if (mobile) {
          const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
          expect(container.querySelectorAll('select, .cr-chips').length).toBe(0);
          expect(rows.filter((r) => pressedRows(EXPECTED.folded).some((e) => same(e, r)))).toEqual([]);
          expect(rows.filter((r) => /^(Thorpe|Hamlet|Village|Town|City|Metropolis)\d/.test(r.name)).length).toBe(6);
          return;
        }
        // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): the six "Help: ..." rows left the form, so the census is the stored one less exactly those rows (36 less 6, 42 less 6); the stored file is read as it stands.
        expect(EXPECTED.folded.filter(isHelpRow).length).toBe(6);
        expect(EXPECTED.unfolded.filter(isHelpRow).length).toBe(6);
        expect(rows.length).toBe(30);
        // RE-AIMED (2026-12-22, FORM 1; the owner's words on the form, 23:47 to 00:01 UTC): the dropdowns are groups of pressed
        // choices; each stored row is held whole through `pressedRows` (the same choices, order and starting value).
        expect(rows).toEqual(balancedChosen(pressedRows(EXPECTED.folded.filter((r) => !isHelpRow(r)))));
        act(() => unfold(container));
        const open = census(container);
        expect(open.length).toBe(35);
        expect(open).toEqual(balancedChosen(pressedRows(EXPECTED.unfolded.filter((r) => !isHelpRow(r)))));
      });
    }
  }
});

describe('Create, Basic: the same filled form sends the forge the same request', () => {
  test('fill every field, press "Forge a settlement": the config handed to the forge and the call are equal', async () => {
    seat({ tier: 'premium' });
    const calls = [];
    useStore.setState({
      generateSettlement: vi.fn(async (...args) => {
        calls.push({ args: JSON.parse(JSON.stringify(args)), config: JSON.parse(JSON.stringify(useStore.getState().config)) });
        return null;
      }),
    });
    const { container, getByRole } = render(<GenerateWizard isMobile={false} />);
    act(() => {
      fireEvent.click([...container.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Mining colony'));
    });
    act(() => {
      fireEvent.change(container.querySelector('input[type="text"]'), { target: { value: 'Ashford' } });
      for (const text of FILL) choose(container, text);
    });
    await act(async () => { fireEvent.click(getByRole('button', { name: 'Forge a settlement' })); });
    expect(calls.length).toBe(1);
    // RE-AIMED (2026-12-22, FORM 1): the call also says it came from the form that shows the archetypes (`form`).
    expect(calls[0]).toEqual({ ...EXPECTED.request, args: [null, { ...EXPECTED.request.args[1], form: true }] });
  });
});

/** The label a group prints over its choices: the first child of the group's own box. */
function printedLabel(el) {
  return (el.firstElementChild?.textContent || '').replace(/\s+/g, ' ').trim();
}
/** The form's groups of choices (RE-AIMED 2026-12-22, FORM 1: they were its selects). */
const groups = (root) => [...root.querySelectorAll('[role="group"][aria-labelledby]')].filter((g) => g.querySelector('.cr-chips'));

describe('Create, Basic: every group of choices is named by the label it prints (the chair, 2026-12-08, ruling (i))', () => {
  for (const mobile of [false, true]) {
    test(`${mobile ? 'phone' : 'desk'}: no group without a name; each name is its printed label`, () => {
      M.mobile = mobile;
      seat({ tier: 'premium' });
      const { container } = render(<GenerateWizard isMobile={mobile} />);
      expect(container.querySelector('select'), 'no dropdown on the form').toBeNull();
      const sels = groups(container);
      // RE-AIMED (POP-UPS 8, point (5); PHONE VIEW 1): was 8 on the phone too; the phone draws Basic's form no more, so no select.
      expect(sels.length).toBe(mobile ? 0 : 8);
      if (mobile) return;
      const rows = sels.map((s) => ({ label: printedLabel(s), name: nameOf(s) }));
      expect(rows.map((r) => r.label)).toEqual(['Size', 'Trade route', 'Terrain', 'Cultural tradition', 'Themes', 'Age', 'Regional threat', 'Magic in the world']);
      for (const r of rows) expect(r.name, `the group under "${r.label}"`).toBe(r.label);
    });
  }
});

describe('Create, Basic: every "?" mark is spoken "Help: " + the label its field prints (the chair, 2026-12-08, ruling (ii))', () => {
  for (const mobile of [false, true]) {
    test(`${mobile ? 'phone' : 'desk'}: the seven marks`, () => {
      M.mobile = mobile;
      seat({ tier: 'premium' });
      const { container } = render(<GenerateWizard isMobile={mobile} />);
      // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): none of the marks stands beside a label: no "?" button, no control spoken "Help: ...", no tooltip; the labels they stood beside still print.
      const marks = [...container.querySelectorAll('button')].filter((b) => b.textContent.trim() === '?');
      expect(marks.length).toBe(0);
      const controls = [...container.querySelectorAll('button, [role="button"], [aria-label]')];
      expect(controls.length).toBeGreaterThan(0);
      expect(controls.filter((el) => /^Help:/.test(nameOf(el)) || /^Help:/.test(el.getAttribute('aria-label') || ''))).toEqual([]);
      expect(container.querySelector('[role="tooltip"]')).toBeNull();
      const labels = groups(container).map((s) => printedLabel(s));
      // RE-AIMED (POP-UPS 8, point (5); PHONE VIEW 1): on the phone no label of Basic's form prints (no select stands).
      if (mobile) { expect(labels).toEqual([]); return; }
      for (const label of ['Size', 'Trade route', 'Terrain', 'Cultural tradition', 'Regional threat', 'Magic in the world']) expect(labels).toContain(label);
    });
  }
});
