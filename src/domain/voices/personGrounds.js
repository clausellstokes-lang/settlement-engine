/**
 * domain/voices/personGrounds.js: THE GROUNDS A PERSON'S CARD MAY SPEAK ON (the owner's words of 2026-12-13, ruled N-77
 * point 3, N-78 point 1, N-82 point 1, N-95 point 2; PEOPLE VOICES 1).
 *
 *   personGroundsOf(settlement, npc, page)   the card's grounds, each { ground, pool, fill, tie }, in a fixed order
 *   spokenNameOf(npc)                        THE ONE NAME DOOR of the voices: how a quote names another person
 *
 * EACH GROUND FROM A STORED FACT, NEVER MADE UP: a ground stands only where the record holds its fact, so its pool's
 * lines are never asked where the fact is absent (the one door still asks every line's own nouns, as today).
 *   work        the card's own pools, as before this seat (its house's, or a power's face's)
 *   debt        a `debtor_creditor` tie: who owes is read as the tie's sentence says it (`data/people/debtorOf.js`)
 *   head        a member, of the head of their first power        members   a head, of one named of their inner circle
 *   tie         a tie by its kind (ally, rival, mentor), the person's own tie first
 *   self        by the family of their temperament                want      by the family of their want
 *   ruler       the seat's stored state             favour    the stored relation between the seat and their own power
 *   standing    their own power's stored standing   economy   the record's prosperity     stress   the town's stresses
 *   roots       the person's roots (`roots.js`)     memory    an event the history holds within their years
 *   hearth      THEIR OWN BOND OR KIN (PEOPLE VOICES 2, START-PEOPLE-VOICES-2 (p)): their spouse, their sweetheart, a former
 *               or a late spouse (`bonds.js`), or one of their kin on the roster (the family the roots read); about one card
 *               in eight; the ground carries the bond or the kin as its tie, so one side speaks of it on a page
 *   likes, dislikes   WHAT THEY LIKE OR CANNOT STAND OF THE PLACE (PEOPLE VOICES 2, N-107 point 1): one of the two at
 *               most, held by about one card in four on keyed draws over the town and the person (`placeGroundOf`); the
 *               side leans by temperament; the subject (its size, land, road river or sea, safety, table, people's mix)
 *               by temperament and want, and only where the record holds its state (`placeOf`). The seat's head and
 *               inner circle hold `likes` alone. A dislike is of a thing or a condition, never of the ruler, a power, the
 *               economy or a stress, which are grounds of their own.
 * THE TOWN'S TALK (ruler, favour, standing, economy, stress) is never the head of the seat's or its inner circle's (rank one
 * or two in a power of the seat). NO SECRET IS A SUBJECT: a betrayal or an infiltration the town does not know is no
 * stress here, and an event of a hidden hand is no memory. MISSING HOME is a roots pool of one who came grown, and the
 * plan lets one voice a page speak from it.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/voices/voicesPersonGrounds.test.js
 */
import { firstRankMembershipOf, membersByRank, powerOrderOf, rankIn } from '../people/membership.js';
import { debtorOf } from '../../data/people/debtorOf.js';
import { PERSONALITY_CLUSTER_OF } from '../../data/people/goalFamilies.js';
import { powerNameWithArticle } from '../display/powerSentenceName.js';
import { ageLowerOf, familyNameOf, rootsOf } from './roots.js';
import { bondsOf, secretIsOfHeart } from './bonds.js';
import { factsOf } from '../facts/factsOf.js';
import { fnv1a32, mix32 } from '../../kernel/proseHash.js';
import { VOICES_TUNING } from './voicesTuning.js';
import { printedRuleNameOf } from '../seat/seatRead.js';

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');

