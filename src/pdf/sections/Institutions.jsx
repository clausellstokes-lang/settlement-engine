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
import CardVoice from '../primitives/CardVoice.jsx'; import { churchTagsShown, houseNameShownIn } from '../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { institutionCardId } from '../../domain/voices/cardIds.js';
import { View, Text } from '@react-pdf/renderer';
import { PageChrome } from '../primitives/PageChrome.jsx';
import {
  ChapterBand, ChapterHeadline, StatStrip, KeyValRow, Tag,
} from '../primitives/Dense.jsx';
import { servicesHeadline } from '../lib/headlines.js';
import { Pill } from '../primitives/Pill.jsx';
import { type, palette, space, factionColors, pt } from '../theme.js';
import { cap, label, humanize, hookText, plural } from '../lib/format.js';
import { anchorTarget } from '../primitives/EntityRef.jsx';
import { institutionDisplayName, institutionHouseLabel } from '../../domain/display/institutionDisplayName.js';
import { institutionBackers } from '../../domain/dossier/powerSupport.js';
import { edged } from '../../design/edgedBox.js';
// TAIL-EXPORTS-PDF-2 (rulings E3/E17): under a crisis a house or a service row that lives on what it stops is marked by
// the tabs' one leaf (domain/display/crisisStoppedRow.js), and the chapter says once that its descriptions are of
// ordinary times. The words are the leaf's.
import { markedOnPage, ordinaryTimesOnPage } from '../lib/crisisMarksOnPage.js';
import { entityIdFor } from '../../domain/dossier/entityLinks.js';

/** A group's printed word: the stored category through the one map ("Defence"). @param {string} cat @returns {string} */
const groupPrinted = (cat) => printedGroupingOf(cap(humanize(cat)));

const STATUS_TONE = {
  healthy: 'good', stable: 'good', productive: 'good',
  vulnerable: 'warn', degraded: 'warn',
  impaired: 'bad', critical: 'bad',
};

export function Institutions({ settlement, narrativeMode, vm, voices = null }) {
  const s = vm.services;
  const index = vm.entityIndex; // Phase-D id»card resolver
  const detailed = s.detailed || [];
  // T1-15 (the owner, 2026-10-30): each house lists the service rows that name it, the same
  // rows the screen's Institutions tab prints under it. Joined HERE on the display name
  // (the slice carries the display label, and `institutionDisplayName` is the one spelling
  // both sides use), so the pinned view model does not move.
  // BH: the owner's document carries each house's derived rows under its card.
  const servicesByHouse = servicesByDisplayName(servicesShownOf(settlement, { audience: 'owner' }));
  // X-40/X-45 (the owner, 2026-11-02): the powers each house backs, keyed by the display name
  // like the service rows above, so the card's one raw read stays the one it has.
  const backsByHouse = new Map([...institutionBackers(settlement || {})].map(([raw, list]) => [institutionDisplayName(raw), list]));
  // E17: the record's own house behind each card (the slice's anchor id is built from it), for the crisis leaf.
  const rawHouses = Array.isArray(settlement?.institutions) ? settlement.institutions.filter((x) => x && typeof x === 'object') : [];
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
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        eyebrow="06"
        title="Institutions"
        accent={narrativeMode ? palette.ai : palette.gold}
        sub={`${detailed.length} ${plural(detailed.length, 'institution')}`}
      />

      <ChapterHeadline tone="gold">
        {servicesHeadline(s, settlement)}
      </ChapterHeadline>
      {ordinaryLine && (
        <Text style={{ ...type.italic, color: palette.second, fontSize: pt['8.5'], marginBottom: space.xs }}>{ordinaryLine}</Text>
      )}

      {/* ── Health header ────────────────────────────────────── */}
      {/* PDF-CURE AR-16 (the fifteenth chair's ruling, 2026-12-04; ACCEPT A STOP-12), THE FALLBACK: the strip printed
          "Impaired 0 · Degraded 0 · Vulnerable 0" in every PDF (the slice's `totals` count `inst.status`, which no birth
          writes) beside an Institutions tab that tags houses from their services' chains (`InstitutionsTab.jsx ::
          houseStatus` over `tabHelpers.js :: computeChainSets`, src/components, which the print may not import). The
          strip prints what it can read and withholds the three counts. */}
      <StatStrip
        stats={[
          { label: 'Total', value: detailed.length },
          { label: 'Categories', value: groups.length },
        ]}
      />

      {/* ── Empty state ──────────────────────────────────────── */}
      {detailed.length === 0 && (
        <Text style={{ ...type.body, color: palette.muted, fontStyle: 'italic' }}>
          No institutions detailed for this settlement.
        </Text>
      )}

      {/* ── Per-category blocks ──────────────────────────────── */}
      {groups.map(({ members: list }) => {
        const cat = (list[0].category || 'other').toLowerCase();
        const catStats = countStatuses(list);
        return (
          <View key={`cat-${cat}`} style={{ marginBottom: space.sm }}>
            <CategoryHeader cat={cat} count={list.length} stats={catStats} />
            <CategoryGrid items={list} catKey={cat} entityIndex={index} servicesByHouse={servicesByHouse} backsByHouse={backsByHouse} town={settlement} rawById={rawById} voices={voices} />
          </View>
        );
      })}
    </PageChrome>
  );
}

