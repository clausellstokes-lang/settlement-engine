/** @vitest-environment jsdom */
/**
 * refusalNoticeDrawing.test.jsx: THE REFUSAL NOTICE'S ONE DRAWING (shared controls, the build
 * order's unit 4; the proposal's item 3). The notice draws through ONE place,
 * `generate/ClerkNote.jsx`; `primitives/RefusalNotice.jsx` passes its words to it and draws
 * nothing of its own. So both are read here, from the rendered part, as the browser reads them.
 *
 * THE DRAWING: the rubric 14 px, weight 700, rubric ink; the body 14 px, body ink; a 1 px
 * rubric rule above and a 1 px hairline below; no ground; no left rule. 14 px EVERYWHERE (the
 * chair's ruling, 2026-12-09: the notice is the interface speaking, working text on whatever page
 * it stands), at a desk and at a phone.
 *
 * NOT READ HERE, AND NOT CHANGED: the notice's words, its role, what makes it show. Those are
 * the 13 pins' (refusalNotice.test.jsx and its siblings), which read words and acts only.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

afterEach(() => cleanup());

/** A matchMedia that answers the phone's query (max-width: 639px) as `phone` says. */
function setViewport(phone) {
  window.matchMedia = () => ({
    matches: phone, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
  });
}

/** Load the two parts fresh, so `useIsMobile`'s cached store takes this viewport. */
async function parts(phone) {
  setViewport(phone);
  vi.resetModules();
  const { ClerkNote } = await import('../../src/components/generate/ClerkNote.jsx');
  const { default: RefusalNotice } = await import('../../src/components/primitives/RefusalNotice.jsx');
  const { REFUSAL_REASONS, refusalOf } = await import('../../src/lib/refusalReasons.js');
  return { ClerkNote, RefusalNotice, refusal: refusalOf(REFUSAL_REASONS.DAILY_CAP) };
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

/** The box, the rubric line and the body line of a rendered notice. */
function anatomy(container) {
  const box = container.firstElementChild;
  const head = box.firstElementChild.firstElementChild;
  const body = box.firstElementChild.children[1];
  return { box, head, body };
}

function expectDrawing(container) {
  const { box, head, body } = anatomy(container);
  const all = [box, ...box.querySelectorAll('*')];

  // no run under 14 px
  const found = runs(box);
  expect(found.length).toBeGreaterThan(1);
  for (const run of found) expect({ ...run, under: run.px < 14 }).toEqual({ ...run, under: false });

  // no ground, anywhere in the part
  for (const el of all) {
    const cs = window.getComputedStyle(el);
    expect(['', 'transparent', 'rgba(0, 0, 0, 0)']).toContain(cs.backgroundColor);
    expect(['', 'none']).toContain(cs.backgroundImage);
  }

  // the rules: a 1 px rubric rule above, a 1 px hairline below, no left rule
  // (read as the shorthands: jsdom does not split a shorthand that holds a var() into longhands)
  const s = box.style;
  expect([s.borderTop, s.borderBottom, s.borderLeft])
    .toEqual(['1px solid var(--oc-rubric)', '1px solid var(--oc-ink-hairline)', '']);

  // the rubric: 14 px, weight 700, rubric ink; the body: 14 px, body ink
  expect([head.style.fontSize, String(head.style.fontWeight), head.style.color]).toEqual(['14px', '700', 'var(--oc-rubric)']);
  expect([body.style.fontSize, body.style.color]).toEqual(['14px', 'var(--oc-ink-body)']);
}

describe.each([['a desk', false], ['a phone', true]])('the refusal notice at %s', (_label, phone) => {
  it('ClerkNote draws the one drawing', async () => {
    const { ClerkNote } = await parts(phone);
    const { container } = render(<ClerkNote rubric="Not yet">The words of a note.</ClerkNote>);
    expectDrawing(container);
  });

  it('RefusalNotice draws through ClerkNote, and nothing of its own', async () => {
    const { RefusalNotice, refusal } = await parts(phone);
    const { container } = render(<RefusalNotice refusal={refusal} />);
    expect(container.firstElementChild.getAttribute('role')).toBe('alert');
    expectDrawing(container);
  });
});
