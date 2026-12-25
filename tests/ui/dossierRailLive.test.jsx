/**
 * @vitest-environment jsdom
 *
 * dossierRailLive.test.jsx: THE RAIL AS A LIVE PART, its guard (LOOK FRAME 6, unit R1, the eighteenth chair, 2026-12-12; the
 * measure of LOOK FRAME 5's STATE, section "UNIT R", (a) to (g); the chair's rulings E-81 point 4 and E-83). The part
 * (src/components/organic/DossierRail.jsx, its sheet dossierRail.css) is the rail as the look rules it: the head lines (each a
 * native disclosure, "Jump to" over the list and "Actions" over the actions, each folding its own part; BOX FOLDS 1); the section list (organic/SectionList.jsx) moved into it as it is; one hairline;
 * the actions, one line each and no box, by the kit's verb; the pin, the rail's; the phone's docked row with two
 * controls, "Jump to" and "Actions"; a rail that stands for the actions where a tab has fewer than four heads. MOUNTED BY THE PAGE ALONE (LOOK FRAME 8).
 * THE ACTIONS ARE THE LIVE RUNGS: word for word, hint for hint, in the live order, each acting, the disabled and the launch states
 * as live, by the live `computeItems` (src/components/settlement/NextActionRail.jsx) over the same props and the same store
 * reads, and never by a list of the rail's own; every action drawn (nothing folds after five, E-81 point 4 (iv)). ON A
 * VISITOR'S PAGE (no save, as the live hero mounts no panel there) there is no action and no "Actions": the rail is the list
 * alone. THE PROGRESS OF A NARRATION (E-81 point 4 (ii)): the running verb busy, its hint line the live progress words, no
 * glyph; no word added to the "Actions" control. EDIT MODE (E-81 point 4 (v)): the rail stands, its list and, under
 * "Actions", edit mode's two paid verbs alone, in edit mode's own live words and costs (DossierNarrativeButtons.jsx).
 * THE FOLDS AND THE DEVICE'S MEMORY (BOX FOLDS 1, in place of unit R2's shut form): the describe "THE FOLDS" below. NOT IN THIS
 * GUARD: the minting, the hero's mount, the overlay's condition.
 * This guard is RED FIRST: it was pushed alone, before the part (the lane's STATE, unit R1).
 */
import React, { act } from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, join } from 'node:path';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/react';
import { CONSENT_KEY } from '../../src/lib/consent.js';
import { SPILL_KEY, clearSpill } from '../../src/lib/analyticsQueueState.js';
// THE BOOKMARK'S TWO SWITCHES (EDIT PAGE 6, (A); config/bookmarkLines.js, closed for release): OPENED here, so that every case
// below holds the lines as before; both branches of each switch are held in tests/ui/bookmarkLinesSwitch.test.jsx.
const BL = vi.hoisted(() => ({ canonize: true, fullEditor: true }));
vi.mock('../../src/config/bookmarkLines.js', async (original) => ({
  exportLineShown: (await original()).exportLineShown, // the export's line keeps its own rule: launch alone brings it
  get CANONIZE_LINE_SHOWN() { return BL.canonize; }, get FULL_EDITOR_LINE_SHOWN() { return BL.fullEditor; },
}));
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
  // RE-AIMED BY EDIT TABS 3, unit J5 (R9 on a dossier page; the owner's words of 2026-12-19, "So every dossier page should have the section links in the bookmark as well"): a tab of three heads now lists them; the tab with no list prints no part (was three heads)
  // RE-AIMED AGAIN BY EDIT TABS 3, unit J6 (the chair's order of 04:19 UTC on 2026-12-19, by the owner's words "So every dossier page should have the section links in the bookmark as well", "And a common section link called Tabs which shoots it to the very top", "Tabs should be renamed to pages"): on a dossier page the list stands always, "Pages" alone where the page prints no part
  ['a tab that prints no part ("Pages" alone): the rail stands for the actions', { heads: 0 }],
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
// RE-AIMED BY POP-UPS 1, unit (2) (the owner's order of 13:01 UTC on 2026-12-20, "the only pop up in the whole site is now just the
// sign in"): a question is read where it stands, a dialog or the question asked in its line's place, by its title, its body and
// its two answers; the dialog's own close door ("Close"), which the question in place has no need of, is not read. Was: the dialog alone, its close door read.
const QUESTIONS = '[role="dialog"], [role="alertdialog"], [data-question]';
const askedWords = (d) => { const c = d.cloneNode(true); c.querySelectorAll('header button').forEach((b) => b.remove()); return textOf(c).replace(/\s+/g, ' ').trim(); };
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
/**
 * The part's actions, each as a person reads it, from its desk form (the rail's "Actions" group). SINCE S3 (DRAFT ACTIONS 7) each is
 * one line (organic/ActionLine.jsx): its words; the price or state its line says; the explanation behind its help mark.
 */
const railVerbs = (c) => [...c.querySelectorAll('.lk-dr__actions .lk-act__press')].map((b) => {
  const line = b.closest('.lk-act');
  return { words: b.textContent.replace(/\s+/g, ' ').trim(), state: line.querySelector(':scope > .lk-act__state')?.textContent ?? null,
    help: line.querySelector(':scope > .lk-act__help .lk-pill__tip')?.textContent ?? null, says: said(document, b), disabled: b.disabled,
    main: b.classList.contains('lk-verb--main') };
});
/**
 * A LIVE ROW AS THE BOX DRAWS IT SINCE S3 (X-2 point 3 (c)), old beside new: what the row says is split by kind. A row that waits
 * for launch says "At launch" on its line and carries no mark; a price that opens what it says stands on its line and the rest
 * behind the mark; anything else stands behind the mark.
 */
const asLine = (r) => {
  if (/Available at launch/.test(r.says)) return { words: r.words, state: 'At launch', help: null, disabled: r.disabled };
  // RE-AIMED (2026-12-21, POP-UPS 5; the chair's ruling on the five held marks): "Full editor" without the right to edit says its one word, the plan's name, as the line's quiet word. Was: that word behind the line's "?".
  if (r.says === PLAN_WORD) return { words: r.words, state: PLAN_WORD, help: null, disabled: r.disabled };
  const m = /^(\d[\d,]* credits?)(?: (.+))?$/.exec(r.says);
  return m ? { words: r.words, state: m[1], help: held(m[2] ?? null), disabled: r.disabled } : { words: r.words, state: null, help: held(r.says || null), disabled: r.disabled };
};
// RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"), and again (POP-UPS 5; the chair's ruling on the five held marks): what a live row says beyond its price is drawn behind no "?"; every explanation is drawn nowhere in the box (`goneOf`), but the plan's one word, which is the line's quiet word. Was (POP-UPS 4): an explanation naming a plan, a sign-in, credits or an account stood behind its "?".
const PLAN_WORD = 'Cartographer';
const held = (_hint) => null;
const goneOf = (r) => {
  if (/Available at launch/.test(r.says) || r.says === PLAN_WORD) return null;
  const m = /^(\d[\d,]* credits?)(?: (.+))?$/.exec(r.says);
  const hint = m ? (m[2] ?? null) : (r.says || null);
  return hint && !held(hint) ? hint : null;
};

