/** @vitest-environment jsdom */
/**
 * tests/security/veilMarksOnPlayersPage.test.jsx — WHAT THE OWNER HIDES BY MARK STAYS HIDDEN ON THE PLAYERS' PAGE.
 *
 * The gallery veil (`src/domain/display/galleryVeil.js :: applyVeil`) hides some blocks by MARK: it records, beside the
 * projected record, the groupings it hid and the houses it hid whole, and a page reads those marks to decide what it prints.
 * The guarantee held here: every reader of those marks under src, on every road that builds a players' page, finds the
 * marks `applyVeil` left, so the page never prints a block the owner's veil hides.
 *
 *   A. THE READER CENSUS. Every call, in CODE (comments and string text blanked by `tests/helpers/codeOnlySource.js ::
 *      codeOnly`), of a function of galleryVeil.js that reads a mark, by `path :: symbol`. A new reader reds until it has an
 *      arm in B; the accessors themselves are pinned too, so a new accessor reds until it is named here.
 *   B. A RENDER ARM PER READER: a town whose OWNER'S page prints the block (asserted, so the arm is never vacuous) and the
 *      players' page, on each road, at rest, does not. Each arm runs in two record states: the town as born, and the same
 *      town with one word the civility veil rewrites planted in printed names (the word is taken at run time from the
 *      civility module's own list, never spelled here).
 *
 * THE TOWN (a seeded search, recorded): `generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town',
 * priorityCriminal: 80 }), null, { seed: 'veil-guard-3', customContent: {} })`. Its owner's Defense tab prints the criminal
 * structure, and the default veil hides at least one of its houses whole. No birth writes a chronicle, so the chronicle
 * arm plants the smallest rows that do: one line naming a house the veil hides whole, and one naming a house it shows.
 */
import React from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

const H = vi.hoisted(() => ({ rpc: /** @type {Record<string, unknown>} */ ({}) }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    from: () => { throw new Error('rpc only'); },
    rpc: async (name) => ({ data: Object.hasOwn(H.rpc, name) ? H.rpc[name] : null, error: null }),
  },
}));

import { codeOnly } from '../helpers/codeOnlySource.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { applyVeil, defaultVeilFor, resolveVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { atRestDossier, fetchPublicDossier } from '../../src/lib/gallery.js';
import { TERMS } from '../../src/data/civilityLists.js';
import { veilText } from '../../src/lib/civility.js';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import ChronicleTab from '../../src/components/new/tabs/ChronicleTab.jsx';
import { collectChronicle } from '../../src/components/OutputContainer.jsx';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const VEIL_MODULE = 'src/domain/display/galleryVeil.js';

afterEach(cleanup);
const textOf = (el) => { const { container, unmount } = render(el); const t = container.textContent || ''; unmount(); return t; };

// ── A. THE READER CENSUS ─────────────────────────────────────────────────────────────────────────────────────────────

/** Every source file under src. */
function srcFiles(dir = join(ROOT, 'src')) {
  /** @type {string[]} */
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...srcFiles(p));
    else if (/\.(?:m?js|jsx|ts|tsx)$/.test(name)) out.push(relative(ROOT, p).split('\\').join('/'));
  }
  return out;
}

/** The top-level symbol a code offset sits in (the last top-level function or const declared above it). */
function symbolAt(code, offset) {
  const before = code.slice(0, offset).split('\n');
  for (let i = before.length - 1; i >= 0; i--) {
    const m = /^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function\s*\*?\s*([A-Za-z0-9_$]+)|(?:const|let)\s+([A-Za-z0-9_$]+)\s*=)/.exec(before[i]);
    if (m) return m[1] || m[2];
  }
  return '(module)';
}

/** The code of a top-level function of a source (from its declaration to the next top-level declaration). */
function bodyOf(code, name) {
  const at = code.search(new RegExp(`^export function ${name}\\(`, 'm'));
  if (at < 0) return '';
  const next = code.slice(at + 1).search(/^(?:export\s+)?(?:function|const|let)\s/m);
  return next < 0 ? code.slice(at) : code.slice(at, at + 1 + next);
}

