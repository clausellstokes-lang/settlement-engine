/** @vitest-environment jsdom */
/**
 * createBasicCensus.test.jsx: THE CENSUS OF BASIC'S CONTROLS, AND THE FORGE'S REQUEST.
 *
 * SITE-PAGE CREATE B (2026-12-08). Create's Basic form is recomposed from five stacked cards onto one working sheet.
 * A layout change must move no control: this census holds every control the form draws, in its order, with its kind,
 * its spoken name and (for a select) its choices and its starting value, for a free and a paid account, at a desk and
 * on a phone: 37 controls, and 43 with the three custom choices unfolded (part0/basic.md (ii), measured on the built
 * page by the measure seat and taken here through the real store, so the expectation is the base's own).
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
  track: vi.fn(), Funnel: {}, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

import { useStore } from '../../src/store/index.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import EXPECTED from './createBasicCensus.expected.json';

const INITIAL = useStore.getState();

/** The filled form: one choice in each select, none of them its starting value. */
const FILL = ['City (2,000–15,000)', 'Port', 'Coastal', 'Norse-inspired', 'Grim', 'Newly founded', 'Embattled Region', 'No. Historical mode'];

function seat({ tier }) {
  useStore.setState({
    ...INITIAL,
    settlement: null,
    wizardMode: 'basic',
    auth: { ...INITIAL.auth, tier, role: 'user', user: { id: 'u1' } },
  }, true);
}

/** The spoken name of a control, as assistive technology is handed it here (aria-label, a label, its text). */
function nameOf(el) {
  const aria = el.getAttribute('aria-label');
  if (aria) return aria;
  const by = el.getAttribute('aria-labelledby');
  if (by) return by.split(/\s+/).map((id) => document.getElementById(id)?.textContent.trim() || '').join(' ');
  if (el.id) {
    const lab = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    if (lab) return lab.textContent.replace(/\s+/g, ' ').trim();
  }
  const wrap = el.closest('label');
  if (wrap) return wrap.textContent.replace(/\s+/g, ' ').trim();
  if (el.tagName === 'BUTTON') return el.textContent.replace(/\s+/g, ' ').trim();
  return '';
}

/** Every control of the form, top to bottom. */
function census(root) {
  return [...root.querySelectorAll('button, input, select, textarea, a[href]')].map((el) => {
    const row = { kind: el.tagName === 'INPUT' ? `input:${el.type}` : el.tagName.toLowerCase(), name: nameOf(el) };
    if (el.tagName === 'BUTTON') {
      row.text = el.textContent.replace(/\s+/g, ' ').trim();
      if (el.hasAttribute('aria-pressed')) row.pressed = el.getAttribute('aria-pressed');
    }
    if (el.tagName === 'SELECT') {
      row.options = [...el.options].map((o) => o.textContent.trim());
      row.value = el.options[el.selectedIndex]?.textContent.trim();
    }
    if (el.tagName === 'INPUT') {
      if (el.type === 'checkbox') row.checked = el.checked;
      else row.value = el.value;
      if (el.placeholder) row.placeholder = el.placeholder;
      if (el.maxLength > 0) row.maxLength = el.maxLength;
    }
    if (el.disabled) row.disabled = true;
    return row;
  });
}

/** Choose, in the one select that offers it, the choice that prints `text` (a field's name may move; its choices may not). */
function choose(root, text) {
  const bare = (o) => o.textContent.replace(/^[○●✓]\s*/, '').trim();
  const sels = [...root.querySelectorAll('select')].filter((s) => [...s.options].some((o) => bare(o) === text));
  expect(sels.length, `exactly one select offers "${text}"`).toBe(1);
  const opt = [...sels[0].options].find((o) => bare(o) === text);
  fireEvent.change(sels[0], { target: { value: opt.value } });
}

/** Unfold the three custom choices: Size Custom, Generated themes Custom boundaries, Age Custom years. */
function unfold(root) {
  for (const text of ['Custom…', 'Custom boundaries', 'Custom years']) choose(root, text);
}

