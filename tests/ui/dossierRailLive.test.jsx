/**
 * @vitest-environment jsdom
 *
 * dossierRailLive.test.jsx: THE RAIL AS A LIVE PART, its guard (LOOK FRAME 6, unit R1, the eighteenth chair, 2026-12-12; the
 * measure of LOOK FRAME 5's STATE, section "UNIT R", (a) to (g); the chair's rulings E-81 point 4 and E-83). The part
 * (src/components/organic/DossierRail.jsx, its sheet dossierRail.css) is the rail as the look rules it: the head line (a native
 * disclosure, "Jump to" or "Actions", and "Hide"); the section list (organic/SectionList.jsx) moved into it as it is; one hairline;
 * the actions, one line each and no box, by the kit's verb; the pin, the rail's; the phone's docked row with "Jump to" and one
 * control "Actions"; a rail that stands for the actions where a tab has fewer than four heads. MOUNTED BY NOTHING.
 * THE ACTIONS ARE THE LIVE RUNGS: word for word, hint for hint, in the live order, each acting, the disabled and the launch states
 * as live, by the live `computeItems` (src/components/settlement/NextActionRail.jsx) over the same props and the same store
 * reads, and never by a list of the rail's own; every action drawn (nothing folds after five, E-81 point 4 (iv)). ON A
 * VISITOR'S PAGE (no save, as the live hero mounts no panel there) there is no action and no "Actions": the rail is the list
 * alone. THE PROGRESS OF A NARRATION (E-81 point 4 (ii)): the running verb busy, its hint line the live progress words, no
 * glyph; no word added to the "Actions" control. EDIT MODE (E-81 point 4 (v)): the rail stands, its list and, under
 * "Actions", edit mode's two paid verbs alone, in edit mode's own live words and costs (DossierNarrativeButtons.jsx).
 * NOT IN THIS GUARD (the measure's second sitting, LOOK FRAME 6's RESUME PLAN): the shut form and the ribbon, the device's
 * memory (`sf:dossier:rail`), the minting, the hero's mount, the overlay's condition.
 * This guard is RED FIRST: it was pushed alone, before the part (the lane's STATE, unit R1).
 */
import React, { act } from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { useStore } from '../../src/store/index.js';
import NextActionRail, * as LIVE_RAIL from '../../src/components/settlement/NextActionRail.jsx';
import DossierNarrativeButtons from '../../src/components/dossier/DossierNarrativeButtons.jsx';
import { SectionHead } from '../../src/components/organic/Devices.jsx';

const ROOT = process.cwd();
const PART_PATH = 'src/components/organic/DossierRail.jsx';
const SHEET_PATH = 'src/components/organic/dossierRail.css';
const read = (p) => { try { return readFileSync(resolve(ROOT, p), 'utf-8'); } catch { return ''; } };
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const SOURCE = read(PART_PATH);
const code = strip(SOURCE);
const rules = read(SHEET_PATH).replace(/\/\*[\s\S]*?\*\//g, '');

let Part = null; // imported in beforeAll: a guard red on its base reds arm by arm
async function loadPart() {
  if (Part) return Part;
  try { Part = (await import(/* @vite-ignore */ `../../${PART_PATH}`)).default; } catch { Part = null; }
  return Part;
}
const shim = () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  if (!window.requestAnimationFrame) window.requestAnimationFrame = (f) => setTimeout(() => f(Date.now()), 0);
  if (!window.cancelAnimationFrame) window.cancelAnimationFrame = (id) => clearTimeout(id);
  window.HTMLElement.prototype.scrollIntoView = function () {};
};
async function mount(el) { let v; await act(async () => { v = render(el); }); return v; }

// ── THE KINDS (the measure's (e); the fixture towns hold none of them: each built by hand) ───────────────────────────
const HANDLER_KEYS = ['onSave', 'onCanonize', 'onApplyEvent', 'onSessionMode', 'onEdit', 'onPolishAi', 'onRegenerateAi', 'onExport', 'onShare', 'onPlaceOnMap'];
const handlersOf = (o) => Object.fromEntries(HANDLER_KEYS.filter((k) => k !== 'onSave' && !(o.without || []).includes(k)).map((k) => [k, vi.fn()]));
const TOWN = { name: 'Dunham', tier: 'town', population: 2400, config: {} };
const SAVE = { id: 'look-save', name: 'Dunham', aiData: {} };
/** One kind: the store as the live panel reads it, the props the hero hands it, and the page's heads. */
const kind = (o = {}) => ({ phase: 'draft', events: 0, narrated: false, tier: 'premium', staff: false, exportRight: true, entitled: false,
  purchases: false, canEdit: true, simulated: false, galleryPublished: false, heads: 5, save: SAVE, editMode: false, run: null, ...o });
