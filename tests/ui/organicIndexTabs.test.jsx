/** @vitest-environment jsdom */
/**
 * organicIndexTabs.test.jsx: THE KIT'S TABS CAN CARRY A SELECTION (LOOK LEDGER 3, unit K2; the measure in the look's
 * STATE sets the live strips beside the kit's: `DossierGroupTabStrip.jsx`, `DossierTabStrip.jsx`, `MobileTabStrip.jsx`).
 * The form, as ruled: handed addresses, `IndexTabs` draws today's anchors to the byte; handed a selection and its handler,
 * it gives a keyboard and a screen reader what the live strips give them. One arm a behaviour:
 *   (1) handed addresses, today's markup exactly;
 *   (2) the roles and names: each row a tablist named as the live one ("Dossier sections", "Dossier tabs"), each tab a
 *       real button with role tab and its label;
 *   (3) the states and relations: aria-selected; the live ids (`sf-group-{id}`, `sf-tab-{id}`) and the sub-tab's
 *       aria-controls (`sf-panel-{id}`); a roving tabIndex (the selected tab 0, the rest -1);
 *   (4) a press calls the row's handler with the tab's id;
 *   (5) the keys: Right and Down the next, Left and Up the previous, both wrapping; Home and End; the default prevented;
 *       the handler called with the new id, and focus moved to it on the next frame; any other key left alone;
 *   (6) the tones: launch and crisis drawn by the kit's own classes, by `tone` or as today; they change no behaviour;
 *   (7) the same drawing: the sheet undoes every mark a button draws of its own, before the tabs' own rules;
 *   (8) the selected sub-tab is brought into view in its row when the selection changes, by the row's own sideways
 *       scroll alone (re-aimed by LOOK CHROME 2, T-34 point 3: it read the platform's call into view, which moved the window).
 */
import React from 'react';
import { describe, it, expect, afterEach, vi, beforeEach } from 'vitest';
import { render, cleanup, fireEvent, act } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { IndexTabs } from '../../src/components/organic/Devices.jsx';

