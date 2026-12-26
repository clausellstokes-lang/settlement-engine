/**
 * DossierSearchResults — the dossier search's results view (RULINGS-CROSS X-19, corrected by
 * X-19b; BUILD-W2-SEARCH U3). While a query is active it takes the tab body's place under the
 * strip: one section per owning tab, the tab's name as the header (a link to the tab), and
 * under it the matching objects rendered by THEIR OWN components with the props, collapsibles
 * and audience gating they carry on that tab. Never a summary row (R2): the person is the NPC
 * card, the house is the institution card with its services, the tie is the tie card.
 *
 * The finding and ranking are the pure module's (domain/dossier/dossierSearch.js), which also
 * holds the audience gate: a player view's objects come out of the public projection, so a
 * card found there has no secret to render. The REGISTRY below maps each object family to its
 * tab's component and a props builder; `ctx` carries what the tab computes once per page (the
 * chain-status sets, the roster) so a card here reads exactly what it reads
 * at home.
 *
 * Lazy: OutputContainer imports this file through React.lazy, so it and every renderer it
 * pulls stay off first paint until a reader types a query.
 *
 * THE NEW LOOK (LOOK CHROME 1, 2026-12-14): the results are a page of the kit; each group a block of the kit headed by a
 * section head the list reads, its words the tab's name, a verb of the kit that opens the tab, as before; "N more on {tab}" a
 * verb of the kit. The found objects stay their tabs' own components (X-19b): each is drawn as its tab draws it.
 */
import { useEditKit } from '../editKit/EditKitContext.jsx';
import { cardPartAddress } from '../../domain/editKit/partFields.js';
import { useContext, useMemo, useState } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicChrome.css';
import { Surface } from '../organic/Manuscript.jsx';
import { SectionHead, Entry, Verb } from '../organic/Devices.jsx';
import { ForceGroup } from '../new/tabs/DefenseTab.jsx';
import { CrisisSection } from '../new/tabs/CrisisTab.jsx';
import { TownRumorCard, LiftedRumorCard } from '../new/tabs/RumorsTab.jsx';
import { GoodFound } from './GoodFound.jsx';
import { openPageAt, placeOf } from './openPageAt.js';
import { useStore } from '../../store/index.js'; import { shownCustomTraditions } from '../../lib/customContentDraw.js';
import { useDossierEntities } from './DossierEntityContext.jsx';
import { enumerateDossierObjects, rankDossierObjects, isSearchActive, SEARCH_RESULTS_ID, MATCH } from '../../domain/dossier/dossierSearch.js';
import { printRecordOf } from '../../domain/display/printRecord.js';
import { EntityFocusOverride } from './useEntityFocus.js';
import { derivePowerStrata } from '../../domain/dossier/powerStrata.js';
import { factionIdFromName } from '../../lib/entities.js';
import { Ts } from '../new/tabConstants.js';
import { Person, peoplePageOf } from '../new/tabs/NPCsTab.jsx';
import { House, housesPageOf, rollOf } from '../new/tabs/InstitutionsTab.jsx';
import { Service, serviceEntriesOf } from '../new/tabs/ServicesTab.jsx';
import { PowerRow, SeatFound, rosterRowsOf, noShareOf, seatPowersOf } from '../new/tabs/PowerTab.jsx';
import { seatListNamed } from '../new/tabs/powerView.js';
import { saysPrinted, useSaysOf } from '../new/tabs/power/PowerSays.jsx';
import { NeighbourEntry, TieEntry, relationshipsEntriesOf } from '../new/tabs/RelationshipsTab.jsx';
import { ConflictEntry, conflictsHeldBy } from '../new/tabs/power/PowerConflicts.jsx';
import { HistoryEventCard, TensionRow } from '../new/tabs/HistoryTab.jsx';
import { TraditionRow } from '../new/tabs/TraditionsTab.jsx';
import { PlotHookCard } from '../new/tabs/PlotHooksTab.jsx';
import { LedgerCard, ledgerEntriesOf } from '../new/tabs/ResourcesTab.jsx';
import { neighbourIdFor, entityIdFor } from '../../domain/dossier/entityLinks.js';
import { NameOnlyCard } from './NameOnlyCard.jsx';
import { nameOnlyCardsOf } from '../../domain/display/nameOnlyCard.js';

