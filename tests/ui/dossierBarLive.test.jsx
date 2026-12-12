/**
 * @vitest-environment jsdom
 *
 * dossierBarLive.test.jsx: THE BAR AS A LIVE PART, its guard (LOOK FRAME 4, unit C, the eighteenth chair, 2026-12-11), born
 * on the pattern's module (tests/ui/lookPatternGuard.js) with the ten conditions of E-34. The part
 * (src/components/organic/DossierBar.jsx, its sheet dossierBar.css) is the dossier's dark bar as the look rules it (E-40
 * point 3, E-54 point 4), built for what a VISITOR'S FACE is handed; the owner's face joins it later (unit C2). It is
 * MOUNTED BY NOTHING. It is read against the live bar (src/components/dossier/DossierHeaderRow.jsx), mounted here with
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
 *      point 2 (c)): each page's bar is the part's markup for its town and its host's title; arm "(9)".
 * THE OWNER'S PAGE, the one state of the table that is not a visitor's, is unit C2's: not run here.
 */
import React, { act } from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import DossierHeaderRow from '../../src/components/dossier/DossierHeaderRow.jsx';
import DossierNarrativeButtons from '../../src/components/dossier/DossierNarrativeButtons.jsx';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOOK_SAMPLES } from '../../src/components/organic/samples/look/registry.jsx';
import { TOWNS } from '../../src/components/organic/samples/look/townWords.js';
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
 */
const nameHidden = (rec, hostTitle) => hostTitle != null && hostTitle === rec.name;
const NAME_ONCE = { what: 'the name by the words', ruling: 'E-40 point 3 (c); E-54 point 4 (a)',
  apply: (f, ctx) => (ctx.hidden ? f.slice((String(ctx.name ?? '').match(/\d(?:[\d,.]*\d)?/g) || []).length) : f) };
const pendingWords = (live, rec, hostTitle) => {
  if (!nameHidden(rec, hostTitle)) return live;
  const at = live.indexOf(String(rec.name).replace(/\s+/g, ' ').trim());
  return at === 0 ? live.slice(1) : live; // the name is the row's first words; elsewhere it is not the pending line's
};
/** The part's own constants: its class names (the kit's prefix). Every other attribute is read against the live row. */
const constant = (name, value) => name === 'class' && value.split(' ').every((c) => c.startsWith('lk-'));

async function mount(el) {
  let view;
  await act(async () => { view = render(el); });
  return view;
}
/** One face: the live row and the part on the same record, each over its own tracked copy; the faults found. */
async function faultsOf(rec, hostTitle) {
  const P = await loadPart();
  if (!P) return ['no part: src/components/organic/DossierBar.jsx is not built'];
  const lt = trackReads(rec);
  const live = (await mount(<LiveBar settlement={lt.record} />)).container;
  const pt = trackReads(rec);
  const part = (await mount(<P settlement={pt.record} stressObj={stressOf(pt.record)} hostTitle={hostTitle} />)).container;
  const faults = [];
  const want = pendingWords(wordsOf(live), rec, hostTitle);
  const got = wordsOf(part);
  if (JSON.stringify(want) !== JSON.stringify(got)) faults.push(`words: live ${JSON.stringify(want)}, part ${JSON.stringify(got)}`);
  faults.push(...figureOrderFaults(figuresOf(live, false), figuresOf(part, false), [NAME_ONCE], { hidden: nameHidden(rec, hostTitle), name: rec.name }));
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
    for (const f of await faultsOf(p.projected, title)) out.push(`${p.state} / ${p.face}: ${f}`);
  }
  return { faults: out, seen, pages };
}
const VISITOR_STATES = FACE_STATES.filter((s) => s.players).map((s) => s.name);

beforeAll(async () => { shim(); await loadPart(); });
afterEach(() => { cleanup(); });

