/**
 * domain/display/institutionDescShown.js — A HOUSE's DESCRIPTION AS PRINTED (SURVEY S-A, the chair's ruling S-A-1).
 *
 * A house's description is drawn at birth (`generators/steps/institutionDescDraw.js`) against the record as it stood
 * then, and stored in `inst.desc`. Later passes move the record under it: `cascadePass` adds the docks after the customs
 * house's line was drawn "by road"; the terrain is written after the charcoal burner's line was drawn for a place with
 * no forest; a siege the draw did not read stands at the end. Where the description prints, its draw-time sibling set
 * (`institutionDescVariants.js :: DESC_VARIANT_SIBLINGS`, the table the draw and the close-time re-read
 * `assembleSettlement.js :: readHouseDescsLate` resolve) is re-answered on the FINAL record, by the door's own rule
 * (`facts/lineOnFinal.js`): the original where the record admits it, else its twin; nothing admitted keeps the stored
 * line (the slot is never emptied, as at the draw). A description the DM edited (the edits ledger's institution record
 * at `desc`, S-A-3) and one the tables do not know (a custom house's) print as written. No birth moves.
 *
 * THE AUDIENCE IS STATED (S-A-4): every caller says whose page it prints (`owner` or `reader`), from the page's own
 * source (`OutputContainer`'s `publicDossier`); a caller that states none prints the description AS STORED.
 * THE SHARED PAGE (S-E-2, the chair's ruling of 19:55 UTC, 2026-11-28, which replaced condition (3)'s share-safe sets): a
 * READER's page re-answers EVERY sibling set, on the FLOOR (`traditions/traditionFloor.js :: traditionFloorOf`: the record
 * less every house a DM can hide whole, X-21e), so the docks a page lists are read and no hidden house is: the floor never
 * moves with the DM's hides, so no re-answer is a tell. The owner's page re-answers on the record itself.
 * THE PLACE AS IT STANDS (round 2 of 2026-12-25): what the sibling sets have answered is then asked against every need the tables declare
 * (`descForThePlace.js`; the rows, and how one is laid: `data/institutionDescNeeds.js`): a line refused gives way to another of its pool, or to a plain one.
 * Read by the Institutions tab, and once for the whole-document surfaces by `printRecord.js` (S-A-2): one leaf.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/institutionDescShown.test.js
 */
import { DESC_LATE_SIBLINGS, DESC_VARIANT_SIBLINGS } from '../../data/institutionDescVariants.js'; import { churchLineShown } from './churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { factsOf } from '../facts/factsOf.js'; 
import { crisisOf } from '../facts/crisisKind.js'; import { lineOnFinal } from '../facts/lineOnFinal.js';
import { lineText, resolveDeclared, resolveSibling } from '../facts/drawDeclared.js';
import { walkUserEdits } from '../userEdits.js';
import { speakTierNoun } from './stateProse/stateProseKernel.js';
import { tierNounFor } from './stateProse/weaveBlock.js';
import { traditionFloorOf } from '../traditions/traditionFloor.js';
import { houseLineHeld, inWorshipWords } from './churchWordCultures.js';
import { isDugOut } from './supplyLack.js';
import { exportsAsPrinted } from './tradeListDisplay.js';
import { DESC_CHURCH_TWIN_SETS, twinIdentityOf, twinPresumingNothing } from './institutionDescChurchTwins.js';

/**
 * CL-3a / CL-3b (unit CL, the chair's rulings of 2026-12-05 on the owner's word): in a town of the five cultures outside the
 * six (`churchWordCultures.js`), a stored line `institutionDescChurchTwins.js` answers (by the pools' own identity) prints
 * its declared set's answer, drawn through the door on the final record on the OWNER's page, after every rule above has
 * chosen the line. A READER's page prints the set's twin that presumes nothing, read from no fact, so no veil state
 * moves it (tests/security/institutionDescSharedPage.test.js). The six, and a record with no culture, print it as chosen.
 * @param {string} line @param {object} settlement @param {'owner' | 'reader'} audience
 * @param {Readonly<Record<string, ReadonlyArray<any>>>} [sets] the declared sets, or those of ordinary times @returns {string}
 */