/** Objects shown per group before the "more on this tab" link (the tab holds the rest). */
const GROUP_CAP = 12;

/**
 * What a tab computes once per page and hands every card: the chain depths (Services), the history (the event card's still-relevant mark).
 * @param {Record<string, any>} settlement
 */
function renderContext(settlement) {
  return {
    settlement,
    history: settlement?.history || {},
  };
}

/**
 * WHAT EACH PAGE HANDS ITS ENTRIES, for the copy the search searched (the record the page is handed, or its projection where
 * the search projects) and this reader (THE RESULTS WITHOUT BOXES, the
 * owner's word of about 02:08 UTC on 2026-12-20: a result is drawn exactly as its own page draws that thing). Each is the
 * page's own exported function, called with what the page calls it with; nothing is derived here.
 * @param {Record<string, any>} record  the record the dossier's pages are handed
 * @param {{ publicDossier: boolean, playerView: boolean }} viewer
 */
function pageContext(record, { publicDossier, playerView, canAuthor = false }) {
  const { powers, roster } = derivePowerStrata(record);
  const noShare = noShareOf(roster, publicDossier || playerView);
  return {
    record,
    services: serviceEntriesOf(record, publicDossier || playerView ? 'player' : 'owner'),
    relationships: relationshipsEntriesOf(record),
    reader: publicDossier || playerView,
    ledger: ledgerEntriesOf(record),
    power: { rows: rosterRowsOf(roster, record), noShare, seatHead: seatListNamed(seatPowersOf(powers, noShare)) },
    houses: houseRollsOf(housesPageOf(record, { publicDossier, playerView, canAuthor })),
    people: peoplePageOf(record?.npcs, record, { publicDossier, playerView }),
  };
}

/** The houses' page as its two rolls hand each house (the roll addressed, the fabric's not), with the context each is handed. */
function houseRollsOf(page) {
  return { ctx: page.ctx, rolls: [...rollOf(page.houses, true), ...rollOf(page.fabricRoll, false)] };
}

/** The page's own row of a found service: its category, its name and its house (a string row by its words). */
const sameService = (a, b) => (typeof a === 'string' || typeof b === 'string' ? a === b
  : a?.name === b?.name && (a?.institution || '') === (b?.institution || ''));
/** The page's own tie of a found tie: its two people and its kind, the one whose words match first where two do. */
function pageTieOf(rels, found) {
  const same = (rels || []).filter((rel) => rel.npc1Name === found.npc1Name && rel.npc2Name === found.npc2Name && rel.type === found.type);
  return same.find((rel) => rel.description === found.description) || same[0] || null;
}
/** The page's own conflict of a found conflict: its parties and its issue. */
const pageConflictOf = (conflicts, found) => (conflicts || []).find((c) =>
  String(c.parties?.[0]) === String(found.parties?.[0]) && String(c.parties?.[1]) === String(found.parties?.[1]) && (c.issue || '') === (found.issue || ''))
  || (conflicts || []).find((c) => cardPartAddress('conflict', c) === cardPartAddress('conflict', found)) || null; // its issue reworded: by the id it keeps

/** The People page's two pieces: a person's entry, or a person served by the name alone (NameOnlyCard.jsx), as the page draws each. */
function PersonOrName({ nameOnly = null, ...props }) {
  return nameOnly ? <NameOnlyCard kind="npc" card={nameOnly} className="lk-people-person" /> : <Person {...props} />;
}

/**
 * THE RENDERER REGISTRY: object family -> the tab's own component and a props builder.
 * A builder answers null when the page has nothing to mount (a faction absent from the roster),
 * and the object is then left out rather than drawn in some other shape.
 */
