/** @vitest-environment jsdom */
/**
 * THE RESULTS WITHOUT BOXES, THE READERS' GUARANTEE (the owner's word of about 02:08 UTC on 2026-12-20, "Also it's showing
 * boxed cards for search results which is against the brand of the dossier"; the twenty-fourth chair's ruling (SB), its
 * point (c)): A RESULT IS DRAWN EXACTLY AS ITS OWN PAGE DRAWS THAT THING, so for each kind and each of the three readers (the
 * maker, a gallery visitor, the maker's player view) a result prints nothing that the page's own entry does not print for
 * that reader. On born towns, kind by kind and reader by reader: every result of the kind prints, letter for letter, what
 * one of the page's own entries prints there. A service is compared with the row the Services page's own search draws for
 * the same words (the form the result takes); the other kinds with the page's entries as the page opens. Each kind and
 * reader carries its presence control (results found, and the page drawing entries).
 * (SB1): services, neighbours, ties, conflicts, resource chains. (SP): the powers, each result against the Power page's own
 * rows (PowerTab.jsx :: PowerRow, the roster) for that reader, so a found power prints no share, number, member or word the
 * roster does not print for that reader. (SB2): the houses (InstitutionsTab.jsx :: House) and the people (NPCsTab.jsx ::
 * Person), each result against its page's own entries for that reader.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { galleryPayloadFor } from '../../src/domain/display/galleryVeil.js';
import { recordWithRoleTitlesFollowed } from '../../src/domain/display/publicSafe.js';
import { useStore } from '../../src/store/index.js';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { RelationshipsTab, relationshipsEntriesOf } from '../../src/components/new/tabs/RelationshipsTab.jsx';
import { ResourcesTab } from '../../src/components/new/tabs/ResourcesTab.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { InstitutionsTab } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { NPCsTab } from '../../src/components/new/tabs/NPCsTab.jsx';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';
import { enumerateDossierObjects, rankDossierObjects } from '../../src/domain/dossier/dossierSearch.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { buildNeighbourBackLink } from '../../src/domain/relationships/neighbourBackLink.js';
import { governingFactionOf, nameOf } from '../../src/domain/rulingPower.js';
import { resourceDisplayName } from '../../src/domain/display/resourceDisplayName.js';
import { plainGoodName } from '../../src/domain/display/tradeListDisplay.js';

/** A born town linked to another born town as the app links a neighbour on save (neighbourBackLink.js), so it holds one. */
const linked = (town, other) => {
  const entry = { id: 'search-page-1', name: town.name, tier: town.tier, settlement: { ...town, neighborRelationship: { name: other.name, tier: other.tier, relationshipType: 'trade_partner' } } };
  return buildNeighbourBackLink(entry, [{ id: 'search-page-2', name: other.name, tier: other.tier, settlement: other }])?.settlement || town;
};
/**
 * The same town with its seat empty and a tie on the seat's keeper (as liveCardReadsItsPage.test.jsx makes one), where the
 * maker's page and a reader's print the keeper's part of a tie differently: the plant's witness.
 */
const withEmptySeat = (town) => {
  const gov = governingFactionOf(town);
  const power = gov ? nameOf(gov) : null;
  const keeper = (town.npcs || []).find((n) => (n.memberships || []).some((m) => m?.power === power && m?.rank === 1));
  const tie = (town.relationships || [])[0];
  if (!gov || !keeper || !tie) return null;
  const ps = town.powerStructure || {};
  return {
    ...town,
    relationships: town.relationships.map((r) => (r === tie ? { ...r, from: keeper.id, npc1Name: keeper.name } : r)),
    powerStructure: { ...ps, factions: (ps.factions || []).map((f) => (f === gov ? { ...f, modifiers: [...(f.modifiers || []), 'vacant'] } : f)) },
  };
};
/**
 * (SP) The same town with one power, not the ruling one, filed under a kind the veil classes as veiled, where the maker's
 * page and a reader's print that power's roster row differently: the power's plant's witness.
 */
const withVeiledPower = (town) => {
  const gov = governingFactionOf(town);
  const ps = town.powerStructure || {};
  const other = (ps.factions || []).find((f) => f !== gov && typeof f?.faction === 'string');
  if (!other) return null;
  return { ...town, powerStructure: { ...ps, factions: ps.factions.map((f) => (f === other ? { ...f, category: 'criminal' } : f)) } };
};
const born = (plan, seed) => {
  const row = TOWNS.find((t) => t.plan === plan && t.seed === seed);
  const town = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
  return withPublicProse(town, composePublicProse(town));
};