const KINDS = [
  ['a premium owner\'s draft (six rungs: every one drawn)', {}],
  ['a canon town, its first event', { phase: 'canon' }],
  ['a canon town, a later event', { phase: 'canon', events: 3 }],
  ['a free owner (no main rung; Edit (Cartographer) disabled while purchases are closed)', { tier: 'free', canEdit: false, exportRight: false }],
  ['a free owner, purchases open', { tier: 'free', canEdit: false, exportRight: false, purchases: true }],
  ['export a purchase, purchases closed', { exportRight: false }],
  ['export a purchase, purchases open', { exportRight: false, purchases: true }],
  ['a published listing', { galleryPublished: true }],
  ['a narrated town (Regenerate)', { narrated: true }],
  ['a staff viewer', { staff: true }],
  ['a tab with no list (three heads): the rail stands for the actions', { heads: 3 }],
];
function setStore(k) {
  useStore.setState({
    phase: k.phase, eventLog: Array.from({ length: k.events }, (_, i) => ({ id: `e${i}` })),
    aiSettlement: k.narrated ? { narrated: true } : null, aiDailyLife: null, aiLoading: !!k.run, aiRegenerating: k.run === 'regenerate',
    auth: { ...(useStore.getState().auth || {}), tier: k.tier },
    isElevated: () => k.staff, canExport: () => k.exportRight, dossierEntitlements: k.entitled ? { [SAVE.id]: true } : {},
  });
  vi.stubEnv('VITE_PURCHASES_OPEN', k.purchases ? 'true' : 'false');
}
const Heads = ({ n }) => <div className="lk-page">{Array.from({ length: n }, (_, i) => <section key={i}><SectionHead id={`rail-head-${i}`}>{`Head ${'abcdefgh'[i]}`}</SectionHead></section>)}</div>;
/** The part, handed what the live panel is handed by the hero, the list's own three, and the narration's state. */
const partOf = (P, k, h, extra = {}) => (
  <P name="Hand" names={null} settlement={TOWN} save={k.save} handlers={h} simulated={k.simulated} canEdit={k.canEdit}
    galleryPublished={k.galleryPublished} editMode={k.editMode} aiLoading={!!k.run} aiRegenerating={k.run === 'regenerate'}
    displayProgress={k.run ? 'Weaving the market, 40%' : null} {...extra}><Heads n={k.heads} /></P>
);

// ── WHAT IS READ ─────────────────────────────────────────────────────────────────────────────────────────────────
/** What a control says beyond its name: its description's text nodes, each a word run of its own, the middle dot a separator. */
const textOf = (el) => { const out = []; const w = el.ownerDocument.createTreeWalker(el, 4); for (let n = w.nextNode(); n; n = w.nextNode()) out.push(n.nodeValue); return out.join(' '); };
const said = (doc, el) => (el.getAttribute('aria-describedby') || '').split(' ').filter(Boolean)
  .map((id) => (doc.getElementById(id) ? textOf(doc.getElementById(id)) : '')).join(' ').replace(/[\s·]+/g, ' ').trim();
/** The live panel's rows, every one (its fold opened), each as a person reads it: its words, what it says, inert or not. */
async function liveRows(k, h) {
  setStore(k);
  const { container } = await mount(<NextActionRail settlement={TOWN} save={k.save} handlers={h} simulated={k.simulated} canEdit={k.canEdit} galleryPublished={k.galleryPublished} />);
  const more = [...container.querySelectorAll('button')].find((b) => /^Show \d+ more$/.test(b.textContent));
  if (more) fireEvent.click(more);
  const rows = [...container.querySelectorAll('button[aria-label]')].map((b) => ({ words: b.getAttribute('aria-label'), says: said(document, b), disabled: b.disabled }));
  cleanup();
  return { rows, folded: !!more };
}
/** The part's actions, each as a person reads it, from its desk form (the rail's "Actions" group). */
const railVerbs = (c) => [...c.querySelectorAll('.lk-dr__actions button')].map((b) => ({ words: b.textContent.replace(/\s+/g, ' ').trim(), says: said(document, b), disabled: b.disabled, main: b.classList.contains('lk-verb--main') }));

