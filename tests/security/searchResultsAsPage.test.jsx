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
import { ServicesTab, Service, serviceEntriesOf } from '../../src/components/new/tabs/ServicesTab.jsx';
import { Ts } from '../../src/components/new/tabConstants.js';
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
import { nameOnlyCardsOf, nameOnlyOf } from '../../src/domain/display/nameOnlyCard.js';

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
/**
 * (S0) The same town with powers, not the ruling one, stamped hidden as the stress infiltrator stamps one (a party to a
 * conflict, and one whose name a service's line holds), so the copy the search searches for a reader carries none of their
 * words: the witness for the kinds whose entries name a power.
 */
const withHiddenPower = (town) => {
  const gov = governingFactionOf(town);
  const ps = town.powerStructure || {};
  const parties = new Set((town.conflicts || []).flatMap((c) => c?.parties || []).map(String));
  const services = JSON.stringify(town.availableServices || {}).toLowerCase();
  const rows = (ps.factions || []).filter((f) => f !== gov && typeof f?.faction === 'string');
  const hidden = new Set([rows.find((f) => parties.has(f.faction)) || rows[0], rows.find((f) => services.includes(f.faction.toLowerCase()))].filter(Boolean));
  if (!hidden.size) return null;
  return { ...town, powerStructure: { ...ps, factions: ps.factions.map((f) => (hidden.has(f) ? { ...f, hidden: true } : f)) } };
};
/**
 * (S0) A town with powers hidden whose maker's own words name a hidden power where a conflict's stakes and a person's role
 * are printed (a maker writes such words; the projection masks a hidden power's name in every text it serves), on a conflict
 * between two powers not hidden and on a tie whose two people the projection does not withhold: the witness for the tie and
 * the conflict, whose entries otherwise differ only where the projection withholds the thing whole.
 */
const withHiddenPowerNamed = (town) => {
  const hiddenTown = withHiddenPower(town);
  const hidden = hiddenTown && hiddenTown.powerStructure.factions.find((f) => f?.hidden === true);
  if (!hidden) return null;
  const name = hidden.faction;
  const hiddenNames = new Set(hiddenTown.powerStructure.factions.filter((f) => f?.hidden === true).map((f) => f.faction));
  const conflict = (hiddenTown.conflicts || []).find((c) => (c?.parties || []).every((p) => !hiddenNames.has(String(p))));
  const tie = (hiddenTown.relationships || []).find((r) => r?.from && r?.to);
  if (!conflict || !tie) return null;
  return {
    ...hiddenTown,
    conflicts: hiddenTown.conflicts.map((c) => (c === conflict ? { ...c, stakes: `What ${name} will pay` } : c)),
    npcs: (hiddenTown.npcs || []).map((n) => (n?.id === tie.from ? { ...n, role: `${name} agent` } : n)),
    relationships: hiddenTown.relationships.map((r) => (r === tie ? { ...r, npc1Role: `${name} agent` } : r)),
  };
};
/**
 * (S2) The same town with its first houses' descriptions empty, where the maker's page and a reader's print those houses'
 * entries differently (the maker's page prints the house's identity line where it has no description; a reader's prints
 * none): the house's plant's witness.
 */
const withHousesUndescribed = (town) => {
  const houses = (town.institutions || []).slice(0, 4);
  if (!houses.length) return null;
  return { ...town, institutions: town.institutions.map((i) => (houses.includes(i) ? { ...i, desc: '' } : i)) };
};
const born = (plan, seed) => {
  const row = TOWNS.find((t) => t.plan === plan && t.seed === seed);
  const town = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
  return withPublicProse(town, composePublicProse(town));
};

/**
 * The copy the search searches for a reader (DossierSearchResults :: enumeration): where the search projects (the player flag),
 * the settlement `enumerateDossierObjects` returns for it, never the record the results were handed.
 */