beforeEach(() => { M.mobile = false; });
afterEach(() => { cleanup(); useStore.setState(INITIAL, true); });

describe("Create, Basic: the census of the form's controls (37; 43 unfolded)", () => {
  for (const tier of ['free', 'premium']) {
    for (const mobile of [false, true]) {
      test(`${tier}, ${mobile ? 'phone' : 'desk'}: every control, its kind, name, order and choices`, () => {
        M.mobile = mobile;
        seat({ tier });
        const { container } = render(<GenerateWizard isMobile={mobile} />);
        const rows = census(container);
        expect(rows.length).toBe(37);
        expect(rows).toEqual(EXPECTED.folded);
        act(() => unfold(container));
        const open = census(container);
        expect(open.length).toBe(43);
        expect(open).toEqual(EXPECTED.unfolded);
      });
    }
  }
});

describe('Create, Basic: the same filled form sends the forge the same request', () => {
  test('fill every field, press "Forge a draft": the config handed to the forge and the call are equal', async () => {
    seat({ tier: 'premium' });
    const calls = [];
    useStore.setState({
      generateSettlement: vi.fn(async (...args) => {
        calls.push({ args: JSON.parse(JSON.stringify(args)), config: JSON.parse(JSON.stringify(useStore.getState().config)) });
        return null;
      }),
    });
    const { container, getByText } = render(<GenerateWizard isMobile={false} />);
    act(() => {
      fireEvent.click([...container.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Mining Colony'));
    });
    act(() => {
      fireEvent.change(container.querySelector('input[type="text"]'), { target: { value: 'Ashford' } });
      for (const text of FILL) choose(container, text);
    });
    await act(async () => { fireEvent.click(getByText('Forge a draft')); });
    expect(calls.length).toBe(1);
    expect(calls[0]).toEqual(EXPECTED.request);
  });
});

/** The label a field prints over its control: the first child of the field's own box (Lbl's text, its "?" mark aside). */
function printedLabel(el) {
  const head = el.parentElement?.firstElementChild;
  if (!head || head === el) return '';
  const span = head.querySelector(':scope > span');
  return (span || head).textContent.replace(/\s+/g, ' ').trim();
}

describe('Create, Basic: every select is named by the label it prints (the chair, 2026-12-08, ruling (i))', () => {
  for (const mobile of [false, true]) {
    test(`${mobile ? 'phone' : 'desk'}: no select without a name; each name is its printed label`, () => {
      M.mobile = mobile;
      seat({ tier: 'premium' });
      const { container } = render(<GenerateWizard isMobile={mobile} />);
      const sels = [...container.querySelectorAll('select')];
      expect(sels.length).toBe(8);
      const rows = sels.map((s) => ({ label: printedLabel(s).replace(/\?$/, ''), name: nameOf(s) }));
      expect(rows.map((r) => r.label)).toEqual(['Size', 'Trade Route', 'Terrain', 'Cultural tradition', 'Generated themes', 'Age', 'Regional Threat', 'Magic in the World']);
      for (const r of rows) expect(r.name, `the select under "${r.label}"`).toBe(r.label);
    });
  }
});

describe('Create, Basic: every "?" mark is spoken "Help: " + the label its field prints (the chair, 2026-12-08, ruling (ii))', () => {
  for (const mobile of [false, true]) {
    test(`${mobile ? 'phone' : 'desk'}: the seven marks`, () => {
      M.mobile = mobile;
      seat({ tier: 'premium' });
      const { container } = render(<GenerateWizard isMobile={mobile} />);
      const marks = [...container.querySelectorAll('button')].filter((b) => b.textContent.trim() === '?');
      expect(marks.length).toBe(7);
      const rows = marks.map((b) => ({ name: nameOf(b), label: b.parentElement.parentElement.querySelector(':scope > span').textContent.trim() }));
      expect(rows.map((r) => r.label)).toEqual(['Size', 'Trade Route', 'Terrain', 'Cultural tradition', 'Age', 'Regional Threat', 'Magic in the World?']);
      for (const r of rows) expect(r.name).toBe(`Help: ${r.label}`);
    });
  }
});
