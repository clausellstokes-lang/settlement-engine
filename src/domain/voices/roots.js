/**
 * domain/voices/roots.js: A PERSON'S ROOTS (the voices' eleventh ground and the card's roots line: the owner's words of
 * 2026-12-13, ruled N-95 point 2 and N-96 point 2; PEOPLE VOICES 1).
 *
 *   rootsOf(settlement)              every person's roots, by id: { kind, years, why, how } (a Map; memoised on the record)
 *   rootsLineOf(settlement, npc)     the card's one short line, or null
 *
 * WAY (A), N-95 point 2 (h): DRAWN AT VIEW TIME by one keyed function over the whole town, from facts fixed at birth (the
 * town's age, tier and route, each person's stored age band, name and powers). NOTHING IS STORED AND NO BIRTH MOVES. THE
 * SAME PERSON IN THE SAME TOWN ALWAYS HAS THE SAME ROOTS: every draw keys on a family's name, never on a page or an order.
 * THE READERS' RECORD DEALS NO ROOTS OF ITS OWN (PLAYERS GAIN BUILD 4, unit 2b; T-16 point 2 (e)): every draw that decides a
 * fact (whether a family came, when and why, whether it is an old one) stands on the stored seed through the one door
 * (`display/seedDraw.js`), which the served record does not carry; A RECORD THAT HOLDS NO SEED DEALS NO ROOTS, ON ANY PAGE.
 * The draw that only chooses the words of a line (`rootsLineOf`'s form) keys on the town's id, as the app's words are public.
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
 * @enforced-by tests/domain/voices/voicesRoots.test.js + tests/security/peopleLinesSite.test.jsx
 */
import { fnv1a32, mix32 } from '../../kernel/proseHash.js';
import { seedDrawOf } from '../display/seedDraw.js';
import { waterAccessKind } from '../tradeRouteSemantics.js';
import { firstRankMembershipOf, powerOrderOf } from '../people/membership.js';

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

/** THE MIX'S TUNING, the owner's to sign: the share of FAMILIES that came, by tier, and the route's factor on it. */
export const ROOTS_TUNING = Object.freeze({
  cameByTier: Object.freeze({ thorp: 0.1, hamlet: 0.15, village: 0.25, town: 0.4, city: 0.55, metropolis: 0.65 }),
  routeFactor: Object.freeze({ isolated: 0.1, road: 1, crossroads: 1.25, river: 1.1, port: 1.25 }),
  /** of the families that did not come, the share of OLD families where the town is old enough (the rest are born here) */
  oldOfStayed: 0.5,
  /** a bearer of a noble power: the share that is of old family where the town is old enough */
  oldOfNoble: 0.85,
  /** of the families that came, the weights of why (posted only where a member holds a power that posts) */
  why: Object.freeze({ work: 0.35, 'fresh-start': 0.25, 'after-someone': 0.15, posted: 0.15, trouble: 0.1 }),
});

/** A power kind that posts its people to a town. */
const POSTING_KINDS = new Set(['government', 'military', 'religious', 'noble', 'nobility']);
/** A power kind whose bearers are mostly of old family. */
const NOBLE_KINDS = new Set(['noble', 'nobility']);

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {string} key @returns {number} a draw of WORDS in [0, 1) (decides no fact) */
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
const PAST_SECRET = /\b(?:(?:they|he|she) fled|fled (?:a|an|their|his|her|the law)|identity|another name|real name|false name|true name|former life|(?:their|his|her) (?:own )?past|used to be|was once|before (?:they|he|she) came|ran from (?:a|an|their|his|her|the))\b/i;
/** @param {Record<string, unknown>} npc @returns {boolean} */
export function secretIsPast(npc) {
  const s = npc?.secret;
  const text = s && typeof s === 'object' ? `${str(/** @type {{ what?: unknown }} */ (s).what)} ${str(/** @type {{ stakes?: unknown }} */ (s).stakes)}` : str(s);
  return PAST_SECRET.test(text);
}

/** @param {string} name @returns {string} the family's name: the name's last word, a bracket set aside */
export const familyNameOf = (name) => { const words = name.replace(/\s*\(.*\)\s*$/, '').split(/\s+/).filter(Boolean); return words.length > 1 ? words[words.length - 1] : ''; };

/**
 * @typedef {object} Roots
 * @property {string} kind one of ROOT_KINDS
 * @property {number | null} years how long ago they came (came-grown, came-child, founding), else null
 * @property {string | null} why for came-grown: one of ROOT_WHYS
 * @property {'road' | 'river' | 'sea' | null} how for came-grown
 */

/**
 * The kinds of the powers the roster prints, by name: A POWER NO PAGE PRINTS IS READ BY NO DRAW (the twentieth chair's ruling
 * on PLAYERS GAIN BUILD 3's unit 2): a row with no figure prints neither the row nor a share (FIGURES F1), so a town whose
 * powers carry no figure deals its roots as a town of no powers does.
 * @param {Record<string, any>} s @returns {Map<string, string>}
 */
