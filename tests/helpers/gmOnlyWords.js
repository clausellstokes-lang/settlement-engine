/**
 * gmOnlyWords.js: WHAT ONLY THE GM SEES, READ OFF THE MAKER'S OWN RECORD: every text that stands where one of the seven kinds stands, so that a proof can
 * ask for each of them on a reader's page, in its search and in the record it is served. Read by tests alone.
 */
import { crisisStoryOf } from '../../src/domain/crisis/crisisStory.js';

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : v ? [v] : []);
/** Every string at any depth. @param {any} v @param {string[]} [out] @returns {string[]} */
export function stringsIn(v, out = []) {
  if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') for (const x of Object.values(v)) stringsIn(x, out);
  return out;
}
/** Letters and figures alone, so that a turned mark or a link between two words hides nothing. @param {string} s */
export const bare = (s) => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}%]+/gu, ' ').trim();

/** The sentences of the maker's record that are the GM's alone, by kind; words of fewer than three are left to the labels. @param {any} r @returns {Record<string, string[]>} */
export function gmSentences(r) {
  const ps = r.powerStructure || {}; const es = r.economicState || {}; const ra = r.resourceAnalysis || {}; const h = r.history || {};
  const kinds = {
    ties: [list(r.relationships).flatMap((t) => [t.description, t.tension]), list(r.conflicts).concat(list(ps.conflicts)).flatMap((c) => [c.issue, c.desc]), list(ps.factionRelationships).map((t) => t.narrative), r.prominentRelationship?.phrasing, r.prominentRelationship?.full, r.pressureSentence, ps.recentConflict],
    defence: [es.safetyProfile?.safetyDesc, es.safetyProfile?.guardEffectivenessDesc, list(es.safetyProfile?.crimeTypes).map((c) => c.desc), r.structuralViolations],
    needs: [list(es.incomeSources).map((i) => i.desc), stringsIn(es.foodSecurity), list(es.activeChains).flatMap((c) => [c.upstreamNote, c.magicNote, c.entrepotNote]), list(es.tradeDependencies).map((d) => d.detail), ra.gaps?.map((/** @type {any} */ g) => g.impact), ra.imports?.reasons, ra.exports?.map((/** @type {any} */ e) => e.reason), ra.conditionNotes],
    gauges: [stringsIn(r.economicViability), es.situationDesc, ra.strategicValue, list(r.stress).map((s) => s.viabilityNote), r.activeConditions?.map((/** @type {any} */ c) => c.description)],
    past: [list(h.historicalEvents).concat(list(h.currentTensions)).flatMap((e) => list(e.lastingEffects)), h.legacyAnnotations?.map((/** @type {any} */ a) => a.annotation)],
  };
  // the same sentence may be what a tension or a crisis of today is told by, and that stays
  const told = list(h.currentTensions).map((/** @type {any} */ t) => t.description).concat(list(r.stress).flatMap((s) => [s.summary, crisisStoryOf(r, s)])).filter((s) => typeof s === 'string').join(' ');
  return Object.fromEntries(Object.entries(kinds).map(([kind, v]) => [kind, [...new Set(stringsIn(v).map((s) => s.trim()).filter((s) => bare(s).split(' ').length >= 4 && !told.includes(s)))]]));
}

/** The labels under which the maker's pages print them. @type {ReadonlyArray<[string, RegExp]>} */
export const GM_LABELS = Object.freeze(/** @type {Array<[string, RegExp]>} */ ([
  ['npcs', /^(Flaw|Their power|Constraint|Wants):$/], ['institutions', /^(Backs:|\((short|stopped|curtailed|scarce)\))$/],
  ['services', /^(Usual in an? |(Short of|Stopped by|Curtailed by|Trade dependent|Too few hands).*|Price: .*\..*)$/],
  ['overview', /^(Systems health|Outlook:|Defence:|Notable connection|Economic resilience:|Magical capability:|Tensions and conflicts)$/],
  ['power', /^(Public legitimacy:|Stability:|Contender|Could contend.*|%|\d+|members?|Ties between the powers.*|Active conflicts.*|How it is governed|Rule and succession|Who is rising in each power|Institutions behind this power \(| \((dominant|strong|significant|minor|suppressed)\))$/],
  ['economics', /^(Income sources.*|Food security|Supply chains.*|Needed, and not brought in:|Shadow economy.*|Custom supply chains.*|The land gives too little of it|The settlement cannot do without it|[*‡]|It gets about .*)$/],
  ['resources', /^(Depleted:|Abundant:|Resource exploitation|Gaps and opportunities|Export potential|Terrain effects|Draws on:|.* \(failed\))$/],
  ['defense', /^(Defensive posture:|Guard assessment:|Threat assessment|Food endurance|Crime and public order|Supporting capabilities|Vulnerabilities.*|Unfortified\..*)$/],
  ['magic', /^(Uses of magic|Reliance on magic|Risk:)$/], ['daily_life', /^Food security:$/], ['history', /^(Lasting effects:|Still relevant today|minor|major|catastrophic)$/],
]));
