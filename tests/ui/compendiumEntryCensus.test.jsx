/**
 * @vitest-environment jsdom
 *
 * THE COMPENDIUM'S ENTRY CENSUS (SITE-PAGE COMPENDIUM, part 0; the roadmap's 4.E2 guard: "all 289
 * reachable from their section before and after"). Written FIRST, on the base, before any change to
 * the Compendium's layout.
 *
 * By execution: the hub is rendered and its section links read; each section page is rendered from
 * its own address; an entry of the search index (COMPENDIUM_INDEX) is REACHABLE when its section is
 * linked from the hub AND its anchor stands in that section page's DOM AND its own address
 * (/compendium/<id>) opens that section. The list of reachable entries, by id and name, is pinned in
 * compendiumEntryCensus.base.json beside this file, as the base counted it: the tip must reach the
 * same entries, entry for entry. Re-recording it is not this test's to do (CENSUS_RECORD=1 prints
 * the list; it never writes the pin).
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
// RE-AIMED (CURES AFTER 16, item (32)): the Compendium's Operations section is hidden as the build stands
// (lib/compendiumOperationsGate.js compendiumOperationsShown; its HIDDEN branch is held by tests/ui/compendiumOperationsHidden.test.jsx).
// This file reads the section drawn: the build's switch is set on before the modules load (the search index is built at
// load), and again before each case where the file clears its stubs; every assertion is as it was.
// The Calamity section is hidden in the same way since 2026-12-25 (compendiumCalamityShown): it is read here drawn, by the same switch.
vi.hoisted(() => { vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); vi.stubEnv('VITE_COMPENDIUM_CALAMITY_SHOWN', 'true'); });
import { render, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// THE CUSTOM CONTENT SWITCH (src/lib/launchGate.js customContentShown; the owner, 2026-12-19: "Hide the custom content
// button and page"): this file holds what is drawn when the build shows that page, its assertions as they were; the hidden
// branch is held by tests/ui/compendiumCustomHidden.test.jsx and tests/components/eventComposerAuthorDeityHidden.test.jsx.
beforeEach(() => { vi.stubEnv('VITE_CUSTOM_CONTENT_SHOWN', 'true'); vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); vi.stubEnv('VITE_COMPENDIUM_CALAMITY_SHOWN', 'true'); });
afterEach(() => { vi.unstubAllEnvs(); });

const storeState = {
  getCustomContentCount: () => 0,
  customContent: { institutions: [], services: [], resources: [], stressors: [], tradeGoods: [], deities: [], factions: [], supplyChains: [] },
  addCustomItem: vi.fn(), updateCustomItem: vi.fn(), deleteCustomItem: vi.fn(),
  canUseCustomContent: () => true,
  auth: { tier: 'premium' },
  customContentLoading: false, customContentError: null,
  loadCustomContentFromCloud: vi.fn(),
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

const { default: CompendiumPanel } = await import('../../src/components/CompendiumPanel.jsx');
const { COMPENDIUM_INDEX } = await import('../../src/domain/compendium/searchIndex.js');
const { sectionSlugForTab } = await import('../../src/lib/compendiumSections.js');
const { distinctInstitutions, institutionAnchor } = await import('../../src/components/compendium/institutionSearchEntries.js');

const { DOOR_OPERATIONS, operationShown } = await import('../../src/lib/underDevelopmentOperations.js');
const { landingOf } = await import('../../src/components/compendium/CompendiumRoll.jsx');
const { slug } = await import('../../src/components/compendium/registrySlug.js');

const here = dirname(fileURLToPath(import.meta.url));
const BASE = JSON.parse(readFileSync(join(here, 'compendiumEntryCensus.base.json'), 'utf8'));
// WHILE A DOOR IS SHUT ITS OPERATIONS DO NOT PRINT IN THE COMPENDIUM (the nineteenth chair's N-122 point 5 (b), on the
// join since this lane's base; lib/underDevelopmentOperations.js). The page must reach the base's entries and anchors
// EXCEPT those a shut door withholds, read by the doors' one record: no more, no fewer (SITE-PAGE COMPENDIUM 11's merge).
const SHUT = new Set(Object.values(DOOR_OPERATIONS).flat().filter((op) => !operationShown(op)).map((op) => `op-${slug(op)}`));
// An entry's name the join reworded by ruling since this lane's base (the words a visitor reads are the newer ruling's),
// by id: the census still holds every entry by id, section and name.
const RENAMED = Object.freeze({ 'op-generatesettlement': 'Forge a settlement', 'route-mountain-pass': 'Mountain pass',
  'rel-trade-partner': 'Trade partner', 'rel-cold-war': 'Cold war', 'ladder-pantheon-rank': 'A god’s rank',
  // rows 1319 to 1345: the systems under the names the Realm's rules give them
  'system-doctrine': 'Supply-line war', 'system-upswing': 'Recovery and boom', 'system-resources': 'Resource discovery',
  'system-generosity': 'Aid and generosity', 'system-peace': 'Causes of war and peace', 'system-navy': 'Sea lanes',
  'system-convergence': 'Intervention', 'system-lifecycle': 'New and lost steadings', 'system-distancepricednews': 'News and distance',
  'system-spatialconsequence': 'Where harm falls', 'system-provenance': 'Causes on record', 'system-urbanfabric': 'Quarters with a past',
  'system-npcgrowth': 'People who change', 'system-npcladder': 'Rivals for rank', 'system-traditions': 'Feasts and customs',
  'system-roads': 'Travellers on the roads' });
// Entries the second pass takes off the pages (rows 1321, 1358), and those it writes under another address or adds
// (rows 1364, 1372, 1374), each where it stands in the index.
const GONE = new Set(['arcane-magic-suppression', 'arcane-arcane-criminal-ecosystem', 'arcane-religion-governance',
  'arcane-magic-faith-unified', 'system-corruption', 'system-infostatecraft', 'xset-cross-settlement-conflicts',
  'xset-bidirectional-cascade', 'xset-delink-cleanup',
  // the store takes and undoes no snapshot any more: a settlement's versions stand on the server (Versions, 266)
  'op-recordsnapshot', 'op-reverttosnapshot',
  // the account's file is gone, and the four operations that read it (2026-12-25)
  'op-importaccountdata', 'op-executeimportreconciliationdraft', 'op-importcustomcontentarchive', 'op-createimportedcampaign']);
const row = (id, term, section) => ({ id, term, section });
const REPLACED = Object.freeze({
  'arcane-magic-as-economic-buffer': [row('arcane-what-magic-can-make-up-for', 'What magic can make up for', 'magic-and-religion')],
  'xset-npc-contacts': [row('xset-contacts', 'Contacts', 'neighbours'), row('xset-conflicts', 'Conflicts', 'neighbours'),
    row('xset-renaming', 'Renaming', 'neighbours'), row('xset-ending-a-link', 'Ending a link', 'neighbours')],
  // the wording pass of 2026-12-25: seven turns under their plain names.
  // The chair, the same day: each keeps its old address (catalogData.js, `address`), so an old link still opens it
  'turn-crime-fills-the-vacuum': [row('turn-crime-fills-the-vacuum', 'Crime in charge', 'powers')],
  'turn-crusader-synthesis': [row('turn-crusader-synthesis', 'Faith and arms', 'powers')],
  'turn-magic-fills-the-void': [row('turn-magic-fills-the-void', 'Mages in place of priests', 'powers')],
  'turn-magic-militarized': [row('turn-magic-militarized', 'Mages under orders', 'powers')],
  'turn-merchant-criminal-blur': [row('turn-merchant-criminal-blur', 'Merchant crime', 'powers')],
  'turn-secular-brutalism': [row('turn-secular-brutalism', 'Rule by force', 'powers')],
  'turn-theocratic-economy': [row('turn-theocratic-economy', 'Temple economy', 'powers')],
});
const ADDED_AFTER = Object.freeze({ 'rel-neutral': [row('rel-vassal', 'Vassal', 'neighbours'), row('rel-criminal-network', 'Criminal network', 'neighbours')] });
const kept = BASE.entries.filter((e) => !SHUT.has(e.id));
const PIN = {
  entries: kept.flatMap((e) => (GONE.has(e.id) ? [] : REPLACED[e.id] || [RENAMED[e.id] ? { ...e, term: RENAMED[e.id] } : e, ...(ADDED_AFTER[e.id] || [])])),
  anchors: Object.fromEntries(Object.entries(BASE.anchors).map(([page, ids]) => [page, ids.filter((id) => !SHUT.has(id) && !GONE.has(id))])),
};
// THE ONE LIST (second pass, rows 1249 to 1251): what stood twice, or under a name no page prints, left, and the three crises took the
// address of their own stored kind. Every other entry of the base is still reached by its id, on its own section, under the name its
// page prints now (tests/ui/compendiumOneList.test.jsx reads the names).
const ONE_LIST_GONE = new Set(['econ-prosperity-tiers', 'econ-priority-sliders', 'econ-supply-chains', 'econ-coherence-check',
  'living-advance-time', 'living-the-self-ending-war', 'living-the-living-pantheon', 'living-the-chronicle',
  'stress-plague', 'stress-siege', 'stress-political-fracture']);
PIN.entries = PIN.entries.filter((e) => !ONE_LIST_GONE.has(e.id));
PIN.count = PIN.entries.length;

afterEach(cleanup);

function hubSectionSlugs() {
  const { container } = render(<CompendiumPanel standalone />);
  const slugs = [...container.querySelectorAll('a[href^="/compendium/"]')]
    .map((a) => a.getAttribute('href').replace(/^\/compendium\//, '').split(/[#?]/)[0]);
  cleanup();
  return new Set(slugs);
}

function idsOfSection(slug) {
  const { container } = render(<CompendiumPanel standalone routeSection={slug} />);
  const ids = new Set([...container.querySelectorAll('[id]')].map((el) => el.id));
  // an entry whose row carries no id is reached by its name (CompendiumRoll.jsx `landingOf`)
  const landings = new Set(COMPENDIUM_INDEX.filter((e) => sectionSlugForTab(e.tab) === slug && landingOf(e.anchor)).map((e) => e.anchor));
  cleanup();
  return { ids, landings };
}

function entryOpensSection(entry) {
  const { container } = render(<CompendiumPanel standalone routeEntry={entry.id} />);
  const found = container.contains(landingOf(entry.anchor));
  cleanup();
  return found;
}

/** The census, by execution: every reachable entry, in the index's order, as { id, term, section }. */
export function census() {
  const linked = hubSectionSlugs();
  const idsBySlug = new Map();
  const out = [];
  for (const e of COMPENDIUM_INDEX) {
    const slug = sectionSlugForTab(e.tab);
    if (!slug || !linked.has(slug)) continue;
    if (!idsBySlug.has(slug)) idsBySlug.set(slug, idsOfSection(slug));
    if (!idsBySlug.get(slug).landings.has(e.anchor)) continue;
    if (!entryOpensSection(e)) continue;
    out.push({ id: e.id, term: e.term, section: slug });
  }
  // The institutions: no address of their own (institutionSearchEntries.js), each an anchored row of
  // the Institutions section, reached from the hub's Institutions tile and from the global search.
  if (linked.has('institutions')) {
    const { ids } = idsOfSection('institutions');
    for (const inst of distinctInstitutions()) {
      const anchor = institutionAnchor(inst.name);
      if (ids.has(anchor)) out.push({ id: anchor, term: inst.name, section: 'institutions' });
    }
  }
  return out;
}