const searchedCopyOf = (record, publicDossier, playerView) => enumerateDossierObjects(
  publicDossier ? record : printRecordOf(record, { audience: 'owner' }), { publicDossier, playerView }, { customTraditions: [] }).settlement;
/**
 * The four readers: `record` is what the results are handed (OutputContainer :: activeSettlement), `page` what the page they
 * are compared with is handed. A RESULT IS ITS PAGE'S OWN ENTRY, COMPUTED FROM THE COPY THE SEARCH SEARCHED: the third reader
 * hands the results a whole record with the player flag and the page the copy the search searches for it, so a result there
 * prints nothing the search's own projection withholds; the fourth is a shared page as the Gallery mounts it (both flags).
 */
const READERS = {
  'the maker': (t) => ({ record: t, page: t, publicDossier: false, playerView: false }),
  'a gallery visitor': (t) => { const r = galleryPayloadFor(t); return { record: r, page: r, publicDossier: true, playerView: false }; },
  'a page handed a whole record with the player flag': (t) => {
    const r = recordWithRoleTitlesFollowed(t);
    return { record: r, page: searchedCopyOf(r, false, true), publicDossier: false, playerView: true };
  },
  'a shared page as the Gallery mounts it': (t) => {
    const r = recordWithRoleTitlesFollowed(galleryPayloadFor(t));
    return { record: r, page: r, publicDossier: true, playerView: true };
  },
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
    // (S5 C) every group's rest drawn by its press, so the guarantee holds for the rest as for the first twelve
    for (const more of [...container.querySelectorAll('.lk-chrome-more button, .lk-chrome-more [role="button"]')]) act(() => { fireEvent.click(more); });
    out.push(...texts(container, `[data-search-object="${kind}"]`));
    unmount();
  }
  return out;
}

/** The services the dossier's search finds for the queries, by their own stored names (the index, to learn which were found). */
function foundServiceNames(f, queries) {
  const view = f.publicDossier ? f.record : printRecordOf(f.record, { audience: 'owner' });
  const enumeration = enumerateDossierObjects(view, { publicDossier: f.publicDossier, playerView: f.playerView }, { customTraditions: [] });
  const names = new Set();
  for (const q of queries) for (const g of rankDossierObjects(enumeration, q, { tabs: TABS.map((t) => t.id) }).groups) {
    for (const o of g.objects) if (o.type === 'service') names.add(typeof o.raw === 'string' ? o.raw : o.raw?.name);
  }
  return names;
}
/**
 * (S5 (D), the chair's ruling of 10:03 UTC on 2026-12-20) THE SERVICES PAGE'S OWN ROWS, FOR THE WORDS: the rows the page lists
 * for the reader's page copy (`serviceEntriesOf` on `f.page`, never the record), matched by the rule the page's field used
 * (a row's name, description and house, lower case, anywhere), each drawn by the page's own `Service` piece with what the
 * page's search view handed it. Built without the search's results and without their renderers.
 */
function pageServiceRows(f, names) {
  const { b, sets } = serviceEntriesOf(f.page, f.publicDossier || f.playerView ? 'player' : 'owner');
  if (!b) return [];
  const out = [];
  for (const name of names) {
    const q = String(name).trim().toLowerCase();
    for (const r of b.allServices.filter((s) => s.text.includes(q))) {
      const { container, unmount } = render(<Service svc={b.shown(r.svc)} isCriminal={r.cat === 'criminal'} sets={sets} settlement={f.page} impactShown={false} audience={f.publicDossier ? 'reader' : 'owner'} kind={Ts[r.cat]?.label} />);
      out.push(...texts(container, '[data-testid="service-row"]'));
      unmount();
    }
  }
  return out;
}

