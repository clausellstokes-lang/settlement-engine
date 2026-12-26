/**
 * tests/security/veilMarksPerProducer.test.js — EVERY PLAYERS' RECORD CARRIES THE MARKS THE VEIL LEFT ON IT.
 *
 * `src/domain/display/galleryVeil.js :: applyVeil` records, beside the record it returns, the groupings it hid and the houses
 * it hid whole; a page reads those marks (tests/security/veilMarksOnPlayersPage.test.jsx holds every reader). The guarantee
 * held here, at the record level: every function under src that hands on a players' record built through the veil hands on
 * one whose marks EQUAL the marks `applyVeil` itself left — both kinds — in two record states (the town as born, and the
 * same town with one word the civility veil rewrites planted in printed names; the word is read at run time from the civility
 * module's own list).
 *
 *   C1. THE PRODUCER CENSUS: every call, in CODE (`tests/helpers/codeOnlySource.js :: codeOnly`), of `applyVeil`,
 *       `projectShareVeil`, `sanitizeDossier` and `atRestDossier`, and every writer of a mark, by `path :: symbol`. A new
 *       one reds until it is listed below with the arm that holds it.
 *   C3. THE PAYLOAD SEAM: the civility veil at the boundary of a dossier (`publicSafe.js :: veilPublicPayload`) hands back the
 *       veiled record it is given, by identity, in both states, beside a display name that holds the planted word.
 *   C4. NO TERM REACHES THE SEAM: every string on every producer's record, in both states, is one the civility veil leaves
 *       as it is (the public projection ends in the civility pass, and nothing the veil writes after it may hold a term); a
 *       control plants a term on the veiled record and shows the seam would then rebuild it, so the condition is the one
 *       that matters.
 *   C2. THE MARKS, per producer and per record state: the groupings (read by `veilGroupingsOf`) and the houses hidden whole
 *       (read by `veilChronicle`, the houses map's one reader, over a line naming each house of the town) equal applyVeil's.
 *
 * The town is the one the render arms use: seed 'veil-guard-3', settType 'town', priorityCriminal 80.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect, beforeAll, vi } from 'vitest';

const H = vi.hoisted(() => ({ rpc: /** @type {Record<string, unknown>} */ ({}), served: /** @type {unknown[]} */ ([]) }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    from: () => { throw new Error('rpc only'); },
    rpc: async (name) => ({ data: Object.hasOwn(H.rpc, name) ? H.rpc[name] : null, error: null }),
  },
}));
// The stamp's served record is built inside `composePublicProse` and handed to the economy desk; it is read there, as handed.
vi.mock('../../src/components/new/economyDeskRead.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { ...real, economyDeskRead: (s, options) => { if (options?.incomeFrom) H.served.push(options.incomeFrom); return real.economyDeskRead(s, options); } };
});

