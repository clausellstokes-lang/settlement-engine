/**
 * @vitest-environment jsdom
 *
 * dossierRailLive.test.jsx: THE RAIL AS A LIVE PART, its guard (LOOK FRAME 6, unit R1, the eighteenth chair, 2026-12-12; the
 * measure of LOOK FRAME 5's STATE, section "UNIT R", (a) to (g); the chair's rulings E-81 point 4 and E-83). The part
 * (src/components/organic/DossierRail.jsx, its sheet dossierRail.css) is the rail as the look rules it: the head line (a native
 * disclosure, "Jump to" or "Actions", and "Hide"); the section list (organic/SectionList.jsx) moved into it as it is; one hairline;
 * the actions, one line each and no box, by the kit's verb; the pin, the rail's; the phone's docked row with "Jump to" and one
 * control "Actions"; a rail that stands for the actions where a tab has fewer than four heads. MOUNTED BY THE PAGE ALONE (LOOK FRAME 8).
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
import { createHash } from 'node:crypto';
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
  ['a free owner (no main rung; Edit dossier disabled while purchases are closed)', { tier: 'free', canEdit: false, exportRight: false }],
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
      'narrativeEnabled', 'isConfigured', 'getCost',
      // edit mode: what the host handed the head strip's verbs (DRAFT ACTIONS 6, T-51 point 1 (i); signed by the seat, N-96)
      'editVerbs',
      // a made draft's page: what Create hands its draft's three controls (DRAFT ACTIONS 1, T-35 point 2 (c); signed by the seat)
      'draft']);
    // its rungs are the live function's, imported from the live file: no ladder of its own
    expect(code).toMatch(/import \{ computeItems \} from '\.\.\/settlement\/NextActionRail\.jsx';/);
    expect(code).toMatch(/import SectionList from '\.\/SectionList\.jsx';/);
    // anchored: the two lines above prove code is the rail's module and imports the live rungs
    for (const words of ['Canonize', 'Apply an event', 'Session mode', 'Edit dossier', 'Share to Gallery', 'Narrate with AI', 'Export Dossier']) expect(code, words).not.toContain(words);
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
      (c) => c.querySelector('button[aria-label="Narrate again"]'));
    expect(live, 'the live panel\'s confirm').toMatch(/Regenerate the narrative\?/);
    const mine = await dialog(partOf(P, k, handlersOf(k)), (c) => [...c.querySelectorAll('.lk-dr__actions button')].find((x) => /^Narrate again/.test(x.textContent)));
    expect(mine).toBe(live);
  }, 120000);
});

describe('THE RAIL, LIVE: THE ACTIONS ARE THE LIVE RUNGS, on every kind built by hand', () => {
  test('every kind built by hand: word for word, hint for hint, in order, the disabled and the launch states as live; every one drawn', async () => {
    const failures = [];
    // seed-loop: collected (each row's failure is caught and the whole list asserted once below; the park-debt arm, JOIN CURES 2)
    for (const [what, o] of KINDS) {
      try {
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
        // anchored: the line above proves the container holds the rail's rows, one main
        expect(container.textContent).not.toMatch(/Show \d+ more|Show fewer/);
        if (what.startsWith('a premium owner\'s draft')) expect([live.folded, mine.length], 'the live panel folds its sixth; the rail draws it').toEqual([true, 6]);
      } catch (e) { failures.push(`${what}: ${e?.message ?? e}`); } finally { cleanup(); vi.unstubAllEnvs(); }
    }
    expect(failures).toEqual([]);
  }, 120000 * KINDS.length);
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
    expect(container.textContent.length, 'the rail is drawn').toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/\bActions\b/); // anchored: the line above proves the subject is there to be searched
    expect(container.querySelectorAll('nav').length, 'the list').toBe(1);
    cleanup();
    const short = await mount(partOf(P, kind({ save: null, heads: 3 }), handlersOf(kind())));
    expect(short.container.querySelectorAll('.lk-dr, .lk-sl-jump').length, 'a visitor\'s tab with no list: no rail and no row').toBe(0);
  }, 120000);
});

describe('THE RAIL, LIVE: the progress, edit mode, the head line and the row', () => {
  test('THE PROGRESS (E-81 point 4 (ii)): the running verb busy, its hint line the live progress words, no glyph; the "Actions" control unchanged', async () => {
    const P = await loadPart();
    for (const [run, verb] of [['first', /^Narrate with AI/], ['regenerate', /^Narrate again/]]) {
      const k = kind({ run, narrated: run === 'regenerate' });
      setStore(k);
      const { container } = await mount(partOf(P, k, handlersOf(k)));
      const b = [...container.querySelectorAll('.lk-dr__actions button')].find((x) => verb.test(x.textContent));
      expect(b, run).toBeTruthy();
      expect(b.disabled, `${run}: busy`).toBe(true);
      expect(said(document, b), run).toContain('Weaving the market, 40%');
      // anchored: the line above proves the container holds the busy button's words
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
      // THE AI'S ACT HAS ONE NAME in the box (FRAME WORDS 1, W6): edit mode's own verbs and costs, in the box's two words.
      const paid = [...live.querySelectorAll('button')].map((b) => b.textContent.trim()).filter((w) => /credits\)$/.test(w))
        .map((w) => w.replace(/^Generate Narrative/, 'Narrate with AI').replace(/^Regenerate/, 'Narrate again'));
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

describe('THE RAIL, LIVE: its sheet, and MOUNTED BY THE PAGE ALONE', () => {
  // RE-AIMED BY FIRST SCREEN 5 (FIRST SCREEN 3's note): by the owner's box form the box stands by the window as well (the window
  // holds the box beside the sheet at 80rem, and the sheet's place is the window's, T-34 point 2 (e)): the rail asks its container
  // and the window, and the window is asked by the one width, 80rem, and nowhere else.
  test('THE RAIL ASKS ITS OWN CONTAINER AND THE WINDOW (80rem, the box\'s one width); it holds the pin; no colour of its own', () => {
    expect(rules.length).toBeGreaterThan(0);
    expect(rules).toMatch(/container: lkdr \/ inline-size;/);
    expect(rules).toMatch(/@container lkdr \(min-width: 60rem\)/);
    // anchored: the two lines above prove rules holds the rail's container query
    expect([...new Set(rules.match(/@media[^{]*width[^{]*/g))].map((m) => m.trim())).toEqual(['@media (max-width: 79.99rem)', '@media (min-width: 80rem)']);
    expect(rules).toMatch(/position: sticky; top: var\(--_bm-rest\);/); // the pin, moved from the list to the rail; at the box's rest top (T-51)
    // anchored: the line above proves rules holds the rail's pin
    expect(rules).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|box-shadow|border-radius: (?!0)|url\(/i);
  });
  test('MOUNTED BY THE PAGE ALONE (THE FRAME\'S SWITCH, LOOK FRAME 8): OutputContainer is the one file of the app that imports the part or its sheet; the list is imported by the rail alone', () => {
    const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (f === 'samples' ? [] : walk(p)) : [p]; });
    const files = walk(resolve(ROOT, 'src')).filter((p) => /\.(jsx?|mjs|tsx?)$/.test(p));
    expect(files.filter((p) => !p.endsWith(join('organic', 'DossierRail.jsx')) && /DossierRail(\.jsx)?['"]|dossierRail\.css/.test(readFileSync(p, 'utf-8')))).toEqual([resolve(ROOT, 'src/components/OutputContainer.jsx')]);
    expect(SOURCE.length, 'the part is built').toBeGreaterThan(0);
    // anchored: the line above proves SOURCE, of which code is the stripped text, is built
    expect(code).not.toMatch(/samples\/|LookRail|lk-rail/);
  });
});