/** The temperament families (N-78 point 1 (b)): the twelve clusters of `goalFamilies.js` in six. */
export const TEMPER_FAMILY = Object.freeze(/** @type {Record<string, string>} */ ({
  greed: 'drive', hunger_for_status: 'drive', fear: 'wary', caution: 'wary', forbidden_patron: 'wary', duty: 'steady',
  mastery: 'steady', kindness: 'warm', conviction: 'firm', sway: 'firm', grudge: 'hot', impulse: 'hot',
}));
/** The want families: a want's stored family in four. */
export const WANT_FAMILY = Object.freeze(/** @type {Record<string, string>} */ ({
  RANK: 'standing', POWER: 'standing', INSTITUTION: 'trade', SUPPLY: 'trade', TIES: 'people', ALLEGIANCE: 'people',
  PERSONALITY: 'self', UNCANNY: 'self',
}));
/** The tie kinds, grouped (the debt is its own ground; family and lover are not born). */
export const TIE_GROUP = Object.freeze(/** @type {Record<string, string>} */ ({
  ally: 'ally', respect: 'ally', patron_client: 'ally', rival: 'rival', enemy: 'rival', political: 'rival', mentor_student: 'mentor',
}));
/** What a tie of the cold group says of itself, by its kind (`data/npcData.js`): only two of the kinds are of enemies. @type {Readonly<Record<string, string>>} */
const BETWEEN_THEM = Object.freeze({
  bitter_history: 'enemies', mil_crim_suppression: 'enemies', peer_rivalry: 'rivals', precedence_rivals: 'rivals', gov_mil_friction: 'orders', mutual_leverage: 'hold', secret_between: 'secret',
});
/**
 * WHAT LIES BETWEEN THE TWO of a cold tie: enemies, rivals, a quarrel over who gives the orders, a hold each has on the other, or a
 * secret. Rivals can like each other, two with a hold on each other work together, and a kept secret is no quarrel. A record from
 * before the kinds were stored is read by the tie's type. @param {Record<string, unknown>} t @returns {string}
 */
export const betweenThemOf = (t) => BETWEEN_THEM[str(t?.archetypeKey)] ?? (str(t?.type) === 'rival' ? 'rivals' : 'enemies');
/** The rivalries that say there is no ill will in them, by the number of their line. @type {Readonly<Record<string, ReadonlyArray<number>>>} */
const NO_ILL_WILL = Object.freeze({ peer_rivalry: Object.freeze([0, 1, 8, 9]), precedence_rivals: Object.freeze([7]) });
/** Whether a person would speak ill of the other end of a tie: never of one whose secret they keep or who keeps theirs. @param {Record<string, any>} t @returns {boolean} */
const speaksIllOf = (t) => !['hold', 'secret'].includes(betweenThemOf(t)) && !(NO_ILL_WILL[str(t.archetypeKey)] ?? []).includes((Number(t.proseVariant) || 0) % 65536);
/** The stress kinds, in five families; a betrayal or an infiltration nobody knows of is no subject. */
export const STRESS_FAMILY = Object.freeze(/** @type {Record<string, string>} */ ({
  plague_onset: 'sickness', famine: 'hunger', indebted: 'money', wartime: 'fighting', under_siege: 'fighting',
  insurgency: 'fighting', slave_revolt: 'fighting', occupied: 'fighting', succession_void: 'unsettled',
  politically_fractured: 'unsettled', mass_migration: 'unsettled', religious_conversion: 'unsettled',
}));
/** The seat relation's kinds: close, or cold. */
export const FAVOUR_OF = Object.freeze(/** @type {Record<string, string>} */ ({
  dependent: 'close', symbiotic: 'close', subordinate: 'close', competitive: 'cold', tense: 'cold', hostile: 'cold', rival: 'cold',
}));
/** A power's stored label, in three. */
export const STANDING_OF = Object.freeze(/** @type {Record<string, string>} */ ({
  Dominant: 'high', Strong: 'high', Significant: 'middle', Minor: 'low', Suppressed: 'low',
}));
/** The record's prosperity, in three. */
export const ECONOMY_OF = Object.freeze(/** @type {Record<string, string>} */ ({
  Prosperous: 'good', Comfortable: 'good', Moderate: 'middling', Struggling: 'hard', Poor: 'hard',
}));
/** The kinds of event a person speaks of aloud (an event of a hidden hand, or of magic, is not). */
export const SPOKEN_EVENTS = Object.freeze(['economic', 'demographic', 'religious', 'political', 'disaster', 'exile_return']);
/** "I remember": the years of a child taken off (N-95 point 2 (d)). */
export const CHILD_YEARS = 12;

/**
 * THE ONE NAME DOOR OF THE VOICES (N-77 point 3 (e)): another person as a quote names them. Today the name as the record
 * prints it; the cultures' own titles arrive here, with no change to a line. Empty where the person has no name.
 * @param {Record<string, unknown> | null | undefined} npc @returns {string}
 */
