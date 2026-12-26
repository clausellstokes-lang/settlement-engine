/**
 * @vitest-environment jsdom
 *
 * dossierBarLive.test.jsx: THE BAR AS A LIVE PART, its guard (LOOK FRAME 4, unit C, the eighteenth chair, 2026-12-11), born
 * on the pattern's module (tests/ui/lookPatternGuard.js) with the ten conditions of E-34. The part
 * (src/components/organic/DossierBar.jsx, its sheet dossierBar.css) is the dossier's dark bar as the look rules it (E-40
 * point 3, E-54 point 4), built for what a VISITOR'S FACE is handed; the owner's face joins it later (unit C2). It is
 * MOUNTED BY THE PAGE ALONE since the frame's switch (LOOK FRAME 8). It is read against the retired bar (src/components/dossier/DossierHeaderRow.jsx), mounted here with
 * exactly the props OutputContainer hands it on a visitor's face (OutputContainer.jsx:283, 287, 449, 768, 846-859).
 *
 * THE TEN CONDITIONS, and where each is held:
 *  (1) FIELD BY FIELD: the part is handed what the live row is handed on a visitor's face (the record, the host's stress
 *      entry) and one thing more from its mount, the title its host prints, or nothing. Arm "(1)".
 *  (2) THE AUDIENCE by the live row's own expression: the live row decides one thing by its audience, whether the name is
 *      a control (`nameEditable`), and it is false on every visitor's face; the part takes no prop that could make it
 *      true, and prints no control on any face. Held on every state by arm "(3)(4)", and by arm "(2)".
 *  (3) WORDS, the figures in the page's order, EVERY ATTRIBUTE: the part's words equal the live row's on every face, less
 *      the PENDING list (PENDING below); arm "(3)(4)".
 *  (4) EVERY STATE of the module's table on both fixture towns and on the corpus (E-40 point 4 (ii): the whole table runs
 *      under five minutes here, so it runs whole); arms "(3)(4)" and "(4) THE CORPUS".
 *  (5) HAND-BUILT CASES for every kind the towns do not hold, each through every state; arm "(5)".
 *  (6) THE TRACKED READS: the part reads no field of the record the live row does not read on the same face; in "(3)(4)".
 *  (7) is the towns' tool's and not this guard's. (10) is the switch's.
 *  (8) A PLANT FOR EACH GUARANTEE: the plants are edits of the part, each shown red and taken out (the lane's STATE lists
 *      each with the arm that reds it).
 *  (9) THE SAMPLE PAGES OF THE BAR'S READ-ONLY FORM are minted as the app would mount the part (unit M's one minting, E-62
 *      point 2 (c)): each page's bar is the part's markup for its town and its host's title; arm "(9)". So are THE OWNER'S
 *      RAIL PAGES since LOOK FRAME 5's unit M2, the draft's apart; the second arm "(9)".
 * THE OWNER'S FACE (LOOK FRAME 5, unit C2; E-70 point 4 (b)): the owner's page, the one state of the table that is not a
 * visitor's, joins every run, on both fixture towns and on the corpus, read against the live head as the owner's saved
 * dossier mounts it (SettlementDossierHero.jsx: OutputContainer readOnly, a save, the rename, suppressNarrativeCta at rest):
 * the live row and the band under it (OutputContainer.jsx, the lifecycle band). The part decides its audience by the live
 * expressions over the same props (the rename by the row's `nameEditable`; the way back and the five steps by the band's
 * gate; the choice of view where the live toggle stands), never by a prop of its own. Each verb acts; no step acts; the
 * choice is inert while a regeneration runs; on every visitor's face it still offers no control. The kinds the fixture
 * towns do not hold are built by hand (arm "(5) THE OWNER'S FACE").
 * THE PENCIL (LOOK FRAME 6, unit P; E-81 point 4 (i)): the rename primitive's pencil is not drawn in the bar, not at rest, not
 * under the pointer, not under the keyboard's focus, and its box takes no room in the name's line; the part's own sheet does
 * it inside the bar alone, by a plain rule; the primitive is not edited (arm "THE PENCIL IS NOT DRAWN IN THE BAR").
 */
import React, { act } from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { crisisNamePrinted } from '../../src/domain/display/crisisNamePrinted.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import DossierHeaderRow from '../../src/components/dossier/DossierHeaderRow.jsx';
import DossierNarrativeButtons from '../../src/components/dossier/DossierNarrativeButtons.jsx';
import LifecycleSpine from '../../src/components/primitives/LifecycleSpine.jsx';
import { t } from '../../src/copy/index.js';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOOK_SAMPLES } from '../../src/components/organic/samples/look/registry.jsx';
import { TOWNS } from '../../src/components/organic/samples/look/townWords.js';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { TIER_LABELS } from '../../src/components/new/design.js';
import { formatCount } from '../../src/domain/formatNumber.js';
import { displayLabel } from '../../src/domain/display/humanizeEngineTokens.js';
import { commentsOnly } from '../helpers/codeOnlySource.js';
import { FACE_STATES, pagesOf, figuresOf, figureOrderFaults, carriedBy, attributeFaults, trackReads, readFaults, supabaseStub } from './lookPatternGuard.js';

/** The build the stub stands for: a configured one (its `isConfigured`), as every visitor's face is served. */
const { isConfigured } = supabaseStub();

const ROOT = process.cwd();
const PART_PATH = 'src/components/organic/DossierBar.jsx';
const SHEET_PATH = 'src/components/organic/dossierBar.css';
const read = (p) => { try { return readFileSync(resolve(ROOT, p), 'utf-8'); } catch { return ''; } };
const SOURCE = read(PART_PATH);
const CSS = read(SHEET_PATH);
const code = SOURCE.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const rules = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
/** One rule's declarations, by its selector, read from the sheet (the first such rule). */
const block = (sel) => { const m = rules.match(new RegExp(`(^|\\n)\\s*${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{([^}]*)\\}`)); return m ? m[2] : null; };

let Part = null; // the part, imported in the first beforeAll: a guard red on its base reds arm by arm
const PART_MODULE = `../../${PART_PATH}`;
async function loadPart() {
  if (Part) return Part;
  try { Part = (await import(/* @vite-ignore */ PART_MODULE)).default; } catch { Part = null; }
  return Part;
}
/** A birth as a save holds it (a plain copy, as the module's own proof takes it: the roads read a saved row). */
const born = (settType, seed) => structuredClone(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} }));
const FIXTURE_TOWNS = [{ settType: 'city', seed: 'look-city' }, { settType: 'thorp', seed: 'look-thorp' }];
const CORPUS_SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CORPUS_PER_SIZE = 10; // the corpus of sixty births, in its own order (the families' guards' seeds)
const shim = () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
};

// ── THE LIVE ROW ON A VISITOR'S FACE, as OutputContainer mounts it ──────────────────────────────────────────────────
/** OutputContainer.jsx:768, the host's own expression: the stress entry the row is handed. */
const stressOf = (s) => (s?.stress ? (Array.isArray(s.stress) ? s.stress[0] : s.stress) : null);
const QUEUE = () => {}; // the store's queueEdit; unused where readOnly
/**
 * A visitor's face: `readOnly` true and no save (`publicDossier = readOnly && !saveId`, :449); the record is the raw
 * settlement the host was handed (:283, the header reads it raw, :763); the narrative slot is the live buttons with the
 * face's own gating (:287 `isConfigured ? !!saveId : true`; the stub's build is configured); no rename (:857).
 */