/**
 * UNIT R2, THE RAIL SHUT (LOOK FRAME 7; the measure's second sitting, its first half; E-54 point 2, E-57 point 3 (e) and (f),
 * E-65 points 4 and 6, E-81 point 4 (iii) and (vi)). The shut form is the sample rail's: ONE RIBBON AND NO WORD where the rail
 * would begin, a press of it opens the rail, "Hide" in the head line shuts it, shut the dossier takes the rail's room; its three
 * spoken names; the ribbon two files under public/brand/ribbon/, the record's pixels with the register's credit; THE DEVICE'S MEMORY one key `sf:dossier:rail`,
 * the word `shut` or absent, absent and unreadable reading open, one guarded read at mount and one guarded write a press, THE
 * DEFAULT OPEN. A VISITOR'S PAGE shuts the same way and reads and writes no key (the chair's ruling of 06:43 UTC on the seat's measure: a visitor's
 * page of today keeps no memory of its own, so the rail opens open at every visit and shuts for that visit only). ON THE PHONE the rail is the
 * docked row: no shut form, the key neither read nor written; the part knows it by its own container (the sheet's container
 * query hides the rail), never the window. RED FIRST: pushed alone before the shut form is built.
 */
const KEY = 'sf:dossier:rail';
/** THE RIBBON (unit G, the chair's message after R2): the owner's picture, AI-made, enters the register of such pictures. The record's
 * two layers (E-65 point 4, their sha256) stand byte for byte in the look samples' own copies; the shipped files under
 * public/brand/ribbon/ are those bytes with the register's credit written by the committed injector. */
