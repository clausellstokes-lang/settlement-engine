/**
 * domain/voices/roots.js: A PERSON'S ROOTS (the voices' eleventh ground and the card's roots line: the owner's words of
 * 2026-12-13, ruled N-95 point 2 and N-96 point 2; PEOPLE VOICES 1).
 *
 *   rootsOf(settlement)              every person's roots, by id: { kind, years, why, how } (a Map; memoised on the record)
 *   rootsLineOf(settlement, npc)     the card's one short line, or null
 *
 * WAY (A), N-95 point 2 (h): DRAWN AT VIEW TIME by one keyed function over the whole town, from facts fixed at birth (the
 * town's age, tier and route, each person's stored age band, name and powers). NOTHING IS STORED AND NO BIRTH MOVES. THE
 * SAME PERSON IN THE SAME TOWN ALWAYS HAS THE SAME ROOTS: every draw keys on the town's key (`voicePlan.js :: pickKeyOf`)
 * and a family's name, never on a page or an order.
 *
 * THE KINDS: 'old-family' (of an old family), 'born-here', 'came-child' (at twelve or under), 'came-young' (at thirteen to
 * fifteen: no roots quote, since every child's line says so), 'founding' (came with the founding), 'came-grown'
 * (with a `why` and a `how`). KIN AGREE: kin are read by the family name (the name's last word); a family draws ONCE, and
 * each member's kind follows from the family's draw and the member's own age: those who came together carry the same
 * years. A person older than the town came with its founding, and the founding's young are born here.
 * THE MIX FOLLOWS THE TOWN (N-95 point 2 (c)): no old family in a place younger than two generations (FIFTY years); the
 * share that came grows with the size and the route, and an isolated place has nearly none; a bearer of a noble power is
 * mostly of old family; "posted by their power" only for one who holds a power that posts people.
 * THE YEARS ARE HONEST (N-96 point 2 (c)): a family that came, came within the town's years and while its eldest was
 * grown (the age band's lower year less sixteen); a member came grown only where the member's own lower year, less the
 * years, is sixteen or more.
 * ONE WHOSE STORED SECRET IS THEIR PAST HAS NO ROOTS TOLD (N-96 point 2 (d), N-95 point 2 (g)): their kind is 'withheld',
 * and no line and no quote of roots stands for them. A person whose age the record does not state in a band has none.
 * ONE TOWN, ONE PEOPLE (N-76 point 1): one who came is of the town's own people from another place; no place is named.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/voices/voicesRoots.test.js
 */
import { fnv1a32, mix32 } from '../../kernel/proseHash.js';
import { waterAccessKind } from '../tradeRouteSemantics.js';
import { hasInstitution } from '../facts/institutions.js';
import { atItsFirstPlace } from '../facts/placeAtFirst.js';
import { goodsByWaterOf } from '../facts/water.js';

/** The powers a card gives its largest share to. Its rank there and the powers' order are today's, and move with a change of size; whose person it is does not
 * (round 3 of 2026-12-26). @param {any} npc @returns {string[]} */
const chiefPowersOf = (npc) => {
  const rows = (Array.isArray(npc?.memberships) ? npc.memberships : []).filter((/** @type {any} */ m) => str(m?.power));
  const most = Math.max(0, ...rows.map((/** @type {any} */ m) => Number(m.share) || 0));
  return rows.filter((/** @type {any} */ m) => (Number(m.share) || 0) >= most).map((/** @type {any} */ m) => str(m.power));
};
/** Whether a card keeps a house that is itself a visitor's round: the travelling hedge wizard comes now and then, and belongs to no family here (round 3 of 2026-12-26). @param {any} npc @returns {boolean} */
const isAVisitor = (npc) => npc?.institution?.key === 'Traveling hedge wizard';

/** The kinds, in the mix table's order. */
export const ROOT_KINDS = Object.freeze(['old-family', 'born-here', 'came-child', 'came-young', 'founding', 'came-grown', 'withheld']);
/** Why one came grown. */
export const ROOT_WHYS = Object.freeze(['work', 'fresh-start', 'after-someone', 'posted', 'trouble']);
/** Two generations: no old family in a place younger. */
export const OLD_FAMILY_MIN_YEARS = 50;
/** Grown: the years a person must have had when they came. */
export const GROWN_AT = 16;
/** "As a child" only of one who came at twelve or under (the chair's bound, N-100 point 4 (b)); between, "young". */
export const CHILD_AT_MOST = 12;
/** Of an age to be posted somewhere: the years a person must have had when they came "on a posting". */
export const POSTED_AT = 24;

