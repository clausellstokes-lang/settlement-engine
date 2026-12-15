/** @vitest-environment jsdom */
/**
 * dossierFlush.test.jsx — THE FLUSH RULE (the owner, 2026-11-02 UTC, X-44): "There's that
 * space that now I think it's unnecessary … a borderline boundary line from end to end of the
 * entire dossier replace it but making everything still flush."
 *
 * jsdom lays nothing out, so the pin is on the styles the rule is made of: every stacked block
 * on the Overview and the Services page carries no gap below and its
 * top edge over the previous block's bottom edge (one line, not two), a stack of blocks has
 * no gap, a page that stacks blocks has no padding of its own, and a block with no edge takes
 * the hairline. The collapsible Section and Collapsible primitives carry the rule for every
 * page that uses them. The Institutions page's case left with the old card stack at the tab's
 * switch (TABS SWITCH D 1, 2026-12-14, T-19 point 2 (c)): the roll is the kit's entries.
 */
import React from 'react';
import { describe, it, expect, afterEach, beforeAll } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { Section, Collapsible } from '../../src/components/new/Primitives.jsx';
import { FLUSH, FLUSH_RULED, FLUSH_STACK, FLUSH_PAGE } from '../../src/design/flush.js';
import { BORDER } from '../../src/components/theme.js';

beforeAll(() => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
});
afterEach(() => cleanup());

const flush = (el) => el.style.marginBottom === '0px' && el.style.marginTop === '-1px';

describe('the flush rule, its tokens', () => {
  it('a block overlaps the previous edge by one pixel; a stack has no gap; a page has no padding; a ruled block takes the hairline', () => {
    expect(FLUSH).toEqual({ marginBottom: 0, marginTop: -1 });
    expect(FLUSH_STACK).toEqual({ display: 'flex', flexDirection: 'column', gap: 0 });
    expect(FLUSH_PAGE).toEqual({ padding: 0 });
    expect(FLUSH_RULED.borderTop).toBe(`1px solid ${BORDER}`);
    expect(FLUSH_RULED.marginTop).toBe(-1);
  });
});

// THE OVERVIEW'S CASE LEFT (LOOK SUMMARY 1, 2026-12-14; LOOK-ALL-COMMON point F): it asserted only the old layout (the
// strip's, the cards' and the sections' inline borders stacked edge to edge). The Overview is drawn in the kit's devices
// now, its blocks parted by the kit's own rules (organicDevices.css), and tests/ui/overviewLook.test.jsx holds that it
// draws no old box. Listed for the chair's signing.

describe('the primitives carry the rule', () => {
  it('a collapsible Section and a Collapsible overlap the previous edge', () => {
    const { container } = render(<>
      <Section title="One" collapsible><p>a</p></Section>
      <Collapsible title="Two"><p>b</p></Collapsible>
    </>);
    const [one, two] = container.children;
    expect(flush(one)).toBe(true);
    expect(flush(two)).toBe(true);
  });
});
