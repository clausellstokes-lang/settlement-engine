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
 * chain-status sets, the chain depths, the roster) so a card here reads exactly what it reads
 * at home.
 *
 * Lazy: OutputContainer imports this file through React.lazy, so it and every renderer it
 * pulls stay off first paint until a reader types a query.
 *
 * THE NEW LOOK (LOOK CHROME 1, 2026-12-14): the results are a page of the kit; each group a block of the kit headed by a
 * section head the list reads, its words the tab's name and a press that opens the tab, as before; "N more on {tab}" a
 * verb of the kit. The found objects stay their tabs' own components (X-19b): each is drawn as its tab draws it.
 */
import { useMemo, useState } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicChrome.css';
import { Surface } from '../organic/Manuscript.jsx';
import { SectionHead, Verb } from '../organic/Devices.jsx';
import Button from '../primitives/Button.jsx';
import { useStore } from '../../store/index.js'; import { shownCustomTraditions } from '../../lib/customContentDraw.js';
import { useDossierEntities } from './DossierEntityContext.jsx';
import { enumerateDossierObjects, rankDossierObjects, isSearchActive, SEARCH_RESULTS_ID, MATCH } from '../../domain/dossier/dossierSearch.js';
import { printRecordOf } from '../../domain/display/printRecord.js';
import { EntityFocusOverride } from './useEntityFocus.js';
import { derivePowerStrata } from '../../domain/dossier/powerStrata.js';
import { factionIdFromName } from '../../lib/entities.js';
import { computeChainSets } from '../new/tabHelpers.js';
import { Ts } from '../new/tabConstants.js';
import { NPCInlineCard, NPCRelCard2, ConflictCard } from '../new/npcComponents.jsx';
import { NeighbourLinkCard } from '../new/neighbourComponents.jsx';
import { ServiceItem } from '../new/serviceComponents.jsx';
import { InstitutionCard, institutionsWithServices } from '../new/tabs/InstitutionsTab.jsx';
import { serviceChainDepthMap } from '../new/tabs/ServicesTab.jsx';
import { FactionRow } from '../new/tabs/power/PowerStrata.jsx';
import { relationshipTypeStyle } from '../new/tabs/RelationshipsTab.jsx';
import { HistoryEventCard, TensionRow } from '../new/tabs/HistoryTab.jsx';
import { TraditionRow } from '../new/tabs/TraditionsTab.jsx';
import { PlotHookCard } from '../new/tabs/PlotHooksTab.jsx';
import { ResourceChainCard } from '../new/tabs/ResourcesTab.jsx';
import { exploitationCardShown } from '../../domain/display/validationOnPage.js';

/** Objects shown per group before the "more on this tab" link (the tab holds the rest). */
const GROUP_CAP = 12;

/** The group head's press drawn as the head's own words: every inline mark of the house Button's box unset. */
const AS_HEAD = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, borderRadius: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, opacity: undefined,
  boxShadow: undefined, transition: undefined, whiteSpace: undefined });

/**
 * What a tab computes once per page and hands every card: the chain-status sets (Services and
 * Institutions), the chain depths (Services), the houses with their service rows
 * (Institutions), the roster and the relational faction groups (Power), the history (the
 * event card's still-relevant mark).
 * @param {Record<string, any>} settlement
 */
function renderContext(settlement) {
  return {
    settlement,
    sets: computeChainSets(settlement),
    chainDepth: serviceChainDepthMap(settlement),
    houses: new Map(institutionsWithServices(settlement).map((house) => [house.inst, house])),
    roster: derivePowerStrata(settlement).roster,
    history: settlement?.history || {},
  };
}

/**
 * THE RENDERER REGISTRY: object family -> the tab's own component and a props builder.
 * A builder answers null when the page has nothing to mount (a faction absent from the roster),
 * and the object is then left out rather than drawn in some other shape.
 * `ui` is the result's own open state, for the cards whose tab holds that state for them.
 */
