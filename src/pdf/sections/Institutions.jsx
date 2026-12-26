/**
 * Institutions — chapter 08b. The factional/political map of who runs what:
 * government, military, religious, economy, magic, crafts, infrastructure,
 * defense, entertainment, adventuring, criminal.
 *
 * Layout: per-category header (with status counts), then a 2-column grid of
 * institution cards. Each card shows status, leadership, building, and a
 * tight summary with hooks and pressures. Splitting Services vs.
 * Institutions keeps each chapter focused — Services is the player-facing
 * "what can I buy" page, Institutions is the DM-facing "who's in charge" page.
 */
import CardVoice from '../primitives/CardVoice.jsx'; import { houseNameShownIn } from '../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { institutionCardId } from '../../domain/voices/cardIds.js';
import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import {
  ChapterBand, ChapterHeadline, 
} from '../primitives/Dense.jsx';
import { servicesHeadline } from '../lib/headlines.js';
import { type, palette, space, pt, SIZE } from '../theme.js';
import { cap, label, humanize, hookText } from '../lib/format.js';
import { anchorTarget } from '../primitives/EntityRef.jsx';
import { institutionDisplayName, institutionHouseLabel, nameMarkPrinted } from '../../domain/display/institutionDisplayName.js';
import { institutionBackers } from '../../domain/dossier/powerSupport.js';
// TAIL-EXPORTS-PDF-2 (rulings E3/E17): under a crisis a house or a service row that lives on what it stops is marked by
// the tabs' one leaf (domain/display/crisisStoppedRow.js), and the chapter says once that its descriptions are of
// ordinary times. The words are the leaf's.
import { markedOnPage, ordinaryTimesOnPage } from '../lib/crisisMarksOnPage.js';
import { supplyInkOf, supplyOfHouse } from '../../domain/display/supplyShown.js';
import { entityIdFor } from '../../domain/dossier/entityLinks.js';

/** A group's printed word: the stored category through the one map ("Defence"). @param {string} cat @returns {string} */
const groupPrinted = (cat) => printedGroupingOf(cap(humanize(cat)));

const STATUS_TONE = {
  healthy: 'good', stable: 'good', productive: 'good',
  vulnerable: 'warn', degraded: 'warn',
  impaired: 'bad', critical: 'bad',
};

export function Institutions({ settlement, chapter = null, narrativeMode, vm, voices = null }) {
  const s = vm.services;
  const index = vm.entityIndex; // Phase-D id»card resolver
  const detailed = s.detailed || [];
  // T1-15 (the owner, 2026-10-30): each house lists the service rows that name it, the same
  // rows the screen's Institutions tab prints under it. Joined HERE on the display name
  // (the slice carries the display label, and `institutionDisplayName` is the one spelling
  // both sides use), so the pinned view model does not move.
  // BH: the maker's document carries each house's derived rows under its card, the players' those their page lists.
  const servicesByHouse = servicesByDisplayName(servicesShownOf(settlement, { audience: vm.reader ? 'reader' : 'owner' }));
  // X-40/X-45 (the owner, 2026-11-02): the powers each house backs, keyed by the display name
  // like the service rows above, so the card's one raw read stays the one it has.
  const backsByHouse = new Map([...institutionBackers(settlement || {})].map(([raw, list]) => [institutionDisplayName(raw), list]));
  // E17: the record's own house behind each card (the slice's anchor id is built from it), for the crisis leaf.
  const rawHouses = Array.isArray(settlement?.institutions) ? settlement.institutions.filter((x) => x && typeof x === 'object') : [];
  const connectionFor = houseConnectionLines(settlement); // row 1532: who keeps each house, off the record handed
  const rawById = new Map(rawHouses.map((inst) => [inst.id || entityIdFor('institution', inst), inst]));
  // The groups A to Z as printed, what bears no group last; in each the houses A to Z (LISTS 166).
  const groups = orderByGroup(detailed, {
    nameOf: (i) => houseNameShownIn(rawById.get(i.id) || i, settlement),
    groupOf: (i) => groupPrinted((i.category || 'other').toLowerCase()),
    catchAll: [groupPrinted('other')],
  });
  const ordinaryLine = ordinaryTimesOnPage(settlement, [
    ...detailed.map((inst) => /** @type {const} */ (['house', rawById.get(inst.id)])),
    ...[...servicesByHouse.values()].flat().map((svc) => /** @type {const} */ (['service', svc])),
  ]);

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Institutions"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      {!vm.reader && (<ChapterHeadline tone="gold">
        {servicesHeadline(s, settlement)}
      </ChapterHeadline>)}
      {ordinaryLine && (
        <Text style={{ ...type.italic, color: palette.second, fontSize: pt['8.5'], marginBottom: space.xs }}>{ordinaryLine}</Text>
      )}

      {/* ── Empty state ──────────────────────────────────────── */}
      {detailed.length === 0 && (
        <Text style={{ ...type.body, color: palette.muted, fontStyle: 'italic' }}>
          No institutions recorded.
        </Text>
      )}

      {/* ── Per-category blocks ──────────────────────────────── */}
      {groups.map(({ members: list }) => {
        const cat = (list[0].category || 'other').toLowerCase();
        return list.map((inst, k) => (
          <InstitutionCard reader={!!vm.reader} key={`${cat}-${k}`} stood={chapter?.stood} group={groupPrinted(cat)} count={list.length} troubles={troublesOf(list)} at={k} inst={inst} idx={`${cat}-${k}`} entityIndex={index} services={servicesByHouse?.get(inst.name)} backs={backsByHouse?.get(institutionDisplayName(inst))} town={settlement} raw={rawById?.get(inst.id)} voices={voices} connection={connectionFor?.(rawById?.get(inst.id)?.name)} />
        ));
      })}
      {detailed.some(isCustom) && <KeyLine marks={[CUSTOM_MARK]} />}
    </PageChrome>
  );
}