const RENDERERS = Object.freeze({
  // THE RESULTS WITHOUT BOXES (SB2): the People page's own entry (NPCsTab.jsx :: Person), found among the people the page
  // draws for this reader and handed what the page hands it (peoplePageOf), under the page's own class.
  npc: {
    Component: PersonOrName, page: 'lk-people-page',
    props: (o, ctx) => {
      const npc = ctx.page.people.groups.flatMap((g) => g.members).find((n) => entityIdFor('npc', n, n?.name) === o.id);
      // (S1) a person the page draws by the name alone (NPCsTab.jsx :: NameOnlyCards) is drawn by that same piece
      const nameOnly = npc ? null : nameOnlyCardsOf('npc', ctx.page.record?.npcs).find((n) => entityIdFor('npc', n, n?.name) === o.id);
      if (nameOnly) return { nameOnly };
      if (!npc) return null;
      const { town, reader, names } = ctx.page.people;
      return { npc, settlement: ctx.page.record, town, reader, placeNames: names, canAuthorNpc: !!ctx.npc.canAuthorNpc };
    },
  },
  // THE RESULTS WITHOUT BOXES (SB2): the Institutions page's own entry (InstitutionsTab.jsx :: House), found among the
  // houses its rolls hand for this reader and handed what the roll hands it (housesPageOf, rollOf), under the page's own
  // class; no run's address (that address is the page's).
  institution: {
    Component: House, page: 'lk-houses-page',
    props: (o, ctx) => {
      const found = ctx.page.houses.rolls.find(({ entry }) => entityIdFor('institution', entry.inst) === o.id);
      return found ? { entry: found.entry, ctx: ctx.page.houses.ctx, kind: found.kind, runAddress: null } : null;
    },
  },
  // THE RESULTS WITHOUT BOXES: the Services page's own entry, handed what that page hands a row its own search finds
  // (ServicesTab.jsx :: Service; the page's category word beside it), under the page's own class.
  service: {
    Component: Service, page: 'lk-services-page',
    props: (o, ctx) => {
      const { b, sets } = ctx.page.services;
      const row = b ? b.allServices.find((x) => x.cat === o.meta.category && sameService(x.svc, o.raw)) : null;
      if (!row) return null;
      return { svc: ctx.has('services.supply') ? b.shown(row.svc) : row.svc, sets, settlement: ctx.page.record, kind: Ts[row.cat]?.label };
    },
  },
  // THE RESULTS WITHOUT BOXES (SP): the Power page's own row (PowerTab.jsx :: PowerRow), found among the rows the roster
  // lists for this reader and handed what the roster hands it, under the page's own class. No ref of the roster's: a result
  // is no row of the page's roster, so the roster's focus does not reach it; its words stand open, as on its page (NO FOLDS F10).
  // Its jump verb goes to the power on its page, as the old card's did (the power's card is not drawn among the results).
  faction: {
    Component: PowerRow, page: 'lk-power-page',
    props: (o, ctx) => {
      const shown = ctx.page.power.rows.find(({ row }) => factionIdFromName(row.faction?.faction || row.faction?.name || row.name) === o.id);
      if (!shown) return null;
      return {
        settlement: ctx.page.record, row: shown.row, i: shown.at, shownAbove: shown.shownAbove, reader: ctx.page.reader,
        noShare: ctx.page.power.noShare, seatHead: ctx.page.power.seatHead, onJump: (name) => ctx.navigateToEntity(factionIdFromName(name)),
      };
    },
  },
  // THE RESULTS WITHOUT BOXES: the Relationships page's own entries (RelationshipsTab.jsx :: NeighbourEntry, TieEntry), each
  // handed what that page hands it, under the page's own class.
  neighbour: {
    Component: NeighbourEntry, page: 'lk-relationships-page',
    props: (o, ctx) => {
      const name = (x) => x?.neighbourName || x?.name;
      const link = ctx.page.relationships.lists.neighbours.find((l) => (o.id ? neighbourIdFor(l) === o.id : name(l) === name(o.raw)));
      return link ? { link, settlement: ctx.page.record } : null;
    },
  },
  tie: {
    Component: TieEntry, page: 'lk-relationships-page',
    props: (o, ctx) => {
      const rel = pageTieOf(ctx.page.relationships.page?.rels, o.raw);
      return rel ? { rel, settlement: ctx.page.record, reader: ctx.page.reader } : null;
    },
  },
  // the Power page's own entry of a conflict (power/PowerConflicts.jsx)
  conflict: {
    Component: ConflictEntry, page: 'lk-power-page',
    props: (o, ctx) => {
      const conflict = pageConflictOf(conflictsHeldBy(ctx.page.record), o.raw);
      return conflict ? { conflict, settlement: ctx.page.record, reader: ctx.page.reader } : null;
    },
  },
  event: {
    Component: HistoryEventCard,
    props: (o, ctx) => ({ evt: o.raw, h: ctx.history }),
  },
  tension: { Component: TensionRow, props: (o, ctx) => ({ t: o.raw, settlement: ctx.settlement }) }, // R6: the row prints the tension's description as the tab does
  // TRAD-2 unit 2: the description (and, on a shared page, the drawn calendar line) the search indexed for this view's
  // audience, printed under the row as the tab prints it (dossierSearch.js :: traditionsOf).
  tradition: {
    Component: TraditionRow,
    props: (o) => ({
      rec: o.raw, preview: !!o.meta.preview,
      description: typeof o.meta.description === 'string' ? o.meta.description : '',
      calendarLine: typeof o.meta.calendarLine === 'string' ? o.meta.calendarLine : null,
    }),
  },
  hook: { Component: PlotHookCard, props: (o) => ({ hook: o.raw }) },
  // THE RESULTS WITHOUT BOXES: the Resources page's own entry (ResourcesTab.jsx :: LedgerCard), handed what that page hands
  // it (the grade the page prints, not the filing), under the page's own class.
  resource: {
    Component: LedgerCard, page: 'lk-ledger-page',
    props: (o, ctx) => {
      const entry = Object.values(ctx.page.ledger).flat().find((e) => e.filed === o.meta.stage && e.props.chain?.rawResource === o.raw.rawResource);
      return entry ? entry.props : null;
    },
  },
  // THE OTHER PAGES' THINGS (the lane SEARCH WORDS of 2026-12-25, S4), each drawn by its page's own piece from what the search
  // read for this reader off the record the pages are handed (`ctx.handed`; dossierSearchPages.js), its name the way to its place on that page (openPageAt.js).
  seat: { Component: SeatFound, page: 'lk-power-page', props: (o, ctx) => ({ head: o.raw, settlement: ctx.handed, reader: ctx.page.reader, onOpen: ctx.openAt(o) }) },
  good: { Component: GoodFound, page: 'lk-ledger-page', props: (o, ctx) => ({ ...o.raw, onOpen: ctx.openAt(o) }) },
  force: {
    Component: ForceGroup, page: 'lk-defense-page',
    props: (o, ctx) => ({ label: o.raw.label, members: o.raw.members, settlement: ctx.handed, audience: ctx.page.reader ? 'reader' : 'owner', onOpen: ctx.openAt(o) }),
  },
  crisis: {
    Component: CrisisFound, page: 'lk-crisis-page',
    props: (o, ctx) => (ctx.page.reader ? { ...o.raw, onOpen: ctx.openAt(o) } : { section: o.raw, settlement: ctx.handed, onOpen: ctx.openAt(o) }),
  },
  rumour: { Component: RumourFound, page: 'lk-rumors-page', props: (o, ctx) => ({ row: o.raw, reader: ctx.page.reader, onOpen: ctx.openAt(o) }) },
  // SW-B7b item 3: one shipped site's carried text, verbatim — no new words; the group's header
  // above is the jump to the tab that prints it.
  prose: { Component: ShippedProse, props: (o) => ({ lines: Array.isArray(o.raw) ? o.raw.map(String) : [] }) },
});

