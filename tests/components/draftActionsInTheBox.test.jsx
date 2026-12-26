/**
 * @vitest-environment jsdom
 *
 * draftActionsInTheBox.test.jsx: A MADE DRAFT'S ACTIONS ARE THE ROW'S THREE CONTROLS, IN THE DOSSIER'S BOOKMARKS (DRAFT ACTIONS 1;
 * the twentieth chair's T-35 point 2 (c), the owner's word of 2026-12-15: "remove the save to draft and the export button
 * (because we can add those to hte action options"). On a made draft's page (Create hands `draft`) the box's actions hold the
 * same three components the row under the card held (generate/SaveToLibraryButton.jsx, BuyThisDossier.jsx,
 * generate/ExportDraftButton.jsx), EACH BY ITS OWN LOGIC AND CONDITIONS: in every state below, the box shows exactly the controls
 * the row showed, in the row's order, each with the row's own words, title, inert state and launch mark; the save first and the
 * one filled control (the look's primary), every other action a plain line by the kit's verb, its launch mark the kit's note.
 * The save's busy and saved states and the visitor's door to an account act as in the row. THE LEAD (generate/draftActionsLead.js):
 * with the box hidden, the card of next steps' lead opens it and puts the focus on the control. RED FIRST: red on the bookmarks'
 * lane at 8a07cbfb, where a made draft's box holds no action.
 */
import React, { act } from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
// The line itself is closed for good (config/bookmarkLines.js; the owner, 2026-12-26). What stands behind it is still held here, with the line open.
// The last case of each state reads the box as it ships, with the line closed.
const LINE = vi.hoisted(() => ({ on: true }));
vi.mock('../../src/config/bookmarkLines.js', async (orig) => ({ .../** @type {any} */ (await orig()), get EXPORT_LINE_SHOWN() { return LINE.on; } }));
import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true'; // the launch-locked controls drawn (lib/launchGate.js :: launchControlsShown; the owner's word of 2026-12-18)
import { cleanup, render, fireEvent } from '@testing-library/react';
// THE SWITCH (CURES LOOK B 3, unit (64); config/buyThisDossier.js is OFF for release): ON by default here, so every case
// below holds the control's behaviour as before; the case marked "SWITCH OFF" turns it off and asserts no line is left.
const SW = vi.hoisted(() => ({ on: true }));
vi.mock('../../src/config/buyThisDossier.js', () => ({ get BUY_THIS_DOSSIER_ON() { return SW.on; } }));
vi.mock('../../src/lib/supabase.js', async () => (await import('../ui/lookPatternGuard.js')).supabaseStub());
const SAVE = vi.hoisted(() => ({ pending: null, calls: 0 }));
vi.mock('../../src/lib/saves.js', () => ({
  saves: { save: vi.fn(() => { SAVE.calls += 1; return new Promise((resolve) => { SAVE.pending = resolve; }); }) },
}));
import { useStore } from '../../src/store/index.js';
import { SIGNIN_ADDRESS_MODE } from '../../src/lib/routes.js';
import { t } from '../../src/copy/index.js';
import { SaveToLibraryButton } from '../../src/components/generate/SaveToLibraryButton.jsx';
import BuyThisDossier from '../../src/components/BuyThisDossier.jsx';
import ExportDraftButton from '../../src/components/generate/ExportDraftButton.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { SectionHead } from '../../src/components/organic/Devices.jsx';
// The lead's module is imported by the arms that use it, so that on a tree without it every other arm runs and reds alone.
const LEAD_PATH = 'src/components/generate/draftActionsLead.js';
const leadOf = async () => (await import(/* @vite-ignore */ `../../${LEAD_PATH}`)).leadToDraftAction;

const TOWN = { name: 'Dunham', tier: 'town', population: 2400, config: {} };
const AT_LAUNCH = 'Available at launch';
/** The state of a line that waits for launch, as the box prints it (X-2 point 3 (c) (iv)). */
const BOX_AT_LAUNCH = 'At launch';
const WAITING = t('dossierExport.saveFirst.cta');
const AT_CAP = t('dossierExport.saveFirst.atCap');

beforeAll(() => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  if (!window.requestAnimationFrame) window.requestAnimationFrame = (f) => setTimeout(() => f(Date.now()), 0);
  window.HTMLElement.prototype.scrollIntoView = function () {};
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); SAVE.pending = null; SAVE.calls = 0; LINE.on = true; });

