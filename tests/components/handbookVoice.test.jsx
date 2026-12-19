/** @vitest-environment jsdom */
/**
 * handbookVoice.test.jsx — V-26b contract: the Guide's house-voice header is LIT BY DEFAULT (lighting wave POSITION 4
 * / L-UI, owner row O-13, ODQ §882.1; lane L-UI-MAT, 2026-09-06).
 *
 * STRICT I 1 (the strict pass, 2026-12-16): THE ESSAY LEFT THE GUIDE. The unit's file rules that the account of why
 * the thing works is another page's work and leaves the Guide (its item (d)), so "Why it works this way" is printed in
 * NEITHER register now, and the header's two registers read alike. The pins below were moved with their strings, never
 * deleted: each arm that proved a register's essay now proves that essay ABSENT, anchored on a sentence the same
 * render prints; the clarity clause and the first-paint law stand as they were.
 *
 * The pins:
 *   • flag OFF (explicit override) and flag ON (the shipped default, no override) ⇒ neither essay renders;
 *   • THE CLARITY CLAUSE: the numbered steps and the Compendium link stay in BOTH states;
 *   • §906: the voiced header is read on first paint, with no interaction, as AppViews mounts it.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { setFlagOverride } from '../../src/lib/flags.js';
import { VOICED_HEADER } from '../../src/components/howto/HandbookVoiced.jsx';
import HowToUse from '../../src/components/HowToUse.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

/** Order W2-e — the About page splits into two collapsibles; the Keeper's Handbook
 *  (which carries the voiced/plain header + the essay copy) is COLLAPSED by default.
 *  Open it so its content renders for these copy assertions. */
function expandHandbook(container) {
  const btn = [...container.querySelectorAll('button[aria-expanded]')]
    .find(b => /Keeper/i.test(b.textContent));
  if (btn && btn.getAttribute('aria-expanded') === 'false') fireEvent.click(btn);
}

// The two essays' register-exclusive anchors, each now ABSENT from the Guide in both states (STRICT I 1).
const PLAIN_ONLY = 'A struggling frontier town';
const VOICED_ONLY = 'A hungry frontier town';
const VOICED_ANCHOR = 'Every institution, every guarded secret';
const CODA = 'Why it works this way';
// Clarity-mandated surfaces that must survive the flip untouched: the steps' section, and the Compendium link.
const STEPS = 'Forge your first settlement';
const LIFELINE = 'Compendium';

describe('HowToUse — V-26b handbook voice (staged dark)', () => {
  afterEach(() => { setFlagOverride('handbookVoice', null); cleanup(); });

  it('flag OFF (explicit override): the plain essay is gone with the voiced one (STRICT I 1)', () => {
    // EXPLICIT, because OFF is no longer the default (O-13). Rendering bare here would
    // observe the lit copy and this arm would assert the opposite of its own name.
    setFlagOverride('handbookVoice', false);
    const { container } = render(<HowToUse standalone />);
    expandHandbook(container);
    // STRICT I 1: the plain essay left the Guide; the steps' section is the anchor the same render prints.
    expectAbsentWithAnchor(container.textContent, PLAIN_ONLY, STEPS, 'flag OFF: the plain essay has left the Guide');
    expectAbsentWithAnchor(container.textContent, 'Every institution, NPC secret', STEPS, 'flag OFF: the plain essay has left the Guide');
    expectAbsentWithAnchor(container.textContent, CODA, STEPS, 'flag OFF: its heading too');
    // anchored: the steps' section is asserted present in this same text by the three lines above
    expect(container.textContent).not.toContain(VOICED_ONLY);
  });

  it('flag ON (the shipped default): the voiced essay is gone with the plain one (STRICT I 1)', () => {
    // NO override on purpose — this arm now pins the SHIPPED DEFAULT, so it reds if the
    // flag is ever darkened without this contract being revisited.
    const { container } = render(<HowToUse standalone />);
    expandHandbook(container);
    // STRICT I 1: the voiced essay left the Guide; the voiced header's lead is the anchor the same render prints.
    expectAbsentWithAnchor(container.textContent, VOICED_ONLY, VOICED_HEADER.subtitleLead, 'flag ON: the voiced essay has left the Guide');
    expectAbsentWithAnchor(container.textContent, VOICED_ANCHOR, VOICED_HEADER.subtitleLead, 'flag ON: the voiced essay has left the Guide');
    expect(container.textContent).not.toContain('The keeper’s craft');  // anchored: the voiced header's lead is asserted present just above
    expect(container.textContent).not.toContain(PLAIN_ONLY);
  });

  it('THE CLARITY CLAUSE: the steps + Compendium lifeline stay plain in BOTH states', () => {
    setFlagOverride('handbookVoice', false);
    const off = render(<HowToUse standalone />);
    expandHandbook(off.container);
    expect(off.container.textContent).toContain(STEPS);
    expect(off.container.textContent).toContain(LIFELINE);
    // STRICT I 1: the essay left the Guide in both registers, so nothing tells the two renders apart but the flag.
    // anchored: the steps and the lifeline are asserted in this same text just above
    expect(off.container.textContent).not.toContain(PLAIN_ONLY);
    off.unmount();

    setFlagOverride('handbookVoice', null); // back to the shipped default, which is now ON
    const on = render(<HowToUse standalone />);
    expandHandbook(on.container);
    expect(on.container.textContent).toContain(STEPS);   // action steps unchanged
    expect(on.container.textContent).toContain(LIFELINE); // findability preserved
    // anchored: the steps and the lifeline are asserted in this same text just above
    expect(on.container.textContent).not.toContain(VOICED_ONLY); // the voiced essay left too
  });
});

