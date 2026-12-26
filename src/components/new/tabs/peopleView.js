/**
 * peopleView.js: THE PEOPLE TAB'S VIEW (LOOK PEOPLE 2, 2026-12-12; moved beside the tab at its switch, TABS SWITCH A 1,
 * 2026-12-14). What the old People tab printed, read through the same exported helpers the old tab called, for the rebuilt
 * tab (NPCsTab.jsx). It computes nothing new:
 * every value is a record field, an exported helper's answer, or one of the live tab's own inline derivations mirrored
 * here UNCHANGED, but for the forms the chair ruled (E-70 point 7, as E-71 point 2, E-73 point 2, E-83 and E-86 amend it),
 * each named where it stands.
 *
 * THE DOUBLING ENDED AT THE SWITCH (the fifteenth chair's ruling on F2, item 4, with People in Economics' place): the old
 * tab's copy of each mirrored derivation left with it, and this file holds the one copy. The mirrored derivations, each named by the live
 * symbol it mirrors in src/components/new/npcComponents.jsx (NPCCategoryGroup, NPCInlineCard) and
 * src/components/new/tabs/NPCsTab.jsx:
 *   1. the groups (groupCardsByFirstPower, called): groupsOf;
 *   2. npcPinKey, durableNpcId and uniqueNpcIndex: pinKeyOf, durableIdOf, uniqueIndexOf;
 *   3. NPCInlineCard's reads, the card's line and its opened lines: personOf.
 *
 * A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE (E-70 point 7 (f); E-83 ruling 2). `town` is the record the
 * page is handed on the owner's page and nothing on a players' page: a card's ties, its door, its power tail, its honorific
 * and its edit index are read from it, so a card's ties are read from the page's own town and printed on the owner's page
 * alone, and on a players' page a card prints no ties.
 * A CARD'S PLACES, by the same guarantee (E-83 point 9 (c)): the name of a place a card's whereabouts cite is the one the
 * page's maker hands with the record (`placeNames`), on the owner's page alone; a place no name is handed for reads
 * PLACE_UNNAMED, and a place's id never prints. The card reads nothing of the app's store for it.
 *
 * EVERY ORDER BY THE LOOK'S ONE HELPER (src/design/organic/lookOrder.js; E-71 point 2 (f)): the groups A to Z by label,
 * the two catch-alls last; the cards A to Z by name; a card's own ties by kind ("Tie" last), then by the other's name; the
 * power tail's equal ranks after an office that leads the line A to Z by the power's printed name (E-86 point 2); the
 * standing's powers A to Z where more than one (E-83 ruling 3).
 */
import { orderByGroup, orderByName } from '../../../design/organic/lookOrder.js';
import { cardCategoryShownOf } from '../../../domain/display/cardCategoryShown.js';
import { isEdited, getOriginalValue } from '../../../domain/userEdits.js';
import { normalizeNpcTraits } from '../../../domain/dossier/entityLinks.js';
import { describeCompromiseConjunction } from '../../../domain/display/causeConjunctionContent.js';
import { npcGoalShownOf, npcInteriority } from '../../../domain/display/npcInteriorityRead.js';
import { cardFirstOfWeights } from '../../../domain/display/cardStandingRead.js';
import { whereaboutsLine } from '../../../domain/roads/whereaboutsDisplay.js';
import { cardTieLines } from '../../../domain/relationships/cardTies.js';
import {
  cardPowerParts, governingNameOf, cardOfficeOf, caretakerFormOf, groupCardsByFirstPower,
  UNRANKED_GROUP, NO_POWER_GROUP,
} from '../../../domain/people/cardPowers.js';
import { cardInstitutionDoorOf, cardRoleWordWithheldOf } from '../../../domain/people/cardDoor.js';
import { seatKeeperOf, seatedKeeperForm } from '../../../domain/people/seatKeeper.js';
import { BORN_IN_LINE, bornToTheTitle, personShownOf, rulerNameShown, rulerTitleOn, seatTitleOnCard } from '../../../domain/seat/rulerTitleShown.js';
import { shownHonorificOf } from '../../../domain/people/seatKeeperDisplay.js';
import { allegianceOf, handlerNameableOf } from '../../../domain/people/allegiance.js';
import { officeAsHeld } from '../../../data/officeHolderForms.js';
import { powerNameWithArticle } from '../../../data/people/powerSentenceName.js';
import { NPC_GOALS, NPC_ROLE_ARCHETYPES, npcFacetOf } from '../../../domain/npc/npcBank.js';
import { humanizeNpcFacet } from '../NpcLifecycleControls.jsx';
import { dealingShown, houseMarkShown } from '../npcComponents.jsx';