/** THE STATES OF UNIT 2 (the reader, the save, the launch gate), each set as the live store holds it. */
const KINDS = [
  ['a visitor, purchases closed', { tier: 'anon', canSave: false }],
  ['a visitor, purchases open', { tier: 'anon', canSave: false, purchases: true }],
  ['a signed-in free maker, the draft unsaved', { tier: 'free', canSave: true }],
  ['a signed-in free maker, the draft saved, purchases closed', { tier: 'free', canSave: true, saveId: 'save-1' }],
  ['a signed-in free maker, the draft saved, purchases open', { tier: 'free', canSave: true, saveId: 'save-1', purchases: true }],
  ['a free maker at the save limit', { tier: 'free', canSave: false }],
  ['a tier that can export, purchases closed (the launch teaser)', { tier: 'premium', canSave: true, exportRight: true }],
  ['a tier that can export, purchases open', { tier: 'premium', canSave: true, exportRight: true, purchases: true }],
  ['a staff account', { tier: 'premium', canSave: true, exportRight: true, staff: true }],
];
function setStore(k) {
  useStore.setState({
    settlement: TOWN, activeSaveId: k.saveId ?? null,
    auth: { ...(useStore.getState().auth || {}), tier: k.tier },
    canSave: () => k.canSave, isElevated: () => !!k.staff, canExport: () => !!k.exportRight,
    dossierEntitlements: {}, savedSettlements: [], maxSaves: () => Infinity,
    refreshDossierEntitlement: vi.fn(), setAuthModalOpen: vi.fn(), setActiveSaveId: vi.fn(),
  });
  vi.stubEnv('VITE_PURCHASES_OPEN', k.purchases ? 'true' : 'false');
}
const draftOf = (k, o = {}) => ({ settlement: TOWN, canSave: k.canSave, isMobile: false, saveId: k.saveId ?? null, onSignIn: vi.fn(), onNavigate: vi.fn(), ...o });
const Heads = ({ n }) => <div className="lk-page">{Array.from({ length: n }, (_, i) => <section key={i}><SectionHead id={`draft-head-${i}`}>{`Head ${'abcdefgh'[i]}`}</SectionHead></section>)}</div>;
async function mount(el) { let v; await act(async () => { v = render(el); }); return v; }

const textOf = (el) => { const out = []; const w = el.ownerDocument.createTreeWalker(el, 4); for (let n = w.nextNode(); n; n = w.nextNode()) out.push(n.nodeValue); return out.join(' ').replace(/\s+/g, ' ').trim(); };
/** The row as Create mounted it (GenerateWizard.jsx at 8a07cbfb): the three, each as a person reads its button. */
async function rowControls(k) {
  setStore(k);
  const d = draftOf(k);
  const { container } = await mount(
    <div>
      <SaveToLibraryButton settlement={d.settlement} canSave={d.canSave} isMobile={d.isMobile} onSignIn={d.onSignIn} />
      <BuyThisDossier settlement={d.settlement} saveId={d.saveId} onSignIn={d.onSignIn} onNavigate={d.onNavigate} size="lg" />
      <div data-row="export"><ExportDraftButton /></div>
    </div>,
  );
  const out = [...container.querySelectorAll('button')].map((b) => ({
    words: textOf(b).replace(AT_LAUNCH, '').trim(), title: b.getAttribute('title'), disabled: b.disabled,
    launch: b.getAttribute('data-skin') === 'launch',
  }));
  cleanup();
  return out;
}
/**
 * The box's actions on a made draft's page, each as a person reads it (S3: one line each, organic/ActionLine.jsx): its words; its
 * help mark's explanation (`help`, the control's hover title moved whole) or null; inert or not; "At launch" said on its line.
 */
