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
import { ChapterBand, LabelBlock, WordColumns, starred } from '../primitives/Dense.jsx';
import { Heading } from '../primitives/Heading.jsx';
import { type, palette, space, pt, SIZE } from '../theme.js';
import { CUSTOM_MARK, KeyLine } from './Register.jsx';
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
import { ordinaryTimesOnPage, stoppedWordOnPage } from '../lib/crisisMarksOnPage.js';
// PDF-CURE AR-14 (the fifteenth chair's ruling, 2026-12-04; ACCEPT A STOP-10): a service of the failed venture's house carries
// the mark the owner's Services tab gives its row (`supplyShown.js :: rowVentureMark`, in
// `supplyStory.js :: ventureMarkText`'s words), and a mark that says the house sells nothing leaves the buyable figure.
import { rowVentureMark } from '../../domain/display/supplyShown.js';
import { ventureMarkText } from '../../domain/facts/supplyStory.js';

/** The kinds of service, A to Z as the chapter prints them (LISTS 164). */
const SERVICE_KINDS = orderByName(Object.keys(SERVICE_LABELS), serviceLabel);

/**
 * The venture marks that say the house sells nothing (AR-14): "Abandoned". The other mark `ventureMarkText` gives,
 * "Failing", is a house still trading: its rows carry the mark and stay buyable.
 */
const UNBUYABLE_VENTURE_MARKS = new Set([ventureMarkText(/** @type {any} */ ({ venture: 'abandoned' }))]);

/** The venture's mark the page gives this row, or null. @param {unknown} town @param {unknown} svc @returns {string | null} */
const ventureMarkOnPill = (town, svc) => (svc && typeof svc === 'object' ? rowVentureMark(town, 'service', svc) : null);

/** @param {unknown} town @param {unknown} svc */
const buyableOnPage = (town, svc) => !UNBUYABLE_VENTURE_MARKS.has(/** @type {string} */ (ventureMarkOnPill(town, svc)));

export function Services({ settlement, chapter = null, narrativeMode, vm, stateProse }) {
  const s = vm.services || {};
  // BH: the owner's document lists the rows a town offers because it holds their house, after its stored rows; the
  // absences are read off the same list, so a category a derived row fills is not named absent.
  const available = /** @type {Record<string, unknown>} */ (servicesShownOf(settlement, { audience: vm.reader ? 'reader' : 'owner', stored: s.available }) || {});
  const absences = orderByName(deriveNotableAbsences(s.tier, available), (a) => a.label);
  const cats = SERVICE_KINDS
    .map(k => ({ key: k, items: orderByName(normalizeServiceList(available[k]), (svc) => svcLabel(svc, settlement)) }))
    .filter(c => c.items.length > 0);
  const priceOf = pricesSaidOf(settlement);
  const ordinaryLine = ordinaryTimesOnPage(settlement, [
    ...cats.flatMap((c) => c.items).filter((svc) => svc && typeof svc === 'object').map((svc) => /** @type {const} */ (['service', svc])),
  ]);

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Services"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      {priceOf && cats.length > 0 && <Text style={{ ...type.body, color: palette.second }}>{vm.reader ? 'Price: usual, where none is given.' : USUAL_UNLESS_GIVEN}</Text>}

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
      {cats.some((c) => c.items.some(isCustom)) && <KeyLine marks={[CUSTOM_MARK]} />}

      {/* ── Notable absences ──────────────────────────────────── */}
      {absences.length > 0 && !(vm.reader && cats.length === 0) && (
        <View wrap={false}>
          <Heading level={3}>{`Usual in a ${thorpePrinted(settlement?.tier || 'settlement')}, missing here`}</Heading>
          {/* RS-18: the list names a category exactly as its own heading does, the
              one label (servicesDisplay.js) through the same ladder. */}
          <WordColumns items={absences.map((a) => (a && typeof a === 'object' && a.key ? tokenCase(stripZwnj(serviceLabel(a.key))) : (label(a) || humanize(String(a)))))} />
        </View>
      )}
    </PageChrome>
  );
}

/** A service the maker wrote. @param {any} svc */
const isCustom = (svc) => Boolean(svc && typeof svc === 'object' && (svc.custom === true || svc.source === 'custom'));

function CategoryGrid({ cats, town, priceOf }) {
  if (!cats.length) return null;
  return <View style={{ borderTop: `0.75pt solid ${palette.ink}`, marginTop: 8 }}>{cats.map((cat, i) => <CategoryCard key={cat.key} first={i === 0} cat={cat} town={town} priceOf={priceOf} />)}</View>;
}

function CategoryCard({ cat, town, priceOf, first = false }) {
  const buyable = cat.items.filter((svc) => buyableOnPage(town, svc)).length;
  const said = cat.items.map((svc) => {
    const custom = isCustom(svc);
    const priceSaid = priceOf?.(svc);
    const marks = custom ? [] : [svc && typeof svc === 'object' && !priceSaid?.saysLack ? stoppedWordOnPage(town, 'service', svc) : null, ventureMarkOnPill(town, svc)];
    const price = priceSaid?.words ?? null;
    const word = [...marks.map((mark) => (price ? mark?.replace(/\.$/, '') : mark)), price].filter(Boolean).join(', ');
    return { name: `${lineBritish(svcLabel(svc, town))}${custom ? ' *' : ''}`, word };
  });
  const per = Math.ceil(said.length / 2);
  return (
    <LabelBlock first={first} labelWidth={88} labelTop={1.4} label={`${tokenCase(stripZwnj(serviceLabel(cat.key)))} (${buyable})`}>
      <View style={{ flexDirection: 'row' }}>
        {[said.slice(0, per), said.slice(per)].map((half, c) => (
          <View key={c} style={{ flex: 1, paddingRight: c ? 0 : 14 }}>
            {half.map((s, i) => (
              <Text key={i} style={{ ...type.body, fontSize: SIZE.register, lineHeight: 1.29 }}>{starred(s.name)}{s.word ? <Text style={{ ...type.small, color: palette.muted }}>{`  ${s.word}`}</Text> : null}</Text>
            ))}
          </View>
        ))}
      </View>
    </LabelBlock>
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
import { USUAL_UNLESS_GIVEN, pricesSaidOf } from '../../domain/display/priceShown.js'; // at the end of the file, so no cited line moves