const GROUPS = [{ id: 'summary', label: 'Summary' }, { id: 'systems', label: 'Systems' }, { id: 'world', label: 'World' }];
const TABS = [{ id: 'overview', label: 'Overview' }, { id: 'crisis', label: 'Crisis', tone: 'crisis' }, { id: 'rumors', label: 'Rumors & News', tone: 'launch' }];
let frames;
beforeEach(() => { frames = []; vi.stubGlobal('requestAnimationFrame', (f) => { frames.push(f); return frames.length; }); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const flush = () => { const f = frames; frames = []; f.forEach((x) => x()); };
const css = readFileSync(resolve(process.cwd(), 'src/styles/organicDevices.css'), 'utf-8');
const sel = (props = {}) => (
  <IndexTabs groups={GROUPS} active="summary" tabs={TABS} activeTab="overview" onGroup={() => {}} onTab={() => {}} {...props} />
);

describe('the kit\'s tabs (unit K2)', () => {
  it('(1) handed addresses, today\'s markup exactly', () => {
    const out = renderToStaticMarkup(<IndexTabs groups={GROUPS.slice(0, 2)} active="summary" tabs={[{ id: 'overview', label: 'Overview' }, { id: 'crisis', label: 'Crisis', crisis: true }, { id: 'war', label: 'War' }]} activeTab="overview" launch={['war']} />);
    expect(out).toBe('<nav class="lk-tabs" aria-label="Dossier sections"><div class="lk-tabs__groups" role="tablist">'
      + '<a role="tab" aria-selected="true" class="lk-tabs__group is-on" href="#summary">Summary</a>'
      + '<a role="tab" aria-selected="false" class="lk-tabs__group" href="#systems">Systems</a></div>'
      + '<div data-blot-set="true" class="lk-tabs__subs" role="tablist">' // RE-AIMED (BLOT 1): the row is marked as a set of choices
      + '<a role="tab" aria-selected="true" class="lk-tabs__sub is-on" href="#overview">Overview</a>'
      + '<a role="tab" aria-selected="false" class="lk-tabs__sub is-crisis" href="#crisis">Crisis</a>'
      + '<a role="tab" aria-selected="false" class="lk-tabs__sub is-launch" href="#war">War</a></div></nav>');
  });

  it('(2) each row a tablist named as the live one; each tab a real button with role tab', () => {
    const { container } = render(sel());
    const [g, s] = container.querySelectorAll('[role="tablist"]');
    expect(g.getAttribute('aria-label')).toBe('Dossier sections');
    expect(s.getAttribute('aria-label')).toBe('Dossier pages');
    for (const t of container.querySelectorAll('[role="tab"]')) {
      expect(t.tagName).toBe('BUTTON');
      expect(t.getAttribute('type')).toBe('button');
      expect(t.hasAttribute('href')).toBe(false);
      expect(t.hasAttribute('style'), 'no inline mark of its own').toBe(false);
    }
    expect([...g.querySelectorAll('[role="tab"]')].map((t) => t.textContent)).toEqual(['Summary', 'Systems', 'World']);
    expect([...s.querySelectorAll('[role="tab"]')].map((t) => t.textContent)).toEqual(['Overview', 'Crisis', 'Rumors & News']);
    expect(container.querySelector('a')).toBeNull();
  });

  it('(3) selected, the live ids and relations, a roving tabIndex', () => {
    const { container } = render(sel({ active: 'systems', activeTab: 'crisis' }));
    const id = (x) => container.querySelector(`#${x}`);
    expect(id('sf-group-systems').getAttribute('aria-selected')).toBe('true');
    expect(id('sf-group-summary').getAttribute('aria-selected')).toBe('false');
    expect(id('sf-group-systems').tabIndex).toBe(0);
    expect(id('sf-group-summary').tabIndex).toBe(-1);
    expect(id('sf-group-summary').hasAttribute('aria-controls')).toBe(false);
    expect(id('sf-tab-crisis').getAttribute('aria-selected')).toBe('true');
    expect(id('sf-tab-crisis').tabIndex).toBe(0);
    expect(id('sf-tab-overview').tabIndex).toBe(-1);
    expect(id('sf-tab-overview').getAttribute('aria-controls')).toBe('sf-panel-overview');
    const own = render(<IndexTabs groups={GROUPS} active="summary" tabs={TABS} activeTab="overview" onTab={() => {}} idPrefix="pv" />);
    expect(own.container.querySelector('#pv-tab-rumors')?.getAttribute('aria-controls')).toBe('pv-panel-rumors');
  });

  it('(4) a press calls the row\'s handler with the tab\'s id', () => {
    const onGroup = vi.fn(); const onTab = vi.fn();
    const { container } = render(sel({ onGroup, onTab }));
    fireEvent.click(container.querySelector('#sf-group-world'));
    fireEvent.click(container.querySelector('#sf-tab-rumors'));
    expect(onGroup).toHaveBeenCalledWith('world');
    expect(onTab).toHaveBeenCalledWith('rumors');
    expect(onGroup).toHaveBeenCalledTimes(1);
    expect(onTab).toHaveBeenCalledTimes(1);
  });

  it('(5) the keys: arrows wrap, Home and End; the handler called and focus moved on the next frame', () => {
    const onTab = vi.fn(); const onGroup = vi.fn();
    const { container } = render(sel({ onTab, onGroup }));
    const [g, s] = container.querySelectorAll('[role="tablist"]');
    const press = (list, key) => { const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }); act(() => { list.querySelector('[aria-selected="true"]').dispatchEvent(ev); }); return ev.defaultPrevented; };
    expect(press(s, 'ArrowRight')).toBe(true); expect(onTab).toHaveBeenLastCalledWith('crisis');
    expect(press(s, 'ArrowDown')).toBe(true); expect(onTab).toHaveBeenLastCalledWith('crisis');
    expect(press(s, 'ArrowLeft')).toBe(true); expect(onTab).toHaveBeenLastCalledWith('rumors');
    expect(press(s, 'ArrowUp')).toBe(true); expect(onTab).toHaveBeenLastCalledWith('rumors');
    expect(press(s, 'End')).toBe(true); expect(onTab).toHaveBeenLastCalledWith('rumors');
    expect(press(s, 'Home')).toBe(true); expect(onTab).toHaveBeenLastCalledWith('overview');
    const calls = onTab.mock.calls.length;
    expect(press(s, 'a')).toBe(false);
    expect(onTab.mock.calls.length, 'another key is left alone').toBe(calls);
    expect(press(g, 'ArrowLeft')).toBe(true); expect(onGroup).toHaveBeenLastCalledWith('world');
    flush();
    expect(document.activeElement).toBe(container.querySelector('#sf-group-world'));
    press(s, 'End'); flush();
    expect(document.activeElement).toBe(container.querySelector('#sf-tab-rumors'));
  });

  it('(6) the tones are the kit\'s classes, by tone or as today, and change no behaviour', () => {
    const onTab = vi.fn();
    const { container } = render(sel({ onTab, launch: ['overview'] }));
    expect(container.querySelector('#sf-tab-crisis').classList.contains('is-crisis')).toBe(true);
    expect(container.querySelector('#sf-tab-rumors').classList.contains('is-launch')).toBe(true);
    expect(container.querySelector('#sf-tab-overview').classList.contains('is-launch')).toBe(true);
    for (const id of ['crisis', 'rumors']) {
      const t = container.querySelector(`#sf-tab-${id}`);
      expect(t.disabled).toBe(false);
      expect(t.hasAttribute('aria-disabled')).toBe(false);
      fireEvent.click(t);
      expect(onTab).toHaveBeenLastCalledWith(id);
    }
  });

  it('(7) the same drawing: the button\'s own marks undone before the tabs\' own rules', () => {
    const at = (s) => css.indexOf(`${s} {`);
    const r = css.slice(at('.lk-tabs__tab--act') + 20, css.indexOf('}', at('.lk-tabs__tab--act')));
    for (const d of ['margin: 0', 'padding: 0', 'border: 0', 'background: none', 'appearance: none', 'box-sizing: content-box', 'cursor: pointer']) expect(r, d).toContain(d);
    expect(at('.lk-tabs__tab--act')).toBeGreaterThan(0);
    expect(at('.lk-tabs__tab--act'), 'before the group\'s drawing').toBeLessThan(at('.lk-tabs__group'));
    // CURES LOOK 2, unit (27) (the owner, 2026-12-16): the crisis tab is drawn as its siblings, so no rule of the sheet names it
    // (no ground, no blot, no red word, no hover ground of its own); the house's hover fill is kept off it by the rule above.
    // anchored: the same css is asserted on the next line to hold the act tab's hover rule
    expect(css).not.toMatch(/\.is-crisis\b[^{]*\{/);
    expect(css).toMatch(/\.lk-tabs__tab--act\.sf-btn:hover:not\(:disabled\) \{ background-color: transparent; \}/);
  });

  it('(8) the selected sub-tab is brought into view in its row when the selection changes', () => {
    // By the row's own sideways scroll alone (LOOK CHROME 2, T-34 point 3): the row 300 wide, the chosen tab at 280 to 400.
    const seen = [];
    const was = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (o) { seen.push([this.id, o]); };
    const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function r() {
      const [left, right] = this.getAttribute('aria-label') === 'Dossier pages' ? [0, 300]
        : this.id === 'sf-tab-rumors' ? [280, 400] : [0, 0];
      return { left, right, top: 0, bottom: 40, width: right - left, height: 40, x: left, y: 0 };
    });
    const { container, rerender } = render(sel());
    const row = container.querySelector('[aria-label="Dossier pages"]');
    // RE-AIMED 2026-12-22 (RUN 2, 063c02443a, "clear of the fade"): the row asks for the fade's 40 px past the tab and the platform stops
    // it at the row's own end (the last tab ends at 400, the row is 300 wide), so the stub stops there as a browser does
    let sideways = 0;
    Object.defineProperty(row, 'scrollLeft', { configurable: true, get: () => sideways, set: (v) => { sideways = Math.min(100, Math.max(0, v)); } });
    rerender(sel({ activeTab: 'rumors' }));
    Element.prototype.scrollIntoView = was;
    rect.mockRestore();
    expect(sideways, 'the row scrolls the chosen tab just into view').toBe(100);
    expect(seen, 'no element is called into view').toEqual([]);
  });
});