const lineOf = (b) => {
  const line = b.closest('.lk-act');
  const state = line?.querySelector(':scope > .lk-act__state');
  return {
    words: textOf(b.querySelector('.lk-act__words') || b), help: line?.querySelector(':scope > .lk-act__help .lk-pill__tip')?.textContent ?? null,
    title: b.getAttribute('title'), disabled: b.disabled,
    launch: !!state && state.textContent === BOX_AT_LAUNCH && (b.getAttribute('aria-describedby') || '').split(' ').includes(state.id),
    line: !!line && b.classList.contains('lk-act__press') && !b.style.getPropertyValue('--sf-btn-bg'),
  };
};
const boxControls = (c) => [...c.querySelectorAll('.lk-dr__actions :is([data-draft-action="save"], [data-draft-action="buy"], [data-draft-action="export"]) .lk-act__press')].map(lineOf);
/**
 * THE ROW'S CONTROL AS THE BOX DRAWS IT SINCE S3 (X-2 point 3 (c); X-4 point 2 (c); the chair's message of 17:09 UTC), old beside
 * new: the hover title is the help mark's words (none where the line waits for launch or the title repeats the words); the save
 * reads "Save to Library" signed out; a draft that is the active saved settlement is not offered its save again ("Saved to
 * Library", inert).
 */
const asLine = (k) => (c, i) => {
  // the save-limit line (the chair's ruling of 20:17 UTC, rule 4): "Export"; RE-AIMED (2026-12-21, POP-UPS 5; the chair's ruling on the five held marks): no "?" (was: its sentence behind the "?"); the sentence is pinned in plain sight in its own case below
  if (c.words === WAITING) return { words: 'Export', help: null, disabled: c.disabled, launch: false };
  const save = i === 0;
  const words = save && !k.canSave ? 'Save to Library' : save && k.saveId ? 'Saved to Library' : c.words;
  return { words, help: held(hintOf(c)), disabled: save && k.canSave && k.saveId ? true : c.disabled, launch: c.launch };
};
// RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"), and again (POP-UPS 5; the chair's ruling on the five held marks): no row's hover title is drawn behind a "?" in the box. Was (POP-UPS 4): only a title naming a plan, a sign-in, credits or an account. The one title still said on the page is the save-limit sentence, printed in plain sight (`printed`).
const hintOf = (c) => (c.launch || c.title === c.words || !c.title ? null : c.title);
const held = (_hint) => null;
const printed = (hint) => hint === AT_CAP;
const railOf = (k, draft, heads = 5) => (
  <DossierRail name="Overview" names={null} settlement={TOWN} draft={draft}><Heads n={heads} /></DossierRail>
);

