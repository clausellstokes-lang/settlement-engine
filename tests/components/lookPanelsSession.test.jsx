/** @vitest-environment jsdom */
/**
 * LOOK PANELS B 4, part 5: THE SESSION'S SCREEN IN THE NEW LOOK (the guard of its mount, one describe a block).
 *
 * The owner's order of 2026-12-14 ("get rid of the old look now in favor for the new look on all surfaces"); the look's
 * laws: no filled box, no rounded corner, no shadow, no icon that is not a logo, no new colour. The session's screen
 * (`session/SessionMode.jsx`), which only a maker opens from a saved page, is drawn as a page of the kit (`lk-page`), its
 * few rules in the lane's sheet (`src/styles/organicEditStack.css`). Every word, press and section address is kept; the
 * faith block (`FaithSection.jsx`) is another lane's and is only mounted here.
 */
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = {};
  function useStore(selector) { return selector ? selector(data) : data; }
  useStore.__set = (next) => Object.assign(data, next);
  useStore.__reset = () => {
    for (const k of Object.keys(data)) delete data[k];
    Object.assign(data, {
      auth: { tier: 'anon' }, isElevated: () => false, setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
      phase: 'canon', systemState: null, eventLog: [], campaigns: [], savedSettlements: [],
    });
  };
  useStore.getState = () => data; useStore.setState = () => {}; useStore.subscribe = () => () => {};
  return { useStore, default: useStore };
});

// The DM's rites are listed only where the dossier's own helper shows them; a town marked `__rites` hands the helper's
// answer straight (the helper itself is pinned by tests/components/sessionModeCustomRites.test.jsx).
vi.mock('../../src/domain/traditions/shownTraditions.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, shownTraditionsOf: (s, c) => (s && s.__rites ? { preview: true, recs: s.__rites } : real.shownTraditionsOf(s, c)) };
});

import { useStore } from '../../src/store/index.js';
import SessionMode from '../../src/components/session/SessionMode.jsx';
import TonightSheet from '../../src/components/TonightSheet.jsx';

beforeEach(() => useStore.__reset());
afterEach(cleanup);

/** A drawn box: an inline fill, an edge, a rounded corner or a shadow. */
function boxedInline(/** @type {Element} */ root) {
  return [root, ...root.querySelectorAll('*')].filter((n) => {
    const s = /** @type {HTMLElement} */ (n).style;
    if (!s) return false;
    return (s.background && s.background !== 'none') || (s.backgroundColor && s.backgroundColor !== 'transparent')
      || (s.border && !/^(none|0(px)?( none)?)$/.test(s.border)) || s.borderLeft || s.borderRadius || s.boxShadow;
  });
}
const RAW_HEX = /#[0-9a-f]{3,8}\b/i;
const town = (over = {}) => ({
  id: 's_ab12cd34ef567890', name: 'Emberhold', tier: 'town', population: 2400,
  npcs: [{ name: 'Serah Voss', role: 'Captain of the Watch', power: 85 }],
  ...over,
});

