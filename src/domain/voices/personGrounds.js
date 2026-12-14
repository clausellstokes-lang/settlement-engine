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
 *   debt        a `debtor_creditor` tie: `from` owes, `to` is owed (`goalFamilies.js :: TIE_TYPE_TO_GOAL_SUBKIND`)
 *   head        a member, of the head of their first power        members   a head, of one named of their inner circle
 *   tie         a tie by its kind (ally, rival, mentor), the person's own tie first
 *   self        by the family of their temperament                want      by the family of their want
 *   ruler       the seat's stored state             favour    the stored relation between the seat and their own power
 *   standing    their own power's stored standing   economy   the record's prosperity     stress   the town's stresses
 *   roots       the person's roots (`roots.js`)     memory    an event the history holds within their years
 * THE TOWN'S TALK (ruler, favour, standing, economy, stress) is never the head of the seat's or its inner circle's (rank one
 * or two in a power of the seat). NO SECRET IS A SUBJECT: a betrayal or an infiltration the town does not know is no
 * stress here, and an event of a hidden hand is no memory. MISSING HOME is a roots pool of one who came grown, and the
 * plan lets one voice a page speak from it.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/voices/voicesPersonGrounds.test.js
 */
import { firstRankMembershipOf, membersByRank, powerOrderOf, rankIn } from '../people/membership.js';
import { PERSONALITY_CLUSTER_OF } from '../../data/people/goalFamilies.js';
import { powerNameWithArticle } from '../display/powerSentenceName.js';
import { ageLowerOf, rootsOf } from './roots.js';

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
 *   stress, roots, memory)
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
    if (name) { add('debt', t.from === id ? 'person.debt-debtor' : 'person.debt-creditor', { other: name }, str(t.id)); break; }
  }
  // (2) (3) HEAD AND MEMBERS, in the person's first power
  const first = firstRankMembershipOf(npc, page.order);
  if (first) {
    const members = membersByRank(page.npcs, first.power).filter((n) => str(n.id) !== id);
    if (first.rank === 1) {
      const named = members.find((n) => rankIn(n, first.power) === 2) || members[0];
      if (named && spokenNameOf(named)) add('members', 'person.head-member', { other: spokenNameOf(named) });
    } else {
      const head = members.find((n) => rankIn(n, first.power) === 1);
      if (head && spokenNameOf(head)) add('head', 'person.member-head', { other: spokenNameOf(head) });
    }
  }
  // (4) A TIE BY ITS KIND, the person's own first
  const own = ties.filter((t) => t.from === id).concat(ties.filter((t) => t.to === id));
  for (const t of own) {
    const group = Object.hasOwn(TIE_GROUP, str(t.type)) ? TIE_GROUP[str(t.type)] : null;
    const other = byId.get(str(t.from === id ? t.to : t.from));
    if (group && spokenNameOf(other)) { add('tie', `person.tie-${group}`, { other: spokenNameOf(other) }, str(t.id)); break; }
  }
  // (5) THEMSELVES, by temperament and by want
  const p = npc.personality && typeof npc.personality === 'object' ? npc.personality : {};
  const cluster = [p.flaw, p.dominant, p.modifier].map(str).map((w) => (Object.hasOwn(PERSONALITY_CLUSTER_OF, w) ? PERSONALITY_CLUSTER_OF[/** @type {keyof typeof PERSONALITY_CLUSTER_OF} */ (w)] : '')).find(Boolean);
  if (cluster && Object.hasOwn(TEMPER_FAMILY, cluster)) add('self', `person.self-${TEMPER_FAMILY[cluster]}`);
  const wantFamily = str(npc.goal?.intent?.short?.family);
  if (Object.hasOwn(WANT_FAMILY, wantFamily)) add('want', `person.want-${WANT_FAMILY[wantFamily]}`);
  // THE TOWN'S TALK, never the seat's head or inner circle
  const ofSeatCircle = [...page.seatNames].some((pw) => { const r = rankIn(npc, pw); return r === 1 || r === 2; });
  if (!ofSeatCircle) {
    if (page.seatState) {
      const holder = [...page.seatNames].flatMap((pw) => membersByRank(page.npcs, pw).filter((n) => rankIn(n, pw) === 1))[0];
      const seat = [...page.seatNames][0] || '';
      add('ruler', `person.ruler-${page.seatState.replace(/^seat-/, '')}`, { ...(holder && spokenNameOf(holder) ? { ruler: spokenNameOf(holder) } : {}), ...(seat ? { seat: powerNameWithArticle(seat, false) } : {}) });
    }
    const mine = first && !page.seatNames.has(first.power) ? first.power : '';
    if (mine && page.seatState) {
      const rel = /** @type {Record<string, any>[]} */ (Array.isArray(s.powerStructure?.factionRelationships) ? s.powerStructure.factionRelationships : [])
        .find((r) => Array.isArray(r?.pair) && r.pair.includes(mine) && r.pair.some((/** @type {string} */ x) => page.seatNames.has(x)));
      const kind = rel && Object.hasOwn(FAVOUR_OF, str(rel.type)) ? FAVOUR_OF[str(rel.type)] : null;
      if (kind) add('favour', `person.favour-${kind}`, { power: powerNameWithArticle(mine, false), seat: powerNameWithArticle([...page.seatNames][0], false) });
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
  return out;
}

/**
 * The page's facts for the grounds. @param {Record<string, any>} s @param {Set<string>} seatNames
 * @param {string | null} seatState @returns {GroundsPage}
 */
export function groundsPageOf(s, seatNames, seatState) {
  const npcs = /** @type {Record<string, unknown>[]} */ ((Array.isArray(s.npcs) ? s.npcs : []).filter((n) => n && typeof n === 'object'));
  return { order: powerOrderOf(s), seatNames, seatState, npcs };
}
