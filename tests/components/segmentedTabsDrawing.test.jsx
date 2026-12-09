/** @vitest-environment jsdom */
/**
 * segmentedTabsDrawing.test.jsx: THE SEGMENTED CONTROL AND THE PHONE'S TABS, ONE DRAWING (shared
 * controls, the build order's unit 6; the proposal's item 8, "chosen as in 4"). Each draws through
 * its own one place: `primitives/Segmented.jsx` and `primitives/MobileTabStrip.jsx`. Each is read
 * here rendered, every size, at a desk and at a phone, as the browser reads it.
 *
 * THE TAB STRIP'S DRAWING (unit 6, standing): square, no ground of its own, no shadow, every run
 * 14 px; one hairline under the row in the hairline ink (`--oc-ink-hairline`). CHOSEN
 * (`aria-selected`): the deepest ink (`--oc-ink-deepest`), weight 800, a 2 px rule under in the
 * deepest ink. UNCHOSEN: the secondary ink (`--oc-ink-secondary`), weight 600, the same 2 px rule
 * kept transparent (so the row does not move when the choice does). Told by weight and the rule.
 *
 * SEGMENTED'S DRAWING (unit 6b, the chair's ruling (c): ONE DRAWING FOR EACH KIND OF CONTROL; a
 * switch tells its chosen side by THE FILLED BOX, drawn as Create's mode switch draws it, its face
 * read from `generate/crChip.js` on lane/site-page-create-2026-12-08 at 303794cb9b): the group has
 * no box, no ground, no shadow, no gap between its options. Each option is square, 14 px, its own
 * 1 px hairline, its ground riding the button state floor (`sf-btn`, `--sf-btn-bg`, so its hover
 * is the shared Button's). CHOSEN (`aria-pressed`): ground and hairline the strong ink
 * (`--oc-ink-strong`), letters the page's tone (`--sem-page-bg`), weight 800. UNCHOSEN: the
 * button's plain face, ground `--oc-btn-fill`, hairline `--oc-btn-border`, letters `--oc-btn-ink`,
 * weight 600. No gold. Told by the filled box AND the weight, never by hue alone.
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
/** Create's switch face (crChip.js at 303794cb9b), chosen and unchosen. */
const SWITCH = {
  chosen: { ground: 'var(--oc-ink-strong)', hairline: 'var(--oc-ink-strong)', letters: 'var(--sem-page-bg)', weight: '800' },
  other: { ground: 'var(--oc-btn-fill)', hairline: 'var(--oc-btn-border)', letters: 'var(--oc-btn-ink)', weight: '600' },
};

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

/** The tab strip's chosen and unchosen face, as proposal item 4 states it (weight and the 2 px rule). */
function expectFace(el, chosen, label) {
  const ink = chosen ? DEEPEST : SECONDARY;
  // the rule under, written as the shorthand or as its three longhands
  const rule = el.style.borderBottom
    || [el.style.borderBottomWidth, el.style.borderBottomStyle, el.style.borderBottomColor].filter(Boolean).join(' ');
  expect({ label, color: el.style.color, weight: String(el.style.fontWeight), rule })
    .toEqual({ label, color: ink, weight: chosen ? '800' : '600', rule: `2px solid ${chosen ? DEEPEST : 'transparent'}` });
}

/** The switch's face (unit 6b): the filled box, its own hairline, square, 14 px, no shadow, no gold. */
function expectSwitchFace(el, chosen, label) {
  const want = chosen ? SWITCH.chosen : SWITCH.other;
  expect({
    label,
    stateFloor: /(^| )sf-btn( |$)/.test(el.className),
    ground: el.style.getPropertyValue('--sf-btn-bg').trim(),
    inlineGround: el.style.background || el.style.backgroundColor || '',
    image: el.style.backgroundImage || '',
    border: el.style.border,
    letters: el.style.color,
    weight: String(el.style.fontWeight),
    size: window.getComputedStyle(el).fontSize,
    // written square, as crChip writes it: the focus rule's 3 px corner must not round it
    radius: /^(0|0px)$/.test(el.style.borderRadius),
    shadow: /^(|none)$/.test(el.style.boxShadow),
    opacity: /^(|1)$/.test(el.style.opacity),
  }).toEqual({
    label,
    stateFloor: true,
    ground: want.ground,
    inlineGround: '',
    image: '',
    border: `1px solid ${want.hairline}`,
    letters: want.letters,
    weight: want.weight,
    size: '14px',
    radius: true,
    shadow: true,
    opacity: true,
  });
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
  it('Segmented draws the switch (unit 6b): the filled box, at both sizes, chosen and unchosen', async () => {
    const { Segmented } = await parts(phone);
    for (const size of ['sm', 'md']) {
      const { container, unmount } = render(
        <Segmented options={OPTIONS} value="b" onChange={() => {}} size={size} ariaLabel="View" />,
      );
      const group = container.firstElementChild;
      const label = `segmented/${size}`;
      expectBare(group, label);
      expectFloor(group, label);
      // the group has no box of its own and no gap: each option carries its own hairline
      expect({ label, box: group.style.border, gap: group.style.gap })
        .toEqual({ label, box: expect.stringMatching(/^(|none|0|0px)$/), gap: expect.stringMatching(/^(0|0px)$/) });
      const btns = [...group.querySelectorAll('button')];
      expect({ label, chosen: btns.filter((b) => b.getAttribute('aria-pressed') === 'true').length }).toEqual({ label, chosen: 1 });
      for (const btn of btns) {
        const chosen = btn.getAttribute('aria-pressed') === 'true';
        expectSwitchFace(btn, chosen, `${label}/${btn.textContent}`);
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
