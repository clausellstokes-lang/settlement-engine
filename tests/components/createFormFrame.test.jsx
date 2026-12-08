/** @vitest-environment jsdom */
/**
 * createFormFrame.test.jsx: THE FRAME BOTH OF CREATE'S FORMS SHARE, ON THE GRAMMAR'S SHEET (SITE-PAGE CREATE C, 2026-12-08).
 *
 * What a visitor is promised on Basic and on Advanced, before a settlement is made: the page's root is the grammar's
 * (`.sg` > `.sg-sheet`, the working width), and the ground lists the form on the wash (so the sheet stands on paper,
 * never on the bare painting: the owner's 2026-11-10 complaint); the mode line is the sheet's first line (the crumb,
 * then the two modes in the one group "Generation mode"); the head is the grammar's (one h1, its deck); the one gold
 * action stands in the grammar's actions and the line under it in the page's two-voice line; the old plate under the
 * head is gone. The first screen and a made settlement keep today's ground. Red at the base (the column was a PAGE_MAX
 * box of stacked cards); green on the tip.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const M = vi.hoisted(() => ({ mobile: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => M.mobile, getIsMobile: () => M.mobile }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

import { useStore } from '../../src/store/index.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import { resolveViewBackground } from '../../src/config/pageBackgrounds.js';

const INITIAL = useStore.getState();
afterEach(() => { cleanup(); useStore.setState(INITIAL, true); M.mobile = false; });

function seat(mode) {
  useStore.setState({
    ...INITIAL, settlement: null, wizardMode: mode,
    auth: { ...INITIAL.auth, tier: 'premium', role: 'user', user: { id: 'u1' } },
  }, true);
}

describe('Create\'s two forms stand on the grammar\'s working sheet, on the wash', () => {
  for (const mode of ['basic', 'advanced']) {
    for (const mobile of [false, true]) {
      test(`${mode}, ${mobile ? 'phone' : 'desk'}`, () => {
        M.mobile = mobile;
        seat(mode);
        const { container } = render(<GenerateWizard isMobile={mobile} />);
        const root = container.firstElementChild;
        expect(root.classList.contains('sg'), 'the page\'s root is the grammar\'s').toBe(true);
        const sheet = root.querySelector(':scope > .sg-sheet');
        expect(sheet, 'one working sheet').not.toBeNull();
        expect(sheet.classList.contains('sg-sheet--reading')).toBe(false);
        // the ground: this form's page is listed on the wash, the working width, Create's outline
        const g = resolveViewBackground({ view: 'generate', wizardMode: mode });
        expect([g.ground, g.washName, g.width]).toEqual(['wash', 'create', 'working']);
        // the mode line is the sheet's first line
        const modes = sheet.firstElementChild;
        expect(modes.classList.contains('cr-modes')).toBe(true);
        expect(modes.querySelector('button[aria-label="Create, change mode"]')).not.toBeNull();
        const group = modes.querySelector('[role="group"][aria-label="Generation mode"]');
        expect([...group.querySelectorAll('button')].map((b) => [b.textContent, b.getAttribute('aria-pressed')]))
          .toEqual([['Basic', String(mode === 'basic')], ['Advanced', String(mode === 'advanced')]]);
        // the head: one h1, the grammar's, with its deck
        const h1s = container.querySelectorAll('h1');
        expect(h1s.length).toBe(1);
        expect(h1s[0].parentElement.classList.contains('sg-head')).toBe(true);
        expect(h1s[0].textContent).toBe('Forge a settlement');
        expect(h1s[0].parentElement.querySelector('.sg-deck')).not.toBeNull();
        expect(container.querySelector('[data-testid="create-intro-plate"]'), 'the plate under the head is gone').toBeNull();
        // the one gold action and the line under it
        const forge = [...sheet.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Forge a draft');
        expect(forge.parentElement.classList.contains('sg-actions')).toBe(true);
        expect(forge.parentElement.nextElementSibling.classList.contains('cr-after')).toBe(true);
      });
    }
  }

  for (const mobile of [false, true]) {
    test(`basic, ${mobile ? 'phone' : 'desk'}: Character is a section of the sheet, its chips on the paper`, () => {
      M.mobile = mobile;
      seat('basic');
      const { container, getByText } = render(<GenerateWizard isMobile={mobile} />);
      const h2 = [...container.querySelectorAll('h2')].find((h) => h.textContent === 'Character');
      expect(h2, 'Character is the grammar\'s h2').toBeTruthy();
      expect(h2.parentElement.matches('.sg-sheet section.cr-section')).toBe(true);
      const sheet = container.querySelector('.sg-sheet');
      for (const name of ['Balanced', 'Mining Colony', 'Safe Province Capital']) {
        let el = getByText(name, { exact: false }).closest('button').parentElement;
        while (el && el !== sheet) {
          expect(el.style.background || el.style.backgroundColor, `no fill between "${name}" and the sheet`).toBe('');
          expect(el.style.border, `no box between "${name}" and the sheet`).toMatch(/^(0px)?$/);
          el = el.parentElement;
        }
      }
    });
  }

  test('the first screen and a made settlement keep today\'s ground', () => {
    expect(resolveViewBackground({ view: 'generate', wizardMode: null }).ground).toBe('today');
    expect(resolveViewBackground({ view: 'generate', wizardMode: 'basic', settlement: { name: 'x' } }).ground).toBe('today');
  });
});
