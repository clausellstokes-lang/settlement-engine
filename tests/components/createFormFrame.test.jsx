/** @vitest-environment jsdom */
/**
 * createFormFrame.test.jsx: THE FRAME BOTH OF CREATE'S FORMS SHARE, ON THE GRAMMAR'S SHEET (SITE-PAGE CREATE C, 2026-12-08).
 *
 * What a visitor is promised on Basic and on Advanced, before a settlement is made: the page's root is the grammar's
 * (`.sg` > `.sg-sheet`, the working width), and the ground lists the form on the wash (so the sheet stands on paper,
 * never on the bare painting: the owner's 2026-11-10 complaint); the mode line is the sheet's first line (the crumb,
 * then the words "Builder mode" naming the one group of the two modes); the head is the grammar's (one h1, its deck); the one gold
 * action stands in the grammar's actions and the line under it in the page's two-voice line; the old plate under the
 * head is gone. The first screen and a made settlement keep today's ground. Red at the base (the column was a PAGE_MAX
 * box of stacked cards); green on the tip.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true'; // the launch-locked controls drawn (lib/launchGate.js :: launchControlsShown; the owner's word of 2026-12-18)
import { act, cleanup, fireEvent, render } from '@testing-library/react';

const M = vi.hoisted(() => ({ mobile: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => M.mobile, getIsMobile: () => M.mobile }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: { track: vi.fn(), homepageView: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
// (f): the Realm and custom content pages are closed in this release (src/lib/underDevelopment.js); an arm that sets
// `doors.open = true` reads them opened by the shared helper (tests/helpers/openDoors.js), so Place in Region's locked
// teaser is drawn. Every other arm reads the closed pages, as the release does.
const doors = vi.hoisted(() => ({ open: false }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const opened = (await import('../helpers/openDoors.js')).openDoors(actual, ['realm', 'custom-content']);
  return { ...actual, doorClosed: (name) => (doors.open ? opened.doorClosed(name) : actual.doorClosed(name)) };
});

import { useStore } from '../../src/store/index.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import { resolveViewBackground } from '../../src/config/pageBackgrounds.js';
import Disclosure from '../../src/components/primitives/Disclosure.jsx';
import DISCLOSURE_BASE from './createFormFrame.disclosureDefault.base.json';
import Button from '../../src/components/primitives/Button.jsx';
import AvailableAtLaunchPill from '../../src/components/primitives/AvailableAtLaunchPill.jsx';

const INITIAL = useStore.getState();
afterEach(() => { cleanup(); useStore.setState(INITIAL, true); M.mobile = false; doors.open = false; vi.unstubAllEnvs(); });

function seat(mode) {
  useStore.setState({
    ...INITIAL, settlement: null, wizardMode: mode,
    auth: { ...INITIAL.auth, tier: 'premium', role: 'user', user: { id: 'u1' } },
  }, true);
}

// RE-AIMED (FIX 1; PHONE VIEW 1, GenerateWizard.jsx: at a phone's width Builder mode is not drawn, the pick of a size and
// the one button stay; the form of POP-UPS 8's re-aim of createBasicCensus): each phone arm held the desk's form on the
// phone; on the phone no part of either form is drawn and the six sizes stand. The desk arms are as they were.
function phoneDrawsNoForm(container) {
  expect(container.querySelector('.cr-modes'), 'no mode line on the phone').toBeNull();
  expect(container.querySelectorAll('select, .cr-chips').length, 'no field of the form on the phone').toBe(0);
  expect(container.querySelector('[data-testid="pre-gen-options"]'), 'no part of Advanced on the phone').toBeNull();
  const sizes = [...container.querySelectorAll('button, [role="radio"]')]
    .map((el) => (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim())
    .filter((n) => /^(Thorpe|Hamlet|Village|Town|City|Metropolis)\d/.test(n));
  expect(sizes.length, 'the six sizes stand on the phone').toBe(6);
}

describe('Create\'s two forms stand on the grammar\'s working sheet, on the wash', () => {
  for (const mode of ['basic', 'advanced']) {
    for (const mobile of [false, true]) {
      test(`${mode}, ${mobile ? 'phone' : 'desk'}`, () => {
        M.mobile = mobile;
        seat(mode);
        const { container } = render(<GenerateWizard isMobile={mobile} />);
        if (mobile) { phoneDrawsNoForm(container); return; }
        const root = container.firstElementChild;
        expect(root.classList.contains('sg'), 'the page\'s root is the grammar\'s').toBe(true);
        const sheet = root.querySelector(':scope > .sg-sheet');
        expect(sheet, 'one working sheet').not.toBeNull();
        expect(sheet.classList.contains('sg-sheet--reading')).toBe(false);
        // the ground: this form's page is listed on the wash, the working width, Create's outline
        const g = resolveViewBackground({ view: 'generate', wizardMode: mode });
        expect([g.ground, g.washName, g.width]).toEqual(['wash', 'create', 'working']);
        // the mode line is the sheet's first line
        const modes = sheet.firstElementChild;
        expect(modes.classList.contains('cr-modes')).toBe(true);
        // the owner's name (2026-12-09, "Do it"): the crumb "Create" is named "Back to Create" (its word and act kept);
        // the visible words "Builder mode", plain text and not a control, stand between it and the two modes and name
        // their group (aria-labelledby), where the group was "Generation mode" by an aria-label alone
        const crumb = modes.querySelector('button[aria-label="Back to Forge"]');
        expect(crumb, 'the crumb is named "Back to Forge"').not.toBeNull();
        expect(crumb.textContent).toBe('Forge');
        expect(modes.querySelector('[aria-label="Create, change mode"]')).toBeNull();
        const group = modes.querySelector('[role="group"]');
        expect(group.hasAttribute('aria-label'), 'the group is named by the visible words, not a hidden label').toBe(false);
        const named = document.getElementById(group.getAttribute('aria-labelledby') || '');
        expect(named, 'the group is labelled by an element on the page').not.toBeNull();
        expect(named.textContent).toBe('Builder mode');
        expect(named.closest('button, a, input, select, [role="button"], [tabindex]'), 'the words are not a control').toBeNull();
        expect(named.parentElement).toBe(modes);
        expect([...modes.children].map((c) => c.textContent))
          .toEqual(['Forge', '\u00b7', 'Builder mode', 'BasicAdvanced']);
        expect([...group.querySelectorAll('button')].map((b) => [b.textContent, b.getAttribute('aria-pressed')]))
          .toEqual([['Basic', String(mode === 'basic')], ['Advanced', String(mode === 'advanced')]]);
        // the head: one h1, the grammar's, with its deck
        const h1s = container.querySelectorAll('h1');
        expect(h1s.length).toBe(1);
        expect(h1s[0].parentElement.classList.contains('sg-head')).toBe(true);
        expect(h1s[0].textContent).toBe('Forge a settlement');
        expect(h1s[0].parentElement.querySelector('.sg-deck'), 'no deck under the head (C2, C3)').toBeNull();
        expect(container.querySelector('[data-testid="create-intro-plate"]'), 'the plate under the head is gone').toBeNull();
        // the one gold action, and no line under it (N-90 point 3 (b): no forecast of the wait)
        const forge = [...sheet.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Forge a settlement');
        expect(forge.parentElement.classList.contains('sg-actions')).toBe(true);
        expect(forge.parentElement.nextElementSibling, 'nothing stands under the button').toBeNull();
      });
    }
  }

  for (const mobile of [false, true]) {
    test(`basic, ${mobile ? 'phone' : 'desk'}: Archetype is a section of the sheet, its chips on the paper`, () => {
      M.mobile = mobile;
      seat('basic');
      const { container, getByText } = render(<GenerateWizard isMobile={mobile} />);
      if (mobile) { phoneDrawsNoForm(container); return; }
      const h2 = [...container.querySelectorAll('h2')].find((h) => h.textContent === 'Archetype');
      expect(h2, 'Archetype is the grammar\'s h2').toBeTruthy();
      expect(h2.parentElement.matches('.sg-sheet section.cr-section')).toBe(true);
      const sheet = container.querySelector('.sg-sheet');
      for (const name of ['Balanced', 'Mining colony', 'Safe province capital']) {
        let el = getByText(name, { exact: false }).closest('button').parentElement;
        while (el && el !== sheet) {
          expect(el.style.background || el.style.backgroundColor, `no fill between "${name}" and the sheet`).toBe('');
          expect(el.style.border, `no box between "${name}" and the sheet`).toMatch(/^(0px)?$/);
          el = el.parentElement;
        }
      }
    });
  }

  // UNIT (5), SITE-PAGE CREATE D (2026-12-08): Basic's own fields on the sheet. Foundations is a section of the sheet
  // under the grammar's h2; nothing between a control and the sheet paints a fill or draws a box.
  // RE-AIMED (2026-12-22, FORM 1; the owner's words, "not dropdowns but selections", "random name should not be a box"): the
  // eight selects are eight groups of choices, each its printed label over the form's one rule of columns, one below the
  // other; the name is a line to write on under the same label.
  for (const mobile of [false, true]) {
    test(`basic, ${mobile ? 'phone' : 'desk'}: Foundations is a section of the sheet, each field on the paper`, () => {
      M.mobile = mobile;
      seat('basic');
      const { container } = render(<GenerateWizard isMobile={mobile} />);
      if (mobile) { phoneDrawsNoForm(container); return; }
      const sheet = container.querySelector('.sg-sheet');
      const h2 = [...container.querySelectorAll('h2')].find((h) => h.textContent === 'Foundations');
      expect(h2, 'Foundations is the grammar\'s h2').toBeTruthy();
      const section = h2.parentElement;
      expect(section.matches('.sg-sheet section.cr-section')).toBe(true);
      expect(section.querySelector(':scope > p.sg-help-line'), 'no line under the heading (STRICT C, row B11)').toBeNull();
      const grid = section.querySelector('.cr-found');
      expect(grid, 'the groups stand one below the other').not.toBeNull();
      expect(section.querySelector('select'), 'no dropdown').toBeNull();
      const controls = [...section.querySelectorAll('.cr-chips, input[type="text"]')];
      expect(controls.length, 'the eight groups and the name').toBe(9);
      for (const el of controls) {
        const field = el.closest('.sg-field, [role="group"]');
        const who = field?.firstElementChild.textContent;
        expect(field, `"${who}" stands under a label of its own`).not.toBeNull();
        expect(field.parentElement, `"${who}" is one of the section's own rows`).toBe(grid);
        expect(field.firstElementChild.matches('p.sg-label.cr-group'), `"${who}" under the archetypes' own label`).toBe(true);
        expect(el.getAttribute('style'), `"${who}" carries no drawing of its own`).toBeNull();
        let up = field;
        while (up && up !== sheet) {
          expect(up.style.background || up.style.backgroundColor, `no fill between "${who}" and the sheet`).toBe('');
          expect(up.style.border, `no box between "${who}" and the sheet`).toMatch(/^(0px)?$/);
          expect(up.classList.contains('sf-readable-strip'), `no plate between "${who}" and the sheet`).toBe(false);
          up = up.parentElement;
        }
        expect(up, `"${who}" is on the sheet`).toBe(sheet);
      }
    });
  }

  // RULING (2) OF THE SAMPLE'S RULINGS (SITE-PAGE CREATE D, 2026-12-08): on the sheet no tick and no ring is printed
  // (the "✓ " before the chosen archetype, the "○ " before "No. Historical mode"); the chosen chip is still told from
  // the others by more than its ink: `aria-pressed` and its weight (800 against 600).
  for (const mobile of [false, true]) {
    test(`basic, ${mobile ? 'phone' : 'desk'}: no tick, no ring; the chosen chip told by its weight and aria-pressed`, () => {
      M.mobile = mobile;
      seat('basic');
      const { container } = render(<GenerateWizard isMobile={mobile} />);
      if (mobile) { phoneDrawsNoForm(container); return; }
      const section = [...container.querySelectorAll('h2')].find((h) => h.textContent === 'Archetype').parentElement;
      const chips = [...section.querySelectorAll('button[aria-pressed]')];
      expect(chips.length, 'the archetypes').toBeGreaterThanOrEqual(17);
      const chosen = () => chips.filter((b) => b.getAttribute('aria-pressed') === 'true');
      // RE-AIMED 2026-12-22 (RUN 2, 036184f634, Balanced is the default the form shows and forges with); MEND 1 (D) had none chosen on arrival
      expect(chosen().map((b) => b.textContent), 'on arrival the default is chosen').toEqual(['Balanced']);
      fireEvent.click(chips.find((b) => b.textContent !== 'Balanced'));
      expect(chosen().map((b) => b.textContent), 'another press moves the choice').not.toContain('Balanced'); // anchored: Balanced is chosen on the line above
      fireEvent.click(chips.find((b) => b.textContent === 'Balanced'));
      const on = chosen();
      expect(on.map((b) => b.textContent), 'one chosen, printed bare').toEqual(['Balanced']);
      expect(on[0].style.fontWeight).toBe('800');
      for (const b of chips.filter((x) => x.getAttribute('aria-pressed') === 'false')) {
        expect(b.style.fontWeight, `"${b.textContent}" is set lighter`).toBe('600');
      }
      expect(chips.some((b) => /^[✓○]/.test(b.textContent)), 'a tick printed on a chip').toBe(false);
      const magic = [...container.querySelectorAll('[role="group"]')].find((g) => g.firstElementChild.textContent === 'Magic in the world');
      expect([...magic.querySelectorAll('button')].map((o) => o.textContent)).toEqual(['Yes', 'No']);
    });
  }

  // ADVANCED AT A DESK, ON THE SHEET (SITE-PAGE CREATE G, 2026-12-09, a part a commit; built whole at SITE-PAGE CREATE V,
  // 2026-12-12). The panel's four parts (the fieldset's children: Character, Foundations with Fine-tune, the constraints,
  // Place in Region) are each a section of the sheet under the grammar's h2, with no card, band, corner or shadow drawn
  // and no text set under 14 px in them. Until every part was rebuilt, a part not yet rebuilt was held equal byte for
  // byte to a base render taken at 4d1d4d2f2 (`createFormFrame.advancedDesk.base.json`, retired with that arm, E-133
  // row 4); the arm below holds the built form whole in its place.
  const PARTS = ['Archetype', 'Foundations', 'Institutions, services and exports', 'Place in a campaign'];
  const seatTier = (tier) => useStore.setState({ ...INITIAL, settlement: null, wizardMode: 'advanced', auth: { ...INITIAL.auth, tier, role: 'user', user: { id: 'u1' } } }, true);
  const partsOf = (root) => [...root.querySelector('[data-testid="pre-gen-options"]').children];
  // Nothing in a rebuilt part draws a card, a band, a corner or a shadow, or sets text under 14 px (inline: the house
  // draws its boxes by inline style; the sheet's devices are classes of the grammar and of createForms.css). A control's
  // own face (the page's square chip, crChip.js, as on Basic) is the sheet's instrument, not a box: its size is held.
  function drawsNothing(part, who, skip = () => false) {
    for (const el of [part, ...part.querySelectorAll('*')]) {
      if (skip(el)) continue;
      const st = el.style; const name = `${who}: <${el.tagName.toLowerCase()} ${el.className || ''}> "${(el.textContent || '').slice(0, 30)}"`;
      if (st.fontSize) expect(parseFloat(st.fontSize), `no text under 14 px (${name})`).toBeGreaterThanOrEqual(14);
      if (el.closest('button, select, input, [role="button"]')) continue;
      expect(st.background || st.backgroundColor, `no fill (${name})`).toBe('');
      expect(st.border || st.borderTop || st.borderBottom, `no box or band edge (${name})`).toMatch(/^(0px|0)?$/);
      expect(st.borderRadius, `no corner (${name})`).toBe('');
      expect(st.boxShadow, `no shadow (${name})`).toBe('');
    }
  }
  for (const tier of ['free', 'premium']) {
    test(`advanced, desk, ${tier}: the panel is the sheet's four sections; every fold opened, no card, band, corner, shadow or text under 14 px`, () => {
      M.mobile = false;
      seatTier(tier);
      // Set to the new truth (8305b15db3, 2026-12-24: the Library's "New campaign" is hidden): the section is drawn for a member who HAS a campaign.
      if (tier === 'premium') useStore.setState({ campaigns: [{ id: 'c1', name: 'The Marches' }] });
      const { container } = render(<GenerateWizard isMobile={false} />);
      const parts = partsOf(container);
      expect(parts.length, 'four parts').toBe(4);
      // Place in Region is a member's: a free account is shown none of it while the Realm and custom content are closed
      const sections = parts.map((p) => (p.matches('section') ? p : p.querySelector(':scope > section')));
      const drawn = tier === 'premium' ? PARTS : PARTS.slice(0, 3);
      expect(parts[3].children.length, 'Place in Region: a member\'s alone').toBe(tier === 'premium' ? 1 : 0);
      expect(sections.slice(0, drawn.length).map((sec) => sec?.matches('.sg-sheet section.cr-section') && sec.querySelector(':scope > h2')?.firstChild.textContent))
        .toEqual(drawn);
      // every fold opened: Fine-tune and the three constraint folds, then each panel's groups by their heads
      for (const head of [...container.querySelectorAll('[data-testid="pre-gen-options"] section.sheet-fold > button[aria-expanded="false"]')]) fireEvent.click(head);
      expect([...container.querySelectorAll('section.sheet-fold > button')].map((b) => b.getAttribute('aria-expanded')))
        .toEqual(['true', 'true', 'true', 'true']);
      // L36 (CURES AFTER 7): the groups' heads are pressed in one act, so the form draws once after them, not once per head
      // (one draw per head over the form's eleven thousand nodes took 17 to 18 s of the 20 s a case may take); the same heads,
      // found as before, each pressed once, and the count of opened groups asserted as before.
      const groupHeads = [...container.querySelectorAll('.sheet-fold-body button[aria-expanded="false"]:not([aria-label^="Help: "])')];
      act(() => { for (const head of groupHeads) head.click(); });
      expect(container.querySelectorAll('.sheet-fold-body button[aria-expanded="true"]').length, 'the panels\' groups opened').toBeGreaterThan(10);
      const helpOwn = (el) => !!el.closest('button[aria-label^="Help: "]');
      parts.forEach((part, k) => drawsNothing(part, `part ${k + 1}`, helpOwn));
    });

    test(`advanced, desk, ${tier}: Archetype is a section of the sheet; no card, band, corner, shadow or text under 14 px`, () => {
      M.mobile = false;
      seatTier(tier);
      const { container } = render(<GenerateWizard isMobile={false} />);
      const h2 = [...container.querySelectorAll('h2')].find((h) => h.textContent === 'Archetype');
      expect(h2, 'Archetype is the grammar\'s h2').toBeTruthy();
      const section = h2.parentElement;
      expect(section.matches('.sg-sheet section.cr-section')).toBe(true);
      expect(partsOf(container)[0], 'the panel\'s first part').toBe(section);
      const lines = [...section.querySelectorAll(':scope > p.sg-help-line')].map((p) => p.textContent);
      expect(lines).toEqual([]);
      drawsNothing(section, 'Archetype');
      let up = section.parentElement; const sheet = container.querySelector('.sg-sheet');
      while (up && up !== sheet) { expect(up.style.background || up.style.backgroundColor, 'no fill under Archetype').toBe(''); up = up.parentElement; }
      // ruling (2): the three ticks off, the chosen one dark and heavier (Balanced, the default; RE-AIMED 2026-12-22, FORM 1: was Random), told by aria-pressed
      const chips = [...section.querySelectorAll('button[aria-pressed]')];
      expect(chips.length, 'Random, the archetypes, Custom').toBe(19);
      expect([chips[0].textContent, chips[18].textContent]).toEqual(['Random', 'Custom']);
      expect(chips.some((b) => /^[✓○]/.test(b.textContent)), 'a tick printed on a chip').toBe(false);
      const on = chips.filter((b) => b.getAttribute('aria-pressed') === 'true');
      expect(on.map((b) => [b.textContent, b.style.fontWeight])).toEqual([['Balanced', '800']]);
      for (const b of chips.filter((x) => x.getAttribute('aria-pressed') === 'false')) expect(b.style.fontWeight).toBe('600');
      // the five sliders are the page's slider rows, drawn by class
      const ranges = [...section.querySelectorAll('input[type="range"]')];
      expect(ranges.map((r) => r.getAttribute('aria-label'))).toEqual(['Crime', 'Economy', 'Magic', 'Military', 'Religion']);
      for (const r of ranges) {
        expect(r.closest('.cr-slider')?.parentElement.classList.contains('cr-sliders'), 'a row of the sliders').toBe(true);
        // drawn by the class alone (src/styles/inkSlider.css): its style holds one number, where the thumb stands, and nothing else
        expect(r.className, 'the slider in the ink of the look').toBe('ink-slider');
        expect(r.getAttribute('style'), 'the track carries no drawing of its own').toMatch(/^--at: [\d.]+;$/);
      }
    });

    // (b) FOUNDATIONS' BAND AND FINE-TUNE'S INSIDES (SITE-PAGE CREATE H, 2026-12-09). Foundations is the sheet's
    // section on both paths (the grammar's h2 and its line, the fields in the section's grid), and Fine-tune's insides
    // (the nearby resources and the stresses) draw no box, band, swatch or small type, opened at Random and by hand.
    // The Fine-tune Disclosure's OWN section and button are section (c)'s (Disclosure's opt-in prop): left out here.
    // The four states of a resource chip stay told apart by more than colour (the chair's ruling for (b)): off as plain
    // words at a light weight, allow as the chosen blot at a heavy weight (unit (36)'s add), abundant and depleted by their word;
    // no chip gains a pressed or selected state the census does not list.
    test(`advanced, desk, ${tier}: Foundations is a section of the sheet; no card, band, corner, shadow or text under 14 px`, () => {
      M.mobile = false;
      seatTier(tier);
      const { container } = render(<GenerateWizard isMobile={false} />);
      const h2 = [...container.querySelectorAll('h2')].find((h) => h.textContent === 'Foundations');
      expect(h2, 'Foundations is the grammar\'s h2').toBeTruthy();
      const section = h2.parentElement;
      expect(section.matches('.sg-sheet section.cr-section[data-section-id="config"]')).toBe(true);
      expect(partsOf(container)[1], 'the panel\'s second part').toBe(section);
      expect([...section.querySelectorAll(':scope > p.sg-help-line')].map((p) => p.textContent))
        .toEqual([]);
      expect(section.querySelector(':scope > .cr-found'), 'the section\'s groups').not.toBeNull();
      expect(section.querySelector('select'), 'no dropdown').toBeNull();
      const magic = [...section.querySelectorAll('[role="group"]')].find((g) => g.firstElementChild.textContent === 'Magic in the world');
      expect([...magic.querySelectorAll('button')].map((o) => o.textContent), 'ruling (2): no ring').toEqual(['Yes', 'No']);
      const disc = () => section.querySelector('section');
      // The "?" marks are the shared HelpPopover (src/components/compendium/HelpPopover.jsx, four callers), drawn as on
      // Basic's sheet: a shared primitive is used as it is drawn, never changed under another page; listed for the chair.
      // (c): the Fine-tune Disclosure is drawn on the sheet (its opt-in `sheet`), so its own section and button are
      // held by `drawsNothing` too; it stays a button with aria-expanded and aria-controls, its glyph and its hint.
      const discOwn = (el) => !!el.closest('button[aria-label^="Help: "]');
      const open = disc().querySelector(':scope > button');
      expect(open.textContent).toBe('▴Resources and crises');
      expect(disc().matches('section.sheet-fold'), 'Fine-tune is the sheet\'s fold').toBe(true);
      expect([open.getAttribute('aria-expanded'), open.getAttribute('style')]).toEqual(['false', null]);
      expect(open.querySelector('.sheet-fold-hint'), 'no folded hint (STRICT C, row A7)').toBeNull();
      fireEvent.click(open);
      expect(open.getAttribute('aria-expanded')).toBe('true');
      expect(document.getElementById(open.getAttribute('aria-controls'))?.classList.contains('sheet-fold-body')).toBe(true);
      drawsNothing(section, 'Foundations, Fine-tune at Random', discOwn);
      // by hand: the resources' and the stresses' own Random off; every state a chip can take is drawn
      const st = useStore.getState();
      const offered = [...section.querySelectorAll('button[title="May be chosen at random"]')].map((b) => b.textContent);
      expect(offered.length, 'the random pool is drawn').toBeGreaterThan(3);
      const randoms = [...section.querySelectorAll('.cr-fine-tools button[aria-pressed="true"]')].filter((b) => b.textContent === 'Random');
      expect(randoms.length, 'the resources\' Random and the stresses\'').toBe(2);
      for (const b of randoms) fireEvent.click(b);
      act(() => { st.updateConfig({ selectedStresses: ['famine'] }); });
      const keys = useStore.getState().config.nearbyResources || [];
      act(() => {
        useStore.getState().updateConfig({ nearbyResources: keys.slice(0, 3), nearbyResourcesState: { [keys[1]]: 'abundant', [keys[2]]: 'depleted' } });
      });
      drawsNothing(section, 'Foundations, Fine-tune by hand', discOwn);
      const chips = [...section.querySelectorAll('button[title]')].filter((b) => /^(Not included|Included|Abundant|Depleted)$/.test(b.title));
      const face = (re) => chips.find((b) => re.test(b.title));
      const off = face(/^Not included$/); const allow = face(/^Included$/);
      // CURES LOOK B 2, unit (36)'s add: the edges give way to the kit's ink (allow the chosen blot, off plain words)
      const inked = (b) => [b.classList.contains('sf-blot'), b.style.getPropertyValue('--blot-ink'), b.hasAttribute('data-sf-words'), b.style.fontWeight];
      expect(inked(off), 'off: plain words, light').toEqual([false, '', true, '400']);
      expect(inked(allow), 'allow: the chosen blot, heavy').toEqual([true, 'var(--oc-btn-blotchosen)', false, '700']);
      expect(face(/^Abundant$/).textContent.startsWith('Abundant'), 'abundant: its word').toBe(true);
      expect(face(/^Depleted$/).textContent.startsWith('Depleted'), 'depleted: its word').toBe(true);
      for (const b of chips) expect(b.hasAttribute('aria-pressed'), `"${b.textContent}" gains no pressed state`).toBe(false);
      // the chosen stress: dark and heavier, no tick (ruling (2)), told by the aria-pressed it already carries
      const stresses = [...section.querySelectorAll('.cr-fine button[aria-pressed]')].filter((b) => !/^(Random)$/.test(b.textContent));
      const chosen = stresses.filter((b) => b.getAttribute('aria-pressed') === 'true');
      expect(chosen.length).toBe(1);
      expect(chosen[0].style.fontWeight).toBe('800');
      expect(stresses.some((b) => /✓/.test(b.textContent)), 'a tick printed on a stress').toBe(false);
    });
  }

  // (d) THE CONSTRAINTS' BAND (SITE-PAGE CREATE H, 2026-12-09): the panel's third part is the sheet's section: the
  // grammar's h2 and its line, Clear all and its count beside the line, the three folds as Disclosure's `sheet` form
  // (each still a button with aria-expanded, its name and hint today's), each fold's hint line the grammar's. The three
  // panels inside the folds (Institutions, Services, Trade) are section (e)'s: left out of `drawsNothing` here.
  for (const tier of ['free', 'premium']) {
    test(`advanced, desk, ${tier}: the constraints are a section of the sheet; no card, band, corner, shadow or text under 14 px`, () => {
      M.mobile = false;
      seatTier(tier);
      const { container } = render(<GenerateWizard isMobile={false} />);
      const h2 = [...container.querySelectorAll('h2')].find((h) => h.textContent === 'Institutions, services and exports');
      expect(h2, 'the constraints\' heading is the grammar\'s h2').toBeTruthy();
      const section = h2.parentElement;
      expect(section.matches('.sg-sheet section.cr-section')).toBe(true);
      expect(partsOf(container)[2], 'the panel\'s third part').toBe(section);
      expect(section.querySelector(':scope > .cr-line-tools > p.sg-help-line'), 'no line (STRICT C, row A20)').toBeNull();
      const clear = [...section.querySelectorAll('button')].find((b) => b.textContent === 'Clear all');
      expect([clear?.disabled, clear?.parentElement.textContent]).toEqual([true, 'Nothing forced or excludedClear all']);
      const folds = [...section.querySelectorAll('section')];
      expect(folds.map((f) => f.className)).toEqual(['sheet-fold', 'sheet-fold', 'sheet-fold']);
      const heads = folds.map((f) => f.querySelector(':scope > button'));
      expect(heads.map((b) => [b.textContent, b.getAttribute('aria-expanded')])).toEqual([
        ['▴Institutions', 'false'], ['▴Services', 'false'], ['▴Exports', 'false'],
      ]);
      for (const b of heads) fireEvent.click(b);
      const hints = folds.map((f) => f.querySelector(':scope > .sheet-fold-body > p.sg-help-line')?.textContent);
      expect(hints).toEqual([undefined, 'A forced service is offered only where its institution stands.', undefined]);
      // (e) is rebuilt a panel a commit (SITE-PAGE CREATE I): a panel not yet rebuilt is left out here; Trade's is in
      const pending = folds.filter((f) => !PANELS_REBUILT.includes(f.querySelector(':scope > button .sheet-fold-title')?.textContent));
      const panelInside = (el) => pending.some((f) => f.contains(el.closest('.sheet-fold-body > :not(.sg-help-line)'))) || !!el.closest('button[aria-label^="Help: "]');
      drawsNothing(section, 'the constraints', panelInside);
    });
  }

  // (e) THE THREE PANELS INSIDE THE FOLDS, a panel a commit (SITE-PAGE CREATE I, 2026-12-09). Trade Dynamics first, with
  // the strip the three panels share (ControlsStrip: its only callers are these panels): no band, no tinted ground, no
  // coloured stripe, no text under 14 px; every word as printed today; a good's state told by more than colour (forced:
  // heavy, its word; excluded: struck through, its word), no control gaining a pressed state.
  // (e2) Available Services (SITE-PAGE CREATE P, unit 3): its houses' heads and its service rows the sheet's, as Trade's;
  // a house's open state told by its mark and aria-expanded, a service's state by its word and weight or strike.
  // (e3) Institutions (SITE-PAGE CREATE U): its categories' heads and its houses' rows the sheet's, as Services'.
  const PANELS_REBUILT = ['Exports', 'Services', 'Institutions'];
  for (const tier of ['free', 'premium']) {
    test(`advanced, desk, ${tier}: Trade Dynamics' panel is the sheet's; no band, ground, stripe or text under 14 px`, () => {
      M.mobile = false;
      seatTier(tier);
      const { container } = render(<GenerateWizard isMobile={false} />);
      const fold = [...container.querySelectorAll('section.sheet-fold')].find((f) => /^▴Exports$/.test(f.textContent));
      fireEvent.click(fold.querySelector(':scope > button'));
      const body = fold.querySelector(':scope > .sheet-fold-body');
      const strip = body.querySelector('.cr-strip');
      expect(strip, 'the strip is the sheet\'s line').not.toBeNull();
      const pressedBefore = [...body.querySelectorAll('[aria-pressed]')].length;
      fireEvent.click([...strip.querySelectorAll('button')].find((b) => b.textContent === 'Expand all'));
      const goods = [...body.querySelectorAll('[role="button"].cr-good')];
      expect(goods.length, 'every good').toBeGreaterThan(10);
      fireEvent.click(goods[0]); fireEvent.click(goods[0]); // allow > force > exclude
      fireEvent.click(goods[1]); // allow > force
      const now = [...body.querySelectorAll('[role="button"].cr-good')];
      const label = (g) => g.lastElementChild.textContent;
      expect([label(now[0]), now[0].classList.contains('cr-good--excluded')], 'excluded: its word, struck').toEqual(['\u2715 Excluded', true]);
      expect([label(now[1]), now[1].classList.contains('cr-good--forced')], 'forced: its word, heavy').toEqual(['\u25c6 Forced', true]);
      expect([label(now[2]), now[2].className], 'allowed: its word, plain').toEqual(['\u25cb Allowed', 'cr-good']);
      expect([...body.querySelectorAll('[aria-pressed]')].length, 'no control gains a pressed state').toBe(pressedBefore);
      expect(strip.textContent).toMatch(/Forced \(1\)Excluded \(1\)/);
      drawsNothing(body, 'Trade Dynamics');
    });
  }

  for (const tier of ['free', 'premium']) {
    test(`advanced, desk, ${tier}: Available Services' panel is the sheet's; no band, ground, stripe or text under 14 px`, () => {
      M.mobile = false;
      seatTier(tier);
      const { container } = render(<GenerateWizard isMobile={false} />);
      const fold = [...container.querySelectorAll('section.sheet-fold')].find((f) => f.querySelector(':scope > button .sheet-fold-title')?.textContent === 'Services');
      fireEvent.click(fold.querySelector(':scope > button'));
      const body = fold.querySelector(':scope > .sheet-fold-body');
      const strip = body.querySelector('.cr-strip');
      const pressedBefore = [...body.querySelectorAll('[aria-pressed]')].length;
      fireEvent.click([...strip.querySelectorAll('button')].find((b) => b.textContent === 'Expand all'));
      const heads = [...body.querySelectorAll('button[aria-expanded]')].filter((b) => / services$/.test(b.getAttribute('aria-label') || ''));
      expect(heads.length, 'every house a head').toBeGreaterThan(5);
      expect(heads.filter((b) => b.getAttribute('aria-expanded') !== 'true' || !b.textContent.endsWith('▾')).length, 'open: aria-expanded and its mark').toBe(0);
      const every = [...body.querySelectorAll('[role="button"].svc-card-row')];
      expect(every.length, 'every service of every house').toBeGreaterThan(10);
      const start = every.map((g) => every.indexOf(g)).filter((i) => every[i].lastElementChild.textContent === '○ Allowed'); // row 314: one left out unless pressed starts excluded
      const rows = start.map((i) => every[i]);
      fireEvent.click(rows[0]); fireEvent.click(rows[0]); // allow > force > exclude
      fireEvent.click(rows[1]); // allow > force
      const now = start.map((i) => body.querySelectorAll('[role="button"].svc-card-row')[i]);
      const label = (g) => g.lastElementChild.textContent;
      expect([label(now[0]), now[0].classList.contains('cr-good--excluded')], 'excluded: its word, struck').toEqual(['\u2715 Excluded', true]);
      expect([label(now[1]), now[1].classList.contains('cr-good--forced')], 'forced: its word, heavy').toEqual(['\u25c6 Forced', true]);
      expect([label(now[2]), now[2].className], 'allowed: its word, plain').toEqual(['\u25cb Allowed', 'svc-card-row cr-good']);
      expect([...body.querySelectorAll('[aria-pressed]')].length, 'no control gains a pressed state').toBe(pressedBefore);
      expect(strip.textContent).toMatch(/Forced \(1\)Excluded \(1\)/);
      drawsNothing(body, 'Available Services');
    });
  }

  // (e3) Institutions (SITE-PAGE CREATE U, E-133; P's resume plan point 2): each category's head is Available Services'
  // house head (its counts heavy, no tint), each house Services' row: its state told by its word and its weight or strike,
  // never by a stripe or a ground; "NN%" and "excl." the row's meta words; no control gains a pressed state.
  for (const tier of ['free', 'premium']) {
    test(`advanced, desk, ${tier}: Institutions' panel is the sheet's; no band, ground, stripe or text under 14 px`, () => {
      M.mobile = false;
      seatTier(tier);
      const { container } = render(<GenerateWizard isMobile={false} />);
      const fold = [...container.querySelectorAll('section.sheet-fold')].find((f) => /^▴Institutions/.test(f.querySelector(':scope > button').textContent));
      fireEvent.click(fold.querySelector(':scope > button'));
      const body = fold.querySelector(':scope > .sheet-fold-body');
      const strip = body.querySelector('.cr-strip');
      const pressedBefore = [...body.querySelectorAll('[aria-pressed]')].length;
      // each category opened by its own head (the grid's Expand All opens them only after a Collapse All: named, not cured)
      const headsNow = () => [...body.querySelectorAll('button[aria-expanded]')].filter((b) => /[▴▾]$/.test(b.textContent));
      for (const h of headsNow()) if (h.getAttribute('aria-expanded') !== 'true') fireEvent.click(h);
      const heads = headsNow();
      expect(heads.length, 'every category a head').toBeGreaterThan(3);
      expect(heads.filter((b) => b.getAttribute('aria-expanded') !== 'true' || !b.textContent.endsWith('▾')).length, 'open: aria-expanded and its mark').toBe(0);
      expect(heads.every((b) => b.querySelector('.cr-group-name')), 'each head names its category as a house head does').toBe(true);
      const rows = () => [...body.querySelectorAll('[role="button"].cr-good')];
      expect(rows().length, 'every house of every category').toBeGreaterThan(10);
      const plain = rows().filter((g) => !g.title.startsWith('Required') && !g.title.startsWith('Out-of-tier'));
      const [a, b, c] = plain.map((g) => g.querySelector('.cr-good-name').textContent);
      const row = (name) => rows().find((g) => g.querySelector('.cr-good-name').textContent === name);
      const word = (g) => g.querySelector('.cr-good-state')?.textContent ?? null;
      fireEvent.click(row(a)); fireEvent.click(row(a)); // allow > forced > excluded
      fireEvent.click(row(b)); // allow > forced
      expect([word(row(a)), row(a).className], 'excluded: its word, struck').toEqual(['✕ Excluded', 'cr-good cr-good--excluded']);
      expect([word(row(b)), row(b).className], 'forced: its word, heavy').toEqual(['◆ Forced', 'cr-good cr-good--forced']);
      expect([word(row(c)), row(c).className], 'allowed: its word, plain').toEqual(['○ Allowed', 'cr-good']);
      const req = rows().find((g) => g.title.startsWith('Required'));
      if (req) {
        const name = req.querySelector('.cr-good-name').textContent;
        expect([word(row(name)), row(name).className], 'required: its word, plain').toEqual(['Required', 'cr-good']);
        fireEvent.click(row(name)); // required > overridden
        expect([word(row(name)), row(name).className], 'overridden: its word, struck').toEqual(['✕ Required, excluded', 'cr-good cr-good--excluded']);
      }
      const meta = [...body.querySelectorAll('.cr-good-meta')].map((m) => m.textContent);
      expect(meta.length, 'a row\'s meta words are drawn').toBeGreaterThan(0);
      expect(meta.filter((t) => !/^(\d+%|one of a set)$/.test(t)), 'a row\'s meta words are its share and "one of a set"').toEqual([]);
      const heavy = heads.flatMap((h) => [...h.querySelectorAll('.cr-goods-strong')].map((s) => s.textContent));
      expect([heavy.some((t) => / forced$/.test(t)), heavy.some((t) => / excluded$/.test(t))], 'a category\'s counts are heavy').toEqual([true, true]);
      expect([...body.querySelectorAll('[aria-pressed]')].length, 'no control gains a pressed state').toBe(pressedBefore);
      expect(strip.textContent).toMatch(/Forced \(1\)Excluded \(\d\)/);
      drawsNothing(body, 'Institutions');
    });
  }

  // (f) PLACE IN REGION AND THE CLOSE-OUT (SITE-PAGE CREATE V, E-133 row 3): each a section of the sheet, as the
  // constraints' section is (the grammar's h2, its help line), not a card: no edge, stripe, band, ground, chip box or
  // text under 14 px. Place in Region's fields are the grammar's in the page's grid. ITS LOCKED PURCHASE CONTROL
  // ("Upgrade", gold, disabled while purchases are closed, its Available at launch pill) KEEPS ITS ACT, ITS WORDS AND
  // ITS GOLD EXACTLY: it is drawn as the shared Button draws that control, byte for byte. "Forge a draft" stays the one
  // gold action: neither section holds another button.
  for (const tier of ['free', 'premium']) {
    test(`advanced, desk, ${tier}: Place in Region is a section of the sheet; no card, band, corner, shadow or text under 14 px`, () => {
      M.mobile = false;
      seatTier(tier);
      const { container } = render(<GenerateWizard isMobile={false} />);
      const part = () => partsOf(container)[3];
      const card = () => part().querySelector('[data-testid="place-in-region-card"]');
      if (tier === 'free') {
        // closed pages: nothing is sold and nothing drawn (the teaser sells the Realm and custom content)
        expect(part().children.length, 'a free account sees nothing while the pages are closed').toBe(0);
        cleanup(); doors.open = true; seatTier(tier);
        const opened = render(<GenerateWizard isMobile={false} />);
        const section = partsOf(opened.container)[3].querySelector('[data-testid="place-in-region-card"]');
        expect(section.matches('.sg-sheet section.cr-section'), 'the teaser is a section of the sheet').toBe(true);
        const h2 = section.firstElementChild;
        expect([h2.tagName, h2.firstChild.textContent, h2.querySelector('.cr-h2-note')?.textContent]).toEqual(['H2', 'Place in a campaign', 'Cartographer']);
        expect(section.getAttribute('aria-labelledby')).toBe(h2.id);
        const buttons = [...section.querySelectorAll('button')];
        expect(buttons.map((b) => b.textContent), 'one control, the locked Upgrade').toEqual(['UpgradeAvailable at launch']);
        const [upgrade] = buttons;
        expect([upgrade.disabled, upgrade.querySelector('[data-launch-pill]')?.textContent]).toEqual([true, 'Available at launch']);
        const ref = render(
          <Button variant="gold" size="sm" disabled onClick={() => {}} style={{ flexWrap: 'wrap' }}>
            Upgrade
            <AvailableAtLaunchPill style={{ marginLeft: 6 }} />
          </Button>,
        ).container.firstElementChild;
        expect(upgrade.outerHTML, 'the locked Upgrade keeps its gold exactly').toBe(ref.outerHTML);
        expect(upgrade.parentElement.querySelector('.sg-help-line')?.textContent.trim())
          .toBe('Place this settlement in a campaign with a patron deity, then advance the region by years.');
        drawsNothing(section, 'Place in Region, the teaser', (el) => !!el.closest('button'));
        // purchases open (the launch gate's flag): the pill is gone, the launch skin with it, and the control is the
        // shared Button's gold, byte for byte; its act opens the Pricing page
        cleanup(); vi.stubEnv('VITE_PURCHASES_OPEN', 'true'); seatTier(tier);
        const live = render(<GenerateWizard isMobile={false} />);
        const liveUpgrade = partsOf(live.container)[3].querySelector('[data-testid="place-in-region-card"] button');
        const goldRef = render(<Button variant="gold" size="sm" onClick={() => {}}>Upgrade</Button>).container.firstElementChild;
        expect([liveUpgrade.textContent, liveUpgrade.disabled]).toEqual(['Upgrade', false]);
        expect(liveUpgrade.outerHTML, 'the open Upgrade is the gold Button exactly').toBe(goldRef.outerHTML);
        fireEvent.click(liveUpgrade);
        // RE-AIMED 2026-12-22 (RUN 2, a4192a0801, POP-UPS 10 (e)): the purchase window is gone; the act opens the Pricing page
        expect(window.location.pathname, 'its act: the Pricing page').toBe('/pricing');
        return;
      }
      // Set to the new truth (8305b15db3, 2026-12-24): while "New campaign" is hidden, a member with no campaign has nothing to choose and sees nothing
      expect(part().children.length, 'a member with no campaign sees nothing while "New campaign" is hidden').toBe(0);
      act(() => { useStore.setState({ campaigns: [{ id: 'c1', name: 'The Marches' }] }); });
      const section = card();
      expect(section.matches('.sg-sheet section.cr-section'), 'Place in Region is a section of the sheet').toBe(true);
      expect(section.parentElement, 'the panel\'s fourth part holds it alone').toBe(part());
      const h2 = section.firstElementChild;
      expect([h2.tagName, h2.firstChild.textContent, h2.querySelector('.cr-h2-note')?.textContent]).toEqual(['H2', 'Place in a campaign', 'Cartographer']);
      expect(section.getAttribute('aria-labelledby')).toBe(h2.id);
      expect(section.querySelector('p.sg-help-line')?.textContent ?? '', 'the head says what the choice is; no line says it again').not.toMatch(/joins/);
      const fields = (root) => [...root.querySelectorAll('select')].map((sel) => {
        const field = sel.closest('.sg-field');
        expect(field?.parentElement.classList.contains('cr-grid'), `"${sel.id}" is a field of the page's grid`).toBe(true);
        expect(sel.getAttribute('style'), `"${sel.id}" carries no drawing of its own`).toBeNull();
        return [sel.id, field.querySelector(':scope > .sg-field-label')?.textContent];
      });
      expect(fields(section)).toEqual([['place-campaign', 'Campaign']]);
      expect([...section.querySelectorAll('option')].map((o) => o.textContent)).toEqual(['None', 'The Marches']);
      expect(section.querySelector('.sg-field > .sg-help-line'), 'a campaign to choose: no line says there is none').toBeNull();
      expect(section.querySelector('button'), 'no button: "Forge a settlement" is the one gold action').toBeNull();
      drawsNothing(part(), 'Place in Region');
      // a campaign chosen: the outcome line is drawn, on the paper
      act(() => { useStore.getState().updateConfig({ targetCampaignId: 'c1' }); });
      expect(card().querySelector('.cr-place-outcome')?.textContent).toBe('Once saved, this settlement joins The Marches.');
      drawsNothing(part(), 'Place in Region, a campaign chosen');
      // the pages opened: the patron's field joins the grid, drawn the same way
      cleanup(); doors.open = true; seatTier(tier);
      const opened = render(<GenerateWizard isMobile={false} />);
      const openPart = partsOf(opened.container)[3];
      expect(fields(openPart)).toEqual([['place-campaign', 'Campaign'], ['place-deity', 'Patron deity']]);
      drawsNothing(openPart, 'Place in Region, the pages opened');
    });
  }

  for (const tier of ['free', 'premium']) {
    for (const mobile of [false, true]) {
      test(`advanced, ${mobile ? 'phone' : 'desk'}, ${tier}: the close-out "Your choices" is a section of the sheet; no card, band, chip box or text under 14 px`, () => {
        M.mobile = mobile;
        seatTier(tier);
        const { container } = render(<GenerateWizard isMobile={mobile} />);
        if (mobile) { phoneDrawsNoForm(container); return; }
        const closeout = () => container.querySelector('[role="group"][aria-label="Your choices"]');
        expect(closeout().matches('.sg-sheet section.cr-section'), 'the close-out is a section of the sheet').toBe(true);
        expect([closeout().firstElementChild.tagName, closeout().firstElementChild.textContent]).toEqual(['H2', 'Your choices']);
        const facts = () => [...closeout().querySelectorAll('.cr-fact')].map((f) => [...f.children].map((c) => c.className));
        expect(facts().length, 'the eight facts').toBe(8);
        expect(facts().every((f) => f.join() === 'cr-fact-label,cr-fact-value'), 'each fact its label and its value').toBe(true);
        expect(closeout().querySelector('.cr-closeout-focal'), 'nothing chosen: no focal line (STRICT C, row A53)').toBeNull();
        expect(closeout().querySelector('button'), 'no button: "Forge a settlement" is the one gold action').toBeNull();
        drawsNothing(closeout(), 'the close-out, fully procedural');
        // steered: an emphasis, a forced and an excluded house, a campaign: every line it can draw, on the paper
        act(() => {
          useStore.setState({ campaigns: [{ id: 'c1', name: 'The Marches' }], institutionToggles: { 'all::Economy::A': { require: true }, 'all::Economy::B': { forceExclude: true } } });
          useStore.getState().updateConfig({ priorityEconomy: 80, targetCampaignId: 'c1' });
        });
        expect(closeout().querySelector('.cr-closeout-focal')?.textContent).toBe('Led by economy, 1 forced, 1 excludedPlaced in The Marches');
        drawsNothing(closeout(), 'the close-out, steered');
        // steered by a foundation alone
        act(() => {
          useStore.setState({ institutionToggles: {} });
          useStore.getState().updateConfig({ priorityEconomy: 50, targetCampaignId: null, culture: 'germanic' });
        });
        expect(closeout().querySelector('.cr-closeout-focal'), 'a foundation alone draws no focal line').toBeNull();
        drawsNothing(closeout(), 'the close-out, by a foundation');
      });
    }
  }

  // (c) DISCLOSURE IS SHARED: its opt-in `sheet` leaves every other caller's render as it was, byte for byte (the
  // default, shut and opened, against the render taken at fe06914c0 before the prop; React's ids read as one). Taken again once
  // (CURES LOOK 2, unit (21), under the chair's (21)): the words' floor of the chair's (12) its one change (the mark 11 px and the
  // hint 10 px now 12 px), every other byte equal to the old render, checked with every size masked.
  test('Disclosure without `sheet` is today\'s, byte for byte', () => {
    const { container } = render(<Disclosure title="Fine-tune" hint="Optional" count={3} actions={<b>a</b>}>body</Disclosure>);
    const ids = (html) => html.replace(/_r_[0-9a-z]+_/g, '_r_id_');
    expect(ids(container.innerHTML), 'shut').toBe(DISCLOSURE_BASE.closed);
    fireEvent.click(container.querySelector('button'));
    expect(ids(container.innerHTML), 'opened').toBe(DISCLOSURE_BASE.open);
  });

  // (c) THE OPT-IN DRIVEN FORM (SITE-PAGE CREATE K, 2026-12-09): the caller gives `open` and hears `onOpenChange`; a
  // click asks and the caller decides; onFirstOpen fires once, on the first click that opens. (The arm above holds the
  // form without them, today's, byte for byte.)
  test('Disclosure driven by its caller shows what it is given and asks on a click', () => {
    const asks = []; let firsts = 0;
    const Driven = ({ open }) => (
      <Disclosure title="T" sheet open={open} onOpenChange={(v) => asks.push(v)} onFirstOpen={() => { firsts += 1; }}>body</Disclosure>
    );
    const { container, rerender } = render(<Driven open={false} />);
    const head = () => container.querySelector('button');
    fireEvent.click(head());
    expect(asks, 'a click asks the caller').toEqual([true]);
    expect(container.textContent.includes('body'), 'the caller has not opened it').toBe(false);
    rerender(<Driven open />);
    expect(head().getAttribute('aria-expanded')).toBe('true');
    expect(container.textContent).toContain('body');
    fireEvent.click(head());
    expect(asks).toEqual([true, false]);
    expect(firsts, 'onFirstOpen once').toBe(1);
    rerender(<Driven open={false} />);
    expect(container.textContent.includes('body')).toBe(false);
  });

  // The first screen takes the wash like the forms (the owner's ruling of 2026-12-09, SITE-PAGE CREATE FIRST 4); a made
  // settlement left today's ground for the dossier's own wash (the owner's word of 2026-12-14; T-30 point 3 (a)).
  test('the first screen stands on the wash, and a made settlement stands on the dossier\'s wash', () => {
    expect(resolveViewBackground({ view: 'generate', wizardMode: null }).ground).toBe('wash');
    const made = resolveViewBackground({ view: 'generate', wizardMode: 'basic', settlement: { name: 'x' } });
    expect([made.ground, made.washName, made.width]).toEqual(['wash', 'dossier', 'dossier']);
  });
});