/**
 * One shipped prose block (`publicProse`, player view only): the carried strings as ONE paragraph,
 * exactly as the owner's save composed them.
 * @param {{ lines: string[] }} props
 */
function ShippedProse({ lines }) {
  if (!lines.length) return null;
  return <p className="lk-chrome-prose">{lines.join(' ')}</p>;
}

/** A rumour as this reader's page draws it: the maker's with what is so, a reader's by its telling and where it is heard alone. */
function RumourFound({ row, reader, onOpen }) {
  return reader ? <LiftedRumorCard row={row} onOpen={onOpen} /> : <TownRumorCard words={row} onOpen={onOpen} />;
}

/** A crisis as this reader's page draws it: the maker's, its section of the Crisis page; a reader's, the Overview's own lines. */
function CrisisFound({ section = null, settlement = null, said = '', story = '', hook = '', onOpen }) {
  if (section) return <CrisisSection section={section} settlement={settlement} onOpen={onOpen} />;
  return (
    <Entry crisis name={<Verb onAction={onOpen}>{String(said)}</Verb>} lines={hook ? [{ label: 'Hook', value: hook }] : []}>
      {story}
    </Entry>
  );
}

/**
 * One found object, mounted through its tab's component. X-20 (c): the object whose NAME the
 * reader typed (an exact match) lands the way a link lands, fully expanded: an indexed card
 * opens through the one focus convention (useEntityFocus, forced by EntityFocusOverride, no
 * scroll). Every other result is drawn as its tab draws it (X-19b): open, but for a person on a phone (NO FOLDS F5).
 */