// ── §906 VIS — THE FIRST-PAINT LAW over the guide page ───────────────────────
/**
 * ⛔ THE PINS ABOVE PROVE THE COPY, NOT THE READER — and one of their own helpers
 * is why. `expandHandbook` (:33) exists to click a collapsed "Keeper's Handbook"
 * fold open before asserting, and its docblock states the page "is COLLAPSED by
 * default". That is the exact shape DESK-VISIBILITY's FIRST-PAINT LAW was written
 * to refuse: tests/lint/dossierMountRegistry.walker.test.js:1294-1299 names two
 * landed suites (defenseTabFlow, economicsTabFlow) that went green through an
 * `openSection()` click while their readers stayed dark, and rules that "a cure
 * that lives in a test fixture is not a cure".
 *
 * MEASURED AT 0eb028111, the premise is no longer true — the fold is already gone:
 *   • `HowToUse()` (HowToUse.jsx:429) takes NO PROPS. `standalone` has been inert
 *     since the de-collapse; the pins above pass it, AppViews.jsx:133 does not, and
 *     both mount the identical tree. The first test below asserts that equivalence
 *     rather than assuming it, because the whole value of these pins depends on the
 *     suite rendering what the route renders.
 *   • `GuideSection` (HowToUse.jsx:73-81) is a plain <section> + <h2> + unconditional
 *     `{children}` — "the de-collapsed replacement for a former tab … always open
 *     (design §3)", :70-71. It offers no `defaultOpen`, no `aria-expanded`, no toggle.
 *   • The voiced header is `<PageHeader {...header} />` at :454, a direct child of
 *     `<Page>` — above every GuideSection, so no fold could enclose it even if one
 *     returned. The voiced essay forks at :263, inside QuickStart, inside the
 *     "quick" GuideSection at :458.
 * So these pins take NO interaction at all: no `expandHandbook`, no click. If a fold
 * is ever reintroduced over this page, the first test reds instead of being quietly
 * clicked open.
 */