/**
 * WHAT CANNOT BE USED YET IS HIDDEN (CURES LOOK 4, unit (k); the owner's word of about 17:43 UTC on 2026-12-16; the chair's ruling of
 * 17:46 UTC): on the maker's page the box draws the live rows less those that would say "At launch" (a rung locked for launch, the
 * export's launch teaser) and, while purchases are not switched on, "Narrate with AI". Each returns by itself when the switch turns on.
 * RE-AIMED, row by row, from "the box draws every live row" (old) to this (new): the live rows are still read, whole; the box's are
 * held equal to them less exactly these.
 * RE-AIMED 2026-12-25 (the owner: "the export dossier needs to be hidden from all bookmarks"): "Export dossier" waits for purchases for every reader, the staff
 * included, whose line stood before.
 * @param {{ purchases: boolean }} k  the kind
 */
const shownNow = (k) => (r) => r.state !== 'At launch' && !((r.words === 'Narrate with AI' || r.words === 'Export dossier') && !k.purchases);

beforeAll(async () => { shim(); await loadPart(); });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

describe('THE RAIL, LIVE: what it is handed, where its rungs come from, and its audience', () => {
  // RE-AIMED (2026-12-22, NEW WORDS 6, row 460): `onPages` joins, the end of a search for the line "Pages".
  test('(1) FIELD BY FIELD: handed what the live panel is handed by the hero, the list\'s own three, edit mode and the narration\'s three; its imports read whole', () => {
    const sig = (code.match(/export default function DossierRail\(\{([^}]*)\}\) \{/) || [])[1];
    expect(sig, 'the part\'s one signature').toBeTruthy();
    expect(sig.split(',').map((x) => x.trim().replace(/ = .*$/, ''))).toEqual(['name', 'names', 'children', 'settlement', 'save', 'handlers',
      'simulated', 'canEdit', 'galleryPublished', 'editMode', 'onPages', 'aiLoading', 'aiRegenerating', 'displayProgress',
      // edit mode's three, as DossierNarrativeButtons is handed them (LOOK FRAME 6's STATE allowed them in one hunk, named;
      // added by LOOK FRAME 7 with the part)
      'narrativeEnabled', 'isConfigured', 'getCost',
      // edit mode: what the host handed the head strip's verbs (DRAFT ACTIONS 6, T-51 point 1 (i); signed by the seat, N-96)
      'editVerbs',
      // RE-AIMED (row 463): the act that removes a narration, one prop more
      'onRemoveNarration',
      // a made draft's page: what Create hands its draft's three controls (DRAFT ACTIONS 1, T-35 point 2 (c); signed by the seat)
      'draft',
      // a Gallery visitor's page: the visitor's lines and the list's last entry (GALLERY VISITOR 1, X-5 point 2 (b); signed by the seat, N-96)
      'visit',
      // RE-AIMED (TOWN SECOND 2, R1 of the twenty-fourth chair's word of 06:05 UTC on 2026-12-20): the page's adding action, one more
      // line of "Actions", added last and never in place of the others (signed by the seat, N-96 (a))
      // RE-AIMED (2026-12-22, the chair): that a page of the town's editor stands in the tab's place, so the list drops its line "Pages"
      'adding', 'own', 'marks']);
    // its rungs are the live function's, imported from the live file: no ladder of its own
    expect(code).toMatch(/import \{ computeItems \} from '\.\.\/settlement\/NextActionRail\.jsx';/);
    expect(code).toMatch(/import SectionList from '\.\/SectionList\.jsx';/);
    // anchored: the two lines above prove code is the rail's module and imports the live rungs
    for (const words of ['Canonize', 'Apply an event', 'Session mode', 'Edit dossier', 'Share', 'Narrate with AI', 'Export dossier']) expect(code, words).not.toContain(words);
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
      const d = document.querySelector(QUESTIONS);
      const words = d ? askedWords(d) : '';
      cleanup();
      return words;
    };
    const live = await dialog(<NextActionRail settlement={TOWN} save={k.save} handlers={handlersOf(k)} canEdit galleryPublished={false} />,
      (c) => c.querySelector('button[aria-label="Narrate again"]'));
    expect(live, 'the live panel\'s confirm').toMatch(/Narrate again\?/);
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
        // RE-AIMED (unit (k)): was `.toEqual(live.rows.map(asLine))`
        const want = live.rows.map(asLine).filter(shownNow(k));
        expect(mine.map(({ words, state, help, disabled }) => ({ words, state, help, disabled })), what).toEqual(want);
        // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): an explanation that is not held is absent from the page, words and mark; a line with no held explanation draws no "?", no "About" button and no tooltip. Was: hint for hint behind each line's "?".
        const page = textOf(container).replace(/[\s\u00b7]+/g, ' ');
        for (const r of live.rows) { const gone = goneOf(r); if (gone) expect(page, `${what}: ${r.words}: its explanation is drawn nowhere`).not.toContain(gone); } // anchored: the rail's lines read from this same container are held equal to the live rows above
        const drawn = [...container.querySelectorAll('.lk-dr__actions .lk-act')];
        expect(drawn.length, `${what}: anchored: the same lines as read above`).toBe(mine.length);
        drawn.forEach((line, i) => {
          if (mine[i].help !== null) return;
          expect(line.querySelector('.lk-act__help, .lk-pill, [role="tooltip"]'), `${what}: ${mine[i].words}: no mark and no tooltip`).toBeNull();
          expect([...line.querySelectorAll('button')].filter((b) => /^About /.test(b.getAttribute('aria-label') || '')), `${what}: ${mine[i].words}: no "About" button`).toEqual([]);
        });
        // REPLACED BY S3 (X-2 point 3 (c) (i)): every action is drawn as the section links are; none is drawn heavier than another
        // (the live function's first primary rung was drawn the heaviest)
        expect(mine.map((m) => m.main), what).toEqual(mine.map(() => false));
        // nothing folds (E-81 point 4 (iv)): no "Show n more" and no "Show fewer"
        // anchored: the line above proves the container holds the rail's rows, one main
        expect(container.textContent).not.toMatch(/Show \d+ more|Show fewer/);
        // RE-AIMED (unit (k)): was `[live.folded, mine.length]` equal to `[true, 6]`; the live panel still folds its sixth, and the box
        // draws every row it shows now (the six less the two that wait: "Narrate with AI" and the export's launch teaser)
        // RE-AIMED (EDIT TABS 6, unit (c); the chair's word of 11:44 UTC on 2026-12-19, (viii)): "Share" left the reading pages; was `[true, 6, want.length]`: the
        // live panel's five rungs fold nothing now
        if (what.startsWith('a premium owner\'s draft')) expect([live.folded, live.rows.length, mine.length], 'the live panel folds its sixth; the rail draws what it shows now').toEqual([false, 5, want.length]);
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
        const open = document.querySelectorAll(QUESTIONS).length;
        await act(async () => { fireEvent.click(b); });
        const asked = [...document.querySelectorAll(QUESTIONS)].slice(open).map(askedWords);
        const confirm = [...document.querySelectorAll(QUESTIONS)].flatMap((q) => [...q.querySelectorAll('button')]).find((x) => x.textContent === 'Narrate again'); // RE-AIMED (WORDS 2, group A row 88): the answer now shares the line's words, so it is sought in the question
        if (confirm && /Narrate again\?/.test(document.body.textContent)) await act(async () => { fireEvent.click(confirm); });
        const called = HANDLER_KEYS.filter((key, i) => (h[key]?.mock.calls.length ?? 0) !== before[i]).map((key) => [key, h[key].mock.calls.length - before[HANDLER_KEYS.indexOf(key)]]);
        out.push({ called, asked });
      }
      cleanup();
      return out;
    };
    for (const o of [{}, { phase: 'canon' }, { narrated: true }, { purchases: true }, { staff: true }]) {
      const k = kind(o);
      const live = await presses((h) => <NextActionRail settlement={TOWN} save={k.save} handlers={h} simulated={k.simulated} canEdit={k.canEdit} galleryPublished={k.galleryPublished} />,
        // RE-AIMED (unit (k)): the live presses less those of the rows the box hides (shownNow); was every enabled live row
        (c) => { const more = [...c.querySelectorAll('button')].find((x) => /^Show \d+ more$/.test(x.textContent)); if (more) fireEvent.click(more);
          return [...c.querySelectorAll('button[aria-label]:not(:disabled)')].filter((b) => shownNow(k)(asLine({ words: b.getAttribute('aria-label'), says: said(document, b), disabled: b.disabled }))); }, k);
      // the lines' own presses (S3): a line's help mark opens its explanation and calls nothing
      const mine = await presses((h) => partOf(P, k, h), (c) => [...c.querySelectorAll('.lk-dr__actions .lk-act__press:not(:disabled)')], k);
      expect(mine, JSON.stringify(o)).toEqual(live);
      expect(live.every((p) => p.called.length + p.asked.length > 0), 'every live press acts').toBe(true);
    }
  }, 120000);
  test('ON A VISITOR\'S PAGE no action and no "Actions": the rail is the list alone (no save, as the live hero mounts no panel there)', async () => {
    const P = await loadPart();
    const k = kind({ save: null });
    setStore(k);
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    expect(container.querySelectorAll('.lk-dr__actions, .lk-dr-row__more[data-part="actions"], .lk-dr-row__menu[aria-label="Actions"]').length).toBe(0);
    // RE-AIMED (the owner's words of 2026-12-25: "for each page in the dossier"): the row stands there too, with "Jump to" alone
    const rowOf = (c) => [...c.querySelectorAll('.lk-sl-jump > *')].map((el) => [el.getAttribute('data-part'), el.textContent]);
    expect(rowOf(container)).toEqual([['sections', 'Jump to']]);
    expect(container.textContent.length, 'the rail is drawn').toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/\bActions\b/); // anchored: the line above proves the subject is there to be searched
    expect(container.querySelectorAll('nav').length, 'the list').toBe(1);
    cleanup();
    // RE-AIMED BY EDIT TABS 3, unit J5 (R9 on a dossier page; the owner's words of 2026-12-19, "So every dossier page should have the section links in the bookmark as well"): a visitor's tab with no list prints no part (was three heads, which now list)
    // RE-AIMED AGAIN BY EDIT TABS 3, unit J6 (the chair's order of 04:19 UTC on 2026-12-19, by the owner's words "So every dossier page should have the section links in the bookmark as well", "And a common section link called Tabs which shoots it to the very top", "Tabs should be renamed to pages"): on a dossier page the list stands always, "Pages" alone where the page prints no part; was: no rail and no row
    const short = await mount(partOf(P, kind({ save: null, heads: 0 }), handlersOf(kind())));
    expect(short.container.querySelectorAll('.lk-dr').length, 'a visitor\'s tab that prints no part: the rail').toBe(1);
    expect(rowOf(short.container), 'and the row, with "Jump to" alone').toEqual([['sections', 'Jump to']]);
    expect([...short.container.querySelectorAll('.lk-dr .lk-sl-list a')].map((a) => a.textContent)).toEqual(['Pages']);
  }, 120000);
});