beforeAll(async () => { shim(); await loadPart(); });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

describe('THE RAIL, LIVE: what it is handed, where its rungs come from, and its audience', () => {
  test('(1) FIELD BY FIELD: handed what the live panel is handed by the hero, the list\'s own three, edit mode and the narration\'s three; its imports read whole', () => {
    const sig = (code.match(/export default function DossierRail\(\{([^}]*)\}\) \{/) || [])[1];
    expect(sig, 'the part\'s one signature').toBeTruthy();
    expect(sig.split(',').map((x) => x.trim().replace(/ = .*$/, ''))).toEqual(['name', 'names', 'children', 'settlement', 'save', 'handlers',
      'simulated', 'canEdit', 'galleryPublished', 'editMode', 'aiLoading', 'aiRegenerating', 'displayProgress',
      // edit mode's three, as DossierNarrativeButtons is handed them (LOOK FRAME 6's STATE allowed them in one hunk, named;
      // added by LOOK FRAME 7 with the part)
      'narrativeEnabled', 'isConfigured', 'getCost']);
    // its rungs are the live function's, imported from the live file: no ladder of its own
    expect(code).toMatch(/import \{ computeItems \} from '\.\.\/settlement\/NextActionRail\.jsx';/);
    expect(code).toMatch(/import SectionList from '\.\/SectionList\.jsx';/);
    for (const words of ['Canonize', 'Apply an event', 'Session Mode', 'Edit Dossier', 'Share to Gallery', 'Polish with AI', 'Export Dossier']) expect(code, words).not.toContain(words);
  });
  test('(2) THE LIVE FUNCTION, EXPORTED (E-84 point 1: one word, its own commit; no arm holds the live file to its base, E-84 point 2): the part runs it', () => {
    expect(typeof LIVE_RAIL.computeItems, 'the live function, exported').toBe('function');
    // the four store reads the rungs take and the confirm are held by behaviour: the part's rows against the live panel's in
    // every kind (the arm below) and the confirm's words against the live panel's (arm THE CONFIRM)
  });
  test('THE CONFIRM (E-84 point 3): Regenerate asks in the live panel\'s own words, title, body and both buttons, read from the live panel as it draws them', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    const k = kind({ narrated: true });
    const dialog = async (el, press) => {
      setStore(k);
      const { container } = await mount(el);
      const b = press(container);
      expect(b, 'the Regenerate rung').toBeTruthy();
      await act(async () => { fireEvent.click(b); });
      const d = document.querySelector('[role="dialog"], [role="alertdialog"]');
      const words = d ? textOf(d).replace(/\s+/g, ' ').trim() : '';
      cleanup();
      return words;
    };
    const live = await dialog(<NextActionRail settlement={TOWN} save={k.save} handlers={handlersOf(k)} canEdit galleryPublished={false} />,
      (c) => c.querySelector('button[aria-label="Regenerate narrative"]'));
    expect(live, 'the live panel\'s confirm').toMatch(/Regenerate the narrative\?/);
    const mine = await dialog(partOf(P, k, handlersOf(k)), (c) => [...c.querySelectorAll('.lk-dr__actions button')].find((x) => /^Regenerate narrative/.test(x.textContent)));
    expect(mine).toBe(live);
  }, 120000);
});