import { codeOnly } from '../helpers/codeOnlySource.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe, veilPublicPayload } from '../../src/domain/display/publicSafe.js';
import { applyVeil, defaultVeilFor, projectShareVeil, resolveVeil, veilChronicle, veilGroupingsOf, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { atRestDossier, fetchPublicDossier } from '../../src/lib/gallery.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { TERMS } from '../../src/data/civilityLists.js';
import { veilText } from '../../src/lib/civility.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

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

/** Every call in src code of the named functions (their own declarations aside), as `path :: symbol → callee`. */
function callCensus(names) {
  /** @type {string[]} */
  const out = [];
  const call = new RegExp(`(?<![\\w$])(${names.join('|')})\\s*\\(`, 'g');
  for (const file of srcFiles()) {
    const code = codeOnly(readFileSync(join(ROOT, file), 'utf8'));
    for (const m of code.matchAll(call)) {
      if (/function\s*$/.test(code.slice(0, m.index))) continue;
      if (code[m.index - 1] === '.' && code.slice(m.index - 3, m.index) !== '...') continue; // a property, not this function (a spread is a call)
      out.push(`${file} :: ${symbolAt(code, m.index)} → ${m[1]}`);
    }
  }
  return [...new Set(out)].sort();
}

/**
 * Every call site in src code of one function (its declaration aside), one entry per call, NOT de-duplicated, as
 * `path :: symbol → callee`, or `path :: symbol → return callee` where the call is what its line returns.
 */
function callSites(name) {
  /** @type {string[]} */
  const out = [];
  for (const file of srcFiles()) {
    const code = codeOnly(readFileSync(join(ROOT, file), 'utf8'));
    for (const m of code.matchAll(new RegExp(`(?<![\\w$.])${name}\\s*\\(`, 'g'))) {
      const before = code.slice(0, m.index);
      if (/function\s*$/.test(before)) continue;
      const returned = /\breturn\s+$/.test(before.slice(before.lastIndexOf('\n') + 1));
      out.push(`${file} :: ${symbolAt(code, m.index)} → ${returned ? 'return ' : ''}${name}`);
    }
  }
  return out.sort();
}

/** Every write of a mark map in src code (`<MAP>.set(`), as `path :: symbol`. */
function markWriters() {
  /** @type {string[]} */
  const out = [];
  for (const file of srcFiles()) {
    const code = codeOnly(readFileSync(join(ROOT, file), 'utf8'));
    for (const m of code.matchAll(/\b(VEILED_[A-Z_]+)\.set\(/g)) out.push(`${file} :: ${symbolAt(code, m.index)} → ${m[1]}`);
  }
  return [...new Set(out)].sort();
}

/**
 * Every call site of a producer of a players' record, and the arm below that holds what it hands on. A site that hands on
 * a record it received unchanged is held by the arm of the producer it called.
 */
const SITES = Object.freeze({
  'src/domain/display/galleryVeil.js :: projectShareVeil → applyVeil': 'galleryVeil.js :: projectShareVeil',
  'src/lib/gallery.js :: sanitizeDossier → projectShareVeil': 'gallery.js :: atRestDossier',
  'src/components/new/publicProseCompose.js :: composePublicProse → projectShareVeil': 'publicProseCompose.js :: composePublicProse (the served record)',
  'src/lib/gallery.js :: atRestDossier → sanitizeDossier': 'gallery.js :: atRestDossier',
  'src/lib/gallery.js :: fetchPublicDossier → sanitizeDossier': 'gallery.js :: fetchPublicDossier (a gallery share)',
  // The server's row of a Gallery share, read by fetchPublicDossier (SAMPLE WORDS, 2026-12-25: the read has a function of its own): the gallery-share arm holds it
  'src/lib/gallery.js :: servedDossier → sanitizeDossier': 'gallery.js :: fetchPublicDossier (a gallery share)',
  // The party link's read (the first open, by fetchPublicDossier's miss, and every live refresh): held by the party-link arm,
  // which reaches it through fetchPublicDossier's miss.
  'src/lib/gallery.js :: fetchPartyLinkDossier → sanitizeDossier': 'gallery.js :: fetchPublicDossier (the party link)',
  'src/components/gallery/CampaignWorldView.jsx :: CampaignWorldView → atRestDossier': 'gallery.js :: atRestDossier',
  // THE FOURTH JOIN (2026-12-06, the chair's ruling: the joined sites listed, each with the arm that holds it): PLAYER-FILES'
  // players' record at rest, the file made for players. It returns `projectShareVeil(toPublicSafe(s), writeShareVeil({}, []))`
  // unchanged, the very composition the projectShareVeil arm builds, so that arm holds it.
  'src/domain/display/playersRecordAtRest.js :: playersRecordAtRest → projectShareVeil': 'galleryVeil.js :: projectShareVeil',
  // The rumours a maker shows: the same composition, read only for the names that stand on the page; it hands on words, no record.
  'src/components/new/publicProseCompose.js :: liftedRumorRowsOf → projectShareVeil': 'galleryVeil.js :: projectShareVeil',
});

// ── THE TOWN AND ITS TWO RECORD STATES ─────────────────────────────────────────────────────────────────────────────

const WORD = TERMS.find((t) => typeof t === 'string' && /^[a-z]+$/.test(t) && veilText(`Ward ${t}`) !== `Ward ${t}`);
/** @type {Record<string, any>} */
const STATES = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const born = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town', priorityCriminal: 80 }), null, { seed: 'veil-guard-3', customContent: {} });
  STATES.born = born;
  const pub = toPublicSafe(born);
  const shown = new Set((applyVeil(pub, resolveVeil(defaultVeilFor(pub), [])).institutions || []).map((h) => h.name));
  const planted = structuredClone(born);
  planted.name = `${planted.name} ${WORD}`;
  const house = (planted.institutions || []).find((h) => shown.has(h.name));
  if (house) house.name = `${house.name} ${WORD}`;
  STATES['planted word'] = planted;
}, 600000);