/** The three readers, each with the record the dossier hands its pages (OutputContainer :: activeSettlement). */
const READERS = {
  'the maker': (t) => ({ record: t, publicDossier: false, playerView: false }),
  'a gallery visitor': (t) => ({ record: galleryPayloadFor(t), publicDossier: true, playerView: false }),
  "the maker's player view": (t) => ({ record: recordWithRoleTitlesFollowed(t), publicDossier: false, playerView: true }),
};
const TOWN_ROWS = [['C', 'dp-town-36', 'C', 'dp-town-0'], ['V', 'dp-city-104', 'C', 'dp-city-1'], ['C', 'dp-village-0', 'C', 'dp-thorp-2']];
const TABS = [{ id: 'services', label: 'Services' }, { id: 'relationships', label: 'Relationships' }, { id: 'resources', label: 'Resources' }, { id: 'power', label: 'Power' }, { id: 'institutions', label: 'Institutions' }, { id: 'npcs', label: 'People' }];
const STORE_EMPTY = { settlement: null, savedSettlements: [], campaigns: [], editMode: false };
const texts = (root, selector) => [...root.querySelectorAll(selector)].map((el) => el.textContent);

/** What a result of each kind prints, for a reader, and the queries that find them. */
function resultsOf(f, queries, kind) {
  const out = [];
  for (const q of queries) {
    const { container, unmount } = render(<DossierSearchResults settlement={f.record} query={q} tabs={TABS} publicDossier={f.publicDossier} playerView={f.playerView} onOpenTab={() => {}} />);
    out.push(...texts(container, `[data-search-object="${kind}"]`));
    unmount();
  }
  return out;
}

const KINDS = {
  service: {
    queries: (rec) => Object.values(rec.availableServices || {}).flat().map((s) => (typeof s === 'string' ? s : s?.name)).filter(Boolean).slice(0, 6),
    // the page's own search for each found service's own stored name: the rows the page draws for a found service (the
    // dossier's search also finds by common words, which the page's own search does not read)
    page: (f, queries) => {
      const view = f.publicDossier ? f.record : printRecordOf(f.record, { audience: 'owner' });
      const enumeration = enumerateDossierObjects(view, { publicDossier: f.publicDossier, playerView: f.playerView }, { customTraditions: [] });
      const names = new Set();
      for (const q of queries) for (const g of rankDossierObjects(enumeration, q, { tabs: TABS.map((t) => t.id) }).groups) {
        for (const o of g.objects) if (o.type === 'service') names.add(typeof o.raw === 'string' ? o.raw : o.raw?.name);
      }
      const out = [];
      for (const q of names) {
        const { container, unmount } = render(<ServicesTab services={f.record.availableServices} settlement={f.record} narrativeNote={null} publicDossier={f.publicDossier} playerView={f.playerView} />);
        const field = container.querySelector('input[aria-label="Search services"]');
        if (field) act(() => { fireEvent.change(field, { target: { value: q } }); });
        out.push(...texts(container, '[data-testid="service-row"]'));
        unmount();
      }
      return out;
    },
  },
  neighbour: {
    queries: (rec) => relationshipsEntriesOf(rec).lists.neighbours.map((n) => n?.neighbourName || n?.name).filter(Boolean).slice(0, 4),
    page: (f) => { const { container, unmount } = render(<RelationshipsTab settlement={f.record} playerView={f.playerView} publicDossier={f.publicDossier} />); const t = texts(container, '.lk-relationships-neighbour'); unmount(); return t; },
  },
  tie: {
    queries: (rec) => (rec.relationships || []).map((r) => r?.npc1Name).filter(Boolean).slice(0, 4),
    page: (f) => { const { container, unmount } = render(<RelationshipsTab settlement={f.record} playerView={f.playerView} publicDossier={f.publicDossier} />); const t = texts(container, '.lk-relationships-tie'); unmount(); return t; },
  },
  conflict: {
    queries: (rec) => (rec.conflicts || []).map((c) => c?.parties?.[0]).filter((p) => typeof p === 'string' && p).slice(0, 4),
    page: (f) => { const { container, unmount } = render(<RelationshipsTab settlement={f.record} playerView={f.playerView} publicDossier={f.publicDossier} />); const t = texts(container, '.lk-relationships-conflict'); unmount(); return t; },
  },
  // (SP): a power is found by its name; the page's own rows are the roster's (each row, or a power served by its name alone)
  power: {
    type: 'faction',
    queries: (rec) => (rec.powerStructure?.factions || []).map((p) => p?.faction || p?.name).filter((n) => typeof n === 'string' && n).slice(0, 4),
    page: (f) => { const { container, unmount } = render(<PowerTab powerStructure={f.record.powerStructure} settlement={f.record} narrativeNote={null} publicDossier={f.publicDossier} playerView={f.playerView} />); const fold = container.querySelector('#power-roster')?.closest('.lk-secfold'); const t = fold ? texts(fold, '.lk-secfold__body > *') : []; unmount(); return t; },
  },
  // (SB2): a house found by its name, against the page's houses (the roll and the fabric's roll)
  house: {
    type: 'institution',
    queries: (rec) => (rec.institutions || []).map((i) => i?.name).filter((n) => typeof n === 'string' && n).slice(0, 4),
    page: (f) => { const { container, unmount } = render(<InstitutionsTab settlement={f.record} publicDossier={f.publicDossier} playerView={f.playerView} />); const t = texts(container, '.lk-houses-at'); unmount(); return t; },
  },
  // (SB2): a person found by name, against the page's people
  person: {
    type: 'npc',
    queries: (rec) => (rec.npcs || []).map((n) => n?.name).filter((n) => typeof n === 'string' && n).slice(0, 4),
    page: (f) => { const { container, unmount } = render(<NPCsTab npcs={f.record.npcs} settlement={f.record} narrativeNote={null} publicDossier={f.publicDossier} playerView={f.playerView} />); const t = texts(container, '.lk-people-person'); unmount(); return t; },
  },
  resource: {
    queries: (rec) => {
      const ex = rec.resourceAnalysis?.exploitation || {};
      return [...(ex.unexploited || []), ...(ex.partiallyExploited || []), ...(ex.fullyExploited || [])]
        .map((c) => plainGoodName(resourceDisplayName(c?.rawResource))).filter(Boolean).slice(0, 4);
    },
    page: (f) => { const { container, unmount } = render(<ResourcesTab settlement={f.record} narrativeNote={null} publicDossier={f.publicDossier} playerView={f.playerView} />); const fold = container.querySelector('#resources-exploitation')?.closest('.lk-secfold'); const t = fold ? texts(fold, '.lk-secfold__body > .lk-entry') : []; unmount(); return t; },
  },
};