describe('THE RAIL, LIVE: the progress, edit mode, the head line and the row', () => {
  test('THE PROGRESS (E-81 point 4 (ii)): the running verb busy, its hint line the live progress words, no glyph; the "Actions" control unchanged', async () => {
    const P = await loadPart();
    for (const [run, verb] of [['first', /^Narrate with AI/], ['regenerate', /^Narrate again/]]) {
      // RE-AIMED (unit (k)): purchases open (was closed), as "Narrate with AI" is drawn only then
      const k = kind({ run, narrated: run === 'regenerate', purchases: true });
      setStore(k);
      const { container } = await mount(partOf(P, k, handlersOf(k)));
      const b = [...container.querySelectorAll('.lk-dr__actions button')].find((x) => verb.test(x.textContent));
      expect(b, run).toBeTruthy();
      expect(b.disabled, `${run}: busy`).toBe(true);
      expect(said(document, b), run).toContain('Weaving the market, 40%');
      // anchored: the line above proves the container holds the busy button's words
      expect(container.textContent, run).not.toMatch(/[✦✨★☆]/); // no glyph (the bar's chip was a spinning star)
      const ctl = container.querySelector('.lk-dr-row__more[data-part="actions"] > .lk-dr-row__ctl');
      expect(ctl && ctl.textContent, run).toBe('Actions');
      cleanup();
    }
  }, 120000);
  test('EDIT MODE (E-81 point 4 (v)): the rail stands with its list; under "Actions" edit mode\'s two paid verbs alone, in the live words and costs', async () => {
    const P = await loadPart();
    // RE-AIMED (unit (k)): purchases open (was closed), as "Narrate with AI" is drawn only then; the closed arm is below
    for (const narrated of [false, true]) {
      const k = kind({ editMode: true, narrated, purchases: true });
      setStore(k);
      const live = (await mount(<DossierNarrativeButtons narrativeEnabled isConfigured getCost={() => 3} aiSettlement={narrated ? { narrated: true } : null}
        aiLoading={false} aiRegenerating={false} displayProgress={null} storeShowNarrative={false} setShowNarrative={() => {}} runNarrativeLayer={() => {}} suppressNarrativeCta={false} />)).container;
      // THE AI'S ACT HAS ONE NAME in the box (FRAME WORDS 1, W6): edit mode's own verbs and costs, in the box's two words.
      const paid = [...live.querySelectorAll('button')].map((b) => b.textContent.trim()).filter((w) => /credits\)$/.test(w))
        .map((w) => w.replace(/^Generate Narrative/, 'Narrate with AI').replace(/^Regenerate/, 'Narrate again'));
      cleanup();
      const { container } = await mount(partOf(P, k, handlersOf(k), { narrativeEnabled: true, isConfigured: true, getCost: () => 3 }));
      expect(container.querySelectorAll('nav').length, 'the list stands').toBe(1);
      // S3 form (DRAFT ACTIONS 7, unit (c)): the cost stands on the line after the words ("3 credits"), no longer in them
      expect(railVerbs(container).map((v) => `${v.words} (${v.state})`), narrated ? 'narrated' : 'not narrated').toEqual(paid);
      cleanup();
    }
    // (unit (k)) purchases closed: the first narration is hidden; "Narrate again" (not hidden by the order) stands
    for (const [narrated, want] of [[false, []], [true, ['Narrate again (3 credits)']]]) {
      const k = kind({ editMode: true, narrated });
      setStore(k);
      const { container } = await mount(partOf(P, k, handlersOf(k), { narrativeEnabled: true, isConfigured: true, getCost: () => 3 }));
      expect(railVerbs(container).map((v) => `${v.words} (${v.state})`), `closed, ${narrated ? 'narrated' : 'not narrated'}`).toEqual(want);
      cleanup();
    }
  }, 120000);
  // RE-AIMED BY BOX FOLDS 1 (the chair's N-96 signature for that unit; old beside new in its STATE): the one head line with "Hide"
  // is gone; each part of the box has its own head line, "Jump to" over the list and "Actions" over the actions (THE FOLDS, below).
  test('THE HEAD LINES: "Jump to" over the list and "Actions" over the actions, each a native disclosure (or "Actions" alone where no list stands); THE ROW: two controls, "Jump to" then "Actions"', async () => {
    const P = await loadPart();
    // RE-AIMED BY EDIT TABS 3, unit J5 (R9 on a dossier page; the owner's words of 2026-12-19, "So every dossier page should have the section links in the bookmark as well"): a page of three heads lists them; "Actions" alone stands on a page that prints no part (was three heads)
    // RE-AIMED AGAIN BY EDIT TABS 3, unit J6 (the chair's order of 04:19 UTC on 2026-12-19, by the owner's words "So every dossier page should have the section links in the bookmark as well", "And a common section link called Tabs which shoots it to the very top", "Tabs should be renamed to pages"): on a dossier page the list stands always, "Pages" alone where the page prints no part ("Actions" alone stood on a page of no part)
    for (const [heads, labels] of [[5, ['Jump to', 'Actions']], [3, ['Jump to', 'Actions']], [0, ['Jump to', 'Actions']]]) {
      const k = kind({ heads });
      setStore(k);
      const { container } = await mount(partOf(P, k, handlersOf(k)));
      expect([...container.querySelectorAll('.lk-dr details[data-part] > summary')].map((s) => s.textContent), `${heads} heads: the head lines`).toEqual(labels);
      const row = container.querySelector('.lk-sl-jump');
      expect(row, `${heads} heads: the row`).toBeTruthy();
      // RE-AIMED (the owner's words of 2026-12-25: "on the same row as action"): was "Actions" alone
      expect([...row.children].map((el) => [el.getAttribute('data-part'), el.querySelector(':scope > summary.lk-dr-row__ctl')?.textContent]), `${heads} heads: the two, and nothing beside them`)
        .toEqual([['sections', 'Jump to'], ['actions', 'Actions']]);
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
    expect(rules).toMatch(/position: sticky; top: calc\(var\(--_bm-rest\) - var\(--_bm-spot\) \+ var\(--_bm-stay\)\);/); // the pin: up with the first scroll, then its one place (the owner, 2026-12-25)
    // anchored: the line above proves rules holds the rail's pin
    expect(rules).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|box-shadow|border-radius: (?!0)|url\(/i);
  });
  test('MOUNTED BY THE PAGE ALONE (THE FRAME\'S SWITCH, LOOK FRAME 8): OutputContainer is the one file of the app that imports the part or its sheet; the list is imported by the rail alone', () => {
    const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (f === 'samples' ? [] : walk(p)) : [p]; });
    const files = walk(resolve(ROOT, 'src')).filter((p) => /\.(jsx?|mjs|tsx?)$/.test(p));
    // RE-AIMED (CURES AFTER 7): an IMPORT of the part or its sheet (a static import, a re-export or a dynamic import), not any
    // mention of its path: the Guide's GUIDE_CONTROLS (src/components/HowToUse.jsx) names the part's path as data, for the guard
    // that finds each control word in its file, and imports nothing; the old pattern counted that string as a mount.
    const IMPORTS_THE_PART = /\b(?:from|import)\s*\(?\s*['"][^'"\n]*(?:\/DossierRail(?:\.jsx)?|\/dossierRail\.css)['"]/;
    expect(IMPORTS_THE_PART.test("import DossierRail from './organic/DossierRail.jsx';"), 'the pattern finds an import').toBe(true);
    expect(IMPORTS_THE_PART.test("import './organic/dossierRail.css';"), 'the pattern finds the sheet\'s import').toBe(true);
    expect(IMPORTS_THE_PART.test("const L = lazy(() => import('./organic/DossierRail'));"), 'the pattern finds a dynamic import').toBe(true);
    expect(IMPORTS_THE_PART.test("  'Actions': ['src/components/organic/DossierRail.jsx'],"), 'a path named as data is no import').toBe(false);
    // RE-AIMED (the chair's word of 12:14 UTC): importing the bookmark's hook by name alone is no mount; the part, its sheet and every other name are the page's alone
    // (and its second hook, which says whether it stands as the row: townPages/SaveLine.jsx, 2026-12-23; and its third there, which says where a page has the lines of "Actions" drawn, 2026-12-25)
    const HOOK_ALONE = /\bimport\s*\{\s*(?:useHandRailActions|useRailAsRow|useRowLinesPlace)(?:\s*,\s*(?:useHandRailActions|useRailAsRow|useRowLinesPlace))*\s*\}\s*from\s*['"][^'"\n]*\/DossierRail(?:\.jsx)?['"]/g;
    const importsPart = (src) => IMPORTS_THE_PART.test(src.replace(HOOK_ALONE, ''));
    expect(importsPart("import { useHandRailActions } from '../organic/DossierRail.jsx';"), 'the named hook alone is no import of the part').toBe(false);
    expect(importsPart("import { useRailAsRow } from '../organic/DossierRail.jsx';"), 'nor is its second hook alone').toBe(false);
    expect(importsPart("import { useRailAsRow, useRowLinesPlace } from '../organic/DossierRail.jsx';"), 'nor are two of its hooks').toBe(false);
    expect(importsPart("import DossierRail, { useRailAsRow } from './organic/DossierRail.jsx';"), 'the part with that hook is an import of the part').toBe(true);
    expect(importsPart("import DossierRail, { useHandRailActions } from './organic/DossierRail.jsx';"), 'the part with the hook is an import of the part').toBe(true);
    expect(files.filter((p) => !p.endsWith(join('organic', 'DossierRail.jsx')) && importsPart(readFileSync(p, 'utf-8')))).toEqual([resolve(ROOT, 'src/components/OutputContainer.jsx')]);
    expect(SOURCE.length, 'the part is built').toBeGreaterThan(0);
    // anchored: the line above proves SOURCE, of which code is the stripped text, is built
    expect(code).not.toMatch(/samples\/|LookRail|lk-rail/);
  });
});