const cultureWordsOf = (line, settlement, audience, sets = DESC_CHURCH_TWIN_SETS) => {
  const id = twinIdentityOf(line);
  if (id === null) return line;
  if (houseLineHeld(id, line, /** @type {never} */ (settlement))) return line;
  const noun = tierNounFor(/** @type {never} */ (/** @type {{ tier?: unknown }} */ (settlement).tier));
  if (audience === 'reader') { const twin = twinPresumingNothing(id); return typeof twin === 'string' ? speakTierNoun(twin, noun) : line; }
  const shown = resolveSibling(id, sets, {
    facts: () => factsOf(/** @type {never} */ (settlement)),
    poolId: 'institutionDescChurchTwins:DESC_CHURCH_TWIN_SETS', surface: 'institutions', drawKind: 'H',
  });
  return typeof shown === 'string' && shown !== id ? inWorshipWords(speakTierNoun(shown, noun), /** @type {never} */ (settlement)) : line;
};

/**
 * The fact dimensions no veil address reaches (the config's terrain, the stress record's crisis). Since S-E-2 no rule of this
 * leaf reads it (a reader's page re-answers every set on the floor); kept as the name the shared-page security test classifies
 * a set by (`tests/security/institutionDescSharedPage.test.js`).
 */
export const SHARE_SAFE_DIMENSIONS = Object.freeze(['terrain', 'crisis']);

/**
 * @param {{ desc?: unknown } | null | undefined} inst the house as the record holds it
 * @param {{ tier?: unknown } | null | undefined} settlement the FINAL record the page reads
 * @param {{ audience?: 'owner' | 'reader' }} [options] THE AUDIENCE, STATED BY EVERY CALLER (S-A-4): `owner`, the owner's
 *   page and the whole-document surfaces (every set re-answered); `reader`, a shared page (only the share-safe sets).
 *   NONE STATED FAILS CLOSED: the description prints as stored.
 * @returns {string} the description to print ('' when the house carries none)
 */
export function institutionDescShown(inst, settlement, options = {}) {
  const own = typeof inst?.desc === 'string' ? inst.desc.trim() : '';
  const audience = options.audience === 'owner' || options.audience === 'reader' ? options.audience : null;
  const typed = settlement && typeof settlement === 'object' && inst && typeof inst === 'object' ? dmWordsOf(inst, settlement) : null;
  if (typed !== null) return typed; // S-A-3, S-A-5: a DM's words are never re-answered, on the house or on any copy of it
  const written = own && writtenFor(inst, 'desc'); if (written) return written; // SAMPLE WORDS: a text written for this house is printed as written
  if (!own || !audience || !settlement || typeof settlement !== 'object') return own; // S-A-4: no audience, as stored
  const noun = tierNounFor(/** @type {never} */ (settlement.tier)) ?? '';
  const facts = () => factsOf(/** @type {never} */ (audience === 'reader' ? traditionFloorOf(settlement) : settlement));
  const placed = (/** @type {string} */ line) => (ofItsMaker(inst) ? line : descForThePlace(line, { facts, noun, house: nameOf(inst) ?? '' })); // ROUND 2 (2026-12-25): every need a table declares, asked of the place as it stands
  const line0 = asTheTablesHoldIt(own, noun), set = indexOf(DESC_VARIANT_SIBLINGS, noun).get(line0); // THE POOLS' SPELLING: a line stored in the older spelling is the same line
  if (!set) { // SPELLING 3 (B): the one spelling printed for a line the tables know; a custom house's words print as stored
    const known = isKnownDescLine(line0, noun);
    if (ofItsMaker(inst) && !known) return own;
    const line = churchLineShown(cultureWordsOf(known ? placed(line0) : own, settlement, audience), /** @type {never} */ (settlement)); // SOUTH ASIAN BUILD 1, U1
    return known ? asWorking(asOffered(printedAt(line, noun), /** @type {{ name?: unknown } | null} */ (inst)), inst, settlement) : line;
  }
  // S-E-2 (the chair's ruling of 19:55 UTC): a READER's description is re-answered on the FLOOR (`traditionFloorOf`: the
  // record less every hideable house, each less its function eye), which no veil state moves; the owner's on the record
  const shown = lineOnFinal(line0, { siblings: { [line0]: set }, keep: true, speak: (t) => speakTierNoun(t, noun) }, facts);
  return asWorking(printedAt(churchLineShown(cultureWordsOf(placed(typeof shown === 'string' ? shown.trim() : line0), settlement, audience), /** @type {never} */ (settlement)), noun), inst, settlement); // SOUTH ASIAN BUILD 1, U1; SPELLING 3 (B), printed British
}