export function spokenNameOf(npc) {
  return str(npc?.name);
}

/**
 * @typedef {object} Ground
 * @property {string} ground the ground's key (work, debt, head, members, tie, self, want, ruler, favour, standing, economy,
 *   stress, roots, memory, likes, dislikes)
 * @property {string} pool the SAID_LINES pool
 * @property {Record<string, string>} fill the slots' values the ground gives
 * @property {string | null} tie the tie's id, where the ground speaks of one
 */

/**
 * The page-level facts every person card reads (computed once a page).
 * @typedef {object} GroundsPage
 * @property {string[]} order the powers' order
 * @property {Set<string>} seatNames the seat's rows
 * @property {string | null} seatState the seat card's state (seat-secure, seat-doubted, seat-contested, seat-captured), or
 *   null where the seat is silent (vacant, criminal, an occupier's)
 * @property {Record<string, unknown>[]} npcs
 */

/**
 * @param {Record<string, any>} s @param {Record<string, any>} npc @param {GroundsPage} page
 * @param {{ pools: string[], fill: Record<string, string> }} work the card's own pools and fill (its trade)
 * @returns {Ground[]}
 */
export function personGroundsOf(s, npc, page, work) {
  const id = str(npc.id);
  /** @type {Ground[]} */ const out = [];
  const add = (/** @type {string} */ ground, /** @type {string} */ pool, /** @type {Record<string, string>} */ fill = {}, /** @type {string | null} */ tie = null) => out.push({ ground, pool, fill, tie });
  for (const p of work.pools) add('work', p, work.fill);
  const byId = new Map(page.npcs.map((n) => [str(n.id), n]));
  const ties = /** @type {Record<string, any>[]} */ (Array.isArray(s.relationships) ? s.relationships : []).filter((t) => t && (t.from === id || t.to === id));
  // (1) THE DEBT: the record says who owes whom
  for (const t of ties.filter((x) => x.type === 'debtor_creditor')) {
    const other = byId.get(str(t.from === id ? t.to : t.from));
    const name = spokenNameOf(other);
    if (name) { add('debt', debtorOf(t, (x) => byId.get(x)) === id ? 'person.debt-debtor' : 'person.debt-creditor', { other: name }, str(t.id)); break; }
  }
  // (2) (3) HEAD AND MEMBERS, in the person's first power. NOT OF ONE THE SAME CARD DOUBTS (round 1, class 16): where the person's want, secret or
  // hook names the other, or the two have a cold tie or trouble in the family, the ground is left out and another speaks
  const said = [npc.goal?.short, npc.goal?.long, npc.secret?.what, npc.activeConstraint, ...(Array.isArray(npc.plotHooks) ? npc.plotHooks : [])].map(str).join(' | ');
  const doubted = (/** @type {Record<string, unknown>} */ other) => said.includes(str(other.name))
    || ties.some((t) => [str(t.from), str(t.to)].includes(str(other.id)) && (TIE_GROUP[str(t.type)] === 'rival' || t.type === 'family' || t.covert === true));
  const first = firstRankMembershipOf(npc, page.order);
  if (first) {
    const members = membersByRank(page.npcs, first.power).filter((n) => str(n.id) !== id);
    if (first.rank === 1) {
      const named = members.find((n) => rankIn(n, first.power) === 2) || members[0];
      if (named && spokenNameOf(named) && !doubted(named)) add('members', 'person.head-member', { other: spokenNameOf(named) });
    } else {
      const head = members.find((n) => rankIn(n, first.power) === 1);
      if (head && spokenNameOf(head) && !doubted(head)) add('head', 'person.member-head', { other: spokenNameOf(head) });
    }
  }
  // (4) A TIE BY ITS KIND, the person's own first
  const own = ties.filter((t) => t.from === id).concat(ties.filter((t) => t.to === id));
  for (const t of own) {
    const group = Object.hasOwn(TIE_GROUP, str(t.type)) ? TIE_GROUP[str(t.type)] : null;
    const other = byId.get(str(t.from === id ? t.to : t.from));
    if (group === 'rival' && !speaksIllOf(t)) continue; // the pool speaks ill of them, and their tie does not
    if (group && spokenNameOf(other)) { add('tie', `person.tie-${group}`, { other: spokenNameOf(other) }, str(t.id)); break; }
  }
  // (5) THEMSELVES, by temperament and by want
  const temper = temperFamilyOf(npc);
  if (temper) add('self', `person.self-${temper}`);
  const wantFamily = str(npc.goal?.intent?.short?.family);
  if (Object.hasOwn(WANT_FAMILY, wantFamily)) add('want', `person.want-${WANT_FAMILY[wantFamily]}`);
  // THE TOWN'S TALK, never the seat's head or inner circle
  const ofSeatCircle = [...page.seatNames].some((pw) => { const r = rankIn(npc, pw); return r === 1 || r === 2; });
  if (!ofSeatCircle) {
    if (page.seatState) {
      const holder = [...page.seatNames].flatMap((pw) => membersByRank(page.npcs, pw).filter((n) => rankIn(n, pw) === 1))[0];
      const seat = printedRuleNameOf(s, () => [...page.seatNames][0] || '');
      add('ruler', `person.ruler-${page.seatState.replace(/^seat-/, '')}`, { ...(holder && spokenNameOf(holder) ? { ruler: spokenNameOf(holder) } : {}), ...(seat ? { seat: powerNameWithArticle(seat, false) } : {}) });
    }
    const mine = first && !page.seatNames.has(first.power) ? first.power : '';
    if (mine && page.seatState) {
      const rel = /** @type {Record<string, any>[]} */ (Array.isArray(s.powerStructure?.factionRelationships) ? s.powerStructure.factionRelationships : [])
        .find((r) => Array.isArray(r?.pair) && r.pair.includes(mine) && r.pair.some((/** @type {string} */ x) => page.seatNames.has(x)));
      const kind = rel && Object.hasOwn(FAVOUR_OF, str(rel.type)) ? FAVOUR_OF[str(rel.type)] : null;
      if (kind) add('favour', `person.favour-${kind}`, { power: powerNameWithArticle(mine, false), seat: powerNameWithArticle(printedRuleNameOf(s, () => [...page.seatNames][0]), false) });
    }
    if (first) {
      const row = /** @type {Record<string, any>[]} */ (Array.isArray(s.powerStructure?.factions) ? s.powerStructure.factions : []).find((f) => str(f?.faction) === first.power);
      const band = row && Object.hasOwn(STANDING_OF, str(row.powerLabel)) ? STANDING_OF[str(row.powerLabel)] : null;
      if (band) add('standing', `person.standing-${band}`, { power: powerNameWithArticle(first.power, false) });
    }
    const prosperity = str(s.economicState?.prosperity);
    if (Object.hasOwn(ECONOMY_OF, prosperity)) add('economy', `person.economy-${ECONOMY_OF[prosperity]}`);
    const stresses = (Array.isArray(s.stress) ? s.stress : s.stress ? [s.stress] : []).map((x) => str(x?.type || x));
    const family = stresses.map((k) => (Object.hasOwn(STRESS_FAMILY, k) ? STRESS_FAMILY[k] : '')).find(Boolean);
    if (family) add('stress', `person.stress-${family}`);
  }
  // (11) ROOTS, (12) MEMORY
  const roots = rootsOf(s).get(id);
  if (roots && roots.kind !== 'withheld') {
    if (roots.kind !== 'came-young') add('roots', roots.kind === 'came-grown' ? `person.roots-came-${roots.why}` : `person.roots-${roots.kind}`);
    if (roots.kind === 'came-grown') add('roots', 'person.roots-missing-home');
    const lower = ageLowerOf(npc.physical?.age);
    const events = /** @type {Record<string, any>[]} */ (Array.isArray(s.history?.eventsTimeline) ? s.history.eventsTimeline : [])
      .filter((e) => SPOKEN_EVENTS.includes(str(e?.type)) && str(e?.name) && Number.isFinite(Number(e?.yearsAgo)))
      .sort((a, b) => Number(a.yearsAgo) - Number(b.yearsAgo));
    if (lower !== null) {
      const here = (/** @type {number} */ ya) => roots.kind === 'old-family' || roots.kind === 'born-here' || roots.kind === 'founding' || (roots.years ?? 0) >= ya;
      const ev = events[0];
      if (ev) {
        const ya = Number(ev.yearsAgo);
        // seen where the speaker was here and old enough; told at home where the family was here; else as the town tells it
        const how = lower - ya >= CHILD_YEARS && here(ya) ? 'seen' : (roots.kind === 'old-family' || roots.kind === 'born-here') ? 'told' : 'town';
        // beyond living memory no one remembers: "told at home" and "the town" only of what an old one could have seen
        const living = Math.max(0, ...page.npcs.map((n) => ageLowerOf(/** @type {any} */ (n).physical?.age) ?? 0)) - CHILD_YEARS >= ya;
        if (how === 'seen' || living) add('memory', `person.memory-${how}`, { event: str(ev.name).replace(/^The\s+/, 'the ') });
      }
    }
  }
  // (13) THE HEARTH
  const hearth = hearthGroundOf(s, npc, page);
  if (hearth) add('hearth', hearth.pool, hearth.fill, hearth.tie);
  // (14) WHAT THEY LIKE OR CANNOT STAND OF THE PLACE: last, so a card that holds neither carries the grounds it carried before
  const place = placeGroundOf(s, npc, ofSeatCircle);
  if (place) add(place.ground, place.pool);
  return out;
}

