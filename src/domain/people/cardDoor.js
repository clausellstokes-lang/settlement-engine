/**
 * people/cardDoor.js — THE NPC CARD'S DOOR BACK AND THE FACE'S HONORIFIC (PEOPLE-6 LINKS, the owner's word of 2026-11-07:
 * "that NPC card also has a link to the institution card the NPC belongs to"). Kept apart from
 * cardPowers.js so the print surfaces that read the power line do not take the dossier's id
 * module into their closure: only the web NPC card imports this. Pure, draw-free, total.
 */
import { cardInstitutionOf } from './cardPowers.js';
import { entityIdFor } from '../dossier/entityLinks.js';
import { factionIdFromName } from '../../lib/entities.js';
import { honorificOfTitle, savedFaceHonorific } from '../../data/faceHonorifics.js';
import { waterOf } from '../facts/water.js';
import { resolveSettlementCulture } from '../resolveCulture.js';

/** @param {unknown} v @returns {Record<string, unknown>} */
const recordOf = (v) => (v && typeof v === 'object' ? /** @type {Record<string, unknown>} */ (v) : {});

/**
 * THE CARD'S DOOR BACK (PEOPLE-6 LINKS): where the NPC card's institution line leads, by the
 * dossier's own ids (`entityIdFor('institution', row)` — the id the Institutions card focuses
 * on — and `factionIdFromName(power)` — the id the Power card focuses on). A house face leads to
 * its roster row's card; a MINTED face (kind 'power', no row) leads to its power's card; a card
 * with no institution (a DM's person) has no door. A house whose row the roster no longer holds
 * keeps its name with no target (the link degrades to plain text, as EntityLink does).
 * @param {unknown} card @param {unknown} settlement
 * @returns {{ type: 'institution' | 'faction', id: string, name: string } | null}
 */
export function cardInstitutionDoorOf(card, settlement) {
  const inst = cardInstitutionOf(card);
  if (!inst) return null;
  if (inst.kind === 'power') return { type: 'faction', id: factionIdFromName(inst.name) || '', name: inst.name };
  const roster = recordOf(settlement).institutions;
  const row = (Array.isArray(roster) ? roster : []).find((r) => r && typeof r === 'object' && String(r.name || '') === inst.name);
  return { type: 'institution', id: row ? entityIdFor('institution', row) : '', name: inst.name };
}

/**
 * THE CARD'S HONORIFIC (PEOPLE-6 LINKS step 2): its institution's title through the registry
 * (`src/data/faceHonorifics.js`), the pool's form picked by `<card id>::<institution key>` (stable,
 * zero-draw, the same on every surface), by the card's gender; '' for a card with no institution (a DM's
 * person) — and for a card whose institution the veil or the public projection removed, so the
 * honorific goes wherever the house goes and is never resolved from anything else. With the settlement,
 * the pool is the one its COAST admits (MERGE-CAR, the chair's A-11 ruling: a harbour master on a
 * settlement with no coast is a Dockmaster or Wharfinger; the coast is domain/facts/water.js's fact) and
 * its CULTURE admits (WAVE-RULINGS item 14: a Norse place's lord is a Jarl; the culture is the one culture
 * read, domain/resolveCulture.js; no culture, or 'mixed', reads the registry's pool).
 * @param {unknown} card @param {unknown} [settlement] @returns {string}
 */
export function cardHonorificOf(card, settlement) {
  return honorificReadOf(card, settlement).honorific;
}
/** @param {unknown} card @param {unknown} [settlement] @returns {{ honorific: string, sexless: boolean }} the honorific, and whether the card carried no sex (AR-17) */
function honorificReadOf(card, settlement) {
  const inst = cardInstitutionOf(card);
  if (!inst) return { honorific: '', sexless: false };
  const c = recordOf(card);
  const place = settlement && typeof settlement === 'object'
    ? { coastal: waterOf(/** @type {import('../facts/terrain.js').TerrainRecord} */ (settlement)).coast, culture: resolveSettlementCulture(/** @type {object} */ (settlement)), tier: recordOf(settlement).tier }
    : {};
  const seed = `${String(c.id || c.name || '')}::${inst.name}`;
  const sex = honorificSexOf(c); // 127-14: the sex from the stored title (both pages alike); AR-17: or none in hand
  return { honorific: savedFaceHonorific(inst.title, c.title, seed) ?? honorificOfTitle(inst.title, sex, seed, place), sexless: sex === SEX_NOT_IN_HAND }; // 127-17 (6): a saved town's old title, its old honorific
}

/**
 * AR-17 (the fifteenth chair's ruling of 2026-12-04): THE ROLE WORD A CARD'S ROLE ROW PRINTS WHERE ITS HONORIFIC IS WITHHELD
 * because the card carries no sex (a players' card whose title's pool holds no sex-neutral form): the card's own role, as
 * production's players' card printed it; '' everywhere else (an honorific printed, or withheld for any other cause).
 * @param {unknown} card @param {unknown} [settlement] @returns {string}
 */
export function cardRoleWordWithheldOf(card, settlement) {
  const read = honorificReadOf(card, settlement);
  const role = recordOf(card).role;
  return read.sexless && read.honorific === '' && typeof role === 'string' ? role : '';
}

/**
 * THE FACE'S NAME AS THE INSTITUTION CARD PRINTS IT: "Pastor Robert Thomas" (the honorific, then
 * the full name); the bare name where the card has no honorific.
 * @param {unknown} card @param {unknown} [settlement] the place whose coast and culture pick the pool (cardHonorificOf) @returns {string}
 */
export function faceNameOf(card, settlement) {
  const name = String(recordOf(card).name || '');
  const honorific = cardHonorificOf(card, settlement);
  return honorific && name ? `${honorific} ${name}` : name;
}

import { honorificSexOf, SEX_NOT_IN_HAND } from '../../data/holderTitleForms.js'; // CULTURE-TRUE 127 (127-14); AR-17

/**
 * Whether a role is the same words as the title that a card's line prints beside the name already (R2 PERSONS, class 7): a person of no
 * house and no power has the one for the other, and it is said once.
 * @param {unknown} role @param {unknown} title @returns {boolean}
 */
export function saidBeside(role, title) {
  const words = (/** @type {unknown} */ v) => (typeof v === 'string' ? v.trim().toLowerCase() : '');
  return words(role) !== '' && words(role) === words(title);
}
