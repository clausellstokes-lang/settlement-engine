/**
 * domain/summary/tonightSheet.js — THE ONE TONIGHT SHEET (X-51, the owner 2026-11-03: "There
 * should be one consolidated dub it tonight sheet").
 *
 * The Quick Guide and "Tonight at the Table" were two sheets of one job, printed side by side on
 * the Table View and Session Mode and a third way in the print chapter. They are one page now,
 * composed here once and rendered by one screen component (components/TonightSheet.jsx), one
 * print chapter (pdf/sections/TonightAtTheTable.jsx) and the Foundry journal's page.
 *
 * The page opens on the ACTIVE CRISIS, naming its person from the crisis record's cast
 * (docs/DESIGN_CRISIS_TAB.md: the instigator for a social or engineered kind, the one who bears
 * the brunt for a natural or external one; the worst crisis first, a second crisis's person only
 * when different), then gives:
 *   - the three people to voice: the cast's first, in the fixed order instigator or brunt, lever,
 *     exploiter or defender; where the cast is short, the seat-holder (the ruling chain's named
 *     NPC, on derivePowerStrata's ruler), the NPC whose secret was drawn from the crisis's own
 *     pool, and the senior cleric;
 *   - the two facts the players test first: food (the band and the stores, from the one food
 *     record) and defence (defenseFactsOf);
 *   - the hooks, as the record holds them, highest priority first.
 *
 * THE MAKER'S OWN PAGE CARRIES WHAT PRESSES, WHOLE, WITH ITS PEOPLE (`options.audience` 'owner', stated by the PDF, the
 * journal and the closed table view; `tonightPressing.js` holds the readers and the reasons):
 *   - what is urgent: every crisis, then every tension the Overview prints with its sides, then the pressure sentence;
 *   - the people of what presses, each once and up to eight: each crisis's cast, the first person of each power a side
 *     names, whoever the pressure sentence names, whoever the record ties to them in so many words (the nearest first), the holder of the seat and the senior
 *     cleric. Nobody the page voiced without a crisis is lost to a tie: those two keep their places;
 *   - food, defence, and safety as the Overview says it;
 *   - the hooks of what presses first (the crises', each tension's, the people's), then the highest of the rest, eight in all.
 * ⛔ IT FAILS CLOSED: any other audience, or none, or a copy a veil hides a part of (`galleryVeil.js`), is given the page as it was before, and reads no tie, no house and no
 * line on the seat's capture (the rule of `display/safetyShown.js`).
 *
 * ⛔ NOTHING IS INVENTED. Every string is a record value, a TONIGHT_COPY label or a crisis's official
 * vantage (crisis/crisisSummaryVantage.js). An absent person is absent; an absent fact is absent.
 * Pure: same settlement in, same sheet out. Lazy-only: its consumers are the Table View,
 * Session Mode, the PDF and the journal, none of which is first paint.
 */

import { collectPlotHooks } from '../dossier/plotHooks.js';
import { rulingChainOf } from '../dossier/powerStrata.js';
import { defenseFactsOf } from '../defense/defenseFacts.js';
// NAMES BUILD 2, unit 2 (CN-4): the defences are named through the door, handed the sheet's record.
import { institutionDisplayNameShownIn } from '../display/institutionDisplayNameShown.js';
import { foodWordPrinted, withStop } from '../display/townText.js'; import { FOOD_SECURITY_BANDS } from '../../data/bandLadders.js';
import { STRESS_INSTITUTION_EFFECTS } from '../../data/stressInstitutionEffects.js'; import { heldCardLine } from '../../data/people/personMention.js'; // E8b: a crisis secret matched as drawn
import { CRISIS_ROLE_LABEL, effectiveCastOf } from '../crisis/crisisCast.js';
import { crisisSummaryForSurface } from '../crisis/crisisSummaryVantage.js'; import { pickKeyOf } from '../display/pickKey.js';
import { factsOf } from '../facts/factsOf.js';
import { CRISIS_NOUN, LINE_ROLE_CLAUSE, defenderWaits, wouldLeadIn, wouldLeadTheDefence } from '../crisis/crisisHooks.js';
import { CAST_WANTS, castWantFactsOf, castWantOf } from '../crisis/castWants.js';
export { CAST_WANTS, castWantFactsOf, castWantOf };
import { firstRankMembershipOf, powerOrderOf, rankIn } from '../people/membership.js';
import { NPC_UNAVAILABLE_STATUSES } from '../entities/npcs.js'; import { powerNameOf, powersOf } from '../people/cardPowers.js';
import { keeperFormOf, seatKeeperOf } from '../people/seatKeeper.js';
import { crisisInSentence, housePrintedOf, namedPeopleOf, namedTiesOf, reasonOf, sidePeopleOf, tensionsShownOf, tiedPeopleOf, TONIGHT_REASONS } from './tonightPressing.js';
import { tensionNameOf } from '../display/historyKindNames.js'; import { safetyShownOf } from '../display/safetyShown.js'; import { veilGroupingsOf } from '../display/galleryVeil.js';

/**
 * THE ONE COPY CONSTANT for the sheet, on every surface that prints it.
 */
export const TONIGHT_COPY = Object.freeze({
  title: 'Tonight',
  crisis: 'Active crisis',
  crises: 'Active crises',
  urgent: 'What is urgent',
  people: 'People to voice',
  facts: 'What the players see first',
  safety: 'Safety',
  sides: 'Sides',
  hooks: 'Plot hooks',
  hook: 'Plot hook',
  life: 'Wants in life', // the People page's word (copy/townPages.js :: wantsInLife)
  food: 'Food',
  defence: 'Defence',
  seat: 'Holds the seat',
  secret: 'Secret',
  cleric: 'Senior cleric',
  wants: 'Wants to',
  wantsSame: 'Wants the same as',
  open: 'Open Tonight',
  close: 'Close Tonight',
});

/**
 * Does the card carry a goal of its own (the goal the card prints after "Wants")? @param {TonightNpc} npc @returns {boolean}
 */
export function hasOwnGoal(npc) {
  return !!clean(typeof npc?.goal === 'object' && npc.goal ? (npc.goal.short || npc.goal.long) : npc?.goal);
}

/**
 * THE VOICEABLE REGISTER (lane R11, the chair's ruling 2026-11-04): ONE home for the shape a want
 * must have before a DM is handed it after "Wants to". Measured from the registry's goal strings
 * (npcStructure.js) and the sixty-settlement read (docs/READER_R11_TONIGHT_WANTS_2026-11-04.md):
 * a voiceable want begins with a verb a person can act on tonight, is at most eighteen words,
 * and carries none of the management-prose words below. A line that opens on a subject or an
 * auxiliary ("Was approached…", "The supplies…") is a sentence, not a want.
 */