function printedPowerKinds(s) {
  const rows = (Array.isArray(s.powerStructure?.factions) ? s.powerStructure.factions : []).filter((/** @type {any} */ f) => f && typeof f.power === 'number' && Number.isFinite(f.power));
  return new Map(rows.map((/** @type {any} */ f) => [str(f?.faction) || str(f?.name), str(f?.category).toLowerCase()]));
}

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
  // THE FACTS' DRAW, through the one door: none where the record holds no seed, and then no roots at all
  const factOf = (/** @type {string} */ label) => /** @type {number} */ (seedDrawOf(s, `voices.roots::${label}`));
  if (seedDrawOf(s, 'voices.roots') === null) return out;
  const T = ROOTS_TUNING;
  const config = s.config && typeof s.config === 'object' ? s.config : {};
  const tier = str(s.tier) || str(config.settType);
  const route = str(config.tradeRouteAccess) || 'road';
  const water = waterAccessKind(config.terrainType, route);
  const how = water === 'maritime' ? 'sea' : water === 'river' ? 'river' : 'road';
  const age = Number(s.history?.age);
  const townYears = Number.isFinite(age) && age > 0 ? Math.floor(age) : null;
  const cameShare = Math.min(0.9, (Object.hasOwn(T.cameByTier, tier) ? T.cameByTier[/** @type {keyof typeof T.cameByTier} */ (tier)] : 0.4)
    * (Object.hasOwn(T.routeFactor, route) ? T.routeFactor[/** @type {keyof typeof T.routeFactor} */ (route)] : 1));
  const kinds = printedPowerKinds(s);
  const order = powerOrderOf(s);
  const npcs = (Array.isArray(s.npcs) ? s.npcs : []).filter((/** @type {any} */ n) => n && typeof n === 'object' && str(n.id));
  /** @type {Map<string, Array<{ npc: Record<string, any>, lower: number, upper: number }>>} */ const families = new Map();
  for (const npc of npcs) {
    const lower = ageLowerOf(npc.physical?.age);
    if (lower === null) continue;
    if (secretIsPast(npc)) { out.set(str(npc.id), { kind: 'withheld', years: null, why: null, how: null }); continue; }
    const fam = familyNameOf(str(npc.name)) || `#${str(npc.id)}`;
    if (!families.has(fam)) families.set(fam, []);
    /** @type {Array<{ npc: Record<string, any>, lower: number, upper: number }>} */ (families.get(fam)).push({ npc, lower, upper: /** @type {number} */ (ageUpperOf(npc.physical?.age)) });
  }
  for (const [fam, members] of families) {
    const eldest = Math.max(...members.map((m) => m.lower));
    const powerKinds = members.map((m) => kinds.get(str(firstRankMembershipOf(m.npc, order)?.power)) || '');
    const noble = powerKinds.some((k) => NOBLE_KINDS.has(k));
    const posts = powerKinds.some((k) => POSTING_KINDS.has(k));
    const fk = fam;
    // THE FAMILY'S DRAW: came, or stayed (old, or born here)
    const maxYears = townYears === null ? eldest - GROWN_AT : Math.min(townYears, eldest - GROWN_AT);
    const came = maxYears >= 1 && factOf(`${fk}::came`) < (noble ? cameShare / 3 : cameShare);
    if (came) {
      const years = 1 + Math.floor(factOf(`${fk}::years`) * maxYears);
      const weights = Object.entries(T.why).filter(([w]) => w !== 'posted' || posts);
      const total = weights.reduce((a, [, p]) => a + p, 0);
      let u = factOf(`${fk}::why`) * total;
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
    const old = townYears !== null && townYears >= OLD_FAMILY_MIN_YEARS && eldest < townYears
      && factOf(`${fk}::old`) < (noble ? T.oldOfNoble : T.oldOfStayed);
    for (const { npc, lower } of members) {
      out.set(str(npc.id), townYears !== null && lower >= townYears ? { kind: 'founding', years: townYears, why: null, how: null }
        : { kind: old ? 'old-family' : 'born-here', years: null, why: null, how: null });
    }
  }
  return out;
}

/**
 * THE POWERS A POSTING RESTS ON (PLAYERS GAIN BUILD 3, unit 2, C4b): the names of the powers of a posting kind that the
 * person's family holds at first rank, read as the family's draw above reads them (the family by the name's last word; a
 * member with a stated age band and no secret of the past). Empty where none.
 * @param {Record<string, unknown> | null | undefined} settlement @param {Record<string, unknown> | null | undefined} npc
 * @returns {string[]}
 */