/** A line of the tables as it is printed: in plain words and the one spelling, and then in the word of the size the settlement has. @param {string} line @param {string} noun @returns {string} */
const printedAt = (line, noun) => saidAtItsSize(descPrintedBritish(line, noun), noun);

/** Is this a house of the maker's own making? @param {unknown} inst @returns {boolean} */
const ofItsMaker = (inst) => { const h = /** @type {{ source?: unknown, isCustom?: unknown, custom?: unknown } | null} */ (inst); return h?.source === 'custom' || h?.isCustom === true || h?.custom === true; };

/** What a mine's or a quarry's line says of its work, and that is no longer so where nothing is left to dig (R1 ECONOMY, 2). */
const WORKED_WHILE = /, (?:at work|worked) whenever (?:good stone|ore) can be had(?=\.)/;
/** What a brewery's line says of its sale abroad, and that is no longer so where no ale and no beer is among the exports (R2-6). */
const SOLD_ABROAD = /(?<=\btaverns) and for (?:sale across the region|regional sale)(?=\.)/;
/**
 * A house's line less the clause that the settlement does not bear out today; the line itself is the table's.
 * @param {string} line @param {{ name?: unknown, desc?: unknown } | null | undefined} inst @param {object} settlement @returns {string}
 */
function asWorking(line, inst, settlement) {
  if (WORKED_WHILE.test(line) && isDugOut(settlement, String(inst?.name ?? ''))) return line.replace(WORKED_WHILE, '');
  if (!SOLD_ABROAD.test(line)) return line;
  return exportsAsPrinted(/** @type {Parameters<typeof exportsAsPrinted>[0]} */ (settlement)).some((sold) => /^(?:ale|beer)\b/i.test(sold)) ? line : line.replace(SOLD_ABROAD, '');
}

/** The three lines' words for letting an animal out. */
const LETS_ANIMALS = / Rents animals to travellers and merchants with a load to carry\.$|, and hires them out to travellers and merchants who need something to carry a load down the road(?=\.$)| A traveller or a merchant can rent one for the road\.$/;
/**
 * A HOUSE BESIDE ITS SERVICES (slip 73 of 2026-12-25): not every trader in pack animals lets one out, and the services say which does. The
 * house's own line says what it buys and sells, and reads no service: a shared page may withhold one, and no line there may tell of it.
 * @param {string} line @param {{ name?: unknown } | null | undefined} inst @returns {string}
 */
const asOffered = (line, inst) => (inst?.name === 'Pack animal trader' ? line.replace(LETS_ANIMALS, '') : line);

/** Does this member of a sibling set speak of the siege itself? @param {any} l @returns {boolean} */
const saysSiege = (l) => (l?.crisis || []).includes('under_siege') || (l?.needs || []).includes('crisis: under_siege');

/** A set as it stands without the siege: no member that tells of it, and none refused for it. @param {ReadonlyArray<any>} set */
const withoutSiege = (set) => set.filter((l) => !saysSiege(l)).map((l) => ({ ...l, excludes: (l.excludes || []).filter((/** @type {string} */ x) => x !== 'crisis: under_siege') }));

/** Every line that tells of the siege, with its set: the draw's own table, then the late one. @type {ReadonlyArray<{ line: any, set: ReadonlyArray<any> }>} */
const SIEGE_LINES = Object.freeze([DESC_VARIANT_SIBLINGS, DESC_LATE_SIBLINGS].flatMap((table) => Object.values(/** @type {Record<string, ReadonlyArray<any>>} */ (table)))
  .flatMap((set) => (Array.isArray(set) ? set.filter(saysSiege).map((line) => ({ line, set })) : [])));

/** A table's line as this settlement prints it. @param {unknown} l @param {any} settlement @param {'owner' | 'reader'} audience @param {Readonly<Record<string, ReadonlyArray<any>>>} [sets] */
const linePrinted = (l, settlement, audience, sets) => {
  const noun = tierNounFor(/** @type {never} */ (settlement.tier)) ?? '';
  return printedAt(churchLineShown(cultureWordsOf(speakTierNoun(/** @type {string} */ (lineText(l)), noun).trim(), settlement, audience, sets), /** @type {never} */ (settlement)), noun);
};

