/** @vitest-environment jsdom */
/**
 * officeOneWord127.test.jsx — CULTURE-TRUE 127, THE BAR OF RULINGS 127-25 AND 127-33 (the fourteenth chair, 2026-12-01): ON A
 * NEWBORN TOWN, ONE OFFICE WORD FOR HER ON EVERY SURFACE, PRINTED THROUGH ONE DOOR. A woman who holds an office whose word has a
 * woman's form (the Priestly Guidance's "Elder Priest", 127-15's signed words) and whose STORED title is a minted woman's form
 * ("the priestess") prints "Elder Priestess" wherever her office or role prints; her STORED `role` and the tie rows that copy it
 * keep the base word "Elder Priest", exactly as the line writes them (127-33: the mint into `role` is dropped; every printer asks
 * `officeHolderForms.js :: officeAsHeld`). Every surface of V dp-village-16 (Günji daughter of Mengü-Temür, the town's one holder of that
 * office) is read as printed: the owner's page (every tab walked), the players' page (the party link, every tab walked), the PDF
 * as rendered, the Foundry pages, Tonight, the AI grounding, the printed voices, the World Book (the DM's and the players'), the search (its result text; the record it
 * carries is the stored town) and the session screen. NONE prints the man's office word for her; the owner's page, the players'
 * page, the PDF, Foundry and the World Book print hers (anti-vacuity). RED at 61c58ed56's code with the mint removed alone (the tie rows, the
 * search, Tonight, the grounding, Foundry's People to voice and the session printed the stored "Elder Priest"). The arm over
 * every woman holder of C, V and the soak is the TIP's measure (READER 127's own harness).
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { storeFor, walkDossier, linesOf } from './pageCensusWalk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {}, unlisted: null }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => (selector ? selector(mocks.store) : mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store; useStore.setState = () => {};
  return { useStore, default: useStore };
});
vi.mock('../../src/lib/supabase.js', () => {
  const builder = () => {
    const b = {};
    for (const m of ['select', 'eq', 'in', 'order', 'range', 'limit', 'maybeSingle', 'single', 'update']) b[m] = () => b;
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    supabase: {
      from: () => builder(),
      rpc: (name) => Promise.resolve(name === 'get_unlisted_dossier' ? { data: mocks.unlisted, error: null } : { data: name === 'get_gallery_dossier' ? [] : null, error: null }),
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
    isConfigured: true,
  };
});
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import { NPCCategoryGroup } from '../../src/components/new/npcComponents.jsx';
import PartyLinkView from '../../src/components/PartyLinkView.jsx';
import SessionMode from '../../src/components/session/SessionMode.jsx';
import { fetchPublicDossier } from '../../src/lib/gallery.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildFoundryModuleFiles } from '../../src/foundry/moduleBuilder.js';
import { composeTonightSheet } from '../../src/domain/summary/tonightSheet.js';
import { searchDossier } from '../../src/domain/dossier/dossierSearch.js';
import { buildAiGroundingPayload } from '../../src/domain/aiGrounding.js';
import { printedQuotesOf } from '../../src/domain/voices/voicePlan.js';
import { createElement } from 'react';
import { officeAsHeld } from '../../src/data/officeHolderForms.js';
import { SettlementPDF } from '../../src/pdf/SettlementPDF.jsx';
import { collectWorldBook } from '../../src/utils/generateWorldBook.js';

const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), {});
afterEach(cleanup);

// MOVED 2026-12-22 (RUN 2, the law of the seat): "Elder Priest" is an office of the older law (a church council that is itself a
// power), so the village is born under it; dp-village-126 holds no such woman now, dp-village-16 is the plan's first that does.
/** @param {any} config */
const olderLaw = (config) => ({ ...birthConfig(config), _seatLawVersion: 2 });
const PLAN_V = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-V.json'; // the census's V corpus
const HOLDER = 'Günji daughter of Mengü-Temür';
const MAN_WORD = /\bElder Priest\b(?!ess)/;
/** 127-34 (b), READER 127's FINAL 4 F4: THE ORACLE IS WRITTEN HERE, never src's table: the office's printed form by the holder's
 *  STORED title, as OWNER-VETO-127.md §5b3 and the signed words table (127-15) give them. Emptying or misspelling src's table reds. */