/** npcPinKey: `npc.id` when defined, otherwise `npc.name` (the backend's filter contract). */
export function pinKeyOf(npc) {
  if (npc?.id != null) return String(npc.id);
  if (npc?.name != null) return String(npc.name);
  return null;
}

/** The plain word for a place the page is handed no name for. */
export const PLACE_UNNAMED = 'another settlement';

/**
 * A card's place names (A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE): the name handed for a place id, else
 * PLACE_UNNAMED; null for no id, so the whereabouts line keeps its own word for that.
 * @param {Record<string, string> | null | undefined} placeNames  the names the page's maker hands, on the owner's page alone
 * @returns {(id: string) => string | null}
 */
export function placeNameOf(placeNames) {
  return (id) => {
    if (!id) return null;
    const name = placeNames && Object.prototype.hasOwnProperty.call(placeNames, id) ? placeNames[id] : null;
    return typeof name === 'string' && name.trim() ? name : PLACE_UNNAMED;
  };
}

/** durableNpcId. */
export function durableIdOf(npc) {
  const id = npc?.id == null ? '' : String(npc.id).trim();
  return id || null;
}

/** uniqueNpcIndex: the one index of a durable id in a roster, or -1. */
export function uniqueIndexOf(npcs, npcId) {
  if (!Array.isArray(npcs) || !npcId) return -1;
  let match = -1;
  for (let index = 0; index < npcs.length; index += 1) {
    if (durableIdOf(npcs[index]) !== npcId) continue;
    if (match >= 0) return -1;
    match = index;
  }
  return match;
}

/** The last heading of a reader's People page. */
export const READERS_LAST_GROUP = 'Everyone else';

/**
 * The groups as the live module derives them (groupCardsByFirstPower, called), each card under its group's label, then
 * BY GROUP, THEN A TO Z (the owner's word of 2026-12-12) through the helper, the two catch-alls last.
 * ON A READER'S FACE THE TWO CATCH-ALLS ARE ONE (ROUND 3, COPIES): what a card there does not tell is no reason to say of anybody that they
 * stand outside the powers, or hold no place in one. The one heading is true of all of them.
 * @param {any[]} npcs @param {any} settlement @param {{ reader?: boolean }} [face]
 * @returns {{ label: string, members: any[] }[]}
 */
export function groupsOf(npcs, settlement, { reader = false } = {}) {
  const labelOf = (/** @type {string} */ key) => (reader && (key === UNRANKED_GROUP || key === NO_POWER_GROUP) ? READERS_LAST_GROUP : key);
  const all = groupCardsByFirstPower(npcs, settlement).flatMap(({ key, cards }) => cards.map((npc) => ({ npc, label: labelOf(key) })));
  return orderByGroup(all, { nameOf: (k) => k.npc.name, groupOf: (k) => k.label, catchAll: [UNRANKED_GROUP, NO_POWER_GROUP, READERS_LAST_GROUP] })
    .map(({ label, members }) => ({ label, members: members.map((k) => k.npc) }));
}

/**
 * The power tail (cardPowers.js :: cardPowerLine, its own steps over its own exported parts): the office leads the line
 * where the card holds the governing seat, then the card's standings by rank, EQUAL RANKS A TO Z by the power's printed
 * name (E-83 ruling 3; E-86 point 2). '' for a card in no power.
 */
export function powerTailOf(card, governing, keeper, seated = null) {
  const held = officeAsHeld(card, cardOfficeOf(card));
  const office = (keeper ? seated?.keeperForm : seated?.title) || (held && keeper ? caretakerFormOf(held, governing) : held);
  const parts = cardPowerParts(card, []);
  const seat = office && governing ? parts.find((p) => p.power === governing && p.rank === 1) : null;
  const rest = seat ? parts.filter((p) => p !== seat) : parts;
  const runs = [];
  for (const p of rest) { const run = runs[runs.length - 1]; if (run && run[0].word === p.word) run.push(p); else runs.push([p]); }
  const ruled = runs.flatMap((run) => orderByName(run, (p) => p.power)).map((p) => p.label);
  return (seat ? [`${office}, ${seat.label}`, ...ruled] : ruled).join(' · ');
}

