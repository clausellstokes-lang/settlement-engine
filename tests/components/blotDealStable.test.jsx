/** @vitest-environment jsdom */
/**
 * blotDealStable.test.jsx: A BLOT'S OUTLINE IS A FUNCTION OF THE CONTROL'S OWN STABLE NAME AND NOTHING ELSE (BLOT EACH 1; the
 * twenty-third chair's rule of 07:23 UTC). Never of how many controls were drawn before it, of what the store holds, of a
 * count in its label, or of time: the markup of the same controls with an empty store equals the markup with a filled store,
 * letter for letter.
 *
 * The same blot-bearing controls are drawn twice on one page and dealt: once alone ("an empty store"), once after the page
 * has drawn and dealt other controls first, the last carrying a count in its words ("a filled store").
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import Button from '../../src/components/primitives/Button.jsx';
import { dealAll } from '../../src/lib/blotDeal.js';

afterEach(() => cleanup());

const Controls = () => (
  <div data-probe="controls">
    <Button variant="primary">Forge a town</Button>
    <Button variant="secondary">Designer mode</Button>
    <Button variant="ghost">Guide</Button>
    <Button variant="secondary">Designer mode</Button>
  </div>
);
const markup = (c) => c.querySelector('[data-probe="controls"]').outerHTML;

describe('a blot\'s outline is a function of its own stable name', () => {
  it('the same controls print the same markup with an empty store and with a filled store', () => {
    const empty = render(<Controls />);
    expect(dealAll()).toBeGreaterThan(0);
    const before = markup(empty.container);
    expect(before, 'presence control: the controls were dealt their own outlines').toContain('--blot-own-calm: url(');
    cleanup();
    // a filled store: other controls drawn and dealt first, one with a count in its words
    const filled = render(
      <div>
        <Button variant="secondary">Designer mode</Button>
        <Button variant="secondary">Open 12 settlements</Button>
        <Button variant="primary">Forge a town</Button>
        <Controls />
      </div>,
    );
    dealAll();
    expect(markup(filled.container)).toBe(before);
  });

  it('(U2) the same words with different targets or labels wear different outlines', () => {
    const r = render(
      <div>
        <a className="sf-btn" data-sf-words="" href="/create">Open</a>
        <a className="sf-btn" data-sf-words="" href="/library">Open</a>
        <Button variant="secondary" aria-label="Open the map">Open</Button>
        <Button variant="secondary" aria-label="Open the ledger">Open</Button>
      </div>,
    );
    dealAll();
    const calm = [...r.container.querySelectorAll('[style*="--blot-own-calm"]')].map((el) => el.style.getPropertyValue('--blot-own-calm'));
    expect(calm, 'presence control: all four dealt').toHaveLength(4);
    expect(new Set(calm).size).toBe(4);
  });

  it('a count in the words does not move the outline', () => {
    const a = render(<Button variant="secondary">Open 3 settlements</Button>);
    dealAll();
    const one = a.container.firstElementChild.style.getPropertyValue('--blot-own-calm');
    cleanup();
    const b = render(<Button variant="secondary">Open 47 settlements</Button>);
    dealAll();
    expect(b.container.firstElementChild.style.getPropertyValue('--blot-own-calm')).toBe(one);
    expect(one).toMatch(/^url\(/);
  });
});