/** @type {WeakMap<object, Partial<Record<'owner' | 'reader', Map<string, ReadonlyArray<any>>>>>} the record → each siege line as it prints it → its set */
const SIEGE_PRINTED = new WeakMap();

/** @param {object} settlement @param {'owner' | 'reader'} audience @returns {Map<string, ReadonlyArray<any>>} */
function siegeLinesPrinted(settlement, audience) {
  let held = SIEGE_PRINTED.get(settlement);
  if (!held) SIEGE_PRINTED.set(settlement, (held = {}));
  // the first set that holds a line answers for it: the draw's own table stands first
  return (held[audience] ??= new Map([...SIEGE_LINES].reverse().map(({ line, set }) => /** @type {[string, ReadonlyArray<any>]} */ ([linePrinted(line, settlement, audience), set]))));
}

/**
 * THE LINE OF ORDINARY TIMES, for a page that prints a crisis's mark before it ("Stopped by the siege."): a shown line that itself
 * tells of the siege gives way to the member of its set that would stand without the siege, by the same rule and the same facts
 * (a customs house keeps its port, or its roads). The siege's line is found as this culture prints it, and the ordinary one is laid
 * in the same culture's words. Any other line, and one no table knows, is handed back as it came.
 * @param {string} shown the description as `institutionDescShown` gave it
 * @param {{ tier?: unknown } | null | undefined} settlement @param {{ audience?: 'owner' | 'reader' }} [options]
 * @returns {string}
 */
export function descOfOrdinaryTimes(shown, settlement, { audience = 'owner' } = {}) {
  if (!shown || !settlement || !crisisOf(/** @type {never} */ (settlement)).has('under_siege')) return shown;
  const set = siegeLinesPrinted(settlement, audience).get(shown);
  if (!set) return shown;
  const { line } = resolveDeclared(withoutSiege(set), { facts: factsOf(/** @type {never} */ (audience === 'reader' ? traditionFloorOf(settlement) : settlement)), poolId: 'institutionDescShown:ordinary', drawKind: 'T' });
  if (line == null) return shown;
  const noun = tierNounFor(/** @type {never} */ (settlement.tier)) ?? '';
  const fitting = descForThePlace(speakTierNoun(/** @type {string} */ (lineText(line)), noun).trim(), { facts: () => factsOf(/** @type {never} */ (audience === 'reader' ? traditionFloorOf(settlement) : settlement)), noun, house: '' });
  return linePrinted(fitting, settlement, audience, CHURCH_SETS_WITHOUT_SIEGE);
}

/** The culture's sets as they stand without the siege. @type {Readonly<Record<string, ReadonlyArray<any>>>} */
const CHURCH_SETS_WITHOUT_SIEGE = Object.freeze(Object.fromEntries(Object.entries(DESC_CHURCH_TWIN_SETS).map(([id, set]) => [id, withoutSiege(set)])));

/** @typedef {{ houses: Set<object>, byIdentity: Map<string, string>, byName: Map<string, string> }} EditedDescs */
/** @type {WeakMap<object, EditedDescs>} the record → the houses whose description the DM edited */
const EDITED = new WeakMap();

/**
 * A house's stable identity, the same on the house and on every copy of it (S-A-5): its catalogue id and its name (a house
 * carries no id of its own; a copy keeps both). Null where either is missing.
 * @param {object} house @returns {string | null}
 */
function identityOf(house) {
  const h = /** @type {{ catalogId?: unknown, name?: unknown }} */ (house);
  return typeof h.catalogId === 'string' && h.catalogId && typeof h.name === 'string' && h.name ? `${h.catalogId}\u0000${h.name}` : null;
}

/** A house's name as the roster and its copies hold it, or null. @param {unknown} house @returns {string | null} */
function nameOf(house) {
  const n = house && typeof house === 'object' ? /** @type {{ name?: unknown }} */ (house).name : null;
  return typeof n === 'string' && n.trim() ? n.trim() : null;
}

/**
 * The houses whose description the DM edited, by the edits ledger's own walk (`userEdits.js :: walkUserEdits`, the
 * institution record at path `desc`): never a second reading of the ledger. Each by the object and by its identity
 * (to the words the DM typed); an identity two houses share answers neither. @param {object} settlement @returns {EditedDescs}
 */
