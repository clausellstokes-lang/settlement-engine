/**
 * Services — chapter 08a. The DM-at-table reference: "what can my players
 * actually buy here?" Lodging, food, equipment, magic, healing, info,
 * transport, legal, employment, entertainment, criminal.
 *
 * Layout: a 2-column grid of the kinds of service, each its heading, its count in
 * brackets and its services on the bare page. Notable absences follow. The supply
 * chains print once, in Economics (row 1530).
 *
 * Companion chapter: Institutions (08b) — the per-category institution cards
 * with status, leadership, building, hooks, etc. Splitting them keeps each
 * page focused: this one for player-facing transactions, the other for the
 * factional/political map of who runs what.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import {
  ChapterBand, Tag,
} from '../primitives/Dense.jsx';
import { Heading } from '../primitives/Heading.jsx';
import { Pill } from '../primitives/Pill.jsx';
import { type, palette, space, pt } from '../theme.js';
import { humanize, label, stripZwnj } from '../lib/format.js';
import { tokenCase } from '../../domain/display/labelCase.js';
import { StateProse } from '../primitives/StateProse.jsx';
import { institutionHouseLabel, institutionHouseLabelShownIn, nameMarkPrinted } from '../../domain/display/institutionDisplayNameShown.js'; // NAMES BUILD 6 (CN-4): a pill's house through the door
// RS-14: the card titles read the one label map the screen and the list of absences read.
import { serviceLabel, SERVICE_LABELS } from '../../domain/display/servicesDisplay.js';
import { thorpePrinted } from '../../domain/display/thorpePrinted.js'; // row 1463
// TAIL-EXPORTS-PDF-2 (rulings E3/E17): under a crisis a service that lives on what it stops is marked by the
// tabs' one leaf (domain/display/crisisStoppedRow.js): a pill, which prints no description, takes the leaf's word after
// its name, as the Institutions tab's doors do; the chapter says once, under its band, that its rows are of ordinary times. The words are the leaf's.
import { ordinaryTimesOnPage, stoppedWordOnPage, shortOnPage } from '../lib/crisisMarksOnPage.js';
// PDF-CURE AR-14 (the fifteenth chair's ruling, 2026-12-04; ACCEPT A STOP-10): a service of the failed venture's house carries
// the mark the owner's Services tab gives its row (the leaf's gate, `crisisStoppedRow.js :: rowShortOf`, in
// `supplyStory.js :: ventureMarkText`'s words), and a mark that says the house sells nothing leaves the buyable figure.
import { isVentureMark } from '../../domain/display/crisisStoppedRow.js';
import { ventureMarkText } from '../../domain/facts/supplyStory.js';

/** The kinds of service, A to Z as the chapter prints them (LISTS 164). */
const SERVICE_KINDS = orderByName(Object.keys(SERVICE_LABELS), serviceLabel);

/**
 * The venture marks that say the house sells nothing (AR-14): "Abandoned". The other mark `ventureMarkText` gives,
 * "Failing", is a house still trading: its rows carry the mark and stay buyable.
 */
const UNBUYABLE_VENTURE_MARKS = new Set([ventureMarkText(/** @type {any} */ ({ venture: 'abandoned' }))]);

/** The venture's mark the page gives this row, or null. @param {unknown} town @param {unknown} svc @returns {string | null} */
function ventureMarkOnPill(town, svc) {
  if (!svc || typeof svc !== 'object') return null;
  const mark = shortOnPage(/** @type {any} */ (town), 'service', /** @type {any} */ (svc));
  return isVentureMark(mark) ? /** @type {string} */ (mark) : null;
}

/** @param {unknown} town @param {unknown} svc */
const buyableOnPage = (town, svc) => !UNBUYABLE_VENTURE_MARKS.has(/** @type {string} */ (ventureMarkOnPill(town, svc)));

export function Services({ settlement, chapter = null, narrativeMode, vm, stateProse }) {
  const s = vm.services || {};
  // BH: the owner's document lists the rows a town offers because it holds their house, after its stored rows; the
  // absences are read off the same list, so a category a derived row fills is not named absent.
  const available = /** @type {Record<string, unknown>} */ (servicesShownOf(settlement, { audience: 'owner', stored: s.available }) || {});
  const absences = orderByName(deriveNotableAbsences(s.tier, available), (a) => a.label);
  const cats = SERVICE_KINDS
    .map(k => ({ key: k, items: orderByName(normalizeServiceList(available[k]), (svc) => svcLabel(svc, settlement)) }))
    .filter(c => c.items.length > 0);
  const priceOf = pricesShownOf(settlement);
  const ordinaryLine = ordinaryTimesOnPage(settlement, [
    ...cats.flatMap((c) => c.items).filter((svc) => svc && typeof svc === 'object').map((svc) => /** @type {const} */ (['service', svc])),
  ]);

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Services"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      {priceOf && cats.length > 0 && <Text style={{ ...type.body, color: palette.second }}>{USUAL_UNLESS_GIVEN}</Text>}

      {/* ── The mounted state prose (the screen's ProseBlock positions) ── */}
      <StateProse stateProse={stateProse} tab="services" />
      {ordinaryLine && (
        <Text style={{ ...type.italic, color: palette.second, fontSize: pt['8.5'], marginBottom: space.xs }}>{ordinaryLine}</Text>
      )}

      {cats.length === 0 && (
        <Text style={{ ...type.body, color: palette.muted, fontStyle: 'italic' }}>
          No services recorded.
        </Text>
      )}

      {/* ── 2-col grid of service categories ──────────────────── */}
      <CategoryGrid cats={cats} town={settlement} priceOf={priceOf} />

      {/* ── Notable absences ──────────────────────────────────── */}
      {absences.length > 0 && (
        <View wrap={false}>
          <Heading level={3} marginTop={space.sm} marginBottom={3}>{`Usual in a ${thorpePrinted(settlement?.tier || 'settlement')}, missing here`}</Heading>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {absences.map((a, i) => (
              <Tag key={`abs-${i}`} tone="warn">
                {/* RS-18: the list names a category exactly as its own heading does, the
                    one label (servicesDisplay.js) through the same ladder. */}
                {a && typeof a === 'object' && a.key
                  ? tokenCase(stripZwnj(serviceLabel(a.key)))
                  : (label(a) || humanize(String(a)))}
              </Tag>
            ))}
          </View>
        </View>
      )}
    </PageChrome>
  );
}