/** THE MIX'S TUNING, the owner's to sign: the share of FAMILIES that came, by tier, and the route's factor on it. */
export const ROOTS_TUNING = Object.freeze({
  cameByTier: Object.freeze({ thorp: 0.1, hamlet: 0.15, village: 0.25, town: 0.4, city: 0.55, metropolis: 0.65 }),
  routeFactor: Object.freeze({ isolated: 0.1, road: 1, crossroads: 1.25, river: 1.1, port: 1.25 }),
  /** of the families that did not come, the share of OLD families where the town is old enough (the rest are born here) */
  oldOfStayed: 0.5,
  /** a bearer of a noble power: the share that is of old family where the town is old enough */
  oldOfNoble: 0.85,
  /** where a place has a road as well as water: the share of the families that came by the road */
  byRoad: 0.5,
  /** however many the size and the route give, no more than this share of the families came */
  cameAtMost: 0.9,
  /** of the families that came, the weights of why (posted only where a member holds a power that posts) */
  why: Object.freeze({ work: 0.35, 'fresh-start': 0.25, 'after-someone': 0.15, posted: 0.15, trouble: 0.1 }),
});

/** A power kind that posts its people to a town. */
const POSTING_KINDS = new Set(['government', 'military', 'religious', 'noble', 'nobility']);
/** Whether a card is the head of an old family here: its own line says so, or it is the lord's or the lady's face. @param {any} npc @returns {boolean} */
export const headsOldFamily = (npc) => /\b(?:Heads|Belongs to) an? (?:lesser )?old family\b/.test(str(npc?.structuralPosition))
  || (npc?.institution?.kind === 'power' && /^the (?:lord|lady)$/.test(str(npc.institution.title)));
/** A power kind whose bearers are mostly of old family. */
const NOBLE_KINDS = new Set(['noble', 'nobility']);

/** Whether a card speaks for those who have just come: the power a wave of arrivals makes, by its name or its face's title. @param {any} npc @returns {boolean} */
const isOfTheNewcomers = (npc) => /\bnewcomers\b/i.test(`${npc?.institution?.kind === 'power' ? str(npc.institution.title) : ''} ${(Array.isArray(npc?.memberships) ? npc.memberships : []).map((/** @type {any} */ m) => str(m?.power)).join(' ')}`);
/** Whether a name says that its bearer is from another place ("Asmund of Vik"). @param {string} name @param {string} here @returns {boolean} */
const isNamedForElsewhere = (name, here) => { const p = readNameParts(name); return p.reads === 'place' && !!p.second && p.second.toLowerCase() !== here.toLowerCase(); };

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {string} key @returns {number} a draw in [0, 1) */
const drawOf = (key) => mix32(fnv1a32(key)) / 4294967296;

const DECADE = Object.freeze({ twenties: 20, thirties: 30, forties: 40, fifties: 50, sixties: 60, seventies: 70, eighties: 80 });
/**
 * The LOWER YEAR of a stored age band ("early twenties" 20, "mid-thirties" 34, "late fifties" 57, "seventies" 70), or null.
 * @param {unknown} band @returns {number | null}
 */
export function ageLowerOf(band) {
  const m = /^(?:(early|mid|late)[\s-]+)?(twenties|thirties|forties|fifties|sixties|seventies|eighties)$/.exec(str(band).toLowerCase());
  if (!m) return null;
  const d = DECADE[/** @type {keyof typeof DECADE} */ (m[2])];
  return d + (m[1] === 'mid' ? 4 : m[1] === 'late' ? 7 : 0);
}

/**
 * The UPPER YEAR of a stored age band ("early twenties" 23, "mid-thirties" 36, "late fifties" 59, "seventies" 79), or null:
 * the chair's reading for "as a child" (N-100 point 4 (b): where only a band is stored, its upper end).
 * @param {unknown} band @returns {number | null}
 */