afterEach(() => { cleanup(); act(() => { useStore.setState(STORE_EMPTY); }); });

describe('a result prints nothing its page\'s own entry does not print, kind by kind and reader by reader', () => {
  /** @type {Array<{ label: string, town: any }>} */ const CASES = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    act(() => { useStore.setState(STORE_EMPTY); });
    for (const [p, s, op, os] of TOWN_ROWS) CASES.push({ label: `${p}:${s}`, town: linked(born(p, s), born(op, os)) });
    const seat = withEmptySeat(CASES[0].town);
    if (seat) CASES.push({ label: `${CASES[0].label}, its seat empty`, town: seat });
    const veiled = withVeiledPower(CASES[0].town);
    if (veiled) CASES.push({ label: `${CASES[0].label}, a power veiled`, town: veiled });
  }, 240000);

  for (const [kind, k] of Object.entries(KINDS)) {
    for (const [reader, face] of Object.entries(READERS)) {
      test(`${kind}, for ${reader}`, () => {
        let found = 0;
        let drawn = 0;
        for (const c of CASES) {
          const f = face(c.town);
          const queries = k.queries(f.record);
          const results = queries.length ? resultsOf(f, queries, k.type || kind) : [];
          const page = new Set(k.page(f, queries));
          drawn += page.size;
          for (const text of results) expect(page.has(text), `${c.label}: a ${kind} result printed what no entry of its page prints:\n${text}`).toBe(true);
          found += results.length;
        }
        // NOT VACUOUS: where the page draws the kind for this reader, the search finds it; where it draws none, none is found
        expect(found > 0, `some ${kind} found for ${reader} (the page drew ${drawn})`).toBe(drawn > 0);
        if (reader === 'the maker') expect(drawn, `NOT VACUOUS: the towns hold some ${kind} the maker's page draws`).toBeGreaterThan(0);
        if (kind === 'tie') expect(CASES.some((c) => /seat empty/.test(c.label)), 'the plant\'s witness: a town with its seat empty').toBe(true);
        if (kind === 'power') expect(CASES.some((c) => /a power veiled/.test(c.label)), 'the plant\'s witness: a town with a power veiled').toBe(true);
      }, 240000);
    }
  }
});