function CategoryGrid({ cats, town, priceOf }) {
  // Render in pairs so each row is two columns side-by-side, a hairline between two rows.
  const rows = [];
  for (let i = 0; i < cats.length; i += 2) {
    rows.push([cats[i], cats[i + 1] || null]);
  }
  return (
    <View>
      {rows.map((pair, ri) => (
        <View key={`row-${ri}`} wrap={false} style={{ flexDirection: 'row', paddingVertical: 4, borderBottom: `0.3pt solid ${palette.border}` }}>
          <View style={{ flex: 1, marginRight: 12 }}>
            {pair[0] && <CategoryCard cat={pair[0]} town={town} priceOf={priceOf} />}
          </View>
          <View style={{ flex: 1 }}>
            {pair[1] && <CategoryCard cat={pair[1]} town={town} priceOf={priceOf} />}
          </View>
        </View>
      ))}
    </View>
  );
}

function CategoryCard({ cat, town, priceOf }) {
  const buyable = cat.items.filter((svc) => buyableOnPage(town, svc)).length;
  return (
    <View>
      {/* AR-14c (the chair's ruling, 2026-12-04): the count follows the buyable figure; a kind left with none prints (0)
          over its marked rows. */}
      <Heading level={3} marginTop={0} marginBottom={3}>{`${tokenCase(stripZwnj(serviceLabel(cat.key)))} (${buyable})`}</Heading>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cat.items.map((svc, i) => {
          // §14: a custom service carries the print's custom mark "*".
          const custom = svc && typeof svc === 'object' && (svc.custom === true || svc.source === 'custom');
          // AR-14: after the door word, the venture's mark the page gives the row, in its words; then its price, where it isn't the usual one
          const marks = custom ? [] : [svc && typeof svc === 'object' ? stoppedWordOnPage(town, 'service', svc) : null, ventureMarkOnPill(town, svc)];
          const word = [...marks, unusualPriceWord(priceOf, svc)].filter(Boolean).join(', ');
          return (
            <Pill key={`svc-${cat.key}-${i}`} tone={cat.key === 'criminal' ? 'bad' : 'ink'}>
              {`${lineBritish(svcLabel(svc, town))}${word ? ` (${word})` : ''}${custom ? ' *' : ''}`}
            </Pill>
          );
        })}
      </View>
    </View>
  );
}

function normalizeServiceList(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean);
  if (typeof raw === 'object') {
    return Object.entries(raw)
      .map(([name, v]) => (v && typeof v === 'object' ? v : (v ? { name } : null)))
      .filter(Boolean);
  }
  return [];
}

function svcLabel(svc, town = null) { // NAMES BUILD 6 (CN-4): handed the chapter's town; a service's own name is no house's (N-45 point 5)
  if (!svc) return '';
  // §934.13 — every arm goes through the label seam. `humanize` returns any string
  // containing whitespace unchanged, so it composes with the seam's authored case
  // rather than title-casing 'Access to a house of worship'.
  // ROUND THREE, ruling (a): through the house's label, the one display leaf (no catalogue count
  // range, household range, gate or condition).
  if (typeof svc === 'string') return humanize(nameMarkPrinted(institutionHouseLabel(svc)));
  return humanize(nameMarkPrinted(institutionHouseLabel(svc))) ||
         (svc.institution ? humanize(institutionHouseLabelShownIn(svc.institution, town)) : '');
}

export default Services;

import { servicesShownOf } from '../../domain/display/townOffers.js'; // BH: the derived rows the owner's document lists; at the end of the file, so no cited line moves
import { deriveNotableAbsences } from '../../domain/display/servicesDisplay.js'; // BH: the absences read off the list the chapter prints
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
import { lineBritish } from '../../domain/display/servicesLineBritish.js'; // a service's own name in the one spelling (row 335); at the end of the file, so no cited line moves
import { USUAL_UNLESS_GIVEN, pricesShownOf, unusualPriceWord } from '../../domain/display/priceShown.js'; // at the end of the file, so no cited line moves