const KINDS = {
  service: {
    cap: 6,
    names: (rec) => Object.values(rec.availableServices || {}).flat().map((s) => (typeof s === 'string' ? s : s?.name)).filter(Boolean),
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
        const { container, unmount } = render(<ServicesTab services={f.page.availableServices} settlement={f.page} narrativeNote={null} publicDossier={f.publicDossier} playerView={f.playerView} />);
        const field = container.querySelector('input[aria-label="Search services"]');
        if (field) act(() => { fireEvent.change(field, { target: { value: q } }); });
        out.push(...texts(container, '[data-testid="service-row"]'));
        unmount();
      }
      return out;
    },
    // every row the page draws, unsearched (the probes and the witness read the page whole)
    whole: (f) => { const { container, unmount } = render(<ServicesTab services={f.page.availableServices} settlement={f.page} narrativeNote={null} publicDossier={f.publicDossier} playerView={f.playerView} />); const t = texts(container, '[data-testid="service-row"]'); unmount(); return t; },
  },
  neighbour: {
    cap: 4,
    names: (rec) => relationshipsEntriesOf(rec).lists.neighbours.map((n) => n?.neighbourName || n?.name).filter(Boolean),
    page: (f) => { const { container, unmount } = render(<RelationshipsTab settlement={f.page} playerView={f.playerView} publicDossier={f.publicDossier} />); const t = texts(container, '.lk-relationships-neighbour'); unmount(); return t; },
  },
  tie: {
    cap: 4,
    names: (rec) => (rec.relationships || []).map((r) => r?.npc1Name).filter(Boolean),
    witnessNames: (rec) => (rec.relationships || []).flatMap((r) => [r?.npc1Name, r?.npc2Name]).filter(Boolean),
    page: (f) => { const { container, unmount } = render(<RelationshipsTab settlement={f.page} playerView={f.playerView} publicDossier={f.publicDossier} />); const t = texts(container, '.lk-relationships-tie'); unmount(); return t; },
  },
  conflict: {
    cap: 4,
    names: (rec) => (rec.conflicts || []).map((c) => c?.parties?.[0]).filter((p) => typeof p === 'string' && p),
    witnessNames: (rec) => (rec.conflicts || []).flatMap((c) => c?.parties || []).filter((p) => typeof p === 'string' && p),
    page: (f) => { const { container, unmount } = render(<RelationshipsTab settlement={f.page} playerView={f.playerView} publicDossier={f.publicDossier} />); const t = texts(container, '.lk-relationships-conflict'); unmount(); return t; },
  },
  // (SP): a power is found by its name; the page's own rows are the roster's (each row, or a power served by its name alone)
  power: {
    type: 'faction',
    cap: 4,
    names: (rec) => (rec.powerStructure?.factions || []).map((p) => p?.faction || p?.name).filter((n) => typeof n === 'string' && n),
    page: (f) => { const { container, unmount } = render(<PowerTab powerStructure={f.page.powerStructure} settlement={f.page} narrativeNote={null} publicDossier={f.publicDossier} playerView={f.playerView} />); const fold = container.querySelector('#power-roster')?.closest('.lk-secfold'); const t = fold ? texts(fold, '.lk-secfold__body > *') : []; unmount(); return t; },
  },
  // (SB2): a house found by its name, against the page's houses (the roll and the fabric's roll)
  house: {
    type: 'institution',
    cap: 4,
    names: (rec) => (rec.institutions || []).map((i) => i?.name).filter((n) => typeof n === 'string' && n),
    page: (f) => { const { container, unmount } = render(<InstitutionsTab settlement={f.page} publicDossier={f.publicDossier} playerView={f.playerView} />); const t = texts(container, '.lk-houses-at'); unmount(); return t; },
  },
  // (SB2): a person found by name, against the page's people
  person: {
    type: 'npc',
    cap: 4,
    names: (rec) => (rec.npcs || []).map((n) => n?.name).filter((n) => typeof n === 'string' && n),
    page: (f) => { const { container, unmount } = render(<NPCsTab npcs={f.page.npcs} settlement={f.page} narrativeNote={null} publicDossier={f.publicDossier} playerView={f.playerView} />); const t = texts(container, '.lk-people-person'); unmount(); return t; },
  },
  resource: {
    cap: 4,
    names: (rec) => {
      const ex = rec.resourceAnalysis?.exploitation || {};
      return [...(ex.unexploited || []), ...(ex.partiallyExploited || []), ...(ex.fullyExploited || [])]
        .map((c) => plainGoodName(resourceDisplayName(c?.rawResource))).filter(Boolean);
    },
    page: (f) => { const { container, unmount } = render(<ResourcesTab settlement={f.page} narrativeNote={null} publicDossier={f.publicDossier} playerView={f.playerView} />); const fold = container.querySelector('#resources-exploitation')?.closest('.lk-secfold'); const t = fold ? texts(fold, '.lk-secfold__body > .lk-entry') : []; unmount(); return t; },
  },
};