/** A house the maker wrote. @param {any} inst */
const isCustom = (inst) => String(inst.source || '').toLowerCase() === 'custom';

/** What the houses of a kind suffer from, counted, a line each: "1 hampered". None where all are well. @param {any[]} list */
function troublesOf(list) {
  const n = (/** @type {string} */ word) => list.filter((i) => (i.status || 'healthy').toLowerCase() === word).length;
  return [['impaired', 'hampered'], ['degraded', 'degraded'], ['vulnerable', 'vulnerable']].map(([key, word]) => (n(key) ? `${n(key)} ${word}` : '')).filter(Boolean);
}

/** The units a house is known for, A to Z. @param {any} inst @returns {string} */
const notableOf = (inst) => (Array.isArray(inst.notableUnits) ? orderByName(inst.notableUnits.map(label).filter(Boolean), (w) => w).join(', ') : typeof inst.notableUnits === 'string' ? inst.notableUnits : '');

const SMALL = { ...type.small, marginTop: 1 };
/** A smaller line with its name before it, as the page's entries carry them. */
function Line({ name, children }) {
  return <Text style={SMALL}><Text style={type.label_plain}>{`${name}: `}</Text>{children}</Text>;
}
function InstitutionCard({ inst, idx, group = '', count = 0, troubles = [], at = 0, stood = null, entityIndex, services = [], backs = [], town = null, raw = null, voices = null, connection = null, reader = false }) {
  const status = (inst.status || 'healthy').toLowerCase();
  const anchor = anchorTarget(entityIndex, inst.id);
  const tone = STATUS_TONE[status] || 'muted';
  const description = markedOnPage(town, 'house', raw, inst.description);
  const supply = supplyOfHouse(town, raw?.name)?.pill ?? null;
  const meta = [
    inst.subCategory ? ['Type', humanize(inst.subCategory)] : null,
    inst.leader ? ['Head', typeof inst.leader === 'string' ? inst.leader : (inst.leader.name || label(inst.leader))] : null,
    inst.building ? ['Building', typeof inst.building === 'string' ? inst.building : (inst.building.name || label(inst.building))] : null,
    inst.staffing ? ['Staff', inst.staffing] : null, inst.capacity ? ['Capacity', inst.capacity] : null,
    inst.prominence ? ['Scale', humanize(inst.prominence)] : null, inst.chainDepth != null ? ['Chain', `depth ${inst.chainDepth}`] : null, inst.founded ? ['Established', `${inst.founded}`] : null,
  ].filter(Boolean);
  const [cName, ...cRest] = connection ? String(connection).split(': ') : [];
  return (
    <KindRow id={anchor} stood={stood} of={`houses-${group}`} k={at} kind={group} sub={at === 0 ? troubles : []} count={count} width={96}>
      <Text style={{ ...type.body_em, fontSize: SIZE.entry }}>
        {houseNameShownIn(raw || inst, town)}{isCustom(inst) ? <Text style={{ color: palette.gold }}>{' *'}</Text> : null}
        {status !== 'healthy' ? <Text style={{ ...type.pill, color: palette[tone] }}>{`   ${status === 'impaired' ? 'Hampered' : cap(status)}`}</Text> : null}
        {supply ? <Text style={{ ...type.pill, color: supplyInkOf(supply) === 'quiet' ? palette.faint : palette.bad }}>{`   ${supply}`}</Text> : null}
      </Text>
      {meta.length > 0 && <Text style={SMALL}>{meta.map(([k, v], i) => <Text key={k}><Text style={type.label_plain}>{`${i ? '   ' : ''}${k}: `}</Text>{v}</Text>)}</Text>}
      {inst.source === 'faction_boost' && !reader && <Text style={SMALL}>Founded by a power</Text>}
      {description && <Text style={{ ...type.body, lineHeight: 1.36 }}>{description}</Text>}
      {raw && <CardVoice quotes={voices} kind="institution" id={institutionCardId(raw)} />}
      {(connection || backs.length > 0) && (
        <Text style={SMALL}>
          {connection ? (cRest.length ? <><Text style={type.label_plain}>{`${cName}: `}</Text>{cRest.join(': ')}</> : connection) : null}
          {backs.length > 0 ? <><Text style={type.label_plain}>{`${connection ? '   ' : ''}Backs: `}</Text>{orderByName(backs.map((b) => powerSentenceName(b)), (b) => b).join(', ')}</> : null}
        </Text>
      )}
      {inst.statusReason && <Text style={{ ...SMALL, fontStyle: 'italic' }}>{inst.statusReason}</Text>}
      {services.length > 0 && (
        <Text style={SMALL}>
          <Text style={type.label_plain}>{'Services: '}</Text>
          {orderByName(services, (svc) => institutionHouseLabel(svc.name)).map((svc, i) => {
            const said = markedOnPage(town, 'service', svc, serviceLinePrinted(svc.desc, town));
            return <Text key={`sv-${idx}-${i}`}>{i > 0 ? ' ' : ''}<Text style={{ fontWeight: 700 }}>{nameMarkPrinted(institutionHouseLabel(svc.name))}</Text>{said ? `: ${said}` : '.'}</Text>;
          })}
        </Text>
      )}
      {inst.products?.length > 0 && <Line name="Produces">{orderByName(inst.products.slice(0, 6).map(p => label(p) || humanize(String(p))).filter(Boolean), (w) => w).join(', ')}</Line>}
      {inst.requirements?.length > 0 && <Line name="Needs">{orderByName(inst.requirements.slice(0, 6).map(r => label(r) || humanize(String(r))).filter(Boolean), (w) => w).join(', ')}</Line>}
      {notableOf(inst) && <Line name="Notable">{notableOf(inst)}</Line>}
      {inst.pressures?.length > 0 && <Line name="Pressures">{inst.pressures.slice(0, 4).map((p) => label(p) || humanize(String(p))).filter(Boolean).join(', ')}</Line>}
      {inst.plotHooks?.length > 0 && inst.plotHooks.slice(0, 2).map((h, i) => (hookText(h) ? <Line key={`h-${i}`} name="Hook">{hookText(h)}</Line> : null))}
      {inst.notes && <Text style={{ ...SMALL, fontStyle: 'italic' }}>{inst.notes}</Text>}
    </KindRow>
  );
}