/**
 * BOX FOLDS 1, THE FOLDS OF THE BOOKMARKS' BOX (the twenty-first chair's seating message of 2026-12-15, point 5, F1 to F7; the
 * owner's words of that day: "make top and action collapsable with and upside down triangle on the right side of the bookmark").
 * RE-AIMED from unit R2's shut form (the ribbon, "Hide", the three spoken names and the key `sf:dossier:rail`), which is removed,
 * under the chair's signature (N-96) for that unit alone, each case old beside new in the lane's STATE. THE BOX HAS TWO PARTS AND
 * EACH FOLDS BY ITSELF: the sections ("Jump to" and the list) and the actions ("Actions" and its lines); where one part stands it
 * folds the same way. THE CONTROL IS THE PART'S OWN LINE, WHOLE: a native disclosure whose name is its words, with no other control
 * inside it; ITS MARK IS THE KIT'S SECTION FOLD'S OWN (styles/organicDevices.css, `.lk-secfold__summary::after` and its open form),
 * shared and never copied, so one rule turns both of the box's marks and the dossier's section heads alike. FOLDED, a part is its one
 * line. THE DEVICE'S MEMORY: one key, `sf:dossier:folds`, the word naming the folded parts (`sections`, `actions` or `both`) or
 * absent; absent, any other value and an unreadable store all read both parts open; the old key is read no more; one guarded read
 * when the box first stands and one guarded write a press. A VISITOR'S PAGE folds the same way and reads and writes no key. ON THE
 * PHONE the docked row, as before: no fold drawn, the key neither read nor written.
 */