/** The family of a person's temperament (`TEMPER_FAMILY`), read from the first of flaw, dominant and modifier that has one, or ''. @param {Record<string, any>} npc @returns {string} */
export function temperFamilyOf(npc) {
  const p = npc.personality && typeof npc.personality === 'object' ? npc.personality : {};
  const cluster = [p.flaw, p.dominant, p.modifier].flatMap(traitWords).map((w) => (Object.hasOwn(PERSONALITY_CLUSTER_OF, w) ? PERSONALITY_CLUSTER_OF[/** @type {keyof typeof PERSONALITY_CLUSTER_OF} */ (w)] : '')).find(Boolean);
  return cluster && Object.hasOwn(TEMPER_FAMILY, cluster) ? TEMPER_FAMILY[cluster] : '';
}

/** The place's six subjects, in a fixed order. */
export const PLACE_SUBJECTS = Object.freeze(['size', 'land', 'route', 'safety', 'table', 'mix']);
const SMALL_TIERS = Object.freeze(['thorp', 'hamlet', 'village']);
const LARGE_TIERS = Object.freeze(['town', 'city', 'metropolis']);
const PLACE_TERRAINS = Object.freeze(['plains', 'hills', 'forest', 'riverside', 'coastal', 'mountain', 'desert']);
const PLACE_ROUTES = Object.freeze(['road', 'river', 'port', 'crossroads', 'isolated', 'mountain_pass']);
const PLACE_FOODS = Object.freeze(['fish', 'grain', 'game', 'livestock']);

