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
import { dealAll, isChoice } from '../../src/lib/blotDeal.js';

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

describe('the faint blot is dealt to the choices of a set, and to nothing else (the owner, 2026-12-23)', () => {
  const faint = (el) => el.style.getPropertyValue('--blot-own-faint');
  const Row = ({ labels, chosen }) => labels.map((l) => <Button key={l} variant="secondary" aria-pressed={l === chosen}>{l}</Button>);

  it('a marked set, a row of choices nobody marked, the gauge and the tabs are dealt it; a press that is no choice is not', () => {
    const r = render(
      <div>
        <div data-blot-set=""><Row labels={['Basic', 'Advanced']} chosen="Basic" /></div>
        <div data-probe="unmarked"><Row labels={['Imports', 'Exports']} chosen="Exports" /></div>
        <button type="button" className="sf-gauge-station" aria-pressed="false">Hamlet</button>
        <button type="button" className="lk-tabs__group" aria-selected="false">World</button>
        <button type="button" className="lk-tabs__sub" aria-selected="false">Crisis</button>
        <button type="button" className="lk-edit-tab" aria-selected="false">Charter a road</button>
        <div className="cr-chips"><Button variant="ghost">Clay deposits</Button></div>
        <p><Button variant="ghost">Cancel</Button></p>
        <p><Button variant="secondary" aria-pressed={false}>A lone switch</Button></p>
        <Button variant="primary">Forge a town</Button>
      </div>,
    );
    dealAll();
    const by = (name) => r.getByText(name);
    for (const name of ['Basic', 'Advanced', 'Imports', 'Exports', 'Hamlet', 'World', 'Crisis', 'Charter a road', 'Clay deposits']) expect(faint(by(name)), name).toMatch(/^url\(/);
    for (const name of ['Cancel', 'A lone switch', 'Forge a town']) {
      expect(by(name).style.getPropertyValue('--blot-own-tight'), `presence control: ${name} is dealt its outline`).toMatch(/^url\(/);
      expect(faint(by(name)), name).toBe('');
    }
  });

  it('never inside the bookmark, the painted bars, the sign-in, the ready texts, a row of writing tools, or a press that opens a fold', () => {
    const Set = () => <div data-blot-set=""><Button variant="secondary" aria-pressed={false}>One</Button><Button variant="secondary" aria-pressed>Two</Button></div>;
    const r = render(
      <div>
        <aside className="lk-dr"><Set /></aside>
        <div className="lk-dr-frame"><div className="lk-sl-jump"><Set /></div></div>
        <div data-sf-arrow-header=""><Set /></div>
        <div data-sf-bottom-nav=""><Set /></div>
        <div className="sg-signin-sheet"><Set /></div>
        <div aria-labelledby="auth-modal-title"><Set /></div>
        <div className="ek-ready__list" data-blot-set=""><Set /></div>
        <div role="toolbar"><Set /></div>
        <div data-blot-set=""><Button variant="ghost" aria-expanded={false}>Fold</Button></div>
        <div data-probe="plain"><Set /></div>
      </div>,
    );
    dealAll();
    const dealt = [...r.container.querySelectorAll('[style*="--blot-own-faint"]')];
    expect(dealt.map((el) => el.closest('[data-probe]')?.getAttribute('data-probe')), 'the plain set alone').toEqual(['plain', 'plain']);
    expect(isChoice(dealt[0])).toBe(true);
  });
});