/** Every element id on the hub and on each section page the hub links (table (c): every anchor that resolves today). */
export function anchors() {
  const out = {};
  const { container } = render(<CompendiumPanel standalone />);
  out.hub = [...new Set([...container.querySelectorAll('[id]')].map((el) => el.id))].sort();
  cleanup();
  for (const slug of [...hubSectionSlugs()].sort()) out[slug] = [...idsOfSection(slug).ids].sort();
  return out;
}

describe('the Compendium entry census (every entry reachable from the hub, entry for entry)', () => {
  it('reaches the same entries as the base, by id and name, in the same sections', () => {
    const got = census();
    if (process.env.CENSUS_RECORD === '1') console.log(JSON.stringify({ count: got.length, entries: got }, null, 1));
    // Each withheld operation was a base entry, so the door takes out exactly its own and nothing else.
    expect(BASE.count - kept.length).toBe(SHUT.size);
    expect(got.length).toBeGreaterThan(PIN.count);
    const section = new Map(got.map((e) => [e.id, e.section]));
    expect(PIN.entries.filter((e) => section.get(e.id) !== e.section)).toEqual([]);
    // Each entry the later rows rename, replace or add prints the term they give it.
    const term = new Map(got.map((e) => [e.id, e.term]));
    const worded = new Set([...Object.keys(RENAMED), ...[...Object.values(REPLACED), ...Object.values(ADDED_AFTER)].flat().map((e) => e.id)]);
    expect(PIN.entries.filter((e) => worded.has(e.id) && term.get(e.id) !== e.term)).toEqual([]);
    expect(got.filter((e) => GONE.has(e.id) || ONE_LIST_GONE.has(e.id))).toEqual([]);
    expect(got.length).toBe(COMPENDIUM_INDEX.length + distinctInstitutions().length);
  }, 120_000);
  it('keeps every element id of the hub and of each section page (no anchor lost)', () => {
    const got = anchors();
    if (process.env.CENSUS_RECORD === '1') console.log('ANCHORS' + JSON.stringify(got));
    for (const [page, ids] of Object.entries(PIN.anchors)) {
      const have = new Set(got[page] || []);
      expect({ page, missing: ids.filter((id) => !have.has(id)) }).toEqual({ page, missing: [] });
    }
  }, 120_000);
});