/** Every entry of a kind its page draws, for the page's record (the page whole). */
const drawnOf = (k, f, names) => (k.whole ? k.whole(f) : k.page(f, names));
/**
 * THE PROBES: where the page is handed the copy the search searched rather than the record the results were handed, the
 * names of the kind that stand in an entry the page draws from the handed record and not from the searched copy (at most
 * six), so the queries reach the things a result drawn from the handed record would print differently.
 */
function probesOf(k, f) {
  if (f.page === f.record) return [];
  const names = [...new Set(k.names(f.record))];
  const searched = new Set(drawnOf(k, f, names));
  const differing = drawnOf(k, { ...f, page: f.record }, names).filter((text) => !searched.has(text));
  return names.filter((n) => differing.some((text) => text.includes(n))).slice(0, 6);
}
const queriesOf = (k, f) => [...new Set([...k.names(f.record).slice(0, k.cap), ...probesOf(k, f)])];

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
    for (const c of CASES.slice(0, TOWN_ROWS.length)) { const hidden = withHiddenPower(c.town); if (hidden) CASES.push({ label: `${c.label}, powers hidden`, town: hidden }); }
    // a town whose services name a power the town does not rule (its houses carry the power's name), that power hidden
    const named = withHiddenPower(linked(born('C', 'dp-city-1'), born('V', 'dp-city-104')));
    if (named) CASES.push({ label: 'C:dp-city-1, powers hidden', town: named });
    const undescribed = withHousesUndescribed(CASES[0].town);
    if (undescribed) CASES.push({ label: `${CASES[0].label}, houses undescribed`, town: undescribed });
    for (const c of CASES.slice(0, TOWN_ROWS.length)) { const words = withHiddenPowerNamed(c.town); if (words) CASES.push({ label: `${c.label}, a hidden power named in its words`, town: words }); }
  }, 240000);

  for (const [kind, k] of Object.entries(KINDS)) {
    for (const [reader, face] of Object.entries(READERS)) {
      test(`${kind}, for ${reader}`, () => {
        let found = 0;
        let drawn = 0;
        for (const c of CASES) {
          const f = face(c.town);
          const queries = queriesOf(k, f);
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
        if (kind === 'house') expect(CASES.some((c) => /houses undescribed/.test(c.label)), 'the plant\'s witness: a town with houses undescribed').toBe(true);
      }, 240000);
    }
  }

  // (S1) A PERSON SERVED BY THE NAME ALONE IS NOT LEFT OUT: where the People page draws a person by the name alone
  // (NameOnlyCard.jsx, an entry of the page's own set), that person's name finds it among the results, drawn by the same piece
  // with the same words.
  /** A reader's copy with its second person cut as the server's cut sends a closed card: by its name and its own id. */
  const cutOne = (f) => {
    const cut = (rec) => ({ ...rec, npcs: (rec.npcs || []).map((n, i) => (i === 1 && n?.name ? { id: n.id, name: n.name } : n)) });
    const record = cut(f.record);
    return { ...f, record, page: f.page === f.record ? record : searchedCopyOf(record, f.publicDossier, f.playerView) };
  };
  for (const reader of Object.keys(READERS).filter((r) => r !== 'the maker')) {
    test(`a person drawn by the name alone, for ${reader}`, () => {
      let seen = 0;
      for (const c of CASES) {
        const f = cutOne(READERS[reader](c.town));
        const onlyNames = nameOnlyCardsOf('npc', f.page.npcs).map((n) => nameOnlyOf('npc', n));
        for (const name of onlyNames.slice(0, 3)) {
          const results = resultsOf(f, [name], 'npc');
          expect(results, `${c.label}: "${name}", drawn by the name alone on its page, is drawn among the results`).toContain(name);
          const page = new Set(KINDS.person.page(f));
          for (const text of results) expect(page.has(text), `${c.label}: a person result printed what no entry of its page prints:\n${text}`).toBe(true);
          seen += 1;
        }
      }
      expect(seen, 'NOT VACUOUS: the towns hold a person a reader\'s page draws by the name alone').toBeGreaterThan(0);
    }, 240000);
  }

  // (S5 A) THE ROWS THE SERVICES PAGE DERIVES: for every reader, the search's index holds exactly the derived rows the page's
  // own function lists for the copy the search searched; each is found by its name and drawn as an entry of that copy's page,
  // and nothing drawn is an entry of the page's from any other copy. THE WITNESS: a town with the stored rows of a house that
  // bears a derived row taken out, where the maker's page and a reader's list the derived rows differently.
  /** The derived rows a page lists, by its own function, for a copy and an audience. */
  const derivedListed = (rec, audience) => Object.values(serviceEntriesOf(rec, audience).services || {}).flat().filter((r) => r?.derived === true);
  /** The same town with the stored rows of the first house that bears a derived row for the maker taken out. */
  const withBearerBare = (town) => {
    const bearer = derivedListed(town, 'owner').map((r) => r.institution).find(Boolean);
    if (!bearer) return null;
    const svc = town.availableServices || {};
    return { ...town, availableServices: Object.fromEntries(Object.entries(svc).map(([cat, list]) => [cat, (list || []).filter((r) => r?.institution !== bearer)])) };
  };
  for (const reader of Object.keys(READERS)) {
    test(`the rows the Services page derives, for ${reader}`, () => {
      let seen = 0;
      let witnessed = false;
      const towns = [...CASES.slice(0, TOWN_ROWS.length).map((c) => ({ label: c.label, town: c.town }))];
      const bare = withBearerBare(CASES[0].town);
      if (bare) towns.push({ label: `${CASES[0].label}, a bearer's own rows taken out`, town: bare });
      for (const c of towns) {
        const f = READERS[reader](c.town);
        const fs = searchedFace(f);
        const audience = f.publicDossier || f.playerView ? 'player' : 'owner';
        const listed = derivedListed(fs.page, audience);
        const enumeration = enumerateDossierObjects(f.publicDossier ? f.record : printRecordOf(f.record, { audience: 'owner' }), { publicDossier: f.publicDossier, playerView: f.playerView }, { customTraditions: [] });
        const indexed = enumeration.objects.filter((o) => o.type === 'service' && o.raw?.derived === true).map((o) => `${o.raw.name} @ ${o.raw.institution}`).sort();
        expect(indexed, `${c.label}: the index holds the derived rows the page lists for the searched copy`).toEqual(listed.map((r) => `${r.name} @ ${r.institution}`).sort());
        const owners = derivedListed(c.town, 'owner').filter((r) => !listed.some((l) => l.name === r.name && l.institution === r.institution));
        for (const row of [...listed.slice(0, 3), ...owners.slice(0, 2)]) {
          const results = resultsOf(f, [row.name], 'service');
          const page = new Set(KINDS.service.page(fs, [row.name])); // the searched copy's page, as its own search draws the row
          if (listed.includes(row)) expect(results.some((text) => text.includes(row.name)), `${c.label}: "${row.name}" is found and drawn`).toBe(true);
          for (const text of results) expect(page.has(text), `${c.label}: a service result is not an entry of the searched copy's page:\n${text}`).toBe(true);
          seen += 1;
        }
        if (owners.length && audience === 'player') witnessed = true;
      }
      expect(seen, 'NOT VACUOUS: the towns derive rows for this reader').toBeGreaterThan(0);
      if (reader !== 'the maker') expect(witnessed, 'the witness: a derived row the maker\'s page lists and this reader\'s does not').toBe(true);
    }, 240000);
  }

  // (S5 (D), the chair's ruling of 10:03 UTC on 2026-12-20) THE TWO SERVICE READERS ARE ONE: the page's own rows drawn by its
  // own piece (pageServiceRows) equal, letter for letter and in number, the rows the page's search view draws for the same
  // words, and every service result is one of them. And for the page whole: every impact sentence a service result prints,
  // and every category word beside one, the page whole prints for that reader.
  /** The Services page whole for a reader: its impact sentences and its categories' headings. */
  const servicesWhole = (f) => {
    const { container, unmount } = render(<ServicesTab services={f.page.availableServices} settlement={f.page} narrativeNote={null} publicDossier={f.publicDossier} playerView={f.playerView} />);
    for (const d of container.querySelectorAll('details')) d.open = true;
    const impacts = new Set(texts(container, '[data-testid="service-need-impact"]'));
    const heads = new Set([...container.querySelectorAll('[data-cat] .lk-secfold__summary')].map((el) => el.textContent.replace(/\s*\(\d+\).*$/s, '').trim().toLowerCase()));
    unmount();
    return { impacts, heads };
  };
  for (const reader of Object.keys(READERS)) {
    test(`the service reader by the page's own piece is the page's search view, for ${reader}`, () => {
      let rows = 0;
      let results = 0;
      for (const c of CASES) {
        const f = READERS[reader](c.town);
        const queries = queriesOf(KINDS.service, f);
        if (!queries.length) continue;
        const names = foundServiceNames(f, queries);
        const viaField = KINDS.service.page(f, queries);
        const viaPiece = pageServiceRows(f, names);
        expect(viaPiece, `${c.label}: the page's own piece draws the rows its search view drew, letter for letter and in number`).toEqual(viaField);
        rows += viaPiece.length;
        const pieces = new Set(viaPiece);
        const { impacts, heads } = servicesWhole(f);
        for (const q of queries) {
          const { container, unmount } = render(<DossierSearchResults settlement={f.record} query={q} tabs={TABS} publicDossier={f.publicDossier} playerView={f.playerView} onOpenTab={() => {}} />);
          for (const more of [...container.querySelectorAll('.lk-chrome-more button')]) act(() => { fireEvent.click(more); });
          for (const el of container.querySelectorAll('[data-search-object="service"]')) {
            for (const s of texts(el, '[data-testid="service-need-impact"]')) expect(impacts.has(s), `${c.label}: an impact sentence the page whole prints: ${s}`).toBe(true);
            for (const k of texts(el, '.lk-entry__key')) expect(heads.has(k.trim().toLowerCase()), `${c.label}: a category word the page whole heads: ${k}`).toBe(true);
            expect(pieces.has(el.textContent), `${c.label}: a service result is one of the page's own rows:\n${el.textContent}`).toBe(true);
            results += 1;
          }
          unmount();
        }
      }
      expect(rows, 'NOT VACUOUS: rows compared').toBeGreaterThan(0);
      expect(results, 'NOT VACUOUS: service results read').toBeGreaterThan(0);
    }, 240000);
  }

  // THE WITNESSES (S0): for each kind, a thing whose entry the page draws differently from the whole record and from the copy
  // the search searches for a page handed a whole record with the player flag. Its query, in that order: (i) FINDS the thing
  // in the searched copy; (ii) its result IS DRAWN; (iii) what is drawn is, word for word, the entry the page builds from the
  // searched copy; (iv) no entry drawn from the whole record and withheld from the searched copy stands among the results.
  // The same query holds (i) to (iv) for a shared page as the Gallery mounts it. A kind whose entries print alike from both
  // copies on every town here (WITHOUT_WITNESS) holds (i) to (iii) on its first thing, and that the copies print alike.
  const WITHOUT_WITNESS = new Set(['neighbour', 'resource']);
  const R3 = 'a page handed a whole record with the player flag';
  const R4 = 'a shared page as the Gallery mounts it';
  /** The searched copy of a reader, as the page it would be handed. */
  const searchedFace = (f) => ({ ...f, page: searchedCopyOf(f.record, f.publicDossier, f.playerView) });
  /** The kind's things in the searched copy, found by a query (the search's own enumeration and ranking). */
  const foundIn = (k, kind, f, q) => {
    const enumeration = enumerateDossierObjects(f.publicDossier ? f.record : printRecordOf(f.record, { audience: 'owner' }), { publicDossier: f.publicDossier, playerView: f.playerView }, { customTraditions: [] });
    return rankDossierObjects(enumeration, q, { tabs: TABS.map((t) => t.id) }).groups.flatMap((g) => g.objects).filter((o) => o.type === (k.type || kind)).length;
  };
  /** A town's witness of a kind for the third reader: a thing whose searched entry is not its whole entry, and the withheld. */
  const witnessOf = (k, town) => {
    const f = READERS[R3](town);
    const fromSearched = drawnOf(k, f, k.names(f.page));
    const fromWhole = drawnOf(k, { ...f, page: f.record }, k.names(f.record));
    const searched = new Set(fromSearched);
    const whole = new Set(fromWhole);
    const withheld = fromWhole.filter((text) => !searched.has(text));
    const names = [...new Set((k.witnessNames || k.names)(f.page))].sort((x, y) => y.length - x.length);
    for (const entry of fromSearched) {
      if (whole.has(entry)) continue;
      const q = names.find((n) => entry.includes(n));
      if (q) return { q, entry, withheld };
    }
    return { q: null, entry: null, withheld };
  };
  for (const [kind, k] of Object.entries(KINDS)) {
    for (const reader of [R3, R4]) {
      test(`the witness: ${kind}, for ${reader}`, () => {
        let held = 0;
        for (const c of CASES) {
          const w = witnessOf(k, c.town);
          if (WITHOUT_WITNESS.has(kind)) {
            expect(w.withheld, `${c.label}: a ${kind}'s entries print alike from both copies`).toEqual([]);
            const f0 = READERS[reader](c.town);
            w.q = k.names(searchedFace(f0).page)[0] || null;
          }
          if (!w.q) continue;
          const f = READERS[reader](c.town);
          const fs = searchedFace(f);
          const found = foundIn(k, kind, f, w.q);
          expect(found, `(i) ${c.label}: "${w.q}" finds the ${kind} in the searched copy`).toBeGreaterThan(0);
          const results = resultsOf(f, [w.q], k.type || kind);
          expect(results.length, `(ii) ${c.label}: the ${kind} found by "${w.q}" is drawn`).toBeGreaterThan(0);
          const page = new Set(k.page(fs, [w.q]));
          for (const text of results) expect(page.has(text), `(iii) ${c.label}: a ${kind} result is not the searched copy's entry:\n${text}`).toBe(true);
          if (reader === R3 && !WITHOUT_WITNESS.has(kind)) expect(results.some((text) => text === w.entry || text.includes(w.entry) || w.entry.includes(text)), `(ii) ${c.label}: the witness ${kind} itself is drawn`).toBe(true);
          for (const text of results) expect(w.withheld.includes(text), `(iv) ${c.label}: a ${kind} result printed a withheld entry:\n${text}`).toBe(false);
          held += 1;
        }
        expect(held, `a witness of the ${kind} held`).toBeGreaterThan(0);
      }, 240000);
    }
  }
});
