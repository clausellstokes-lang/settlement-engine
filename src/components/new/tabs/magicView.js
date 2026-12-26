/**
 * tabs/magicView.js: THE MAGIC TAB'S VIEW (LOOK SYSTEMS 1, the twentieth chair's new look, 2026-12-14). What the Magic tab
 * (MagicTab.jsx, beside it) prints, read through the same helpers the tab called before its rebuild, moved here UNCHANGED
 * (LOOK-ALL-COMMON point B, the pattern of `proving/servicesView.js`), so that the tab reads what it read, field by field,
 * and draws it with the kit. It computes nothing new; each value is named by the symbol it carried in the tab:
 *   1. `posture`, `reliance`, `supply`, `relyFor`, `magicLine`, `magicFrozen`, `deity`, `magicCoupling`:
 *      magicOf;
 *   2. a facet's value and its printed word (the tab's `Facet`): facetValueOf, facetWordOf;
 *   3. the role rows the tab printed, each its band read through the one reader (`roleRowShown`): roleLinesOf;
 *   4. the dependence block's chain notes: dependenceNotesOf.
 */
import { orderByName } from '../../../design/organic/lookOrder.js';
import { printedName } from '../../../domain/display/printedNames.js';
import { deriveMagicPosture, deriveMagicRelianceView, deriveMagicSupplyView } from '../../../domain/display/dossierViewModel.js';
import { describeDeityEffects } from '../../../domain/display/deityEffects.js';
import { magicDeskRead } from '../magicDeskRead.js';
import { drawnAtMount } from '../../../domain/display/stateProse/dossierMounts.js';
import { chainPrintName } from '../../../domain/display/chainPrintName.js'; // COHERENCE-AGREE-6 (F1): what a chain prints under
import { religiousAcceptanceUnderHeresy } from '../../../domain/facts/heresyStance.js'; // HR2 (BAR6-CULTURE): the row reads the heresy flag the Faith tab's line reads
import { magicNoteShown } from '../../../domain/display/magicNoteShown.js'; import { magicRoleBandShown, magicRoleHeld, religiousAcceptanceShown } from '../../../domain/display/magicProvisionShown.js'; // X3 (TAIL-DISPLAY-ECON): the card's own note, one home
import { controlHeldBy, magicFacetShown } from '../../../domain/magicProfile.js';
import { hasGoodsAccount } from '../../../domain/fortune/fortuneLaw.js';
import { statusCase } from '../../../domain/display/labelCase.js';
import { magicRelyNamesPrinted, spokenList } from '../../../domain/display/magicMeasuresApart.js'; // PAGE-1 MAGIC: the reliance names, one home

/**
 * DS-DEF-9's position (the registry's first CROSS-TAB row, drawn on the Magic tab since T2-15; its id kept, as the
 * prose manifest keys on it). ONE lens at ONE position.
 */
export const MAGIC_DEPENDENCY_MOUNT = 'viability.magicDependency';

export const FACET_LABEL = {
  availability: 'Availability',
  legality: 'Legality',
  institutionalControl: 'Control',
  cost: 'Price',
  risk: 'Risk',
  religiousAcceptance: 'Religion',
};

/** The six facets A to Z by the label printed (LISTS 2, Part 12): the tab's order and the print's. */
export const FACET_ORDER = orderByName(['availability', 'legality', 'institutionalControl', 'cost', 'risk', 'religiousAcceptance'], (key) => FACET_LABEL[key]);

/** What a place that leans on its casters says where the desk has no line of its own: the tab's words and the print's. */
export const LEANS_ON_CASTERS = 'This place leans on its spellcasters: some of what it eats or makes, or some of the trouble it keeps at bay, depends on their work. If they were gone, it would show at once.';

/**
 * THE FACETS A PAGE LISTS. Where a settlement states what its services cost, the price of magic stands beside each service on
 * Services and nowhere else, so the row "Price" is left out here; an older settlement, which states none, keeps it.
 * @template {string} K @param {unknown} settlement @param {ReadonlyArray<K>} keys @returns {K[]}
 */
export const facetsShownOf = (settlement, keys) => isReadersCopy(settlement) ? keys.filter((key) => drawnForReader(settlement, 'reader:magic')?.facets?.[key] != null) : keys.filter((key) => key !== 'cost' || !hasGoodsAccount(settlement));

/**
 * WHETHER A ROLE ROW CAN PRINT (W2-C-LEAVES-SIDE item 7; BAR2-LABELS LB1): "absent" only where the record holds nothing
 * of the role (`magicProvisionShown.js :: magicRoleHeld`); a row that cannot be made true there is left out.
 * @param {unknown} settlement @param {string} role @param {unknown} band
 * @returns {boolean}
 */
function roleRowShown(settlement, role, band) {
  if (band !== 'absent') return true;
  return !magicRoleHeld(settlement, role);
}

/**
 * The page's reads, in the tab's order (the tab's own comments on each read stand in its history).
 * @param {any} settlement @param {{ publicDossier: boolean, playerView: boolean }} views
 */