/**
 * @typedef {object} PlaceStates the state of each subject a side may speak on, or null where the record holds none for it
 * @property {Record<string, string | null>} likes
 * @property {Record<string, string | null>} dislikes
 */
/** @type {WeakMap<object, PlaceStates>} */
const PLACE_MEMO = new WeakMap();

/**
 * THE PLACE'S SUBJECTS, EACH FROM A STORED FACT (START-PEOPLE-VOICES-2 (d), (e)): what a person may like or dislike of it.
 *   size    the stored tier: small (thorp, hamlet, village), large (town and up)
 *   land    the stored terrain              route   the stored trade route (`mountain_pass` read `mountain-pass`)
 *   safety  a like: `kept`, where nothing reads unsafe (the threat or unrest family, a danger coming, the law's band
 *           critical or collapsed, a crime wave, the beasts printed a threat), a defence stands (walls, palisade, watch,
 *           garrison or militia) and the law's band is adequate or better; a dislike: `lawless` (the law's band critical or
 *           collapsed, or a crime wave), else `beasts` (the page prints them a threat). A war or an unrest is a stress, a
 *           ground of its own, and is not disliked here (START-PEOPLE-VOICES-2 (f))
 *   table   the food record's first source; never a like where hunger is on or the shown food band is famine or deficit
 *   mix     the share of the town's people who came (`roots.js`), `came` at `mixCame` or more, else `old`
 * Memoised on the record. @param {Record<string, any>} s @returns {PlaceStates}
 */