const RIBBON = { 'public/brand/ribbon/ribbon-body.png': ['src/components/organic/samples/look/ribbon-body.png', 'bb5238c4b0c0afc517b3d5a5b95d985b0dcc4c7e8e0e6a9dc247872e959b48d7'],
  'public/brand/ribbon/ribbon-shadow.png': ['src/components/organic/samples/look/ribbon-shadow.png', '119a24dbbfb4339c3a6e3a98b7f0edde45777d7854d512a1b71ac2fb80ccd063'] };
/** The device's store as the part meets it: every call recorded, and a read or a write that throws where asked. */
function device({ stored = null, readThrows = false, writeThrows = false } = {}) {
  const calls = [];
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation((k) => { calls.push(['get', k]); if (readThrows) throw new Error('blocked'); return k === KEY ? stored : null; });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation((k, v) => { calls.push(['set', k, v]); if (writeThrows) throw new Error('blocked'); });
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation((k) => { calls.push(['remove', k]); if (writeThrows) throw new Error('blocked'); });
  return calls;
}
const writes = (calls) => calls.filter(([op]) => op !== 'get');
const headOf = (c) => c.querySelector('.lk-dr > details > summary');
const isShut = (c) => !c.querySelector('.lk-dr > details').open;
async function press(c) { await act(async () => { fireEvent.click(headOf(c)); }); }

