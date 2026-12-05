/**
 * domain/display/playersFeedAtRest.js — THE REALM FEED IN A FILE MADE FOR PLAYERS.
 *
 * A file made for players is made from the same record as the players' page at rest. The realm feed
 * (`campaign.wizardNews.entries`) is read beside every member's record, so it is read by the same two
 * rules the record already rests on:
 *   - a power stamped hidden: its name is replaced by the record's own phrase with the record's own
 *     function (`publicSafe.js :: hiddenPowerNamesOf`, `maskText`), over the UNION of every member's
 *     hidden powers (the book prints no id of an entry, so the name is the whole of what it prints);
 *   - a house hidden at rest in any member: a line naming it is dropped whole, by the page's own
 *     function (`galleryVeil.js :: veilChronicle`, the line handed to it as its `narrativeSummary`) and,
 *     where the house's display name or label is not its name, by the page's own matcher
 *     (`veilWithheld.js :: namesAnyOf`).
 *
 * @enforced-by tests/security/playerBookFeedAtRest.test.js
 */
import { hiddenPowerNamesOf, maskText } from './publicSafe.js';
import { veilChronicle } from './galleryVeil.js';
import { namesAnyOf } from './veilWithheld.js';
import { institutionDisplayName, institutionHouseLabel } from './institutionDisplayName.js';
import { playersRecordAtRest } from './playersRecordAtRest.js';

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
  /** @type {Array<(line: string) => boolean>} */
  const drops = [];
  for (const member of members) {
    const own = isRec(member?.settlement) ? member.settlement : {};
    for (const name of hiddenPowerNamesOf(own)) if (!hiddenNames.includes(name)) hiddenNames.push(name);
    const atRest = playersRecordAtRest(own);
    const shown = new Set(housesOf(atRest).map((h) => h.name));
    const forms = housesOf(own).filter((h) => !shown.has(h.name))
      .flatMap((h) => [institutionDisplayName(h), institutionHouseLabel(h)].filter((form) => form !== h.name));
    const namesForm = namesAnyOf(forms);
    drops.push((line) => veilChronicle(atRest, [{ narrativeSummary: line }]).length === 0 || namesForm(line));
  }
  const mask = (/** @type {unknown} */ v) => (typeof v === 'string' ? maskText(v, hiddenNames) : v);
  return entries
    .filter((e) => {
      const line = `${typeof e.headline === 'string' ? e.headline : ''} ${typeof e.summary === 'string' ? e.summary : ''}`;
      return !drops.some((dropped) => dropped(line));
    })
    .map((e) => {
      /** @type {Rec} */
      const out = { ...e, headline: mask(e.headline), summary: mask(e.summary) };
      if (Array.isArray(e.reasons)) out.reasons = e.reasons.map(mask);
      if (typeof e.source === 'string') out.source = mask(e.source);
      return /** @type {E} */ (/** @type {unknown} */ (out));
    });
}