/**
 * NPCInlineCard's reads, mirrored. `page` is the record the page is handed; `town` is that record on the owner's page and
 * null on a players' page (the live card's store reads, each named: the ties, the door, the power tail, the honorific, the
 * edit index). `reader` is the live card's `reader` (a players' page). `placeNames` the names of the places the record's
 * whereabouts cite, handed by the page's maker on the owner's page and null on a players' page (placeNameOf).
 */
export function personOf(npc, { page, town, reader, placeNames, canAuthorNpc, editMode }) {
  const wLine = whereaboutsLine(npc.whereabouts, placeNameOf(placeNames));
  const tieLines = town ? cardTieLines(town.relationships, npc?.id) : [];
  const npcId = durableIdOf(npc);
  const editIndex = () => (town ? uniqueIndexOf(town.npcs, npcId) : -1);
  const authorEditMode = canAuthorNpc && editMode;
  const canEditSecret = authorEditMode && editIndex() >= 0;
  const secretText = typeof npc.secret === 'string' ? npc.secret : (npc.secret?.what && writtenFor(npc.secret, 'what')) || npc.secret?.what || '';
  const secretIsEdited = isEdited(npc, 'secret.what');
  const secretOriginal = getOriginalValue(npc, 'secret.what');
  const shownCategory = cardCategoryShownOf(npc, reader);
  const traits = normalizeNpcTraits(npcGoalShownOf(page, npc));
  const roleFacet = npcFacetOf(shownCategory === npc.category ? npc : { ...npc, category: undefined }, 'role');
  const roleArchetype = NPC_ROLE_ARCHETYPES.includes(roleFacet) ? humanizeNpcFacet(roleFacet) : '';
  const born = bornToTheTitle(page, npc) ? BORN_IN_LINE : ''; // R90: in the place of the house they come from, for they come from none
  const cardDoor = born ? null : cardInstitutionDoorOf(npc, town);
  const titled = rulerTitleOn(page, npc) || ''; // R90: the official title stands in place of the trade
  // the title is the seat's and never on the card (GOVERNMENT ONE 7): it stands beside the name, and the standings follow without it
  const cardPowerTail = titled ? powerTailOf(personShownOf(page, npc), governingNameOf(town), false)
    : powerTailOf(npc, governingNameOf(town), !!npc?.id && seatKeeperOf(town)?.id === npc.id, { title: seatTitleOnCard(town, npc), keeperForm: seatedKeeperForm(town) });
  const cardLineTail = cardDoor || cardPowerTail;
  const honorific = titled ? '' : shownHonorificOf(npc, town, page) || cardRoleWordWithheldOf(npc, page);
  const trade = cardDoor || born ? '' : NPC_ROLE_ARCHETYPES.includes(npc.role) ? humanizeNpcFacet(npc.role) : officeAsHeld(personShownOf(page, npc)) || '';
  // THE POST ONCE (ROUND 3, COPIES): a card with no institution prints its post beside the name (NPCsTab.jsx), so the words that stand where an institution would never say it again
  const nativeRole = !titled && !cardDoor && sameWords(trade, npc.title) ? '' : trade;
  const showRoleArchetype = roleArchetype && String(roleFacet) !== String(npc.role || '');
  const hasSubline = Boolean(born || nativeRole || showRoleArchetype || cardLineTail || honorific);
  const goalFacet = npcFacetOf(npcGoalShownOf(page, npc), 'goal');
  const goalText = NPC_GOALS.includes(goalFacet) ? humanizeNpcFacet(goalFacet) : (npcGoalShownOf(page, npc).goal?.short || goalFacet || '');
  const interiority = npcInteriority({ npc: npcGoalShownOf(page, npc) });
  const readWants = (interiority?.wants || []).map((value) => (NPC_GOALS.includes(value) ? humanizeNpcFacet(value) : value));
  const toldGoal = npcGoalShownOf(page, npc).goal?.short; // SAMPLE WORDS: a text written for the goal stands where the goal is printed
  const wants = (readWants.length > 0 ? readWants : (goalText ? [goalText] : [])).map((w) => (toldGoal && w === toldGoal ? writtenFor(npc.goal, 'short') ?? w : w));
  const disposition = interiority?.disposition || [];
  const firstOf = cardFirstOfWeights(npc, page);
  const dealing = dealingShown(npc, page);
  const houseMark = houseMarkShown(npc, page);
  const printedWants = new Set([...(interiority?.wants || []), ...wants].map((w) => String(w).trim().toLowerCase()));
  const publicTraits = traits.filter((t) => t.visibility !== 'gm' && !printedWants.has(String(t.value).trim().toLowerCase()));
  const compromiseLc = describeCompromiseConjunction(npc.compromiseLifecycle, pinKeyOf(npc));
  const allegiance = allegianceOf(npc);
  const allegianceGuild = allegiance ? (allegiance.power || allegiance.house || null) : null;
  const handlerCard = allegiance?.handler ? (page?.npcs || []).find((n) => String(n?.id) === allegiance.handler) || null : null;
  const handlerOfHouse = !!handlerCard && !!allegianceGuild && (String(handlerCard.institution?.key || '') === allegianceGuild
    || (Array.isArray(handlerCard.memberships) && handlerCard.memberships.some((m) => m?.power === allegianceGuild)));
  const allegianceHandler = handlerOfHouse && handlerNameableOf(page)(allegianceGuild, handlerCard) ? handlerCard?.name || null : null;

  // A CARD SAYS A THING ONCE (E-70 point 7 (d)): Standing says what the lead has not said, the powers A to Z by name where
  // more than one (E-83 ruling 3), and is dropped when nothing is left; Disposition is dropped where it equals Temperament.
  const lead = [nativeRole, showRoleArchetype ? `${roleArchetype} archetype` : '', cardDoor ? cardDoor.name : '', cardPowerTail, houseMark || '', honorific || ''].join(' ');
  const standingWords = orderByName(firstOf, (p) => p.power)
    .map((p) => { const said = `first of ${powerNameWithArticle(p.power)}`; return lead.includes(said) ? (p.weightHere || '') : p.weightHere ? `${said}, ${p.weightHere}` : said; })
    .filter(Boolean).join('; ');
  const temper = publicTraits.find((t) => `${t.label}: ${t.value}`.startsWith('Temperament'));
  const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const dispositionShown = disposition.length > 0 && !(temper && norm(disposition.join(', ')) === norm(temper.value)) ? disposition.join(', ') : '';

  // a card's own ties first, then the ties others hold to them; in each run by kind A to Z ("Tie", no kind, last), then by the other's name
  const ties = [
    ...tiesInOrder(tieLines.filter((t) => t.direction === 'own')),
    ...tiesInOrder(tieLines.filter((t) => t.direction !== 'own')),
  ];

  return {
    shownName: rulerNameShown(page, npc),
    npcId, wLine, ties, authorEditMode, canEditSecret, editIndex, secretText, secretIsEdited, secretOriginal,
    roleArchetype, showRoleArchetype, born, titled, cardDoor, cardPowerTail, cardLineTail, honorific, nativeRole, hasSubline, wants,
    standingWords, dispositionShown, dealing, houseMark, publicTraits, compromiseLc, allegiance, allegianceGuild, allegianceHandler,
  };
}

/** @param {unknown} a @param {unknown} b the same words, whatever their capitals */
const sameWords = (a, b) => !!a && String(a).trim().toLowerCase() === String(b ?? '').trim().toLowerCase();

/** Ties by the kind printed, A to Z (those of no kind last), then by the other person's name. @param {any[]} ties */
const tiesInOrder = (ties) => orderByGroup(ties, { nameOf: (t) => t.withName, groupOf: (t) => t.kind || 'Tie', catchAll: ['Tie'] }).flatMap((g) => g.members);
import { writtenFor } from '../../../domain/display/writtenWords.js'; // SAMPLE WORDS: a text written for a field stands where the page prints that field
