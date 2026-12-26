/**
 * domain/voices/voicePlan.js — THE VOICES' PLAN: which cards of a page speak, who speaks, and what is said (S-G1; the
 * owner's fourth to ninth messages, `SURVEY-CHARTER.md`; the design's §4; VOICES-CARDS' `F-proposal.md`, accepted with the
 * chair's twelve rulings of E28).
 *
 *   voicePlanOf(settlement, { audience, customTraditions, shared })   the whole page's plan, memoised on the record
 *   quoteFor(plan, kind, id)                                   one card's quote, or null (the card is silent)
 *
 * THE FRAME: every unmarked sentence of the page is the surveyor's; only townspeople are quoted, and sparingly. A quote
 * sits INSIDE an existing card, one slot a card, signed "<Name>, <role>"; not every card speaks.
 *
 * THE THREE DECISIONS, IN THIS ORDER, so a line added to a pool moves no "speaks" and no speaker:
 *   1. DOES THE CARD SPEAK? A seeded draw on the town's key and the card's own id, `u < min(odds[weight] × sizeFactor[tier],
 *      tabBudget[weight] / n)` (n: the speaking cards of that weight on the tab), the weightiest first under the TAB CAP.
 *   2. WHO SPEAKS? The card's speakers (`cardsOf.js`: its own people first, then anyone), each a LAWFUL speaker (named, not
 *      ousted, a house the public may see), never one the card excludes (a grievance's own officers: ruling 3), never one
 *      who has already spoken on the page (ONE QUOTE A PERSON A PAGE); the card's earlier tier first, then within it a temper
 *      not yet heard on the tab before one that has (ruling 9 as amended by V-8 (7)), then the rendezvous rank on the town's key.
 *      The speaker is spent the moment the card wins: a speaker is spent only where the card won its quote.
 *   3. WHAT IS SAID? (A person's card first picks one ground: the place, then the hearth on a draw, then, on THE LEAN's draw
 *      (`lean.ownFirst`, PEOPLE VOICES 4), a ground whose line names what is the town's own, else the grounds by rank.)
 *      The card's pools (`data/voices/saidLines.js`), less an INELIGIBLE line (a needs word with no atom),
 *      a line whose speaker rule does not take this speaker, and a version whose slot the card cannot fill; ASKED OF THE
 *      RECORD THROUGH THE ONE DOOR (`facts/drawDeclared.js`, the ranked mode: a line's `needs` and its version's), skipping a
 *      line already printed on the page. The version is the speaker's stored disposition (none reads transactional).
 * V-6 (19:59 UTC) AS RULED V-9 (12) (04:56 UTC 2026-11-29): the speaker is drawn only from those who could say a line of
 * the card STILL FREE ON THE PAGE (their mouth, their temper's version, its card words and slots, the record's needs, excludes
 * and crisis kinds, and the lines taken earlier on the page), so the card passes to the next of its order who can, and stands
 * `no-speaker` where no one can; and the line is drawn BEFORE the tab counts the card and the mouth is spent, so a card left
 * with no line is silent `no-line`, takes no place of the tab's three and spends nobody. A speaker therefore depends on the
 * lines drawn earlier on the page, in its fixed order. (THE ONE LIMIT of 03:04 UTC, a card drawn, its speaker spent and
 * nothing printed, is gone: V dp-village-80's Carriers' hiring hall met it on fb28eb1f8 and cost the Stable master its quote.)
 *   @guarded-by tests/domain/voices/voicesNoLineLimit.test.js (the plant: every pool cut to one line)
 *
 * THE CRISIS CARD FIRST (ruling 8), then tab order: Institutions, Power, NPCs, Traditions, History.
 * A RUINED HOUSE (V-7 (10), the ruin filter; what the tab shows, V-8 (2)): it has no card here, so no quote, and lends no
 * speaker; the Institutions tab still shows its card WHOLE AND UNMARKED, its slot empty (on the prerelease list; not built).
 * A THORP's QUIET (ruling 6): the size factor stands, but a page with a lawful speaker and a card that can speak shows at
 * least one quote: where the draw gave the page none, the cards are tried weightiest first (the draw's order among equals)
 * until one speaks. RULING 6 AS AMENDED BY V-6 AND V-9 (12): a pool's lines may move a speaker by WHO COULD SAY THEM (a line
 * added for a mouth no line had answered can bring a new speaker), and since V-9 (12) by which were taken earlier on the
 * page (a speaker whose every sayable line is taken is passed by, in the page's fixed order). (The floor gave back
 * no mouth: since V-6 a drawn speaker on a page with nothing taken always has a line, so no card the floor tries is silent
 * and no earlier card is `no-line` when the page is empty; the give-back, never called on 1,800 towns, was removed by the
 * chair's ruling V-8 (3).)
 *
 * THE LIAR (ruling 11): at most one a town ("at most one" is a CAP), the one person with a criminal tie who sits in a lawful house
 * (`people/allegiance.js :: allegianceOf`), chosen explicitly by rank on the town's key; the false line by the tie's way
 * and the house's family FIRST, the criminal house's kind only where those give none (the chair's reading V-1 (b))
 * (`data/voices/liarLines.js`); it sits on the card of the
 * holder's own house, which speaks for it. It carries `liar: { inTruth }`: a surface that cannot show the DM's mark safely
 * shows nothing on that card (the plan does not decide the surface). THE LIAR's CARD ALWAYS SPEAKS (the chair's ruling V-8
 * (6), named for the owner's veto): where a liar and their house's card stand, that card is drawn outside the odds and the
 * tab budget, speaks first on its tab, and counts under the tab's cap.
 *
 * A READER HEARS NO QUOTE (ruling 12): the plan is EMPTY for every audience but the owner's ('owner'), for whether a card
 * speaks, and who, would tell a reader what is hidden. A reader's are a page shared with its secrets hidden, a private
 * link, and the player view inside the owner's app.
 * A SETTLEMENT SHARED WHOLE SPEAKS (the chair's order of 2026-12-25): where its maker shows the secrets, the page's audience
 * is the owner's, and the plan is made of THE RECORD AS IT IS SERVED and nothing else. Who or what the maker hid there is
 * not in that record, so it signs no line and no line names it (tests/security/voicesSharedWhole.test.js). The share strips
 * `_seed`; the key is the record's `id`, which it keeps, so most lines are the maker's own page's.
 * NOBODY WHISPERS THERE (`shared`): the town's rumours and what is so of them are kept back on every shared page until the maker
 * shows one (display/rumorLift.js), secrets shown or not; and nobody's age is served, so no line stands on one. A tradition is
 * printed there as its maker's save drew it, with no card, so nobody speaks of one either.
 *
 * THE TOWN'S KEY (ruling 1): `pickKeyOf` below, ONE local function: the record's `id`, else its `_seed`, else its name, so an
 * imported copy and a renamed town keep their quotes. Point 124 moves every pick onto `domain/display/pickKey.js ::
 * pickKeyOf`: this function becomes that import by a one-line change at the join.
 *
 * VIEW TIME, NOTHING STORED: no birth moves; a saved town gains its quotes.
 * Pure: no randomness, no clock, no write (the door notes its draws in the open presumption ledger, as every draw does).
 * @enforced-by tests/domain/voices/voicePlan.test.js
 */