/** The mark maps of the veil module, and every exported function that reads one, directly or through another reader. */
function markAccessors() {
  const code = codeOnly(readFileSync(join(ROOT, VEIL_MODULE), 'utf8'));
  const maps = [...code.matchAll(/^const ([A-Z_]+) = new WeakMap\(\)/gm)].map((m) => m[1]);
  const exported = [...code.matchAll(/^export function ([A-Za-z0-9_]+)\(/gm)].map((m) => m[1]);
  const readers = new Set(exported.filter((f) => maps.some((map) => bodyOf(code, f).includes(`${map}.get(`))));
  for (let grew = true; grew;) {
    grew = false;
    for (const f of exported) {
      if (readers.has(f)) continue;
      if ([...readers].some((r) => new RegExp(`\\b${r}\\(`).test(bodyOf(code, f).replace(new RegExp(`^export function ${f}\\(`), '')))) { readers.add(f); grew = true; }
    }
  }
  return { maps, readers: [...readers].sort() };
}

/** Every call of the named functions in one source's code (their own declarations aside), as `symbol → callee`. */
function callsIn(code, names) {
  /** @type {string[]} */
  const out = [];
  for (const m of code.matchAll(new RegExp(`(?<![\\w$])(${names.join('|')})\\s*\\(`, 'g'))) {
    if (/function\s*$/.test(code.slice(0, m.index))) continue;
    if (code[m.index - 1] === '.' && code.slice(m.index - 3, m.index) !== '...') continue; // a property, not this function (a spread is a call)
    out.push(`${symbolAt(code, m.index)} → ${m[1]}`);
  }
  return out;
}

/** Every call of an accessor outside the veil module, as `path :: symbol → accessor`. */
function readerCensus(accessors) {
  /** @type {string[]} */
  const out = [];
  for (const file of srcFiles()) {
    if (file === VEIL_MODULE) continue;
    for (const c of callsIn(codeOnly(readFileSync(join(ROOT, file), 'utf8')), accessors)) out.push(`${file} :: ${c}`);
  }
  return [...new Set(out)].sort();
}

// ── THE TOWN, ITS TWO RECORD STATES, AND THE ROADS ──────────────────────────────────────────────────────────────────

const RECIPE = Object.freeze({ seed: 'veil-guard-3', settType: 'town', priorityCriminal: 80 });
/** A word the civility veil rewrites, read from its own list at run time. */
const WORD = TERMS.find((t) => typeof t === 'string' && /^[a-z]+$/.test(t) && veilText(`Ward ${t}`) !== `Ward ${t}`);

/** The marks applyVeil itself leaves on this town's resting share (the reference every road must match). */
const reference = (s) => { const pub = toPublicSafe(s); return applyVeil(pub, resolveVeil(defaultVeilFor(pub), [])); };
/** The houses the resting veil hides whole, and those it shows (by applyVeil's own output). */
function housesOf(s) {
  const shown = new Set((reference(s).institutions || []).map((h) => h.name));
  const all = (toPublicSafe(s).institutions || []).map((h) => h.name);
  return { hidden: all.filter((n) => !shown.has(n)), shown: all.filter((n) => shown.has(n)) };
}

/** @type {Record<string, any>} the town in each record state */
const STATES = {};
const LOG = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const born = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: RECIPE.settType, priorityCriminal: RECIPE.priorityCriminal }),
    null, { seed: RECIPE.seed, customContent: {} });
  STATES.born = born;
  const planted = structuredClone(born);
  const shownHouse = housesOf(born).shown[0];
  planted.name = `${planted.name} ${WORD}`;
  for (const h of planted.institutions || []) if (h.name === shownHouse) h.name = `${h.name} ${WORD}`;
  STATES['planted word'] = planted;
  const { hidden, shown } = housesOf(born);
  LOG.push(
    { id: 'e1', appliedAt: '2026-01-01T00:00:00.000Z', narrativeSummary: `The ${hidden[0]} was damaged.` },
    { id: 'e2', appliedAt: '2026-01-02T00:00:00.000Z', narrativeSummary: `The ${shown[0]} was damaged.` },
  );
}, 600000);

const rowOf = (s) => ({ id: RECIPE.seed, public_slug: RECIPE.seed, name: s.name, tier: s.tier, data: s, chronicle: LOG });