const KEY = 'sf:dossier:folds';
const OLD_KEY = 'sf:dossier:rail';
/** THE RIBBON'S FILES (unit G): the owner's picture, AI-made, in the register of such pictures. No longer drawn by the part (BOX
 * FOLDS 1, F4); the files and their rows are the owner's and stand as they were. */
const RIBBON = { 'public/brand/ribbon/ribbon-body.png': ['src/components/organic/samples/look/ribbon-body.png', 'bb5238c4b0c0afc517b3d5a5b95d985b0dcc4c7e8e0e6a9dc247872e959b48d7'],
  'public/brand/ribbon/ribbon-shadow.png': ['src/components/organic/samples/look/ribbon-shadow.png', '119a24dbbfb4339c3a6e3a98b7f0edde45777d7854d512a1b71ac2fb80ccd063'] };
/** The device's store as the part meets it: every call recorded, and a read or a write that throws where asked. */
function device({ stored = null, old = null, readThrows = false, writeThrows = false } = {}) {
  const calls = [];
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation((k) => { calls.push(['get', k]); if (readThrows) throw new Error('blocked'); return k === KEY ? stored : k === OLD_KEY ? old : null; });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation((k, v) => { calls.push(['set', k, v]); if (writeThrows) throw new Error('blocked'); });
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation((k) => { calls.push(['remove', k]); if (writeThrows) throw new Error('blocked'); });
  return calls;
}
/** RE-AIMED (RUN 13, 2026-12-23, d276726373): a press is counted as a use. The counter asks the stored consent before it counts anything, and keeps
 * its own queue a second after. Those two are the counter's, not the fold's: each is set apart by its own key and its own act; every other key and
 * act stays the fold's to answer for. The queue's waiting write is dropped after each case, so that no case finds the one before it in its calls. */
const isConsent = ([op, key]) => op === 'get' && key === CONSENT_KEY;
const isQueue = ([op, key]) => op === 'set' && key === SPILL_KEY;
const ofTheFold = (calls) => calls.filter((c) => !isConsent(c) && !isQueue(c));
const writes = (calls) => ofTheFold(calls).filter(([op]) => op !== 'get');
/** The box's parts: each a native disclosure holding its head line, named by `data-part`. */
const partOf_ = (c, which) => c.querySelector(`.lk-dr details[data-part="${which}"]`);
const folded = (c) => ['sections', 'actions'].filter((w) => partOf_(c, w) && !partOf_(c, w).open);
async function fold(c, which) { await act(async () => { fireEvent.click(partOf_(c, which).querySelector(':scope > summary')); }); }