function CategoryHeader({ cat, count, stats }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 3,
        paddingBottom: 2,
        borderBottom: `0.5pt solid ${palette.border}`,
      }}
      wrap={false}
    >
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: factionColors[cat] || palette.gold,
          marginRight: 5,
        }}
      />
      <Text style={{ ...type.label_em, color: palette.ink, fontSize: pt['9'] }}>
        {groupPrinted(cat)}
      </Text>
      <Text style={{ ...type.caption, color: palette.muted, marginLeft: 5, fontSize: pt['8'] }}>
        {count} {plural(count, 'institution')}
      </Text>
      <View style={{ flex: 1 }} />
      {stats.impaired > 0 && <Tag tone="bad">{stats.impaired} hampered</Tag>}
      {stats.degraded > 0 && <Tag tone="warn">{stats.degraded} reduced</Tag>}
      {stats.vulnerable > 0 && <Tag tone="warn">{stats.vulnerable} vulnerable</Tag>}
    </View>
  );
}

/**
 * 2-col grid of institution cards. Half the page width per card so the
 * category sections stack tighter and the chapter fits on one page in
 * the common case.
 */
function CategoryGrid({ items, catKey, entityIndex, servicesByHouse, backsByHouse, town, rawById, voices = null }) {
  const rows = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push([items[i], items[i + 1] || null]);
  }
  return (
    <View>
      {rows.map((pair, ri) => (
        <View key={`r-${catKey}-${ri}`} style={{ flexDirection: 'row', marginBottom: 3 }} wrap={false}>
          <View style={{ flex: 1, marginRight: 4 }}>
            {pair[0] && <InstitutionCard inst={pair[0]} idx={`${catKey}-${ri}-a`} entityIndex={entityIndex} services={servicesByHouse?.get(pair[0].name)} backs={backsByHouse?.get(institutionDisplayName(pair[0]))} town={town} raw={rawById?.get(pair[0].id)} voices={voices} />}
          </View>
          <View style={{ flex: 1 }}>
            {pair[1] && <InstitutionCard inst={pair[1]} idx={`${catKey}-${ri}-b`} entityIndex={entityIndex} services={servicesByHouse?.get(pair[1].name)} backs={backsByHouse?.get(institutionDisplayName(pair[1]))} town={town} raw={rawById?.get(pair[1].id)} voices={voices} />}
          </View>
        </View>
      ))}
    </View>
  );
}