import { SAID_LINES } from '../../data/voices/saidLines.js';
import { LIAR_LINES } from '../../data/voices/liarLines.js';
import { VOICES_TUNING } from './voicesTuning.js';
import { VOICE_TABS, cardsOf, isLawfulSpeaker } from './cardsOf.js';
import { FAMILY_GROUPS, criminalKindOf, houseFamilyOf } from './houseFamily.js';
import { cardAdmits } from './cardWords.js';
import { cardHouseOf } from '../people/cardPowers.js';
import { holdsMembership } from '../people/membership.js';
import { allegianceOf } from '../people/allegiance.js';
import { drawDeclared } from '../facts/drawDeclared.js';
import { factsOf } from '../facts/factsOf.js';
import { declarationAdmits, declarationOf } from '../facts/factVocabulary.js';
import { fnv1a32, mix32, rankRendezvous } from '../../kernel/proseHash.js';

/** The four tempers, by the stored disposition. */
export const TEMPERS = Object.freeze(['welcoming', 'transactional', 'cautious', 'dismissive']);
/** A person with no stored disposition speaks this version (`npcData.js :: dealingLineFor`'s own fallback). */
export const DEFAULT_TEMPER = 'transactional';
/** Missing home: one voice a page at most (N-95 point 2 (e)). */
export const MISSING_HOME_POOL = 'person.roots-missing-home';
/** The one audience that hears quotes (ruling 12): the maker's, and that of a page shared with its secrets shown. */
export const OWNER_AUDIENCE = 'owner';

/** @typedef {import('./cardsOf.js').VoiceCard} VoiceCard */
/** @typedef {import('./cardsOf.js').VoiceContext} VoiceContext */
/** @typedef {import('../facts/factVocabulary.js').FactsLike} FactsLike */
/**
 * One version of a line, as the generator writes it (`scripts/gen-voices-lines.mjs`; the data files `data/voices/`).
 * @typedef {object} VoiceVersion
 * @property {string} text @property {unknown} [ineligible] why the version is answered nowhere, where it is
 * @property {ReadonlyArray<string>} [needs] @property {ReadonlyArray<string>} [excludes] @property {ReadonlyArray<string>} [crisis]
 * @property {ReadonlyArray<string>} [card] @property {ReadonlyArray<string>} [cardNot] @property {ReadonlyArray<string>} [power]
 * @property {string} [supply] 'stopped' or 'short': the state of the house it is said in
 */
/**
 * One line of a pool, its four versions by temper.
 * @typedef {object} VoiceLine
 * @property {string} id @property {ReadonlyArray<string>} [speaker] its mouths (a said line's; `speakerAdmits`)
 * @property {Readonly<Record<string, VoiceVersion>>} versions @property {unknown} [ineligible]
 * @property {ReadonlyArray<string>} [needs] @property {ReadonlyArray<string>} [excludes] @property {ReadonlyArray<string>} [crisis]
 * @property {ReadonlyArray<string>} [card] @property {ReadonlyArray<string>} [cardNot]
 * @property {string} [inTruth] a liar line's DM note (ruling 11: the owner's page alone)
 */