const rowOf = (s) => ({ id: 'veil-guard-3', public_slug: 'veil-guard-3', name: s.name, tier: s.tier, data: s });

/** The marks of a record, both kinds: the groupings, and the houses (names and ids) whose chronicle lines are withheld. */
function marksOf(rec, s) {
  const houses = (toPublicSafe(s).institutions || []).flatMap((h) => [h.name, h.id]).filter((x) => typeof x === 'string' && x);
  const lines = houses.map((h, i) => ({ id: `m${i}`, narrativeSummary: `The ${h} was damaged.` }));
  const kept = new Set(veilChronicle(rec, lines).map((e) => e.id));
  return { groupings: [...veilGroupingsOf(rec)].sort(), housesHidden: lines.filter((e) => !kept.has(e.id)).map((e) => e.narrativeSummary).sort() };
}

/** Each producer of a players' record, and how the record it hands on is read. */
const PRODUCERS = {
  'galleryVeil.js :: projectShareVeil': async (s) => projectShareVeil(toPublicSafe(s), writeShareVeil({}, [])),
  'gallery.js :: atRestDossier': async (s) => atRestDossier(rowOf(s)).settlement,
  'gallery.js :: fetchPublicDossier (a gallery share)': async (s) => {
    H.rpc = { get_gallery_dossier: [{ ...rowOf(s), gallery_share_dm: false, gallery_member_overrides: writeShareVeil({}, []) }] };
    return (await fetchPublicDossier('veil-guard-3')).settlement;
  },
  'gallery.js :: fetchPublicDossier (the party link)': async (s) => {
    H.rpc = { get_unlisted_dossier: { id: 'veil-guard-3', name: s.name, tier: s.tier, slug: 'veil-guard-3', dossier: s, author_name: '', gallery_member_overrides: null, is_owner: false } };
    return (await fetchPublicDossier('veil-guard-3')).settlement;
  },
  'publicProseCompose.js :: composePublicProse (the served record)': async (s) => {
    H.served = [];
    composePublicProse(s);
    return H.served[0];
  },
};

describe('C1. every producer of a players\' record under src is listed with its arm', () => {
  it('the producer census (count pinned): each call site of a producer is a site listed here', () => {
    const census = callCensus(['applyVeil', 'projectShareVeil', 'sanitizeDossier', 'atRestDossier']);
    expect(census).toEqual(Object.keys(SITES).sort());
    expect(census).toHaveLength(10); // 9 -> 10, 2026-12-25: servedDossier, named above
  });
  it('every site is held by a producer arm below, and every producer arm holds a site or is a road of one', () => {
    expect(Object.values(SITES).filter((arm) => !Object.hasOwn(PRODUCERS, arm))).toEqual([]);
    expect(Object.keys(PRODUCERS)).toHaveLength(5);
  });
  it('the marks are written by applyVeil (and the exported installer it calls), and carried only by projectShareVeil\'s withVeilMarksOf (count pinned)', () => {
    const writers = markWriters();
    expect(writers).toEqual([
      'src/domain/display/galleryVeil.js :: applyVeil → VEILED_HOUSES',
      'src/domain/display/galleryVeil.js :: applyVeil → VEILED_HOUSE_FORMS',
      'src/domain/display/galleryVeil.js :: markVeiled → VEILED_GROUPINGS',
      'src/domain/display/galleryVeil.js :: withVeilMarksOf → VEILED_GROUPINGS',
      'src/domain/display/galleryVeil.js :: withVeilMarksOf → VEILED_HOUSES',
      'src/domain/display/galleryVeil.js :: withVeilMarksOf → VEILED_HOUSE_FORMS',
    ]);
    expect(writers).toHaveLength(6);
    expect(callCensus(['markVeiled'])).toEqual(['src/domain/display/galleryVeil.js :: applyVeil → markVeiled']);
  });
  it('the carry is called at projectShareVeil\'s two returns, at its cut of the seat, and at the copies the page opens and shows, and nowhere else (each call site, in code)', () => {
    expect(callSites('withVeilMarksOf')).toEqual([
      // 2026-12-25: the page says stored lines anew in a copy of the record it was handed (withHistoryShown, withPeopleShown), and that copy keeps the marks
      'src/components/OutputContainer.jsx :: OutputContainer → withVeilMarksOf',
      'src/domain/display/galleryVeil.js :: projectShareVeil → return withVeilMarksOf',
      'src/domain/display/galleryVeil.js :: projectShareVeil → return withVeilMarksOf',
      // the cut of the seat makes a copy inside the same function, and the second return carries on from that copy
      'src/domain/display/galleryVeil.js :: projectShareVeil → withVeilMarksOf',
      // the page folds an older record's roster into a copy of what the veil returned: the copy keeps the marks
      'src/lib/gallery.js :: sanitizeDossier → withVeilMarksOf',
    ]);
  });
});