describe('THE RAIL, LIVE: THE ACTIONS ARE THE LIVE RUNGS, on every kind built by hand', () => {
  test.each(KINDS)('%s: word for word, hint for hint, in order, the disabled and the launch states as live; every one drawn', async (what, o) => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    const k = kind(o);
    const live = await liveRows(k, handlersOf(k));
    setStore(k);
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    const mine = railVerbs(container);
    expect(mine.map(({ words, says, disabled }) => ({ words, says, disabled })), what).toEqual(live.rows);
    // the main one is the live function's first primary rung, drawn the heaviest; no other is
    const items = LIVE_RAIL.computeItems({ phase: k.phase, eventCount: k.events, narrated: k.narrated, simulated: k.simulated, settlement: TOWN,
      save: k.save, handlers: handlersOf(k), canEdit: k.canEdit, galleryPublished: k.galleryPublished, purchasesAreOpen: k.purchases, exportIsPurchase: !k.exportRight && !k.entitled && !k.staff });
    const first = items.findIndex((it) => it.primary);
    expect(mine.map((m) => m.main), what).toEqual(items.map((_, i) => i === first));
    // nothing folds (E-81 point 4 (iv)): no "Show n more" and no "Show fewer"
    expect(container.textContent).not.toMatch(/Show \d+ more|Show fewer/);
    if (what.startsWith('a premium owner\'s draft')) expect([live.folded, mine.length], 'the live panel folds its sixth; the rail draws it').toEqual([true, 6]);
  }, 120000);
  // CORRECTED BY LOOK FRAME 7 when the part first stood (named in the lane's STATE, old beside new): the arm held that every
  // verb calls one handler; the live panel's Export, where it is the launch teaser (purchases closed, not staff), calls none and
  // opens the teaser's dialog. The arm now holds each press of the part equal to the same press of the live panel, row for row.
  test('EACH ACTS AS LIVE: each verb\'s press does what the live row\'s press does (which handlers, how often, which dialog); Regenerate through the live panel\'s confirm, in its words', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    const presses = async (el, buttons, k) => {
      const h = handlersOf(k);
      setStore(k);
      const { container } = await mount(el(h));
      const out = [];
      for (const b of buttons(container)) {
        const before = HANDLER_KEYS.map((key) => h[key]?.mock.calls.length ?? 0);
        const open = document.querySelectorAll('[role="dialog"], [role="alertdialog"]').length;
        await act(async () => { fireEvent.click(b); });
        const asked = [...document.querySelectorAll('[role="dialog"], [role="alertdialog"]')].slice(open).map((d) => textOf(d).replace(/\s+/g, ' ').trim());
        const confirm = [...document.querySelectorAll('button')].find((x) => x.textContent === 'Regenerate');
        if (confirm && /Regenerate the narrative\?/.test(document.body.textContent)) await act(async () => { fireEvent.click(confirm); });
        const called = HANDLER_KEYS.filter((key, i) => (h[key]?.mock.calls.length ?? 0) !== before[i]).map((key) => [key, h[key].mock.calls.length - before[HANDLER_KEYS.indexOf(key)]]);
        out.push({ called, asked });
      }
      cleanup();
      return out;
    };
    for (const o of [{}, { phase: 'canon' }, { narrated: true }, { purchases: true }, { staff: true }]) {
      const k = kind(o);
      const live = await presses((h) => <NextActionRail settlement={TOWN} save={k.save} handlers={h} simulated={k.simulated} canEdit={k.canEdit} galleryPublished={k.galleryPublished} />,
        (c) => { const more = [...c.querySelectorAll('button')].find((x) => /^Show \d+ more$/.test(x.textContent)); if (more) fireEvent.click(more); return [...c.querySelectorAll('button[aria-label]:not(:disabled)')]; }, k);
      const mine = await presses((h) => partOf(P, k, h), (c) => [...c.querySelectorAll('.lk-dr__actions button:not(:disabled)')], k);
      expect(mine, JSON.stringify(o)).toEqual(live);
      expect(live.every((p) => p.called.length + p.asked.length > 0), 'every live press acts').toBe(true);
    }
  }, 120000);
  test('ON A VISITOR\'S PAGE no action and no "Actions": the rail is the list alone (no save, as the live hero mounts no panel there)', async () => {
    const P = await loadPart();
    const k = kind({ save: null });
    setStore(k);
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    expect(container.querySelectorAll('.lk-dr__actions, .lk-dr-row__more').length).toBe(0);
    expect(container.textContent).not.toMatch(/\bActions\b/);
    expect(container.querySelectorAll('nav').length, 'the list').toBe(1);
    cleanup();
    const short = await mount(partOf(P, kind({ save: null, heads: 3 }), handlersOf(kind())));
    expect(short.container.querySelectorAll('.lk-dr, .lk-sl-jump').length, 'a visitor\'s tab with no list: no rail and no row').toBe(0);
  }, 120000);
});