describe('THE BAR, LIVE: (1) and (2), what it is handed and what it decides', () => {
  test('(1) FIELD BY FIELD: handed the record and the host\'s stress entry, as the live row is on a visitor\'s face, and the host\'s title or nothing; it reads no store', () => {
    expect(code).toMatch(/export default function DossierBar\(\{ settlement, stressObj, hostTitle = null \}\) \{/);
    expect(code.match(/function /g), 'one function: the part').toHaveLength(1);
    // anchored: its imports are read whole; none is a store, a hook or a record of its own
    expect([...code.matchAll(/^import [^\n]*$/gm)].map((m) => m[0])).toEqual([
      "import { emblem } from '../../design/organic/ornament/compose.js';",
      "import { formatCount } from '../../domain/formatNumber.js';",
      "import { displayLabel } from '../../domain/display/humanizeEngineTokens.js';",
      "import { TIER_LABELS } from '../new/design';",
      "import { threatDisplay, isCalmThreat } from '../map/settlementThreat.js';",
      "import { ClerksWord } from './Devices.jsx';",
      "import '../../styles/organicDevices.css';",
      "import './dossierBar.css';",
    ]);
    expect(code).not.toMatch(/\buse[A-Z]\w*\(|useStore|store\//);
  });
  test('(2) THE AUDIENCE: the live row\'s one audience read is the name as a control; on a visitor\'s face it is false, and the part has no road to one', async () => {
    const live = read('src/components/dossier/DossierHeaderRow.jsx');
    // the live expression, as it stands; a change to it is a change of audience this guard must be read again for
    expect(live).toContain("const nameEditable = (!readOnly && queueEdit) || (allowRename && typeof onRenameSettlement === 'function');");
    expect(code).not.toMatch(/readOnly|queueEdit|allowRename|onRename|saveId|EditableInline|narrative/i);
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
  test.each(FIXTURE_TOWNS.map((t) => t.settType))('the %s: every visitor\'s state, every face, no fault outside the pending list', async (town) => {
    const { faults, seen } = await tableFaults(towns[town]);
    expect(faults).toEqual([]);
    expect([...seen.states]).toEqual(VISITOR_STATES); // every visitor's state of the table was run
    expect(seen.hidden, 'faces whose host prints the town\'s name: the bar prints none').toBeGreaterThan(0);
    expect(seen.printed, 'the campaign\'s face, whose host prints no title: the bar prints the name').toBeGreaterThan(0);
  }, 600000);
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
    expect((await words(both))[0]).toEqual(expect.arrayContaining(['Plagued', stressOf(both).label]));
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
    expect(rules).not.toMatch(/text-overflow|line-clamp|white-space: nowrap/);
  }, 900000);
});

describe('THE BAR, LIVE: (4) THE CORPUS, sixty births, every visitor\'s state', () => {
  test.each(CORPUS_SIZES)('ten %s births: no fault outside the pending list', async (size) => {
    await loadGenerationLawPayloads();
    const all = [];
    const t0 = Date.now();
    for (let i = 0; i < CORPUS_PER_SIZE; i++) {
      const seed = `f2-ledger-${size}-${i}`;
      const { faults } = await tableFaults(born(size, seed));
      all.push(...faults.map((f) => `${seed}: ${f}`));
    }
    console.log(`BAR CORPUS ${size}: ${CORPUS_PER_SIZE} births in ${Math.round((Date.now() - t0) / 1000)} s`);
    expect(all).toEqual([]);
  }, 900000);
});

describe('THE BAR, LIVE: its sheet, and MOUNTED BY NOTHING', () => {
  test('its sheet: every selector under .lk-db; no colour but the bar\'s four, declared once with the samples\' own values', () => {
    expect(rules.length).toBeGreaterThan(0);
    const selectors = [...rules.matchAll(/(^|\})\s*([^{}@]+?)\s*\{/g)].map((m) => m[2].trim()).filter((s) => !/^(from|to|\d)/.test(s));
    expect(selectors.length).toBeGreaterThan(0);
    for (const s of selectors) for (const one of s.split(',')) expect(one.trim(), s).toMatch(/^\.lk-db(__[a-z]+)?( |$)/);
    const look = read('src/components/organic/samples/look/look.css');
    const tone = (src, name) => (src.match(new RegExp(`${name}: (#[0-9A-Fa-f]{3,8});`)) || [])[1];
    for (const [mine, theirs] of [['--lk-db-ground', '--lk-bar-ground'], ['--lk-db-ink', '--lk-bar-ink'], ['--lk-db-gold', '--lk-bar-gold'], ['--lk-db-quiet', '--lk-bar-quiet']]) {
      expect(tone(rules, mine), mine).toBe(tone(look, theirs));
      expect(rules.match(new RegExp(`${mine}:`, 'g')), mine).toHaveLength(1);
    }
    // anchored: the four tones are asserted above; no other colour is written in the sheet
    expect(rules.match(/#[0-9a-f]{3,8}\b/gi)).toHaveLength(4);
    expect(rules).not.toMatch(/rgba?\(|hsl|border-radius: (?!0)|box-shadow|::before|::after|url\(/i);
    expect(rules).not.toMatch(/lk-rail|lk-bar\b|lk-f3|lk-sl/);
  });
  test('MOUNTED BY NOTHING: no file of the app imports the part or its sheet, and the part imports no sample', () => {
    // the samples are not the app (nothing of the app imports them: tests/design/organicFixtureLeak.test.js); they mount the
    // part for condition (9), the arm below
    const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (f === 'samples' ? [] : walk(p)) : [p]; });
    const users = walk(resolve(ROOT, 'src')).filter((p) => /\.(jsx?|mjs|tsx?)$/.test(p) && !p.endsWith(join('organic', 'DossierBar.jsx')))
      .filter((p) => /DossierBar(\.jsx)?['"]|dossierBar\.css/.test(readFileSync(p, 'utf-8')));
    expect(users).toEqual([]);
    expect(SOURCE.length).toBeGreaterThan(0);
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
});