function editedDescsOf(settlement) {
  let held = EDITED.get(settlement);
  if (!held) {
    const houses = new Set(walkUserEdits(/** @type {never} */ (settlement)).filter((r) => r.kind === 'institution' && r.path === 'desc').map((r) => /** @type {object} */ (r.entity)));
    /** @type {Map<string, number>} */ const seen = new Map();
    /** @type {Map<string, number>} */ const named = new Map();
    const roster = /** @type {{ institutions?: unknown }} */ (settlement).institutions;
    for (const h of Array.isArray(roster) ? roster : []) {
      const id = h && typeof h === 'object' ? identityOf(h) : null; if (id) seen.set(id, (seen.get(id) || 0) + 1);
      const name = nameOf(h); if (name) named.set(name, (named.get(name) || 0) + 1);
    }
    /** @type {Map<string, string>} */ const byIdentity = new Map();
    /** @type {Map<string, string>} */ const byName = new Map();
    for (const h of houses) {
      const id = identityOf(h); const name = nameOf(h); const desc = /** @type {{ desc?: unknown }} */ (h).desc;
      if (typeof desc !== 'string') continue;
      if (id && seen.get(id) === 1) byIdentity.set(id, desc.trim());
      if (name && named.get(name) === 1) byName.set(name, desc.trim()); // S-E-5: the name one roster house alone holds
    }
    held = { houses, byIdentity, byName };
    EDITED.set(settlement, held);
  }
  return held;
}

/**
 * S-A-5, THE CHAIR's RULING: A HOUSE's COPY IS THE SAME HOUSE. The DM's words for a house, wherever the text is held: the
 * house itself (the ledger's walk of the roster), a copy of it (`defenseProfile.institutions.<kind>[]`: one object at birth,
 * a separate one after a save) matched to its house by identity, or the copy's own edit record read by the same walk.
 * Null where the DM has not edited the house's description.
 * @param {object} inst @param {object} settlement @returns {string | null}
 */
function dmWordsOf(inst, settlement) {
  const own = /** @type {{ desc?: unknown }} */ (inst).desc;
  const edited = editedDescsOf(settlement);
  if (edited.houses.has(inst)) return typeof own === 'string' ? own.trim() : '';
  const id = identityOf(inst);
  if (id && edited.byIdentity.has(id)) return /** @type {string} */ (edited.byIdentity.get(id));
  // S-E-5 (the chair's ruling of 19:55 UTC): a copy with NO catalogue id matches its house by NAME, where exactly one roster
  // house holds that name (two answer neither, as the identity does)
  const name = /** @type {{ catalogId?: unknown }} */ (inst).catalogId ? null : nameOf(inst);
  if (name && edited.byName.has(name)) return /** @type {string} */ (edited.byName.get(name));
  const ownRecord = walkUserEdits(/** @type {never} */ ({ institutions: [inst] })).some((r) => r.kind === 'institution' && r.path === 'desc');
  return ownRecord && typeof own === 'string' ? own.trim() : null;
}

/** @type {WeakMap<object, Map<string, Map<string, ReadonlyArray<unknown>>>>} table → tier noun → spoken line → its set */
const INDEX = new WeakMap();

/**
 * Every member line of a table's sets, in the tier noun a description is stored in, to its set (built once a noun).
 * @param {Readonly<Record<string, ReadonlyArray<unknown>>>} table @param {string} noun
 * @returns {Map<string, ReadonlyArray<unknown>>}
 */
function indexOf(table, noun) {
  let byNoun = INDEX.get(table);
  if (!byNoun) INDEX.set(table, (byNoun = new Map()));
  let index = byNoun.get(noun);
  if (!index) {
    index = new Map();
    for (const set of Object.values(table)) {
      if (!Array.isArray(set)) continue;
      for (const l of set) {
        const t = lineText(l);
        if (typeof t === 'string' && !index.has(speakTierNoun(t, noun).trim())) index.set(speakTierNoun(t, noun).trim(), set);
      }
    }
    byNoun.set(noun, index);
  }
  return index;
}
import { asTheTablesHoldIt, descForThePlace } from './descForThePlace.js'; import { saidAtItsSize } from './toldAtSize.js'; import { descPrintedBritish, isKnownDescLine } from './institutionDescBritish.js'; // SPELLING 3 (B): the one spelling, printed
import { writtenFor } from './writtenWords.js';