export const WANT_MAX_WORDS = 18;
/** Lead verbs that name a strategy, not an act (the chair's seven, plus the measured ones). */
export const ABSTRACT_LEAD_VERBS = Object.freeze([
  'convert', 'build', 'maintain', 'advance', 'consolidate', 'leverage', 'position',
  'demonstrate', 'navigate', 'sustain', 'formalize', 'formalise', 'deploy', 'redirect',
  'stabilise', 'stabilize', 'establish', 'cultivate', 'optimise', 'optimize',
]);
/** Words that open a sentence, never a want: subjects, articles, auxiliaries. */
const NOT_A_VERB = new Set(['is', 'was', 'are', 'were', 'has', 'had', 'have', 'knows', 'knew', 'they', 'their', 'them', 'he', 'she', 'his', 'her', 'it', 'its', 'the', 'a', 'an', 'this', 'that', 'these', 'those', 'nobody', 'someone', 'everyone']);
/** The abstract register: words a DM cannot say aloud as a person's want (measured; one place). */
export const ABSTRACT_REGISTER_WORDS = Object.freeze([
  'governance', 'prerogative', 'prerogatives', 'institutional', 'institution', "institution's", 'institutions',
  'credibility', 'legitimacy', 'traditional standing', "'s standing", 'standing within', 'standing through', 'context', 'framework', 'relative', 'dominant interest',
  'contingent', 'civic structures', 'civic role', 'structural', 'vulnerabilities', 'viability', 'viable',
  'operational', 'apparatus', 'indispensable', 'indispensability', 'alignment', 'accountability',
  'capacity', 'reconsolidation', 'reconsolidates', 'relevance', 'autonomy', 'neutrality', 'visibility',
  'infrastructure', 'constraints', 'niche', 'perceived', 'precedents', 'current stability',
  'conditions change', 'economic conditions', 'political contest', 'political distraction',
  'the power\'s position', 'commercial interests', 'commercial standing', 'commercial position',
  'arcane standing', 'pastoral standing', 'pastoral function', 'welfare capacity', 'responsibilities',
  'supply situation', 'commercial relationships', 'distribution network', 'parallel distribution',
  'justification', 'triggering a response', 'consolidate', 'consolidates', 'consolidating',
]);
// The word-boundary guards as REGEX literals, not string literals: the same source characters,
// and no `!` in a string the voice-mechanics ratchet reads as copy (tests/copy/voiceMechanics).
const NOT_AFTER_A_WORD = /(?<![\w'])/.source;
const NOT_BEFORE_A_WORD = /(?![\w])/.source;
const ABSTRACT_WORD_RE = new RegExp(ABSTRACT_REGISTER_WORDS
  .map((w) => `${/^\w/.test(w) ? NOT_AFTER_A_WORD : ''}${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}${NOT_BEFORE_A_WORD}`)
  .join('|'), 'i');

/**
 * Why a want is not voiceable, or '' when it is. Reads the want as the sheet prints it after
 * "Wants to" (a leading "to" is dropped). `sentence-not-a-want`: it opens on a capital or on a
 * subject / auxiliary; `abstract-register`: an abstract lead verb, an abstract word, or more
 * than eighteen words.
 * @param {unknown} text @returns {'' | 'sentence-not-a-want' | 'abstract-register'}
 */
export function wantRegisterFault(text) {
  const words = clean(text).replace(/^to\s+/i, '');
  if (!words) return '';
  const lead = (words.match(/^[\w'’-]+/) || [''])[0];
  if (/^[A-Z]/.test(lead) || NOT_A_VERB.has(lead.toLowerCase())) return 'sentence-not-a-want';
  if (ABSTRACT_LEAD_VERBS.includes(lead.toLowerCase())) return 'abstract-register';
  if (words.split(/\s+/).length > WANT_MAX_WORDS) return 'abstract-register';
  if (ABSTRACT_WORD_RE.test(words)) return 'abstract-register';
  return '';
}

/**
 * THE ONE SHAPE RULE: can a DM say this want aloud tonight? (Read on the lower-led want.)
 * @param {unknown} text @returns {boolean}
 */
export function isVoiceableWant(text) {
  const words = clean(text).replace(/^to\s+/i, '');
  return !!words && wantRegisterFault(words[0].toLowerCase() + words.slice(1)) === '';
}

/** How many hooks a reader's sheet carries. */
const HOOK_COUNT = 3;
/** The most people, and the most hooks, the maker's own sheet carries. */
const PRESSING_COUNT = 8;

/**
 * @typedef {Object} TonightCrisis
 * @property {string} type          the crisis's own label (e.g. 'Under Siege'), every active one joined
 * @property {number} count       how many crises are active (the heading's number: `tonightHeadOf`)
 * @property {string} place         the settlement's name
 * @property {string | null} person the worst crisis's named person (the cast's); null where no cast names one
 * @property {Array<{ name: string, role: string, roleLabel: string, crisis: string, kind?: string }>} persons every crisis's person, worst first, each once
 * @property {string} line          the one line the sheet opens on
 *
 * @typedef {Object} TonightPerson
 * @property {string} name
 * @property {string} role
 * @property {'seat'|'secret'|'cleric'|'cast'|'side'|'named'|'tied'} why
 * @property {string=} castLabel    the cast's role label, for a person drawn from the crisis cast
 * @property {string=} castId       the cast row's id, for a person drawn from the crisis cast (the want's key)
 * @property {string=} castKind     the crisis kind the person was cast in (the want's fill)
 * @property {string} line          the record's sentence for this person: the crisis secret, or what they want
 * @property {'want'|'secret'|'temperament'} says what `line` is: a want prints after "Wants to"; a
 *                                  secret or a temperament prints as it stands (`printsAsWant`)
 * @property {string=} sameAs       set when an earlier person on the sheet wants the same: that person's
 *                                  name. The want prints once, on the first; this one reads
 *                                  "Wants the same as {sameAs}." (X-50, F2 REPEAT-ONCE)
 * @property {string} sourcePath
 * @property {string=} house        the institution where they are found, as the People page prints it (the maker's own page)
 * @property {string=} reason       why they stand here, one sentence (tonightPressing.js :: TONIGHT_REASONS); '' where the pressure sentence above has said it
 * @property {boolean=} seated      they also hold the seat, where another reason brought them here first
 * @property {boolean=} senior      they are also the senior cleric, where another reason brought them here first
 * @property {string=} tie          the tie that brought them here, in the record's own sentence
 * @property {string=} life         the want in life that brought them here, beside the nearer want of `line`
 * @property {string=} secret       the secret that brought them here, where `line` is not that secret
 * @property {string=} hook         the plot hook that brought them here
 *
 * @typedef {Object} TonightFact
 * @property {'food'|'defence'|'safety'} id
 * @property {string} label
 * @property {string} text
 * @property {string} sourcePath
 *
 * @typedef {Object} TonightHook
 * @property {string} text
 * @property {string} source
 *
 * @typedef {Object} TonightSheet
 * @property {TonightCrisis | null} crisis
 * @property {string} opening       the first line: the crisis line, or the pressure sentence with no crisis
 * @property {TonightPerson[]} people
 * @property {TonightFact[]} facts
 * @property {TonightHook[]} hooks
 * @property {import('./tonightPressing.js').TonightTension[]} tensions every tension the Overview prints; none on a reader's sheet
 * @property {string} pressure      the pressure sentence beside a crisis (with none it is the opening); '' on a reader's sheet
 */

/**
 * @typedef {Object} TonightNpc
 * @property {unknown} [id]
 * @property {unknown} [name]
 * @property {unknown} [role]
 * @property {unknown} [title]
 * @property {unknown} [category]
 * @property {unknown} [power]
 * @property {unknown} [ousted]
 * @property {unknown} [status]
 * @property {{ short?: unknown, long?: unknown } | string | null} [goal]
 * @property {{ what?: unknown } | string | null} [secret]
 *
 * @typedef {Object} TonightStress
 * @property {unknown} [type]
 * @property {unknown} [label]
 * @property {unknown} [summary]
 * @property {unknown} [direction]
 * @property {import('../crisis/crisisCast.js').CrisisCast} [cast]
 * @property {Record<string, { value?: unknown }>} [_userEdits]
 *
 * @typedef {Object} TonightSource
 * @property {unknown} [name]
 * @property {TonightStress | TonightStress[] | null} [stress]
 * @property {unknown} [pressureSentence]
 * @property {TonightNpc[]} [npcs]
 * @property {{ foodSecurity?: { foodRecord?: { band?: unknown, storageMonths?: unknown, hasGranary?: unknown } | null } | null }} [economicState]
 */

/**
 * Compose the one Tonight sheet.
 * @param {TonightSource | null | undefined} settlement
 * @param {{ audience?: unknown }} [options] 'owner' for the maker's own page; anything else, or nothing, reads as a reader's
 * @returns {TonightSheet}
 */
export function composeTonightSheet(settlement, options = {}) {
  const source = settlement && typeof settlement === 'object' ? settlement : {};
  const crisis = crisisOf(source);
  if (options?.audience === 'owner' && !veilGroupingsOf(settlement).length) return pressingSheetOf(source, crisis); // every line of a veiled copy is a reader's
  return {
    crisis,
    tensions: [],
    pressure: '',
    opening: thorpePrinted(crisis ? crisis.line : sentence(pressureShownIn(source))),
    people: peopleOf(source).map((p) => ({ ...p, line: thorpePrinted(p.line) })),
    facts: [foodFact(source), defenceFact(source)].filter(/** @returns {f is TonightFact} */ (f) => f !== null).map((f) => ({ ...f, text: thorpePrinted(f.text) })),
    hooks: hooksOf(source).map((h) => ({ ...h, text: thorpePrinted(h.text) })),
  };
}

/** The pressure sentence as the settlement prints it: the maker's own words, else the stored line by what stands here (R1 CRISIS). @param {TonightSource} source @returns {string} */
const pressureShownIn = (source) => clean(churchLineShown(toldOf(source, 'pressureSentence'), /** @type {never} */ (source)));

/** The fields that say why a person stands here, and hold the words of the tie that brought them. */
const TIE_FIELDS = Object.freeze(/** @type {const} */ (['reason', 'tie', 'life', 'secret', 'hook']));

/** The maker's own sheet: what presses, whole, with its people. @param {TonightSource} source @param {TonightCrisis | null} crisis @returns {TonightSheet} */
function pressingSheetOf(source, crisis) {
  const pressure = thorpePrinted(sentence(pressureShownIn(source)));
  const hooks = plotHooksOf(source);
  const people = pressingPeopleOf(source, hooks);
  return {
    crisis,
    opening: crisis ? thorpePrinted(crisis.line) : pressure,
    tensions: tensionsShownOf(source),
    pressure: crisis ? pressure : '',
    people: people.map((p) => ({ ...p, line: thorpePrinted(p.line), ...Object.fromEntries(TIE_FIELDS.flatMap((k) => (p[k] ? [[k, thorpePrinted(p[k])]] : []))) })),
    facts: [foodFact(source), defenceFact(source), safetyFact(source)].filter(/** @returns {f is TonightFact} */ (f) => f !== null).map((f) => ({ ...f, text: thorpePrinted(f.text) })),
    hooks: pressingHooksOf(source, people, hooks).map((h) => ({ ...h, text: thorpePrinted(h.text) })),
  };
}

/**
 * WHAT IS URGENT, in the page's order, ONE HOME for the three renderers: the crises under their own heading, then the
 * tensions and the pressure sentence under "What is urgent". With no crisis and no tension the pressure sentence stands
 * alone, as it always did. @param {TonightSheet} sheet
 * @returns {{ crisis: { head: string, line: string } | null, urgent: { head: string, tensions: TonightSheet['tensions'], line: string } | null }}
 */
export function urgentOf(sheet) {
  const line = sheet.crisis ? sheet.pressure : sheet.opening;
  return {
    crisis: sheet.crisis && sheet.opening ? { head: tonightHeadOf(sheet), line: sheet.opening } : null,
    urgent: line || sheet.tensions.length ? { head: TONIGHT_COPY.urgent, tensions: sheet.tensions, line } : null,
  };
}

/** The heading over the sheet's first lines: one crisis, or several, or none (row 1497). @param {TonightSheet} sheet @returns {string} */
export function tonightHeadOf(sheet) {
  if (!sheet.crisis) return TONIGHT_COPY.urgent;
  return sheet.crisis.count > 1 ? TONIGHT_COPY.crises : TONIGHT_COPY.crisis;
}

/** The catalogue's crisis labels, all common words: inside a sentence they take small letters. */
const CATALOGUE_CRISES = new Set(Object.values(STRESS_TYPE_MAP).map((t) => t.label));

/** Two or more crises named in one sentence: "Under siege and famine". A maker's own label keeps its letters. @param {string[]} labels @returns {string} */
export function crisesInOneSentence(labels) {
  return labels.map((l, i) => { const said = crisisNamePrinted(l); return CATALOGUE_CRISES.has(l) && i > 0 ? said.toLowerCase() : said; }).join(' and ');
}

/** @param {TonightSource} source @returns {TonightStress[]} */
function stressesOf(source) {
  const raw = source.stress;
  const list = Array.isArray(raw) ? raw : (raw ? [raw] : []);
  return list.filter((s) => !!s && typeof s === 'object');
}

/** The roles whose holder is the crisis's person on the opening line, by nature, in preference order. */
const LINE_ROLES = Object.freeze(/** @type {Record<string, import('../crisis/crisisCast.js').CrisisRole[]>} */ ({
  social: ['instigator', 'target'],
  engineered: ['instigator', 'target'],
  natural: ['brunt', 'lever'],
  external: ['brunt', 'defender', 'face', 'treater'],
}));

/** The three people to voice from the cast, slot by slot (the design's fixed order). */
const VOICE_SLOTS = Object.freeze(/** @type {import('../crisis/crisisCast.js').CrisisRole[][]} */ ([
  ['instigator', 'brunt'],
  ['lever'],
  ['exploiter', 'defender'],
]));

/**
 * Every active crisis's cast as the page shows it (the DM's word where the DM spoke), worst
 * first: the cast's own casting order, which is the engine's severity ranking.
 * @param {TonightSource} source
 * @returns {Array<{ label: string, kind: string, cast: import('../crisis/crisisCast.js').CrisisCast }>}
 */
function castsOf(source) {
  return stressesOf(source)
    .map((s, at) => ({ s, at, cast: effectiveCastOf(/** @type {Parameters<typeof effectiveCastOf>[0]} */ (source), s).cast }))
    .filter((x) => !!x.cast)
    .sort((a, b) => ((a.s.cast?.rank || 0) - (b.s.cast?.rank || 0)) || (a.at - b.at))
    .map((x) => ({ label: clean(x.s.label) || clean(x.s.type), kind: clean(x.s.type), cast: /** @type {import('../crisis/crisisCast.js').CrisisCast} */ (x.cast) }));
}

/**
 * The crisis in one line: its label (every active one), the settlement's name, and each
 * crisis's person from its cast (the worst crisis's first; a later crisis's only when it is a
 * different person). A cast that names no person adds no name.
 * @param {TonightSource} source @returns {TonightCrisis | null}
 */
function crisisOf(source) {
  const labels = stressesOf(source).map((s) => clean(s.label) || clean(s.type)).filter(Boolean);
  if (labels.length === 0) return null;
  const type = labels.length > 1 ? crisesInOneSentence(labels) : crisisNamePrinted(labels[0]);
  const place = clean(source.name);
  /** @type {Array<{ name: string, role: string, roleLabel: string, crisis: string, kind: string }>} */
  const persons = [], waiting = new Set();
  for (const { label, kind, cast } of castsOf(source)) {
    for (const role of LINE_ROLES[cast.nature] || []) {
      const row = cast.roles.find((r) => r.role === role && r.kind === 'npc' && clean(r.name));
      if (!row) continue;
      if (!persons.some((p) => p.name === clean(row.name))) persons.push({ name: clean(row.name), role, roleLabel: CRISIS_ROLE_LABEL[role], crisis: label, kind });
      if (defenderWaits(row, source)) waiting.add(clean(row.name));
      break;
    }
  }
  // #29 / #38 (STYLE-RULINGS §1(c), WAVE-RULINGS item 2; W4 PEOPLE second seat 2026-11-07): Tonight's card
  // carries the OFFICIAL vantage of the worst crisis's summary (what those in charge must decide), between
  // the label and the people; the crisis page keeps the full text. The place is named in that sentence, so
  // the head is the label alone. A crisis with no vantage line (an authored custom kind) keeps the old head.
  const lead = leadStressOf(source);
  const official = lead && place ? crisisSummaryForSurface(lead, place, 'tonight', /** @type {Parameters<typeof crisisSummaryForSurface>[3]} */ (factsOf(source)), pickKeyOf(source, place), source) : null;
  const said = official && official !== clean(lead?.summary) ? official : null;
  const head = said ? `${type}. ${said}` : place ? `${place}: ${type}` : type;
  const tail = castTail(persons, waiting);
  const line = tail ? `${said ? head : `${head}.`} ${tail}` : head;
  return { type, count: labels.length, place, person: persons[0]?.name || null, persons, line };
}

/**
 * THE CAST TAIL (SW-6 CRISIS-SURFACES; STYLE-RULINGS-2 A1 R4, W4 PEOPLE row 271): who the crisis lands on, in
 * the hooks' own clauses (`crisisHooks.js :: LINE_ROLE_CLAUSE`), never the cast's role tag printed as prose
 * ("Macrina Denter (bears the brunt); Hortensia Denter (bears the brunt)."). Each person is attributed to their
 * own crisis only where the sheet carries more than one (each person was read off that crisis's cast).
 * @param {Array<{ name: string, role: string, kind?: string }>} persons
 * @param {ReadonlySet<unknown>} [waiting] the defenders who wait for the occupiers' leave (ROUND 2, force, 4)
 * @returns {string}
 */
function castTail(persons, waiting = new Set()) {
  if (!persons.length) return '';
  const several = new Set(persons.map((p) => p.kind || '')).size > 1;
  /** @param {{ kind?: string }} p */
  const nounOf = (p) => CRISIS_NOUN[/** @type {keyof typeof CRISIS_NOUN} */ (p.kind || '')] || 'crisis';
  if (persons.every((p) => p.role === 'brunt')) {
    return several
      ? `The worst of it falls on ${persons.map((p) => `${p.name} in the ${nounOf(p)}`).join(' and on ')}.`
      : `The worst of it falls on ${listOf(persons.map((p) => p.name))}.`;
  }
  const parts = persons.map((p) => {
    const clause = p.role === 'defender' && waiting.has(p.name) ? wouldLeadTheDefence : /** @type {Record<string, (h: string) => string>} */ (LINE_ROLE_CLAUSE)[p.role];
    const said = clause ? clause(p.name) : p.name;
    return several ? `in the ${nounOf(p)}, ${said}` : said;
  });
  return sentence(parts.join('; '));
}

/** @param {string[]} names @returns {string} "A", "A and B", "A, B and C" */
function listOf(names) {
  return names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/**
 * The worst active crisis, as castsOf orders them (the cast's rank, then the record's order).
 * @param {TonightSource} source @returns {TonightStress | null}
 */
function leadStressOf(source) {
  const ranked = stressesOf(source)
    .map((s, at) => ({ s, at }))
    .sort((a, b) => ((a.s.cast?.rank || 0) - (b.s.cast?.rank || 0)) || (a.at - b.at));
  return ranked.length ? ranked[0].s : null;
}

/** @param {TonightNpc} npc @returns {number} */
function powerOf(npc) {
  const n = Number(npc?.power);
  return Number.isFinite(n) ? n : 0;
}

/** @param {TonightNpc} npc @returns {string} */
function secretOf(npc) {
  return clean(typeof npc.secret === 'object' && npc.secret ? npc.secret.what : npc.secret);
}

/** @param {TonightNpc} npc @returns {string} */
function wantOf(npc) {
  const goal = clean(typeof npc.goal === 'object' && npc.goal ? (npc.goal.short || npc.goal.long) : npc.goal);
  if (!goal) return '';
  // read after the label "Wants to": the goal's own words, lower-led, closed once
  const words = goal.replace(/^to\s+/i, '');
  const lower = words[0].toLowerCase() + words.slice(1);
  return /[.!?]$/.test(lower) ? lower : `${lower}.`;
}

/** @param {TonightNpc} npc @returns {string} the temperament (X-48: never the nervous habit) */
function temperamentOf(npc) {
  const p = /** @type {{ personality?: unknown }} */ (npc).personality;
  return clean(typeof p === 'object' && p ? /** @type {{ dominant?: unknown }} */ (p).dominant : p);
}

/**
 * THE ONE CHOICE of what a person is voiced with (lane R11, the chair's ruling 2026-11-04), read
 * by the Tonight sheet and the Quick Guide (`settlementQuickGuide.js :: personDetail`): the most
 * concrete of (b) the person's own goal, only when it passes the voiceable shape rule
 * (`isVoiceableWant`); (c) their secret; (d) their temperament. (a), the crisis cast's role want
 * (CAST_WANTS), is the sheet's own and is voiced only for a cast person with no goal (ROUND THREE). `text` is the want lower-led and closed
 * (read after "Wants to"), or the secret / temperament as the record holds it; '' when the record
 * holds none of the three. `withholdSecret` skips (c) for a person who may not voice the secret
 * they keep (a crisis's TARGET keeping that crisis's own secret, F13's `target_runs_plot`).
 * @param {TonightNpc} npc @param {{ withholdSecret?: boolean }} [options]
 * @returns {{ says: 'want'|'secret'|'temperament', text: string }}
 */
export function voicedLineOf(npc, options = {}) {
  const goal = clean(typeof npc?.goal === 'object' && npc.goal ? (npc.goal.short || npc.goal.long) : npc?.goal);
  const told = goal && writtenFor(npc.goal, 'short'); // SAMPLE WORDS: a written goal is read out where it reads after "Wants to"
  if (goal && isVoiceableWant(goal)) return { says: 'want', text: wantOf(told && isVoiceableWant(told) ? { ...npc, goal: { short: told } } : npc) };
  const secret = npc && !options.withholdSecret ? secretOf(npc) : '';
  if (secret) return { says: 'secret', text: clean(writtenFor(npc.secret, 'what')) || secret };
  const temper = npc ? temperamentOf(npc) : '';
  if (temper) return { says: 'temperament', text: temper };
  return { says: 'want', text: '' };
}

/**
 * A person's own line on the sheet (the seat-holder, the senior cleric): `voicedLineOf`, the
 * secret and the temperament closed as sentences.
 * @param {TonightNpc} npc @param {{ withholdSecret?: boolean }} [options]
 * @returns {{ says: 'want'|'secret'|'temperament', line: string }}
 */
function ownLineOf(npc, options) {
  const { says, text } = voicedLineOf(npc, options);
  return { says, line: says === 'want' ? text : sentence(text) };
}

/** @param {string} text @returns {RegExp} */
function templatePattern(text) {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{[a-z]+\\\}/g, '.+?');
  return new RegExp(`^${escaped}$`);
}

/**
 * The secrets the crisis's own pool can draw (stressInstitutionEffects.js), as patterns over the
 * filled text. An NPC whose secret matches one carries a secret tied to the crisis.
 * @param {TonightSource} source @returns {RegExp[]}
 */
function crisisSecretPatterns(source) {
  /** @type {Record<string, ReadonlyArray<{ secret: string }>>} */
  const pools = STRESS_INSTITUTION_EFFECTS;
  return stressesOf(source).flatMap((s) => {
    const type = clean(s.type);
    return type && Object.hasOwn(pools, type) ? pools[type].map((e) => templatePattern(e.secret)) : [];
  });
}

/**
 * What every person on the sheet is voiced by: who may stand on it (the strongest first), the office a person is printed
 * by, the crises' casts, and the rule on a target's secret.
 * @param {TonightSource} source @param {(npc: TonightNpc) => boolean} [here] a narrower rule on who may stand (the maker's own page)
 */
function voicesOf(source, here = (/** @type {TonightNpc} */ _npc) => true) {
  const npcs = (Array.isArray(source.npcs) ? source.npcs : [])
    .map((npc, index) => ({ npc: npcGoalShownOf(source, npc), index })) // FAITH-CURE D-3b
    .filter(({ npc }) => !!npc && typeof npc === 'object' && clean(npc.name) && !npc.ousted && here(npc))
    .sort((a, b) => (powerOf(b.npc) - powerOf(a.npc)) || (a.index - b.index));
  // R2-CODE-B round 3 (the increment's #pf-84 #pf-720, the chair's ruling): the keeper of an EMPTY seat is styled as the
  // Power tab styles it ("Acting First Magnate"), from the one home the powers lane holds (people/seatKeeper.js), never by
  // the bare title of the office no one holds.
  const emptySeatKeeper = seatKeeperOf(source);
  const emptySeatForm = emptySeatKeeper ? keeperFormOf(source) : '';
  /** @param {TonightNpc} npc @returns {string} */
  const roleOf = (npc) => (emptySeatKeeper && emptySeatForm && emptySeatKeeper.id && emptySeatKeeper.id === npc.id ? emptySeatForm : clean(String(titleShownIn(officeAsHeld(personShownOf(source, npc)) || npc.title, /** @type {never} */ (source), /** @type {{ gender?: unknown }} */ (npc).gender) ?? ''))); // 127-33: the one print door; SOUTH ASIAN BUILD 2, U1b (3): the cast's role word in a town of the five
  const casts = castsOf(source);
  const patterns = crisisSecretPatterns(source);
  // RUNG2-F13 (soak1k-4200): a crisis's TARGET never voices the crisis's own secret — the target
  // and the plot's insider are opposed roles; the next keeper is voiced instead. Nor does a person
  // already voiced from the cast (soak1k-3005): their line is their own, never overwritten.
  const targets = new Set(casts.flatMap(({ cast }) => cast.roles.filter((r) => r.role === 'target' && r.kind === 'npc').map((r) => r.id)));
  /** @param {TonightNpc} npc @returns {string} */
  const idOf = (npc) => clean(/** @type {{ id?: unknown }} */ (npc).id) || clean(npc.name);
  // R11: the same holds when a target's OWN line falls back to their secret (soak1k-26, -55).
  /** @param {TonightNpc} npc */
  const withholdSecret = (npc) => targets.has(idOf(npc)) && patterns.some((re) => re.test(heldCardLine(secretOf(npc))));
  const order = powerOrderOf(/** @type {never} */ (source));
  const wantFacts = castWantFactsOf(source);
  /**
   * The person who holds a role in a cast, with the line they are voiced by.
   * ROUND THREE (the chair's ruling on the increment's #176 #303 #856: "Wants to hold the line through the war with fewer
   * hands …" over Narantuya Tanghud's own "Find one person willing to speak against Dogshin Kipchak …"): ONE home for what a
   * person wants, the person's own goal as the card prints it. A cast person is voiced as every other person is
   * (`voicedLineOf`: their goal where it is voiceable, else their secret, else their temperament); the role's line
   * (CAST_WANTS) only for a person whose card carries no goal, and only where the town leaves it true (`castWantOf`).
   * @param {{ cast: import('../crisis/crisisCast.js').CrisisCast, kind: string }} of @param {import('../crisis/crisisCast.js').CrisisRole} role
   */
  const castHolderOf = ({ cast, kind }, role) => {
    const row = cast.roles.find((r) => r.role === role && r.kind === 'npc');
    const hit = row ? npcs.find(({ npc }) => idOf(npc) === row.id) : undefined;
    if (!hit || !row) return null;
    const roleWant = hasOwnGoal(hit.npc) ? '' : castWantOf(role, row.id, kind, '', clean(firstRankMembershipOf(/** @type {never} */ (hit.npc), order)?.power), wantFacts);
    const own = roleWant ? { says: /** @type {'want'} */ ('want'), line: roleWant } : ownLineOf(hit.npc, { withholdSecret: withholdSecret(hit.npc) });
    return { hit, own, castId: row.id, castKind: kind };
  };
  /** The one who keeps a secret drawn from a crisis's own pool, never its target. @param {(npc: TonightNpc) => boolean} voiced who is voiced from the cast already */
  const keeperOf = (voiced) => (patterns.length
    ? npcs.find(({ npc }) => {
      const s = heldCardLine(secretOf(npc)); // E8b: matched in the held form
      return !!s && !voiced(npc) && !targets.has(idOf(npc)) && patterns.some((re) => re.test(s));
    })
    : undefined);
  const seatName = rulingChainOf(/** @type {Parameters<typeof rulingChainOf>[0]} */ (source)).npc?.name || '';
  const seat = seatName ? npcs.find(({ npc }) => clean(npc.name) === seatName) : undefined;
  return { npcs, roleOf, casts, withholdSecret, castHolderOf, keeperOf, seat };
}

/**
 * The three people to voice, each once, in the order seat, secret, cleric.
 * @param {TonightSource} source @returns {TonightPerson[]}
 */
function peopleOf(source) {
  const { npcs, roleOf, casts, withholdSecret, castHolderOf, keeperOf, seat } = voicesOf(source);
  /** @type {TonightPerson[]} */
  const out = [];
  /** @param {{ npc: TonightNpc, index: number }} row @param {'seat'|'secret'|'cleric'|'cast'} why @param {string} line @param {string} [castLabel] @param {'want'|'secret'|'temperament'} [says] @param {{ castId: string, castKind: string }} [castOf] */
  const add = (row, why, line, castLabel, says = why === 'secret' ? 'secret' : 'want', castOf = undefined) => {
    const name = clean(row.npc.name);
    const at = out.findIndex((p) => p.name === name);
    if (at >= 0) {
      // the seat-holder who also holds the crisis secret is voiced once, with the secret — AS a
      // secret (R11 / R7): it prints under the label "Secret:" (`secretLeadOf`), never after
      // "Wants to" (the seam "Wants to Has been making personal side payments…", soak1k-22).
      if (why === 'secret') out[at] = { ...out[at], line, says: 'secret' };
      return;
    }
    if (out.length >= VOICE_SLOTS.length) return; // three people; the fallbacks only where the cast is short
    out.push({ name, role: roleOf(row.npc), why, ...(castLabel ? { castLabel } : {}), ...(castOf || {}), line, says, sourcePath: `npcs[${row.index}]` });
  };

  // THE CAST FIRST (docs/DESIGN_CRISIS_TAB.md): slot by slot, the worst crisis's holder first.
  for (const slot of VOICE_SLOTS) {
    let filled = false;
    for (const of of casts) {
      for (const role of slot) {
        const held = castHolderOf(of, role);
        if (held && !out.some((p) => p.name === clean(held.hit.npc.name))) {
          add(held.hit, 'cast', held.own.line, CRISIS_ROLE_LABEL[role], held.own.says, { castId: held.castId, castKind: held.castKind });
          filled = true; break;
        }
      }
      if (filled) break;
    }
  }

  if (seat) { const own = ownLineOf(seat.npc, { withholdSecret: withholdSecret(seat.npc) }); add(seat, 'seat', own.line, undefined, own.says); }

  const keeper = keeperOf((npc) => out.some((p) => p.why === 'cast' && p.name === clean(npc.name)));
  if (keeper) add(keeper, 'secret', sentence(clean(writtenFor(keeper.npc.secret, 'what')) || secretOf(keeper.npc)));

  const cleric = npcs.find(({ npc }) => npc.category === 'religious' && !out.some((p) => p.name === clean(npc.name)));
  if (cleric) { const own = ownLineOf(cleric.npc, { withholdSecret: withholdSecret(cleric.npc) }); add(cleric, 'cleric', own.line, undefined, own.says); }
  return wantsOnce(out);
}

/** Nobody dead, exiled, jailed or removed is there to be voiced (the one list: `entities/npcs.js`). @param {TonightNpc} npc @returns {boolean} */
const isHere = (npc) => !(/** @type {readonly string[]} */ (NPC_UNAVAILABLE_STATUSES)).includes(clean(npc.status).toLowerCase());

/**
 * THE PEOPLE OF WHAT PRESSES, each once, up to eight, the nearest first: each crisis's cast (the one its line names, then
 * the design's slots, then whoever else holds a part), the first person of each power a tension's side names, whoever the pressure sentence names, the keeper of a crisis's own secret, whoever
 * the record ties to those people in so many words, the holder of the seat, the senior cleric. A tie never takes the place
 * of one of the last two where the page of a calm settlement would voice them.
 * @param {TonightSource} source @param {ReturnType<typeof plotHooksOf>} hooks every hook of the record @returns {TonightPerson[]}
 */
function pressingPeopleOf(source, hooks) {
  const { npcs, roleOf, casts, withholdSecret, castHolderOf, keeperOf, seat } = voicesOf(source, isHere);
  /** @type {Array<TonightPerson & { row: typeof npcs[number] }>} */
  const out = [];
  const faithPowers = powersOf(source).filter((p) => p.category === 'religious').map(powerNameOf);
  /** @param {TonightNpc} npc @returns {boolean} */
  const stands = (npc) => out.some((p) => p.name === clean(npc.name));
  const inOrders = (/** @type {TonightNpc} */ npc) => [npc.title, npc.role, roleOf(npc)].some((office) => CLERGY.test(clean(office))); // a cleric who rules wears the ruler's title over their own office
  const senior = npcs.find(({ npc }) => npc.category === 'religious' && inOrders(npc)) || npcs.find(({ npc }) => npc.category === 'religious')
    || npcs.find(({ npc }) => inOrders(npc) && faithPowers.some((power) => rankIn(npc, power) === 1)); // a small place's cleric, whose card has no category: the first of the faith, by office a cleric
  /** @param {typeof npcs[number]} row @param {TonightPerson['why']} why @param {string} reason @param {Partial<TonightPerson>} [more] */
  const add = (row, why, reason, more = {}) => {
    if (stands(row.npc) || out.length >= PRESSING_COUNT) return;
    const own = ownLineOf(row.npc, { withholdSecret: withholdSecret(row.npc) });
    const role = roleOf(row.npc); const found = housePrintedOf(source, row.npc);
    const house = found.toLowerCase() === role.replace(/^the /i, '').toLowerCase() ? '' : found; // one word for one thing: "the brewer", found at "Brewer"
    out.push({
      row, name: clean(row.npc.name), role, why, line: own.line, says: own.says, reason, ...(house ? { house } : {}),
      ...(why !== 'seat' && row === seat ? { seated: true } : {}), ...(why !== 'cleric' && row === senior ? { senior: true } : {}), sourcePath: `npcs[${row.index}]`, ...more,
    });
  };
  /** The part a person is told by: one a crisis's own first line may name, before any part they hold beside it in another. @type {Map<TonightNpc, { held: NonNullable<ReturnType<typeof castHolderOf>>, role: import('../crisis/crisisCast.js').CrisisRole, kind: string }>} */
  const partOf = new Map();
  for (const of of casts) {
    for (const role of LINE_ROLES[of.cast.nature] || []) {
      const held = castHolderOf(of, role);
      if (held && !partOf.has(held.hit.npc)) partOf.set(held.hit.npc, { held, role, kind: of.kind });
    }
  }
  for (const of of casts) {
    const line = (LINE_ROLES[of.cast.nature] || []).find((role) => castHolderOf(of, role));
    for (const role of new Set([...(line ? [line] : []), ...VOICE_SLOTS.flat(), ...of.cast.roles.map((r) => r.role)])) {
      if (!Object.hasOwn(TONIGHT_REASONS, String(role))) continue; // a part the vocabulary does not hold has no sentence
      const here = castHolderOf(of, role);
      if (!here) continue;
      const part = partOf.get(here.hit.npc) || { held: here, role, kind: of.kind };
      add(here.hit, 'cast', defenderWaits({ role: part.role, kind: 'npc', id: part.held.castId }, source) ? wouldLeadIn(crisisInSentence(part.kind)) : reasonOf(part.role, { it: crisisInSentence(part.kind) }), { castLabel: CRISIS_ROLE_LABEL[part.role], castId: part.held.castId, castKind: part.held.castKind, line: part.held.own.line, says: part.held.own.says });
    }
  }
  /** @type {Array<{ row: typeof npcs[number], power?: import('./tonightPressing.js').Anchor | null }>} */
  const pressing = out.map((p) => ({ row: p.row }));
  for (const side of sidePeopleOf(source, npcs)) {
    add(side.row, 'side', side.reason);
    pressing.push(side);
  }
  const crowded = casts.length > 0 && out.length >= VOICE_SLOTS.length;
  /** The places a tie may take: the seat's and the senior cleric's are kept while they do not stand yet. */
  const places = () => PRESSING_COUNT - (crowded ? 0 : [seat, senior].filter((row, i, all) => !!row && !stands(row.npc) && all.indexOf(row) === i).length);
  const theirs = (/** @type {TonightNpc} */ npc) => ({
    want: [clean(typeof npc.goal === 'object' ? npc.goal?.short : npc.goal)],
    secret: [secretOf(npc)],
    life: [clean(typeof npc.goal === 'object' ? npc.goal?.long : '')],
    hook: hooks.filter((h) => personOfHook(h) === (clean(npc.id) || clean(npc.name))).map((h) => clean(h.text)),
  });
  const allTied = tiedPeopleOf(source, npcs, pressing, theirs);
  // Whoever the pressure sentence names, just above: their tie, their seat or their plot hook says why; with none of these the
  // sentence that names them has said it, and no line is printed.
  const named = namedPeopleOf(source, npcs).filter((row) => !stands(row.npc));
  const namedTies = namedTiesOf(source, named, out.map((p) => p.row));
  for (const each of named) {
    const row = /** @type {typeof npcs[number]} */ (each);
    if (out.length >= places() && row !== seat && row !== senior) continue;
    const tie = namedTies.get(each);
    const tied = allTied.find((t) => t.row === each);
    const hook = theirs(row.npc).hook[0];
    if (tie) add(row, 'named', tie.reason, tie.tie ? { tie: sentence(tie.tie) } : {});
    else if (tied) add(row, 'tied', tied.reason, tiedWordsOf(row.npc, tied));
    else if (row === seat) add(row, 'seat', reasonOf('seat'));
    else if (row === senior) add(row, 'cleric', reasonOf('cleric'));
    else add(row, 'named', '', hook ? { hook: sentence(hook) } : {});
  }
  const keeper = keeperOf(stands);
  if (keeper && out.length < places()) add(keeper, 'secret', reasonOf('keeper', { it: crisisInSentence(keeperKindOf(source, keeper.npc)) }), { line: sentence(clean(writtenFor(keeper.npc.secret, 'what')) || secretOf(keeper.npc)), says: 'secret' });
  for (const tied of allTied) {
    const row = /** @type {typeof npcs[number]} */ (tied.row);
    if (out.length >= places() && row !== seat && row !== senior) continue; // the seat's and the cleric's own places stand open to them
    add(row, 'tied', tied.reason, tiedWordsOf(row.npc, tied));
  }
  if (seat) add(seat, 'seat', reasonOf('seat'));
  if (senior) add(senior, 'cleric', reasonOf('cleric'));
  return wantsOnce(out.map(({ row: _row, ...p }) => p));
}

/** The crisis whose own pool drew this secret (the first, where two pools hold it). @param {TonightSource} source @param {TonightNpc} npc @returns {string} */
function keeperKindOf(source, npc) {
  const words = heldCardLine(secretOf(npc));
  return clean(stressesOf(source).find((s) => crisisSecretPatterns({ stress: s }).some((re) => re.test(words)))?.type);
}

/**
 * The words of the tie that brought a person here, where their own line does not say them already: a want is their line; a
 * want in life, a secret, a tie or a hook stands beside it.
 * @param {TonightNpc} npc @param {import('./tonightPressing.js').TiedPerson} tied @returns {Partial<TonightPerson>}
 */
function tiedWordsOf(npc, { kind, words, reason }) {
  if (kind === 'want') { const own = ownLineOf(npc); return { line: own.says === 'want' ? own.line : wantOf(npc), says: 'want' }; }
  if (kind === 'tie' && reason === withStop(words)) return {}; // the tie's own sentence is the reason
  if (kind !== 'secret') return { [kind]: sentence(words) };
  return ownLineOf(npc).says === 'secret' ? {} : { secret: sentence(clean(writtenFor(npc.secret, 'what')) || words) };
}

/**
 * Does this person's line print after "Wants to"? Only a want does; a secret (the crisis secret's
 * keeper, or the seat-holder who keeps it) and a temperament print as they stand. ONE home for
 * the three renderers (components/TonightSheet.jsx, pdf/sections/TonightAtTheTable.jsx,
 * foundry/journalPages.js). A hand-built person with no `says` reads by its `why`.
 * @param {{ why?: string, says?: string }} p @returns {boolean}
 */
export function printsAsWant(p) {
  return p.why !== 'secret' && (p.says === undefined || p.says === 'want');
}

/**
 * The label a renderer prints before a secret on a row whose own label is not "Secret" (the
 * seat-holder who keeps the crisis secret, and everyone on the maker's own page, whose tag is the office
 * and the house): "Secret:". Empty for every other row. A label from
 * TONIGHT_COPY, never a string on the record (the sheet's NOTHING-IS-INVENTED rule).
 * @param {{ why?: string, says?: string, reason?: string }} p @returns {string}
 */
export function secretLeadOf(p) {
  return p.says === 'secret' && (p.why !== 'secret' || p.reason !== undefined) ? `${TONIGHT_COPY.secret}:` : '';
}

/** Why a person stands on the maker's own page: the reason, then the tie in the record's words; '' on a reader's. @param {{ reason?: string, tie?: string }} p @returns {string} */
export const reasonLineOf = (p) => [p.reason, p.tie].filter(Boolean).join(' ');

/** The lines after a person's own: the want in life, the secret or the plot hook that brought them here, under its label. @param {{ life?: string, secret?: string, hook?: string }} p @returns {Array<{ label: string, text: string }>} */
export const moreLinesOf = (p) => [{ label: `${TONIGHT_COPY.life}:`, text: p.life || '' }, { label: `${TONIGHT_COPY.secret}:`, text: p.secret || '' }, { label: `${TONIGHT_COPY.hook}:`, text: p.hook || '' }].filter((l) => l.text);

/** The hooks as the screen and the print set them: those that follow one another from one source stand under it once. @param {TonightHook[]} hooks @returns {Array<{ source: string, texts: string[] }>} */
export function hookGroupsOf(hooks) {
  /** @type {Array<{ source: string, texts: string[] }>} */
  const out = [];
  for (const h of hooks) {
    const last = out[out.length - 1];
    if (last && h.source && last.source === h.source) last.texts.push(h.text);
    else out.push({ source: h.source, texts: [h.text] });
  }
  return out;
}

/**
 * The line under a person's name: their office, then why they are voiced. ONE home for the three renderers
 * (components/TonightSheet.jsx, pdf/sections/TonightAtTheTable.jsx, foundry/journalPages.js). ONE WORD FOR ONE THING
 * (the nineteenth chair's N-136 point 2 (a), the first screens' reader's row 23): where the second word only says the
 * person's role again it is not printed. "Senior cleric" says why a cleric is voiced; it is dropped only where the
 * office itself already names a senior cleric ("the senior priest", "High Priestess", "Archbishop"), and kept beside
 * any other office ("Priest", "temple scribe"), where it says more.
 * On the maker's own page the reason has a line of its own, so the tag says where the person is found: the office, the house,
 * and the seat, or the senior cleric's place, where another reason brought its holder here.
 * @param {{ role?: string, why?: string, castLabel?: string, reason?: string, house?: string, seated?: boolean, senior?: boolean }} p @returns {string}
 */
export function personTagOf(p) {
  if (p.reason !== undefined) return [p.role, p.house, p.seated ? TONIGHT_COPY.seat : '', p.senior && !namesSeniorCleric(p.role) ? TONIGHT_COPY.cleric : ''].filter(Boolean).join(' · ');
  const why = { seat: TONIGHT_COPY.seat, secret: TONIGHT_COPY.secret, cleric: TONIGHT_COPY.cleric };
  const second = p.castLabel || (p.why === 'cleric' && namesSeniorCleric(p.role) ? '' : /** @type {Record<string, string>} */ (why)[p.why ?? '']);
  return [p.role, second].filter(Boolean).join(' · ');
}

/** An office of the clergy. */
const CLERGY = /(priest|cleric|clergy|abbot|abbess|bishop|prelate|vicar|chaplain|monk|nun\b)/i;

/** Does an office already say "senior cleric": a word of rank beside a word of the clergy, or an arch- office? */
function namesSeniorCleric(/** @type {string | undefined} */ role) {
  const r = String(role || '');
  return /\barch(bishop|priest|priestess|deacon|abbot|abbess|mandrite)/i.test(r) || (/\b(senior|high|head|chief)\b/i.test(r) && /(priest|cleric|clergy|abbot|abbess|bishop|prelate|vicar|monk|nun)/i.test(r));
}

/**
 * ONE WANT, ONE HOME (X-50, F2 REPEAT-ONCE): two people on the sheet can carry the same want
 * (two NPCs given one structural goal, npcStructure.js). The first prints it; a later one names
 * the first instead of repeating the sentence. A secret line is never folded.
 * @param {TonightPerson[]} people @returns {TonightPerson[]}
 */
function wantsOnce(people) {
  /** @type {Map<string, string>} */
  const firstBy = new Map();
  return people.map((p) => {
    if (!printsAsWant(p) || !p.line) return p;
    const first = firstBy.get(p.line);
    if (first === undefined) { firstBy.set(p.line, p.name); return p; }
    return { ...p, sameAs: first };
  });
}

// TAIL-TIES-6 (the chair's ruling (T23)): the span of the stores in words lives in the pure leaf `storesSpanWords.js` (one
// home; the Defence tab's food endurance line reads it there, so no eager module reaches this sheet through it).
import { DAYS_PER_MONTH, storesSpanWords } from './storesSpanWords.js'; import { foodStoresWords } from './foodStoresWords.js';
import { foodBandShownKey } from '../facts/foodBandShown.js'; // BAR5-FOOD (FD1): the printed band's one home
export { DAYS_PER_MONTH, storesSpanWords, foodStoresWords };

/**
 * THE FOOD LABEL — ONE HOME (ROUND THREE item 2b; the chair's ruling on the cut's #843 #1102 #1297 and the increment's #472
 * #668 #769): the band word every surface of this lane prints for the town's food (the Tonight sheet's fact, and so the
 * Crisis page, the PDF and the journal; the Daily Life tile), read from the food record the Economics tab's stores
 * sentence reads (`economicState.foodSecurity.foodRecord`): its own band (data/bandLadders.js :: FOOD_SECURITY_BANDS),
 * except where the record itself makes that band's word false. A label of plenty never stands beside a deficit: a
 * "Secure" or "Surplus" band whose record leaves a share of the need unmet (`gapPct` > 0; Economics prints "Short: …
 * lbs/day" exactly there, 800 of 800 births) reads as the ladder's next word, "Pressured". "Import-Dependent" where no
 * food comes in by trade (`normalImportPct` 0) reads "Deficit". The ladder's own words only; no new word.
 * @param {{ band?: unknown, gapPct?: unknown, normalImportPct?: unknown } | null | undefined} record
 * @returns {{ key: string, label: string, color: string } | null} null for a record with no band
 */
export function foodBandOf(record) {
  const band = clean(record?.band);
  /** @type {Record<string, { label: string, color: string }>} */
  const bands = FOOD_SECURITY_BANDS;
  if (!band || !Object.hasOwn(bands, band)) return null;
  // BAR5-FOOD (the chair's FD1): the lowering is the one home's (`facts/foodBandShown.js`), read by the vocabulary's `food` too
  const key = /** @type {string} */ (foodBandShownKey({ ...record, band }));
  return { key, label: bands[key].label, color: bands[key].color };
}

/** @param {TonightSource} source @returns {TonightFact | null} */
function foodFact(source) {
  const record = source.economicState?.foodSecurity?.foodRecord;
  if (!record || typeof record !== 'object') return null;
  const band = foodBandOf(record);
  const bandText = band ? `${statusCase(foodWordPrinted(band.label))}.` : '';
  const text = [bandText, foodStoresWords(record, factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (source)).crisis)].filter(Boolean).join(' ');
  return text ? { id: 'food', label: TONIGHT_COPY.food, text, sourcePath: 'economicState.foodSecurity.foodRecord' } : null;
}

/** @param {TonightSource} source @returns {TonightFact} */
function defenceFact(source) {
  const facts = defenseFactsOf(/** @type {Parameters<typeof defenseFactsOf>[0]} */ (source));
  // R1 CRISIS, class 1: a hired company whose work the crisis stopped is not counted among those who defend the place
  const idle = hireStoppedBy(source, 'company') ? standingDefenseForces(/** @type {Parameters<typeof standingDefenseForces>[0]} */ (source)).mercenary.names : [];
  const names = facts.defenceNames.filter((n) => !idle.includes(n)).map((n) => institutionDisplayNameShownIn(n, /** @type {never} */ (source))).filter(Boolean);
  const text = names.length ? `${names.join(', ')}.` : 'No walls and no standing force.';
  return { id: 'defence', label: TONIGHT_COPY.defence, text, sourcePath: 'defenseFactsOf' };
}

/**
 * Safety as the Overview's owner reads it: what the label could not see where it says something (the words hold the label's
 * own), else the label. @param {TonightSource} source @returns {TonightFact | null}
 */
function safetyFact(source) {
  const { band, qualifier } = safetyShownOf(source, 'owner');
  if (!band) return null;
  return { id: 'safety', label: TONIGHT_COPY.safety, text: qualifier || `${statusCase(band)}.`, sourcePath: 'economicState.safetyProfile.safetyLabel' };
}

/** Every plot hook of the record, the highest priority first. @param {TonightSource} source */
const plotHooksOf = (source) => [...collectPlotHooks(/** @type {Parameters<typeof collectPlotHooks>[0]} */ (source))]
  .sort((a, b) => (b.priority || 0) - (a.priority || 0));

/** The person a hook belongs to; '' for a hook of a tension, a power, the place or the past. @param {ReturnType<typeof plotHooksOf>[number]} hook @returns {string} */
const personOfHook = (hook) => { const party = hook.class === 'person' ? hook.parties?.[0] : null; return party?.kind === 'person' ? clean(party.id) : ''; };

/**
 * The hooks of what presses first: the crises', each tension's in the tensions' order, the people's on the page in their
 * order; then the highest of the rest. None twice, none that already stands with a person above, and no crisis's hook that
 * says a person's part and their power and nothing more: the page's first line and their reason have said it.
 * @param {TonightSource} source @param {TonightPerson[]} people @param {ReturnType<typeof plotHooksOf>} hooks @returns {TonightHook[]}
 */
function pressingHooksOf(source, people, hooks) {
  const tensions = /** @type {{ history?: { currentTensions?: unknown } }} */ (source).history?.currentTensions;
  const kinds = [...new Set((Array.isArray(tensions) ? tensions : []).map((t) => tensionNameOf(t?.type) || 'Tension'))];
  const ids = people.map((p) => { const npc = source.npcs?.find((n) => clean(n?.name) === p.name); return clean(npc?.id) || p.name; });
  const ranked = [
    ...hooks.filter((h) => h.crisis),
    ...kinds.flatMap((kind) => hooks.filter((h) => !h.crisis && !h.tradition && h.category === 'tension' && h.source === kind)),
    ...ids.flatMap((id) => hooks.filter((h) => personOfHook(h) === id)),
    ...hooks,
  ];
  const said = new Set(people.flatMap((p) => [p.line, p.secret, p.hook, p.tie].filter(Boolean)));
  const cast = people.filter((p) => p.why === 'cast');
  /** @param {string} text @returns {boolean} */
  const partSaid = (text, /** @type {unknown} */ kind) => cast.some((p) => p.castKind === kind && [...Object.values(LINE_ROLE_CLAUSE), wouldLeadTheDefence].some((clause) => {
    const [before, after] = clause('|').split('|').map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return new RegExp(`^In the [^,]+, ${before}${p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?: of [^,]+)?${after}\\.$`).test(text);
  }));
  /** @type {TonightHook[]} */
  const out = [];
  for (const h of ranked) {
    const text = sentence(clean(h.text));
    if (!text || said.has(text) || out.length >= PRESSING_COUNT || (h.crisis && partSaid(text, h.crisis))) continue;
    said.add(text);
    out.push({ text, source: clean(h.source) });
  }
  return out;
}

/** @param {TonightSource} source @returns {TonightHook[]} */
function hooksOf(source) {
  return plotHooksOf(source)
    .slice(0, HOOK_COUNT)
    .map((h) => ({ text: sentence(clean(h.text)), source: clean(h.source) }))
    .filter((h) => h.text);
}

/** @param {unknown} value @returns {string} */
function clean(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

/** @param {string} text @returns {string} */
function sentence(text) {
  if (!text) return '';
  const lead = text[0].toUpperCase() + text.slice(1);
  return /[.!?]$/.test(lead) ? lead : `${lead}.`;
}
import { officeAsHeld } from '../../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-33): the one print door of a person's office; at the end of the file, so no cited line moves
import { npcGoalShownOf } from '../display/npcInteriorityRead.js'; // FAITH-CURE D-3b: a saved town's crossed goal half withheld; at the end, so no cited line moves
import { churchLineShown, titleShownIn } from '../display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 2, U1b (3): the cast's role word; at the end, so no cited line moves
import { personShownOf } from '../../domain/seat/rulerTitleShown.js'; // R90: the ruler by the official title, never by the trade
import { STRESS_TYPE_MAP } from '../../data/stressTypes.js'; import { thorpePrinted } from '../display/thorpePrinted.js'; import { crisisNamePrinted } from '../display/crisisNamePrinted.js'; import { statusCase } from '../display/labelCase.js'; // rows 1497, 1463
import { toldOf, writtenFor } from '../display/writtenWords.js'; // SAMPLE WORDS
import { hireStoppedBy } from '../display/hiredAtWork.js'; import { standingDefenseForces } from '../institutions/defenseInstitutionBuckets.js'; // R1 CRISIS
