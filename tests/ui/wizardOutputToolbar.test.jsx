/**
 * @vitest-environment jsdom
 *
 * tests/ui/wizardOutputToolbar.test.jsx
 *
 * Regression net for the Create-view "dark bar over the dossier" fix.
 *
 * The output toolbar sits above the generated dossier, the head of the sheet. Two
 * properties must hold for it not to occlude or block the dossier:
 *
 *   1. It has NO PINNED STATE (the owner's word of 2026-12-15; DOSSIER GROUND 6): it
 *      neither sticks nor floats, scrolls away with the page and never hides on
 *      scroll, and it carries a LOWER z-index than the header (50), so as the page
 *      scrolls it slides under the header rather than covering it.
 *   2. Every control it owns (Back, Regenerate, New Draft) keeps an
 *      accessible name and stays in the tree — the layout fix re-columns the
 *      bar but must not drop or hide any of its controls.
 */

import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHROME } from '../../src/components/theme.js';

afterEach(cleanup);

// Resolve sibling source files relative to this test, not the cwd, so the
// source-guard reads stay correct whichever directory vitest runs from.
const fromTest = (rel) => fileURLToPath(new URL(rel, import.meta.url));

// Analytics is fire-and-forget; stub so the SimulationDrawer trigger inside
// the toolbar mounts quietly without pulling the funnel wiring into the test.
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

import { WizardOutputToolbar } from '../../src/components/generate/WizardOutputToolbar.jsx';

const settlement = { name: 'Ashford', tier: 'Village', population: 1200 };

function renderToolbar(props = {}) {
  return render(
    <WizardOutputToolbar
      settlement={settlement}
      isMobile={false}
      handleBack={() => {}}
      handleGenerate={() => {}}
      handleNewSettlement={() => {}}
      {...props}
    />,
  );
}

describe('WizardOutputToolbar layering + controls', () => {
  test('all controls keep accessible names and stay reachable', () => {
    renderToolbar();
    // Back / Regenerate / New Draft are the toolbar's own controls.
    expect(screen.getByRole('button', { name: /back/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /forge again/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /new draft/i })).toBeTruthy();
  });

  // THE BAR NO LONGER STICKS OR FLOATS (the owner's word of 2026-12-15; DOSSIER GROUND 6, its point 1). These two cases
  // replace three that asserted the pinned bar (it stuck flush below the header at HEADER_H, on the desk and on a phone,
  // and on a phone hid on scroll); the browser's own read is e2e/dossier-bar-scrolls.spec.js.
  test('the head of the sheet, in flow: it neither sticks nor floats, under a lower z-index', () => {
    for (const isMobile of [false, true]) {
      const { container, unmount } = renderToolbar({ isMobile });
      const bar = container.firstChild;
      expect(bar.style.position, `isMobile ${isMobile}`).toBe('relative');
      expect(bar.style.top, `isMobile ${isMobile}: no offset`).toBe('');
      // Lower than the header's z-index (50) so the header wins the overlap as the page scrolls under it, and above the
      // feather's hang layer (35).
      expect(Number(bar.style.zIndex)).toBeLessThan(50);
      expect(Number(bar.style.zIndex)).toBeGreaterThan(35);
      unmount();
    }
  });

  test('a phone never hides or slides the bar on scroll (no pinned state)', () => {
    const { container } = renderToolbar({ isMobile: true });
    const bar = container.firstChild;
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 400 });
    fireEvent.scroll(window);
    expect([bar.style.transform, bar.style.visibility]).toEqual(['', '']);
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
    fireEvent.scroll(window);
    expect([bar.style.transform, bar.style.visibility]).toEqual(['', '']);
    delete window.scrollY;
  });

  test('caps its OWN width to the dossier column and centres it, without a wrapper', () => {
    // The overhang fix caps the bar to PAGE_MAX and centres it. This cap lives on
    // the bar's own box (maxWidth + auto side margins), with no wrapper: the
    // firstChild of the render is the bar AND carries the cap itself.
    const { container } = renderToolbar({ maxWidth: 960 });
    const bar = container.firstChild;
    // Same node is both the bar (its layer) and the capped box: proves no wrapper.
    expect(bar.style.zIndex).toBe('40');
    expect(bar.style.maxWidth).toBe('960px');
    expect(bar.style.marginLeft).toBe('auto');
    expect(bar.style.marginRight).toBe('auto');
    expect(bar.style.width).toBe('100%');
  });
});