function LiveBar({ settlement }) {
  const readOnly = true; const saveId = null; const onRenameSettlement = null;
  const narrativeEnabled = isConfigured ? !!saveId : true;
  return (
    <DossierHeaderRow readOnly={readOnly} queueEdit={QUEUE} settlement={settlement} saveId={saveId} stressObj={stressOf(settlement)}
      narrativeButtons={<DossierNarrativeButtons narrativeEnabled={narrativeEnabled} isConfigured={isConfigured} getCost={() => 0} aiSettlement={null}
        aiLoading={false} aiRegenerating={false} displayProgress={null} storeShowNarrative={false} setShowNarrative={QUEUE} runNarrativeLayer={QUEUE} />}
      allowRename={readOnly && !!saveId && typeof onRenameSettlement === 'function'} onRenameSettlement={onRenameSettlement} />
  );
}

// ── THE LIVE HEAD ON THE OWNER'S SAVED FACE, as SettlementDossierHero mounts OutputContainer ────────────────────────
const OC = read('src/components/OutputContainer.jsx');
const NB = read('src/components/dossier/DossierNarrativeButtons.jsx');
/** The way back's words. THE FRAME'S SWITCH (LOOK FRAME 8, 2026-12-14) retired the host's lifecycle band: the words are read from
 * the part's own way back, and pinned to the band's words by arm (2). */