export function ageUpperOf(band) {
  const m = /^(?:(early|mid|late)[\s-]+)?(twenties|thirties|forties|fifties|sixties|seventies|eighties)$/.exec(str(band).toLowerCase());
  if (!m) return null;
  const d = DECADE[/** @type {keyof typeof DECADE} */ (m[2])];
  return d + (m[1] === 'early' ? 3 : m[1] === 'mid' ? 6 : 9);
}

/**
 * WHETHER A STORED SECRET IS THE PERSON'S PAST: a secret that speaks of a former life, a name or a flight. PLAUSIBLE,
 * read by words of the secret's own text (the record stores no kind of secret).
 */
const PAST_SECRET = /\b(?:(?:they|he|she) fled|fled (?:a|an|their|his|her|the law)|identity|another name|real name|false name|true name|former life|(?:their|his|her) (?:own )?past|used to be|was once|before (?:they|he|she) came|ran from (?:a|an|their|his|her|the)|arrived a decade ago under a false history)\b/i;
/** @param {Record<string, unknown>} npc @returns {boolean} */
export function secretIsPast(npc) {
  const s = npc?.secret;
  const text = s && typeof s === 'object' ? `${str(/** @type {{ what?: unknown }} */ (s).what)} ${str(/** @type {{ stakes?: unknown }} */ (s).stakes)}` : str(s);
  return PAST_SECRET.test(text);
}

/** @param {string} name @returns {string} the family's name, READ THROUGH THE ONE READER OF A NAME'S PARTS (NAME FORMS BUILD 6, the nineteenth chair's ruling of 2026-12-14): the qualifier, the mark and the number set aside; a house's or a father's form gives its second part; a place's or a byname's particle, one name alone and a description give none; else the second part's last word, as today */
export const familyNameOf = (name) => { const p = readNameParts(name); return p.description || !p.second || p.reads === 'place' || p.reads === 'byname' ? '' : p.reads ? p.second : p.second.split(/\s+/).at(-1) || ''; };

/**
 * @typedef {object} Roots
 * @property {string} kind one of ROOT_KINDS
 * @property {number | null} years how long ago they came (came-grown, came-child, founding), else null
 * @property {string | null} why for came-grown: one of ROOT_WHYS
 * @property {'road' | 'river' | 'sea' | null} how for came-grown
 */

/** @type {WeakMap<object, Map<string, Roots>>} */
const MEMO = new WeakMap();

/**
 * EVERY PERSON'S ROOTS, by id.
 * @param {Record<string, unknown> | null | undefined} settlement
 * @returns {Map<string, Roots>}
 */
export function rootsOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return new Map();
  const held = MEMO.get(settlement);
  if (held) return held;
  const out = composeRoots(settlement);
  MEMO.set(settlement, out);
  return out;
}

