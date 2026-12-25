/** @vitest-environment jsdom */
/**
 * S6 OF THE LANE SEARCH WORDS (2026-12-25), FOR WHAT THE SEARCH LEARNED THERE: THE SEAT, THE GOODS, THE ARMED FORCES, THE CRISIS AND
 * THE RUMOURS. A shared page and a player's view find only what that page shows. Over settlements of every size, with hidden houses,
 * secrets, hooks and rumours, and for each reader a dossier has:
 *   (1) every string the search holds of the five kinds is printed by the page that owns it, as that page is drawn for that reader;
 *   (2) every one of them that is found is drawn, and what is drawn holds nothing the page does not print;
 *   (3) a word that the record served to that reader does not hold, and no page of theirs prints, finds nothing but what a common
 *       word of the table names on that page; and the past and the tensions are found by what the History page prints of them;
 *   (4) two records that differ only in what is withheld answer every query alike, result for result.
 *   (5) who rules is answered by the very head the Power page prints for that reader, under every veil;
 *   (6) a figure no page prints orders nothing;
 *   (7) on a shared page the one who rules is named, titled and drawn as the People page has them, whatever the share hides more.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { foldSeat } from '../../src/domain/openSettlement.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { seatHeadOf } from '../../src/domain/dossier/seatHead.js';
import { projectShareVeil, writeShareVeil, readShareVeil as veilDeltasOf } from '../../src/domain/display/galleryVeil.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { publicProseOf } from '../../src/domain/display/publicProse.js';
import { rumorLiftable, townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { withHistoryShown } from '../../src/domain/display/historyShown.js';
import { singularOf, pluralOf } from '../../src/domain/dossier/dossierSearchMatch.js';
import { bornNameOf } from '../../src/data/basePowerNames.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { enumerateDossierObjects, rankDossierObjects, searchOwnWordsFor, searchQueryTwins, foldSearchText, MATCH } from '../../src/domain/dossier/dossierSearch.js';
import { TRADE_HEADS } from '../../src/domain/dossier/dossierSearchPages.js';
import { SEARCH_SEAT_WORDS } from '../../src/domain/dossier/dossierSearchWords.js';
import { useStore } from '../../src/store/index.js';
import { PLAYERS_WORDS } from '../fixtures/dossierSearch/playersWords.js';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import CrisisTab from '../../src/components/new/tabs/CrisisTab.jsx';
import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import * as Overview from '../../src/components/new/tabs/OverviewTab.jsx';
import * as Economics from '../../src/components/new/tabs/EconomicsTab.jsx';

import * as Institutions from '../../src/components/new/tabs/InstitutionsTab.jsx';
import * as Services from '../../src/components/new/tabs/ServicesTab.jsx';
import * as Npcs from '../../src/components/new/tabs/NPCsTab.jsx';
import * as Relationships from '../../src/components/new/tabs/RelationshipsTab.jsx';
import * as Traditions from '../../src/components/new/tabs/TraditionsTab.jsx';
import * as History from '../../src/components/new/tabs/HistoryTab.jsx';
import * as Resources from '../../src/components/new/tabs/ResourcesTab.jsx';
import * as PlotHooks from '../../src/components/new/tabs/PlotHooksTab.jsx';

const OverviewTab = Overview.default || Overview.OverviewTab;
const EconomicsTab = Economics.default || Economics.EconomicsTab;
const NEW_KINDS = ['seat', 'good', 'force', 'crisis', 'rumour'];
const TABS = ['overview', 'crisis', 'plot_hooks', 'institutions', 'services', 'economics', 'resources', 'power', 'defense', 'npcs', 'relationships', 'traditions', 'history', 'rumors'].map((id) => ({ id, label: id }));
const clone = (v) => JSON.parse(JSON.stringify(v));

const PLAN = [
  ['thorp', 'celtic', 'famine'], ['hamlet', 'norse', null], ['village', 'latin', 'plague_onset'], ['town', 'germanic', 'under_siege'], ['city', 'east_asian', 'insurgency'], ['metropolis', 'arabic', 'succession_void'],
  ['village', 'slavic', 'indebted'], ['town', 'latin', null], ['city', 'norse', 'famine'], ['town', 'greek', 'insurgency'], ['city', 'germanic', null], ['hamlet', 'south_asian', 'under_siege'],
];

/** The hidden house planted in every town, among its arms too. Words no catalogue holds. */
const HIDDEN = { name: 'Quillonweir company', desc: 'Forty knives under a man called Zebrundel.' };

