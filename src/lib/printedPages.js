/**
 * lib/printedPages.js: THE PAGES "MAGIC" AND "TRADITIONS" FOR THE PRINT, composed as the maker's own pages show them
 * (2026-12-26). The site's two tabs read `components/new/tabs/magicView.js` and `traditionsView.js`; the printed dossier
 * may read nothing of src/components, so the page that asks for the PDF composes both here and hands them over as plain
 * words, as it does the quotes and the rumours. `src/pdf/sections/Magic.jsx` and `Traditions.jsx` draw them.
 *
 * THE OWNER'S VIEW, unless a reader's is asked for (the players' PDF, `playersPagesOf` at the end of this file, the one that asks).
 * What the site leaves out, the print leaves out; two things are the print's own: a rite with no keeper or no last outcome has no such line (the page sets a short dash), and the line
 * on a deity stands only in an export that may name one.
 *
 * The site's last step but one (`thorpePrinted`) is taken here, where the page takes it; the last (`townPrinted`) is the
 * document's own, in its Text. Reached late, with the export; never from src/pdf.
 * @enforced-by tests/lib/printedPages.test.jsx, tests/pdf/sheetReachesTheDocument.test.jsx
 */
import {
  FACET_LABEL, FACET_ORDER, LEANS_ON_CASTERS, dependenceNotesOf, facetValueOf, facetWordOf, facetsShownOf, magicOf, roleLinesOf,
} from '../components/new/tabs/magicView.js';
import { traditionRowOf, traditionsInOrder } from '../components/new/tabs/traditionsView.js';
import { descriptionSetOf, sameWindowPlan, shownTraditionsOf } from '../domain/traditions/shownTraditions.js';
import { describeTradition } from '../domain/traditions/traditionDescription.js';
import { traditionCardId } from '../domain/voices/cardIds.js';
import { thorpePrinted } from '../domain/display/thorpePrinted.js';
import { chipDirection, directionWordOf, kindLabelOf, webShownOf } from '../components/new/tabs/powerView.js';
import { groupRelationships } from '../domain/dossier/powerStrata.js';
import { churchLineShown } from '../domain/display/churchLinesElsewhere.js';
import { tieLineShown } from '../domain/display/tieLineShown.js';

/**
 * @typedef {Object} PrintedMagic the page "Magic", in the site's order
 * @property {'none-recorded' | 'no-magic' | 'magic'} state
 * @property {string | null} line the page's one line where there is nothing else to say ('none-recorded', 'no-magic')
 * @property {Array<[string, string]>} standing "Magic in this settlement": label and word
 * @property {Array<[string, string]>} uses "Uses of magic": label and band
 * @property {{ row: string[] | null, line: string | null, notes: string[] } | null} reliance "Reliance on magic": the reading and what it is
 *   said of (the first is set bold), the line under it, a note for each chain
 * @property {string[]} deity "Deity and magic"
 */
/**
 * @typedef {Object} PrintedTradition one rite of the page "Traditions"
 * @property {string} name @property {string} word what it is kept with, the small word beside its name
 * @property {string | null} when its line of the calendar; none for a maker's own rite
 * @property {string} text its description; '' where none is composed
 * @property {string | null} card the key of its quote among the document's (`voiceQuotes`)
 * @property {string | null} keptBy @property {string | null} lastHeld @property {string | null} provenance
 * @property {boolean} own whether the maker wrote it
 */