/** @param {Record<string, any>} s @returns {Map<string, Roots>} */
function composeRoots(s) {
  /** @type {Map<string, Roots>} */ const out = new Map();
  const T = ROOTS_TUNING;
  const key = str(s.id) || str(s._seed) || str(s.name);
  const config = s.config && typeof s.config === 'object' ? s.config : {};
  // WHO CAME IS OF THE PAST (round 3): the size and the road the place had at first say how many did; how they came is asked of today's water
  const first = atItsFirstPlace(s);
  const tier = str(first.tier) || str(first.config?.settType);
  const route = str(config.tradeRouteAccess) || 'road';
  const routeAtFirst = str(first.config?.tradeRouteAccess) || 'road';
  // a shore or a bank where no boat lands brings nobody (`facts/water.js :: goodsByWaterOf`)
  const lies = waterAccessKind(config.terrainType, route);
  const water = goodsByWaterOf(route, lies !== 'none', hasInstitution(/** @type {Parameters<typeof hasInstitution>[0]} */ (s), 'docks')) ? lies : 'none';
  const byWater = water === 'maritime' ? 'sea' : water === 'river' ? 'river' : null;
  // a place on the water with a road into it has two ways, and its newcomers came by one or the other; one with water alone has one way
  const twoWays = byWater !== null && /^(?:road|crossroads|mountain_pass)$/.test(route);
  const age = Number(s.history?.age);
  const townYears = Number.isFinite(age) && age > 0 ? Math.floor(age) : null;
  const cameShare = Math.min(T.cameAtMost, (Object.hasOwn(T.cameByTier, tier) ? T.cameByTier[/** @type {keyof typeof T.cameByTier} */ (tier)] : T.cameByTier.town)
    * (Object.hasOwn(T.routeFactor, routeAtFirst) ? T.routeFactor[/** @type {keyof typeof T.routeFactor} */ (routeAtFirst)] : 1));
  const kinds = new Map(((Array.isArray(s.powerStructure?.factions) ? s.powerStructure.factions : [])).map((/** @type {any} */ f) => [str(f?.faction) || str(f?.name), str(f?.category).toLowerCase()]));
  // the heads of the old households of a small place: nobody of theirs came lately, and the first of them did not come at all
  const elders = new Set(/^(?:thorp|hamlet|village)$/.test(tier) ? (Array.isArray(s.powerStructure?.factions) ? s.powerStructure.factions : []).filter((/** @type {any} */ f) => str(f?.category).toLowerCase() === 'government' && f?.movement !== true).map((/** @type {any} */ f) => str(f?.faction) || str(f?.name)) : []);
  /** @param {any} npc @param {number} most @param {(power: string) => boolean} of whether a card stands among the first of such a power */
  const standsIn = (npc, most, of) => (Array.isArray(npc?.memberships) ? npc.memberships : []).some((/** @type {any} */ m) => of(str(m?.power)) && (most === Infinity || (typeof m.rank === 'number' && m.rank <= most)));
  const npcs = (Array.isArray(s.npcs) ? s.npcs : []).filter((/** @type {any} */ n) => n && typeof n === 'object' && str(n.id));
  /** @type {Map<string, Array<{ npc: Record<string, any>, lower: number, upper: number }>>} */ const families = new Map();
  for (const npc of npcs) {
    const lower = ageLowerOf(npc.physical?.age);
    if (lower === null) continue;
    if (secretIsPast(npc) || isAVisitor(npc)) { out.set(str(npc.id), { kind: 'withheld', years: null, why: null, how: null }); continue; }
    const fam = familyNameOf(str(npc.name)) || `#${str(npc.id)}`;
    if (!families.has(fam)) families.set(fam, []);
    /** @type {Array<{ npc: Record<string, any>, lower: number, upper: number }>} */ (families.get(fam)).push({ npc, lower, upper: /** @type {number} */ (ageUpperOf(npc.physical?.age)) });
  }
  for (const [fam, members] of families) {
    const eldest = Math.max(...members.map((m) => m.lower));
    const powerKinds = members.flatMap((m) => chiefPowersOf(m.npc)).map((power) => kinds.get(power) || '');
    const noble = powerKinds.some((k) => NOBLE_KINDS.has(k));
    const posts = powerKinds.some((k) => POSTING_KINDS.has(k));
    const fk = `${key}::voices.roots::${fam}`;
    // THE FAMILY'S DRAW: came, or stayed (old, or born here)
    const newcomers = members.some((m) => isOfTheNewcomers(m.npc));
    const longest = townYears === null ? eldest - GROWN_AT : Math.min(townYears, eldest - GROWN_AT);
    const maxYears = newcomers ? Math.min(longest, 2) : longest; // those who have just come
    const fewest = !newcomers && members.some((m) => standsIn(m.npc, Infinity, (p) => elders.has(p))) ? 3 : 1;
    // ONE BORN TO THE TITLE DID NOT ARRIVE, nor did their kin: of the old family, where the place is old enough to have one.
    // Nor did the head of an old family, whose own card says that its name opens doors here, nor the first three of a power of birth
    const crowned = members.some((m) => bornToTheTitle(s, m.npc) || headsOldFamily(m.npc) || standsIn(m.npc, 3, (p) => NOBLE_KINDS.has(kinds.get(p) || '')) || standsIn(m.npc, 1, (p) => elders.has(p)));
    // a wave of arrivals came, and so did one whose own name tells of another place; anybody else as the draw has it
    const came = !crowned && maxYears >= fewest && (newcomers || members.some((m) => isNamedForElsewhere(str(m.npc.name), str(s.name))) || drawOf(`${fk}::came`) < (noble ? cameShare / 3 : cameShare));
    if (came) {
      const years = Math.max(fewest, 1 + Math.floor(drawOf(`${fk}::years`) * maxYears));
      // nobody is posted anywhere before they are of an age to hold a post
      const weights = Object.entries(T.why).filter(([w]) => w !== 'posted' || (posts && eldest - years >= POSTED_AT));
      const how = byWater && !(twoWays && drawOf(`${fk}::how`) < T.byRoad) ? byWater : 'road'; // those who came together came one way
      const total = weights.reduce((a, [, p]) => a + p, 0);
      let u = drawOf(`${fk}::why`) * total;
      let why = weights[weights.length - 1][0];
      for (const [w, p] of weights) { if (u < p) { why = w; break; } u -= p; }
      for (const { npc, lower, upper } of members) {
        const at = lower - years;
        // grown by the band's LOWER year (never more years than the person has been grown); a child by its UPPER year
        out.set(str(npc.id), at >= GROWN_AT ? { kind: 'came-grown', years, why, how }
          : at >= 0 && upper - years > CHILD_AT_MOST ? { kind: 'came-young', years, why: null, how: null }
            : at >= 0 ? { kind: 'came-child', years, why: null, how: null } : { kind: 'born-here', years: null, why: null, how: null });
      }
      continue;
    }
    const old = townYears === null ? crowned : townYears >= OLD_FAMILY_MIN_YEARS && eldest < townYears
      && (crowned || drawOf(`${fk}::old`) < (noble ? T.oldOfNoble : T.oldOfStayed));
    for (const { npc, lower } of members) {
      out.set(str(npc.id), townYears !== null && lower >= townYears ? { kind: 'founding', years: townYears, why: null, how: null }
        : { kind: old ? 'old-family' : 'born-here', years: null, why: null, how: null });
    }
  }
  return out;
}

