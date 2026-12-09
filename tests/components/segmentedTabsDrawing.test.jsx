/** @vitest-environment jsdom */
/**
 * segmentedTabsDrawing.test.jsx: THE SEGMENTED CONTROL AND THE PHONE'S TABS, ONE DRAWING (shared
 * controls, the build order's unit 6; the proposal's item 8, "chosen as in 4"). Each draws through
 * its own one place: `primitives/Segmented.jsx` and `primitives/MobileTabStrip.jsx`. Each is read
 * here rendered, every size, at a desk and at a phone, as the browser reads it.
 *
 * THE DRAWING: square, no ground of its own, no shadow, every run 14 px. Segmented's group is a
 * hairline box in the hairline ink (`--oc-ink-hairline`); the tab strip keeps its one hairline under
 * the row, in the same ink. CHOSEN (Segmented's `aria-pressed`, the strip's `aria-selected`): the
 * deepest ink (`--oc-ink-deepest`), weight 800, a 2 px rule under in the deepest ink. UNCHOSEN: the
 * secondary ink (`--oc-ink-secondary`), weight 600, the same 2 px rule kept transparent (so the row
 * does not move when the choice does). A choice is told by weight and the rule, never by hue alone.
 *
 * NOT READ HERE, AND NOT CHANGED: the words, the roles, `aria-pressed` / `aria-selected`, the roving
 * tab index, the arrow keys, the 44 px floor at a phone, the edge cue. Those are the pins'
 * (foundationPrimitives, mobilePrimitives, mobileTapFloor). The strip's two decided faces, the
 * launch skin (`tone: 'launch'`, ODQ 934.103) and the crisis mark (`tone: 'crisis'`), keep their
 * grounds and inks (dossierTabStripTone reads the launch skin); only their size is read here.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';

afterEach(() => cleanup());

const DEEPEST = 'var(--oc-ink-deepest)';
const SECONDARY = 'var(--oc-ink-secondary)';
const HAIRLINE = 'var(--oc-ink-hairline)';

/** A matchMedia that answers the phone's query (max-width: 639px) as `phone` says. */
function setViewport(phone) {
  window.matchMedia = () => ({
    matches: phone, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
  });
}

/** Load the parts fresh, so `useIsMobile`'s cached store takes this viewport. */
async function parts(phone) {
  setViewport(phone);
  vi.resetModules();
  const { default: Segmented } = await import('../../src/components/primitives/Segmented.jsx');
  const { default: MobileTabStrip } = await import('../../src/components/primitives/MobileTabStrip.jsx');
  return { Segmented, MobileTabStrip };
}

const isClear = (v) => /^(|transparent|rgba\(0, 0, 0, 0\)|none)$/.test(v);

/** Square, no ground, no shadow, nothing dimmed, on the element itself. */
function expectBare(el, label) {
  const cs = window.getComputedStyle(el);
  expect({ label, bg: cs.backgroundColor, clear: isClear(cs.backgroundColor) }).toEqual({ label, bg: cs.backgroundColor, clear: true });
  // jsdom's computed ground drops a `var()`; the inline ground keeps it as written, so read both
  for (const inline of [el.style.background, el.style.backgroundColor]) {
    expect({ label, inline, clear: isClear(inline) }).toEqual({ label, inline, clear: true });
  }
  expect({ label, image: cs.backgroundImage }).toEqual({ label, image: expect.stringMatching(/^(|none)$/) });
  expect({ label, radius: el.style.borderRadius }).toEqual({ label, radius: expect.stringMatching(/^(|0|0px)$/) });
  expect({ label, shadow: el.style.boxShadow }).toEqual({ label, shadow: expect.stringMatching(/^(|none)$/) });
  expect({ label, opacity: el.style.opacity }).toEqual({ label, opacity: expect.stringMatching(/^(|1)$/) });
}

/** Every element that holds a text node of its own is 14 px or more. */
function expectFloor(root, label) {
  for (const el of [root, ...root.querySelectorAll('*')]) {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own) continue;
    const px = parseFloat(window.getComputedStyle(el).fontSize);
    expect({ label, text: el.textContent.trim(), under: !(px >= 14) }).toEqual({ label, text: el.textContent.trim(), under: false });
  }
}

/** The chosen and unchosen face, as proposal item 4 states it. */
function expectFace(el, chosen, label) {
  const ink = chosen ? DEEPEST : SECONDARY;
  // the rule under, written as the shorthand or as its three longhands
  const rule = el.style.borderBottom
    || [el.style.borderBottomWidth, el.style.borderBottomStyle, el.style.borderBottomColor].filter(Boolean).join(' ');
  expect({ label, color: el.style.color, weight: String(el.style.fontWeight), rule })
    .toEqual({ label, color: ink, weight: chosen ? '800' : '600', rule: `2px solid ${chosen ? DEEPEST : 'transparent'}` });
}

const OPTIONS = [
  { id: 'a', label: 'Settlements' },
  { id: 'b', label: 'Maps' },
  { id: 'c', label: 'Campaigns' },
];

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'power', label: 'Power' },
  { id: 'war', label: 'War', tone: 'launch' },
  { id: 'crisis', label: 'Crisis', tone: 'crisis' },
];

describe.each([['a desk', false], ['a phone', true]])('unit 6 at %s', (_where, phone) => {
  it('Segmented draws the one drawing, at both sizes, chosen and unchosen', async () => {
    const { Segmented } = await parts(phone);
    for (const size of ['sm', 'md']) {
      const { container, unmount } = render(
        <Segmented options={OPTIONS} value="b" onChange={() => {}} size={size} ariaLabel="View" />,
      );
      const group = container.firstElementChild;
      const label = `segmented/${size}`;
      expectBare(group, label);
      expectFloor(group, label);
      expect({ label, box: group.style.border }).toEqual({ label, box: `1px solid ${HAIRLINE}` });
      for (const btn of group.querySelectorAll('button')) {
        const chosen = btn.getAttribute('aria-pressed') === 'true';
        expectBare(btn, `${label}/${btn.textContent}`);
        expectFace(btn, chosen, `${label}/${btn.textContent}`);
      }
      unmount();
    }
  });

  it('MobileTabStrip draws the one drawing; its launch and crisis faces keep their own', async () => {
    const { MobileTabStrip } = await parts(phone);
    for (const value of ['power', 'war', 'crisis']) {
      const { container, unmount } = render(
        <MobileTabStrip tabs={TABS} value={value} onChange={() => {}} ariaLabel="Dossier tabs" />,
      );
      const label = `tabs/${value}`;
      const wrap = container.firstElementChild;
      expectBare(wrap, `${label}/strip`);
      expectBare(screen.getByRole('tablist'), `${label}/tablist`);
      expect({ label, rule: wrap.style.borderBottom }).toEqual({ label, rule: `1px solid ${HAIRLINE}` });
      expectFloor(wrap, label);
      for (const tab of screen.getAllByRole('tab')) {
        if (tab.getAttribute('data-tone')) continue; // the decided faces: size only (expectFloor)
        const chosen = tab.getAttribute('aria-selected') === 'true';
        expectBare(tab, `${label}/${tab.textContent}`);
        expectFace(tab, chosen, `${label}/${tab.textContent}`);
      }
      unmount();
    }
  });
});