describe('THE FOLDS (BOX FOLDS 1): two parts, each folding by itself, the kit\'s mark, the device\'s memory', () => {
  // THE CALL ITSELF WRITTEN 2026-12-23 (RUN 25): the words above say the waiting write is dropped after each case; on a slow machine it came in F5's second
  afterEach(() => { vi.restoreAllMocks(); clearSpill(); document.head.querySelectorAll('style[data-rail-test]').forEach((n) => n.remove()); });

  // RE-AIMED BY EDIT TABS 3, unit J5 (R9 on a dossier page; the owner's words of 2026-12-19, "So every dossier page should have the section links in the bookmark as well"): an owner's tab with no list prints no part (was three heads, which now list).
  test('F1, F2: THE PARTS. The sections and the actions each a native disclosure whose one child line is its words, the press target whole with no control inside; one part where one stands', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    for (const [what, o, parts] of [['an owner\'s tab with a list', {}, [['sections', 'Jump to'], ['actions', 'Actions']]],
      ['an owner\'s tab that prints no part ("Pages" alone; J6)', { heads: 0 }, [['sections', 'Jump to'], ['actions', 'Actions']]], ['a visitor\'s tab', { save: null }, [['sections', 'Jump to']]]]) {
      const k = kind(o);
      setStore(k);
      device();
      const { container } = await mount(partOf(P, k, handlersOf(k)));
      const found = [...container.querySelectorAll('.lk-dr details[data-part]')];
      expect(found.map((d) => [d.dataset.part, d.querySelector(':scope > summary').textContent]), what).toEqual(parts);
      for (const d of found) {
        const head = d.querySelector(':scope > summary');
        expect(d.open, `${what}, ${d.dataset.part}: open at arrival`).toBe(true);
        expect([...d.children], `${what}, ${d.dataset.part}: the disclosure holds its line alone`).toEqual([head]);
        expect(head.querySelectorAll('a, button, input, select, summary, [tabindex]').length, `${what}: no control inside the line`).toBe(0);
        expect(head.querySelectorAll('[aria-hidden="true"]').length, `${what}: its name is its words, spoken`).toBe(0);
        // the kit's drawn mark counts into a line's name in a browser (Chromium: "Actions ▴"): the line names itself by its words alone
        expect(head.getAttribute('aria-label'), `${what}: its name is its words`).toBe(head.textContent);
        // THE MARK: the kit's section fold's own rule draws it, by its two classes
        expect([d.classList.contains('lk-secfold'), head.classList.contains('lk-secfold__summary')], `${what}: the kit's fold`).toEqual([true, true]);
      }
      // anchored: the rail's parts are asserted above in this same container, each by its head's words
      expect(container.querySelector('.lk-dr').textContent, `${what}: no "Hide"`).not.toMatch(/\bHide\b/);
      cleanup();
      vi.restoreAllMocks();
    }
  }, 120000);

  test('F1, F3: EACH FOLDS BY ITSELF: a press of a part\'s line folds that part alone to its line and opens it again; the other part stands', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    const st = document.createElement('style');
    st.setAttribute('data-rail-test', '');
    st.textContent = read(SHEET_PATH);
    document.head.appendChild(st);
    const k = kind();
    setStore(k);
    device();
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    const list = () => getComputedStyle(container.querySelector('.lk-dr .lk-sl-list')).display;
    const lines = () => getComputedStyle(container.querySelector('.lk-dr .lk-dr__verbs')).display;
    expect([folded(container), list() !== 'none', lines() !== 'none'], 'both open').toEqual([[], true, true]);
    await fold(container, 'sections');
    expect([folded(container), list(), lines() !== 'none'], 'the sections folded').toEqual([['sections'], 'none', true]);
    await fold(container, 'actions');
    expect([folded(container), list(), lines()], 'both folded').toEqual([['sections', 'actions'], 'none', 'none']);
    await fold(container, 'sections');
    expect([folded(container), list() !== 'none', lines()], 'the actions folded').toEqual([['actions'], true, 'none']);
    await fold(container, 'actions');
    expect(folded(container), 'both open again').toEqual([]);
  }, 120000);

  test('F2: THE MARK IS THE KIT\'S, SHARED AND NOT COPIED: the up triangle folded, the down triangle open (the chair\'s correction of 18:41 UTC), one rule turning both; the box\'s sheet draws no glyph of its own and only places the mark at its right inner edge', () => {
    const kit = read('src/styles/organicDevices.css').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(kit).toMatch(/\.lk-secfold__summary::after \{ content: '▴'; font-family: var\(--_sans\); font-size: var\(--lk-t5\); color: var\(--_ink-secondary\); \}/);
    expect(kit).toMatch(/\.lk-secfold\[open\] > \.lk-secfold__summary::after \{ content: '▾'; \}/);
    // anchored: the two lines above prove the kit's rule stands
    // RE-AIMED to F2's stated aim, no glyph of the box's own (CURES LOOK B 3, unit (66); signed by the twenty-first chair at
    // 13:01 UTC on 2026-12-16): a `content` whose value is anything but an empty string ('' or "") fails (a quoted character,
    // an escaped one, attr(), counter(), url()); the empty content of the menu's halo layer passes. CONTROL below.
    const GLYPH_CONTENT = /[\s;{]content:(?!\s*(?:''|"")\s*[;}])/;
    // anchored: rules is asserted below, in this same case, to hold the head's after rule (the sheet was read)
    expect(rules).not.toMatch(GLYPH_CONTENT);
    expect('.x::after { content: \'▾\'; }', 'control: a quoted glyph fails').toMatch(GLYPH_CONTENT);
    expect('.x::after { content: "\\25BE"; }', 'control: an escaped glyph fails').toMatch(GLYPH_CONTENT);
    expect('.x::after { content: attr(data-mark); }', 'control: attr() fails').toMatch(GLYPH_CONTENT);
    // anchored: the subject is a literal control string: it proves the pattern lets an empty content pass
    expect('.x::before { content: \'\'; }', 'control: an empty content passes').not.toMatch(GLYPH_CONTENT);
    // anchored: the subject is a literal control string: it proves the pattern lets an unspaced empty content pass
    expect('.x::before { content:\'\'; z-index: -1; }', 'control: an empty content passes, unspaced').not.toMatch(GLYPH_CONTENT);
    // anchored: rules is asserted on the next line to hold the head's after rule
    expect(rules).not.toMatch(/[▸▹►▶◂◃◄◀▾▴▼▲]/);
    expect(rules).toMatch(/\.lk-dr__head > summary::after \{ margin-left: auto; \}/);
  });

  test('F3: ONE HAIRLINE BETWEEN THE PARTS: the line under "Jump to" is drawn only while the sections stand open; the actions\' one rule above them; nothing of the sheet keyed to a fold', () => {
    expect(rules).toMatch(/\.lk-dr > \.lk-dr__head\[open\] > summary \{ border-bottom: 1px solid var\(--_hairline\); \}/);
    expect(rules).toMatch(/\.lk-dr__actions \{[^}]*border-top: 1px solid var\(--_hairline\);/);
    // anchored: the two lines above prove rules holds the box's two rules
    // RE-AIMED (2026-12-24, "it creates a box"): the lines the row's "Actions" unfolds stand in the page's flow, and one hairline parts
    // them from the page; in the box the line under "Jump to" stays the only one under a head
    expect([...rules.matchAll(/([^{}]*)\{[^{}]*border-bottom[^{}]*\}/g)].map((m) => m[1].trim()), 'the one line under a head: "Jump to" open').toEqual(['.lk-dr-row__menu', '.lk-dr > .lk-dr__head[open] > summary']);
    // anchored: rules is asserted above to hold the box's two hairlines
    expect(rules).not.toMatch(/lk-dossier-card[^{]*\[open\]|lk-sheet-place[^{]*\[open\]|lk-sl-column[^{]*\[open\]/);
  });

  test('F4: THE SHUT FORM IS GONE: no "Hide", no ribbon, no spoken names, no old key, in the part and its sheet; the ribbon\'s two files and their rows stand, the owner\'s, drawn by nothing', async () => {
    expect(code.length).toBeGreaterThan(0);
    // anchored: the line above proves code is the part's stripped source
    for (const gone of ['Hide', 'Show sections and actions', 'Show actions', 'Show sections', 'ribbon', 'Ribbon', OLD_KEY, 'shut']) expect(code, gone).not.toContain(gone);
    expect(rules, 'positive control: the box\'s sheet holds its actions\' rule').toMatch(/\.lk-dr__actions \{/);
    // anchored: the line above proves rules is the box's live sheet
    for (const gone of ['lk-dr__ribbon', 'lk-dr__spoken', 'lk-dr__hide', 'lk-dr__lift', 'lk-dr__band', 'lk-dr__shade', '108px', 'translateY']) expect(rules, gone).not.toContain(gone);
    expect([...code.matchAll(/['"`]([^'"`]*\.(?:png|jpe?g|gif|webp|svg|avif))['"`]/g)].map((m) => m[1]), 'the part names no picture').toEqual([]);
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
  });

  test('F5: THE DEVICE\'S MEMORY: absent reads both open; `sections`, `actions` and `both` fold what they name; any other value, the old key\'s `shut` and a read that throws read both open; one read at mount and no write; one key', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    for (const [store, want] of [[{}, []], [{ stored: 'sections' }, ['sections']], [{ stored: 'actions' }, ['actions']], [{ stored: 'both' }, ['sections', 'actions']],
      [{ stored: 'Both' }, []], [{ stored: 'shut' }, []], [{ stored: '' }, []], [{ old: 'shut' }, []], [{ readThrows: true }, []]]) {
      const k = kind();
      setStore(k);
      const calls = device(store);
      const { container } = await mount(partOf(P, k, handlersOf(k)));
      expect(folded(container), JSON.stringify(store)).toEqual(want);
      expect(calls.filter(([op, key]) => op === 'get' && key === KEY).length, `${JSON.stringify(store)}: one read at mount`).toBe(1);
      expect(writes(calls), `${JSON.stringify(store)}: no write at mount`).toEqual([]);
      expect([...new Set(calls.map(([, key]) => key))], 'one key, never the old').toEqual([KEY]);
      cleanup();
      vi.restoreAllMocks();
    }
  }, 120000);

  test('F5: A PRESS WRITES ONCE: the word naming every folded part, taken away when none is folded; a part not drawn keeps its remembered fold; a store that throws on a write changes nothing a user sees', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    for (const writeThrows of [false, true]) {
      const k = kind();
      setStore(k);
      const calls = device({ writeThrows });
      const { container } = await mount(partOf(P, k, handlersOf(k)));
      await fold(container, 'sections');
      await fold(container, 'actions');
      await fold(container, 'sections');
      await fold(container, 'actions');
      expect(folded(container), `throws ${writeThrows}: both open again`).toEqual([]);
      expect(writes(calls), `throws ${writeThrows}: one write a press`).toEqual([['set', KEY, 'sections'], ['set', KEY, 'both'], ['set', KEY, 'actions'], ['remove', KEY]]);
      expect(ofTheFold(calls).filter(([op]) => op === 'get'), 'no read but the one at mount').toEqual([['get', KEY]]);
      cleanup();
      vi.restoreAllMocks();
    }
    // RE-AIMED AGAIN BY EDIT TABS 3, unit J6 (the chair's order of 04:19 UTC on 2026-12-19, by the owner's words "So every dossier page should have the section links in the bookmark as well", "And a common section link called Tabs which shoots it to the very top", "Tabs should be renamed to pages"): on a dossier page the list stands always, "Pages" alone where the page prints no part: the sections stand with "Pages" alone, so their remembered fold is read, and a press of "Actions" writes both
    const k = kind({ heads: 0 }); // (J5: no list (no part; RE-AIMED BY EDIT TABS 3, unit J5 (R9 on a dossier page; the owner's words of 2026-12-19, "So every dossier page should have the section links in the bookmark as well"), was three heads): the sections' remembered fold is kept by a press of "Actions"
    setStore(k);
    const calls = device({ stored: 'sections' });
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    expect(folded(container)).toEqual(['sections']); // J6: was [] (the sections not drawn)
    await fold(container, 'actions');
    expect(writes(calls)).toEqual([['set', KEY, 'both']]);
  }, 120000);

  // ADDED BY BOX FOLDS 1, unit F2's third commit (the chair's message of 18:41 UTC): a made draft's page (Create; no save, the draft's
  // own controls in the box) is the maker's, not a visitor's: its folds are remembered on the device by the same one key.
  test('F5: A MADE DRAFT\'S PAGE remembers its folds by the one key: one read when the box first stands, one write a press', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    const k = kind({ save: null });
    setStore(k);
    const draft = { settlement: TOWN, canSave: true, isMobile: false, saveId: null, onSignIn: vi.fn(), onNavigate: vi.fn() };
    const calls = device({ stored: 'sections' });
    const { container } = await mount(partOf(P, k, null, { draft }));
    expect(container.querySelector('.lk-dr__actions'), 'presence control: the draft\'s actions stand in the box').not.toBeNull();
    expect(folded(container), 'the remembered fold read').toEqual(['sections']);
    await fold(container, 'actions');
    expect(folded(container)).toEqual(['sections', 'actions']);
    expect(calls.filter(([op, key]) => op === 'get' && key === KEY).length, 'one read').toBe(1);
    expect(writes(calls), 'one write a press').toEqual([['set', KEY, 'both']]);
  }, 120000);

  test('F5: A VISITOR\'S PAGE folds the same way and reads and writes no key', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    const k = kind({ save: null });
    setStore(k);
    const calls = device({ stored: 'both', old: 'shut' });
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    expect(folded(container), 'a visitor finds it open').toEqual([]);
    expect(calls, 'nothing at all is read before a press').toEqual([]);
    await fold(container, 'sections');
    expect(folded(container)).toEqual(['sections']);
    cleanup();
    const again = await mount(partOf(P, k, handlersOf(k))); // the page reloaded: the fold was that visit's alone
    expect(folded(again.container), 'folded and reloaded, a visitor finds it open').toEqual([]);
    expect(calls.some(isConsent), 'the press asked the consent').toBe(true);
    expect(ofTheFold(calls), 'no key of the fold read or written').toEqual([]);
  }, 120000);

  test('F6: ON THE PHONE (the rail hidden by its own container): the docked row with its two controls, nothing of the box folded, the key neither read nor written', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    const style = document.createElement('style');
    style.setAttribute('data-rail-test', '');
    style.textContent = '.lk-dr { display: none; }'; // what the sheet's container query does below 60rem (jsdom lays out no container)
    document.head.appendChild(style);
    const k = kind();
    setStore(k);
    const calls = device({ stored: 'both', old: 'shut' });
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    expect(container.querySelector('.lk-sl-jump'), 'the row').not.toBeNull();
    expect([...container.querySelectorAll('.lk-sl-jump .lk-dr-row__ctl')].map((el) => el.textContent)).toEqual(['Jump to', 'Actions']);
    expect(folded(container), 'nothing folded').toEqual([]);
    expect(calls, 'no key read or written').toEqual([]);
  }, 120000);
});

/**
 * THE ACTIONS AS LINES (DRAFT ACTIONS 7, S3; the owner's words of 2026-12-15, X-2 point 3 (c), and his word since: no line of the
 * box prints a second line at rest, in any state). REPLACES unit V and unit V2 of LOOK FRAME 7 (the busy line and the main hint drawn
 * under their verb, the note under a launch verb), each old beside new in DRAFT ACTIONS 7's STATE. What jsdom can see, the kit's
 * sheet, the list's, the line's and the rail's laid on the mounted part: each action is one line, its press drawn as the section
 * links are drawn; a running action's progress words and a launch line's "At launch" stand on the line itself; an explanation
 * stands behind the page's help mark, hidden at rest, with a spoken name of its own. The pitch and the widths are measured in a
 * browser (e2e/box-action-lines.spec.js).
 */
describe('THE ACTIONS AS LINES (S3): one line each, nothing under a line at rest', () => {
  const KIT = read('src/styles/organicDevices.css');
  const LINE = read('src/components/organic/actionLine.css');
  const LIST = read('src/components/organic/sectionList.css');
  const lay = () => { const st = document.createElement('style'); st.setAttribute('data-rail-test', ''); st.textContent = `${KIT}\n${LIST}\n${LINE}\n${read(SHEET_PATH)}`; document.head.appendChild(st); };
  afterEach(() => { document.head.querySelectorAll('style[data-rail-test]').forEach((n) => n.remove()); });
  /** What stands in a line: its press, then a state and a help mark, nothing else. */
  const partsOf = (line) => [...line.children].map((e) => [...e.classList].find((c) => c.startsWith('lk-act__')) ?? e.className);

  test('THE RUNNING LINE: the progress words on the action\'s own line, the action inert, in the rail and in the row\'s menu; under it, what leaving costs', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    lay();
    const k = kind({ run: 'first', purchases: true }); // RE-AIMED (unit (k)): purchases open (was closed), as the first narration is drawn only then
    setStore(k);
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    const lines = [...container.querySelectorAll('.lk-dr__act--busy > .lk-act')];
    expect(lines.length, 'the running action in the rail and in the row\'s menu').toBe(2);
    for (const line of lines) {
      const state = line.querySelector(':scope > .lk-act__state');
      expect(state && state.textContent).toBe('Weaving the market, 40%');
      expect(line.querySelector('.lk-act__press').disabled).toBe(true);
      expect((line.querySelector('.lk-act__press').getAttribute('aria-describedby') || '').split(' ')).toContain(state.id);
      // RE-AIMED (MEND 2 (Q), 2026-12-22): OLD nothing stood under a running narration's line; NEW the chair's one line on its credits does.
      expect(partsOf(line)).toEqual(['lk-act__press', 'lk-act__state', 'lk-act__reason']);
      expect(line.querySelector(':scope > .lk-act__reason').textContent).toBe('If you leave this page, or your connection is lost, before it is done, its credits are spent.');
      expect(getComputedStyle(line).whiteSpace).toBe('nowrap');
      expect(line.parentElement.children).toHaveLength(1);
    }
  }, 120000);

  // RE-AIMED (CURES LOOK 4, unit (k)): was "A LAUNCH LINE: 'At launch' on its own line, no help mark, its press drawn as its
  // siblings'" on the maker's page with purchases closed. On the maker's page a line that would say "At launch" is now hidden, so
  // none is drawn there: in the rail and in the row's menu no line waits for launch, and the waiting lines' words are absent, while
  // the usable lines stand. With purchases on, the lines come back by themselves, none of them waiting.
  test('NO LAUNCH LINE ON THE MAKER\'S PAGE (unit (k)): with purchases closed the lines that would say "At launch" are hidden in the rail and the row\'s menu; with purchases open they are back', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    lay();
    for (const [purchases, back] of [[false, false], [true, true]]) {
      const k = kind({ tier: 'free', canEdit: false, purchases });
      setStore(k);
      const { container } = await mount(partOf(P, k, handlersOf(k)));
      for (const place of ['.lk-dr__actions', '.lk-dr-row__menu']) {
        const lines = [...container.querySelectorAll(`${place} .lk-act`)];
        const words = lines.map((l) => l.querySelector('.lk-act__words')?.textContent);
        expect(lines.length, `${place}: the usable lines stand`).toBeGreaterThan(0);
        expect(lines.filter((l) => l.classList.contains('lk-act--launch')), `${place}: no line waits`).toEqual([]);
        for (const w of ['Full editor', 'Export dossier', 'Narrate with AI']) expect(words.includes(w), `${place}: ${w}, purchases ${purchases}`).toBe(back);
      }
      cleanup(); vi.unstubAllEnvs();
    }
  }, 120000);

  test('EACH LINE IS DRAWN AS THE SECTION LINKS ARE (their face, size, weight, line and padding), no underline at rest; no line draws a help mark, an "About" button or a tooltip, and no explanation\'s words stand in the box', async () => {
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
    lay();
    const k = kind();
    // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): a line draws its "?" only for a held explanation (a plan, a sign-in, credits, an account), asserted as before; every other line draws no mark, no "About" button and no tooltip, and its explanation's words are nowhere in the box. Was: an explanation behind each mark, and some line carrying one.
    const live = (await liveRows(k, handlersOf(k))).rows.filter((r) => shownNow(k)(asLine(r)));
    setStore(k);
    const { container } = await mount(partOf(P, k, handlersOf(k)));
    const link = getComputedStyle(container.querySelector('nav.lk-sl-list li:not(.lk-sl-list__top) a:not([aria-current])'));
    const face = (cs) => [cs.fontFamily, cs.fontSize, cs.fontWeight, cs.lineHeight, cs.paddingTop, cs.paddingBottom];
    const lines = [...container.querySelectorAll('.lk-dr__actions .lk-act')];
    expect(lines.length).toBeGreaterThan(2);
    // TIDIED (POP-UPS 8, the small list's point (4)): the help mark left with ActionLine's HelpMark (POP-UPS 5, unit (a)); the
    // branch that read a mark's "About" button and its hidden tip could no longer be reached. Each line is now asserted to draw
    // no mark at all, and the count that was "a mark for each held explanation" is the same equality with no mark drawn.
    for (const line of lines) {
      const press = line.querySelector(':scope > .lk-act__press');
      const words = press.querySelector('.lk-act__words').textContent;
      expect(face(getComputedStyle(press)), words).toEqual(face(link));
      // anchored: the same press's words are read live above and its face asserted equal to a link's
      { const d = getComputedStyle(press.querySelector('.lk-act__words')); expect(d.textDecorationLine || d.textDecoration, `${words}: no underline at rest, as a section link`).not.toMatch(/underline/); }
      expect(press.getAttribute('title'), words).toBeNull();
      expect(line.querySelector(':scope > .lk-act__help'), `${words}: no help mark`).toBeNull();
      expect(line.querySelector('.lk-pill, [role="tooltip"]'), `${words}: no mark and no tooltip`).toBeNull();
      expect([...line.querySelectorAll('button')].filter((b) => /^About /.test(b.getAttribute('aria-label') || '')), `${words}: no "About" button`).toEqual([]);
    }
    // was: `expect(marks, 'positive control: some line carries a mark').toBeGreaterThan(0)`; then a mark for each held explanation; now no mark is drawn, and no live row keeps an explanation to mark
    expect(0, 'a mark for each held explanation, none besides').toBe(live.map(asLine).filter((r) => r.help).length);
    const gone = live.map(goneOf).filter(Boolean);
    expect(gone.length, 'positive control: some live row has an explanation that is drawn no more').toBeGreaterThan(0);
    const page = textOf(container).replace(/[\s\u00b7]+/g, ' ');
    for (const hint of gone) expect(page, 'its explanation is drawn nowhere').not.toContain(hint); // anchored: more than two lines are found drawn in this same container above
  }, 120000);
});