/**
 * How long ago a person came, without a count (RANKS A: a count of the years of a person's own life tells their age).
 * @param {number} n @returns {string} "not long ago", "years ago"
 */
export function whenWords(n) { return n <= 2 ? 'not long ago' : 'years ago'; }

const HOW_WORDS = Object.freeze({ road: 'by road', river: 'by the river', sea: 'by sea' });
const WHY_WORDS = Object.freeze({ work: 'for work', 'fresh-start': 'for a fresh start', 'after-someone': 'to follow someone', posted: 'on a posting', trouble: 'to leave trouble behind' });
const when = (/** @type {Roots} */ r) => whenWords(/** @type {number} */ (r.years));
const how = (/** @type {Roots} */ r) => HOW_WORDS[/** @type {keyof typeof HOW_WORDS} */ (r.how)];
const why = (/** @type {Roots} */ r) => WHY_WORDS[/** @type {keyof typeof WHY_WORDS} */ (r.why)];
/** @param {Array<(r: Roots) => string>} forms */ const wordings = (forms) => Object.freeze(forms);
/** The wordings that belong to one reason alone. @type {Readonly<Record<string, ReadonlyArray<(r: Roots) => string>>>} */
const CAME_FOR = Object.freeze({
  work: wordings([(r) => `There was work to be had here. Came ${how(r)} ${when(r)}.`, (r) => `Came ${how(r)} ${when(r)}, looking for work.`, (r) => `Work brought them here ${when(r)}, ${how(r)}.`]),
  'fresh-start': wordings([(r) => `Left another place ${when(r)} to start again here.`, (r) => `Came ${how(r)} ${when(r)} to begin again.`, (r) => `Wanted a new start, and came here ${how(r)} ${when(r)}.`]),
  'after-someone': wordings([(r) => `Followed someone here ${when(r)}, ${how(r)}.`, (r) => `Came ${how(r)} ${when(r)}, after someone who had come before.`, (r) => `Came here ${when(r)} because of someone who had already come.`]),
  posted: wordings([(r) => `Was posted here ${when(r)}, and came ${how(r)}.`, (r) => `Sent here ${when(r)} to take up a post.`, (r) => `A posting brought them here ${when(r)}, ${how(r)}.`]),
  trouble: wordings([(r) => `Had trouble in another place, and came here ${how(r)} ${when(r)}.`, (r) => `Came ${how(r)} ${when(r)}, to get away from trouble elsewhere.`, (r) => `Left somewhere else in a hurry ${when(r)}, and came here ${how(r)}.`]),
});
const forWhy = (/** @type {number} */ at) => (/** @type {Roots} */ r) => CAME_FOR[/** @type {string} */ (r.why)][at](r);