export function placeOf(s) {
  const held = PLACE_MEMO.get(s);
  if (held) return held;
  const f = /** @type {Record<string, any>} */ (factsOf(s));
  const tier = str(s.tier) || str(s.config?.settType);
  const size = SMALL_TIERS.includes(tier) ? 'small' : LARGE_TIERS.includes(tier) ? 'large' : null;
  const land = PLACE_TERRAINS.includes(str(f.terrain)) ? str(f.terrain) : null;
  const route = PLACE_ROUTES.includes(str(f.route)) ? str(f.route).replace('_', '-') : null;
  const fams = Array.isArray(f.crisis?.families) ? f.crisis.families : [];
  const law = str(f.lawBand);
  const war = fams.includes('threat') || fams.includes('unrest') || f.dangerComing === true;
  const lawless = law === 'collapsed' || law === 'critical' || f.crimeWave === true;
  const beasts = f.monsterFrontier === true;
  const d = f.defence && typeof f.defence === 'object' ? f.defence : {};
  const kept = !war && !lawless && !beasts && !!(d.walls || d.palisade || d.watch || d.garrison || d.militia) && (law === 'adequate' || law === 'surplus');
  const first = Array.isArray(f.foodSources) ? str(f.foodSources[0]) : '';
  const food = PLACE_FOODS.includes(first) ? first : null;
  const band = str(f.famine?.shownBand ?? f.famine?.band);
  const hungry = fams.includes('hunger') || band === 'famine' || band === 'deficit';
  const roots = [...rootsOf(s).values()].filter((r) => r.kind !== 'withheld');
  const mix = roots.length ? (roots.filter((r) => r.kind.startsWith('came')).length / roots.length >= VOICES_TUNING.place.mixCame ? 'came' : 'old') : null;
  const out = {
    likes: { size, land, route, safety: kept ? 'kept' : null, table: food && !hungry ? food : null, mix },
    dislikes: { size, land, route, safety: lawless ? 'lawless' : beasts ? 'beasts' : null, table: food, mix },
  };
  PLACE_MEMO.set(s, out);
  return out;
}

/** @param {string} what @returns {number} a draw in [0, 1) */
const placeDraw = (what) => mix32(fnv1a32(what)) / 4294967296;

/**
 * WHETHER A PERSON HOLDS WHAT THEY LIKE OR CANNOT STAND OF THE PLACE, AND WHICH (START-PEOPLE-VOICES-2 (a) to (c)): three
 * keyed draws on the town's key and the person's id, so the same person in the same town always says the same: whether
 * they hold one (`place.odds`); which side, leaning by temperament (`place.likes`; the seat's head and inner circle hold
 * `likes` alone); which subject, of those the record holds for that side, leaning by temperament and want.
 * @param {Record<string, any>} s @param {Record<string, any>} npc @param {boolean} ofSeatCircle rank one or two in a power
 *   of the seat @returns {{ ground: string, pool: string } | null}
 */
export function placeGroundOf(s, npc, ofSeatCircle) {
  const P = VOICES_TUNING.place;
  const key = `${str(s.id) || str(s._seed) || str(s.name)}::voices.place`;
  const id = str(npc.id);
  if (!id || placeDraw(`${key}.holds::${id}`) >= P.odds) return null;
  const temper = temperFamilyOf(npc) || 'none';
  const side = ofSeatCircle ? 'likes' : placeDraw(`${key}.side::${id}`) < (Object.hasOwn(P.likes, temper) ? P.likes[temper] : P.likes.none) ? 'likes' : 'dislikes';
  const states = placeOf(s)[side];
  const open = PLACE_SUBJECTS.filter((x) => states[x]);
  if (!open.length) return null;
  const wantFamily = str(npc.goal?.intent?.short?.family);
  const want = Object.hasOwn(WANT_FAMILY, wantFamily) ? WANT_FAMILY[wantFamily] : '';
  const leansT = Object.hasOwn(P.temperLean, temper) ? P.temperLean[temper] : [];
  const leansW = want && Object.hasOwn(P.wantLean, want) ? P.wantLean[want] : [];
  const weights = open.map((x) => 1 + (leansT.includes(x) ? P.temperWeight : 0) + (leansW.includes(x) ? P.wantWeight : 0));
  let u = placeDraw(`${key}.subject::${id}`) * weights.reduce((a, b) => a + b, 0);
  let subject = open[open.length - 1];
  for (let i = 0; i < open.length; i += 1) { if (u < weights[i]) { subject = open[i]; break; } u -= weights[i]; }
  return { ground: side, pool: `person.${side}-${subject}-${states[subject]}` };
}