function InstitutionCard({ inst, idx, entityIndex, services = [], backs = [], town = null, raw = null, voices = null }) {
  const status = (inst.status || 'healthy').toLowerCase();
  // Phase-D: this card is the anchor TARGET for any institution id reference.
  const anchor = anchorTarget(entityIndex, inst.id);
  const tone = STATUS_TONE[status] || 'muted';
  // §14 — custom institutions added by the user. Print equivalent of the web's
  // shimmering gold row: a gold tint (goldBg) + gold outline + a ✦ marker.
  const isCustom = String(inst.source || '').toLowerCase() === 'custom';
  // E17: the leaf's mark leads the description of ordinary times, as the Institutions tab's card prints it.
  const description = markedOnPage(town, 'house', raw, inst.description);
  const meta = [
    inst.subCategory ? { label: 'Type', value: humanize(inst.subCategory) } : null,
    inst.leader ? {
      label: 'Head',
      value: typeof inst.leader === 'string' ? inst.leader : (inst.leader.name || label(inst.leader)),
    } : null,
    inst.building ? {
      label: 'Building',
      value: typeof inst.building === 'string' ? inst.building : (inst.building.name || label(inst.building)),
    } : null,
    inst.staffing ? { label: 'Staff', value: inst.staffing } : null,
    inst.capacity ? { label: 'Capacity', value: inst.capacity } : null,
    inst.prominence ? { label: 'Scale', value: humanize(inst.prominence) } : null,
    inst.chainDepth != null ? { label: 'Chain', value: `depth ${inst.chainDepth}` } : null,
    // SW-8 RENAME-POWERS (the owner's map, B2): the source key `faction_boost` stays; its words leave the page.
    // ROUND THREE, ruling (b): the other sources ("Required", "Generated", "Cascade", "Coherence Repair")
    // are the generator's provenance, the PDF twin of the roster's "REQ": they leave the card. A house a
    // power raised says so in words; a custom house keeps its own mark.
    inst.source === 'faction_boost' ? { label: 'Source', value: 'Raised by a power' } : null,
    inst.founded ? {
      label: 'Established',
      value: typeof inst.founded === 'number' ? `${inst.founded}` : inst.founded,
    } : null,
  ].filter(Boolean);

  return (
    <View
      id={anchor}
      style={{
        padding: 5,
        ...edged(`0.4pt solid ${isCustom ? palette.gold : palette.border}`, `2pt solid ${palette[tone] || palette.muted}`),
        borderRadius: 2,
        backgroundColor: isCustom ? palette.goldBg : palette.card,
        minHeight: 60,
      }}
      wrap={false}
    >
      {/* Title row */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <Text style={{ ...type.body_em, color: palette.ink, fontSize: pt['10'] }}>
            {/* ROUND THREE, ruling (a): the card's title is the house's label, the one display leaf. */}
            {houseNameShownIn(raw || inst, town) /* NAMES BUILD 6 (CN-4): the door reads the record's own house, the stored name */}
          </Text>
          {isCustom && (
            <Text style={{ color: palette.gold, fontSize: pt['9'], marginLeft: 3 }}>*</Text>
          )}
        </View>
        {status !== 'healthy' && <Pill tone={tone}>{status === 'impaired' ? 'Hampered' : cap(status)}</Pill>}{/* W3 (E-130 point 3 (d)): a house's own status is an event's mark, not its supply */}
      </View>

      {/* Tags */}
      {inst.tags?.some((t) => String(t).toLowerCase() !== 'essential') && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 2 }}>
          {/* PLAIN LAST 1, row E13: the catalogue's own flag `essential` (a house the catalogue requires) is a key, not a word
              of what the house is, and is not printed; every other tag stands as a word ("Religious", "Housing"). */}
          {churchTagsShown(inst.tags, town).filter((t) => String(t).toLowerCase() !== 'essential').slice(0, 4).map((t, i) => ( /* SOUTH ASIAN BUILD 1, U1: the bare tag "church" by the culture */
            <Tag key={`tg-${idx}-${i}`} tone="muted">{label(t) || humanize(String(t))}</Tag>
          ))}
        </View>
      )}

      {meta.length > 0 && <KeyValRow pairs={meta} />}

      {description && (
        <Text style={{ ...type.body, fontSize: pt['8.5'], color: palette.second, marginTop: 2, lineHeight: 1.35 }}>
          {description}
        </Text>
      )}
      {/* THE CARD'S ONE QUOTE (S-G1), as the screen's card carries it */}
      {raw && (
        <CardVoice quotes={voices} kind="institution" id={institutionCardId(raw)} />
      )}

      {inst.statusReason && (
        <Text style={{
          ...type.caption,
          color: palette[tone] || palette.muted,
          fontSize: pt['7.5'],
          fontStyle: 'italic',
          marginTop: 1,
        }}>
          {inst.statusReason}
        </Text>
      )}

      {/* X-40/X-45: the powers the house stands behind, the screen's Backs line in print. ONE
          text line, label and names together: the two-text block in its own view (the shape
          the Services block uses below) made the renderer emit an invalid border geometry
          wherever a non-wrapping card met a page break once the heights changed (pdfkit
          "unsupported number"); a single line never did, measured lane by lane. */}
      {backs.length > 0 && (
        <Text style={{ ...type.caption, fontSize: pt['7.5'], color: palette.second, marginTop: 2 }}>
          <Text style={{ color: palette.muted }}>Backs </Text>
          {orderByName(backs, (b) => String(b)).join(' · ')}
        </Text>
      )}

      {services.length > 0 && (
        <View style={{ marginTop: 2 }}>
          <Text style={{ ...type.label_plain, fontSize: pt['7'], color: palette.muted }}>Services</Text>
          {orderByName(services, (svc) => institutionHouseLabel(svc.name)).map((svc, i) => (
            <Text key={`sv-${idx}-${i}`} style={{ ...type.caption, fontSize: pt['7.5'], color: palette.second }}>
              <Text style={{ color: palette.ink }}>{institutionHouseLabel(svc.name)}</Text>
              {((d) => (d ? `: ${d}` : ''))(markedOnPage(town, 'service', svc, svc.desc))}
            </Text>
          ))}
        </View>
      )}

      {inst.products?.length > 0 && (
        <View style={{ marginTop: 2 }}>
          <Text style={{ ...type.label_plain, fontSize: pt['7'], color: palette.muted }}>Produces</Text>
          <Text style={{ ...type.caption, fontSize: pt['7.5'], color: palette.second }}>
            {orderByName(inst.products.slice(0, 6).map(p => label(p) || humanize(String(p))).filter(Boolean), (w) => w).join(', ')}
          </Text>
        </View>
      )}

      {inst.requirements?.length > 0 && (
        <View style={{ marginTop: 2 }}>
          <Text style={{ ...type.label_plain, fontSize: pt['7'], color: palette.warn }}>Needs</Text>
          <Text style={{ ...type.caption, fontSize: pt['7.5'], color: palette.second }}>
            {orderByName(inst.requirements.slice(0, 6).map(r => label(r) || humanize(String(r))).filter(Boolean), (w) => w).join(', ')}
          </Text>
        </View>
      )}

      {inst.notableUnits && (
        <Text style={{ ...type.caption, fontSize: pt['7.5'], color: palette.muted, marginTop: 1 }}>
          <Text style={{ color: palette.faint }}>Notable: </Text>
          {typeof inst.notableUnits === 'string'
            ? inst.notableUnits
            : (Array.isArray(inst.notableUnits)
              ? orderByName(inst.notableUnits.map(label).filter(Boolean), (w) => w).join(', ')
              : '')}
        </Text>
      )}

      {inst.pressures?.length > 0 && (
        <View style={{ marginTop: 1 }}>
          <Text style={{ ...type.label_plain, fontSize: pt['7'], color: palette.bad }}>Pressures</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {inst.pressures.slice(0, 4).map((p, i) => (
              <Tag key={`pr-${idx}-${i}`} tone="warn">{label(p) || humanize(String(p))}</Tag>
            ))}
          </View>
        </View>
      )}

      {inst.plotHooks?.length > 0 && (
        <View style={{ marginTop: 2 }}>
          <Text style={{ ...type.label_plain, fontSize: pt['7'], color: palette.gold }}>Hooks</Text>
          {inst.plotHooks.slice(0, 2).map((h, i) => {
            const t = hookText(h);
            if (!t) return null;
            return (
              <View key={`ih-${idx}-${i}`} style={{ flexDirection: 'row', marginBottom: 1, alignItems: 'flex-start' }}>
                <Text style={{ color: palette.gold, marginRight: 3, fontSize: pt['8'] }}>•</Text>
                <Text style={{ ...type.body, fontSize: pt['8'], flex: 1, lineHeight: 1.3 }}>{t}</Text>
              </View>
            );
          })}
        </View>
      )}

      {inst.notes && (
        <Text style={{ ...type.italic, fontSize: pt['8'], color: palette.muted, marginTop: 2 }}>
          {inst.notes}
        </Text>
      )}
    </View>
  );
}

// ── Helpers ────────────────────────────────────────────────────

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

function countStatuses(list) {
  const out = { impaired: 0, degraded: 0, vulnerable: 0, healthy: 0 };
  for (const i of list) {
    const k = (i.status || 'healthy').toLowerCase();
    if (out[k] != null) out[k]++;
  }
  return out;
}

export default Institutions;
import { servicesShownOf } from '../../domain/display/townOffers.js'; // BH: the derived rows under each house's card; at the end of the file, so no cited line moves
import { orderByGroup, orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
import { printedGroupingOf } from '../../data/categoryVocabulary.js'; // LISTS W4: the stored category as printed