const WAY_BACK = (SOURCE.match(/<Verb onAction=\{\(\) => onBack\?\.\(\)\}>\{'([^']+)'\}<\/Verb>/) || [])[1];
// THE NAME FIRST (the owner's words of 2026-12-15, X-2 point 3 (a); DRAFT ACTIONS 6): the bar draws no way back and no steps; the
// live head the part is read against draws neither either (the band below is not drawn), and the site's own "Library" is the way back.
/** The live toggle's two words (DossierNarrativeButtons.jsx), the one flipping button the choice replaces. */
const TOGGLE_WORDS = (NB.match(/>\s*\{inNarrativeView \? '([^']+)' : '([^']+)'\}\s*<\/Button>/) || []).slice(1);
const CHOICE_WORDS = ['narrated', 'raw'].map((v) => t(`state.badges.${v}`)); // the chip's own words (E-58 point 4 (c))
const OWNER_SAVE = 'look-save';
/** The owner's face: its stage, the narrative's state, edit mode, and a spy for each callback its host holds. */
const ownerFace = (o = {}) => ({ stage: 'saved', narr: {}, editMode: false, playerView: false, onRename: vi.fn(), onBack: vi.fn(), onShow: vi.fn(), onPaid: vi.fn(), ...o });
/**
 * The live head on the owner's saved face: the row (readOnly, a save, the rename's callback, the narrative slot with the
 * face's own gating and `suppressNarrativeCta` true at rest, false in edit mode) and the band under it with its gate
 * (`!playerView && !hideHeader && !publicDossier`; publicDossier is false where a save is held). The slot and the band are
 * marked so the guard can read each.
 */
function LiveOwner({ settlement, o }) {
  const readOnly = true; const saveId = OWNER_SAVE; const onRenameSettlement = o.onRename;
  const narrativeEnabled = isConfigured ? !!saveId : true;
  const n = o.narr;
  return (
    <div>
      <DossierHeaderRow readOnly={readOnly} queueEdit={QUEUE} settlement={settlement} saveId={saveId} stressObj={stressOf(settlement)}
        narrativeButtons={<span data-live-slot=""><DossierNarrativeButtons narrativeEnabled={narrativeEnabled} isConfigured={isConfigured} getCost={() => 3}
          aiSettlement={n.aiSettlement ?? null} aiLoading={!!n.aiLoading} aiRegenerating={!!n.aiRegenerating} displayProgress={n.displayProgress ?? null}
          storeShowNarrative={!!n.showing} setShowNarrative={o.onShow} runNarrativeLayer={o.onPaid} suppressNarrativeCta={!o.editMode} /></span>}
        allowRename={readOnly && !!saveId && typeof onRenameSettlement === 'function'} onRenameSettlement={onRenameSettlement} />
      {/* the band (the way back and the five steps) is drawn no more: X-2 point 3 (a) */}
    </div>
  );
}
/** The part on the owner's face, handed what the live row, its narrative slot and the band are handed, by their names. */
const ownerPart = (P, rec, o) => {
  const readOnly = true; const saveId = OWNER_SAVE; const n = o.narr;
  return <P settlement={rec} stressObj={stressOf(rec)} hostTitle={null} readOnly={readOnly} queueEdit={QUEUE} saveId={saveId}
    allowRename={readOnly && !!saveId && typeof o.onRename === 'function'} onRenameSettlement={o.onRename} playerView={o.playerView}
    stage={o.stage} onBack={o.onBack} narrativeEnabled={isConfigured ? !!saveId : true} aiSettlement={n.aiSettlement ?? null}
    aiLoading={!!n.aiLoading} aiRegenerating={!!n.aiRegenerating} storeShowNarrative={!!n.showing} setShowNarrative={o.onShow} />;
};
/** A visitor's face as the host hands it: no save, no rename, the face's own playerView, and the callbacks the host holds. */
const visitorPart = (P, rec, hostTitle, playerView) => <P settlement={rec} stressObj={stressOf(rec)} hostTitle={hostTitle} readOnly queueEdit={QUEUE}
  saveId={null} allowRename={false} onRenameSettlement={null} playerView={playerView} stage="draft" onBack={QUEUE}
  narrativeEnabled={isConfigured ? false : true} aiSettlement={null} aiLoading={false} aiRegenerating={false} storeShowNarrative={false} setShowNarrative={QUEUE} />;

/**
 * THE HOST'S TITLE on each face of the table (the lane's STATE, B2's measure): the players' link prints the saved row's
 * name; the Gallery the listing's title where its maker typed one, else the row's name (the table's rows carry none); the
 * campaign's member page prints no title. The row's name is the record's, written at save.
 */
const hostTitleOf = (face, T) => (/^campaign/.test(face) ? null : T.name);

// ── WHAT IS READ OF A PAGE ──────────────────────────────────────────────────────────────────────────────────────────
/** The words the bar prints, each text in the page's order. */
const wordsOf = (c) => {
  const out = [];
  const w = c.ownerDocument.createTreeWalker(c, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (t) out.push(t); }
  return out;
};
/** Every control a page offers: a thing a person can press, type in or reach by the keyboard. */
const CONTROL = 'a, button, input, select, textarea, summary, [role="button"], [role="link"], [role="textbox"], [tabindex], [contenteditable], [href], [onclick]';
const controlsOf = (c) => [...c.querySelectorAll(CONTROL)].map((el) => el.outerHTML.slice(0, 80));

/**
 * THE PENDING LIST, each ruled departure with its ruling. Nothing else of the live row's words may differ.
 *  - THE NAME BY THE WORDS (E-40 point 3 (b), (c); E-54 point 4 (a)): the bar prints the town's name unless its host prints
 *    the same words as its title; where the title is other words, or there is none, the bar prints it.
 *  - THE CHIPS AS CLERK'S WORDS (E-40 point 3; E-54 point 4 (c)): the threat and the stress are the kit's clerk's word;
 *    the words are the live chips' own, so no word moves: a departure of drawing only, held by the attributes' constants.
 * THE SEAL is drawn wherever the live row draws it (E-54 point 4 (b)) and is no departure.
 *  - THE BAR SIMPLIFIED (FIXES 6, (BB); the owner's words of 2026-12-19, "keep the black on the phone and desktop just simplify it
 *    shorten it"): on every bar but a Gallery visitor's the kind (with the dot after it), the population (its words and its figure)
 *    and the route are not printed, the sheet head under the bar printing them. RE-AIMED with this note: the live row's words for
 *    them are taken out of what the part is read against, and every other word, figure, attribute and read is held as before; the
 *    positive side (they are not in the bar, the name and the chip are) is tests/ui/dossierBarOneRow.test.jsx. The seal is drawn
 *    at 30 px there (from 38, to hold the row's height): its two sizes are the bar's own constants.
 */
const nameHidden = (rec, hostTitle) => hostTitle != null && hostTitle === rec.name;
const NAME_ONCE = { what: 'the name by the words', ruling: 'E-40 point 3 (c); E-54 point 4 (a)',
  apply: (f, ctx) => (ctx.hidden ? f.slice((String(ctx.name ?? '').match(/\d(?:[\d,.]*\d)?/g) || []).length) : f) };
const FIGURES = (s) => String(s ?? '').match(/\d(?:[\d,.]*\d)?/g) || [];
const tierWord = (rec) => TIER_LABELS[rec.tier] || rec.tier;
/** The live row's words the simplified bar does not print (each taken out once, the kind with its dot after it). */
const barShort = (live, rec) => {
  const drop = [tierWord(rec), rec.population != null ? 'population ' + formatCount(rec.population) : null,
    rec.config?.tradeRouteAccess ? displayLabel('tradeRouteAccess', rec.config.tradeRouteAccess) : null].filter((w) => w != null);
  const out = [];
  for (let i = 0; i < live.length; i++) {
    const at = drop.indexOf(live[i]);
    if (at < 0) { out.push(live[i]); continue; }
    if (at === 0 && live[i + 1] === '·') i++;
    drop[at] = null;
  }
  return out.map((w) => String(crisisNamePrinted(w))); // RE-AIMED (row 494): the bar prints a crisis's name with one capital
};
/** The population's figure, taken out once after the name's own figures (where the name is printed). */
const BAR_SHORT = { what: 'the bar simplified', ruling: 'FIXES 6, (BB); the owner\'s words of 2026-12-19',
  apply: (f, ctx) => {
    const pop = ctx.pop == null ? [] : FIGURES(formatCount(ctx.pop));
    let want = [...f];
    for (const fig of pop) { const at = want.indexOf(fig, ctx.hidden ? 0 : FIGURES(ctx.name).length); if (at >= 0) want = [...want.slice(0, at), ...want.slice(at + 1)]; }
    return want;
  } };
const pendingWords = (live, rec, hostTitle) => {
  if (!nameHidden(rec, hostTitle)) return live;
  const at = live.indexOf(String(rec.name).replace(/\s+/g, ' ').trim());
  return at === 0 ? live.slice(1) : live; // the name is the row's first words; elsewhere it is not the pending line's
};
/** The part's own constants: its class names (the kit's prefix). Every other attribute is read against the live row. */
const constant = (name, value, tag) => (name === 'class' && value.split(' ').every((c) => c.startsWith('lk-')))
  // THE SEAL AT 30 PX IN THE ONE ROW (FIXES 6, (BB) (d)): its drawing's size, the bar's own (the live row draws it at 38)
  || (/^svg$/i.test(String(tag)) && (name === 'width' || name === 'height') && value === '30');
/**
 * THE PENDING LIST, THE OWNER'S FACE (the measure's lines, LOOK FRAME 4's STATE, unit C2; E-51 point 3 (d); E-58 point 4
 * (c); E-70 point 4 (b)), nothing else:
 *  - THE ONE WAY BACK AND THE FIVE STEPS stand in the bar: the band's way back and its steps, their words and the current
 *    step's announcement as the live band prints them (read each as its own run of words).
 *  - THE CHOICE'S TWO WORDS, "Enhanced" and "Raw" (the chip's own), where the live head prints the one flipping button
 *    "View Narrative" / "View without narrative"; one group named by the view shown, each word saying whether it is pressed.
 *  - THE PROGRESS OF A NARRATION AND EDIT MODE'S PAID VERBS are the rail's, never the bar's: none of their words is drawn.
 *  - "Back to list", the phase chip and the "Enhanced"/"Raw" chip are the host's strip (SettlementDetail.jsx), not the live
 *    row's: not drawn, and not read here.
 */
/** The kit's verb draws through the app's own button (Devices.jsx :: Verb), which carries its two classes of its own. */
const VERB_CLASSES = new Set(['oc-m-press', 'sf-btn']);
const ownerConstant = (name, value, tag) => constant(name, value, tag)
  || (name === 'class' && tag === 'BUTTON' && value.split(' ').every((c) => c.startsWith('lk-') || VERB_CLASSES.has(c)))
  || (name === 'aria-pressed' && tag === 'BUTTON' && /^(true|false)$/.test(value)) // the choice's pressed word
  || (name === 'aria-label' && tag === 'SPAN' && /^Rename ./.test(value)) // RE-AIMED (row 467): the name's press says the settlement's own name
  || (name === 'role' && value === 'group') || (name === 'aria-label' && value === 'Text shown') // its one group, named "Text shown" (RE-AIMED, WORDS 2, group A row 2)
  // RE-AIMED (FIX 1): the app's button carries its own blot's shape once the late sheet has measured it (BLOT EACH 1, (B1);
  // lib/blotLate.js): one `--blot-own-calm` or `--blot-own-tight` of a drawn mask, or a choice's own faint blot (`--blot-own-faint`, the owner, 2026-12-23),
  // read from no record. Was: no style at all.
  || (name === 'style' && tag === 'BUTTON' && /^--blot-own-(calm|tight|faint): url\("data:image\/svg\+xml,[^"]*"\);?$/.test(value));
/** A copy of a page with the elements matched taken out, in order: the words left are read from it. */
const less = (c, sels) => { const copy = c.cloneNode(true); for (const sel of sels) copy.querySelectorAll(sel).forEach((e) => e.remove()); return copy; };
const flat = (els) => els.flatMap((e) => wordsOf(e));

/**
 * THE SHEETS LAID ON A MOUNTED PAGE (jsdom draws no pointer and no focus ring): the part's sheet, and the primitive's own rule
 * as it renders it, each with a state reached by the rules' own text, `:hover` and `:focus-visible` read as a mark the guard
 * sets on the trigger. Returns the trigger; the laid sheet goes with `cleanup`'s next page.
 */
const STATE_MARK = { 'at rest': null, 'under the pointer': 'hover', 'under the keyboard\'s focus': 'focus-visible' };
const inState = (css) => css.replace(/:hover\b/g, '[data-lk-state="hover"]').replace(/:focus-visible\b/g, '[data-lk-state="focus-visible"]');
function laid(c, state = 'at rest') {
  const sheet = c.ownerDocument.createElement('style');
  sheet.textContent = inState(rules);
  c.appendChild(sheet);
  const trigger = c.querySelector('.lk-db__name [role="button"]');
  if (!trigger) return null;
  const own = trigger.querySelector('style');
  if (own) own.textContent = inState(own.textContent);
  if (STATE_MARK[state]) trigger.setAttribute('data-lk-state', STATE_MARK[state]);
  if (state === 'under the pointer') fireEvent.mouseEnter(trigger);
  if (state === 'under the keyboard\'s focus') trigger.focus();
  return trigger;
}

async function mount(el) {
  let view;
  await act(async () => { view = render(el); });
  return view;
}
/** One face: the live row and the part on the same record, each over its own tracked copy; the faults found. */
async function faultsOf(rec, hostTitle, playerView = true) {
  const P = await loadPart();
  if (!P) return ['no part: src/components/organic/DossierBar.jsx is not built'];
  const lt = trackReads(rec);
  const live = (await mount(<LiveBar settlement={lt.record} />)).container;
  const pt = trackReads(rec);
  const part = (await mount(visitorPart(P, pt.record, hostTitle, playerView))).container;
  const faults = [];
  const want = barShort(pendingWords(wordsOf(live), rec, hostTitle), rec);
  const got = wordsOf(part);
  if (JSON.stringify(want) !== JSON.stringify(got)) faults.push(`words: live ${JSON.stringify(want)}, part ${JSON.stringify(got)}`);
  faults.push(...figureOrderFaults(figuresOf(live, false), figuresOf(part, false), [NAME_ONCE, BAR_SHORT], { hidden: nameHidden(rec, hostTitle), name: rec.name, pop: rec.population }));
  faults.push(...attributeFaults(carriedBy(live), part, constant));
  faults.push(...readFaults(lt.fields, pt.fields));
  const liveControls = controlsOf(live);
  if (liveControls.length) faults.push(`the live row offers a control on a visitor's face: ${liveControls.join(' | ')}`);
  for (const c of controlsOf(part)) faults.push(`the part offers a control: ${c}`);
  cleanup();
  return faults;
}
/** Every visitor's face of the table for one town, with the host's title of each face (or one handed in): faults by face. */
async function tableFaults(T, hostTitle = (face) => hostTitleOf(face, T)) {
  const pages = (await pagesOf(T, { vi })).filter((p) => p.players);
  const out = [];
  const seen = { states: new Set(), hidden: 0, printed: 0 };
  for (const p of pages) {
    const title = hostTitle(p.face);
    seen.states.add(p.state);
    if (nameHidden(p.projected, title)) seen.hidden++; else seen.printed++;
    for (const f of await faultsOf(p.projected, title, !!p.props.playerView)) out.push(`${p.state} / ${p.face}: ${f}`);
  }
  return { faults: out, seen, pages };
}
const VISITOR_STATES = FACE_STATES.filter((s) => s.players).map((s) => s.name);

/**
 * THE OWNER'S FACE: the live head and the part on the same record, each over its own tracked copy; the faults found.
 * Read by runs: the way back, the five steps, the choice, and the rest of the bar, each against its live counterpart.
 */
async function ownerFaults(rec, over = {}) {
  const P = await loadPart();
  if (!P) return ['no part: src/components/organic/DossierBar.jsx is not built'];
  const o = ownerFace(over);
  const lt = trackReads(rec);
  const live = (await mount(<LiveOwner settlement={lt.record} o={o} />)).container;
  const pt = trackReads(rec);
  const part = (await mount(ownerPart(P, pt.record, o))).container;
  const faults = [];
  const band = live.querySelector('[data-live-band]');
  const slot = live.querySelector('[data-live-slot]');
  const slotWords = slot ? wordsOf(slot) : [];
  const toggled = slotWords.some((w) => TOGGLE_WORDS.includes(w));
  const backs = [...part.querySelectorAll('button.lk-verb')].filter((b) => !b.closest('.lk-db__choice'));
  const runs = {
    'the way back': [band ? wordsOf(band.querySelector('button')) : [], flat(backs)],
    'the five steps': [band ? wordsOf(band.querySelector('ol')) : [], flat([...part.querySelectorAll('ol')])],
    'the current step': [band ? flat([...band.querySelectorAll('[aria-current="step"]')]) : [], flat([...part.querySelectorAll('[aria-current="step"]')])],
    'the choice': [toggled ? CHOICE_WORDS : [], flat([...part.querySelectorAll('.lk-db__choice')])],
    'the bar': [barShort(wordsOf(less(live, ['[data-live-band]', '[data-live-slot]'])), rec), wordsOf(less(part, ['.lk-db__choice', 'ol', 'button.lk-verb']))],
  };
  for (const [run, [want, got]] of Object.entries(runs)) if (JSON.stringify(want) !== JSON.stringify(got)) faults.push(`${run}: live ${JSON.stringify(want)}, part ${JSON.stringify(got)}`);
  const all = wordsOf(part);
  for (const w of slotWords.filter((x) => !TOGGLE_WORDS.includes(x))) if (all.includes(w)) faults.push(`the rail's words in the bar: "${w}"`);
  const liveFigures = [...figuresOf(less(live, ['[data-live-band]', '[data-live-slot]']), false), ...(band ? figuresOf(band.querySelector('ol'), false) : [])];
  const partFigures = [...figuresOf(less(part, ['.lk-db__choice', 'ol', 'button.lk-verb']), false), ...[...part.querySelectorAll('ol')].flatMap((e) => figuresOf(e, false))];
  faults.push(...figureOrderFaults(liveFigures, partFigures, [BAR_SHORT], { hidden: false, name: rec.name, pop: rec.population }));
  faults.push(...attributeFaults(carriedBy(live), part, ownerConstant));
  faults.push(...readFaults(lt.fields, pt.fields));
  const controls = controlsOf(part).length;
  const want = (band ? 1 : 0) + (live.querySelector('[aria-label="Rename settlement"]') ? 1 : 0) + (toggled ? 2 : 0);
  if (controls !== want) faults.push(`the part offers ${controls} controls, the live head ${want} of the bar's (${controlsOf(part).join(' | ')})`);
  for (const ol of part.querySelectorAll('ol')) for (const c of controlsOf(ol)) faults.push(`a step offers a control: ${c}`);
  cleanup();
  return faults;
}

beforeAll(async () => { shim(); await loadPart(); });
afterEach(() => { cleanup(); });

describe('THE BAR, LIVE: (1) and (2), what it is handed and what it decides', () => {
  test('(1) FIELD BY FIELD: handed the record and the host\'s stress entry, as the live row is on a visitor\'s face, and the host\'s title or nothing; it reads no store', () => {
    // the visitor's three, then exactly the props the live row, its narrative slot and the band under it are handed
    // (DossierHeaderRow.jsx; DossierNarrativeButtons.jsx, of which the choice reads five; OutputContainer.jsx's band), by
    // their live names: no prop of the part's own
    const sig = (code.match(/export default function DossierBar\(\{([^}]*)\}\) \{/) || [])[1];
    expect(sig, 'the part\'s one signature').toBeTruthy();
    expect(sig.split(',').map((x) => x.trim().replace(/ = .*$/, ''))).toEqual(['settlement', 'stressObj', 'hostTitle', 'readOnly', 'queueEdit',
      'saveId', 'allowRename', 'onRenameSettlement', 'playerView', 'stage', 'onBack', 'narrativeEnabled', 'aiSettlement', 'aiLoading',
      'aiRegenerating', 'storeShowNarrative', 'setShowNarrative', 'narrated', 'chip', // RE-AIMED (row 459): the count of hand edits left the bar
     
      // a Gallery visitor's page: the listing's facts its card printed (GALLERY VISITOR 1, X-5 point 2 (b); signed by the seat, N-96)
      'visit',
      // the maker's preview: its one word (EDIT PAGE 6, unit (V3); signed by the seat, N-96)
      'word',
      // the maker's own saved page: the day of "Last updated", handed as words (FIXES 6, (BB); signed by the seat, N-96)
      'updated',
      // the day it was created, the line above it (the owner's order of 2026-12-23, "above the last updated line have a created on line")
      'created',
      // a sample settlement's choice of text, drawn whole by its host where a narrated one's stands (SAMPLE WORDS, 2026-12-25)
      'pair']);
    // its defaults are a visitor's face: read-only, no save, no rename, no narrative
    expect(sig).toMatch(/hostTitle = null, readOnly = true, queueEdit = null, saveId = null,\s+allowRename = false, onRenameSettlement = null, playerView = false, stage = 'draft', onBack = null, narrativeEnabled = false,\s+aiSettlement = null, aiLoading = false, aiRegenerating = false, storeShowNarrative = false, setShowNarrative = null,\s+narrated = null, chip = null/);
    expect(code.match(/function /g), 'one function: the part').toHaveLength(1);
    // anchored: its imports are read whole; none is a store, a hook or a record of its own
    expect([...code.matchAll(/^import [^\n]*$/gm)].map((m) => m[0])).toEqual([
      "import { emblem } from '../../design/organic/ornament/compose.js';",
      "import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';", // RE-AIMED (row 494)
      "import { formatCount } from '../../domain/formatNumber.js';", // RE-AIMED 2026-12-22 (RUN 2, rows 256 to 266, 690fbcc5b1): the bar reads no display label of its own; that import left
      "import { TIER_LABELS } from '../new/design';",
      "import { threatDisplay, isCalmThreat } from '../map/settlementThreat.js';", // RE-AIMED (the telemetry, 2026-12-23): the bar counts through its rename alone, so the import of EVENTS left
      "import { t } from '../../copy/index.js';", // the steps' copy (`tx`) leaves with the steps (X-2 point 3 (a); signed, N-96)
      "import EditableInline from '../primitives/EditableInline.jsx';",
      "import { ClerksWord, Verb } from './Devices.jsx';",
      "import '../../styles/organicDevices.css';",
      "import './dossierBar.css';",
    ]);
    // anchored: the import list above, read whole, proves code is the bar's module
    expect(code).not.toMatch(/\buse[A-Z]\w*\(|useStore|store\//);
  });
  test('(2) THE AUDIENCE, by the live expressions over the same props, character for character, never by a prop of the part\'s own', async () => {
    const live = read('src/components/dossier/DossierHeaderRow.jsx');
    // each live expression as it stands; a change to one is a change of audience this guard must be read again for
    const NAME_EDITABLE = "const nameEditable = (!readOnly && queueEdit) || (allowRename && typeof onRenameSettlement === 'function');";
    expect(live).toContain(NAME_EDITABLE);
    expect(code, 'the rename, by the live row\'s own expression').toContain(NAME_EDITABLE);
    const commit = (src) => (src.match(/const commitRename = \(newName\) => \{[\s\S]*?\n {2}\};/) || [''])[0];
    expect(commit(live).length).toBeGreaterThan(0);
    expect(commit(code), 'the commit, as the live row commits').toBe(commit(live));
    const PUBLIC = 'const publicDossier = readOnly && !saveId;';
    // the container's own takes the maker's past page out as well (dossier/PastDossier.jsx); the bar's stands as it was
    expect(OC).toContain('const publicDossier = readOnly && !saveId && !past;');
    // THE FRAME'S SWITCH (LOOK FRAME 8): the band's gate `!playerView && !hideHeader && !publicDossier` is now the host's mount
    // (the hideHeader host mounts no bar) and the part's own expression below, the host handing it the face and the way back
    expect(OC).toContain('{hideHeader ? null : (');
    expect(OC).toMatch(/<DossierBar [\s\S]*?playerView=\{playerView\}[\s\S]*?onBack=\{\(\) => navigate\('settlements'\)\}[\s\S]*?\/>/);
    expect(code).toContain(PUBLIC);
    expect(code, 'the way back and the steps, by the band\'s gate (hideHeader is the host\'s: it mounts no bar)').toContain('const band = !playerView && !publicDossier;');
    for (const s of ['if (!narrativeEnabled) return null;', 'if (!aiSettlement && !aiLoading) {', 'if (aiLoading && !aiRegenerating) {', 'const regenerating = aiLoading && aiRegenerating;', 'disabled={regenerating}']) expect(NB).toContain(s);
    expect(code, 'the choice where the live toggle stands').toContain('const choice = narrativeEnabled && !(!aiSettlement && !aiLoading) && !(aiLoading && !aiRegenerating);');
    expect(code).toContain('const regenerating = aiLoading && aiRegenerating;');
    // the words a screen reader hears of the rename and the steps are the live parts', read against them by arm (5)
    expect(WAY_BACK, 'no way back is drawn in the bar (X-2 point 3 (a))').toBeUndefined();
    // anchored: the same code is asserted above to hold the choice and the regenerating lines
    expect(code, 'no way back and no steps in the bar').not.toMatch(/onBack\?\.\(|lifecycle\.labels|<ol\b/);
    expect(TOGGLE_WORDS).toEqual(['View without narrative', 'View Narrative']);
    const P = await loadPart();
    expect(P, 'the part is built').toBeTruthy();
  });
});

describe('THE BAR, LIVE: (3)(4) the words, the figures, every attribute and the tracked reads on every visitor\'s face of the table', () => {
  const towns = {};
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    for (const t of FIXTURE_TOWNS) towns[t.settType] = born(t.settType, t.seed);
  }, 600000);
  test('each fixture town, the city and the thorp: every visitor\'s state, every face, no fault outside the pending list', async () => {
    const failures = [];
    // seed-loop: collected (each row's failure is caught and the whole list asserted once below; the park-debt arm, JOIN CURES 2)
    for (const town of FIXTURE_TOWNS.map((t) => t.settType)) {
      try {
        const { faults, seen } = await tableFaults(towns[town]);
        expect(faults).toEqual([]);
        expect([...seen.states]).toEqual(VISITOR_STATES); // every visitor's state of the table was run
        expect(seen.hidden, 'faces whose host prints the town\'s name: the bar prints none').toBeGreaterThan(0);
        expect(seen.printed, 'the campaign\'s face, whose host prints no title: the bar prints the name').toBeGreaterThan(0);
        const owner = (await pagesOf(towns[town], { vi, states: [FACE_STATES[0].name] }));
        expect(owner.map((p) => p.players)).toEqual([false]);
        expect(await ownerFaults(owner[0].record), 'the owner\'s page').toEqual([]);
      } catch (e) { failures.push(`${town}: ${e?.message ?? e}`); } finally { cleanup(); }
    }
    expect(failures).toEqual([]);
  }, 600000 * FIXTURE_TOWNS.length);
});

describe('THE BAR, LIVE: (5) the hand-built cases, each through every visitor\'s state', () => {
  let city;
  beforeAll(async () => { await loadGenerationLawPayloads(); city = born('city', 'look-city'); }, 600000);
  const variant = (over) => { const T = structuredClone(city); over(T); return T; };
  test('a listing whose title is other words than the town\'s name: both are printed, each once (the bar prints the name)', async () => {
    const T = variant(() => {});
    const { faults, seen } = await tableFaults(T, () => 'Dunham');
    expect(faults).toEqual([]);
    expect([seen.hidden, seen.printed > 0]).toEqual([0, true]);
  }, 600000);
  test('a host that prints no title: the bar prints the name on every face', async () => {
    const { faults, seen } = await tableFaults(variant(() => {}), () => null);
    expect(faults).toEqual([]);
    expect([seen.hidden, seen.printed > 0]).toEqual([0, true]);
  }, 600000);
  test('a town with no threat and no stress; one with both; one with a threat word no table names', async () => {
    const none = variant((T) => { T.config.monsterThreat = 'heartland'; delete T.stress; });
    const both = variant((T) => { T.config.monsterThreat = 'plagued'; });
    const raw = variant((T) => { T.config.monsterThreat = 'besieged'; });
    for (const [what, T] of [['none', none], ['both', both], ['a raw threat word', raw]]) {
      const { faults, pages } = await tableFaults(T);
      expect(faults, what).toEqual([]);
      expect(pages.length, what).toBeGreaterThan(0);
    }
    const P = await loadPart();
    const words = async (T) => { const c = (await mount(<P settlement={T} stressObj={stressOf(T)} hostTitle={null} />)).container; const w = wordsOf(c); const k = c.querySelectorAll('.lk-word').length; cleanup(); return [w, k]; };
    expect((await words(none))[1], 'no clerk\'s word').toBe(0);
    expect((await words(both))[0]).toEqual(expect.arrayContaining(['Embattled region', stressOf(both).label]));
    expect((await words(both))[1], 'the threat and the stress, each a clerk\'s word').toBe(2);
    expect((await words(raw))[0]).toContain('besieged');
  }, 900000);
  test('a name long enough to wrap at 390, a tier no table names, no population and no route', async () => {
    const long = variant((T) => { T.name = 'Saint Aurelian of the Seven Bridges under Harrowmere-on-the-Lesser-Water'; });
    const bare = variant((T) => { T.tier = 'outpost'; T.population = null; delete T.config.tradeRouteAccess; });
    for (const [what, T] of [['the long name', long], ['the bare town', bare]]) {
      const { faults } = await tableFaults(T, () => null);
      expect(faults, what).toEqual([]);
    }
    // THE NAME WRAPS: the sheet lets it break anywhere and never cuts it (how it lays out at 390 is the lane's STATE's measure)
    expect(block('.lk-db__name')).toMatch(/overflow-wrap: anywhere;/);
    // anchored: the line above proves rules holds the name's own rule
    expect(rules).not.toMatch(/text-overflow|line-clamp|white-space: nowrap/);
  }, 900000);
});

describe('THE BAR, LIVE: (5) THE OWNER\'S FACE, the kinds the fixture towns do not hold, and its verbs (unit C2)', () => {
  let city;
  beforeAll(async () => { await loadGenerationLawPayloads(); city = born('city', 'look-city'); }, 600000);
  const NARR = { aiSettlement: { narrated: true } };
  const KINDS = [
    ['at rest, saved', {}],
    ...['draft', 'canon', 'simulated', 'shared'].map((s) => [`the step "${s}"`, { stage: s }]),
    ['a stage no table names', { stage: 'unheard' }],
    ['narrated, showing the raw', { narr: { ...NARR, showing: false } }],
    ['narrated, showing the narrative', { narr: { ...NARR, showing: true } }],
    ['a regeneration in flight', { narr: { ...NARR, showing: true, aiLoading: true, aiRegenerating: true, displayProgress: 'Regenerating 40%' } }],
    ['a first narration in flight', { narr: { aiLoading: true, displayProgress: 'Weaving 20%' } }],
    ['edit mode, narrated', { editMode: true, narr: { ...NARR, showing: false } }],
    ['edit mode, not narrated', { editMode: true }],
    ['a players\' page handed a save (no host hands it today: the band\'s gate, held as an expression)', { playerView: true }],
  ];
  test('every kind of the owner\'s face against the live head: no fault outside the pending list', async () => {
    for (const [what, o] of KINDS) expect(await ownerFaults(city, o), what).toEqual([]);
  }, 600000);
  const part = async (o) => { const P = await loadPart(); const f = ownerFace(o); return { f, c: (await mount(ownerPart(P, city, f))).container }; };
  const verb = (c, words) => [...c.querySelectorAll('button')].find((b) => b.textContent === words);
  test('EACH VERB ACTS: no way back is drawn; each word of the choice shows its view; a commit of the name renames', async () => {
    const { f, c } = await part({ narr: { ...NARR, showing: false } });
    expect([...c.querySelectorAll('button')].filter((b) => /Library/.test(b.textContent)), 'no way back in the bar').toEqual([]);
    expect(f.onBack).not.toHaveBeenCalled();
    fireEvent.click(verb(c, CHOICE_WORDS[0]));
    expect(f.onShow.mock.calls).toEqual([[true]]);
    fireEvent.click(verb(c, CHOICE_WORDS[1]));
    expect(f.onShow.mock.calls).toEqual([[true], [false]]);
    const group = c.querySelector('.lk-db__choice');
    expect([group.getAttribute('role'), group.getAttribute('aria-label')]).toEqual(['group', 'Text shown']); // RE-AIMED (WORDS 2, group A row 2): the group is named "Text shown"
    expect([verb(c, CHOICE_WORDS[0]).getAttribute('aria-pressed'), verb(c, CHOICE_WORDS[1]).getAttribute('aria-pressed')]).toEqual(['false', 'true']);
    expect([f.onRename, f.onPaid].map((s) => s.mock.calls.length)).toEqual([0, 0]);
    cleanup();
  }, 600000);
  test('A RENAME IN FLIGHT: the field the live bar opens, the same; its commit hands the same name to the same callback', async () => {
    const run = async (el, spy) => {
      const c = (await mount(el)).container;
      fireEvent.click(c.querySelector('[aria-label^="Rename "]'));
      const input = c.querySelector('input');
      const open = input && [input.getAttribute('type'), input.getAttribute('aria-label'), input.value];
      fireEvent.change(input, { target: { value: 'Newbridge' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      const out = { open, calls: spy.mock.calls, inputs: c.querySelectorAll('input').length };
      cleanup();
      return out;
    };
    const lf = ownerFace(); const pf = ownerFace();
    const live = await run(<LiveOwner settlement={city} o={lf} />, lf.onRename);
    const P = await loadPart();
    const mine = await run(ownerPart(P, city, pf), pf.onRename);
    expect(live.open).toEqual(['text', 'Rename settlement', city.name]);
    expect(mine.open).toEqual(['text', `Rename ${city.name}`, city.name]); // RE-AIMED (row 467)
    expect([mine.calls, mine.inputs]).toEqual([live.calls, live.inputs]);
    expect(mine.calls).toEqual([['Newbridge']]);
  }, 600000);
  test('NO STEPS ARE DRAWN (X-2 point 3 (a)): at every stage the bar holds no list of steps, no current step and none of the spine\'s words', async () => {
    for (const stage of ['draft', 'saved', 'canon', 'simulated', 'shared']) {
      const { c } = await part({ stage });
      expect(c.querySelector('ol'), stage).toBeNull();
      expect(c.querySelector('[aria-current="step"], [aria-label="Settlement lifecycle"]'), stage).toBeNull();
      const spine = (await mount(<LifecycleSpine stage={stage} />)).container.querySelector('ol');
      expect(spine, 'positive control: the spine itself still draws its steps').toBeTruthy();
      const own = wordsOf(c.querySelector('.lk-db'));
      expect(own.length, `${stage}: positive control: the bar's own words are read`).toBeGreaterThan(0);
      for (const w of [...spine.querySelectorAll('li')].map((li) => li.textContent.replace(/^\d+/, '').trim()).filter(Boolean)) {
        // anchored: own is asserted non-empty above: the bar's live words
        if (!/^(Draft|Canon)$/.test(w)) expect(own, `${stage}: the step "${w}"`).not.toContain(w);
      }
      cleanup();
    }
  }, 600000);
  test('THE CHOICE IS INERT WHILE A REGENERATION RUNS, as the live toggle is', async () => {
    const { f, c } = await part({ narr: { ...NARR, showing: true, aiLoading: true, aiRegenerating: true } });
    for (const w of CHOICE_WORDS) { const b = verb(c, w); expect(b.disabled, w).toBe(true); fireEvent.click(b); }
    expect(f.onShow).not.toHaveBeenCalled();
    cleanup();
    const lf = ownerFace({ narr: { ...NARR, showing: true, aiLoading: true, aiRegenerating: true } });
    const live = (await mount(<LiveOwner settlement={city} o={lf} />)).container;
    expect(verb(live, TOGGLE_WORDS[0]).disabled).toBe(true);
    cleanup();
  }, 600000);
  test('THE PENCIL IS NOT DRAWN IN THE BAR (E-81 point 4 (i)): at rest, under the pointer and under the keyboard\'s focus, by the computed style; its box takes no room in the name\'s line; the name still says it can be edited, and keeps the browser\'s ring', async () => {
    // the name's box the column's width (the owner's page at rest) and its content's width (a narrated town's name line)
    for (const [kind, o] of [['at rest, saved', {}], ['narrated', { narr: { ...NARR, showing: false } }]]) {
      for (const state of Object.keys(STATE_MARK)) {
        const { c } = await part(o);
        const trigger = laid(c, state);
        expect(trigger, `${kind}, ${state}: the rename`).toBeTruthy();
        const pencils = [...c.querySelectorAll('.lk-db .editable-pencil')];
        expect(pencils.length, `${kind}, ${state}`).toBe(1);
        const cs = getComputedStyle(pencils[0]);
        // not drawn: hidden by the part's own rule, which no opacity of the primitive's undoes; no room: out of the line, no width
        expect([cs.visibility, cs.position, cs.width, cs.overflow], `${kind}, ${state}`).toEqual(['hidden', 'absolute', '0px', 'hidden']);
        // the name still says that it can be edited: the text cursor and its spoken name; under the pointer the primitive's own
        // underline (its colour is the primitive's, not the look's: named for the owner)
        expect([trigger.style.cursor, trigger.getAttribute('aria-label')], `${kind}, ${state}`).toEqual(['text', `Rename ${city.name}`]);
        if (state === 'under the pointer') expect(trigger.style.borderBottomColor, kind).not.toBe('transparent');
        // under the keyboard's focus the browser's ring, as everywhere in the app: no rule of the part's sheet takes it away (E-83)
        // (the trigger's outline read with the part's sheet laid and again without it: the sheet changes none of it)
        const ring = () => { const o = getComputedStyle(trigger); return [o.outline, o.outlineStyle, o.outlineWidth, o.outlineColor, o.outlineOffset]; };
        const withSheet = ring();
        c.querySelector(':scope > style').remove();
        expect(withSheet, `${kind}, ${state}: the ring`).toEqual(ring());
        cleanup();
      }
    }
    // a plain rule of the part's sheet, inside the bar alone; the primitive is not edited and keeps its pencil elsewhere
    // anchored: the next line proves rules holds the pencil's rule inside the name
    expect(rules).not.toMatch(/!important/);
    expect(block('.lk-db__name .editable-pencil'), 'the rule, inside the name').toBeTruthy();
    const primitive = read('src/components/primitives/EditableInline.jsx');
    expect(primitive).toContain('className="editable-pencil"');
    expect(primitive).toContain('[role="button"]:hover > .editable-pencil,');
  }, 600000);
  test('THE NAME AT REST stands as a visitor\'s bar draws it: the same characters in the same type, nothing beside it, no pencil; not equal to the pixel in one line, the rename\'s transparent underline at rest (E-81 point 4 (i))', async () => {
    const P = await loadPart();
    const { c } = await part({});
    const mine = c.querySelector('.lk-db__name');
    const visitor = (await mount(<P settlement={city} stressObj={stressOf(city)} hostTitle={null} />)).container.querySelector('.lk-db__name');
    const shown = (el) => { const x = el.cloneNode(true); x.querySelectorAll('[aria-hidden="true"], style').forEach((e) => e.remove()); return x.textContent; };
    expect(shown(mine)).toBe(visitor.textContent);
    expect(mine.className).toBe(visitor.className); // the same rule draws both
    const trigger = mine.querySelector('[role="button"]');
    expect(trigger.getAttribute('aria-label')).toBe(`Rename ${city.name}`);
    // the type is the name's own: the primitive's trigger declares none of its own
    // anchored: the line above proves trigger is the name's edit control
    expect(trigger.getAttribute('style')).not.toMatch(/(^|;\s*)(font[\w-]*|color|line-height|letter-spacing|text-transform|text-decoration[\w-]*)\s*:/);
    // the primitive's one mark, its pencil, is not drawn in the bar and takes no room (the arm above, in every state); the
    // primitive's transparent underline at rest stays, 1 px under the name (LOOK FRAME 5's STATE, unit C2 (i))
    laid(c);
    const marks = [...mine.querySelectorAll('[aria-hidden="true"]')];
    expect(marks.map((m) => [m.className, getComputedStyle(m).visibility, getComputedStyle(m).position])).toEqual([['editable-pencil', 'hidden', 'absolute']]);
    cleanup();
  }, 600000);
});

describe('THE BAR, LIVE: (4) THE CORPUS, sixty births, every visitor\'s state and the owner\'s page', () => {
  test('ten births of each size: no fault outside the pending list', async () => {
    const failures = [];
    // seed-loop: collected (each row's failure is caught and the whole list asserted once below; the park-debt arm, JOIN CURES 2)
    for (const size of CORPUS_SIZES) {
      try {
        await loadGenerationLawPayloads();
        const all = [];
        const t0 = Date.now();
        for (let i = 0; i < CORPUS_PER_SIZE; i++) {
          const seed = `f2-ledger-${size}-${i}`;
          const T = born(size, seed);
          const { faults } = await tableFaults(T);
          all.push(...faults.map((f) => `${seed}: ${f}`), ...(await ownerFaults(T)).map((f) => `${seed}: the owner's page: ${f}`));
        }
        console.log(`BAR CORPUS ${size}: ${CORPUS_PER_SIZE} births in ${Math.round((Date.now() - t0) / 1000)} s`);
        expect(all).toEqual([]);
      } catch (e) { failures.push(`${size}: ${e?.message ?? e}`); } finally { cleanup(); }
    }
    expect(failures).toEqual([]);
  }, 900000 * CORPUS_SIZES.length);
});

describe('THE BAR, LIVE: its sheet, and MOUNTED BY THE PAGE ALONE', () => {
  test('its sheet: every selector under .lk-db; no colour but the bar\'s four, declared once with the samples\' own values', () => {
    expect(rules.length).toBeGreaterThan(0);
    const selectors = [...rules.matchAll(/(^|\})\s*([^{}@]+?)\s*\{/g)].map((m) => m[2].trim()).filter((s) => !/^(from|to|\d)/.test(s));
    expect(selectors.length).toBeGreaterThan(0);
    for (const s of selectors) for (const one of s.split(',')) expect(one.trim(), s).toMatch(/^\.lk-db(__[a-z]+(--[a-z]+)?)?( |$)/);
    const look = read('src/components/organic/samples/look/look.css');
    const tone = (src, name) => (src.match(new RegExp(`${name}: (#[0-9A-Fa-f]{3,8});`)) || [])[1];
    for (const [mine, theirs] of [['--lk-db-ground', '--lk-bar-ground'], ['--lk-db-ink', '--lk-bar-ink'], ['--lk-db-gold', '--lk-bar-gold'], ['--lk-db-quiet', '--lk-bar-quiet']]) {
      expect(tone(rules, mine), mine).toBe(tone(look, theirs));
      expect(rules.match(new RegExp(`${mine}:`, 'g')), mine).toHaveLength(1);
    }
    // anchored: the four tones are asserted above; no other colour is written in the sheet
    expect(rules.match(/#[0-9a-f]{3,8}\b/gi)).toHaveLength(4);
    // anchored: the line above proves rules holds the four tones of the bar's sheet
    expect(rules).not.toMatch(/rgba?\(|hsl|border-radius: (?!0)|box-shadow|::before|::after|url\(/i);
    // anchored: the four tones asserted above prove rules is the bar's sheet
    expect(rules).not.toMatch(/lk-rail|lk-bar\b|lk-f3|lk-sl/);
  });
  test('MOUNTED BY THE PAGE ALONE (THE FRAME\'S SWITCH, LOOK FRAME 8): OutputContainer is the one file of the app that imports the part or its sheet, and the part imports no sample', () => {
    // the samples are not the app (nothing of the app imports them: tests/design/organicFixtureLeak.test.js); they mount the
    // part for condition (9), the arm below
    const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (f === 'samples' ? [] : walk(p)) : [p]; });
    const users = walk(resolve(ROOT, 'src')).filter((p) => /\.(jsx?|mjs|tsx?)$/.test(p) && !p.endsWith(join('organic', 'DossierBar.jsx')))
      // RE-AIMED (FIX 1): the source is read with its comments blanked (tests/helpers/codeOnlySource.js :: commentsOnly), as
      // an import is code: the creation form's toolbar names the bar's file in its comments alone. Was: the raw text.
      // RE-AIMED 2026-12-22 (RUN 2, 9b6549039d, the Guide whole): an import is read, static or lazy: the Guide's table of controls names the
      // bar's file as the place a word is printed, and imports nothing of it. Was: any quoted path that ends in the file's name.
      .filter((p) => /(?:\bfrom|\bimport)\s*\(?\s*['"][^'"\n]*(?:DossierBar(?:\.jsx)?|dossierBar\.css)['"]/.test(commentsOnly(readFileSync(p, 'utf-8'))));
    expect(users).toEqual([resolve(ROOT, 'src/components/OutputContainer.jsx')]);
    expect(SOURCE.length).toBeGreaterThan(0);
    // anchored: the line above proves SOURCE, of which code is the stripped text, is built
    expect(code).not.toMatch(/samples\/|LookRail|lk-rail/);
  });
  test('(9) THE SAMPLE PAGES OF THE READ-ONLY BAR are minted as the app would mount the part: each page\'s bar is the part\'s markup for its town and its host\'s title', async () => {
    const P = await loadPart();
    const pages = LOOK_SAMPLES.filter((x) => x.id.startsWith('look-frame-bar-'));
    expect(pages.map((x) => x.id)).toEqual(['look-frame-bar-gallery-city', 'look-frame-bar-gallery-titled-city', 'look-frame-bar-gallery-thorp', 'look-frame-bar-players-city', 'look-frame-bar-players-shut-city', 'look-frame-bar-players-thorp']);
    for (const x of pages) {
      const doc = new DOMParser().parseFromString(`<!doctype html><html><body>${renderToStaticMarkup(x.render())}</body></html>`, 'text/html');
      const bars = doc.querySelectorAll('.lk-db');
      expect(bars.length, x.id).toBe(1);
      const title = doc.querySelector('.lk-rail-host__title').textContent;
      const town = TOWNS[x.id.endsWith('thorp') ? 'thorp' : 'city'].record;
      const want = new DOMParser().parseFromString(`<!doctype html><html><body>${renderToStaticMarkup(<P settlement={town} stressObj={stressOf(town)} hostTitle={title} />)}</body></html>`, 'text/html');
      expect(bars[0].outerHTML, x.id).toBe(want.body.firstElementChild.outerHTML); // both read through the same parse
      expect(doc.querySelector('.lk-rail-bar--read'), x.id).toBeNull();
    }
    expect(LOOK_SAMPLES.find((x) => x.id === 'look-frame-bar-gallery-titled-city').stylesheet).toContain(SHEET_PATH);
  });
  test('(9) THE OWNER\'S RAIL PAGES are minted as the app would mount the part on the owner\'s saved dossier (LOOK FRAME 5, unit M2): each page\'s bar is the part\'s markup for its town, its stage and its narrative', async () => {
    const P = await loadPart();
    const parse = (html) => new DOMParser().parseFromString(`<!doctype html><html><body>${html}</body></html>`, 'text/html');
    const pages = LOOK_SAMPLES.filter((x) => x.id.startsWith('look-frame-rail-') && !x.id.includes('draft'));
    expect(pages.map((x) => x.id)).toEqual(['look-frame-rail-under-city', 'look-frame-rail-ribbon-city', 'look-frame-rail-under-thorp', 'look-frame-rail-ribbon-thorp', 'look-frame-rail-narrated-city',
      // LOOK FRAME 7, unit M3: the two pages it adds (edit mode; a first narration running), their bar the saved owner's
      'look-frame-rail-edit-city', 'look-frame-rail-running-city']);
    const INERT = () => {};
    for (const x of pages) {
      const doc = parse(renderToStaticMarkup(x.render()));
      const bars = doc.querySelectorAll('.lk-db');
      expect(bars.length, x.id).toBe(1);
      const town = TOWNS[x.id.endsWith('thorp') ? 'thorp' : 'city'].record;
      const narrated = x.id.includes('narrated');
      // the owner's saved dossier: read-only with a save, the rename, the stage "saved", the way back; the narrated page a
      // narrative held and the raw view shown; every callback inert, as a sample's verbs are
      const want = parse(renderToStaticMarkup(<P settlement={town} stressObj={stressOf(town)} hostTitle={null} readOnly queueEdit={null} saveId="look-sample"
        allowRename onRenameSettlement={INERT} playerView={false} stage="saved" onBack={INERT} narrativeEnabled aiSettlement={narrated ? town : null}
        aiLoading={false} aiRegenerating={false} storeShowNarrative={false} setShowNarrative={INERT} />));
      expect(bars[0].outerHTML, x.id).toBe(want.body.firstElementChild.outerHTML);
      expect(doc.querySelector('.lk-rail-bar, .lk-rail-band'), x.id).toBeNull(); // the sample's own drawing of the bar is gone
      expect(x.stylesheet, x.id).toContain(SHEET_PATH);
    }
    // the draft's bar is the wizard's toolbar, not the part's
    const draft = LOOK_SAMPLES.find((x) => x.id === 'look-frame-rail-draft-city');
    expect(parse(renderToStaticMarkup(draft.render())).querySelectorAll('.lk-db').length).toBe(0);
    expect(draft.stylesheet.length, 'the draft names its sheets').toBeGreaterThan(0);
    expect(draft.stylesheet).not.toContain(SHEET_PATH); // anchored: the line above proves the subject is there to be searched
  });
});

describe('THE HEAD\'S WORDS FOR THE SIZE AND THE POPULATION (N-110 point 5 (b); N-134 point 2 (f), row 8)', () => {
  let thorp = null;
  beforeAll(async () => { await loadGenerationLawPayloads(); thorp = born('thorp', 'look-thorp'); }, 600000);
  test('a thorp birth: the dark bar prints "Thorpe" and "population <figure>"; the Overview\'s identity line prints "Thorpe"; both from the one table', () => {
    shim();
    expect(thorp.tier).toBe('thorp');
    expect(TIER_LABELS.thorp).toBe('Thorpe'); // the one table both read (components/new/design.js), no second
    const bar = render(<LiveBar settlement={thorp} />);
    const barWords = [...bar.container.querySelectorAll('span')].filter((e) => e.children.length === 0).map((e) => (e.textContent || '').trim());
    expect(barWords).toContain('Thorpe');
    expect(barWords).toContain(`population ${formatCount(thorp.population)}`);
    expect(barWords).not.toContain('Thorp'); // anchored: the line above it finds the size's word among the same leaves
    cleanup();
    const overview = render(<OverviewTab settlement={thorp} />);
    const identity = overview.getByTestId('overview-identity-row');
    const idWords = [...identity.querySelectorAll('h1, span')] /* re-aimed (LOOK SUMMARY 1): the name is the sheet head's h1 */.filter((e) => e.children.length === 0).map((e) => (e.textContent || '').trim());
    expect(idWords[0]).toBe(thorp.name);
    expect(idWords[1]).toBe('Thorpe');
    expect(idWords).not.toContain('Thorp'); // anchored: the size's word stands second in the same leaves
    cleanup();
  }, 120000);
});