/**
 * The page's facts for the grounds. @param {Record<string, any>} s @param {Set<string>} seatNames
 * @param {string | null} seatState @returns {GroundsPage}
 */
export function groundsPageOf(s, seatNames, seatState) {
  const npcs = /** @type {Record<string, unknown>[]} */ ((Array.isArray(s.npcs) ? s.npcs : []).filter((n) => n && typeof n === 'object'));
  return { order: powerOrderOf(s), seatNames, seatState, npcs };
}

/**
 * THE HEARTH (START-PEOPLE-VOICES-2 (p)): whether a person speaks of their own bond or kin, and of which. Only one who holds
 * a bond (`bonds.js`) or kin on the roster (one of the same family name, as the roots read a family; neither of whose stored
 * secrets is of the heart or the family, and whose roots are not withheld) may; a keyed draw on the town's key and the
 * person's id holds it (`hearth.odds`); which of theirs, keyed. The ground's tie is the bond's pair or the kin's, so one
 * side speaks of it on a page. The other is named through the one name door.
 * @param {Record<string, any>} s @param {Record<string, any>} npc @param {GroundsPage} page
 * @returns {{ pool: string, fill: Record<string, string>, tie: string } | null}
 */
export function hearthGroundOf(s, npc, page) {
  const id = str(npc.id);
  if (!id || secretIsOfHeart(npc)) return null;
  const key = `${str(s.id) || str(s._seed) || str(s.name)}::voices.hearth`;
  const pair = (/** @type {string} */ kind, /** @type {string} */ other) => `${kind}:${id < other ? `${id}|${other}` : `${other}|${id}`}`;
  const byId = new Map(page.npcs.map((n) => [str(n.id), n]));
  const b = bondsOf(s).get(id);
  /** @type {Array<{ pool: string, fill: Record<string, string>, tie: string }>} */ const options = [];
  // WHERE THE OTHER HAS A CARD THE HOLDER NAMES THEM, always (PEOPLE VOICES 3, unit 3): the bond's named pool, the other
  // through the one name door; a bond whose other has no card (and a late spouse, never on the roster) speaks its own pool
  /** @type {(bond: { kind: string, other: string | null }, tie: string) => { pool: string, fill: Record<string, string>, tie: string }} */
  const bondOption = (bond, tie) => {
    const name = bond.other ? spokenNameOf(byId.get(bond.other)) : '';
    return name ? { pool: `person.hearth-${bond.kind}-named`, fill: { other: name }, tie } : { pool: `person.hearth-${bond.kind}`, fill: {}, tie };
  };
  if (b?.present) options.push(bondOption(b.present, b.present.other ? pair('bond', b.present.other) : `bond:${id}`));
  if (b?.past) options.push(bondOption(b.past, b.past.other ? pair('bond', b.past.other) : `bond:${id}:past`));
  const family = familyNameOf(str(npc.name));
  const roots = rootsOf(s);
  if (family && roots.get(id)?.kind !== 'withheld') {
    const kin = page.npcs.filter((n) => str(n.id) !== id && familyNameOf(str(n.name)) === family && spokenNameOf(n) && !secretIsOfHeart(n) && roots.get(str(n.id))?.kind !== 'withheld');
    if (kin.length) {
      const k = kin.reduce((best, n) => (placeDraw(`${key}.kin::${id}::${str(n.id)}`) > placeDraw(`${key}.kin::${id}::${str(best.id)}`) ? n : best));
      options.push({ pool: 'person.hearth-kin', fill: { other: spokenNameOf(k) }, tie: pair('kin', str(k.id)) });
    }
  }
  if (!options.length || placeDraw(`${key}.holds::${id}`) >= VOICES_TUNING.hearth.odds) return null;
  return options[Math.floor(placeDraw(`${key}.which::${id}`) * options.length)];
}
import { traitWords } from '../../data/people/traitWords.js'; // TRAIT CHOICES: a line may hold several words; at the end of the file, so no cited line moves