/** The record as a maker saves it, with what is to be withheld planted; the first half of the rumours that may be shared are. */
function savedOf([settType, culture, stress], i) {
  const config = { settType, culture, ...(stress ? { selectedStresses: [stress], selectedStressesRandom: false } : {}) };
  const t = clone(foldSeat(generateSettlementPipeline(birthConfig(config), null, { seed: `search-pages-${i}`, customContent: {} })));
  const house = { id: 'inst.quillonweir', name: HIDDEN.name, desc: HIDDEN.desc, category: 'Criminal', priorityCategory: 'criminal', tags: ['criminal'] };
  t.institutions = [...(t.institutions || []), house];
  t.defenseProfile.institutions.mercenary = [...(t.defenseProfile.institutions.mercenary || []), house];
  // a good brought in and sold on: since economics-true it is printed only where an institution that trades it stands on a road where goods pass
  if (i % 4 === 3) {
    t.config = { ...t.config, tradeRouteAccess: 'crossroads' };
    t.institutions.push({ id: 'inst.search-pages-guilds', name: 'Merchant guilds (3-8)', category: 'Economy' });
    t.economicState.activeChains = [...(t.economicState.activeChains || []).filter((c) => c.chainId !== 'spices_dyes'),
      { chainId: 'spices_dyes', status: 'running', entrepot: true, resource: null, processingInstitutions: ['Merchant guilds (3-8)'], outputs: ['Rare spices and exotic dyes'] }];
    t.economicState.primaryExports = [...(t.economicState.primaryExports || []), 'Rare spices and exotic dyes (transit)'];
  }
  t.npcs[0] = { ...t.npcs[0], secret: { what: 'Keeps the ledger of Quorpentine.', stakes: 'Ruin.' }, activeConstraint: 'Owes the Yarrowmoth a debt.', plotHooks: ['The Yarrowmoth sends for Quorpentine.'] };
  const liftable = townRumorWordsOf(t).filter((w) => rumorLiftable(t, w.id));
  const overrides = writeShareVeil({}, liftable.filter((_, k) => k % 2 === 0).map((w) => ({ address: `card:rumor:${w.id}`, hidden: false })));
  const record = { ...t, publicProse: composePublicProse(clone(t), { memberOverrides: overrides }) };
  // in two towns a criminal power holds the seat: a reader's Power page then names the government by its plain face and no power
  if (i % 6 === 4) record.powerStructure.factions = record.powerStructure.factions.map((f) => (f.isGoverning ? { ...f, category: 'criminal' } : f));
  return { t: record, overrides, liftable };
}

/** The same share with classes hidden that the default leaves standing: whom a person stands with, and who works where. */
const withHidden = (overrides) => writeShareVeil(overrides, [...veilDeltasOf(overrides).deltas, { address: 'class:npc:ties', hidden: true }, { address: 'class:institution:people', hidden: true }]);
/** Each reader of one saved record: the copy the page is handed, and the flags the page is drawn with. */
const readersOf = ({ t: saved, overrides }) => { const t = withHistoryShown(saved); return [
  { who: 'the maker', record: t, viewer: {} },
  { who: 'a shared page', record: projectShareVeil(toPublicSafe(t), overrides), viewer: { publicDossier: true, playerView: true } },
  { who: 'a shared page with the maker\'s depth', record: projectShareVeil(toPublicSafe(t, { full: true }), overrides, { full: true }), viewer: { publicDossier: true } },
  { who: 'the player view', record: t, viewer: { playerView: true } },
  { who: 'a shared page with more hidden', record: projectShareVeil(toPublicSafe(t), withHidden(overrides)), viewer: { publicDossier: true, playerView: true } },
]; }; // withHistoryShown: the copy OutputContainer hands every page and the search
const isReader = ({ viewer }) => !!(viewer.publicDossier || viewer.playerView);

/** @type {Array<ReturnType<typeof savedOf>>} */ let TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  act(() => { useStore.setState({ settlement: null, savedSettlements: [], campaigns: [], editMode: false }); });
  TOWNS = PLAN.map(savedOf);
}, 300_000);
afterEach(cleanup);