describe('A MADE DRAFT\'S BOX HOLDS THE ROW\'S THREE, EACH BY ITS OWN LOGIC', () => {
  for (const [label, k] of KINDS) {
    test(`${label}: the box shows what the row showed, in its order, words, titles, inert states and launch marks`, async () => {
      const row = await rowControls(k);
      expect(row.length, 'positive control: the row shows the save at least').toBeGreaterThan(0);
      setStore(k);
      const { container } = await mount(railOf(k, draftOf(k)));
      const box = boxControls(container);
      // THE WAITING LINE (the chair's T-39 point 5 (b)): in the box, where a save is possible, the purchase control's "save it first"
      // line is not drawn, since the save above it is the same act; the row drew it. Every other state: the row's controls as drawn.
      // RE-AIMED 2026-12-26 (the owner: the export is a page of the dossier, and the line stands in no bookmark): the line is
      // one constant now, closed as it ships. With it open the box draws the row's export wherever the row drew it.
      const expected = (k.tier === 'free' && !k.saveId && k.canSave ? row.filter((c) => c.words !== WAITING) : row).map(asLine(k));
      expect(box.some((b) => b.words === 'Export dossier'), 'the export, where the reader may export').toBe(!!k.exportRight);
      expect(box.map(({ words, help, disabled, launch }) => ({ words, help, disabled, launch }))).toEqual(expected);
      // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): a title that is not held is absent from the page, words and mark; a line with no held explanation draws no "?", no "About" button and no tooltip. Was: the title equal to the words behind the line's "?".
      const page = textOf(container);
      for (const c of row) { const hint = hintOf(c); if (hint && !printed(hint)) expect(page, `${c.words}: its explanation is drawn nowhere`).not.toContain(hint); } // anchored: the box lines read from this same container equal the row's above
      const drawn = [...container.querySelectorAll('.lk-dr__actions :is([data-draft-action="save"], [data-draft-action="buy"], [data-draft-action="export"]) .lk-act')];
      expect(drawn.length, 'anchored: the same lines as read above').toBe(box.length);
      drawn.forEach((line, i) => {
        if (box[i].help !== null) return;
        expect(line.querySelector('.lk-act__help, .lk-pill, [role="tooltip"]'), `${box[i].words}: no mark and no tooltip`).toBeNull();
        expect([...line.querySelectorAll('button')].filter((b) => /^About /.test(b.getAttribute('aria-label') || '')), `${box[i].words}: no "About" button`).toEqual([]);
      });
      // THE SAVE FIRST, A LINE LIKE EVERY OTHER (X-4 point 2 (c), replacing "the one filled control"); no line keeps a hover title.
      expect(box[0].words).toMatch(/^Save/);
      for (const b of box) expect(b.line, `${b.words}: a line`).toBe(true);
      for (const b of box) expect(b.title, `${b.words}: its title moved into its mark`).toBeNull();
    });
  }

  test('as it ships: the export is no line of the box in any state, and every other line stands', async () => {
    const wrong = [];
    for (const [label, k] of KINDS) {
      setStore(k); LINE.on = true;
      const open = boxControls((await mount(railOf(k, draftOf(k)))).container).map((c) => c.words); cleanup();
      setStore(k); LINE.on = false;
      const shipped = boxControls((await mount(railOf(k, draftOf(k)))).container).map((c) => c.words); cleanup();
      if (shipped.length === 0 || shipped.join('|') !== open.filter((w) => w !== 'Export dossier').join('|')) wrong.push(`${label}: ${shipped.join(', ')}`);
    }
    expect(wrong).toEqual([]);
  });

  // RE-AIMED BY EDIT TABS 3, unit J5 (R9 on a dossier page; the owner's words of 2026-12-19, "So every dossier page should have the
  // section links in the bookmark as well"): a page of two heads now lists them, so the tab with no list is a page that prints no
  // part; was a page of two heads.
  // RE-AIMED AGAIN BY EDIT TABS 3, unit J6 (the chair's order of 04:19 UTC on 2026-12-19, by the owner's words "So every dossier page should have the section links in the bookmark as well", "And a common section link called Tabs which shoots it to the very top", "Tabs should be renamed to pages"): on a dossier page the list stands always, "Pages" alone where the page prints no part; was: the box stood for the actions alone, its one head line "Actions".
  test('a tab that prints no part: the box holds "Pages" alone under "Jump to", and the actions under "Actions"', async () => {
    const k = KINDS[0][1];
    setStore(k);
    const { container } = await mount(railOf(k, draftOf(k), 0));
    expect(container.querySelector('aside.lk-dr')).toBeTruthy();
    expect([...container.querySelectorAll('.lk-dr summary .lk-dr__label')].map((l) => l.textContent)).toEqual(['Jump to', 'Actions']);
    expect([...container.querySelectorAll('.lk-dr .lk-sl-list a')].map((a) => a.textContent)).toEqual(['Pages']);
    expect(boxControls(container)[0].words).toBe('Save to Library');
  });

  test('mounted once: the docked row\'s menu holds no second copy while the box stands', async () => {
    const k = KINDS[2][1];
    setStore(k);
    const { container } = await mount(railOf(k, draftOf(k)));
    expect(container.querySelectorAll('.lk-dr__actions button').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('.lk-dr-row__menu button')).toHaveLength(0);
  });
});