describe('§906 — the voiced Handbook is READ on first paint of /about/guide', () => {
  afterEach(() => { setFlagOverride('handbookVoice', null); cleanup(); });

  /**
   * THE DOM HALF of the first-paint law: no ancestor between the surface and the
   * container root hides it. Named per element so a failure says which one.
   * @param {Element} el @param {Element} root @param {string} label
   */
  function expectNoHiddenAncestor(el, root, label) {
    for (let node = el; node; node = node.parentElement) {
      const how = node.hasAttribute('hidden') ? 'the `hidden` attribute'
        : node.getAttribute('aria-hidden') === 'true' ? 'aria-hidden="true"'
          : node.style?.display === 'none' ? 'an inline display:none'
            : node.getAttribute('aria-expanded') === 'false' ? 'aria-expanded="false" (a shut fold)'
              : null;
      expect(
        how,
        `FIRST-PAINT LAW [${label}]: <${node.tagName.toLowerCase()}> on the host chain hides`
        + ` the surface with ${how}. A lit sentence a reader cannot see is dark.`,
      ).toBeNull();
      if (node === root) break;
    }
  }

  it('the voiced header is in the accessible DOM with NO interaction, exactly as AppViews mounts it; the essay is gone', () => {
    // No override: the SHIPPED default (handbookVoice: true, flagRegistry.js:117).
    // No prop: AppViews.jsx:46 renders `<HowToUse />`, and so does this.
    const { container } = render(<HowToUse />);

    // (b) THE PROSE. The title is the page's <h1> through PageHeader's `as`, so this
    // is the accessible tree, not a text scrape.
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1.textContent).toContain(VOICED_HEADER.title);
    // RULED-2 G3: the eyebrow is cut, so no eyebrow is read here; the cut is asserted.
    expect(container.textContent).not.toContain('The keeper’s craft');  // anchored: the h1's title is asserted present just above
    expect(container.textContent).toContain(VOICED_HEADER.subtitleLead);
    // STRICT I 1: the voiced essay left the Guide (the unit's file, item (d)).
    expectAbsentWithAnchor(container.textContent, VOICED_ANCHOR, VOICED_HEADER.subtitleLead, 'the voiced essay has left the Guide');

    // (c) THE DOM HALF of the law, for the header and for the essay separately —
    // they sit at different depths (PageHeader is a child of Page; the essay is
    // inside QuickStart inside a GuideSection), so one chain does not cover both.
    expectNoHiddenAncestor(h1, container, 'guide → voiced header');
    // The first steps' section stands where the essay stood, read with no interaction too.
    const steps = container.querySelector('#quick-start');
    expect(steps, 'the steps\' section did not render at all').toBeTruthy();
    expectNoHiddenAncestor(steps, container, 'guide → the first steps');

    // (c) THE FOLD HALF, at the DOM level this time, because this page's primitives
    // expose no fold to source-read: there is no collapsed control over the handbook
    // for a reader to have to find. This is the assertion that retires the stale
    // `expandHandbook` premise — if a fold comes back, it reds here.
    const keeperFolds = [...container.querySelectorAll('button[aria-expanded]')]
      .filter(b => /Keeper/i.test(b.textContent || ''));
    expect(
      keeperFolds.length,
      'a collapsed "Keeper" control reappeared over the guide: the voiced copy is behind'
      + ' a click again, and the pins above would be clicking it open instead of proving it.',
    ).toBe(0);
  });

  it('`standalone` is inert: the suite\'s mount and the AppViews mount render the same tree', () => {
    // The pins at the head of this file pass `standalone`; AppViews does not. If that
    // prop ever starts changing the host chain, every assertion above is being made
    // against a page no reader visits — so the equivalence is pinned, not assumed.
    const withProp = render(<HowToUse standalone />);
    const propText = withProp.container.textContent;
    withProp.unmount();
    const bare = render(<HowToUse />);
    expect(bare.container.textContent).toBe(propText);
    // Non-vacuous: both really rendered the voiced page (its header's lead).
    expect(propText).toContain(VOICED_HEADER.subtitleLead);
  });

  it('NEGATIVE CONTROL: with the flag forced OFF the same first paint carries none of either essay', () => {
    setFlagOverride('handbookVoice', false);
    const { container } = render(<HowToUse />);
    // STRICT I 1: both essays left the Guide; the steps' section is the anchor the same render prints.
    expectAbsentWithAnchor(
      container.textContent,
      VOICED_ONLY,
      STEPS,
      'handbookVoice OFF ⇒ the voiced example town is dark on first paint of the guide',
    );
    expectAbsentWithAnchor(
      container.textContent,
      VOICED_ANCHOR,
      STEPS,
      'handbookVoice OFF ⇒ the voiced essay is dark on first paint of the guide',
    );
  });
});