describe('C2. the marks on every players\' record equal the marks applyVeil left', () => {
  it('NOT VACUOUS: applyVeil leaves groupings and at least one house hidden whole on the town, in both states', () => {
    expect(WORD, 'a term of the civility list').toBeTruthy();
    for (const s of Object.values(STATES)) {
      const pub = toPublicSafe(s);
      const ref = marksOf(applyVeil(pub, resolveVeil(defaultVeilFor(pub), [])), s);
      expect(ref.groupings.length).toBeGreaterThan(0);
      expect(ref.housesHidden.length).toBeGreaterThan(0);
    }
  });
  for (const [producer, build] of Object.entries(PRODUCERS)) {
    for (const state of ['born', 'planted word']) {
      it(`${producer} · ${state}: the groupings and the houses hidden whole equal applyVeil's`, async () => {
        const s = STATES[state];
        const pub = toPublicSafe(s);
        const ref = marksOf(applyVeil(pub, resolveVeil(defaultVeilFor(pub), [])), s);
        const rec = await build(s);
        expect(rec, 'the producer handed on a record').toBeTruthy();
        expect(marksOf(rec, s)).toEqual(ref);
      });
    }
  }
});

describe('C3. the payload seam keeps the record it is handed', () => {
  for (const state of ['born', 'planted word']) {
    it(`${state}: veilPublicPayload over a dossier hands back the veiled record itself, with its marks`, () => {
      const s = STATES[state];
      const pub = toPublicSafe(s);
      const veiled = applyVeil(pub, resolveVeil(defaultVeilFor(pub), []));
      const payload = veilPublicPayload({ name: s.name, settlement: veiled });
      if (state === 'planted word') expect(payload.name, 'the seam rewrote the display name beside the record').not.toBe(s.name);
      expect(payload.settlement).toBe(veiled);
      expect(marksOf(payload.settlement, s)).toEqual(marksOf(veiled, s));
    });
  }
});

/** Every string leaf of a value. */
function stringsOf(v, out = []) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) for (const x of v) stringsOf(x, out);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) stringsOf(x, out);
  return out;
}

describe('C4. no string on a players\' record holds a term the payload seam would rewrite', () => {
  it('CONTROL: a term on the veiled record makes the seam hand back a different object', () => {
    const pub = toPublicSafe(STATES.born);
    const veiled = applyVeil(pub, resolveVeil(defaultVeilFor(pub), []));
    const planted = applyVeil({ ...pub, name: `${pub.name} ${WORD}` }, resolveVeil(defaultVeilFor(pub), []));
    expect(veilPublicPayload({ settlement: veiled }).settlement).toBe(veiled);
    expect(veilPublicPayload({ settlement: planted }).settlement).not.toBe(planted);
  });
  for (const [producer, build] of Object.entries(PRODUCERS)) {
    for (const state of ['born', 'planted word']) {
      it(`${producer} · ${state}: every string on the record is one the civility veil leaves as it is`, async () => {
        const rec = await build(STATES[state]);
        const strings = stringsOf(rec);
        expect(strings.length).toBeGreaterThan(100);
        expect(strings.filter((t) => veilText(t) !== t)).toEqual([]);
      });
    }
  }
});
