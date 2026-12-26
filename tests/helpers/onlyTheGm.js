/**
 * onlyTheGm.js: WHAT ONLY THE GM SEES, gathered from the maker's own record and from the reader's page as they stand, never from the patterns by which
 * utils/playersPages.js leaves it out: so that a line that slips by them is found by its own words. The proof asks that none of it stands in the file.
 */
import { PRINTS_OWN_WORDS } from './heldAgainstPage.js';

/** Words as letters and figures alone, in small letters. @param {string} s */
export const lettersOf = (s) => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
const sentences = (/** @type {any} */ v) => (typeof v === 'string' ? v.split(/(?<=[.!?])\s+/).map((s) => lettersOf(s)).filter((s) => s.split(' ').length >= 4) : []);
/** Of a text of the page its sentences alone: a few words without a stop are a name (of a service, a crisis, a form of government), which the file may say too. */
const saidThere = (/** @type {string[]} */ texts) => texts.flatMap((v) => v.split(/(?<=[.!?])\s+/)).filter((s) => /[.!?]["”’]?$/.test(s.trim()) || s.trim().split(/\s+/).length > 7);

/** Labels and heads under which the page weighs, rates, ties or foretells: none may stand in the file as a text of its own, whatever case. */
export const GM_HEADS = Object.freeze(['flaw', 'their power', 'standing', 'constraint', 'wants', 'disposition', 'exposed', 'hidden allegiance', 'systems health', 'foundations', 'outlook', 'stability', 'public legitimacy', 'criminal capture',
  'defensive posture', 'guard assessment', 'threat assessment', 'crime and public order', 'supporting capabilities', 'criminal structure', 'kinds of crime', 'vulnerabilities', 'food endurance', 'backs', 'income sources', 'share', 'what it comes from', 'supply chains',
  'food security', 'production', 'imported', 'need', 'needed and not brought in', 'the settlement cannot do without it', 'the land gives too little of it', 'depleted', 'abundant', 'resource exploitation', 'gaps and opportunities', 'export potential',
  'rule and succession', 'how it is governed', 'ties between the powers', 'active conflicts', 'tensions and conflicts', 'relationships', 'npc relationships', 'notable connection', 'lasting effects', 'outcome', 'the present crisis', 'uses of magic', 'reliance on magic', 'risk',
  'trade dependent', 'missing here', 'still relevant today', 'top export', 'suggested fixes', 'contender', 'could contend']);

/**
 * @param {any} maker the maker's own record @param {{ pages: Record<string, string[]>, under: Record<string, string[]> }} reader the reader's page
 * @returns {{ flaws: string[], sentences: Record<string, string[]>, gauges: string[] }} one word of a person, sentences by their kind, and the words of the gauges
 */
export function onlyTheGmOf(maker, { pages, under }) {
  const at = (/** @type {string} */ page, /** @type {RegExp} */ head) => (pages[page] || []).filter((_, i) => head.test(under[page][i]));
  const history = maker.history || {}; const power = maker.powerStructure || {};
  const kinds = {
    'a tie between people': list(maker.relationships).flatMap((t) => [t?.description, t?.tension, t?.phrasing]).concat(saidThere(pages.relationships || [])),
    'a tie or a quarrel between powers': [...list(power.factionRelationships), ...list(power.relationships), ...list(power.conflicts), ...list(maker.conflicts)].flatMap((t) => [t?.description, t?.narrative, t?.issue, t?.stakes, t?.desc])
      .concat(saidThere(at('power', /^(?:Ties between the powers|Active conflicts|Rule and succession|How it is governed|The seat and its contenders)/))),
    'a threat, a gap in the defences or a crime': saidThere(at('defense', /^(?:|Threat assessment|Guard assessment|Crime and public order|Supporting capabilities|Vulnerabilities)$/)).concat(list(maker.defenseProfile?.threats).flatMap((t) => [t?.assess, t?.description])),
    'the food, the income and what they hang on': saidThere(at('economics', /^(?:Food security|Income sources|Supply chains|Shadow economy)/)),
    'who works the ground and what it is worth': saidThere(at('resources', /^(?:Resource exploitation|Gaps and opportunities|Export potential)/)),
    'the outlook': saidThere(pages.viability || []), 'the reach of magic': saidThere(at('magic', /^(?:Uses of magic|Reliance on magic)/)),
    'what an event left behind': list(history.historicalEvents).flatMap((e) => list(e?.lastingEffects)),
    'what a person wants, hides or is held by': list(maker.npcs).flatMap((n) => [n?.goal?.short, n?.goal?.long, n?.secret?.what, n?.secret?.stakes, n?.activeConstraint, ...list(n?.plotHooks)]),
  };
  const gauges = [...at('overview', /^Systems health$/), ...(pages.substrate || [])].map((s) => lettersOf(s)).filter((s) => s && s.split(' ').length < 3);
  return {
    flaws: list(maker.npcs).map((n) => n?.personality?.flaw).filter(Boolean).map((w) => lettersOf(String(w))),
    sentences: Object.fromEntries(Object.entries(kinds).map(([kind, said]) => [kind, [...new Set(said.flatMap(sentences))]])),
    gauges: [...new Set(gauges)],
  };
}

/** The words of the state of the place a reader does have, by the label they stand under in the file. */
const HIS_OWN = /^(?:prosperity|safety|availability|control|legality|religion|price)$/;
/**
 * What of it stands in the file. @param {any} maker @param {{ pages: Record<string, string[]>, under: Record<string, string[]> }} reader
 * @param {Array<{ text: string, pieces: string[] }>} texts the file's @param {any} handed what the document was handed
 */
export function gmsInFile(maker, reader, texts, handed) {
  const gms = onlyTheGmOf(maker, reader);
  const whole = ` ${texts.map((t) => lettersOf(t.text)).join(' | ')} `;
  const pieces = new Set(texts.flatMap((t) => [t.text, ...t.pieces]).flatMap((s) => [s, ...s.split(/ · |: /)]).map((s) => lettersOf(s)));
  /** @type {Set<string>} */ const his = new Set();
  (function walk(/** @type {any} */ v) {
    if (Array.isArray(v) && v.length === 2 && typeof v[0] === 'string' && HIS_OWN.test(v[0].toLowerCase())) his.add(lettersOf(String(v[1])));
    if (v && typeof v === 'object' && typeof v.name === 'string') his.add(lettersOf(v.name)); // "Housing" is a house here and a row of the Foundations there
    if (v && typeof v === 'object') Object.values(v).forEach(walk);
  })(handed.groups);
  const temperaments = new Set((maker.npcs || []).map((/** @type {any} */ n) => lettersOf(String(n?.personality?.modifier || ''))));
  return {
    gms,
    found: [
      ...GM_HEADS.filter((head) => pieces.has(head)).map((head) => `head: ${head}`),
      ...gms.flaws.filter((flaw) => pieces.has(flaw) && !temperaments.has(flaw)).map((flaw) => `flaw: ${flaw}`),
      ...gms.gauges.filter((word) => pieces.has(word) && !his.has(word) && !GM_HEADS.includes(word) && !Object.hasOwn(PRINTS_OWN_WORDS, word)).map((word) => `gauge: ${word}`),
      ...Object.entries(gms.sentences).flatMap(([kind, said]) => said.filter((s) => whole.includes(` ${s} `)).map((s) => `${kind}: ${s}`)),
      ...texts.filter((t) => /\d\s?%|\b\d+ lbs\b/.test(t.text)).map((t) => `figure: ${t.text}`),
    ],
  };
}
