/**
 * domain/display/playersFeedAtRest.js — THE REALM FEED IN A FILE MADE FOR PLAYERS.
 *
 * A file made for players is made from the same record as the players' page at rest. The realm feed
 * (`campaign.wizardNews.entries`) is read beside every member's record, so it is read by the same two
 * rules the record already rests on:
 *   - a power stamped hidden: its name is replaced by the record's own phrase with the record's own
 *     function (`publicSafe.js :: hiddenPowerNamesOf`, `maskText`) in every string the entry carries, at
 *     any depth, over the UNION of every member's hidden powers; its id (`realmEntityWeb.js ::
 *     realmFactionPulseIdOfName`, from the power's own name) leaves every list that carries it, a field that is it is emptied, and a string
 *     that holds it holds the record's phrase instead;
 *   - a house hidden at rest in any member: a line naming it is dropped whole, by the page's own
 *     function (`galleryVeil.js :: veilChronicle`, the line handed to it as its `narrativeSummary`) and,
 *     where the house's display name or label is not its name, by the page's own matcher
 *     (`veilWithheld.js :: namesAnyOf`).
 *
 * A named limit, on the safe side: a shown power that shares a hidden power's exact name in another member is masked too.
 *
 * @enforced-by tests/security/playerBookFeedAtRest.test.js
 */
import { hiddenPowerNamesOf, maskText } from './publicSafe.js';
import { veilChronicle } from './galleryVeil.js';
import { namesAnyOf } from './veilWithheld.js';
import { institutionDisplayName, institutionHouseLabel } from './institutionDisplayName.js'; import { houseNameFormsOf } from './churchLinesElsewhere.js'; // THE DOOR'S GUARANTEE
import { playersRecordAtRest } from './playersRecordAtRest.js';
import { realmFactionPulseIdOfName } from '../dossier/realmEntityWeb.js';

/** @typedef {Record<string, unknown>} Rec */

/** @param {unknown} v @returns {v is Rec} */
const isRec = (v) => v != null && typeof v === 'object' && !Array.isArray(v);
/** @param {unknown} v @returns {unknown[]} */
const listOf = (v) => (Array.isArray(v) ? v : []);

/** @param {Rec} record @returns {Rec[]} every house the record holds, the defence profile's copies included */
function housesOf(record) {
  const dp = isRec(record.defenseProfile) && isRec(record.defenseProfile.institutions) ? record.defenseProfile.institutions : {};
  return [...listOf(record.institutions), ...Object.values(dp).flatMap(listOf)].filter(isRec);
}

/**
 * The realm feed as a file made for players prints it.
 * @template {Rec} E
 * @param {ReadonlyArray<E>} entries  the feed's entries (covert entries already out)
 * @param {ReadonlyArray<{ id?: unknown, settlement?: unknown }>} members  the campaign's saves, each with the owner's record
 * @returns {E[]}
 */
export function playersFeedAtRest(entries, members) {
  /** @type {string[]} */
  const hiddenNames = [];
  /** @type {string[]} */
  const hiddenIds = [];
  /** @type {Array<(line: string) => boolean>} */
  const drops = [];
  for (const member of members) {
    const own = isRec(member?.settlement) ? member.settlement : {};
    for (const name of hiddenPowerNamesOf(own)) if (!hiddenNames.includes(name)) hiddenNames.push(name);
    const ps = isRec(own.powerStructure) ? own.powerStructure : {};
    listOf(ps.factions).forEach((row, index) => {
      const id = isRec(row) && row.hidden === true ? realmFactionPulseIdOfName(String(member?.id ?? ''), row.faction, index) : '';
      if (id && !hiddenIds.includes(id)) hiddenIds.push(id);
    });
    const atRest = playersRecordAtRest(own);
    const shown = new Set(housesOf(atRest).map((h) => h.name));
    const forms = housesOf(own).filter((h) => !shown.has(h.name))
      .flatMap((h) => [institutionDisplayName(h), institutionHouseLabel(h), ...houseNameFormsOf(h)].filter((form) => form !== h.name));
    const namesForm = namesAnyOf(forms);
    drops.push((line) => veilChronicle(atRest, [{ narrativeSummary: line }]).length === 0 || namesForm(line));
  }
  /** Every string the entry carries, at any depth, masked by the record's own function. @param {unknown} v @returns {unknown} */
  const mask = (v) => {
    if (typeof v === 'string') return hiddenIds.includes(v) ? null : maskText(maskText(v, hiddenIds), hiddenNames);
    if (Array.isArray(v)) return v.filter((x) => !(typeof x === 'string' && hiddenIds.includes(x))).map(mask);
    if (isRec(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, mask(x)]));
    return v;
  };
  return entries
    .filter((e) => {
      const line = `${typeof e.headline === 'string' ? e.headline : ''} ${typeof e.summary === 'string' ? e.summary : ''}`;
      return !drops.some((dropped) => dropped(line));
    })
    .map((e) => /** @type {E} */ (mask(e)));
}