/**
 * @typedef {object} Quote
 * @property {string} kind @property {string} id @property {string} tab
 * @property {string} lineId @property {string} text the version as it prints, slots filled
 * @property {{ id: string, name: string, role: string, temper: string }} speaker
 * @property {{ inTruth: string } | null} liar the DM's note, on the liar's line alone
 */
/**
 * @typedef {object} VoicePlan
 * @property {Map<string, Quote>} quotes by `<kind>:<id>`
 * @property {Map<string, string>} outcome every card's outcome: quote, quote:floor, silent:<why>, not-drawn, capped,
 *   no-speaker, no-line
 * @property {Map<string, string>} speakers every card that won a speaker → the speaker's id (a no-line card's too, but
 *   for the mouths the floor gave back)
 * @property {string[]} order the cards that won a speaker, in the order they spoke
 * @property {VoiceCard[]} cards
 */

/** @type {VoicePlan} */
const EMPTY_PLAN = Object.freeze({ quotes: new Map(), outcome: new Map(), speakers: new Map(), order: [], cards: [] });

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');

/**
 * THE TOWN'S KEY (ruling 1): the record's id, else its seed, else its name. ONE local function; point 124's
 * `pickKeyOf` takes its place at the join.
 * @param {Record<string, unknown>} settlement @returns {string}
 */
export function pickKeyOf(settlement) {
  return str(settlement?.id) || str(settlement?._seed) || str(settlement?.name);
}

/** @param {string} key @param {string} what @returns {number} a draw in [0, 1) on the key */
const drawOf = (key, what) => mix32(fnv1a32(`${key}::${what}`)) / 4294967296;

/** @param {Record<string, unknown>} npc @returns {string} the person's temper (the stored disposition) */
export function temperOf(npc) {
  const presentation = npc?.presentation;
  const d = str(presentation && typeof presentation === 'object' ? /** @type {{ disposition?: unknown }} */ (presentation).disposition : '');
  return TEMPERS.includes(d) ? d : DEFAULT_TEMPER;
}

/** @param {Record<string, unknown>} npc @param {unknown} [s] the town (U1b (3)) @returns {{ id: string, name: string, role: string, temper: string }} */
const speakerOf = (npc, s) => ({ id: str(npc.id), name: str(npc.name), role: str(titleShownIn(str(personShownOf(s, npc).title) || str(officeAsHeld(npc)), /** @type {never} */ (s), npc.gender)), temper: temperOf(npc) }); // SOUTH ASIAN BUILD 2, U1b (3): the byline's role word in a town of the five

/**
 * Whether a line's speaker rule takes this person on this card (the writer's `speaker` column; an unknown mouth takes no
 * one: fail-closed, and the leaf's test holds that every mouth of the data is known here).
 * @param {ReadonlyArray<string>} tokens @param {Record<string, unknown>} npc @param {VoiceCard} card
 * @param {{ seatName: string, seatNames?: Set<string>, seatMembers: Set<string>, instByName: Map<string, Record<string, unknown>>, occupierPeople?: Set<string> }} ctx
 *   `seatNames`: the seat's rows (V-9 (10): the ruling row and the row whose seat it holds); absent, the one `seatName`
 * @param {boolean} tier0 the person is of the card's own first tier
 * @returns {boolean}
 */
export function speakerAdmits(tokens, npc, card, ctx, tier0) {
  const id = str(npc.id);
  const ofHouse = !!card.house && cardHouseOf(npc) === card.house;
  const ofSeat = ctx.seatMembers.has(id);
  const seatNames = ctx.seatNames || new Set(ctx.seatName ? [ctx.seatName] : []);
  // V-9 (10): on a SEAT card (either row's) a person is "of the card's power" by the seat's set ('member', 'not-member',
  // 'depends' alike); on any other power's card, by that power
  const ofPower = !!card.power && (seatNames.has(card.power) ? ofSeat : holdsMembership(npc, card.power));
  const family = houseFamilyOf(ctx.instByName.get(cardHouseOf(npc) || '') || null);
  // V-4 D-2: an occupier's member (admitted only on their own house's card or their own person card, by the card's exclude)
  // speaks there by the house's own mouths, or as their own person; never by 'anyone' or another's mouth. D-2b (19:01 UTC):
  // on their OWN person card their own house's mouths admit them too (each still asks `ofHouse`: the card's house is theirs)
  const HOUSE_MOUTHS = ['keeper', 'works-there', 'watch-officer'];
  const occupierMouths = ctx.occupierPeople?.has(id) ? (card.kind === 'person' ? ['own-person', ...HOUSE_MOUTHS] : card.kind === 'institution' ? HOUSE_MOUTHS : []) : null;
  return tokens.filter((t) => !occupierMouths || occupierMouths.includes(t)).some((t) => {
    switch (t) {
      case 'anyone': return true;
      // a house's keeper is its own people, and its FACE (the card's first tier: the Connection row's person, who may be
      // the seat's holder of another house where the seat's house is faced by its leader)
      case 'keeper': case 'works-there': case 'watch-officer': return ofHouse || (card.kind === 'institution' && tier0);
      case 'member': return ofPower;
      case 'not-member': return !!card.power && !ofPower;
      case 'not-seat': return !ofSeat;
      case 'wronged': return !card.exclude.has(id);
      case 'wronged-not-officer': return !card.exclude.has(id) && !ofSeat && family !== 'watch';
      case 'market-worker': return family === 'market';
      case 'rite-keeper': return card.keeperTier0 === 'keeper' && tier0;
      case 'own-person': return !!card.npc && str(card.npc.id) === id;
      // V-4 (B), ruled 17:59 UTC: one who DEPENDS on the card, never one who governs or keeps it: on a power's card, not of
      // that power (and on a seat card, either row's, not of the seat: V-9 (10)); on a house's card, not of the house (its customer), and
      // not its face; on any other card, no one
      case 'depends': return card.power ? !ofPower && !(seatNames.has(card.power) && ofSeat)
        : card.house ? !ofHouse && !(card.kind === 'institution' && tier0) : false;
      default: return false;
    }
  });
}