describe('Create-view sticky chrome: occlusion root-cause guards', () => {
  // The user's real complaint was occlusion: the dark bar sat in a layer over
  // the dossier and the chrome hid controls as content scrolled under it. Two
  // upstream causes — both invisible to a render-only test of the bar in
  // isolation — drove that, so they are guarded at the source.

  test('App <main> does not establish a scroll container that kills the toolbar sticky', () => {
    // App's shell is sized with `minHeight: 100vh` (not a fixed height), so the
    // WINDOW scrolls, not <main>. A stray `overflow-y: auto` on <main> never
    // engaged as a scroller but still made it the nearest scroll-clipping
    // ancestor — which silently broke `position: sticky` for the toolbar: it
    // resolved its offset against a box that never scrolled and so scrolled
    // away with the page instead of pinning. Guard that <main> never reintroduces
    // an overflow that traps descendant sticky chrome.
    const appSrc = readFileSync(fromTest('../../src/App.jsx'), 'utf8');
    // Capture the <main style={{ ... }}> object up to its closing `}}>` (the
    // style contains `${...}` template braces, so match non-greedily to `}}>`).
    // `<main>` carries a11y attributes (id/ref/tabIndex) before `style` now, so allow
    // any leading attributes rather than requiring style to be first.
    const mainTag = appSrc.match(/<main[^>]*?style=\{\{([\s\S]*?)\}\}>/);
    expect(mainTag, 'expected a <main …style={{...}}> in App.jsx').toBeTruthy();
    const mainStyle = mainTag[1];
    expect(mainStyle).not.toMatch(/overflow(Y)?\s*:\s*['"](auto|scroll|hidden)['"]/);
  });

  test('GenerateWizard reserves scroll-padding on the document scroller while the dossier is visible', () => {
    // With the window as the scroller, anchored/focus scrolls into a dossier
    // section would land the target flush under the pinned header + toolbar,
    // hiding the control jumped to. The fix sets `scroll-padding-top` on the
    // real scroller (the document element) for the visible-dossier window. Guard
    // that it targets `document.documentElement` (not `main`, which is no longer
    // a scroller) and clears the full chrome stack (header + pinned toolbar).
    const wizardSrc = readFileSync(fromTest('../../src/components/GenerateWizard.jsx'), 'utf8');
    expect(wizardSrc).toMatch(/document\.documentElement[\s\S]{0,200}scrollPaddingTop/);
    // Clearance must reach past the pinned toolbar's bottom, not a header-only offset
    // that re-hides the tab strip behind the toolbar. The header is the owner's arrow
    // painting, whose band height scales with the page, so the pad is DERIVED: the
    // header's own length (HEADER_H) plus the toolbar (CHROME.toolbarHeight), with 22 px
    // of air on desktop.
    expect(
      wizardSrc,
      'expected the pad to derive from the toolbar token, plus the desktop air',
    ).toMatch(/const pad\s*=\s*isMobile\s*\?\s*CHROME\.toolbarHeight\s*:\s*CHROME\.toolbarHeight\s*\+\s*22;/);
    expect(
      wizardSrc,
      'expected one scrollPaddingTop assignment composing the header length',
    ).toMatch(/root\.style\.scrollPaddingTop\s*=\s*`calc\(\$\{HEADER_H\}\s*\+\s*\$\{pad\}px\)`/);
    expect((wizardSrc.match(/scrollPaddingTop\s*=/g) || []).length, 'one assignment plus the restore').toBe(2);
    expect(CHROME.toolbarHeight).toBeGreaterThanOrEqual(64);
  });
});

describe('WizardOutputToolbar mobile compaction (order W2-f)', () => {
  // On mobile the three utilities (How it was made / Regenerate / New Draft)
  // collapse into one "⋯" overflow menu so Back + name + trigger fit a single row,
  // instead of a full-width third row wrapping under the name. Desktop is unchanged.
  test('desktop shows the utilities inline, with no overflow menu', () => {
    renderToolbar({ isMobile: false });
    expect(screen.queryByRole('button', { name: /more draft actions/i })).toBeNull();
    expect(screen.getByRole('button', { name: /forge again/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /new draft/i })).toBeTruthy();
  });

  test('mobile hides the utilities behind an "⋯" overflow menu that opens to reveal them', () => {
    renderToolbar({ isMobile: true });
    // Back stays a first-class control; the utilities are behind the menu.
    expect(screen.getByRole('button', { name: /back/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /forge again/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /new draft/i })).toBeNull();

    const trigger = screen.getByRole('button', { name: /more draft actions/i });
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('menu', { name: /draft actions/i })).toBeTruthy();
    // The SAME three utilities are now reachable inside the menu.
    expect(screen.getByRole('button', { name: /forge again/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /new draft/i })).toBeTruthy();
  });

  test('Escape closes the overflow menu (keyboard dismissible)', () => {
    renderToolbar({ isMobile: true });
    const trigger = screen.getByRole('button', { name: /more draft actions/i });
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('button', { name: /forge again/i })).toBeNull();
  });
});