describe('the session screen\'s frame (SessionMode.jsx: the dialog, its head, its close and its rail) in the new look', () => {
  test('the dialog is a page of the kit, its name and particulars the kit\'s sheet head, the words as before', () => {
    render(<SessionMode settlement={town()} saveId="11" onClose={() => {}} />);
    const dialog = screen.getByRole('dialog', { name: 'Session mode: Emberhold' });
    expect(dialog.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    expect(dialog.classList.contains('oc-surface'), 'the page\'s inks').toBe(true);
    const head = dialog.querySelector('header.lk-head');
    expect(head, 'the kit\'s sheet head').not.toBeNull();
    expect(head.querySelector('h1.lk-head__name').textContent).toBe('Emberhold');
    expect(head.querySelector('.lk-head__formula').textContent).toBe('Town · population 2,400 · Canon');
    // The frame is all of the dialog outside the content column (whose blocks are judged block by block below).
    const column = dialog.querySelector('.lk-session__column');
    expect(column, 'the content column').not.toBeNull();
    const frame = boxedInline(dialog).filter((n) => !column.contains(n));
    expect(frame.map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    const frameHtml = [dialog, ...dialog.querySelectorAll('*')].filter((n) => !column.contains(n))
      .map((n) => n.getAttribute('style') || '').join(' ');
    expect(RAW_HEX.test(frameHtml), 'no raw colour').toBe(false);
    expect(head.querySelectorAll('svg').length, 'no icon').toBe(0);
  });

  test('the close prints a plain word and keeps its spoken name and its press', () => {
    const onClose = vi.fn();
    render(<SessionMode settlement={town()} saveId="11" onClose={onClose} />);
    const close = screen.getByRole('button', { name: 'Close session mode' });
    expect(close.textContent).toBe('Close');
    expect(close.classList.contains('lk-verb'), 'a verb of the kit').toBe(true);
    // anchored: two lines above pin the close's whole words as 'Close', so the cross's absence is not vacuous
    expect(close.textContent).not.toContain('×');
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('the rail is the kit\'s verbs on the house\'s button, each keeping its words and its address', () => {
    render(<SessionMode settlement={town()} saveId="11" onClose={() => {}} />);
    const nav = screen.getByRole('navigation', { name: 'Session sections' });
    const verbs = [...nav.querySelectorAll('button')];
    expect(verbs.length).toBeGreaterThan(0);
    for (const v of verbs) {
      expect(v.classList.contains('lk-verb'), v.textContent).toBe(true);
      expect(v.classList.contains('sf-btn'), 'the house\'s button').toBe(true);
    }
    expect(verbs.map((v) => v.textContent)).toContain('NPCs');
    const target = document.getElementById('sf-session-npcs');
    target.scrollIntoView = vi.fn();
    fireEvent.click(verbs.find((v) => v.textContent === 'NPCs'));
    expect(target.scrollIntoView).toHaveBeenCalledTimes(1);
  });
});

describe('the session screen\'s Tonight block (the one Tonight sheet, handed the page\'s inks) in the new look', () => {
  test('the shared sheet draws in the page\'s own inks: no raw colour, no white ground; its words as before', () => {
    const { container } = render(<SessionMode settlement={town({ pressureSentence: 'The granaries are watched day and night.' })}
      saveId="11" onClose={() => {}} />);
    const sheet = container.querySelector('#sf-session-tonight [data-tonight-sheet]');
    expect(sheet, 'the one Tonight sheet').not.toBeNull();
    const styles = [sheet, ...sheet.querySelectorAll('*')].map((n) => n.getAttribute('style') || '').join(' ');
    expect(RAW_HEX.test(styles), 'no raw colour').toBe(false);
    expect(/rgb\(255, 255, 255\)|#fff\b|white/i.test(styles), 'no white ground').toBe(false);
    expect(styles).toContain('var(--_');
    expect(sheet.textContent).toContain('The granaries are watched day and night.');
  });
});

describe('the session screen\'s state block (and the faith section\'s own head and line) in the new look', () => {
  const judge = (section) => {
    expect(boxedInline(section).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    const styles = [section, ...section.querySelectorAll('*')].map((n) => n.getAttribute('style') || '').join(' ');
    expect(RAW_HEX.test(styles), 'no raw colour').toBe(false);
    expect(section.querySelectorAll('svg').length, 'no icon').toBe(0);
  };
  test('a section head the list reads; each dimension a ruled row with the kit\'s rating word; each event a line', () => {
    useStore.__set({
      systemState: {
        resilience: { value: 62, band: 'Stable' }, volatility: { value: 40, band: 'Strained' },
        externalThreat: { value: 20, band: 'Stable' }, resourcePressure: { value: 75, band: 'Critical' },
      },
      eventLog: [{ event: { description: 'The granary burned' }, narrativeSummary: 'smoke over the square' }],
    });
    const { container } = render(<SessionMode settlement={town()} saveId="11" onClose={() => {}} />);
    const section = container.querySelector('#sf-session-state');
    expect(section.querySelector('h2.lk-sechead__text').textContent).toBe('Settlement state');
    const words = [...section.querySelectorAll('.lk-rating__word')].map((n) => n.textContent);
    expect(words).toEqual(['Stable', 'Strained', 'Stable', 'Critical']);
    expect(section.textContent).toContain('Resources');
    expect(section.textContent).toContain('The granary burned: smoke over the square');
    judge(section);
  });
  test('a premium, deity-free town with a house of worship: the faith line under the kit\'s section head', () => {
    useStore.__set({ auth: { tier: 'premium' } });
    const { container } = render(<SessionMode settlement={town({ config: {}, institutions: [{ name: 'Parish church', category: 'Religious' }] })}
      saveId="11" onClose={() => {}} />);
    const section = container.querySelector('#sf-session-faith');
    expect(section.querySelector('h2.lk-sechead__text').textContent).toBe('Faith');
    expect(section.querySelector('[data-testid="faith-line"]').textContent).toMatch(/house of worship/i);
    judge(section);
  });
});

describe('the session screen\'s war block in the new look', () => {
  test('a section head the list reads; each row a ruled line, its label in the ink of its class; the words as before', () => {
    useStore.__set({
      campaigns: [{ settlementIds: ['11', '22'], worldState: { canonizedAt: '2026-01-01', tick: 8,
        occupations: { 11: { occupierId: '22', state: 'contested', resistance: 0.5 } } } }],
      savedSettlements: [{ id: '11', name: 'Emberhold' }, { id: '22', name: 'Ironhold' }],
    });
    const { container } = render(<SessionMode settlement={town()} saveId="11" onClose={() => {}} />);
    const section = container.querySelector('#sf-session-war');
    expect(section.querySelector('h2.lk-sechead__text').textContent).toBe('The war right now');
    const label = section.querySelector('.lk-session-war__label');
    expect(label.textContent).toBe('Occupied.');
    expect(label.classList.contains('is-grave'), 'a grave row in the rubric ink').toBe(true);
    expect(section.textContent).toContain('Held by Ironhold.');
    expect(boxedInline(section).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    const styles = [section, ...section.querySelectorAll('*')].map((n) => n.getAttribute('style') || '').join(' ');
    expect(RAW_HEX.test(styles), 'no raw colour').toBe(false);
  });
});

describe('the session screen\'s list of the DM\'s rites in the new look', () => {
  test('a section head the list reads; each rite an entry of the kit with its name, chip and epithet; no box', () => {
    const rites = [
      { id: 't1', custom: true, name: 'The Salt Vigil', expression: { epithet: 'kept since the first tide turned' } },
      { id: 't2', custom: true, name: 'Lantern Night' },
    ];
    const { container } = render(<SessionMode settlement={town({ __rites: rites })} saveId="11" onClose={() => {}} />);
    const section = container.querySelector('#sf-session-traditions');
    expect(section.querySelector('h2.lk-sechead__text').textContent).toBe(section.getAttribute('aria-label'));
    const items = [...section.querySelectorAll('[data-testid="session-dm-rite"]')];
    expect(items.every((n) => n.classList.contains('lk-entry')), 'entries of the kit').toBe(true);
    expect(items.map((n) => n.querySelector('[data-testid="session-dm-rite-name"]').textContent)).toEqual(['The Salt Vigil', 'Lantern Night']);
    expect(items[0].textContent).toContain('kept since the first tide turned');
    expect(boxedInline(section).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    const styles = [section, ...section.querySelectorAll('*')].map((n) => n.getAttribute('style') || '').join(' ');
    expect(RAW_HEX.test(styles), 'no raw colour').toBe(false);
  });
});

describe('the session screen\'s people in the new look', () => {
  test('a section head the list reads; each person an entry of the kit; every word as before, the tell never printed', () => {
    const npcs = [
      { name: 'Serah Voss', role: 'Captain of the Watch', power: 85,
        personality: { dominant: 'iron-spined', tell: 'taps her scabbard when lying' },
        goal: { short: 'hold the wall at any cost' }, secret: { what: 'owes a debt to smugglers' } },
      { name: 'Old Tam', role: 'Innkeep', power: 20 },
    ];
    const { container } = render(<SessionMode settlement={town({ npcs })} saveId="11" onClose={() => {}} />);
    const section = container.querySelector('#sf-session-npcs');
    expect(section.querySelector('h2.lk-sechead__text').textContent).toBe('The people at the table\'s elbow');
    const entries = [...section.querySelectorAll('.lk-entry')];
    expect(entries.length).toBeGreaterThan(0);
    const serah = entries.find((e) => e.querySelector('.lk-entry__name').textContent === 'Serah Voss');
    expect(serah.querySelector('.lk-entry__parts').textContent).toBe('PWR 85');
    expect(serah.textContent).toContain('iron-spined');
    expect(serah.textContent).toContain('Wants hold the wall at any cost');
    expect(serah.textContent).toContain('SECRET owes a debt to smugglers');
    expect(serah.textContent.includes('taps her scabbard'), 'the tell printed').toBe(false);
    expect(boxedInline(section).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    const styles = [section, ...section.querySelectorAll('*')].map((n) => n.getAttribute('style') || '').join(' ');
    expect(RAW_HEX.test(styles), 'no raw colour').toBe(false);
  });
});

describe('the session screen\'s threads to pull in the new look', () => {
  test('a section head; each hook an entry of the kit, its source the name, its category the clerk\'s word; no box', () => {
    // The Tonight sheet takes the first hooks and this list prints the rest, so the town holds more than the sheet takes.
    const people = ['Sita Goswami', 'Zhong Wu', 'Mara Vell', 'Oswin Hale', 'Ilse Brand', 'Tomas Reed', 'Anke Holt', 'Bram Oster', 'Cato Lund', 'Dilys Penn', 'Edda Roth', 'Finn Arlo']; // twelve: the maker's own sheet takes up to eight hooks now (TONIGHT T4, 2026-12-25)
    const npcs = people.map((name, i) => ({ name, role: 'Mayor', power: 10, plotHooks: [`Hook ${i + 1} of ${name}, who will not say why.`] }));
    const { container } = render(<SessionMode settlement={town({ npcs })} saveId="11" onClose={() => {}} />);
    const section = container.querySelector('#sf-session-hooks');
    expect(section, 'the hooks rendered').not.toBeNull();
    expect(section.querySelector('h2.lk-sechead__text').textContent).toBe('Threads to pull');
    const entries = [...section.querySelectorAll('.lk-entry')];
    expect(entries.length).toBeGreaterThan(0);
    const names = entries.map((e) => e.querySelector('.lk-entry__name').textContent);
    expect(names.every((n) => people.includes(n)), 'each hook\'s source, its own spelling').toBe(true);
    expect(entries.every((e) => e.querySelector('.lk-word')), 'each category the clerk\'s word').toBe(true);
    expect(entries.every((e) => /^Hook \d+ of /.test(e.querySelector('.lk-entry__desc').textContent)), 'the hook\'s words').toBe(true);
    expect(boxedInline(section).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    const styles = [section, ...section.querySelectorAll('*')].map((n) => n.getAttribute('style') || '').join(' ');
    expect(RAW_HEX.test(styles), 'no raw colour').toBe(false);
  });
});

// THE ONE TONIGHT SHEET'S OWN FORM (5.8, the chair's ruling T-52 point 2 (w)): the form is handed by the mount. The
// session's screen hands the kit's form (no edged box, no stripe: the kit's eyebrow and hairline); the sheet's default
// is today's form, which the Table View carries and which does not move.
const SHEET = {
  opening: 'The granaries are watched day and night.', crisis: { count: 1 }, pressure: 'The hall has met twice.',
  tensions: [{ name: 'Crime wave', text: 'Crime is rising.', sides: ['Military', 'the criminal network'] }], // the tensions' block (TONIGHT T1, 2026-12-25)
  people: [{ name: 'Serah Voss', role: 'Captain of the Watch', why: 'seat', line: 'hold the wall at any cost' }],
  facts: [{ id: 'f1', label: 'Food.', text: 'Stores for a month.' }],
  hooks: [{ text: 'The caravans have stopped.', source: 'Trade route' }],
};
const NIGHT = { ink: '#f4e4bc', body: '#d8c8a0', faint: '#9c8068', rule: '#3a2f18', card: '#1b1408', alarm: '#d04020', accent: '#d08020' };

describe('the one Tonight sheet\'s own form, handed by the mount', () => {
  test('the session\'s screen hands the kit\'s form: no edged box, no stripe, the kit\'s eyebrows; the words as before', () => {
    const { container } = render(<SessionMode settlement={town({ pressureSentence: 'The granaries are watched day and night.' })}
      saveId="11" onClose={() => {}} />);
    const sheet = container.querySelector('#sf-session-tonight [data-tonight-sheet]');
    expect(sheet.textContent).toContain('The granaries are watched day and night.');
    expect(boxedInline(sheet).map((n) => n.outerHTML.slice(0, 80)), 'no edged box, no stripe').toEqual([]);
    // jsdom drops a shorthand whose colour is a var(), so the style attributes are read as written too.
    const styles = [sheet, ...sheet.querySelectorAll('*')].map((n) => n.getAttribute('style') || '').join(' ');
    expect(/border|box-shadow|background: (?!transparent)/.test(styles), 'no edge, no stripe, no ground').toBe(false);
    const eyebrows = [...sheet.querySelectorAll('.oc-eyebrow')];
    expect(eyebrows.length, 'the kit\'s eyebrow').toBeGreaterThan(0);
  });

  test('the kit\'s form draws every block (the crisis, what is urgent, the people, the facts, the hooks) with no box, edge or stripe', () => {
    const { container } = render(<TonightSheet sheet={SHEET} palette={NIGHT} form="kit" />);
    const sheet = container.querySelector('[data-tonight-sheet]');
    expect(sheet.textContent).toContain('The caravans have stopped.');
    expect(sheet.textContent).toContain('Crime waveCrime is rising.Sides Military · the criminal network');
    expect(boxedInline(sheet).map((n) => n.outerHTML.slice(0, 80)), 'no edged box, no stripe').toEqual([]);
    const styles = [sheet, ...sheet.querySelectorAll('*')].map((n) => n.getAttribute('style') || '').join(' ');
    expect(/border|box-shadow|background/.test(styles), 'no edge, no stripe, no ground').toBe(false);
    expect(sheet.querySelectorAll('.lk-tonight__ruled').length, 'each block ruled by the kit\'s hairline').toBe(4); // the crisis, what is urgent, the person, the hook
    expect(sheet.querySelectorAll('.oc-eyebrow').length, 'the kit\'s eyebrow over each block').toBe(5);
  });

  test('the kit\'s form keeps every word, part for part, of today\'s form', () => {
    const kit = render(<TonightSheet sheet={SHEET} palette={NIGHT} form="kit" />).container.textContent;
    cleanup();
    const today = render(<TonightSheet sheet={SHEET} palette={NIGHT} />).container.textContent;
    expect(kit).toBe(today);
    expect(today).toContain('Serah Voss');
  });

  test('the default is today\'s form, which the Table View carries: its edged boxes and stripe as before', () => {
    const { container } = render(<TonightSheet sheet={SHEET} palette={NIGHT} />);
    const sheet = container.querySelector('[data-tonight-sheet]');
    expect(sheet.querySelector('.oc-eyebrow'), 'no eyebrow of the kit in today\'s form').toBeNull();
    const styles = [...sheet.querySelectorAll('*')].map((n) => n.getAttribute('style') || '').join(' ');
    expect(styles).toContain('border-style: solid; border-color: rgb(58, 47, 24) rgb(58, 47, 24) rgb(58, 47, 24) rgb(208, 64, 32)');
    expect(styles).toContain('border-left: 2px solid rgb(58, 47, 24)');
    expect(styles).toContain('border: 1px solid rgb(58, 47, 24)');
    expect(styles).toContain('background: rgb(27, 20, 8)');
  });
});