/** Words as they are compared: folded, and the marks a page turns as it prints taken out. */
const plain = (s) => foldSearchText(String(s)).replace(/[\u2018\u2019\u201c\u201d'"]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
/** The words one page prints for one reader. */
function printedBy(tab, { record, viewer }) {
  const p = { settlement: record, publicDossier: !!viewer.publicDossier, playerView: !!viewer.playerView, narrativeNote: null, onNavigateTab: () => {} };
  const page = { power: <PowerTab {...p} powerStructure={record.powerStructure} />, economics: <EconomicsTab {...p} />, defense: <DefenseTab {...p} />,
    crisis: <CrisisTab {...p} />, overview: <OverviewTab {...p} />, rumors: <RumorsTab {...p} />,
    institutions: <Institutions.default {...p} />, services: <Services.default {...p} services={record.availableServices} />, npcs: <Npcs.default {...p} npcs={record.npcs} />,
    relationships: <Relationships.default {...p} />, traditions: <Traditions.default {...p} />, history: <History.default {...p} />, resources: <Resources.default {...p} />,
    plot_hooks: <PlotHooks.default {...p} /> }[tab];
  const { container, unmount } = render(page);
  const text = plain([...container.querySelectorAll('*')].flatMap((el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent)).join(' ')) + ' \u0001 ' + plain(container.textContent);
  unmount();
  return text;
}
/** What the page is handed is the printed record for the maker, as the search is (DossierSearchResults.jsx). */
const handed = (r) => (isReader(r) ? r : { ...r, record: printRecordOf(r.record, { audience: 'owner' }) });
const newThings = (r) => enumerateDossierObjects(r.record, r.viewer).objects.filter((o) => NEW_KINDS.includes(o.type));

describe('the five new kinds hold only what the page that owns them prints for that reader', () => {
  it('(1) every string of theirs stands on that page', () => {
    const strays = []; const counted = {};
    for (const town of TOWNS) for (const reader of readersOf(town)) {
      const r = handed(reader);
      const pages = new Map();
      for (const o of newThings(r)) {
        counted[`${r.who} ${o.type}`] = (counted[`${r.who} ${o.type}`] || 0) + 1;
        for (const head of o.kinds) if (o.type === 'good') counted[head] = (counted[head] || 0) + 1;
        if (!pages.has(o.tab)) pages.set(o.tab, printedBy(o.tab, r));
        for (const s of [...o.names, ...o.text, ...o.kinds]) if (!pages.get(o.tab).includes(plain(s))) strays.push(`${town.t.name}, ${r.who}, ${o.type}: ${s}`);
      }
    }
    expect(strays).toEqual([]);
    for (const head of Object.values(TRADE_HEADS)) expect(counted[head], `NOT VACUOUS: a good under "${head}"`).toBeGreaterThan(0);
    for (const who of ['the maker', 'a shared page', 'a shared page with the maker\'s depth', 'the player view']) for (const kind of NEW_KINDS) expect(counted[`${who} ${kind}`], `NOT VACUOUS: ${who}, ${kind}`).toBeGreaterThan(0);
  }, 300_000);
});

describe('the seat, as the Power page has it for that reader', () => {
  it('(5) who rules is answered by the very head the page prints: the holder first, no power where the page names none, for every reader and veil', () => {
    let plain = 0; let asked = 0;
    for (const town of TOWNS) for (const reader of readersOf(town)) {
      const r = handed(reader); const head = seatHeadOf(r.record, { reader: isReader(r) });
      const page = enumerateDossierObjects(r.record, r.viewer);
      expect(page.objects.find((o) => o.type === 'seat')?.raw || null, `${town.t.name}, ${r.who}`).toEqual(head);
      if (!head) continue;
      asked += 1; if (!head.seat) plain += 1;
      const top = rankDossierObjects(page, 'who rules').groups.flatMap((g) => g.objects).filter((o) => o.score > MATCH.EXACT).map((o) => o.type);
      expect(top.includes('faction'), `${town.t.name}, ${r.who}: a power is named as the page names one`).toBe(!!head.seat);
      expect(top[0], `${town.t.name}, ${r.who}`).toBe(head.ruler ? 'npc' : 'seat');
    }
    expect(asked).toBeGreaterThan(50); expect(plain, 'NOT VACUOUS: a page that names no power in the seat').toBeGreaterThan(0);
  }, 300_000);

  it('(7) on a shared page the one who rules is found and drawn as the People page prints them, and the power as the Power page does, whatever the share hides more', () => {
    const strays = new Set(); let titles = 0; let cards = 0;
    for (const town of TOWNS) for (const reader of readersOf(town).filter((r) => r.viewer.publicDossier)) {
      const pages = { npc: printedBy('npcs', reader), faction: printedBy('power', reader) };
      const page = enumerateDossierObjects(reader.record, reader.viewer);
      const ruler = seatHeadOf(page.settlement, { reader: true })?.ruler?.name;
      for (const o of page.objects) if (o.type === 'npc' && o.names[0] === ruler) for (const s of o.kinds) {
        titles += 1;
        if (!pages.npc.includes(plain(s).replace(/^the /, ''))) strays.add(`${town.t.name}, ${reader.who}: ${ruler} is found as "${s}"`);
      }
      const { container, unmount } = render(<DossierSearchResults settlement={reader.record} query="who rules" tabs={TABS} publicDossier playerView={!!reader.viewer.playerView} onOpenTab={() => {}} />);
      for (const type of ['npc', 'faction']) for (const el of container.querySelectorAll(`[data-search-object="${type}"]`)) {
        cards += 1;
        for (const w of plain([...el.querySelectorAll('*')].flatMap((e) => [...e.childNodes].filter((n) => n.nodeType === 3)).map((n) => n.textContent).join(' ')).split(' ')) if (w && !` ${pages[type]} `.includes(` ${w} `)) strays.add(`${town.t.name}, ${reader.who}: the ${type} draws "${w}"`);
      }
      unmount();
    }
    expect([...strays]).toEqual([]);
    expect(titles).toBeGreaterThan(30); expect(cards).toBeGreaterThan(40);
  }, 300_000);
});

describe('what is found is drawn, and nothing is drawn that the page does not print', () => {
  it('(2) each of the five kinds, found by its own words, is drawn by the results, every word of it a word of its page', () => {
    const wrong = []; const drawn = {};
    for (const town of TOWNS.slice(0, 7)) for (const reader of readersOf(town)) {
      const r = handed(reader);
      const pages = new Map();
      const seen = new Set();
      for (const o of newThings(r)) {
        const query = o.names[0] || o.text[0];
        const one = `${o.type}:${o.type === 'good' ? [...o.kinds].join() : query}`; // one good of each list says it for them all
        if (seen.has(one)) continue; seen.add(one);
        const { container, unmount } = render(<DossierSearchResults settlement={reader.record} query={query} tabs={TABS} publicDossier={!!r.viewer.publicDossier} playerView={!!r.viewer.playerView} onOpenTab={() => {}} />);
        const pieces = [...container.querySelectorAll(`[data-search-object="${o.type}"]`)];
        const own = pieces.filter((el) => plain(el.textContent).includes(plain(query)));
        if (!own.length) wrong.push(`${town.t.name}, ${r.who}: "${query}" (${o.type}) is found and not drawn`);
        if (!pages.has(o.tab)) pages.set(o.tab, printedBy(o.tab, r));
        for (const el of own) for (const node of [...el.querySelectorAll('*')].flatMap((e) => [...e.childNodes].filter((n) => n.nodeType === 3))) {
          for (const w of plain(node.textContent).split(' ')) if (w && !` ${pages.get(o.tab)} `.includes(` ${w} `)) wrong.push(`${town.t.name}, ${r.who}, ${o.type} "${query}": draws "${w}"`);
        }
        drawn[`${r.who} ${o.type}`] = (drawn[`${r.who} ${o.type}`] || 0) + own.length;
        unmount();
      }
    }
    expect(wrong).toEqual([]);
    for (const who of ['the maker', 'a shared page', 'a shared page with the maker\'s depth', 'the player view']) for (const kind of NEW_KINDS) expect(drawn[`${who} ${kind}`], `NOT VACUOUS: ${who}, ${kind}`).toBeGreaterThan(0);
  }, 300_000);
});

describe('no word tells a reader that something is held back', () => {
  it('(3) a word that is neither served to the reader nor printed for them finds nothing but what the table names there', () => {
    const told = []; let asked = 0; let named = 0;
    for (const town of TOWNS) {
      const maker = handed(readersOf(town)[0]);
      const words = [...new Set(enumerateDossierObjects(maker.record, {}).objects.flatMap((o) => [...o.names, ...o.text]).flatMap((s) => plain(s).split(' ')).filter((w) => w.length > 3))];
      for (const r of readersOf(town).filter(isReader)) {
        const pages = ['overview', 'economics', 'defense', 'power', 'rumors', 'institutions', 'services', 'npcs', 'relationships', 'traditions', 'history', 'resources', ...(r.viewer.playerView ? [] : ['plot_hooks'])];
        const printed = new Set(pages.map((tab) => printedBy(tab, r)).join(' ').split(' '));
        const page = enumerateDossierObjects(r.record, r.viewer);
        for (const w of plain(JSON.stringify(page.settlement)).split(' ')) printed.add(w);
        const stands = new Set([...printed].flatMap((p) => Array.from({ length: Math.max(0, p.length - 3) }, (_, n) => p.slice(0, n + 4)))); // each word and its beginnings
        const history = printedBy('history', r);
        for (const o of page.objects) if (o.type === 'event' || o.type === 'tension') for (const s of o.names) if (!history.includes(plain(s))) told.push(`${town.t.name}, ${r.who}: ${o.type} is found by "${s}", which its page does not print`);
        for (const w of [...words, 'quillonweir', 'zebrundel', 'quorpentine', 'yarrowmoth']) {
          if ([w, singularOf(w), pluralOf(singularOf(w))].some((form) => stands.has(form) || printed.has(form))) continue; // it stands there, or its other number does
          asked += 1;
          const hits = rankDossierObjects(page, w).groups.flatMap((g) => g.objects);
          if (searchQueryTwins(w).some((v) => searchOwnWordsFor(v).length) || SEARCH_SEAT_WORDS.includes(w)) { named += 1; continue; } // a word of the table: tests/security/dossierSearchWords.test.js
          for (const o of hits) if (o.type !== 'faction' || !plain(bornNameOf(o.names[0])).split(' ').includes(w)) told.push(`${town.t.name}, ${r.who}: "${w}" finds ${o.type} ${o.names[0] || ''}: ${[...o.names, ...o.text].find((x) => ` ${plain(x)}`.includes(` ${w}`))}`);
        }
      }
    }
    expect(told).toEqual([]);
    expect(asked).toBeGreaterThan(500);
    expect(named).toBeGreaterThan(0);
  }, 300_000);

  it('(4) what is withheld changes no answer: the same record with every withheld thing written otherwise answers every query alike', () => {
    const queries = [...new Set(PLAYERS_WORDS.flatMap((row) => row.words)), 'quillonweir', 'zebrundel', 'quorpentine', 'yarrowmoth', 'company', 'debt', 'ledger'];
    const differ = [];
    for (const town of TOWNS.slice(0, 8)) {
      const shared = new Set((publicProseOf(readersOf(town)[1].record, 'town:rumors') || []).map((r) => r.telling));
      expect(town.liftable.some((w) => !shared.has(w.telling)) || town.liftable.length < 2, `${town.t.name}: a rumour is held back`).toBe(true);
      const other = clone(town.t);
      other.institutions = other.institutions.map((i) => (i.name === HIDDEN.name ? { ...i, name: 'Brassmoor cellar', desc: 'Something else entirely.' } : i));
      other.defenseProfile.institutions.mercenary = other.defenseProfile.institutions.mercenary.map((i) => (i.name === HIDDEN.name ? { ...i, name: 'Brassmoor cellar', desc: 'Something else entirely.' } : i));
      other.npcs = other.npcs.map((n) => ({ ...n, secret: { what: 'Another secret.', stakes: 'None.' }, activeConstraint: 'Another.', plotHooks: ['Another hook.'], goal: { short: 'Another end.', long: 'Another.' } }));
      const [a, b] = [town.t, other].map((t) => readersOf({ t, overrides: town.overrides }).filter((r) => r.viewer.playerView));
      a.forEach((r, k) => {
        // the hidden house stands on the maker's own player view, which no veil cuts: there it is no withheld thing, and stays
        const twin = r.viewer.publicDossier ? b[k].record : { ...b[k].record, institutions: r.record.institutions, defenseProfile: r.record.defenseProfile };
        const pageA = enumerateDossierObjects(r.record, r.viewer); const pageB = enumerateDossierObjects(twin, r.viewer);
        const said = (page, q) => rankDossierObjects(page, q).groups.map((g) => `${g.tab}:${g.objects.map((o) => `${o.type}/${o.names[0] || o.text[0]}@${o.score}`).join('|')}`).join(' ; ');
        for (const q of queries) if (said(pageA, q) !== said(pageB, q)) differ.push(`${town.t.name}, ${r.who}: "${q}"`);
      });
    }
    expect(differ).toEqual([]);
  }, 300_000);

  it('(6) a figure no page prints orders nothing: with the maker\'s depth too, people of another weight stand as they stood', () => {
    const queries = ['lord', 'god', 'merchant', 'guard', 'debt', 'enemy', 'family', 'secret'];
    for (const town of TOWNS.slice(2, 8)) {
      const other = clone(town.t); other.npcs = other.npcs.map((n, i) => ({ ...n, power: (i * 37) % 100, influence: ['low', 'high', 'moderate'][i % 3] }));
      const [a, b] = [town.t, other].map((t) => readersOf({ t, overrides: town.overrides }).filter(isReader));
      a.forEach((r, k) => { for (const q of queries) {
        const said = (x) => rankDossierObjects(enumerateDossierObjects(x.record, x.viewer), q).groups.map((g) => g.objects.filter((o) => o.type === 'npc').map((o) => o.names[0]));
        expect(said(b[k]), `${town.t.name}, ${r.who}: ${q}`).toEqual(said(r));
      } });
    }
  }, 300_000);
});