describe('THE DARK BAR\'S THREE VERBS IN THE BOX (the chair\'s T-37 point 2 (b), START-DRAFT-ACTIONS-2 unit 2)', () => {
  const verbsOf = (c) => [...c.querySelectorAll('.lk-dr__actions [data-draft-action] .lk-act__press')].map((b) => {
    const { words, help, disabled, line } = lineOf(b);
    return { words, help, disabled, line };
  });
  // RE-AIMED BY POP-UPS 2 (the owner's words of 19:43 and 19:48 UTC on 2026-12-20; the chair's M-ACT (1)): the three verbs, with
  // "Change settings", "Edit" and "Sign in to forge again", are drawn in a made town's Actions no more, and nothing stands in
  // their place.
  const GONE = ['How it was made', 'Forge again', 'Start over', 'Change settings', 'Edit', 'Sign in to forge again'];
  test('after the save, the purchase and the export: none of the bar\'s three verbs is drawn, nor anything in their place', async () => {
    const k = { tier: 'free', canSave: true, saveId: 'save-1' };
    setStore(k);
    const { container } = await mount(railOf(k, draftOf(k, { handleGenerate: vi.fn(), generating: false, handleNewSettlement: vi.fn(), handleBack: vi.fn() })));
    const drawn = verbsOf(container);
    expect(drawn.map((d) => d.words).filter((w) => GONE.includes(w))).toEqual([]);
    expect([...container.querySelectorAll('.lk-dr__actions [data-draft-action]')].map((li) => li.getAttribute('data-draft-action'))
      .filter((id) => ['made', 'forge', 'new', 'settings', 'edit'].includes(id))).toEqual([]);
    // the draft is the active saved settlement (`activeSaveId` 'save-1'): its save is not offered again (the chair's message of 17:09)
    expect(drawn[0].words, 'the save stays first').toBe('Saved to Library');
    expect(drawn[0].disabled).toBe(true);
    // anchored: the same box's lines are read above, on this render
    expect(textOf(container.querySelector('.lk-dr__actions')), 'no drawn mark before a verb').not.toContain('\u21bb');
  });
  test('nothing in the Actions forges, starts over or opens "How it was made"', async () => {
    const k = { tier: 'free', canSave: true };
    const roll = vi.fn(); const exit = vi.fn();
    setStore(k);
    const first = await mount(railOf(k, draftOf(k, { handleGenerate: roll, generating: false, handleNewSettlement: exit })));
    for (const name of GONE) expect(first.queryByRole('button', { name }), name).toBeNull();
    expect(first.queryByRole('dialog', { name: 'How it was made' })).toBeNull();
    for (const b of first.container.querySelectorAll('.lk-dr__actions [data-draft-action] .lk-act__press')) {
      if (b.textContent.includes('Save') || b.textContent.includes('Saved')) continue;
      await act(async () => { fireEvent.click(b); });
    }
    expect(roll).not.toHaveBeenCalled();
    expect(exit).not.toHaveBeenCalled();
    cleanup();
    setStore(k);
    const busy = await mount(railOf(k, draftOf(k, { handleGenerate: roll, generating: true, handleNewSettlement: exit })));
    expect(busy.queryByRole('button', { name: 'Forge again' })).toBeNull();
    expect(busy.queryByRole('button', { name: 'Forging\u2026' })).toBeNull();
  });
});