/**
 * The service rows of `availableServices`, keyed by the DISPLAY name of the institution each
 * row names (T1-15). Rows naming no house on the roster (proxy attributions such as
 * "(smuggling)") key under a name no card carries, and stay in the Services chapter only.
 * @param {unknown} availableServices
 * @returns {Map<string, Array<{name?: string, desc?: string}>>}
 */
function servicesByDisplayName(availableServices) {
  const map = new Map();
  const lists = Array.isArray(availableServices)
    ? [availableServices]
    : Object.values(availableServices && typeof availableServices === 'object' ? availableServices : {});
  for (const list of lists) {
    for (const svc of Array.isArray(list) ? list : []) {
      if (!svc || typeof svc !== 'object' || !svc.institution) continue;
      const key = institutionDisplayName(svc.institution);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(svc);
    }
  }
  return map;
}

export default Institutions;
import { CUSTOM_MARK, KeyLine, KindRow } from './Register.jsx';
import { serviceLinePrinted } from '../../domain/display/serviceLinePrinted.js'; import { servicesShownOf } from '../../domain/display/townOffers.js'; // BH: the derived rows under each house's card; at the end of the file, so no cited line moves
import { orderByGroup, orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
import { printedGroupingOf } from '../../data/categoryVocabulary.js'; // LISTS W4: the stored category as printed
import { houseConnectionLines } from '../../domain/dossier/houseConnections.js'; // row 1532
import { powerSentenceName } from '../../domain/display/powerSentenceName.js'; // row 1538: a power by the name the page's Backs line prints