export function magicOf(settlement, { publicDossier, playerView }) {
  const drawn = drawnForReader(settlement, 'reader:magic'); if (drawn !== undefined) return readersMagicOf(settlement, drawn);
  const posture = deriveMagicPosture(settlement);
  if (!posture.available) return { posture };
  // THE ONE RELIANCE READING DECIDES THE BLOCK (lane MAGIC, chair ruling 2, 2026-11-03).
  const reliance = deriveMagicRelianceView(settlement);
  // ROW 3 (W2-A-LEAVES): where the magic comes from, read from the leaf; nothing on the record, no line.
  const supply = deriveMagicSupplyView(settlement);
  // L1b / PAGE-1 MAGIC / PAGE-4 MAGIC-AUDIENCE: what relies on magic, through the one gate the Overview reads too.
  const relyFor = spokenList(magicRelyNamesPrinted(settlement));
  // THE PUBLIC BRANCH (SW-B7b): a shared page prints the lens the owner's player view drew; unstamped, SILENT.
  const magicProse = magicDeskRead(settlement, { publicDossier, playerView });
  const magicLine = drawnAtMount(MAGIC_DEPENDENCY_MOUNT, magicProse.arcaneReliance)?.sentence || null;
  const magicFrozen = posture.magicExists && reliance.reliesOnMagic;
  const deity = settlement?.config?.primaryDeitySnapshot || null;
  // The magic-legality coupling line, surfaced only when a MAJOR deity regulates.
  const magicCoupling = deity?.rankAxis === 'major'
    ? describeDeityEffects(deity).filter(e => /magic legality/i.test(e))
    : [];
  return { posture, reliance, supply, relyFor, magicLine, magicFrozen, deity, magicCoupling };
}

/** Magic as it was drawn for a reader's copy: how common it is, the law, who controls it, its cost, how the faith sees it; nothing of what leans on it. */
function readersMagicOf(settlement, drawn) {
  const posture = { available: drawn?.available === true, magicExists: drawn?.exists === true, display: String(drawn?.display ?? ''), roleLines: [], roles: {}, ...drawn?.facets };
  if (!posture.available) return { posture };
  return {
    posture, reliance: { shown: false, word: '', reliesOnMagic: false }, supply: { statable: false }, relyFor: '', magicLine: null, magicFrozen: false,
    deity: settlement?.config?.primaryDeitySnapshot || null, magicCoupling: Array.isArray(drawn?.coupling) ? drawn.coupling.filter((/** @type {unknown} */ line) => typeof line === 'string') : [],
  };
}

/** A facet's value (L1c, HR2: religious acceptance through its two readers). @param {any} settlement @param {any} posture @param {string} key */
export const facetValueOf = (settlement, posture, key) => (isReadersCopy(settlement) ? posture[key] : key === 'religiousAcceptance'
  ? religiousAcceptanceShown(settlement, religiousAcceptanceUnderHeresy(settlement, posture[key])) : key === 'institutionalControl' ? controlHeldBy(posture) : posture[key]);

/**
 * A facet's printed word, and whether the page capitalises it (the tab's `Facet`; TAIL-DISPLAY-ECON-3: a value naming
 * where it holds is printed as a sentence). Control, Price and Religion are said in the words of sheet 10, row 1134
 * (`magicProfile.js :: magicFacetShown`); the stored words stay.
 * @param {string} key @param {unknown} value @returns {{ word: unknown, capitalized: boolean }}
 */
export function facetWordOf(key, value) {
  const shown = magicFacetShown(key, value);
  const sentence = typeof shown === 'string' && shown !== value;
  const outside = typeof value === 'string' && value.includes(' outside ');
  const word = typeof shown === 'string' ? (sentence || outside ? shown.charAt(0).toUpperCase() + shown.slice(1) : shown.replace(/_/g, ' ')) : shown;
  return { word, capitalized: !sentence && !outside };
}

/**
 * The uses of magic, each a label and its band (sheet 10, row 1133; X32, BAR3-LABELS L1: the band through its one reader).
 * @param {any} settlement @param {any} posture @returns {{ label: string, value: string }[]}
 */
export const roleLinesOf = (settlement, posture) => orderByName(posture.roleLines
  .map((line, i) => [line, Object.keys(posture.roles || {})[i]])
  .map(([line, role]) => [line, role, String(magicRoleBandShown(settlement, role, posture.roles?.[role]))])
  .filter(([, role, band]) => roleRowShown(settlement, role, band))
  .map(([line, , band]) => ({ label: line.slice(0, line.indexOf(':')), value: band.charAt(0).toUpperCase() + band.slice(1) })), (row) => row.label); // A to Z last of all: a line and its role are paired by place above

/** @param {{ label: string, note: unknown }[]} rows one line a note, its chains named together, each with one capital */
function joinedByNote(rows) {
  const byNote = new Map();
  for (const { label, note } of rows) byNote.set(note, [...(byNote.get(note) || []), statusCase(label)]);
  return [...byNote].map(([note, labels]) => ({ label: labels.join(', '), note: String(note).charAt(0).toLowerCase() + String(note).slice(1) }));
}

/** The dependence block's chain notes, each with the name its chain prints under (the card's own note, one home). @param {any} settlement */
export const dependenceNotesOf = (settlement) => joinedByNote(orderByName(chainsOnPage(settlement)
  .map((/** @type {any} */ c) => [c, magicNoteShown(c, settlement)]).filter(([, note]) => note)
  .map(([c, note]) => ({ label: String(printedName(chainPrintName(c, settlement).label)), note })), ({ label }) => label));
import { chainsOnPage } from '../../../domain/display/chainsOnPage.js'; // E5: the chains a page prints
import { drawnForReader, isReadersCopy } from '../../../domain/display/readersCopyMark.js'; // a reader's copy says what was drawn for it; at the end of the file, so no cited line moves