const VETO_WORDS = Object.freeze({ 'Elder Priest': Object.freeze({ 'the priestess': 'Elder Priestess', 'the elder priestess': 'Elder Priestess', 'the senior priestess': 'Elder Priestess', 'the chief priestess': 'Elder Priestess' }) });
const HER_WORD = /\bElder Priestess\b/;
const SLUG = 'o'.repeat(42);
/** every string leaf of a value @param {unknown} v @returns {string[]} */
const flatText = (v) => { const out = []; (function w(x) { if (x == null) return; if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach(w); else if (typeof x === 'object') Object.values(x).forEach(w); })(v); return out; };
/** the PDF's printed text: its element tree rendered to strings (READER 127's `collectText`) @param {any} node @param {string[]} [out] @param {number} [depth] @returns {string[]} */
const collectText = (node, out = [], depth = 0) => {
  if (node == null || typeof node === 'boolean' || depth > 400) return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) collectText(n, out, depth + 1); return out; }
  if (typeof node === 'object') {
    if (typeof node.type === 'function') return collectText(node.type(node.props || {}), out, depth + 1);
    if (node.type && typeof node.type === 'object' && node.type.$$typeof && typeof node.type.type === 'function') return collectText(node.type.type(node.props || {}), out, depth + 1);
    return collectText(node.props?.children, out, depth + 1);
  }
  return out;
};
/** @param {string} surface @param {string[]} lines */
const manLines = (surface, lines) => lines.filter((l) => MAN_WORD.test(l)).map((l) => `[${surface}] ${l.slice(0, 200)}`);

describe('127-25 / 127-33: on a newborn town, ONE office word for her on every surface, through one print door', () => {
  test(`V dp-village-16: ${HOLDER}'s office is "Elder Priestess" everywhere, "Elder Priest" nowhere`, async () => {
    await loadGenerationLawPayloads();
    const row = JSON.parse(readFileSync(PLAN_V, 'utf8')).find((/** @type {any} */ r) => r.seed === 'dp-village-16');
    const born = generateSettlementPipeline(olderLaw(row.config), null, { seed: row.seed, customContent: {} });
    const card = (born.npcs || []).find((/** @type {any} */ n) => n.name === HOLDER);
    expect(card?.title, 'anti-vacuity: the holder, her stored title').toBe('the priestess');
    const expected = VETO_WORDS[card.role]?.[card.title];
    expect(expected, 'the oracle written here: her office as printed').toBe('Elder Priestess');
    expect(officeAsHeld(card), 'the door gives the oracle\'s word').toBe(expected);
    expect((born.npcs || []).filter((/** @type {any} */ n) => /^Elder Priest/.test(String(n.role))).map((/** @type {any} */ n) => n.name), 'she is the town\'s one holder of the office').toEqual([HOLDER]);
    // 127-33: STORED, the base word, as the line writes it: her role and every tie row's copy of it
    expect(card?.role, 'her stored role is the base office').toBe('Elder Priest');
    const copies = (born.relationships || []).flatMap((/** @type {any} */ r) => [r.from === card.id ? r.npc1Role : null, r.to === card.id ? r.npc2Role : null]).filter((x) => x != null);
    expect(copies.length, 'anti-vacuity: her tie rows copy her role').toBeGreaterThanOrEqual(1);
    expect([...new Set(copies)], 'every stored copy is the base office').toEqual(['Elder Priest']);
    const town = withPublicProse(born, composePublicProse(born));
    /** @type {Record<string, string[]>} */ const surfaces = {};

    // the owner's page, every tab walked (a discarded warm-up first: the lazy panels load on a first render only)
    mocks.store = { ...storeFor(town, vi.fn), systemState: deriveSystemState(born) };
    await walkDossier(render(<OutputContainer settlement={town} />).container, { fireEvent, waitFor, expect }).catch(() => null); cleanup();
    const owner = await walkDossier(render(<OutputContainer settlement={town} />).container, { fireEvent, waitFor, expect }); cleanup();
    expect(Object.keys(owner).length, 'anti-vacuity: the owner\'s walk reached the tabs').toBeGreaterThanOrEqual(15);
    surfaces.owner = Object.values(owner).flat();

    // the players' page: the party link, every tab walked
    mocks.unlisted = { id: 'save-1', name: town.name, tier: town.tier, slug: SLUG, unlisted: true, author_name: '', dossier: town, gallery_share_dm: false, gallery_member_overrides: null, is_owner: false };
    const d = await fetchPublicDossier(SLUG);
    expect(d, 'the party link served the town').toBeTruthy();
    mocks.store = { ...storeFor(town, vi.fn), settlement: null, savedSettlements: [], auth: { tier: 'anon' }, customContent: { traditions: [] }, systemState: null };
    const players = await walkDossier(render(<PartyLinkView dossier={d} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />).container, { fireEvent, waitFor, expect }); cleanup();
    expect(Object.keys(players).length, 'anti-vacuity: the players\' walk reached the tabs').toBeGreaterThanOrEqual(10);
    surfaces.players = Object.values(players).flat();

    // the hand-overs and the session's surfaces
    const normalized = normalizeSettlement(town);
    const vm = buildViewModel({ settlement: normalized });
    surfaces.pdf = collectText(createElement(SettlementPDF, { settlement: normalized, narrativeMode: false })); // as rendered (the view model carries the stored record)
    surfaces.foundry = flatText(buildFoundryModuleFiles({ settlement: normalized, vm }).pages);
    surfaces.tonight = flatText(composeTonightSheet(town));
    surfaces.grounding = flatText(buildAiGroundingPayload(town));
    // the World Book, the DM's and the players' (127-33: one of the fifteen)
    surfaces.worldBook = ['dm', 'player'].flatMap((mode) => flatText(collectWorldBook({ settlementIds: ['save-1'] }, [{ id: 'save-1', name: town.name, settlement: town }], { mode }).dossiers));
    surfaces.voices = Object.values(printedQuotesOf(town) || {}).map((/** @type {any} */ q) => `${q.name}, ${q.role}`);
    // 127-35 (5): the dossier search INDEXES her role by both words (printed and stored), so it is no print surface here: a DM who
    // types her form or the base word finds her (the people list's box: the next test)
    const hits = (/** @type {string} */ q) => (searchDossier(town, q, {}, {}).groups || []).flatMap((/** @type {any} */ g) => g.objects || []).filter((/** @type {any} */ o) => o.type === 'npc' && (o.names || []).includes(HOLDER));
    expect(hits('Elder Priestess').length, 'the search finds her by her printed office').toBeGreaterThanOrEqual(1);
    expect(hits('Elder Priest').length, 'the search finds her by the stored word').toBeGreaterThanOrEqual(1);
    mocks.store = storeFor(town, vi.fn);
    surfaces.session = linesOf(render(<SessionMode settlement={town} onClose={vi.fn()} />).container); cleanup();

    for (const s of ['owner', 'players', 'pdf', 'foundry', 'worldBook']) expect(surfaces[s].some((l) => HER_WORD.test(l)), `anti-vacuity: the ${s} surface prints her office`).toBe(true);
    expect(Object.entries(surfaces).flatMap(([s, lines]) => manLines(s, lines))).toEqual([]);
  }, 900_000);
});