/** Every mouth `speakerAdmits` knows, by the generator's keys (the leaf's test holds the data to it). */
export const KNOWN_MOUTHS = Object.freeze(['anyone', 'keeper', 'works-there', 'watch-officer', 'member', 'not-member', 'not-seat',
  'wronged', 'wronged-not-officer', 'market-worker', 'rite-keeper', 'own-person', 'depends']);

/**
 * A version with its slots filled from the card, or null where a slot has no value.
 * @param {string} text @param {{ crisisNoun?: string, good?: string, seat?: string }} fill @returns {string | null}
 */
export function filled(text, fill) {
  let ok = true;
  const out = text.replace(/\{(\w+)\}/g, (_m, slot) => {
    const v = Object.hasOwn(fill, slot) ? str(/** @type {Record<string, string>} */ (fill)[slot]) : '';
    if (!v) ok = false;
    return v;
  });
  return ok ? out : null;
}

/** @type {WeakMap<object, Map<string, VoicePlan>>} */
const MEMO = new WeakMap();

/**
 * THE PLAN for one record and audience (memoised on the record's identity; a custom-traditions list, and whether the page is a shared one, join the key).
 * @param {Record<string, unknown> | null | undefined} settlement
 * @param {{ audience?: string, customTraditions?: unknown, shared?: boolean }} [options]
 * @returns {VoicePlan}
 */
export function voicePlanOf(settlement, options = {}) {
  if (!settlement || typeof settlement !== 'object' || options.audience !== OWNER_AUDIENCE) return EMPTY_PLAN;
  const memoKey = `${options.shared === true}${Array.isArray(options.customTraditions) && options.customTraditions.length ? JSON.stringify(options.customTraditions) : ''}`;
  let byKey = MEMO.get(settlement);
  if (!byKey) { byKey = new Map(); MEMO.set(settlement, byKey); }
  const held = byKey.get(memoKey);
  if (held) return held;
  const plan = composePlan(settlement, options);
  byKey.set(memoKey, plan);
  return plan;
}

/**
 * One card's quote.
 * @param {VoicePlan} plan @param {string} kind @param {string | null | undefined} id @returns {Quote | null}
 */
export function quoteFor(plan, kind, id) {
  if (!plan || !id) return null;
  return plan.quotes.get(`${kind}:${id}`) || null;
}

/**
 * THE QUOTES A PRINTED DOCUMENT CARRIES (the chair's ruling G1-5: the PDF worker carries no lines). Built on the CALLER's
 * thread (`utils/generateSettlementPDF.js`) from the owner's plan, and handed to the render worker as plain data, one
 * entry a card, `<kind>:<id>` → its text and signature. A liar's line is never in it, and so neither is an `inTruth`:
 * print cannot keep the DM's mark from the table (ruling 11). ONE PLAN ON EVERY SURFACE (V-4 (F)): the caller hands it the
 * same custom traditions the screen's plan reads (the store's `customContent.traditions`), so a card prints what it shows.
 * @param {Record<string, unknown> | null | undefined} settlement @param {{ customTraditions?: unknown }} [options]
 * @returns {Record<string, { text: string, name: string, role: string }>}
 */
export function printedQuotesOf(settlement, options = {}) {
  /** @type {Record<string, { text: string, name: string, role: string }>} */ const out = {};
  if (!settlement || typeof settlement !== 'object') return out;
  for (const q of voicePlanOf(settlement, { audience: OWNER_AUDIENCE, customTraditions: options.customTraditions }).quotes.values()) {
    if (!q.liar) out[`${q.kind}:${q.id}`] = { text: q.text, name: q.speaker.name, role: q.speaker.role };
  }
  return out;
}

/**
 * A liar line's card words, the LINE's own and its version's together (V-4 (H): an office line that names one office's work,
 * the tolls, the permits, the tax lists, the alms, declares that office's houses on the line, for every temper alike).
 * @param {VoiceLine} l @param {string} temper
 */