export function postingPowersOf(settlement, npc) {
  if (!settlement || !npc) return [];
  const s = /** @type {Record<string, any>} */ (settlement);
  const kinds = printedPowerKinds(s);
  const order = powerOrderOf(s);
  const famOf = (/** @type {Record<string, any>} */ n) => familyNameOf(str(n.name)) || `#${str(n.id)}`;
  const fam = famOf(npc);
  const members = (Array.isArray(s.npcs) ? s.npcs : []).filter((/** @type {any} */ n) => n && typeof n === 'object' && str(n.id)
    && ageLowerOf(n.physical?.age) !== null && !secretIsPast(n) && famOf(n) === fam);
  return [...new Set(members.map((/** @type {any} */ m) => str(firstRankMembershipOf(m, order)?.power)).filter((p) => POSTING_KINDS.has(kinds.get(p) || '')))];
}

const SMALL = Object.freeze(['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']);
const TENS = Object.freeze(['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']);
/** @param {number} n @returns {string} "a year ago", "eleven years ago", "forty-two years ago", "120 years ago" */
export function yearsAgoWords(n) {
  if (n === 1) return 'a year ago';
  const w = n < 20 ? SMALL[n] : n < 100 ? `${TENS[Math.floor(n / 10)]}${n % 10 ? `-${SMALL[n % 10]}` : ''}` : String(n);
  return `${w} years ago`;
}

const HOW_WORDS = Object.freeze({ road: 'by road', river: 'by the river', sea: 'by sea' });
const WHY_WORDS = Object.freeze({ work: 'for work', 'fresh-start': 'for a fresh start', 'after-someone': 'to follow someone', posted: 'on a posting', trouble: 'to leave trouble behind' });

/**
 * THE CARD'S ROOTS LINE, in the page's plain voice (N-96 point 2 (b)): a few wordings a kind, chosen on the town's key and
 * the person's id, so that a page of cards does not read as a form. Null where the person has no roots told.
 * @type {Readonly<Record<string, ReadonlyArray<(r: Roots) => string>>>}
 */
export const ROOTS_WORDINGS = Object.freeze({
  'old-family': Object.freeze(/** @type {Array<(r: Roots) => string>} */ ([() => 'Of an old family here.', () => 'Family here for generations.', () => 'Old family in the place.'])),
  'born-here': Object.freeze(/** @type {Array<(r: Roots) => string>} */ ([() => 'Born here.', () => 'Born and raised here.', () => 'Local born.'])),
  'came-child': Object.freeze(/** @type {Array<(r: Roots) => string>} */ ([(r) => `Came here as a child, ${yearsAgoWords(/** @type {number} */ (r.years))}.`,
    (r) => `Brought here young, ${yearsAgoWords(/** @type {number} */ (r.years))}.`, () => 'Grew up here; came as a child.'])),
  'came-young': Object.freeze(/** @type {Array<(r: Roots) => string>} */ ([(r) => `Came here young, ${yearsAgoWords(/** @type {number} */ (r.years))}.`,
    (r) => `Came here in their youth, ${yearsAgoWords(/** @type {number} */ (r.years))}.`])),
  founding: Object.freeze(/** @type {Array<(r: Roots) => string>} */ ([(r) => `Came with the founding, ${yearsAgoWords(/** @type {number} */ (r.years))}.`,
    (r) => `One of the first settlers, ${yearsAgoWords(/** @type {number} */ (r.years))}.`, () => 'Here since the founding.'])),
  'came-grown': Object.freeze(/** @type {Array<(r: Roots) => string>} */ ([
    (r) => `Came ${HOW_WORDS[/** @type {keyof typeof HOW_WORDS} */ (r.how)]} ${WHY_WORDS[/** @type {keyof typeof WHY_WORDS} */ (r.why)]}, ${yearsAgoWords(/** @type {number} */ (r.years))}.`,
    (r) => `Arrived ${HOW_WORDS[/** @type {keyof typeof HOW_WORDS} */ (r.how)]} ${yearsAgoWords(/** @type {number} */ (r.years))}, ${WHY_WORDS[/** @type {keyof typeof WHY_WORDS} */ (r.why)]}.`,
  ])),
});

/**
 * @param {Record<string, unknown> | null | undefined} settlement @param {Record<string, unknown> | null | undefined} npc
 * @returns {string | null}
 */
export function rootsLineOf(settlement, npc) {
  if (!settlement || !npc) return null;
  const r = rootsOf(settlement).get(str(npc.id));
  if (!r || !Object.hasOwn(ROOTS_WORDINGS, r.kind)) return null;
  const forms = ROOTS_WORDINGS[r.kind];
  const key = str(settlement.id) || str(settlement.name);
  return forms[Math.floor(drawOf(`${key}::voices.roots.line::${str(npc.id)}`) * forms.length)](r);
}