/** Each road that builds a players' page, from the owner's record to the dossier the page renders. */
const ROADS = {
  'the page at rest (lib/gallery.js :: atRestDossier)': async (s) => atRestDossier(rowOf(s)),
  'a gallery share at rest (lib/gallery.js :: fetchPublicDossier)': async (s) => {
    H.rpc = { get_gallery_dossier: [{ ...rowOf(s), gallery_share_dm: false, gallery_member_overrides: writeShareVeil({}, []) }] };
    return fetchPublicDossier(RECIPE.seed);
  },
  'the party link (lib/gallery.js :: fetchPublicDossier, unlisted)': async (s) => {
    H.rpc = { get_unlisted_dossier: { id: RECIPE.seed, name: s.name, tier: s.tier, slug: RECIPE.seed, dossier: s, chronicle: LOG,
      author_name: '', gallery_member_overrides: null, is_owner: false } };
    return fetchPublicDossier(RECIPE.seed);
  },
};

// ── B. ONE ARM PER READER ───────────────────────────────────────────────────────────────────────────────────────────

/**
 * Each reader the census finds, with the block it decides and how each page prints it. `owner(s)` is the owner's own page;
 * `players(dossier)` is the players' page built from the road's dossier; `printed(text, s)` says whether the block is on it.
 */
const ARMS = {
  'src/components/new/tabs/DefenseTab.jsx :: DefenseTab → isVeiled': {
    block: 'block:defense.criminalStructure (the criminal-structure card)',
    owner: (s) => textOf(<DefenseTab settlement={s} narrativeNote={null} />),
    players: (d) => textOf(<DefenseTab settlement={d.settlement} narrativeNote={null} publicDossier playerView />),
    printed: (text) => text.includes('Criminal structure:'),
  },
  'src/lib/gallery.js :: sanitizeDossier → veilChronicle': {
    block: 'a chronicle line naming a house the veil hides whole',
    owner: (s) => textOf(<ChronicleTab entries={collectChronicle({ campaignState: { eventLog: LOG } }, s)} />),
    players: (d) => textOf(<ChronicleTab entries={collectChronicle({ campaignState: { eventLog: d.chronicle } }, d.settlement)} />),
    printed: (text, s) => text.includes(housesOf(s).hidden[0]),
    /** The control line, naming a house the page shows, is printed on the players' page (the reader is exercised). */
    control: (text, s) => text.includes(housesOf(s).shown[0]),
    /** The party link and, since CHRONICLE 1 (D), a Gallery share serve no chronicle (D, below), so this reader is not reached on those roads: it is the
     *  shared map's member's, whose page is the page at rest. RE-AIMED (the owner's word of 2026-12-23): was the party link alone. */
    roads: (road) => road.startsWith('the page at rest'),
  },
};

/**
 * Readers that print no page: each is listed with the file arms that hold it (THE FOURTH JOIN, 2026-12-06, the chair's ruling:
 * the census lists every reader with the arm that holds it, wherever that arm lives). PLAYER-FILES' realm feed in a file made
 * for players drops a line naming a house the veil hides whole through `veilChronicle`; with that one call hidden, both arms
 * below red (the join's record holds the proof).
 */
const FILE_ARMS = Object.freeze({
  'src/domain/display/playersFeedAtRest.js :: playersFeedAtRest → veilChronicle': Object.freeze([
    'tests/security/playerBookFeedAtRest.test.js',
    'tests/security/playerExportFeedAtRest.test.js',
  ]),
  // Tonight's page (TONIGHT, 2026-12-25): any veiled copy is given a reader's sheet, though the maker's own is asked for.
  'src/domain/summary/tonightSheet.js :: composeTonightSheet → veilGroupingsOf': Object.freeze(['tests/domain/tonightPressing.test.js']),
  // The printed chapter on defence: a copy with the block hidden names no structure, kind of crime or criminal power, and its
  // lines are a reader's; the file prints the chapter from such a copy and compares it with the page.
  'src/pdf/lib/viewModelBodySlices.js :: defenseSlice → isVeiled': Object.freeze(['tests/pdf/crimeSaidInPrint.test.jsx']),
  'src/pdf/lib/viewModelBodySlices.js :: defenseSlice → veilGroupingsOf': Object.freeze(['tests/pdf/crimeSaidInPrint.test.jsx']),
});

