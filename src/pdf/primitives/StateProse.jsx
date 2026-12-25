/**
 * StateProse — the PRINT side of the dossier's fifty-one sentence-rung positions.
 *
 * ── WHAT IT IS ───────────────────────────────────────────────────────────────────────
 * The screen renders each mounted position as one woven paragraph through `ProseBlock`.
 * This is that component's twin for the page: one passage per position, in page order,
 * in the print prose slot (`theme.js` `type.prose` — Lora 10.5 / 1.55) and in ITALIC,
 * because every one of the screen's call sites sets `fontStyle:'italic'` and the voice the
 * corpus writes in is the same voice on both surfaces.
 *
 * ── ⛔ IT CARRIES NO DESK, AND THAT IS THE WHOLE POINT ───────────────────────────────
 * The paragraphs arrive already built, as plain strings, on the `stateProse` prop that
 * `utils/generateSettlementPDF.js` computes on the MAIN THREAD and posts to the render
 * worker. `src/pdf/**` therefore never imports `domain/display/stateProse/**`: the corpus
 * leaves (182 kB general, 90 kB economy, and five more) stay out of the worker bundle that
 * is fetched during the export the user is already waiting on, and out of every byte budget
 * `tests/build/vendorPdfLazy.test.js` prices.
 *
 * ── SILENCE IS THE DEFAULT ───────────────────────────────────────────────────────────
 * An absent prop, an absent tab and an absent position all render NOTHING. That is R-DST-K
 * — the corpus being silent about a state must never blank or placeholder the page — and it
 * is why there is no empty-state branch here. A pre-`stateProse` caller (a test that builds
 * `SettlementPDF` by hand, the campaign book, the foundry module) therefore produces exactly
 * the bytes it produced before.
 *
 * ── NO BOX, AND THE PAGE'S OWN HEADINGS (row 1469) ───────────────────────────────────
 * A paragraph stands on the bare page under the heading it speaks of. A chapter that draws
 * that heading itself hands the position in `mounts`, right under it, and the paragraph
 * prints with no label of its own; a chapter that hands none prints every position in page
 * order, each under the heading below. A paragraph that opens a chapter has no label.
 *
 * @enforced-by tests/pdf/statePrintParity.test.jsx
 */
import { View } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { Heading } from './Heading.jsx';
import { proseToPlainText } from './ProseText.jsx';
import { type, space } from '../theme.js';
import { safe } from '../lib/format.js';

/**
 * The heading over one position: the settlement's page's own, one capital (rows 1468 and
 * 1469). A position with no entry prints with no heading: a missing label never swallows a
 * paragraph, and the paragraphs that open Economics, Outlook, Services and Daily life, and
 * the Overview's lines on the market and the offices (row 1498), have none by design.
 *
 * No `war.*` rows: the three war positions are print-deferred (see printProse.js).
 * @type {Readonly<Record<string, string>>}
 */
const HEADING_OF = Object.freeze({
  'overview.stressorLifecycle': 'The pressure from outside',
  'overview.activeConditions': 'What the settlement is living through',
  'overview.crisisBanners': 'Active crisis',
  'overview.populationDirection': 'Population',
  'power.legitimacyBanner': 'Public legitimacy',
  'power.stabilityHeader': 'Stability',
  'power.criminalUnderside': 'Crime and the hall',
  'power.rulingStructure': 'The shape of authority',
  'power.succession': 'Rule and succession',
  'defense.postureHeader': 'Guard assessment',
  'defense.threatAssessment': 'Threat assessment',
  'defense.militaryStatus': 'Active crisis',
  'defense.supportingCapabilities': 'Supporting capabilities',
  'defense.armedForces': 'Armed forces & fortifications',
  'defense.wallRationale': 'Armed forces & fortifications',
  'defense.criminalStructure': 'Crime & public order',
  'defense.publicOrder': 'Crime & public order',
  'viability.magicDependency': 'Reliance on magic',
  'economics.foodSecurity': 'Food security',
  'economics.commercialProfile': 'Income sources',
  'economics.shadowEconomy': 'Shadow economy',
  'economics.exportPosture': 'Exports',
  'economics.craftReason': 'Supply chains',
  'economics.upstreamSupply': 'Upstream supply',
  'economics.tradeFlow': 'Live trade flow',
  'resources.groundAndWorkings': 'Resource exploitation',
  'history.founded': 'Founding',
  'history.identity': 'What the years have made of it',
  'relationships.network': 'The neighbours it keeps',
  'faith.patronSeat': 'The patron seat',
  'faith.creedStanding': 'The creed\'s standing',
  'faith.templeGround': 'The faith and the town\'s other powers',
});

/**
 * The positions of one tab that have a paragraph, in page order: all of them, or those named.
 * @param {Record<string, Record<string, string>>|null|undefined} stateProse @param {string} tab @param {readonly string[]} [mounts]
 * @returns {Array<[string, string]>}
 */
export function statePositions(stateProse, tab, mounts) {
  const rows = stateProse && typeof stateProse === 'object' ? stateProse[tab] : null;
  if (!rows || typeof rows !== 'object') return [];
  return Object.entries(rows)
    .filter(([mount, p]) => typeof p === 'string' && p !== '' && (!mounts || mounts.includes(mount)));
}

/**
 * Every position one chapter carries, in page order.
 *
 * ⚠ THE ORDER IS THE BUILDER'S INSERTION ORDER, not a list held here. `buildPrintProse`
 * inserts each position in the order the screen reads it and the object's string keys keep
 * it; a second ordered list in this file would be a table that drifts from the page.
 *
 * @param {object} props
 * @param {Record<string, Record<string, string>>|null|undefined} [props.stateProse] the
 *   whole tab → mount → paragraph map, as `generateSettlementPDF` built it.
 * @param {string} props.tab the tab key this chapter is the print twin of.
 * @param {readonly string[]} [props.mounts] only these positions, with no heading: the chapter
 *   has drawn it above them.
 */
export function StateProse({ stateProse, tab, mounts }) {
  const entries = statePositions(stateProse, tab, mounts);
  if (entries.length === 0) return null;
  return (
    <>
      {entries.map(([mount, paragraph], i) => {
        const heading = mounts ? null : HEADING_OF[mount];
        const said = i > 0 && heading === HEADING_OF[entries[i - 1][0]];
        return (
          <View key={mount} style={{ marginBottom: space.sm }}>
            {heading && !said && <Heading level={3} marginTop={space.xs} marginBottom={3}>{heading}</Heading>}
            <Text style={{ ...type.prose, fontStyle: 'italic' }}>{safe(proseToPlainText(paragraph))}</Text>
          </View>
        );
      })}
    </>
  );
}

export default StateProse;