const liarCardOf = (l, temper) => {
  /** @type {Partial<VoiceVersion>} */ const v = l.versions[temper] || {};
  return { card: [...(l.card || []), ...(v.card || [])], cardNot: [...(l.cardNot || []), ...(v.cardNot || [])], power: v.power || [] };
};

/**
 * The liar: the one lawful person with a criminal tie, by rank on the town's key; their line by the tie's way and their
 * house's family, and by the criminal house's kind, by rank. Null where the town holds none, or no line fits.
 * @param {Record<string, unknown>} settlement @param {Record<string, unknown>[]} npcs @param {string} identity the town's key (`pickKeyOf`)
 * @param {Map<string, Record<string, unknown>>} instByName
 * @returns {{ npc: Record<string, unknown>, house: string, line: VoiceLine, text: string } | null}
 */
export function liarOf(settlement, npcs, identity, instByName) {
  // V-7 (10): the holder's house stands (the ruin filter: `instByName` holds the live houses alone); a ruined house tells no lie
  const holders = npcs.filter((n) => isLawfulSpeaker(n) && allegianceOf(n) && cardHouseOf(n) && instByName.has(/** @type {string} */ (cardHouseOf(n))));
  if (!holders.length) return null;
  const npc = rankRendezvous(holders, `${identity}::voices.liar`, (n) => str(n.id))[0];
  const tie = /** @type {{ via: string, house: string }} */ (allegianceOf(npc));
  const house = /** @type {string} */ (cardHouseOf(npc));
  const family = houseFamilyOf(instByName.get(house) || null) || '';
  const way = tie.via === 'office' ? (FAMILY_GROUPS.office.includes(family) ? 'office.hall' : FAMILY_GROUPS.faith.includes(family) ? 'office.faith' : null)
    : tie.via === 'front' ? (FAMILY_GROUPS.trade.includes(family) ? 'front.trade' : 'front.other')
      : 'retainer';
  // the criminal house's KIND (the chair's ruling on V-7 (4) (b)): by its catalogue id through the live roster, its exact
  // catalogue name only where it is off the roster or holds no id (`houseFamily.js :: criminalKindOf`): a rename keeps the lie
  const kind = criminalKindOf(str(instByName.get(tie.house)?.catalogId) || null, tie.house);
  // THE CHAIR'S READING V-1 (b): the holder's own house first (the tie's way through it and the house's family); the
  // criminal house's kind only where the holder's house has no line, so a smuggling line never lands on an arts college.
  // Each asked of the record through the one door, as every line is (its note's nouns and its version's).
  const temper = temperOf(npc);
  const catalogId = str(instByName.get(house)?.catalogId) || null;
  for (const group of [way, kind]) {
    // as every line: a line or a version marked ineligible is never spoken, and a card word must hold for the house
    const lines = /** @type {VoiceLine[]} */ (group ? LIAR_LINES[/** @type {keyof typeof LIAR_LINES} */ (group)] || [] : [])
      .filter((l) => !l.ineligible && !l.versions[temper].ineligible && cardAdmits(liarCardOf(l, temper), { catalogId, archetype: null }));
    if (!lines.length) continue;
    const domain = lines.map((l) => ({ id: str(l.id), text: str(l.versions[temper].text), line: l,
      needs: [...(l.needs || []), ...(l.versions[temper].needs || [])], excludes: [...(l.excludes || []), ...(l.versions[temper].excludes || [])],
      crisis: [...(l.crisis || []), ...(l.versions[temper].crisis || [])] }));
    const drawn = drawDeclared(domain, { rankKey: `${identity}::voices.liar.line`, key: `${identity}::voices.liar.line`, facts: () => factsOf(settlement), poolId: 'voices.liar', surface: 'voices' });
    if (drawn.line) return { npc, house, line: drawn.line.line, text: drawn.line.text };
  }
  return null;
}

/**
 * @param {Record<string, unknown>} s @param {{ customTraditions?: unknown, shared?: boolean }} options @returns {VoicePlan}
 */