describe('THE PURCHASE CONTROL\'S WAITING LINE IN THE BOX (the chair\'s T-39 point 5 (b))', () => {
  test('a signed-in free maker, unsaved, a save possible: the box draws the save and no waiting line; the control elsewhere keeps it', async () => {
    const k = { tier: 'free', canSave: true };
    setStore(k);
    const elsewhere = await mount(<BuyThisDossier settlement={TOWN} saveId={null} />);
    expect(textOf(elsewhere.container), 'positive control: the control keeps its line everywhere else').toContain(WAITING);
    cleanup();
    setStore(k);
    const { container } = await mount(railOf(k, draftOf(k)));
    const box = boxControls(container);
    expect(box.map((b) => b.words)).toEqual(['Save to Library']);
    // anchored: the same box is asserted on the line above to hold its one line, 'Save to Library'
    expect(textOf(container.querySelector('.lk-dr__actions'))).not.toContain(WAITING);
  });
  // NEW (2026-12-21, POP-UPS 5; the chair's ruling on the five held marks): the buying line's price is its quiet word; its sentence is said no more.
  test('a visitor, purchases open: the buying line prints its price as its quiet word; no "?", no sentence', async () => {
    const k = { tier: 'anon', canSave: false, purchases: true };
    setStore(k);
    const { container } = await mount(railOf(k, draftOf(k)));
    const line = container.querySelector('[data-draft-action="buy"] .lk-act');
    expect(line.querySelector('.lk-act__words').textContent).toBe('Buy this dossier');
    expect(line.querySelector(':scope > .lk-act__state').textContent).toBe('$2.99');
    expect(line.querySelector('.lk-act__help, .lk-pill, [role="tooltip"]'), 'no mark and no tooltip').toBeNull();
    expect(line.querySelector('.lk-act__press').getAttribute('title')).toBeNull();
    expect(textOf(container)).not.toMatch(/Buy this dossier as a PDF|No account required/); // anchored: this container is found to hold the buying line and its price above
  });
  test('a visitor, purchases closed: the buying line prints its at-launch word and no price', async () => {
    const k = { tier: 'anon', canSave: false };
    setStore(k);
    const { container } = await mount(railOf(k, draftOf(k)));
    const line = container.querySelector('[data-draft-action="buy"] .lk-act');
    expect(line.querySelector(':scope > .lk-act__state').textContent).toBe(BOX_AT_LAUNCH);
    expect(textOf(line)).not.toContain('$2.99'); // anchored: the same line is found to hold the at-launch word on the line above
  });
  // REPLACED BY THE CHAIR'S RULING OF 20:17 UTC (rule 4: a line that is a sentence is not a line): the line "Export", unavailable, with
  // the state word "Save first". RE-AIMED (2026-12-21, POP-UPS 5; the chair's ruling on the five held marks): OLD the save-limit
  // sentence whole behind its "?"; NEW the sentence whole, word for word, printed with the line in plain sight: no mark, no hover.
  test('at the save limit the line is "Export", unavailable, with "Save first"; the save-limit sentence whole in plain sight, no "?"', async () => {
    const k = { tier: 'free', canSave: false };
    setStore(k);
    const { container } = await mount(railOf(k, draftOf(k)));
    const line = container.querySelector('[data-draft-action="buy"] .lk-act');
    expect(line.classList.contains('lk-act--unavailable')).toBe(true);
    expect(line.querySelector('.lk-act__words').textContent).toBe('Export');
    expect(line.querySelector(':scope > .lk-act__state').textContent).toBe('Save first');
    const reason = line.querySelector(':scope > .lk-act__reason');
    expect(reason.textContent, 'the reason and the way out, letter for letter').toBe(AT_CAP);
    expect(AT_CAP).toBe('Your free account is at its save limit. Free a slot, or move to Cartographer for unlimited exports.');
    expect(reason.hasAttribute('hidden') || reason.getAttribute('role') === 'tooltip' || reason.hasAttribute('popover'), 'in plain sight: not hidden, no tooltip, no layer').toBe(false);
    expect(line.querySelector('.lk-act__press').getAttribute('aria-describedby').split(' '), 'said with the line').toContain(reason.id);
    expect(line.querySelector('.lk-act__press').getAttribute('title'), 'no hover note').toBeNull();
    expect(line.querySelector('.lk-act__help, .lk-pill, [role="tooltip"]'), 'no mark and no tooltip').toBeNull();
    expect([...line.querySelectorAll('button')].length, 'the line\'s own press and no other button').toBe(1);
    expect(line.querySelector('.lk-act__press').disabled, 'its press is the same act').toBe(false);
    expect(textOf(container.querySelector('.lk-dr__actions')), 'positive control: the box holds the Export line').toContain('Export');
    // anchored: the line above proves the same box's words were read
    expect(textOf(container.querySelector('.lk-dr__actions'))).not.toContain(WAITING);
  });
});

describe('SWITCH OFF (unit (64), "Buy this dossier" hidden for release)', () => {
  test('the draft\'s Actions keep no line for the purchase: a visitor, and a signed-in free maker at the save limit', async () => {
    SW.on = false;
    try {
      for (const k of [{ tier: 'anon', canSave: false }, { tier: 'free', canSave: false }]) {
        setStore(k);
        const { container } = await mount(railOf(k, draftOf(k)));
        expect(container.querySelector('[data-draft-action="save"]'), 'the Actions are drawn').toBeTruthy();
        expect(container.querySelector('[data-draft-action="buy"]')).toBeNull();
        cleanup();
      }
    } finally { SW.on = true; }
  });
});