const RENDERERS = Object.freeze({
  npc: {
    Component: NPCInlineCard,
    props: (o, ctx) => ({ npc: o.raw, pinnedIds: ctx.npc.pinnedIds, onTogglePin: ctx.npc.onTogglePin, canAuthorNpc: !!ctx.npc.canAuthorNpc, reader: !!ctx.reader, settlement: ctx.reader ? null : ctx.settlement }), // AR-4: a reader's search; N-16: the page's own record on the owner's page
  },
  institution: {
    Component: InstitutionCard,
    props: (o, ctx) => {
      const house = ctx.houses.get(o.raw);
      return house ? { ...house, sets: ctx.sets, settlement: ctx.settlement, audience: ctx.audience } : null; // SURVEY S-A-4: the page's audience, as the Institutions tab states it
    },
  },
  service: {
    Component: ServiceItem,
    props: (o, ctx) => {
      const svc = o.raw;
      const host = o.meta.host;
      return {
        svc, accent: Ts[o.meta.category]?.accent, isCriminal: o.meta.category === 'criminal',
        tradeDeps: ctx.sets.tradeDeps, impaired: ctx.sets.impaired, degraded: ctx.sets.degraded,
        vulnerable: ctx.sets.vulnerable, vulnerableNeeds: ctx.sets.vulnerableNeeds, depReasons: ctx.sets.depReasons, // W2: the row's mark in its needs' word
        settlement: ctx.settlement, chainDepth: ctx.chainDepth.get(host),
        audience: ctx.audience, // DESC-EYE: the page's audience, handed to the row's house popover
      };
    },
  },
  faction: {
    Component: FactionRow,
    props: (o, ctx, ui) => {
      const i = ctx.roster.findIndex((r) => r.faction === o.raw);
      if (i < 0) return null;
      const r = ctx.roster[i];
      return {
        settlement: ctx.settlement, r, i, last: true,
        isExp: ui.open, onToggle: ui.toggle,
        onJumpToPower: (name) => ctx.navigateToEntity(factionIdFromName(name)),
        audience: ctx.audience, // DESC-EYE: the page's audience, handed to the row's house popover
      };
    },
  },
  neighbour: {
    Component: NeighbourLinkCard,
    props: (o, ctx) => ({ link: o.raw, settlement: ctx.settlement, styleFor: relationshipTypeStyle }),
  },
  tie: {
    Component: NPCRelCard2,
    props: (o, ctx) => ({ rel: o.raw, style: relationshipTypeStyle(o.meta.tieType), settlement: ctx.settlement, reader: !!ctx.reader }), // 127-33: the tie's people, for the print door; N-16: a reader's page
  },
  conflict: { Component: ConflictCard, props: (o) => ({ conflict: o.raw }) },
  event: {
    Component: HistoryEventCard,
    props: (o, ctx, ui) => ({ evt: o.raw, h: ctx.history, isExp: ui.open, onToggle: ui.toggle }),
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
  resource: {
    Component: ResourceChainCard,
    // P1: the grade the card prints is the Resources tab's (validationOnPage.js :: exploitationCardShown), not the filing.
    props: (o, ctx) => {
      const shown = exploitationCardShown(ctx.settlement, o.raw, o.meta.stage);
      return { chain: o.raw, stage: shown.stage, settlement: ctx.settlement, moved: shown.moved };
    },
  },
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

/**
 * One found object, mounted through its tab's component. X-20 (c): the object whose NAME the
 * reader typed (an exact match) lands the way a link lands, fully expanded: an indexed card
 * opens through the one focus convention (useEntityFocus, forced by EntityFocusOverride, no
 * scroll), and a card whose open state the result holds starts open. Every other result keeps
 * its tab's collapsed shape (X-19b "same collapsibles").
 */
function FoundObject({ object, ctx }) {
  const exact = object.score === MATCH.EXACT;
  const [open, setOpen] = useState(exact);
  const entry = RENDERERS[object.type];
  const props = entry ? entry.props(object, ctx, { open, toggle: () => setOpen((v) => !v) }) : null;
  if (!entry || !props) return null;
  const { Component } = entry;
  return (
    <EntityFocusOverride.Provider value={exact && object.id ? String(object.id) : null}>
      <div data-search-object={object.type}><Component {...props} /></div>
    </EntityFocusOverride.Provider>
  );
}

/**
 * @param {{
 *   settlement: object,
 *   query: string,
 *   tabs: Array<{ id: string, label: string }>,
 *   publicDossier?: boolean,
 *   playerView?: boolean,
 *   npcProps?: { pinnedIds?: Set<string>, onTogglePin?: ((id: string) => void) | null, canAuthorNpc?: boolean },
 *   onOpenTab: (tabId: string) => void,
 *   children?: import('react').ReactNode,
 * }} props  `children` is the tab body, kept in place while the query is still too short to search on.
 */
export default function DossierSearchResults({ settlement, query, tabs, publicDossier = false, playerView = false, npcProps = {}, onOpenTab, children = null }) {
  const customTraditions = useStore(shownCustomTraditions);
  const { navigateToEntity } = useDossierEntities();
  const enumeration = useMemo(
    () => enumerateDossierObjects(publicDossier ? settlement : printRecordOf(settlement, { audience: 'owner' }), { publicDossier, playerView }, { customTraditions }), // SURVEY S-A-2: the owner's search reads the lines the tabs print
    [settlement, publicDossier, playerView, customTraditions],
  );
  // The tabs array is rebuilt on every container render; the result keys on its id SET.
  const tabSignature = (tabs || []).map((t) => t.id).join('|');
  const result = useMemo(
    () => rankDossierObjects(enumeration, query, { tabs: tabSignature ? tabSignature.split('|') : [] }),
    [enumeration, query, tabSignature],
  );
  const baseCtx = useMemo(() => renderContext(enumeration.settlement), [enumeration.settlement]);
  const ctx = { ...baseCtx, npc: npcProps, navigateToEntity, audience: publicDossier ? 'reader' : 'owner', reader: publicDossier || playerView }; // SURVEY S-A-4: one source, the page's publicDossier
  const labelOf = (tabId) => (tabs || []).find((t) => t.id === tabId)?.label || tabId;
  const q = String(query || '').trim();
  if (!isSearchActive(query)) return children;

  return (
    <Surface id={SEARCH_RESULTS_ID} role="region" aria-label={`Search results for ${q}`} className="lk-page lk-chrome-results"
      data-look-page="">
      {result.total === 0 && (
        <p className="lk-chrome-none">{`Nothing in this dossier matches "${q}".`}</p>
      )}
      {result.groups.map((group) => {
        const label = labelOf(group.tab);
        const more = group.objects.length - GROUP_CAP;
        return (
          <section key={group.tab} className="lk-block" data-testid={`search-group-${group.tab}`} aria-label={label}>
            <SectionHead id={`search-${group.tab}`}>
              <Button type="button" variant="ghost" className="lk-chrome-headlink" style={AS_HEAD} onClick={() => onOpenTab(group.tab)}>
                {label}
              </Button>
            </SectionHead>
            <div className="lk-chrome-found">
              {group.objects.slice(0, GROUP_CAP).map((object) => (
                <FoundObject key={object.key} object={object} ctx={ctx} />
              ))}
            </div>
            {more > 0 && <p className="lk-chrome-more"><Verb onAction={() => onOpenTab(group.tab)}>{`${more} more on ${label}`}</Verb></p>}
          </section>
        );
      })}
    </Surface>
  );
}