function FoundObject({ object, ctx }) {
  const exact = object.score === MATCH.EXACT;
  const entry = RENDERERS[object.type];
  const props = entry ? entry.props(object, ctx) : null;
  if (!entry || !props) return null;
  const { Component } = entry;
  return (
    <EntityFocusOverride.Provider value={exact && object.id ? String(object.id) : null}>
      <div data-search-object={object.type} className={entry.page}><Component {...props} /></div>
    </EntityFocusOverride.Provider>
  );
}

/** Whether a found object is drawn: its page has an entry for it (FoundObject draws nothing where its builder answers null). */
const drawnObject = (object, ctx) => !!RENDERERS[object.type]?.props(object, ctx);

/**
 * One group of results under its tab's heading. MORE THAN TWELVE (S5 (C), the twenty-fourth chair's closing of a gap, for the
 * owner's striking): the first twelve drawn objects stand; where more are drawn, the line under them is a press, "Show N
 * more", that draws the rest in place (the heading is the way to the tab).
 * @param {{ group: { tab: string, objects: any[] }, label: string, ctx: any, onOpenTab: (tabId: string) => void }} props
 */
function FoundGroup({ group, label, ctx, onOpenTab }) {
  const [all, setAll] = useState(false);
  const drawn = group.objects;
  const more = drawn.length - GROUP_CAP;
  return (
    <section className="lk-block" data-testid={`search-group-${group.tab}`} aria-label={label}>
      <SectionHead id={`search-${group.tab}`}><Verb onAction={() => onOpenTab(group.tab)}>{label}</Verb></SectionHead>
      <div className="lk-chrome-found">
        {(all ? drawn : drawn.slice(0, GROUP_CAP)).map((object) => (
          <FoundObject key={object.key} object={object} ctx={ctx} />
        ))}
      </div>
      {more > 0 && !all && <p className="lk-chrome-more"><Verb onAction={() => setAll(true)}>{`Show ${more} more`}</Verb></p>}
    </section>
  );
}

/**
 * @param {{
 *   settlement: object,
 *   query: string,
 *   tabs: Array<{ id: string, label: string }>,
 *   publicDossier?: boolean,
 *   playerView?: boolean,
 *   npcProps?: { canAuthorNpc?: boolean },
 *   onOpenTab: (tabId: string) => void,
 *   children?: import('react').ReactNode,
 * }} props  `children` is the tab body, kept in place while the query is still too short to search on.
 */