function composePlan(s, options) {
  const T = VOICES_TUNING;
  // the town's identity (ruling 1: `display/pickKey.js :: pickKeyOf`): every draw of the plan keys on it
  const identity = pickKeyOf(s);
  const cards = cardsOf(s, { customTraditions: options.customTraditions, shared: options.shared === true });
  const ctx = cards.context;
  const npcs = /** @type {Record<string, unknown>[]} */ ((Array.isArray(s.npcs) ? s.npcs : []).filter((n) => n && typeof n === 'object'));
  const config = s.config;
  const tier = str(s.tier) || str(config && typeof config === 'object' ? /** @type {{ settType?: unknown }} */ (config).settType : '');
  const size = Object.hasOwn(T.sizeFactor, tier) ? T.sizeFactor[/** @type {keyof typeof T.sizeFactor} */ (tier)] : 1;
  /** @type {Map<string, Quote>} */ const quotes = new Map();
  /** @type {Map<string, string>} */ const outcome = new Map();
  /** @type {Map<string, number>} */ const spoken = new Map();
  /** @type {Set<string>} */ const taken = new Set();
  /** @type {Map<string, string>} */ const speakers = new Map();
  /** @type {string[]} */ const order = [];
  const facts = () => factsOf(s);
  const ck = (/** @type {VoiceCard} */ c) => `${c.kind}:${c.id}`;
  const u = new Map(cards.map((c) => [ck(c), drawOf(identity, `voices.speaks::${c.kind}:${c.id}`)]));

  // THE LIAR, chosen first so no ordinary card spends the liar's mouth; the holder's own house speaks for the lie
  // V-4 (D): the occupier's people tell no lie for the town either
  const liar = liarOf(s, npcs.filter((n) => !ctx.occupierPeople.has(str(n.id))), identity, ctx.instByName);
  const liarCard = liar ? cards.find((c) => c.kind === 'institution' && c.house === liar.house && !c.silent) || null : null;
  const liarId = liar && liarCard ? str(liar.npc.id) : '';
  if (liarId) spoken.set(liarId, T.personCap);

  /** @param {VoiceCard} card @param {Set<string>} tempers @returns {{ npc: Record<string, unknown>, tier0: boolean } | null} */
  const chooseSpeaker = (card, tempers) => {
    /** @type {Array<{ npc: Record<string, unknown>, tier: number, rank: number }>} */ const pool = [];
    const seen = new Set();
    card.tiers.forEach((people, t) => {
      const ranked = rankRendezvous(people.filter((n) => isLawfulSpeaker(n)), `${identity}::voices.who::${card.kind}:${card.id}`, (n) => str(n.id));
      ranked.forEach((n, r) => {
        const id = str(n.id);
        if (seen.has(id) || card.exclude.has(id) || (spoken.get(id) || 0) >= T.personCap) return;
        seen.add(id);
        // V-6: only one who could say one of the card's lines is drawn (else the card falls silent though another could speak)
        if (!couldSay(card, n, t === 0)) return;
        pool.push({ npc: n, tier: t, rank: r });
      });
    });
    if (!pool.length) return null;
    // RULING 9 AS AMENDED BY V-8 (7) (22:14 UTC 2026-11-28): THE CARD's OWN TIER FIRST, then a temper not yet heard on the
    // tab, then the rank (as built before, a later tier signed while a first-tier person stood unspent: C dp-city-32's
    // Noble Families signed by a Merchant Guilds banker)
    pool.sort((a, b) => (a.tier - b.tier) || (Number(tempers.has(temperOf(a.npc))) - Number(tempers.has(temperOf(b.npc)))) || (a.rank - b.rank));
    return { npc: pool[0].npc, tier0: pool[0].tier === 0 };
  };

  /**
   * The lines this person could say on this card: their mouth, their temper's version, its card words, its slots (the
   * record's needs and excludes are the draw's, below and in `couldSay`).
   * @param {VoiceCard} card @param {Record<string, unknown>} npc @param {boolean} tier0
   */
  const domainOf = (card, npc, tier0) => {
    const temper = temperOf(npc);
    // PEOPLE VOICES 1: a person's card reads its GROUNDS, each a pool with its own fill (its trade's pools the first); every
    // other card its pools, as before
    const sources = card.grounds ? card.grounds.map((g) => ({ pool: g.pool, ground: g.ground, tie: g.tie, fill: { ...card.fill, ...g.fill }, note: /** @type {{ note?: string | null }} */ (g).note || null }))
      : card.pools.map((p) => ({ pool: p, ground: '', tie: null, fill: card.fill, note: null }));
    return sources.flatMap((src) => /** @type {VoiceLine[]} */ (/** @type {Record<string, unknown>} */ (SAID_LINES)[src.pool] || []).flatMap((l) => {
      if (!speakerAdmits(l.speaker || [], npc, card, ctx, tier0)) return [];
      const v = l.versions[temper];
      // a version answered nowhere is out; a card-level word must hold for this card (ruling G1-1 (2)); a speaker never
      // speaks out of temper: another LINE is taken
      if (l.ineligible || v.ineligible || !cardAdmits(v, card)) return [];
      const raw = filled(v.text, src.fill);
      if (raw === null) return [];
      // a person ground's line may open on a power's slot, which prints its article in lower case: the head takes a capital
      const text = card.grounds ? raw.charAt(0).toUpperCase() + raw.slice(1) : raw;
      // PEOPLE VOICES 4 (THE LEAN): a version NAMES what is the town's own where it carries a slot the town fills
      return [{ id: str(l.id), text, needs: v.needs || [], excludes: v.excludes || [], crisis: v.crisis || [], ground: src.ground, tie: src.tie, pool: src.pool, note: src.note, names: /\{\w+\}/.test(v.text) }];
    }));
  };
  // THE PAGE'S GROUNDS (N-78 point 1 (d), N-82 point 1 (d)): the grounds the person cards have spoken on, the ties spoken of
  // (ONE SIDE OF A TIE SPEAKS OF IT ON A PAGE: N-77 point 3 (f)), and whether missing home has been said (one voice a page
  // at most: N-95 point 2 (e))
  /** @type {Set<string>} */ const pageGrounds = new Set();
  /** @type {Set<string>} */ const pageTies = new Set();
  let homeSaid = false;
  /** @param {{ tie: string | null, pool: string }} d @returns {boolean} the entry may not be said on this page at all */
  const barred = (d) => (!!d.tie && pageTies.has(d.tie)) || (d.pool === MISSING_HOME_POOL && homeSaid);
  /** @type {FactsLike | undefined} */ let factsNow;
  /**
   * THE CHAIR'S RULING V-6 (19:59 UTC): whether the card holds at least one line this person could say, the record's needs,
   * excludes and crisis kinds asked through the one door as the draw asks them, AND THE LINES TAKEN EARLIER ON THE PAGE (the
   * chair's ruling V-9 (12), 04:56 UTC 2026-11-29: "can say" means "can say a line still FREE on this page"; so V-6 passes the
   * card to the next of its order who can, and a speaker depends on the lines drawn earlier on the page, in its fixed order).
   * @param {VoiceCard} card @param {Record<string, unknown>} npc @param {boolean} tier0
   */
  const couldSay = (card, npc, tier0) => {
    const domain = domainOf(card, npc, tier0).filter((d) => !taken.has(d.id) && !barred(d));
    if (!domain.length) return false;
    // the door's own reading of the facts object (`drawDeclared.js` casts it so): factsOf's record is the FactsLike it asks
    if (factsNow === undefined) factsNow = /** @type {FactsLike} */ (/** @type {unknown} */ (facts()));
    const now = factsNow;
    return domain.some((d) => declarationAdmits(declarationOf(d), now).admitted);
  };

  /** @param {VoiceCard} card @param {Record<string, unknown>} npc @param {boolean} tier0 @returns {Quote | null} */
  const chooseLine = (card, npc, tier0) => {
    let domain = domainOf(card, npc, tier0).filter((d) => !barred(d));
    if (!domain.length) return null;
    if (card.grounds) {
      // A PERSON'S CARD PICKS ONE GROUND: of the grounds holding a free line the door admits, first those no card of the page
      // has spoken on, ranked on the town's key and the card's id; then the line is drawn from that ground alone
      if (factsNow === undefined) factsNow = /** @type {FactsLike} */ (/** @type {unknown} */ (facts()));
      const now = factsNow;
      const open = domain.filter((d) => !taken.has(d.id) && declarationAdmits(declarationOf(d), now).admitted);
      const grounds = [...new Set(open.map((d) => d.ground))];
      const fresh = grounds.filter((g) => !pageGrounds.has(g));
      // PEOPLE VOICES 2: one who holds what they like or cannot stand of the place speaks on it first, where no card of the
      // page has yet spoken on that side (so a page bears one of each at most, by the rule above)
      // and, rarer, one who holds the hearth speaks of it first on a keyed draw (`hearth.first`) where it is fresh and no place is
      const place = fresh.find((g) => g === 'likes' || g === 'dislikes')
        || (fresh.includes('hearth') && drawOf(identity, `voices.hearth.first::${card.kind}:${card.id}`) < T.hearth.first ? 'hearth' : undefined);
      // PEOPLE VOICES 4, THE LEAN (N-115 point 8 (c)): where the grounds to rank hold a line that names what is the town's own
      // beside one that names nothing, a keyed draw (`lean.ownFirst`) ranks only the grounds that name, and the line is drawn
      // from those that name; else the grounds rank as before. No ground is taken from a card: one that holds no ground that
      // names speaks on what it holds
      const toRank = fresh.length ? fresh : grounds;
      const naming = new Set(open.filter((d) => d.names).map((d) => d.ground));
      const own = toRank.filter((g) => naming.has(g));
      const lean = !place && own.length > 0 && own.length < toRank.length && drawOf(identity, `voices.lean::${card.kind}:${card.id}`) < T.lean.ownFirst;
      const ranked = place ? [place] : rankRendezvous(lean ? own : toRank, `${identity}::voices.ground::${card.kind}:${card.id}`, (g) => g);
      if (ranked.length) domain = domain.filter((d) => d.ground === ranked[0] && (!lean || d.names));
    }
    const drawn = drawDeclared(domain, { rankKey: `${identity}::voices.line::${card.kind}:${card.id}`, key: `${identity}::voices.line::${card.kind}:${card.id}`, taken, facts, poolId: 'voices.said', surface: 'voices' });
    if (!drawn.line) return null;
    if (card.grounds) {
      const d = /** @type {{ ground: string, tie: string | null, pool: string }} */ (/** @type {unknown} */ (drawn.line));
      pageGrounds.add(d.ground);
      if (d.tie) pageTies.add(d.tie);
      if (d.pool === MISSING_HOME_POOL) homeSaid = true;
    }
    const note = /** @type {{ note?: string | null }} */ (/** @type {unknown} */ (drawn.line)).note; /* RUMORS 1: a whisper's suspicion carries the maker's note (N-107 point 2 (f)) */ return { kind: card.kind, id: card.id, tab: card.tab, lineId: drawn.line.id, text: riteLineShown(/** @type {string} */ (drawn.text), s), speaker: speakerOf(npc, s), liar: note ? { inTruth: note } : null };
  };

  /** @param {VoiceCard} card @param {Set<string>} tempers @returns {boolean} the card won a speaker (the cap counts it) */
  const speak = (card, tempers) => {
    if (liarCard && card === liarCard && liar) {
      const temper = temperOf(liar.npc);
      quotes.set(ck(card), { kind: card.kind, id: card.id, tab: card.tab, lineId: str(liar.line.id), text: liar.text, speaker: speakerOf(liar.npc, s), liar: { inTruth: str(liar.line.inTruth) } });
      tempers.add(temper);
      outcome.set(ck(card), 'quote');
      speakers.set(ck(card), str(liar.npc.id));
      order.push(ck(card));
      return true;
    }
    const who = chooseSpeaker(card, tempers);
    if (!who) { outcome.set(ck(card), 'no-speaker'); return false; }
    // V-9 (12) (b): THE LINE IS DRAWN BEFORE THE TAB COUNTS THE CARD AND THE MOUTH IS SPENT: a card that still ends with no
    // line is silent `no-line`, takes no place of the tab's three and spends nobody. THE BRANCH IS UNREACHABLE BY
    // CONSTRUCTION: `chooseSpeaker` admits only one whom `couldSay` finds a free admitted line for, and `chooseLine` draws the
    // same domain, skips the same taken ids (`drawRanked` filters by line id) and admits by the same door; measured, on all
    // 1,800 born records `chooseLine` was asked 4,474 | 4,349 times after a speaker was found and found nothing 0 | 0 times.
    // The ORDER (draw, then count) is kept so a future change to either side cannot cost a tab its place again.
    const q = chooseLine(card, who.npc, who.tier0);
    if (!q) { outcome.set(ck(card), 'no-line'); return false; }
    const id = str(who.npc.id);
    spoken.set(id, (spoken.get(id) || 0) + 1);
    speakers.set(ck(card), id);
    order.push(ck(card));
    tempers.add(temperOf(who.npc));
    taken.add(q.lineId);
    quotes.set(ck(card), q);
    outcome.set(ck(card), 'quote');
    return true;
  };

  const weightRank = (/** @type {VoiceCard} */ c) => (c.weight === 'weighty' ? 0 : 1);
  for (const tab of VOICE_TABS) {
    const onTab = cards.filter((c) => c.tab === tab);
    for (const c of onTab) if (c.silent) outcome.set(ck(c), `silent:${c.silent}`);
    const live = onTab.filter((c) => !c.silent);
    /** @type {Record<string, number>} */ const n = { weighty: 0, lesser: 0 };
    for (const c of live) n[c.weight] += 1;
    const winners = live.filter((c) => c === liarCard
      || /** @type {number} */ (u.get(ck(c))) < Math.min(T.odds[c.weight] * size, T.tabBudget[c.weight] / n[c.weight]));
    for (const c of live) if (!winners.includes(c)) outcome.set(ck(c), 'not-drawn');
    winners.sort((a, b) => (Number(b === liarCard) - Number(a === liarCard)) || (weightRank(a) - weightRank(b))
      || (/** @type {number} */ (u.get(ck(a))) - /** @type {number} */ (u.get(ck(b)))));
    /** @type {Set<string>} */ const tempers = new Set();
    let count = 0;
    for (const c of winners) {
      if (count >= T.tabCap) { outcome.set(ck(c), 'capped'); continue; }
      if (speak(c, tempers)) count += 1;
    }
  }

  // A THORP's QUIET (ruling 6): at least one quote where a lawful speaker and a card that can speak stand. Where the draw
  // gave the page none, the cards are tried in weight, tab and draw order until one speaks.
  if (quotes.size === 0 && npcs.some((n) => isLawfulSpeaker(n))) {
    const tries = cards.filter((c) => !c.silent && outcome.get(ck(c)) !== 'no-line')
      .sort((a, b) => (weightRank(a) - weightRank(b)) || (VOICE_TABS.indexOf(a.tab) - VOICE_TABS.indexOf(b.tab))
        || (/** @type {number} */ (u.get(ck(a))) - /** @type {number} */ (u.get(ck(b)))));
    for (const c of tries) {
      if (!chooseSpeaker(c, new Set())) continue;
      speak(c, new Set());
      if (quotes.has(ck(c))) { outcome.set(ck(c), 'quote:floor'); break; }
    }
  }
  return { quotes, outcome, speakers, order, cards };
}
import { officeAsHeld } from '../../data/officeHolderForms.js'; import { riteLineShown, titleShownIn } from '../display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 2, U1b (3); CULTURE-TRUE 127 (127-33): the one print door of a person's office; at the end of the file, so no cited line moves
export { rootsLineOf } from './roots.js'; // PEOPLE VOICES 1 (N-96 point 2): the card's roots line rides the quote's own lazy import; at the end of the file, so no cited line moves
export { bondLineOf } from './bonds.js'; // PEOPLE VOICES 2 (N-108 point 1 (b)): the card's bond line rides the same lazy import
import { personShownOf } from '../../domain/seat/rulerTitleShown.js'; // R90: the ruler by the official title, never by the trade