describe('THE SAVE ACTS AS IN THE ROW', () => {
  test('a signed-in maker: pressed, it is busy ("Saving…"), then saved ("Saved to Library"), and the active save is bound', async () => {
    const k = { tier: 'free', canSave: true };
    setStore(k);
    const { container } = await mount(railOf(k, draftOf(k)));
    const save = () => container.querySelector('.lk-dr__actions button');
    expect(save().textContent).toBe('Save to Library');
    await act(async () => { fireEvent.click(save()); });
    await vi.waitFor(() => expect(save().textContent).toBe('Saving…'));
    expect(save().disabled).toBe(true);
    await vi.waitFor(() => expect(typeof SAVE.pending).toBe('function'));
    await act(async () => { SAVE.pending('save-9'); });
    await vi.waitFor(() => expect(save().textContent).toBe('Saved to Library'));
    expect(save().disabled).toBe(true);
    expect(useStore.getState().setActiveSaveId).toHaveBeenCalledWith('save-9');
  });

  test('A SAVED DRAFT IS NOT OFFERED ITS SAVE AGAIN (S3; the chair\'s message of 17:09 UTC): past the 3 s the line stays "Saved to Library", inert and quiet', async () => {
    // a second press would make a second saved settlement (savesService.save is a create), so while this draft is the active saved
    // settlement the line is a quiet state; the store's own binding is used here, not a stand-in
    const k = { tier: 'free', canSave: true };
    setStore(k);
    useStore.setState({ setActiveSaveId: (id) => useStore.setState({ activeSaveId: id }) });
    const { container } = await mount(railOf(k, draftOf(k)));
    const save = () => container.querySelector('.lk-dr__actions .lk-act__press');
    expect(save().textContent).toBe('Save to Library');
    await act(async () => { fireEvent.click(save()); });
    await vi.waitFor(() => expect(typeof SAVE.pending).toBe('function'));
    await act(async () => { SAVE.pending('save-10'); });
    await vi.waitFor(() => expect(save().textContent).toBe('Saved to Library'));
    await act(async () => { await new Promise((r) => setTimeout(r, 3300)); });
    expect(save().textContent).toBe('Saved to Library');
    expect(save().disabled).toBe(true);
    expect(save().closest('.lk-act').classList.contains('lk-act--quiet')).toBe(true);
    await act(async () => { fireEvent.click(save()); });
    expect(SAVE.calls, 'no second save').toBe(1);
  }, 15000);

  test('a visitor: the door to a free account opens the sign-in asking to create an account', async () => {
    const k = { tier: 'anon', canSave: false };
    setStore(k);
    const draft = draftOf(k);
    const { container } = await mount(railOf(k, draft));
    const door = container.querySelector('.lk-dr__actions .lk-act__press');
    // X-4 point 2 (c): signed out the line reads as the signed-in save reads. RE-AIMED (2026-12-21, POP-UPS 5; the chair's ruling on
    // the five held marks): OLD its note "Saves once you sign in." behind the help mark; NEW no mark and no note; the press below opens the sign-in.
    expect(door.textContent).toBe('Save to Library');
    expect(lineOf(door).help).toBeNull();
    expect(door.closest('.lk-act').querySelector('.lk-act__help, .lk-pill, [role="tooltip"]'), 'no mark and no tooltip').toBeNull();
    expect(textOf(container), 'the note is said nowhere').not.toContain('Saves once you sign in.'); // anchored: this container is found to hold the door "Save to Library" above
    expect(door.getAttribute('title')).toBeNull();
    await act(async () => { fireEvent.click(door); });
    await vi.waitFor(() => expect(draft.onSignIn).toHaveBeenCalledTimes(1));
    expect(useStore.getState().setAuthModalOpen).toHaveBeenCalledWith(true, SIGNIN_ADDRESS_MODE.register);
  });
});

describe('THE LEAD FROM THE CARD OF NEXT STEPS', () => {
  // RE-AIMED BY BOX FOLDS 1 (the chair's N-96 signature for that unit): "Hide" is gone; the actions fold by their own line, and the lead opens them.
  test('with the actions folded, a lead to the save opens them and puts the focus on the save', async () => {
    const k = { tier: 'free', canSave: true };
    setStore(k);
    const { container } = await mount(railOf(k, draftOf(k)));
    const details = container.querySelector('.lk-dr details[data-part="actions"]');
    await act(async () => { fireEvent.click(details.querySelector('summary')); });
    expect(details.open, 'folded by "Actions"').toBe(false);
    const leadToDraftAction = await leadOf();
    let led;
    await act(async () => { led = leadToDraftAction('save'); });
    expect(led).toBe(true);
    expect(details.open, 'the lead opens the actions').toBe(true);
    const save = container.querySelector('.lk-dr__actions [data-draft-action="save"] button');
    await vi.waitFor(() => expect(document.activeElement).toBe(save));
  });

  test('a lead to a control that does not show leads nowhere, and no box leads once the page is gone', async () => {
    const k = { tier: 'free', canSave: true };
    setStore(k);
    const { unmount } = await mount(railOf(k, draftOf(k)));
    const leadToDraftAction = await leadOf();
    let led;
    await act(async () => { led = leadToDraftAction('export'); });
    expect(led, 'a free maker has no export').toBe(false);
    await act(async () => { led = leadToDraftAction('save'); });
    expect(led, 'positive control').toBe(true);
    unmount();
    expect(leadToDraftAction('save')).toBe(false);
  });
});