export default function DossierSearchResults({ settlement, query, tabs, publicDossier = false, playerView = false, npcProps = {}, onOpenTab, children = null }) {
  const customTraditions = useStore(shownCustomTraditions); const { fromBefore = false } = useContext(ReaderRulesContext); const has = useReaderHas(); // what only the GM sees
  const { navigateToEntity } = useDossierEntities();
  const { laid } = useEditKit(); // QUILLS 1: the maker's own words are what their search reads; each result is still its page's own entry
  const { of: saysOf } = useSaysOf(); // what the powers say is searched where it is printed: the voices' audience decides (null for a reader)
  const enumeration = useMemo(
    () => enumerateDossierObjects(publicDossier ? settlement : printRecordOf(laid || settlement, { audience: 'owner' }), { publicDossier, playerView, fromBefore }, { customTraditions, powerSays: saysPrinted(settlement, saysOf) }), // SURVEY S-A-2: the owner's search reads the lines the tabs print
    [settlement, laid, publicDossier, playerView, fromBefore, customTraditions, saysOf],
  );
  // The tabs array is rebuilt on every container render; the result keys on its id SET.
  const tabSignature = (tabs || []).map((t) => t.id).join('|');
  const result = useMemo(
    () => rankDossierObjects(enumeration, query, { tabs: tabSignature ? tabSignature.split('|') : [] }),
    [enumeration, query, tabSignature],
  );
  const baseCtx = useMemo(() => renderContext(enumeration.settlement), [enumeration.settlement]);
  const canAuthor = !!npcProps.canAuthorNpc; // the Institutions page is handed the same word (OutputContainer :: npcAuthoringAllowed)
  // A RESULT IS ITS PAGE'S OWN ENTRY, COMPUTED FROM THE COPY THE SEARCH SEARCHED: where the search projects (the player view alone),
  // every kind's entry is computed from the search's own copy, never from the record the results were handed.
  const pageRecord = playerView ? enumeration.settlement : settlement;
  const page = useMemo(() => pageContext(pageRecord, { publicDossier, playerView, canAuthor }), [pageRecord, publicDossier, playerView, canAuthor]);
  // where a found thing stands on its page (null: at the page's head)
  const openAt = (object) => () => openPageAt(onOpenTab, object.tab, placeOf(object));
  const ctx = { ...baseCtx, page, has, handed: settlement, openAt, npc: npcProps, navigateToEntity, audience: publicDossier ? 'reader' : 'owner', reader: publicDossier || playerView }; // SURVEY S-A-4: one source, the page's publicDossier
  const labelOf = (tabId) => (tabs || []).find((t) => t.id === tabId)?.label || tabId;
  const q = String(query || '').trim();
  if (!isSearchActive(query)) return children;
  // WHAT IS NOT DRAWN IS NOT SAID (S6): a found thing its page does not draw for this reader makes no heading and no count, so
  // the results are exactly what is drawn; with nothing drawn, nothing was found.
  const groups = result.groups.map((group) => ({ ...group, objects: group.objects.filter((object) => drawnObject(object, ctx)) })).filter((group) => group.objects.length);

  return (
    <Surface id={SEARCH_RESULTS_ID} role="region" aria-label={`Search results for ${q}`} className="lk-page lk-chrome-results"
      data-look-page="">
      {groups.length === 0 && (
        <p className="lk-chrome-none">{`Nothing found for “${q}”.`}</p>
      )}
      {groups.map((group) => (
        <FoundGroup key={`${q}:${group.tab}`} group={group} label={labelOf(group.tab)} ctx={ctx} onOpenTab={onOpenTab} />
      ))}
    </Surface>
  );
}
import { ReaderRulesContext, useReaderHas } from '../new/readerRules.js'; // what only the GM sees; at the end of the file, so no cited line moves
