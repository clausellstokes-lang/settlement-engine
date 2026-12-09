/** @vitest-environment jsdom */
/**
 * badgeFamilyDrawing.test.jsx: THE BADGE FAMILY'S ONE DRAWING (shared controls, the build order's
 * unit 5; the proposal's item 7). Each badge draws through its own one place:
 * `primitives/Badge.jsx`, `primitives/StateBadge.jsx`, `primitives/FounderBadge.jsx`. Each is read
 * here rendered, every variant, at a desk and at a phone, as the browser reads it.
 *
 * THE DRAWING: words in one ink with a 1 px hairline of the same ink (`currentColor`), no ground,
 * square, every run 14 px, weight 700. The ink: the strong ink (`--oc-ink-strong`) by default; the
 * gold text step (GOLD_TXT, gold-800) for Badge's gold tone and for the founder; the rubric
 * (`--oc-rubric`) for Badge's danger tone and StateBadge's "pending" kind. A state is told by its
 * word, never by hue alone.
 *
 * NOT READ HERE, AND NOT CHANGED: the words, the roles, the spoken names, who is shown a badge.
 * Those are the pins' (designPrimitives, a11y.audit, mobile.smoke), which read words and acts only.
 * `primitives/Pill.jsx` is NOT in this unit: "Available at launch" draws through it, and that face
 * is the build order's unit 3, held for the owner (STATE, SHARED CONTROLS 5).
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { GOLD_TXT } from '../../src/components/theme.js';

afterEach(() => cleanup());

const STRONG = 'var(--oc-ink-strong)';
const RUBRIC = 'var(--oc-rubric)';
/** GOLD_TXT as jsdom serialises a hex colour. */
const GOLD = (() => {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(GOLD_TXT);
  return `rgb(${parseInt(m[1], 16)}, ${parseInt(m[2], 16)}, ${parseInt(m[3], 16)})`;
})();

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
  const { default: Badge } = await import('../../src/components/primitives/Badge.jsx');
  const { default: StateBadge } = await import('../../src/components/primitives/StateBadge.jsx');
  const { default: FounderBadge } = await import('../../src/components/primitives/FounderBadge.jsx');
  return { Badge, StateBadge, FounderBadge };
}

/** Every element that holds a text node of its own, with its computed size in px. */
function runs(root) {
  const out = [];
  for (const el of [root, ...root.querySelectorAll('*')]) {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (own) out.push({ text: el.textContent.trim().slice(0, 40), px: parseFloat(window.getComputedStyle(el).fontSize) });
  }
  return out;
}

/** The one drawing, read from a rendered badge; `ink` is the ink its variant must wear. */
function expectDrawing(container, ink, label) {
  const box = container.firstElementChild;
  expect(box, label).toBeTruthy();
  const all = [box, ...box.querySelectorAll('*')];

  // no run under 14 px
  const found = runs(box);
  expect(found.length, label).toBeGreaterThan(0);
  for (const run of found) expect({ label, ...run, under: run.px < 14 }).toEqual({ label, ...run, under: false });

  for (const el of all) {
    const cs = window.getComputedStyle(el);
    // no ground, anywhere in the part
    expect({ label, bg: cs.backgroundColor }).toEqual({ label, bg: expect.stringMatching(/^(|transparent|rgba\(0, 0, 0, 0\))$/) });
    expect({ label, image: cs.backgroundImage }).toEqual({ label, image: expect.stringMatching(/^(|none)$/) });
    // square: no corner
    expect({ label, radius: el.style.borderRadius }).toEqual({ label, radius: expect.stringMatching(/^(|0|0px)$/) });
    // one ink: nothing dimmed
    expect({ label, opacity: el.style.opacity }).toEqual({ label, opacity: expect.stringMatching(/^(|1)$/) });
  }

  // words in one ink with a 1 px hairline of the same ink; weight 700. jsdom serialises
  // `1px solid currentColor` as `1px solid` (a border with no colour of its own IS currentColor),
  // so either spelling is the hairline in the words' ink, and any named colour is not.
  expect({ label, border: box.style.border, color: box.style.color, weight: String(box.style.fontWeight) })
    .toEqual({ label, border: expect.stringMatching(/^1px solid( currentcolor)?$/i), color: ink, weight: '700' });
}

const BADGE_TONES = ['neutral', 'muted', 'gold', 'success', 'warning', 'danger', 'info', 'ai'];
const badgeInk = (tone) => (tone === 'gold' ? GOLD : tone === 'danger' ? RUBRIC : STRONG);
const STATE_KINDS = ['draft', 'canon', 'preplay', 'event_pending', 'narrated', 'raw'];
const stateInk = (kind) => (kind === 'event_pending' ? RUBRIC : STRONG);

describe.each([['a desk', false], ['a phone', true]])('the badge family at %s', (_where, phone) => {
  it('Badge draws the one drawing, every tone and size, and with its remove control', async () => {
    const { Badge } = await parts(phone);
    for (const tone of BADGE_TONES) {
      for (const size of ['sm', 'md']) {
        const { container, unmount } = render(<Badge tone={tone} size={size}>Merchant League</Badge>);
        expectDrawing(container, badgeInk(tone), `${tone}/${size}`);
        unmount();
      }
      const { container, unmount } = render(<Badge tone={tone} onRemove={() => {}}>Merchant League</Badge>);
      expectDrawing(container, badgeInk(tone), `${tone}/removable`);
      unmount();
    }
  });

  it('StateBadge draws the one drawing, every kind and size, with its suffix', async () => {
    const { StateBadge } = await parts(phone);
    for (const kind of STATE_KINDS) {
      for (const size of ['sm', 'md']) {
        const { container, unmount } = render(<StateBadge kind={kind} size={size} suffix="3" />);
        expectDrawing(container, stateInk(kind), `${kind}/${size}`);
        unmount();
      }
    }
  });

  it('FounderBadge draws the one drawing, every size', async () => {
    const { FounderBadge } = await parts(phone);
    for (const size of ['sm', 'md', 'lg']) {
      const { container, unmount } = render(<FounderBadge force size={size} />);
      expectDrawing(container, GOLD, `founder/${size}`);
      unmount();
    }
  });
});