/**
 * THE CARD'S ROOTS LINE, in the page's plain voice (N-96 point 2 (b)): the wordings of each kind. A person's own is drawn on
 * the town's key and their id, and the wordings of a kind are given out in turn (`rootsLineOf`), so that a page of cards does
 * not read as a form. Null where the person has no roots told.
 * @type {Readonly<Record<string, ReadonlyArray<(r: Roots) => string>>>}
 */
export const ROOTS_WORDINGS = Object.freeze({
  'old-family': wordings([() => 'Of an old family here.', () => 'Family here for generations.', () => 'Old family in the place.', () => 'From one of the old families here.',
    () => 'Comes of old local stock.', () => 'The family was here before most others.', () => 'Born into an old family of the place.']),
  'born-here': wordings([() => 'Born here.', () => 'Born and raised here.', () => 'Local born.', () => 'From here by birth.', () => 'A native of the place.', () => 'Born here, and still here.', () => 'Has been here since birth.']),
  'came-child': wordings([() => 'Came here as a child.', () => 'Brought here as a child.', () => 'Grew up here; came as a child.', () => 'Not born here, but raised here.', () => 'Has been here since childhood.']),
  'came-young': wordings([(r) => `Came here ${when(r)}.`, (r) => `Not born here; came ${when(r)}.`, (r) => `Came from another place ${when(r)}.`, (r) => `Moved here ${when(r)}.`]),
  founding: wordings([() => 'Came with the founding.', () => 'One of the first settlers.', () => 'Here since the founding.', () => 'Came when the place was founded.', () => 'Has been here from the first.']),
  'came-grown': wordings([
    (r) => `Came ${how(r)} ${why(r)}, ${when(r)}.`,
    (r) => `Arrived ${how(r)} ${when(r)}, ${why(r)}.`,
    (r) => `Not born here; came ${how(r)} ${why(r)}, ${when(r)}.`,
    (r) => `From another place; came ${how(r)} ${when(r)}, ${why(r)}.`,
    (r) => `Moved here ${when(r)} ${why(r)}, and came ${how(r)}.`,
    forWhy(0), forWhy(1), forWhy(2),
  ]),
});

/** @type {WeakMap<object, Map<string, string>>} */
const LINES = new WeakMap();

/**
 * Every person's line, by id: the wording drawn for them where nobody before them has it, else the next of the same kind that is
 * said least. So one wording stands on two cards only where every other true one has been used.
 * @param {Record<string, any>} s @returns {Map<string, string>}
 */
function linesOf(s) {
  const held = LINES.get(s);
  if (held) return held;
  /** @type {Map<string, string>} */ const out = new Map();
  /** @type {Map<string, number>} */ const said = new Map();
  const key = str(s.id) || str(s._seed) || str(s.name);
  for (const [id, r] of [...rootsOf(s)].sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (!Object.hasOwn(ROOTS_WORDINGS, r.kind)) continue;
    const forms = ROOTS_WORDINGS[r.kind];
    const from = Math.floor(drawOf(`${key}::voices.roots.line::${id}`) * forms.length);
    const inTurn = forms.map((_, k) => forms[(from + k) % forms.length](r));
    const least = Math.min(...inTurn.map((line) => said.get(line) || 0));
    const line = /** @type {string} */ (inTurn.find((x) => (said.get(x) || 0) === least));
    said.set(line, least + 1);
    out.set(id, line);
  }
  LINES.set(s, out);
  return out;
}

/**
 * @param {Record<string, unknown> | null | undefined} settlement @param {Record<string, unknown> | null | undefined} npc
 * @returns {string | null}
 */
export function rootsLineOf(settlement, npc) {
  if (!settlement || !npc) return null;
  return linesOf(settlement).get(str(npc.id)) ?? null;
}
import { readNameParts } from '../../data/people/nameParts.js'; // NAME FORMS BUILD 6: familyNameOf reads a name's parts through the one reader; at the end of the file, so no cited line moves
import { bornToTheTitle } from '../seat/rulerTitleShown.js'; // the one who wears a crown, at the end for the same reason