describe('127-35 (5): the people list\'s search box finds her by her printed office and by the stored word', () => {
  test('V dp-village-16: "Elder Priestess" and "Elder Priest" each keep Günji daughter of Mengü-Temür in the list; "Lord Mayor" does not', async () => {
    await loadGenerationLawPayloads();
    const row = JSON.parse(readFileSync(PLAN_V, 'utf8')).find((/** @type {any} */ r) => r.seed === 'dp-village-16');
    const born = generateSettlementPipeline(olderLaw(row.config), null, { seed: row.seed, customContent: {} });
    const town = withPublicProse(born, composePublicProse(born));
    const her = (town.npcs || []).find((/** @type {any} */ n) => n.name === HOLDER);
    mocks.store = storeFor(town, vi.fn);
    const shown = (/** @type {string} */ q) => { const t = render(<NPCCategoryGroup category={her.category || 'notable'} group={[her]} search={q} settlement={town} />).container.textContent || ''; cleanup(); return t.includes(HOLDER); };
    expect(shown('Elder Priestess'), 'by her printed office').toBe(true);
    expect(shown('Elder Priest'), 'by the stored word').toBe(true);
    expect(shown('Lord Mayor'), 'anti-vacuity: another office hides her').toBe(false);
    // a woman dean as 127-35 births her: role the face word "the dean" (the line's), title "the senior priestess" (127's form)
    const dean = { ...her, role: 'the dean', title: 'the senior priestess', institution: { ...her.institution, title: 'the dean' }, memberships: [] };
    const shownDean = (/** @type {string} */ q) => { const t = render(<NPCCategoryGroup category={dean.category || 'notable'} group={[dean]} search={q} settlement={town} />).container.textContent || ''; cleanup(); return t.includes(HOLDER); };
    expect(shownDean('senior priestess'), 'a dean by her printed title-role').toBe(true);
    expect(shownDean('the dean'), 'a dean by the stored word').toBe(true);
    const deanHits = (/** @type {string} */ q) => (searchDossier({ ...town, npcs: town.npcs.map((/** @type {any} */ n) => (n.name === HOLDER ? dean : n)) }, q, {}, {}).groups || []).flatMap((/** @type {any} */ g) => g.objects || []).filter((/** @type {any} */ o) => o.type === 'npc' && (o.names || []).includes(HOLDER));
    expect(deanHits('senior priestess').length, 'the dossier search: by her printed title-role').toBeGreaterThanOrEqual(1);
    expect(deanHits('the dean').length, 'the dossier search: by the stored word').toBeGreaterThanOrEqual(1);
  }, 600_000);
});