describe('THE RAIL SHUT (unit R2): the ribbon, the device\'s memory, a visitor\'s page, the phone', () => {
  afterEach(() => { vi.restoreAllMocks(); document.head.querySelectorAll('style[data-rail-test]').forEach((n) => n.remove()); });

  test('THE SHUT FORM: "Hide" shuts the rail to the ribbon and its spoken name; a press of the ribbon opens it; the three spoken names', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    for (const [o, spoken] of [[{}, 'Show sections and actions'], [{ heads: 3 }, 'Show actions'], [{ save: null }, 'Show sections']]) {
      const k = kind(o);
      setStore(k);
      device();
      const { container } = await mount(partOf(P, k, handlersOf(k)));
      expect(isShut(container), `${spoken}: open at arrival`).toBe(false);
      expect(container.querySelectorAll('.lk-dr__ribbon').length, `${spoken}: one ribbon, in the head line`).toBe(1);
      expect(headOf(container).querySelector('.lk-dr__ribbon')).not.toBeNull();
      await press(container);
      expect(isShut(container), `${spoken}: shut by "Hide"`).toBe(true);
      const ribbon = headOf(container).querySelector('.lk-dr__ribbon');
      expect(ribbon.getAttribute('aria-hidden'), 'the picture is not spoken').toBe('true');
      expect([...ribbon.querySelectorAll('img')].map((i) => [i.getAttribute('src'), i.getAttribute('alt')])).toEqual([
        ['/brand/ribbon/ribbon-shadow.png', ''], ['/brand/ribbon/ribbon-shadow.png', ''], ['/brand/ribbon/ribbon-body.png', '']]);
      expect(headOf(container).querySelector('.lk-dr__spoken').textContent, 'its spoken name').toBe(spoken);
      await press(container);
      expect(isShut(container), `${spoken}: opened by the ribbon`).toBe(false);
      cleanup();
      vi.restoreAllMocks();
    }
  }, 120000);

  // RE-AIMED BY FIRST SCREEN 5 to the box form: shut, nothing of the box but the ribbon (no paper, no edge), the sheet keeps its one
  // width and is centred, as it is open (THE EQUAL BANDS, the chair's message of 04:15 UTC: no rule reads the head line for the
  // sheet's place); the ribbon's box 108 by 48, its top 10 px below the box's, its near end 24 px inside the sheet's edge (T-36 point 1).
  test('THE SHUT FORM IN THE SHEET: nothing but the ribbon (no word drawn, the name hidden but spoken), the sheet centred at its one width (FIRST SCREEN 4), the ribbon\'s box and place as ruled, the lift, reduced motion', () => {
    const at = rules.indexOf('@container lkdr (min-width: 60rem)');
    const desk = rules.slice(at);
    expect(at).toBeGreaterThan(-1);
    expect(rules.slice(0, at)).toMatch(/\.lk-dr__ribbon \{[^}]*display: none;/); // the ribbon drawn only while shut
    expect(rules.slice(0, at)).toMatch(/\.lk-dr__spoken \{[^}]*display: none;/);
    expect(desk).toMatch(/\.lk-dr:has\(> details:not\(\[open\]\)\) \{ right: -23px; width: 108px; max-height: none; padding: 0; overflow: visible; background: none; border-image: none; \}/);
    expect(desk).toMatch(/\.lk-dossier-card:where\(:has\(\.lk-dr-frame--box\)\), \.lk-sheet-place:where\(:has\(\.lk-dr-frame--box\)\) \{\s*--_lk-w: min\(100%, var\(--lk-sheet-cap, 100%\), 100vw - 2 \* var\(--lk-bm-room\)\);/);
    expect(desk).not.toMatch(/details\[open\]\)\)[^{]*\{\s*margin-left/);
    expect(desk).toMatch(/details:not\(\[open\]\) > summary \{[^}]*width: 108px;[^}]*height: 48px;[^}]*margin: 10px 0 0;/);
    expect(desk).toMatch(/details:not\(\[open\]\) \.lk-dr__label, \.lk-dr > details:not\(\[open\]\) \.lk-dr__hide \{ display: none; \}/);
    expect(desk).toMatch(/details:not\(\[open\]\) \.lk-dr__spoken \{[^}]*position: absolute; width: 1px; height: 1px;[^}]*clip: rect\(0 0 0 0\);/);
    expect(desk).toMatch(/details:not\(\[open\]\) \.lk-dr__ribbon \{ display: block; \}/);
    expect(desk).toMatch(/summary:hover \.lk-dr__lift, [^{]*summary:focus-visible \.lk-dr__lift \{ opacity: 0\.5; \}/);
    expect(desk).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{[^@]*transform: translateY\(-1px\);/);
    expect(rules.match(/translateY/g), 'the only motion stands under no-preference').toHaveLength(1);
  });

  test('THE RIBBON IS TWO FILES UNDER public/brand/ribbon/: THEIR DECODED PIXELS ARE THE RECORD\'S TWO LAYERS, AND THEIR BYTES ARE THE COMMITTED INJECTOR\'S OUTPUT OVER THE RECORD\'S BYTES, run again here; the part names them by address and no other picture', async () => {
    const sharp = (await import('sharp')).default;
    const { injectFile } = await import('../../scripts/inject-ai-provenance.mjs');
    const register = JSON.parse(readFileSync(resolve(ROOT, 'scripts/ai-media-provenance.json'), 'utf-8'));
    const decoded = async (buf) => { const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true }); return `${info.width}x${info.height}x${info.channels}:${createHash('sha256').update(data).digest('hex')}`; };
    for (const [shipped, [recordCopy, sha]] of Object.entries(RIBBON)) {
      const record = readFileSync(resolve(ROOT, recordCopy));
      expect(createHash('sha256').update(record).digest('hex'), `${recordCopy}: the record's bytes (E-65 point 4)`).toBe(sha);
      let bytes = null; try { bytes = readFileSync(resolve(ROOT, shipped)); } catch { /* absent */ }
      expect(bytes, shipped).not.toBeNull();
      expect(await decoded(bytes), `${shipped}: the record's pixels`).toBe(await decoded(record));
      const row = register.assets[shipped];
      expect(row && row.markers, `${shipped}: a register row, present`).toBe('present');
      expect(injectFile(shipped, { ...row, markers: 'absent' }, record).equals(bytes), `${shipped}: the injector's output over the record's bytes`).toBe(true);
    }
    expect([...code.matchAll(/['"`]([^'"`]*\.(?:png|jpe?g|gif|webp|svg|avif))['"`]/g)].map((m) => m[1]).sort()).toEqual(['/brand/ribbon/ribbon-body.png', '/brand/ribbon/ribbon-shadow.png']);
    // anchored: the line above proves code names the ribbon's two images
    expect(code).not.toMatch(/\?inline|data:image/);
  });

  test('THE DEVICE\'S MEMORY: absent reads open, `shut` reads shut, any other value open, a read that throws open; one read at mount and no write; one key', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    for (const [store, shut] of [[{}, false], [{ stored: 'shut' }, true], [{ stored: 'open' }, false], [{ stored: 'Shut' }, false], [{ stored: '' }, false], [{ readThrows: true }, false]]) {
      const k = kind();
      setStore(k);
      const calls = device(store);
      const { container } = await mount(partOf(P, k, handlersOf(k)));
      expect(isShut(container), JSON.stringify(store)).toBe(shut);
      expect(calls.filter(([op, key]) => op === 'get' && key === KEY).length, `${JSON.stringify(store)}: one read at mount`).toBe(1);
      expect(writes(calls), `${JSON.stringify(store)}: no write at mount`).toEqual([]);
      expect([...new Set(calls.map(([, key]) => key))], 'one key').toEqual([KEY]);
      cleanup();
      vi.restoreAllMocks();
    }
  }, 120000);

  test('A PRESS WRITES ONCE: shutting writes the word `shut`, opening takes it away; a store that throws on a write changes nothing a user sees', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    for (const writeThrows of [false, true]) {
      const k = kind();
      setStore(k);
      const calls = device({ writeThrows });
      const { container } = await mount(partOf(P, k, handlersOf(k)));
      await press(container);
      expect(isShut(container), `throws ${writeThrows}: shut`).toBe(true);
      expect(writes(calls), `throws ${writeThrows}: one write`).toEqual([['set', KEY, 'shut']]);
      await press(container);
      expect(isShut(container), `throws ${writeThrows}: open`).toBe(false);
      expect(writes(calls), `throws ${writeThrows}: one write a press`).toEqual([['set', KEY, 'shut'], ['remove', KEY]]);
      expect(calls.filter(([op]) => op === 'get').length, 'no read but the one at mount').toBe(1);
      cleanup();
      vi.restoreAllMocks();
    }
  }, 120000);

  test('A VISITOR\'S PAGE shuts the same way and reads and writes no key (the chair\'s ruling of 06:43 UTC)', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    const k = kind({ save: null });
    setStore(k);
    const calls = device({ stored: 'shut' });
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    expect(isShut(container), 'a visitor finds it open').toBe(false);
    await press(container);
    expect(isShut(container)).toBe(true);
    cleanup();
    const again = await mount(partOf(P, k, handlersOf(k))); // the page reloaded: the shut was that visit's alone
    expect(isShut(again.container), 'shut and reloaded, a visitor finds it open').toBe(false);
    expect(calls, 'no key read or written').toEqual([]);
  }, 120000);

  test('ON THE PHONE (the rail hidden by its own container): the docked row, no shut form, the key neither read nor written', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    const style = document.createElement('style');
    style.setAttribute('data-rail-test', '');
    style.textContent = '.lk-dr { display: none; }'; // what the sheet's container query does below 60rem (jsdom lays out no container)
    document.head.appendChild(style);
    const k = kind();
    setStore(k);
    const calls = device({ stored: 'shut' });
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    expect(container.querySelector('.lk-sl-jump'), 'the row').not.toBeNull();
    expect(isShut(container), 'nothing shut').toBe(false);
    expect(calls, 'no key read or written').toEqual([]);
  }, 120000);
});

/**
 * UNIT V, THE VERBS AS RULED (LOOK FRAME 7; the chair's message of 09:20 UTC, on E-52 point 2 (c) and E-81 point 4 (ii)). The
 * guard above read the busy line's words through the verb's description, which stand in the markup whatever the cascade
 * draws, and laid no sheet of the kit, so it could not see that the kit's rule outweighed the rail's: here the kit's sheet and
 * the rail's are laid on the mounted part (jsdom weighs rules by their selectors, measured: a rule of three classes wins over
 * one of two, in either order) and the computed drawing is read, at rest and with the pointer's rule (the kit's `:hover` and
 * `:focus-within` read as a mark this arm sets, jsdom drawing no pointer). Container queries jsdom does not apply: both cures
 * stand outside them, for the rail and the narrow row's menu alike.
 */
describe('THE VERBS AS RULED (unit V): the busy line drawn, no filled box', () => {
  const KIT = read('src/styles/organicDevices.css').replace(/:hover/g, '.is-hover').replace(/:focus-within/g, '.is-focus');
  const lay = () => { const st = document.createElement('style'); st.setAttribute('data-rail-test', ''); st.textContent = `${KIT}\n${read(SHEET_PATH)}`; document.head.appendChild(st); };
  afterEach(() => { document.head.querySelectorAll('style[data-rail-test]').forEach((n) => n.remove()); });

  test('THE BUSY LINE: drawn at rest under its inert verb, in the flow, in the form of the main verb\'s hint, in the rail and in the row\'s menu; it stays in the flow under the pointer and the focus', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    lay();
    const k = kind({ run: 'first' });
    setStore(k);
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    const lines = [...container.querySelectorAll('.lk-dr__act--busy .lk-verbline')];
    expect(lines.length, 'the busy verb in the rail and in the row\'s menu').toBe(2);
    for (const line of lines) {
      const hint = line.querySelector(':scope > .lk-verb__hint');
      expect(hint && hint.textContent).toBe('Weaving the market, 40%');
      for (const mark of [null, 'is-hover', 'is-focus']) {
        if (mark) line.classList.add(mark);
        const cs = getComputedStyle(hint);
        expect([cs.display, cs.position, cs.backgroundColor || 'none', cs.borderTopStyle || 'none', cs.paddingTop], mark || 'at rest').toEqual(['block', 'static', expect.stringMatching(/^(none|transparent|rgba\(0, 0, 0, 0\))$/), expect.stringMatching(/^(none|)$/), '0px']);
        if (mark) line.classList.remove(mark);
      }
    }
  }, 120000);

  test('A LAUNCH VERB IS DRAWN AS ITS SIBLINGS: no ground, no edge, no padding of its own, the siblings\' ink and their one underline; "Available at launch" after it in words', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    lay();
    const k = kind();
    setStore(k);
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    for (const place of ['.lk-dr__actions', '.lk-dr-row__menu']) {
      const verbs = [...container.querySelectorAll(`${place} button.lk-verb`)];
      const launch = verbs.find((b) => b.classList.contains('lk-verb--launch'));
      const sibling = verbs.find((b) => !b.classList.contains('lk-verb--launch') && !b.classList.contains('lk-verb--main'));
      expect(launch && sibling, place).toBeTruthy();
      const draw = (b) => { const cs = getComputedStyle(b); const t = getComputedStyle(b.querySelector('.lk-verb__text'));
        return { ground: cs.backgroundImage || 'none', edge: cs.borderTopWidth || '0px', pad: [cs.paddingLeft, cs.paddingRight], ink: t.color, underline: t.textDecorationLine || t.textDecoration }; };
      expect(draw(launch), place).toEqual(draw(sibling));
      expect(launch.parentElement.querySelector('.lk-verb__note').textContent, place).toBe('Available at launch');
    }
  }, 120000);
});

/**
 * UNIT V2, A SECOND LINE BINDS TO ITS OWN VERB (LOOK FRAME 7; the chair's message of 10:00 UTC). What jsdom can see, the kit's
 * sheet and the rail's laid on the mounted part: each second line (the main verb's hint, the busy line, the note under a launch
 * verb in the rail) is drawn up into its verb's box (a margin above it below zero) and is never pressable (no pointer events);
 * the note is a remark in the main hint's face at regular weight, and in the row's menu it stays beside its verb. The gaps
 * themselves are measured in a browser (the lane's STATE, unit V2).
 */
describe('A SECOND LINE BINDS TO ITS OWN VERB (unit V2)', () => {
  const KIT = read('src/styles/organicDevices.css');
  const lay = () => { const st = document.createElement('style'); st.setAttribute('data-rail-test', ''); st.textContent = `${KIT}\n${read(SHEET_PATH)}`; document.head.appendChild(st); };
  afterEach(() => { document.head.querySelectorAll('style[data-rail-test]').forEach((n) => n.remove()); });
  const bound = (el) => { const cs = getComputedStyle(el); return [parseFloat(cs.marginTop) < 0, cs.pointerEvents]; };

  test('THE MAIN HINT, THE BUSY LINE AND THE RAIL\'S NOTE are drawn up into their verb\'s box and are never pressed; the menu\'s note stays beside its verb', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    lay();
    const k = kind({ run: 'first' });
    setStore(k);
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    for (const place of ['.lk-dr__actions', '.lk-dr-row__menu']) {
      expect(bound(container.querySelector(`${place} .lk-verbline--main > .lk-verb__hint`)), `${place}: the main hint`).toEqual([true, 'none']);
      expect(bound(container.querySelector(`${place} .lk-dr__act--busy .lk-verbline > .lk-verb__hint`)), `${place}: the busy line`).toEqual([true, 'none']);
    }
    expect(bound(container.querySelector('.lk-dr__actions .lk-verb__note')), 'the rail\'s note').toEqual([true, 'none']);
    expect(bound(container.querySelector('.lk-dr-row__menu .lk-verb__note')), 'the menu\'s note, beside its verb').toEqual([false, 'none']);
  }, 120000);

  test('THE NOTE IS A REMARK: the main hint\'s face at regular weight, in the launch hue, in the rail and in the menu', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    lay();
    const k = kind();
    setStore(k);
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    const face = getComputedStyle(container.querySelector('.lk-dr__actions .lk-verbline--main > .lk-verb__hint')).fontFamily;
    for (const place of ['.lk-dr__actions', '.lk-dr-row__menu']) {
      const cs = getComputedStyle(container.querySelector(`${place} .lk-verb__note`));
      expect([cs.fontFamily, cs.fontWeight, cs.color], place).toEqual([face, '400', 'var(--lk-launch-edge)']);
    }
  }, 120000);
});