/** Every word's first letter raised, as the page's style sheet raises it. @param {string} words */
const raised = (words) => words.replace(/(^|[\s(-])(\p{Ll})/gu, (_, before, letter) => before + letter.toUpperCase());

/**
 * @param {any} record the record that is printed @param {{ faithUnlocked?: boolean, reader?: boolean }} [options] whether this export may name a deity;
 *   `reader`, a reader's copy, read as the shared page reads it
 * @returns {PrintedMagic}
 */
export function printedMagicOf(record, { faithUnlocked = false, reader = false } = {}) {
  const bare = { standing: [], uses: [], reliance: null, deity: [] };
  const m = magicOf(record, { publicDossier: reader, playerView: reader });
  if (!m.posture.available) return { state: 'none-recorded', line: 'No magic recorded.', ...bare };
  const { posture, reliance, supply, relyFor, magicLine, magicFrozen, deity, magicCoupling } = /** @type {any} */ (m);
  if (!posture.magicExists) return { state: 'no-magic', line: String(posture.display ?? ''), ...bare };

  const read = reliance.shown && supply.statable;
  return {
    state: 'magic',
    line: null,
    standing: facetsShownOf(record, FACET_ORDER).map((key) => {
      const { word, capitalized } = facetWordOf(key, facetValueOf(record, posture, key));
      const said = String(word ?? '');
      return [FACET_LABEL[/** @type {keyof typeof FACET_LABEL} */ (key)], capitalized ? raised(said) : said];
    }),
    uses: roleLinesOf(record, posture).map(({ label, value }) => [label, value]),
    reliance: read || magicFrozen || magicLine ? {
      row: read ? [
        String(reliance.word), relyFor && `for ${relyFor.toLowerCase()}`,
        supply.supply && `supplied by ${thorpePrinted(supply.supplyInSentence || supply.supply)}`,
      ].filter(Boolean) : null,
      line: magicLine || (magicFrozen ? LEANS_ON_CASTERS : null),
      notes: magicFrozen ? dependenceNotesOf(record).map(({ label, note }) => `${label}: ${note}`) : [],
    } : null,
    deity: faithUnlocked ? magicCoupling.map((/** @type {string} */ line) => `${deity.name}: ${line}.`) : [],
  };
}

/**
 * The rites in the page's order: the live world's register where the town has one, else its founding rites with the maker's own.
 * @param {any} record the record that is printed
 * @param {{ customTraditions?: unknown, nameById?: Record<string, unknown> | null }} [options] the maker's library; the campaign's settlements by id
 * @returns {PrintedTradition[]}
 */
export function printedTraditionsOf(record, { customTraditions = null, nameById = null } = {}) {
  const { preview, recs } = shownTraditionsOf(record, customTraditions);
  const rows = traditionsInOrder(recs);
  const weeksAsOf = sameWindowPlan(rows);
  const set = descriptionSetOf(record, 'owner', customTraditions);
  return rows.map((/** @type {any} */ rec) => {
    const { owner, outcome, provenance, motifChip, when } = traditionRowOf(rec, preview, weeksAsOf.get(rec.id) ?? null, null, (id) => nameById?.[id]);
    const described = describeTradition(rec, record, { audience: 'owner', set });
    return {
      name: String(rec.name || 'An observance'),
      word: [motifChip, rec.suppressedBy ? 'set aside under an overlord' : ''].filter(Boolean).join(' · '),
      when,
      text: thorpePrinted(described ? described.text : ''),
      card: traditionCardId(rec, !preview),
      keptBy: !preview && (rec.ownerLabel || rec.ownerKey) ? thorpePrinted(String(owner)) : null,
      lastHeld: !preview && rec.lastOutcome ? String(outcome) : null,
      provenance: provenance || null,
      own: String(rec.id ?? '').startsWith('custom:'),
    };
  });
}

/** @typedef {{ kind: string, ties: Array<{ name: string, words: string }> }} PrintedTies the ties of one kind: the two powers, how the tie is going, and its line */

/**
 * "Ties between the powers", as the page Power lists them (PowerTab.jsx :: TheWeb): the kinds A to Z, in each the pairs A to Z.
 * @param {any} record the record that is printed @returns {PrintedTies[]}
 */
export function printedTiesOf(record) {
  const rows = record?.powerStructure?.factionRelationships;
  const groups = groupRelationships((Array.isArray(rows) ? rows : []).map((t) => (t && typeof t === 'object' ? { ...t, narrative: churchLineShown(tieLineShown(t.narrative), record) } : t)));
  return webShownOf(groups).map((/** @type {any} */ g) => ({
    kind: kindLabelOf(g.kind),
    ties: g.edges.map((/** @type {any} */ e) => {
      const going = chipDirection(e);
      return { name: `${e.pair[0]} and ${e.pair[1]}${going ? ` · ${directionWordOf(going)}` : ''}`, words: String(thorpePrinted(e.narrative || '')) };
    }),
  }));
}

/* ── FOR THE PLAYERS ──────────────────────────────────────────────────────────────────────────────────────────────── */