describe('THE RAIL, LIVE: the progress, edit mode, the head line and the row', () => {
  test('THE PROGRESS (E-81 point 4 (ii)): the running verb busy, its hint line the live progress words, no glyph; the "Actions" control unchanged', async () => {
    const P = await loadPart();
    for (const [run, verb] of [['first', /Polish/], ['regenerate', /Regenerate/]]) {
      const k = kind({ run, narrated: run === 'regenerate' });
      setStore(k);
      const { container } = await mount(partOf(P, k, handlersOf(k)));
      const b = [...container.querySelectorAll('.lk-dr__actions button')].find((x) => verb.test(x.textContent));
      expect(b, run).toBeTruthy();
      expect(b.disabled, `${run}: busy`).toBe(true);
      expect(said(document, b), run).toContain('Weaving the market, 40%');
      expect(container.textContent, run).not.toMatch(/[✦✨★☆]/); // no glyph (the bar's chip was a spinning star)
      const ctl = container.querySelector('.lk-dr-row__ctl');
      expect(ctl && ctl.textContent, run).toBe('Actions');
      cleanup();
    }
  }, 120000);
  test('EDIT MODE (E-81 point 4 (v)): the rail stands with its list; under "Actions" edit mode\'s two paid verbs alone, in the live words and costs', async () => {
    const P = await loadPart();
    for (const narrated of [false, true]) {
      const k = kind({ editMode: true, narrated });
      setStore(k);
      const live = (await mount(<DossierNarrativeButtons narrativeEnabled isConfigured getCost={() => 3} aiSettlement={narrated ? { narrated: true } : null}
        aiLoading={false} aiRegenerating={false} displayProgress={null} storeShowNarrative={false} setShowNarrative={() => {}} runNarrativeLayer={() => {}} suppressNarrativeCta={false} />)).container;
      const paid = [...live.querySelectorAll('button')].map((b) => b.textContent.trim()).filter((w) => /credits\)$/.test(w));
      cleanup();
      const { container } = await mount(partOf(P, k, handlersOf(k), { narrativeEnabled: true, isConfigured: true, getCost: () => 3 }));
      expect(container.querySelectorAll('nav').length, 'the list stands').toBe(1);
      expect(railVerbs(container).map((v) => v.words), narrated ? 'narrated' : 'not narrated').toEqual(paid);
      cleanup();
    }
  }, 120000);
  test('THE HEAD LINE: a native disclosure, "Jump to" (or "Actions" where no list stands) and "Hide"; THE ROW: "Jump to" and one control "Actions"; the caret stands', async () => {
    const P = await loadPart();
    for (const [heads, label] of [[5, 'Jump to'], [3, 'Actions']]) {
      const k = kind({ heads });
      setStore(k);
      const { container } = await mount(partOf(P, k, handlersOf(k)));
      const head = container.querySelector('.lk-dr > details > summary');
      expect(head, `${heads} heads: the head line is a native disclosure`).toBeTruthy();
      expect(head.querySelector('.lk-dr__label').textContent).toBe(label);
      expect(head.querySelector('.lk-dr__hide').textContent).toBe('Hide');
      const row = container.querySelector('.lk-sl-jump');
      expect(row, `${heads} heads: the row`).toBeTruthy();
      expect(row.querySelectorAll('select').length, `${heads} heads: the select`).toBe(heads >= 4 ? 1 : 0);
      expect(row.querySelector('details > summary.lk-dr-row__ctl').textContent).toBe('Actions');
      cleanup();
    }
  }, 120000);
});

describe('THE RAIL, LIVE: its sheet, and MOUNTED BY NOTHING', () => {
  test('THE RAIL ASKS ITS OWN CONTAINER, NEVER THE WINDOW; it holds the pin; no box, no colour of its own', () => {
    expect(rules.length).toBeGreaterThan(0);
    expect(rules).toMatch(/container: lkdr \/ inline-size;/);
    expect(rules).toMatch(/@container lkdr \(min-width: 60rem\)/);
    expect(rules).not.toMatch(/@media[^{]*width|\bvw\b/);
    expect(rules).toMatch(/position: sticky; top: var\(--lk-sl-dock\);/); // the pin, moved from the list to the rail
    expect(rules).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|box-shadow|border-radius: (?!0)|url\(/i);
  });
  test('MOUNTED BY NOTHING: no file of the app imports the part or its sheet; the list is imported by the rail alone', () => {
    const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (f === 'samples' ? [] : walk(p)) : [p]; });
    const files = walk(resolve(ROOT, 'src')).filter((p) => /\.(jsx?|mjs|tsx?)$/.test(p));
    expect(files.filter((p) => !p.endsWith(join('organic', 'DossierRail.jsx')) && /DossierRail(\.jsx)?['"]|dossierRail\.css/.test(readFileSync(p, 'utf-8')))).toEqual([]);
    expect(SOURCE.length, 'the part is built').toBeGreaterThan(0);
    expect(code).not.toMatch(/samples\/|LookRail|lk-rail/);
  });
});