describe('A. every reader of the veil\'s marks under src has an arm', () => {
  it('the accessors: the two mark maps and every exported function that reads one', () => {
    expect(markAccessors()).toEqual({ maps: ['VEILED_GROUPINGS', 'VEILED_HOUSES'], readers: ['isVeiled', 'veilChronicle', 'veilGroupingsOf'] });
  });
  it('the census: every call of an accessor in src code is a reader with an arm here (count pinned)', () => {
    const census = readerCensus(markAccessors().readers);
    expect(census).toEqual([...Object.keys(ARMS), ...Object.keys(FILE_ARMS)].sort());
    expect(census).toHaveLength(6);
  });
  it('every reader listed with file arms is held by files that exist and read that reader\'s module', () => {
    for (const [reader, files] of Object.entries(FILE_ARMS)) {
      const module = reader.split(' :: ')[0].replace(/^src\//, '');
      expect(files.length).toBeGreaterThan(0);
      for (const file of files) expect(readFileSync(join(ROOT, file), 'utf8'), `${file} reads ${module}`).toContain(module);
    }
  });
  it('the census reads code, not prose: an accessor named in a comment or a string is not a reader', () => {
    const src = "// isVeiled(r, 'x')\nconst a = 'veilChronicle(x)';\nexport function f(r) { return isVeiled(r, 'b'); }\n";
    expect(callsIn(codeOnly(src), ['isVeiled', 'veilChronicle'])).toEqual(['f → isVeiled']);
    expect(callsIn(src, ['isVeiled', 'veilChronicle']).length).toBeGreaterThan(1); // anchored: unstripped, the prose would count
  });
});

describe('B. what the owner\'s veil hides by mark is not printed on the players\' page', () => {
  it('NOT VACUOUS: the recipe\'s town has a hidden and a shown house, and a word the civility veil rewrites was found', () => {
    expect(WORD, 'a term of the civility list').toBeTruthy();
    const { hidden, shown } = housesOf(STATES.born);
    expect(hidden.length).toBeGreaterThan(0);
    expect(shown.length).toBeGreaterThan(0);
    expect(STATES['planted word'].name).not.toBe(STATES.born.name);
  });
  for (const [reader, arm] of Object.entries(ARMS)) {
    for (const state of ['born', 'planted word']) {
      it(`${reader} · ${arm.block} · ${state}: the owner's page prints it`, () => {
        expect(arm.printed(arm.owner(STATES[state]), STATES.born)).toBe(true);
      });
      for (const [road, build] of Object.entries(ROADS).filter(([r]) => !arm.roads || arm.roads(r))) {
        it(`${reader} · ${arm.block} · ${state} · ${road}: the players' page does not print it`, async () => {
          const dossier = await build(STATES[state]);
          expect(dossier?.settlement, 'the road built a page').toBeTruthy();
          const text = arm.players(dossier);
          if (arm.control) expect(arm.control(text, STATES.born), 'the control line is printed').toBe(true);
          expect(arm.printed(text, STATES.born)).toBe(false);
        });
      }
    }
  }
});

describe('D. where a reader is not reached from a rendered page', () => {
  it('every reader renders on the page at rest; the chronicle\'s reader alone is not reached on a gallery share or the party link, which serve no chronicle', async () => {
    expect(Object.keys(ARMS).length + Object.keys(FILE_ARMS).length).toBe(readerCensus(markAccessors().readers).length);
    // A reader listed with file arms prints no page, so no road reaches it: it is held by its files, above.
    expect(Object.keys(FILE_ARMS)).toEqual(['src/domain/display/playersFeedAtRest.js :: playersFeedAtRest → veilChronicle',
      'src/domain/summary/tonightSheet.js :: composeTonightSheet → veilGroupingsOf',
      'src/pdf/lib/viewModelBodySlices.js :: defenseSlice → isVeiled', 'src/pdf/lib/viewModelBodySlices.js :: defenseSlice → veilGroupingsOf']);
    const skipped = Object.entries(ARMS).flatMap(([reader, arm]) => Object.keys(ROADS).filter((r) => arm.roads && !arm.roads(r)).map((r) => `${reader} @ ${r}`));
    const without = ['a gallery share at rest (lib/gallery.js :: fetchPublicDossier)', 'the party link (lib/gallery.js :: fetchPublicDossier, unlisted)'];
    expect(skipped).toEqual(without.map((road) => `src/lib/gallery.js :: sanitizeDossier → veilChronicle @ ${road}`));
    for (const road of /** @type {Array<keyof typeof ROADS>} */ (without)) expect((await ROADS[road](STATES.born)).chronicle, road).toEqual([]);
  });
});
