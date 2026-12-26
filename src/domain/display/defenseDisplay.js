/**
 * defenseDisplay — shared derivations for the Defense + Economics surfaces:
 * criminal-operation notes, criminal-structure classification, and supporting
 * capabilities. Single source consumed by BOTH the web tabs (DefenseTab,
 * EconomicsTab) and the PDF viewModel, so the printed dossier shows the same
 * full picture as the screen instead of a sparser subset.
 *
 * Pure functions of the settlement — no rendering, no side effects. Colors are
 * returned as hex object-values (not inline JSX style literals), which the
 * no-raw-color lint permits; PDF consumers feed them to react-pdf style props
 * as variables.
 */

import { foodShareCounts } from '../facts/foodGap.js';
import { choiceShown } from './outlookShown.js';
import { organizedShown } from './defenceWordsShown.js';
import { buildThreatAssessment, disasterReadinessScore, healerSubject, moneyShortShown, sickHouseWord } from './threatAssessment.js';
import { HELD_GRAIN_WORDS, defenseFactsOf, foodEnduranceOf } from '../defense/defenseFacts.js';
import { scoreBand, scoreColor, SCORE_BAND_CUTS } from './defenseScoreBands.js';
import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import { magicWorksAt } from '../worldPulse/magicWorksAt.js';
import { magicPractitioners } from '../magicReliance.js'; import { wardersNamed } from '../magicAtHand.js';
import { magicServiceMade, magicSpokenOfHere } from './magicProvisionShown.js';
import { crimeSignalOf, criminalSeatsNotGoverning } from '../crimeSignal.js';
import { criminalStructureKeyOf, ringHousesOf, runningCriminalChains } from '../facts/criminalStructureKey.js';

// The active-military-status POSTURE per stress type. This DISPLAY text lives in
// this lazy display module — NOT in data/stressTypes.js, which sits in the eager
// first-paint `data` chunk (the constitutional closure ratchet forbids growing it,
// prior art: galleryMapsFilters.js). The COLOUR stays single-sourced from the
// producer (each stress type's own `colour`). The two walkers below pin this map
// to the producer's exact stress vocabulary so it can never fall behind again.
/** @type {Readonly<Record<string, string>>} */
const MILITARY_POSTURE = Object.freeze({
  under_siege:           'ACTIVE SIEGE',
  famine:                'INTERNAL PRESSURE',
  occupied:              'UNDER OCCUPATION',
  politically_fractured: 'COMMAND SPLIT',
  indebted:              'UNDER TRIBUTE',
  recently_betrayed:     'SECURITY COMPROMISED',
  infiltrated:           'INFILTRATION ACTIVE',
  plague_onset:          'QUARANTINE ACTIVE',
  succession_void:       'SUCCESSION CONTESTED',
  monster_pressure:      'BEAST PRESSURE',
  insurgency:            'INSURGENCY ACTIVE',
  religious_conversion:  'RELIGIOUS UPHEAVAL',
  slave_revolt:          'REVOLT ACTIVE',
  wartime:               'WAR FOOTING',
  mass_migration:        'MIGRATION SURGE',
});

/**
 * The ACTIVE-MILITARY-STATUS stress set (pdf-4) — the single source of truth for
 * which stressor types raise a military-status callout, and the posture + colour
 * shown for each. Consumed by BOTH the web DefenseTab and the PDF defenseSlice so
 * the printed dossier and the screen can never drift.
 *
 * Cycle-3 H3: this used to be a hand-maintained literal covering only 6 of the 15
 * stress types the generator emits, so a settlement under insurgency/slave_revolt/
 * wartime/monster_pressure/mass_migration/religious_conversion/indebted/
 * succession_void/infiltrated raised NO callout. It is now DERIVED over the
 * producer table (data/stressTypes.js STRESS_TYPE_MAP) — one entry per registered
 * stress type, colour from the producer, posture from MILITARY_POSTURE above — so
 * it covers EVERY type. The vocabularyTotality walker
 * (tests/lint/vocabularyTotality.walker.test.js) pins the key-set correspondence
 * and non-empty postures; the stress-type registration walker asserts full
 * coverage. Keyed by the stressor TYPE the engine emits (not an icon/key sentinel).
 * @type {Readonly<Record<string, { posture: string, colour: string }>>}
 */
export const DEFENSE_STRESS_STATUS = Object.freeze(
  Object.fromEntries(
    Object.entries(STRESS_TYPE_MAP).map(([type, data]) => [
      type,
      { posture: MILITARY_POSTURE[type], colour: data.colour },
    ]),
  ),
);

/**
 * The crisis's one name, as the page, its print and the journal say it over the Defence box (sheet 10, row 1116). The
 * posture above stays the key the drawn prose's pools are named by.
 * @param {unknown} type @returns {string}
 */
export const crisisNameShown = (type) => /** @type {Record<string, { label?: string }>} */ (STRESS_TYPE_MAP)[String(type)]?.label || '';

/**
 * One named force entry from defenseProfile.institutions.
 * @typedef {{ name?: string, desc?: string, source?: string }} ForceEntry
 */

/**
 * The (legacy, generator-shaped) settlement slice these display derivations
 * read. Structural — NOT the canonical schema shape (defenseProfile /
 * economicState live outside CanonicalSettlement today).
 * @typedef {Object} DefenseDisplaySettlement
 * @property {Array<{ name?: string }>} [institutions]
 * @property {{ scores?: Record<string, number>, economicGates?: Record<string, number>, institutions?: Record<string, ForceEntry[]> }} [defenseProfile]
 * @property {{ compound?: { inst?: Record<string, boolean> }, foodSecurity?: { resilienceScore?: number, stockpile?: { blockaded?: unknown, blockadeBypass?: string | null } | null }, safetyProfile?: { guardEffectivenessDesc?: unknown, criminalInstitutions?: unknown[] }, activeChains?: Array<{ needKey?: unknown, status?: unknown, chainId?: unknown } | null> }} [economicState]
 * @property {{ tradeRouteAccess?: string }} [config]
 * @property {Array<{ reason?: unknown, severity?: unknown }>} [structuralViolations]
 * @property {{ factions?: Array<{ category?: unknown } | null | undefined> }} [powerStructure] the roster `deriveCriminalStructure` reads for a criminal faction
 * @property {unknown} [_seed] the record's seed — the ring note's vantage picker reads it (`withRingVantage`, SW-B5)
 */

const DEFENSE_VULNERABILITY_RE = /fort|milit|wall|garrison|defen[cs]e|guard|structural|survival/i;
/** The findings that are of the place's defence, by the kind of the finding (`generators/structuralValidator.js`). */
const DEFENCE_FINDINGS = Object.freeze(['survival_crisis', 'structural_gap']);
/** The findings that are of a house's size, its trade or its neighbours, whatever words tell them. */
const OTHER_FINDINGS = Object.freeze(['tier_violation', 'out_of_tier', 'dependency_violation', 'exclusion_violation', 'exclusivity_violation', 'exclusivity_conflict', 'access_violation', 'context_warning',
  'resource_access_violation', 'isolation_violation', 'subsistence_economy', 'subsistence_struggle', 'suggestion']);
/** The works that are no defence without another: a gate with no wall, an inner fortress with nothing before it. */
const WORKS_THAT_LEAN = Object.freeze(['Gates (if walled)', 'Citadel']);
/**
 * Whether a finding is a weakness of the place's defence (round 2 of 2026-12-25, again-place.md class 8): by its kind and its house, never
 * by a word in its text. What a house is too large for, or grows out of, is no weakness. A row of no kind the generator knows is read by its words.
 * @param {{ type?: unknown, institution?: unknown, reason?: unknown }} row @returns {boolean}
 */
const isDefenceFinding = (row) => {
  const kind = String(row.type ?? '');
  if (!OTHER_FINDINGS.includes(kind)) return DEFENCE_FINDINGS.includes(kind) || DEFENSE_VULNERABILITY_RE.test(String(row.reason));
  return kind === 'dependency_violation' && WORKS_THAT_LEAN.includes(String(row.institution));
};

/**
 * The guard assessment is authored by the safety-profile generator and is the
 * same prose the Defense screen already presents. Keep the derivation here so
 * every export surface reads the real producer instead of speculative root or
 * defenseProfile aliases.
 *
 * @param {DefenseDisplaySettlement | null | undefined} settlement
 * @param {{ audience?: 'owner' | 'reader', shipped?: boolean }} [options] S-D-Y1-e: the page's audience (a DM's own words, `display/ownWords.js`); `shipped`: a reader's copy, which prints the save's finished sentence
 * @returns {string | null}
 */
export function deriveGuardAssessment(settlement, options = {}) { // S-D-Y1-e: `options.audience`, the page's (a DM's own words by `display/ownWords.js`)
  const value = settlement?.economicState?.safetyProfile?.guardEffectivenessDesc;
  return typeof value === 'string' && value.trim() ? guardLineAsPrinted(value.trim(), settlement, options.audience, options.shipped) : null; // BAR5-SAFETY: below
}

/**
 * First-survey defense vulnerabilities are the defense-related subset of the
 * structural validator's root receipt. Preserve each receipt row for screen
 * severity styling; export view models can project its `reason` to prose.
 *
 * @param {DefenseDisplaySettlement | null | undefined} settlement
 * @returns {Array<{ reason?: unknown, severity?: unknown }>}
 */
export function deriveDefenseVulnerabilities(settlement) {
  const rows = Array.isArray(settlement?.structuralViolations)
    ? settlement.structuralViolations
    : [];
  return rows.filter((row) => (
    typeof row?.reason === 'string'
    && isDefenceFinding(row)
  )).map((found) => { // BAR6-CRIME (6d-paid, C203044): "forces are present and paid" reads the force that keeps order
    const row = found.severity === 'by_design' ? /** @type {{ reason?: unknown, severity?: unknown }} */ (choiceShown(found)) : found; // sheet 10, row 1139
    const reason = fundingReasonAsPrinted(String(row.reason), settlement);
    return reason === row.reason ? row : { ...row, reason };
  });
}

// scoreColor + scoreBand moved to display/defenseScoreBands.js (R-5b item #20)
// so OverviewTab / SummaryTab can read the SAME ladder without importing this
// module (and its threatAssessment dependency) into their chunks.

/**
 * Per-criminal-operation enforcement note (Defense-tab voice), keyed off the
 * institution name.
 *
 * @param {string | null | undefined} name
 * @returns {string}
 */
export function criminalOpNote(name) {
  const n = String(name || '').toLowerCase();
  if (n.includes("thieves' guild") || n.includes('thieves guild'))
    return 'Chance thieves leave alone whoever pays it, and it has a hand in a good deal else.';
  if (n.includes('black market'))
    return 'It sells smuggled and stolen goods, and services that have no licence, and takes trade from the honest merchants.';
  if (n.includes('smuggling')) // presumes no bribed official, by the ring notes' law below (W2-A-LEAVES-2): most towns with this house hold none
    return 'It moves goods past customs and guild charters, with false papers and any official it can bribe.';
  if (n.includes('front business'))
    return 'Honest-looking houses that clean criminal money and hide what goes on behind them.';
  // BAR6-CRIME (LAW 5 widened, office): "the law", not "the watch": a gang house stands where no watch does
  if (n.includes('gang') || n.includes('street'))
    return 'Some streets are held by violence, and the businesses on them pay to be left alone.';
  if (n.includes('gambling'))
    return 'Gambling without a licence. The takings feed the wider criminal network, and the debts drive people to crime.';
  if (n.includes('underground'))
    return 'A second economy below street level, where the law rarely reaches.';
  if (n.includes('assassin'))
    return 'Professional killers for hire, and the politics here gives them work.';
  if (n.includes('fence'))
    return 'Buys stolen goods and sells them on as honest stock.';
  // TAIL-DEFECON-D (READ-ALL #B02441, 132 towns): the safety profile lists a Red light district as an operation; the house
  // is the town's pleasure quarter (Entertainment), not a criminal hold, and the note says what the house is.
  if (n.includes('red light'))
    return 'A quarter given over to pleasure, some of it barely legal.';
  return 'A criminal operation with a hold on part of the place or its trade.';
}

// `criminalOpEcon` LIVED HERE and was a passenger: this module never called it, while the
// economics tab imported it and nothing else from here — dragging 19.6 KB plus
// threatAssessment into that chunk for an eight-line string map. It is a CLASSIFIER, not a
// display concern, and now lives in `domain/criminalOpRole.js` as a pure leaf.

const CRIM_STRUCTURE_DATA = Object.freeze({
  organized: {
    key: 'organized', label: 'Organized', color: '#8b1a1a', bg: '#fdf4f4',
    note: 'One criminal ring decides what crime is allowed here. Its rules are predictable and it can be bargained with; it puts down random violence because that brings the law, and it lives on protection money and on any official it can buy.',
  },
  'semi-organized': {
    key: 'semi-organized', label: 'Loosely organized', color: '#8a3010', bg: '#fdf0e8',
    note: 'The criminals are organized enough to hold routes and streets, but nobody rules them all. Gangs may be at odds, so what they do is harder to foresee than under one guild.',
  },
  diffuse: {
    key: 'diffuse', label: 'Scattered', color: '#7a5010', bg: '#faf8e0',
    note: 'Thieves, fences and bandits each work for themselves; there is no boss to threaten or to bribe, which makes them harder to stamp out.',
  },
});

/**
 * Classify the settlement's criminal structure from its institution names.
 * Returns { key, label, color, bg, note } or null when there is no organized
 * criminal infrastructure.
 *
 * @param {DefenseDisplaySettlement | null | undefined} settlement
 * @returns {{ key: string, label: string, color: string, bg: string, note: string } | null}
 */
export function deriveCriminalStructure(settlement) {
  const r = settlement || {};
  const key = criminalStructureKeyOf(r); // TAIL-TIES-9 (T28): the key's ladder (and its reasons) lives in the crime fact's leaf
  return key ? ringNoteUnderStreetFighting(diffuseUnderCoordinatedWave(ringNoteAsTheLawStands(headedPowerAmongRivals(ringNoteAmongRivalGangs(ringWithoutSeat(withRingVantage(CRIM_STRUCTURE_DATA[key], r), r), r), r), r), r), r) : null; // TAIL-DEFECON-D: no ring the record names; BAR3-DEFECON-2 (T28b): nor one ring among rival gangs
}

export { runningCriminalChains } from '../facts/criminalStructureKey.js'; // TAIL-TIES-9 (T28): moved verbatim to the crime fact's leaf

/**
 * DOES THE BLOCK LIST CRIME (RUNG-2 LANDING phase D, R-D2; F9's law extended)? The Defense
 * block's own lists: the operations (`safetyProfile.criminalInstitutions`), the running criminal
 * supply chains (`runningCriminalChains`) — F9's two — and the block's "Active crime patterns"
 * (`safetyProfile.crimeTypes`), which a crisis fills with its own operations (a religious
 * conversion's religious fraud and informant networks, soak1k-1801). The denial that nothing
 * criminal is organised here (DS-DEF-4's `structure null` pool, the tab's static line) prints only
 * where this is false: beside a listed pattern it is the contradiction F9 cured for the operations.
 * A pattern whose own text denies organisation (`patternDeniesOrganisation`, phase E) lists no
 * crime the denial contradicts, so it is not counted (R-E1).
 * @param {DefenseDisplaySettlement | null | undefined} settlement
 * @returns {boolean}
 */
export function blockListsCrime(settlement) {
  const sp = /** @type {{ crimeTypes?: unknown[], criminalInstitutions?: unknown[] } | undefined} */ (settlement?.economicState?.safetyProfile);
  return (sp?.criminalInstitutions || []).length > 0
    || (sp?.crimeTypes || []).some((pattern) => !patternDeniesOrganisation(pattern))
    || runningCriminalChains(settlement).length > 0;
}

/**
 * A CRIME PATTERN WHOSE OWN TEXT DENIES ORGANISATION (RUNG-2 LANDING phase E, R-E1). The denial
 * ("No criminal infrastructure has been identified") means no ORGANISED structure; beside such a
 * pattern it is true, and phase D's silence there (soak1k-362, -452, -572, -686, -740, -800,
 * -848, -884: "Background crime" alone) hid a true sentence. The pattern catalogue
 * (`generators/safetyProfile.js`, its crime types and every stress addition), read whole, holds
 * two texts that deny organisation in their own words, matched here by those words:
 *   - "Background crime": "… No single dominant organisation: just the steady pressure …";
 *   - "Survival crime" where no network exists: "Theft driven by economic desperation rather than
 *     organization. No criminal infrastructure: …" (beside a network the same type prints the
 *     desperation-theft line, which denies nothing, so the TEXT decides, not the type).
 * Every other pattern (a crisis's fraud, networks, black markets; lawlessness; smuggling) is crime
 * the denial would contradict.
 */
export const PATTERN_DENIES_ORGANISATION = /No single dominant organi[sz]ation|No criminal infrastructure:/;

/**
 * @param {unknown} pattern one `safetyProfile.crimeTypes` entry, `{ type, desc }`
 * @returns {boolean}
 */
export function patternDeniesOrganisation(pattern) {
  const desc = /** @type {{ desc?: unknown } | null | undefined} */ (pattern)?.desc;
  return typeof desc === 'string' && PATTERN_DENIES_ORGANISATION.test(desc);
}

/** The Arcane Support row's note where no practitioner stands, and its twin where a magical service is made (BAR2-LABELS C1229). */
export const ARCANE_NONE = 'Nobody here works arcane magic, so nobody can ward the place, detect magic or counter a spell.';
export const ARCANE_NONE_WITH_SERVICE = 'Nobody who works magic stands with the defence, so nobody can ward the place, detect magic or counter a spell.';

/**
 * THE ONE READER OF THE ARCANE SUPPORT ROW BY ITS LABEL (JOIN-1, the fifteenth chair's ruling (a) of 2026-12-05): the row
 * `deriveSupportingCapabilities` builds below is found by this predicate and by nothing else, here (the row withheld where
 * magic does not work) and in the PDF's Defense head (`pdf/lib/headlines.js :: defenseHeadline`, AR-23: the magic clause
 * only where this row says Present), so the head and the row cannot part.
 * @param {{ label?: unknown } | null | undefined} cap @returns {boolean}
 */
export const isArcaneSupportRow = (cap) => cap?.label === 'Arcane Support';

/**
 * The first two who practise, joined by "and" (sheet 10, row 1111). A second HOUSE whose name is written with one
 * capital ("Teleportation circle") takes a small one inside the sentence; a person's name stays as written.
 * @param {string[]} names @param {DefenseDisplaySettlement} settlement @returns {string}
 */
function twoPractitioners(names, settlement) {
  const [first, second] = names;
  if (!second) return first || '';
  const house = (settlement.institutions || []).some((i) => i?.name === second) && /^[A-Z][a-z'\u2019]*( [a-z(]|$)/.test(second);
  return `${first} and ${house ? second.charAt(0).toLowerCase() + second.slice(1) : second}`;
}

/**
 * Supporting-capabilities cards (economic backing, arcane support, legal, medical,
 * logistics, and naval when coastal). Computed from defense scores + institution
 * presence flags (economicState.compound.inst). Returns an array of
 * { label, status, color, score|null, note }.
 *
 * @param {DefenseDisplaySettlement | null | undefined} settlement
 * @returns {Array<{ label: string, status: string, color: string, score: number | null, note: string }>}
 */
export function deriveSupportingCapabilities(settlement) {
  const r = settlement || {};
  const d = r.defenseProfile || {};
  const scores = d.scores || {};
  const f = r.economicState?.compound?.inst || {};
  const econScore = Math.round(scores.economic || 0);
  // ⛔ T2-24 (UX consolidation 2026-10-30, red-first): IN A WORLD WHERE MAGIC DOES NOT
  // FUNCTION THERE IS NO ARCANE PROVISION TO HAVE. `hasMagicInst` is a roster regex, and an
  // alchemist matches it, so 84 of the 250 no-magic worlds in the corrected sample read
  // "Arcane Support: Present ... Detection, wards, counterspell." beside a Magic tab saying
  // magic does not function. The dial is asked of the estate's one accessor (wrapped as
  // `{ settlement }`, the call shape every caller uses; see defenseStateProse.js).
  //
  // ⛔ ONE PRACTITIONER CENSUS (lane DEFENSE-2, 2026-11-03, lane MAGIC's request). Presence is
  // `magicReliance.js :: magicPractitioners`, the census the Magic tab's reading counts: houses the
  // catalogue says practise, and people whose role says they practise (a Hedge Witch counts). The
  // roster regex `hasMagicInst` printed "No arcane practitioners on the rolls" in a village the
  // Magic tab read as integral. The row itself is dropped where magic does not work, by the same
  // predicate the dossier's gate (`dossierViewModel.js :: magicRowsGated`) asks, `magicWorksAt`.
  // The gate is not imported: dossierViewModel's closure would add ~826 KB to the Defense desk's,
  // past ARCH §5.3's refusal precedent; lifting the gate into a light leaf is a request.
  const practitioners = magicPractitioners(
    /** @type {import('../magicReliance.js').MagicRelianceSource} */ (/** @type {unknown} */ (r)),
  );
  const arcane = practitioners.length > 0;
  // The one set of defence facts (lane DEFENSE): a hospital only where one stands, and a
  // healer named as a healer.
  const facts = defenseFactsOf(r);
  const court = courtOnRoster(r), prison = defenceOf(r).prison; // FAULTS-WATCH item 5: the prison read off the LIVE roster (the defence home), as the court is; not the stamped `compound.inst.hasPrison`
  // V6 (TAIL-DISPLAY-CIVIC-4, the chair's ruling of 2026-11-15): where no courthouse stands and a council or a town hall
  // hears the cases, the row names what stands (the council's bench), not a court.
  const judges = judgesByNameOf(r), bench = court ? courtBenchOf(r) : null; // ROUND 1 (D1): the printed name says who judges
  const courtWord = judges?.word ?? bench ?? 'Court';

  const caps = [
    {
      // ⛔⛔ ONE NUMBER, ONE SET OF CUT POINTS (ODQ §934.14, the owner's ruling on the two
      // ladders). This row grades `scores.economic` in its own four words, and the shared
      // band ladder grades the SAME number in the four readiness words — so the two are one
      // ladder wearing two vocabularies, and they must cut in the same places or the tab
      // contradicts itself. They did not: this row turned Critical below 25 and the band
      // ladder turns Critical below 20, so at econScore 20-24 the capability row printed
      // "Critical" while the Threat Assessment and the Overview printed "Weak" off the same
      // score. DefenseTab's `STATUS_IS_THE_GRADE` fold hid the pair on THIS row by dropping
      // its band, but the disagreement was never local to the row — the other two surfaces
      // went on reading the other verdict.
      //
      // THE BAND LADDER IS CANONICAL, so the cut points come from it and the WORDS stay
      // this row's own: Well-funded ⇔ Strong, Adequate ⇔ Adequate, Underfunded ⇔ Weak,
      // Critical ⇔ Critical, at every integer 0-100. `SCORE_BAND_CUTS` is READ rather than
      // restated, which is the whole point of the fix: a future move of the band ladder
      // carries this row with it instead of leaving it behind a second time.
      //
      // ⚠ THE NOTE FOLLOWS THE SAME CUT, deliberately. It is a fourth place the grade
      // lands (DefenseTab stands the status pill down when the note opens on the grade), so
      // a note that changed at a different score would re-open the defect one line lower.
      label: 'Economic Backing',
      status: econScore >= SCORE_BAND_CUTS.strong ? 'Well-funded'
        : econScore >= SCORE_BAND_CUTS.adequate ? 'Adequate'
          : econScore >= SCORE_BAND_CUTS.weak ? 'Underfunded' : 'Critical',
      color: scoreColor(econScore), score: econScore,
      note: econScore >= SCORE_BAND_CUTS.strong ? 'Full pay, sound equipment and something in reserve.'
        : econScore >= SCORE_BAND_CUTS.adequate ? 'Adequate upkeep, with some shortfalls.'
          : econScore >= SCORE_BAND_CUTS.weak ? 'Irregular pay and worn equipment. Morale may suffer.'
            : 'It can no longer keep its forces.',
    },
    {
      // ⛔⛔ THE LABEL IS THE QUESTION THIS ROW ASKS, AND IT IS NOT THE OVERVIEW'S QUESTION
      // (review 10, 2026-09-18). It was called `Magical Capability`, which is also the name
      // of the Overview's Systems Health row — and the two read different facts. THIS row
      // is a NARROW presence read: is anyone practising? (Since lane DEFENSE-2 it asks the
      // practitioner census, `magicReliance.js :: magicPractitioners`; it used to ask the roster
      // regex `compound.inst.hasMagicInst`.) The Overview's row bands `scores.magical`, which
      // `defenseGenerator` drives from the WORLD MAGIC SLIDER over a much wider presence
      // (healer, monastery, cathedral, druid, divine, healing all count), so a town with no
      // arcane institution at all can score 49 there. One name over two facts produced the
      // defect the review measured: "None" printed in amber beside a half-full bar on 27 of
      // 144 large settlements. Two facts, two names — this one is ARCANE SUPPORT, which is
      // the only thing a presence read can answer, and the Overview keeps the other name.
      //
      // ⛔ AND THE STATUS SAYS SOMETHING THE LABEL DOES NOT (the owner's fold of lane 6's
      // capability row). After the rename the row printed "Arcane Support · Arcane support ·
      // <band>" — the status word had become the LABEL, differing only in a capital, which is
      // the same row saying one thing twice that the Economic Backing fold exists to stop. The
      // presence vocabulary is therefore `Present` / `None`: the label names the FACT the row
      // reads and the status answers WHETHER it is here, so the two words carry two readings
      // and the band beside them carries the third. The note text is untouched.
      label: 'Arcane Support',
      status: arcane ? 'Present' : 'None',
      // A PRESENCE READ HAS NO MAGNITUDE, which is the shape THIS LIST ALREADY USES for
      // every other one. Legal Infrastructure, Medical Readiness and Logistics & Supply all
      // carry `score: null` and render no bar, because "is there a court" has no size. So
      // does this row when the answer is no, and `scores.magical` is untouched either way —
      // the Overview's Systems Health row still bands it, because THAT row is labelled by
      // the score and not by the institution.
      color: arcane ? '#5a2a8a' : '#9c8068', score: arcane ? (scores.magical || 0) : null,
      // ⚠ THE NOTE ANSWERS THE SAME NARROW QUESTION THE LABEL DOES. It used to say
      // "Conventional defense only. Invisible threats go undetected and unanswered." — a
      // claim about the settlement's WHOLE magical posture, which this flag cannot make: a
      // cathedral is not arcane, and a town with a cathedral, a healer and no wizard reads
      // `hasMagicInst === false` while being anything but conventional. The note now says
      // what is missing (arcane practitioners) and what follows from that specifically.
      note: arcane
        ? `${twoPractitioners(wardersNamed(r), r)}: detection, wards and counterspells.`
        // BAR2-LABELS (C1229, LB1's one home): where a magical service is made here (`magicServiceMade`), someone works
        // magic, so the row says only what the defence lacks.
        : magicServiceMade(r) || magicSpokenOfHere(r) ? ARCANE_NONE_WITH_SERVICE : ARCANE_NONE,
    },
    {
      // W2-C-LEAVES-SIDE (the chair's #575): the court is read off the live roster (`courtOnRoster`, below), not the flag.
      label: 'Legal Infrastructure',
      status: (court || judges) && prison ? `${courtWord} + Prison` : court || judges ? `${courtWord} only` : prison ? 'Prison only' : 'None',
      color: court && prison ? '#1a3a5a' : court ? '#3a5a7a' : prison ? '#7a5a3a' : '#9c8068', score: null,
      note: (court || judges) && prison ? 'Wrongdoers can be arrested, tried and jailed.' : court || judges ? 'Cases are heard; with no prison, the sentence can only be a fine or exile.' : prison ? 'People are jailed without a trial.' : courtOfLaw('No court sits here, and there is nowhere to hold an offender.', r),
    },
    {
      label: 'Medical Readiness',
      status: facts.hasHospital ? hospitalStatus(r)
        : facts.hasHealer ? (healerSubject(facts.healerName) === 'A healer' ? 'Healer' : 'Infirmary')
          : clergyHere(r) ? 'Clergy care' : 'None', // W2-C-LEAVES item 3: clergy who live here, by the faith's home
      color: facts.hasHospital ? '#1c1409' : (facts.hasHealer || clergyHere(r)) ? '#7a5010' : '#8b1a1a', score: null,
      note: facts.hasHospital ? 'It treats the wounded, keeps the sick apart in an outbreak, and has beds for both.'
        // W2-C-LEAVES-12, the chair's ruling (H): NO SURFACE PRINTS A CATALOGUE NAME'S BRACKET ("Major monasteries (5-10)."):
        // the healer is named by its display label, its count band struck (`healerLabel`)
        : facts.hasHealer ? `${healerLabel(facts.healerName, r)}. Wounds and fevers treated one at a time; no beds to contain an outbreak.`
          : clergyHere(r) ? 'The clergy treat wounds and common illness.' : sickTendedByOne(r) ? 'No healer\'s house stands here; the sick are tended by one of the place\'s own.' : 'No healer is kept here; the sick are tended by their own families.', // TAIL-DEFECON-D (#B13779)
    },
    // ⛔ THE LOGISTICS & SUPPLY ROW IS GONE FROM THE DEFENSE SURFACES (the owner's word,
    // 2026-11-03: "Do add storehouse months the economy tab."). It was the granary read; stored
    // food is printed once, in months, on the Economy tab, and no Defense surface prints it.
  ];
  if ((f.hasNavy || f.hasPort) && navalRowStandsOn(r)) { // W2-C-LEAVES-SIDE item 2: the sea route (below)
    // experience-product-fit-5: the STANDING naval reality, not just the static
    // institution boolean — when a hostile fleet blockades the port RIGHT NOW,
    // the note reflects it (the live `blockaded` flag is written each pulse and
    // is only set while the naval layer is lit, so this is dormant-off-safe). This
    // reuses the food-stockpile blockade-relief plumbing (deriveBlockadeRelief).
    const sp = r.economicState?.foodSecurity?.stockpile || null;
    const blockaded = !!(sp && sp.blockaded);
    const bypass = (sp && sp.blockadeBypass) || null;
    caps.push({
      label: 'Naval Defence',
      status: blockaded ? 'Under blockade' : f.hasNavy ? 'Naval force' : 'Port only',
      color: blockaded ? '#8b1a1a' : f.hasNavy ? '#1a3a6a' : '#3a5a7a', score: null,
      note: blockaded
        ? (bypass === 'teleport'
            ? 'A hostile fleet blockades the sea approaches. Only a teleportation circle still runs supply past it.'
            : bypass === 'airship'
              ? 'A hostile fleet blockades the sea approaches. Airships still get through, though the enemy hinders them.'
              : 'A hostile fleet blockades the sea approaches. Nothing gets into the port, and no magic brings supply past the ships.')
        : f.hasNavy
          ? crisisOf(r).has('occupied') ? 'There are warships in the port.' // ROUND 2 (force, 4): whose they are now, no line says
            : 'The place\'s own ships hold the sea approaches; an attack by water would have to beat them first.'
          : crisisOf(r).has('under_siege') ? 'No warships guard the port, and nothing here could stop an enemy ship.'
            : 'No warships guard the port, so any ship can sail in.',
    });
  }
  // The Arcane Support row is the list's one magic row.
  if (practitioners.length > 0 && !defenceHoldsArcane(r)) caps.splice(1, 1); // record 369 G5: the list's second row (below)
  // W2-C-LEAVES-SIDE item 3: "None … No arcane practitioners" is not printed beside a governing arcane power or a named
  // mage (below): the list's second row, as above (no practitioner, so nothing was taken out before it).
  if (!arcane && arcaneNamedHere(r)) caps.splice(1, 1);
  return magicWorksAt({ settlement: r }) === false ? caps.filter((c) => !isArcaneSupportRow(c)) : caps;
}

/**
 * "the palisade", "the citizen militia and the adventurers' charter hall" — the roster names of
 * what the defence purse pays for, in running prose.
 * @param {ReadonlyArray<string>} names
 * @returns {string}
 */
function namedForUpkeep(names) {
  const items = names.map((n) => `the ${n.charAt(0).toLowerCase()}${n.slice(1)}`);
  if (items.length <= 1) return items[0] || '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

// Which defenseProfile.economicGates key funds each readiness row, and what
// the underfunded expense is called in the funding note. ⚠ THE MILITARY GATE IS RECORDED
// FOR ANY DEFENCE AT ALL (walls, militia, watch, hired swords, a charter hall —
// `defenseGenerator.js :: computeDefenseScores`, `hasAnyDefense`), so its expense is
// "defence upkeep", and `deriveDefenseReadiness` names the things upkept from the roster;
// "garrison pay" for a palisade was the contradiction this replaced (lane DEFENSE).
/** @type {Readonly<Record<string, [string, (pct: number, upkept: string, many: boolean) => string]>>} */
const READINESS_GATE_FOR = Object.freeze({
  'Beasts & Monsters': ['monster', (pct) => `patrols get ${pct}% of what they need`],
  'Invasion & War': ['military', (pct, upkept, many) => (upkept
    ? `${upkept} ${many ? 'get' : 'gets'} ${pct}% of ${many ? 'their' : 'its'} upkeep`
    : `defence gets ${pct}% of its upkeep`)],
  'Internal Security': ['internal', (pct) => `keeping order gets ${pct}% of what it needs`],
  'Economic Survival': ['economic', (pct) => `planning for a crisis gets ${pct}% of what it needs`],
  'Disasters & Famine': ['disaster', (pct) => `relief gets ${pct}% of what it needs`],
});

/**
 * Defense-readiness rows — the threat assessment reframed as "how ready is the
 * settlement against each pressure" (higher = better defended). Wraps the
 * generator's buildThreatAssessment (the assessment prose) with the readiness
 * score + STRONG/ADEQUATE/WEAK/CRITICAL badge, exactly as the web Defense tab.
 * When the row's economic-upkeep gate (defenseProfile.economicGates) sits
 * below ×1.0, fundingNote attributes the shortfall ("Upkeep underfunded: defence
 * upkeep for the palisade at 60%") instead of leaving a silently lower bar.
 * Returns [{ label, score, status, statusColor, barColor, assess, fundingNote }].
 *
 * @param {DefenseDisplaySettlement | null | undefined} settlement
 * @returns {Array<{ label: string, score: number, status: string, statusColor: string, barColor: string, assess: string, fundingNote: string | null }>}
 */
export function deriveDefenseReadiness(settlement) {
  const r = settlement || {};
  const scores = defenceAsManned(r)?.scores || {}; // ROUND 2 (6)
  const gates = r.defenseProfile?.economicGates || {};
  /** @type {Record<string, number>} */
  const scoreFor = {
    'Beasts & Monsters': beastsReadinessOf(r).shownScore, /* P9 (G22): read against the need */
    'Invasion & War': scores.military || 0,
    'Internal Security': scores.internal || 0,
    'Economic Survival': scores.economic || 0,
    // F9 unit 1: the row's one score, held to Weak under an active famine (threatAssessment.js).
    'Disasters & Famine': disasterReadinessScore(r),
  };
  const upkeptNames = [...new Set(defenseFactsOf(r).defenceNames.map((n) => institutionDisplayNameShownIn(n, /** @type {never} */ (r))).filter(Boolean))]; const upkept = namedForUpkeep(upkeptNames); const patrols = !!factsOf(r).guardPresence; // NO FOLDS F9 (the note always stands on the page now): each thing named as the roster prints it, never by the catalogue's bracket; a place with no force to send out prints no line about its patrols
  const moneyInHand = !moneyShortShown(r); return buildThreatAssessment(r).map((row) => {
    const score = scoreFor[row.label] ?? 0;
    const [gateKey, shortLine] = READINESS_GATE_FOR[row.label] || [];
    const gate = gateKey ? gates[gateKey] : undefined;
    const paidShare = Number(gate); // the money of the row's keep, nought to one; short of it by more than rounding, as the food is (`facts/foodGap.js`)
    const said = (gateKey !== 'monster' || patrols) && Number.isFinite(gate) && foodShareCounts((1 - paidShare) * 100)
      ? shortLine(Math.round(paidShare * 100), upkept, upkeptNames.length > 1 || /s$/i.test(upkept)) : '';
    // SLIPS (178): "Money is short" only where the page says so of the money itself; the Economic Survival row that has money for a crisis says no shortfall
    const fundingNote = !said || (gateKey === 'economic' && moneyInHand) ? null : moneyInHand ? `${said.charAt(0).toUpperCase()}${said.slice(1)}.` : `Money is short: ${said}.`;
    return {
      label: row.label,
      score,
      status: scoreBand(score),
      statusColor: scoreColor(score),
      barColor: row.color,
      assess: row.assess,
      fundingNote,
    };
  });
}

/** SLIPS (142): the house that treats the sick, by the name Institutions prints. @param {DefenseDisplaySettlement} r @returns {string} */
const hospitalStatus = (r) => { const w = sickHouseWord(r); return w === 'hospital' ? 'Hospital present' : `${w.charAt(0).toUpperCase()}${w.slice(1)}`; };

/** @type {(arr: ForceEntry[] | null | undefined) => ForceEntry[]} */
const dedupByName = (arr) => [...new Map((arr || []).map((m) => [m?.name, m])).values()];

/**
 * The arcane-defense force group, gated on the world's magic dial (VERIFIER STOP-2, T2-24's
 * second reader). `magicDef` is filed by the same roster regex as `hasMagicInst`, so an
 * alchemist shop or quarter lands in it; where magic does not function there is no arcane
 * defense to field, and the group is empty on the screen, in print and in the Foundry journal.
 *
 * @param {DefenseDisplaySettlement | null | undefined} settlement
 * @returns {ForceEntry[]}
 */
export function arcaneDefenseOf(settlement) {
  const magicDef = standingEntries(settlement?.defenseProfile?.institutions?.magicDef || [], settlement); // SR5 (b): a ruin fields nothing
  if (!magicDef.length) return magicDef;
  return magicWorksAt({ settlement: settlement || {} }) === false ? [] : magicDef;
}

/**
 * Armed forces grouped the way the web Defense tab presents them: fortifications,
 * standing forces (garrison + militia + watch, de-duplicated by name),
 * contracted (mercenary), monster-response charter, and arcane defense. Each
 * entry is a force object { name, desc, source } from defenseProfile.institutions.
 *
 * @param {DefenseDisplaySettlement | null | undefined} settlement
 * @returns {{ fortifications: ForceEntry[], standing: ForceEntry[], contracted: ForceEntry[], charter: ForceEntry[], arcane: ForceEntry[] }}
 */
export function deriveArmedForces(settlement) {
  const inst = settlement?.defenseProfile?.institutions || {};
  /** @param {ForceEntry[] | undefined} entries */
  const standing = (entries) => standingEntries(entries || [], settlement); // SR5 (b): a ruined house is no force the town fields
  return {
    fortifications: standing(inst.walls),
    standing: dedupByName(standing([...(inst.garrison || []), ...(inst.militia || []), ...(inst.watch || [])])),
    contracted: standing(inst.mercenary),
    charter: standing(inst.charter),
    arcane: arcaneDefenseOf(settlement),
  };
}

// ── FOOD ENDURANCE, THE LINE (lane DEFENSE-3, X-52, 2026-11-03) ─────────────────────────
// The owner: "call it food endurance rather than siege endurance". ONE sentence, read by the
// Defense tab and by the PDF's defence chapter alike, from `defenseFacts.js :: foodEnduranceOf`
// (which reads the one food record). The figures are said in words; no digit is minted.

/** The line's label, one spelling for both readers. */
export const FOOD_ENDURANCE_LABEL = 'Food endurance';

/**
 * The door from the line to the Economy tab's stores row, where the months in store are
 * printed once. `anchor` is `entityLinks.js :: entityAnchor('stores', { id })`, spelled as a
 * literal so this display leaf takes no import for it (the test holds the two equal); the
 * Economy tab's stores row carries it as its element id.
 */
export const FOOD_STORES_DOOR = Object.freeze({
  id: 'economy.food-stores',
  type: 'stores',
  anchor: 'dossier-stores-economy-food-stores',
});

const TIER_NOUNS = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);

// ⛔ TAIL-DEFECON-D (the chair's D2, ONE HOME FOR ONE FACT; READ-ALL #09264 #09257, 70 towns): `monthsInWords` LIVED HERE and
// said the stores' span in words of its own (1.5 months "about two months") beside the Economy tab's stores row, which says
// the same months through `tonightSheet.js :: storesSpanWords` ("about a month and a half"): one fact, two spans. The food
// endurance line now reads that one writer (imported at the end of the file), for the full-ration span and the half-ration one.
// The half-ration span is the stores' months twice over (UPKEEP-8), said by the same writer.
// From a year up the stores row's writer says the months as a figure; the line keeps its year words there ("about a year",
// "more than a year", "more than two years"), which every such figure bears.
/** @param {number} months @returns {string} */
function spanInWords(months) {
  const whole = Math.round(months);
  if (whole < 12) return storesSpanWords(months);
  if (whole === 12) return 'about a year';
  return whole < 24 ? 'more than a year' : 'more than two years';
}

/**
 * THE FOOD ENDURANCE LINE: what the stores mean under siege, in words. `door` is the words
 * that name the stores (the granary, or household stores where none stands); the tab makes
 * them the door to the Economy tab's stores row, the PDF prints `sentence` whole.
 *
 * @param {{ tier?: unknown, economicState?: unknown } | null | undefined} settlement
 * @returns {{ label: string, before: string, door: string, after: string, sentence: string } | null}
 */
export function foodEnduranceLine(settlement) {
  const end = foodEnduranceOf(settlement);
  if (!end) return null;
  const tier = typeof settlement?.tier === 'string' ? settlement.tier : '';
  const noun = TIER_NOUNS.includes(tier) ? tier : 'place';
  // 2 + 20 (W2-A-LEAVES, 2026-11-12; the second wave's ruling): THE SIEGE FIGURE IS A CONDITION. Only a besieged
  // place reads it in the indicative; everywhere else it is what a siege WOULD do to the stores the Economy tab's
  // row states (the census counted "under siege the outlying fields are lost" outside a siege in 689 of 720).
  // UPKEEP-8 (the chair's ruling of 2026-11-13): what a siege WOULD do is said only where none is in force, what it HAS
  // done only where one is; the months the line states add up from the record's own stored months (full rations the
  // stores, half rations twice them), and what is still harvested is said to stretch them, never counted into them.
  const would = !end.besieged;
  const opening = end.besieged ? 'the siege has taken the outlying fields' : 'under siege the outlying fields would be lost';
  const lead = end.hasGranary
    ? `${opening.charAt(0).toUpperCase()}${opening.slice(1)}`
    : `No granary: ${opening}`;
  /** @type {string} */
  let before;
  /** @type {string} */
  let door;
  /** @type {string} */
  let after;
  // The rung-2 window (F13 FAMINE-STORES): where an active famine holds the granary shut
  // (`storesHeld`), the line says so in the stores words' one home and never says the held
  // granary simply carries the place.
  const held = end.storesHeld ? `, but ${HELD_GRAIN_WORDS}` : '';
  if (end.fullRationMonths === null) {
    before = `${lead}, but what the ${noun} still grows ${would ? 'would feed' : 'feeds'} it at full rations; `;
    door = end.hasGranary ? 'the stored grain' : 'its household stores'; // one granary in a town, several in a city (slip 180)
    const stand = would ? 'would stand' : end.hasGranary ? 'stands' : 'stand'; // the line's verb (W2-A-LEAVES), read by this lane's `would`
    after = end.hasGranary ? ` ${stand} in reserve${held}.` : ` ${stand} in reserve.`;
  } else {
    const half = end.halfRationMonths === null
      ? `; on half rations the harvest alone ${would ? 'would be' : 'is'} enough`
      : `, ${spanInWords(2 * end.storedMonths)} on half`; // TAIL-DEFECON-D (D2): the stores row's one span writer
    const them = end.hasGranary ? 'it' : 'them';
    const stretched = end.keptShare > 0 && end.halfRationMonths !== null
      ? `, and what is still harvested ${would ? 'would stretch' : 'stretches'} ${them} further` : '';
    before = `${lead}; `;
    door = end.hasGranary ? 'the stored grain' : 'household stores';
    const carries = end.storesHeld || would ? 'would carry' : end.hasGranary ? 'carries' : 'carry';
    after = ` ${carries} the ${noun} for ${spanInWords(end.storedMonths)} at full rations${half}${stretched}${held}.`;
  }
  return { label: FOOD_ENDURANCE_LABEL, before, door, after, sentence: `${before}${door}${after}` };
}

// ─── SW-B5 FRAMES: the criminal ring's note gets vantages ─────────────────────
// ⚠ AT THE END OF THE FILE so no line above moves (lines of this module are cited elsewhere).
import { rankRendezvous } from '../../kernel/proseHash.js';

/**
 * ⭐ THE RING'S NOTE GETS VANTAGES (lane SW-B5 FRAMES, 2026-11-09; STYLE-RULINGS-2 B5, the
 * chair's widening of the lane's manifest to this one note; the owner's style law §7–§8). The
 * `organized` note printed word for word in 306 of the 1,000 towns, as two frames (#12–15 of
 * STYLE-0's twenty). Index 0 is the original; the others say the SAME facts — one ring decides
 * what crime is allowed, it is predictable and can be bargained with, it puts down random
 * violence because that brings the law, it lives on protection money and bought officials —
 * from another vantage. No new fact is read. The settlement's own seed chooses (`_seed`, the
 * birth's identity) through the kernel's rendezvous on each row's id (point 121), with no draw; a record with no seed prints the original. Only the note
 * varies: `key`, `label` and the colours are the table's, so every reader of `key` is unmoved.
 * W2-C-LEAVES-9 (the chair's ruling of 2026-11-14 05:28 (1)): the second vantage says "the streets", a size word a thorp or
 * a hamlet makes false (`registeredWords.js :: streets`), so it DECLARES the tier where it is true; `withRingVantage`
 * hands the drawn vantage to the list door and, where it is refused, prints the table's own note.
 * POINT 121 (TAIL-PICKS; defense.organizedRing): rows by id, RING-1 to RING-4, append-only; the vantage is the row of the
 * highest rendezvous rank of (the seed's key, its id) that the place can print (`withRingVantage`).
 * @type {ReadonlyArray<{ id: string, text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string> }>}
 */
export const ORGANIZED_RING_NOTES = Object.freeze([
  Object.freeze({ id: 'RING-1', text: CRIM_STRUCTURE_DATA.organized.note }),
  // BAR6-CRIME (9a.wave, BRIEF-BAR6 (b); C43177): "keeps the streets quiet" presumes no crime wave (`crime wave`, the one
  // reading `facts/lawBand.js :: crimeWaveStands`); refused, the table's own note prints (no roll moves)
  Object.freeze({ id: 'RING-2', text: 'Crime here answers to one ring. It keeps the streets quiet because trouble brings the law, lives on protection money and on whatever official it can pay, and anyone who needs something from it can bargain.', needs: ['tier: ≥ village'], excludes: ['crime wave'] }),
  Object.freeze({ id: 'RING-3', text: 'Shopkeepers here pay one ring for protection, and the ring pays any official who will take its money. It stamps out random violence, which would bring the law, and its terms are known and can be negotiated.' }),
  Object.freeze({ id: 'RING-4', text: 'All the crime here comes back to one ring. It sets the rules and keeps to them, and it can be bargained with. Violence that would bring the law is put down. The ring lives on protection money and on any official it can bribe.' }),
]);

/**
 * W2-A-LEAVES-2 (2026-11-13; REVIEW-W2A F3, F3c). Each vantage said the ring "lives on protection money and bought
 * officials" (the officials it pays, pays officials in turn, bribed officials): FALSE in 87 of the census's 720
 * organised rings, where no official answers to a criminal house and the hall is not the criminals'. Whether one
 * does is VEILED (the cast's allegiances and the hall's rung are stripped from the public record), and this note is
 * one value printed on the DM's Defense tab and the public page alike, so it may not read it. The four vantages now
 * say what is true in every town and read nothing hidden: the ring lives on "any official it can buy" (pays "any
 * official who will take its money"), which presumes no buyer; the DM's "Who answers to whom" names those it has.
 * The pick is the settlement's seed, as before (SW-B5); for the owner's veto, as new words. The drawn vantage passes the
 * list door (`filterDeclared`, W2-C-LEAVES-9): one refused in a small place leaves the table's own note; no roll moves.
 * @param {{ key: string, label: string, color: string, bg: string, note: string }} row
 * @param {{ _seed?: unknown }} settlement
 * @returns {{ key: string, label: string, color: string, bg: string, note: string }}
 */
function withRingVantage(row, settlement) {
  const seed = pickKeyOf(settlement, settlement?._seed);
  if (row.key !== 'organized' || typeof seed !== 'string' || !seed) return row;
  // POINT 121: the vantages in rendezvous rank; the first the place can print (the list door asked one row at a time, so
  // only the printed row is noted; RING-2's streets also need quiet streets, TAIL-DEFECON-D #B11428); none: the table's note.
  const facts = () => factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (/** @type {unknown} */ (settlement)));
  /** @type {(typeof ORGANIZED_RING_NOTES)[number] | undefined} */ let kept;
  for (const drawn of rankRendezvous(ORGANIZED_RING_NOTES, `${seed}::defenseDisplay:organizedRing`, (l) => l.id)) {
    if (drawn.id === 'RING-2' && streetsNotQuiet(settlement)) continue;
    kept = filterDeclared([drawn], { facts, poolId: 'defenseDisplay:ORGANIZED_RING_NOTES', surface: 'defense', drawKind: 'H' })[0];
    if (kept !== undefined) break;
  }
  const note = kept === undefined ? row.note : lineText(kept);
  return note === row.note ? row : Object.freeze({ ...row, note });
}

// ─── W2-C-LEAVES item 3: CLERICAL CARE NEEDS CLERGY (at the end of the file, so no line above moves) ───
import { clergyCareOf } from '../facts/sickCare.js'; // FAITH-CURE AR-15: clergy who live here, one reader with the sick care fact

/**
 * WHETHER CLERGY LIVE HERE (W2-C-LEAVES, 2026-11-13; the cold list REVIEW-W2A-3 #56, HIGH: "Clerical care. Basic wound
 * and disease management." in a thorp whose Burial ground says "No clergy lives near enough" and whose Faith reads "no
 * church of its own"). The Medical Readiness row read `compound.inst.hasChurch`, a name test that a Wayside shrine and
 * an "Access to parish church" row both pass. The faith's one home (`dossier/faithReading.js :: faithReadingOf`)
 * answers it: a church of the place's own (never a shrine, never access to a neighbour's), or a cleric on its roster;
 * and the ruler's home (`facts/rulerKind.js :: rulerKindOf`) where a priest rules (a Priestly Guidance thorp's "elder
 * priest", whose role the faith home's cleric ranks do not read: 12 of the census's 720).
 * @param {DefenseDisplaySettlement} settlement
 * @returns {boolean}
 */
function clergyHere(settlement) {
  return clergyCareOf(settlement); // FAITH-CURE AR-15: the predicate moved unchanged to the sick care fact's home, which reads it too
}

// ─── W2-C-LEAVES-3, round three: NO ONE RING WHERE RINGS RIVAL: `rivalRingsHere` and `oneOrganisationRules` moved verbatim
// to the crime fact's leaf, `facts/criminalStructureKey.js` (TAIL-TIES-9, the chair's ruling T28) ───

// ─── W2-C-LEAVES-3: THE ARCANE SUPPORT ROW IS A CLAIM ABOUT THE DEFENCE (at the end of the file, so no line above moves) ───
// The chair's ruling (record 369, G5; vetoable): "Arcane Support · Present … Detection, wards, counterspell." prints only
// where BOTH hold: the Magic tab's practitioner census holds a practitioner (`magicReliance.js :: magicPractitioners`,
// unchanged) AND the defence profile's OWN arcane tradition holds (`facts/magic.js :: defenceHoldsArcane`, the stored
// `defenseProfile.traditions.hasArcane`, read in the magic fact's home). Where a practitioner stands and the defence's
// tradition does not, deriveSupportingCapabilities takes the row out of the list (its SECOND row, by the list's own
// literal order: Economic Backing, Arcane Support, …); it is never turned to "None", which would deny the practitioner.
// Measured on the census's 720 at 5ab1d2c7c: 73 of the 230 Present rows.
import { defenceHoldsArcane } from '../facts/magic.js';

// ─── W2-C-LEAVES-SIDE: NO ONE-RING NOTE WHERE THE TAB SAYS THE STREETS ARE FOUGHT OVER (at the end of the file) ───
/**
 * The crisis lines the Defense tab prints beside the criminal structure (the safety profile's own `safetyDesc` and its
 * crime patterns, `crimeTypes[].desc`) that say the streets are fought over or the law has gone: a slave revolt's "Rebels
 * and guards are fighting in the contested districts" and "Active armed conflict … in contested districts", an
 * insurgency's "Street-level confrontations between insurgent supporters and the watch", "There is no meaningful law
 * enforcement", "the regular patrols have stopped". Matched by those words, the tab's own.
 */
/** The safety label names the crisis in force after a dash (`safetyProfile.js`: "<strain> — <condition>"). */
const CRISIS_IN_LABEL = /\s—\s\S/;
const STREETS_FOUGHT_OVER = /fighting in the contested districts|armed conflict between revolt participants|street-level confrontations|no (?:meaningful )?law enforcement|patrols have stopped|abandoned normal patrol/i;

/**
 * THE ORGANISED-RING NOTE IS NOT PRINTED UNDER A CRISIS WHOSE OWN LINES SAY THE STREETS ARE FOUGHT OVER (W2-C-LEAVES-SIDE,
 * 2026-11-13; the chair's ruling on the round-three increment's rww-town-slave_revolt-1: "Crime here answers to one ring.
 * It keeps the streets quiet …" printed under a slave revolt beside "Rebels and guards are fighting in the contested
 * districts"). Every vantage of the note says the ring puts down violence and keeps order of its own; beside the crisis's
 * own fighting line that is false. Where a crisis is in force (the tab's safety label names it: "Critical — Slave
 * Revolt") and one of the tab's lines says so
 * (`STREETS_FOUGHT_OVER`), the note is left out: the structure's key and label stand, every reader of `key` unmoved.
 * Measured on the census's 720 at 408c2e30c: 7 of 134 organised rings (3 insurgencies, 4 slave revolts); none without a
 * crisis in force. The record is read as stored; no fact is added.
 * @param {{ key: string, label: string, color: string, bg: string, note: string }} row
 * @param {DefenseDisplaySettlement} settlement
 * @returns {{ key: string, label: string, color: string, bg: string, note: string }}
 */
function ringNoteUnderStreetFighting(row, settlement) {
  if (row.key !== 'organized') return row;
  const sp = /** @type {{ safetyLabel?: unknown, safetyDesc?: unknown, crimeTypes?: unknown } | undefined} */ (settlement?.economicState?.safetyProfile);
  // The crisis in force, as the tab prints it: the safety label's own condition ("Critical — Slave Revolt").
  if (typeof sp?.safetyLabel !== 'string' || !CRISIS_IN_LABEL.test(sp.safetyLabel)) return row;
  const lines = [sp?.safetyDesc, ...(Array.isArray(sp?.crimeTypes) ? sp.crimeTypes : []).map((c) => /** @type {{ desc?: unknown } | null} */ (c)?.desc)];
  return lines.some((l) => typeof l === 'string' && STREETS_FOUGHT_OVER.test(l)) ? Object.freeze({ ...row, note: '' }) : row;
}

// ─── W2-C-LEAVES-SIDE item 2: THE NAVAL ROW STANDS ON THE SEA (at the end of the file) ───
import { tradeRouteOf } from '../facts/terrain.js'; import { crisisOf } from '../facts/crisisKind.js';

/**
 * WHETHER THE NAVAL DEFENSE ROW HAS A SEA TO SPEAK OF (W2-C-LEAVES-SIDE, 2026-11-13; the cut's #961, "Port facility but no
 * naval force. Sea approaches are accessible to any vessel." in a river town in a forest). The chair's ruling (record 387,
 * the port's two homes): the trade route is the home of "this is a port" and of which water it stands on, so the row's
 * lines (every one of them speaks of the sea approaches) print only where the route is the sea (`tradeRouteOf` 'port').
 * A river town's docks get no river twin: none was read true (silence, as ruled). A live blockade (the pulse's own
 * `stockpile.blockaded`, a fleet the record names) keeps the row on any route. Measured on the census's 720 at
 * 408c2e30c: 121 rows, 48 on the sea route stand; 73 out (river 56, road 11, isolated 4, crossroads 2); none blockaded.
 * @param {DefenseDisplaySettlement} settlement
 * @returns {boolean}
 */
function navalRowStandsOn(settlement) {
  return tradeRouteOf(settlement) === 'port' || settlement?.economicState?.foodSecurity?.stockpile?.blockaded === true;
}

// ─── W2-C-LEAVES-SIDE item 3: NO "NO ARCANE PRACTITIONERS" BESIDE A MAGE THE RECORD NAMES (at the end of the file) ───
// The chair's ruling on the round-three increment's rww-town-calm-1 ("Arcane Support · None · No arcane practitioners on
// the rolls" where an Arcane Council governs and the council's archmage is named): the row is left out where the record
// holds a governing arcane power or a named mage, read in the magic fact's home (`facts/magic.js :: recordNamesAMage`).
// Record 394 stands for "Present". Measured on the census's 720 at 408c2e30c: 13 rows out.
import { recordNamesAMage as arcaneNamedHere } from '../facts/magic.js';

// ─── W2-C-LEAVES-SIDE (the chair's #575): THE LEGAL ROW NAMES A COURT ONLY WHERE A HOUSE HOLDS ONE (at the end of the file) ───
import { courtBenchOf, courtHoldersOf, defenceOf } from '../facts/defence.js'; // TAIL-CLOSE-SRC-4 (SR1): the court's holders and its bench, read in the defence home

/**
 * WHETHER A HOUSE ON THE LIVE ROSTER HOLDS A COURT (W2-C-LEAVES-SIDE, 2026-11-13; the chair's ruling on the cut's #575:
 * "Legal Infrastructure · Court only" in a town with no courthouse and no prison on its roster). The row read the flag
 * `compound.inst.hasCourtSystem` (`defenseFacts.js :: hasCourt`, a NAME test that takes every "Town hall" for a court);
 * the roster governs the page: a courthouse or court buildings stand, or a live house drew a court service
 * (`availableServices`, the services the Services tab prints for that house). Where the flag and the roster disagree
 * the record's disagreement is NAMED: on the census's 720 at 408c2e30c, 37 towns (29 "Court only" → "None", 8 "Court +
 * Prison" → "Prison only"), each a Town hall whose drawn services are permits and taxes; no town the other way.
 * @param {DefenseDisplaySettlement} settlement
 * @returns {boolean}
 */
function courtOnRoster(settlement) {
  return courtHoldersOf(settlement).length > 0;
}

// ─── W2-C-LEAVES-9: THE RING'S VANTAGES PASS THE LIST DOOR (at the end of the file, so no line above moves) ───
import { filterDeclared, lineText } from '../facts/drawDeclared.js';
import { factsOf } from '../facts/factsOf.js';

import { institutionDisplayNameShownIn } from './institutionDisplayNameShown.js'; // the seam, read through the door (NAMES BUILD 4, unit 2)
/**
 * A house as the Medical Readiness line names it (W2-C-LEAVES-12, ruling (H)): its display label (`institutionDisplayName`,
 * the label seam), a catalogue count band struck ("Major monasteries (5-10)" -> "Major monasteries"); a note that says what
 * the house is stays ("Healer (divine, 1st level)", pinned by tests/domain/defenseWordsFindings.test.js).
 * @param {string | null | undefined} name the roster name @param {unknown} record the record the row is composed for (the door, N-8 point 4 (a))
 * @returns {string}
 */
function healerLabel(name, record) {
  return String(institutionDisplayNameShownIn(name, /** @type {Parameters<typeof institutionDisplayNameShownIn>[1]} */ (record)) || name || '').replace(/\s*\(\d+\s*[-\u2013]\s*\d+\)/g, '').replace(/\s+/g, ' ').trim();
}

// ─── TAIL-DEFECON-D (D2): THE STORES' SPAN HAS ONE WRITER (at the end of the file, so no line above moves) ───
import { storesSpanWords } from '../summary/storesSpanWords.js'; // TAIL-TIES-6 (T23): the pure leaf, so this file reaches no tonight sheet

// ─── TAIL-DEFECON-D: THE ONE-RING NOTE NEEDS A RING THE RECORD NAMES (at the end of the file) ───
/**
 * The safety label's own word for a place whose streets are not quiet (`safetyProfile.js`: "<strain> — <condition>"). The
 * second vantage of the ring's note says the ring "keeps the streets quiet": beside one of these it is false (READ-ALL
 * #B11428, 48 towns: "Dangerous — Plague Unrest", "Desperate — Active Siege", "Unsafe"), and the table's own note prints.
 */
const UNQUIET_SAFETY = Object.freeze(['Dangerous', 'Desperate', 'Unsafe', 'Critical', 'Volatile']);
/** @param {DefenseDisplaySettlement} settlement @returns {boolean} */
function streetsNotQuiet(settlement) {
  const label = /** @type {{ safetyLabel?: unknown } | undefined} */ (settlement?.economicState?.safetyProfile)?.safetyLabel;
  return typeof label === 'string' && UNQUIET_SAFETY.includes(label.split(/\s\u2014\s/)[0].trim());
}

/**
 * THE ORGANISED STRUCTURE WITH NO RING ON THE RECORD (TAIL-DEFECON-D, 2026-11-15; READ-ALL #B00162 #B11531 #18046: "One
 * criminal ring decides what crime is allowed here" where no criminal power sits on the roster and no thieves' guild
 * stands). The name ladder makes the structure ORGANIZED from a "Front businesses" or an "Underground city" house alone;
 * every vantage of the note then names ONE RING that the record does not hold. Where no criminal seat (`crimeSignalOf`'s
 * factions) and no thieves' guild house stand, the note says what those houses show and no more: the key, the label and
 * the colours stand (every reader of `key` unmoved); no roll is added.
 */
const NO_SEAT_RING_NOTE = Object.freeze({
  front: 'The money from crime here passes through shops that look honest, and whoever runs it keeps out of sight.',
  under: 'Crime here runs through a second economy underground, and whoever runs it keeps out of sight.',
});
/**
 * @param {{ key: string, label: string, color: string, bg: string, note: string }} row
 * @param {DefenseDisplaySettlement} settlement
 * @returns {{ key: string, label: string, color: string, bg: string, note: string }}
 */
function ringWithoutSeat(row, settlement) {
  if (row.key !== 'organized') return row;
  const houses = ringHousesOf(settlement); // the crime fact's leaf reads the roster the key reads (TAIL-CLOSE-SRC-5, SR5 (a))
  if (houses.guild) return row;
  if (crimeSignalOf({ seats: settlement?.powerStructure?.factions, estate: [] }).powerNames.length) return row;
  if (!houses.front && !houses.under) return row;
  return Object.freeze({ ...row, note: houses.front ? NO_SEAT_RING_NOTE.front : NO_SEAT_RING_NOTE.under });
}

// ─── TAIL-DEFECON-D: THE SICK ARE NOT TENDED "BY THEIR OWN FAMILIES" BESIDE ONE WHO TENDS THEM (at the end of the file) ───
/** A person's role that is the tending of the sick (a plague's crisis cast: "Tends the sick"; a healer, a physician …). */
const TENDS_THE_SICK = /\b(?:tends the sick|healer|physician|midwife|herbalist|apothecary|surgeon)\b/i;
/**
 * WHETHER ONE OF THE PLACE'S OWN TENDS THE SICK (TAIL-DEFECON-D, 2026-11-15; READ-ALL #B13779: "No healer is kept here; the
 * sick are tended by their own families." where the People tab names a person who "Tends the sick": 7 of the census's 720,
 * every one a plague's crisis cast in a thorp or a hamlet). The roster's people are read by their role, as the People tab
 * prints it; where one tends the sick, the note says so and no more (no house is named: none stands).
 * @param {DefenseDisplaySettlement} settlement
 * @returns {boolean}
 */
function sickTendedByOne(settlement) {
  const people = /** @type {{ npcs?: unknown }} */ (/** @type {unknown} */ (settlement))?.npcs;
  return (Array.isArray(people) ? people : []).some((p) => TENDS_THE_SICK.test(String(/** @type {{ role?: unknown } | null} */ (p)?.role ?? '')));
}

// ─── TAIL-DISPLAY-CIVIC-4 (V8): ONE HEADED POWER AMONG RIVAL GANGS (at the end of the file, so no line above moves) ───
/**
 * THE STRUCTURE WORD READS THE POWERS (V8, the chair's ruling of 2026-11-15: "lacks a single controlling authority" printed
 * beside a criminal power whose first seat is a person of the roster, 26 of its 168 towns on the census's 720 at 6cf555801,
 * each a Thieves' Guild keyed semi-organized by the roster's "Multiple criminal factions"). Where exactly one criminal power
 * that does not govern stands, and a person of the roster holds its first seat, the note says the power answers to one head
 * and the rival gangs contest its ground (the row's key and label stand: no single authority rules ALL crime here).
 * @param {{ key: string, label: string, color: string, bg: string, note: string }} row
 * @param {DefenseDisplaySettlement} settlement
 * @returns {{ key: string, label: string, color: string, bg: string, note: string }}
 */
function headedPowerAmongRivals(row, settlement) {
  if (row.key !== 'semi-organized') return row;
  const head = headedPowerOf(settlement); if (!head) return row;
  const held = head.seat.powerLabel === 'Suppressed' ? 'is held down, keeping what routes it can' : 'holds routes and territories';
  if (head.gangsServe && decidesOnCrime(/** @type {Parameters<typeof decidesOnCrime>[0]} */ (/** @type {unknown} */ (head.seat)))) return Object.freeze({ ...row, note: `${powerNameWithArticle(head.name, true)} answers to one head and ${held}.` }); // ROUND 2 (3)
  if (!head.rivals) {
    return Object.freeze({ ...row, note: `${powerNameWithArticle(head.name, true)} answers to one head, but it is too weak to decide what crime is allowed here.` });
  }
  return Object.freeze({ ...row, note: `${powerNameWithArticle(head.name, true)} answers to one head and ${held}, but rival gangs contest its ground: nobody rules all the crime here.` });
}
/** The one criminal power that does not govern, where a person of the roster holds its first seat, or null. @param {DefenseDisplaySettlement} settlement @returns {{ name: string, seat: { powerLabel?: unknown }, rivals: boolean, gangsServe: boolean } | null} */
function headedPowerOf(settlement) {
  const rings = criminalSeatsNotGoverning(/** @type {ReadonlyArray<{ category?: unknown, isGoverning?: unknown, faction?: unknown } | null | undefined>} */ (
    weighedRecord(settlement)?.powerStructure?.factions || [])); // the crime home's reader (TAIL-CLOSE-SRC-4)
  const name = rings.length === 1 ? String(rings[0]?.faction ?? '') : '';
  const people = /** @type {{ npcs?: unknown }} */ (/** @type {unknown} */ (settlement))?.npcs;
  const headed = (Array.isArray(people) ? people : []).some((p) => (Array.isArray(p?.memberships) ? p.memberships : [])
    .some((/** @type {{ power?: unknown, rank?: unknown } | null} */ m) => m?.power === name && m?.rank === 1));
  if (!name || !headed) return null;
  const gangsServe = gangsServeTheHead(settlement);
  return { name, seat: /** @type {{ powerLabel?: unknown }} */ (rings[0]), gangsServe, rivals: !gangsServe && factsOf(/** @type {never} */ (/** @type {unknown} */ (settlement))).rivalRings === true };
}
/** SLIPS (20, 276): whether the structure's note says that the crime here answers to one head, with no rival ring. @param {unknown} settlement @returns {boolean} */
export const crimeAnswersToOneHead = (settlement) => headedPowerOf(/** @type {DefenseDisplaySettlement} */ (settlement ?? {}))?.rivals === false;
import { powerNameWithArticle } from './powerSentenceName.js';
import { weighedRecord } from '../seat/governmentRecord.js';

// ─── TAIL-CLOSE-SRC-5 (SR5 (b)): A RUINED HOUSE IS NO FORCE THE TOWN FIELDS (at the end of the file, so no line above moves) ───
/**
 * THE BUCKETS' ENTRIES THAT STILL STAND (the chair's ruling SR5 of 2026-11-15, vetoable by the owner: a read that decides
 * what stands in a town goes through the roster that leaves ruined houses out). `defenseProfile.institutions` is the
 * generation-time snapshot: its entries are the roster's rows as they were born, and a ruin REPLACES its roster row
 * (`{ ...inst, status: 'ruined', _worldPulseInactive: true }`), so the stamp never reaches the bucket. These entries are
 * counted (the Defense tab's "N arcane", and whether any force stands at all) and listed as the town's armed forces (the
 * PDF's defence chapter, the Foundry journal), so the read decides what stands. An entry is dropped where it is itself not
 * live, or where the current roster holds its name only on rows that are not live (`isLiveInstitution`, the roster's one
 * predicate). An entry whose name the roster does not hold at all (a later rename) is kept: the snapshot is not re-derived
 * here, and a ruin is the only cause this reads. Where nothing falls, the same array is returned.
 * @param {ForceEntry[]} entries
 * @param {DefenseDisplaySettlement | null | undefined} settlement
 * @returns {ForceEntry[]}
 */
function standingEntries(entries, settlement) {
  const rows = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  /** @param {unknown} i @returns {string} */
  const nameOf = (i) => String(/** @type {{ name?: unknown } | null} */ (i)?.name ?? '');
  const live = new Set(liveInstitutions(settlement).map(nameOf));
  const fallen = new Set(rows.filter((i) => !isLiveInstitution(i)).map(nameOf));
  const kept = entries.filter((e) => (e === null || typeof e !== 'object' || isLiveInstitution(e))
    && (live.has(nameOf(e)) || !fallen.has(nameOf(e))));
  return kept.length === entries.length ? entries : kept;
}
import { isLiveInstitution, liveInstitutions } from '../institutions/institutionRoster.js';

// ─── BAR3-DEFECON-2 (ruling T28b): NO "ONE RING" BESIDE RIVAL GANGS (at the end of the file, so no line above moves) ───
import { gangHousesOf } from '../crimeSignal.js';
/**
 * THE RING'S NOTE AMONG RIVAL GANGS (BAR3-DEFECON-2, the chair's ruling T28b of 2026-11-15 20:58 UTC, vetoable by the owner;
 * REVIEW-BAR-3 C30870: "Ask who runs crime here and the answer is one ring." beside the roster's "Multiple criminal
 * factions", whose row reads "Rival gangs, forever disputing their turf."). THE KEY STAYS AS T28 RULED IT (organized: one
 * organisation governs or dominates); THE NOTE DECLARES: no vantage that says "one ring" prints where the live houses hold
 * several gangs (the crime home's own count, `crimeSignal.js :: gangHousesOf`: a several-gangs house, or two street gangs);
 * there the twin says what is true: the answer depends on the street. Measured on the census's 720 at 7a4b48a84: 6 of the
 * 149 organised towns (each a several-gangs house; none with two street gangs). The other criminal houses (a fence, a
 * front, a black market) are the ring's own trade and leave the note as drawn. No draw; only the note.
 */
export const RING_AMONG_RIVAL_GANGS_NOTE = 'Who runs crime here depends on the street. Rival gangs dispute the turf, and whoever holds a street lives on the protection money it pays and on any official it can buy.';
/**
 * @param {{ key: string, label: string, color: string, bg: string, note: string }} row
 * @param {DefenseDisplaySettlement} settlement
 * @returns {{ key: string, label: string, color: string, bg: string, note: string }}
 */
function ringNoteAmongRivalGangs(row, settlement) {
  if (row.key !== 'organized' || gangHousesOf(liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (/** @type {unknown} */ (settlement)))) < 2 || gangsServeTheHead(settlement)) return row; // ROUND 2 (3)
  return Object.freeze({ ...row, note: RING_AMONG_RIVAL_GANGS_NOTE });
}

// ── BAR5-SAFETY (LAW 2's L2.law.collapsed, the audit's C42116; vetoable by the owner) ── at the END: no line above moves.
import { diffuseNoteAsPrinted, fundingReasonAsPrinted, gatesAndTheWater, guardLineUnderTheForce, guardLineUnderTheLaw, safetyLineAsPrinted } from './guardLineUnderTheLaw.js'; // BAR6-CRIME: the four readers after the first
import { isOwnWords } from './ownWords.js'; // S-D-Y1-e: a DM's own words, the ledger on the owner's page, the stamp on a reader's
/**
 * The guard assessment as printed: a line that says how a wrong is answered reads the law's band the page prints
 * (`guardLineUnderTheLaw.js`); a DM's own line (an edited field, `userEdits.js`) is returned as written.
 * @param {string} text @param {unknown} settlement @param {'owner' | 'reader' | undefined} [audience] S-D-Y1-e: the page's @param {boolean} [shipped] a reader's copy: the save's finished sentence, where it carries one @returns {string}
 */
function guardLineAsPrinted(text, settlement, audience, shipped = false) {
  return /** @type {string} */ (isOwnWords(settlement, 'economicState.safetyProfile.guardEffectivenessDesc', audience) ? guardLineKeptAsWritten(text, settlement, audience) : saidOfMany(organizedShown(gatesAndTheWater(/** @type {string} */ (guardClausesAsShown(guardLineUnderTheForce(guardLineUnderTheLaw((shipped && guardLineShippedOf(settlement, text)) || text, settlement), settlement), settlement, audience)), settlement)), settlement)); // BAR6-CRIME (d) (h): the force that keeps order; GUARD-LINE: the gate clause on the page's roster (hiddenHouseClauses.js)
}

// ── BAR6-CRIME (BRIEF-BAR6 (a) (c) (d); vetoable by the owner) ── at the END: no line above moves.
/**
 * THE SAFETY LINE AS PRINTED (the Defense tab's public-order paragraph, `safetyProfile.safetyDesc`): its foothold clause and
 * its force read the finished record (`guardLineUnderTheLaw.js :: safetyLineAsPrinted`); a DM's own line is returned as written.
 * @param {DefenseDisplaySettlement | null | undefined} settlement
 * @param {{ audience?: 'owner' | 'reader' }} [options] S-D-Y1: the audience (none stated: the Very Safe sentence as stored)
 * @returns {string | null}
 */
export function deriveSafetyLine(settlement, options = {}) {
  const value = /** @type {{ safetyDesc?: unknown } | undefined} */ (settlement?.economicState?.safetyProfile)?.safetyDesc;
  if (typeof value !== 'string' || !value) return null;
  return /** @type {string} */ (isOwnWords(settlement, 'economicState.safetyProfile.safetyDesc', options.audience) ? safetyLineKeptAsWritten(value, settlement, options.audience) : saidOfMany(organizedShown(gatesAndTheWater(/** @type {string} */ (safetyClausesAsShown(verySafeLineShown(safetyLineAsPrinted(/** @type {string} */ (footholdAsShown(value, settlement, options.audience)), settlement), settlement, options), settlement, options.audience)), settlement)), settlement)); // S-D-Y1: the Very Safe sentence, read on the record by the audience stated
}
/**
 * (f) LAW 8's 8e.crime (C8633): AN OPERATION THE DEFENSE BLOCK LISTS READS ITS HOUSE'S MARK. The block lists the safety
 * profile's operations by name (`safetyProfile.criminalInstitutions`); the same house's card on the Institutions tab prints
 * "Stopped by the siege." The mark is the card's own (`crisisStoppedRow.js :: rowMarkText`, the one reading of a house's
 * marks), read off the operation's house on the live roster by name; null where the house takes none or none stands.
 * Read by the Defense tab; the printed export's list (`pdf/sections`) is named to read it too.
 * @param {DefenseDisplaySettlement | null | undefined} settlement @param {unknown} name the operation as listed
 * @returns {string | null}
 */
export function criminalOpMark(settlement, name) {
  const key = String(name ?? '').trim().toLowerCase();
  if (!key) return null;
  const house = /** @type {Array<Record<string, unknown>>} */ (liveInstitutions(/** @type {never} */ (settlement)) || [])
    .find((h) => String(h?.name ?? '').trim().toLowerCase() === key);
  return house ? rowMarkText(/** @type {never} */ (settlement), 'house', /** @type {never} */ (house)) : null;
}
import { rowMarkText } from './crisisStoppedRow.js'; import { pickKeyOf } from './pickKey.js';

/**
 * (c) the chair's HK1: the diffuse note beside the hook "The crime wave is coordinated" speaks of appearances.
 * @param {{ key: string, label: string, color: string, bg: string, note: string }} row @param {DefenseDisplaySettlement} settlement
 * @returns {{ key: string, label: string, color: string, bg: string, note: string }}
 */
function diffuseUnderCoordinatedWave(row, settlement) {
  if (row.key !== 'diffuse') return row;
  const note = diffuseNoteAsPrinted(row.note, settlement);
  return note === row.note ? row : Object.freeze({ ...row, note });
}
import { beastsReadinessOf } from '../facts/beastsReadiness.js'; // P9 (RULING G22): the beasts grade read against the need; at the end of the file, so no cited line moves
import { verySafeLineShown } from './verySafeLineShown.js'; // S-D-Y1: the Very Safe sentence on the finished record; at the end of the file, so no cited line moves
import { footholdAsShown, guardClausesAsShown, guardLineKeptAsWritten, safetyClausesAsShown, safetyLineKeptAsWritten } from './hiddenHouseClauses.js'; // GUARD-LINE: a players' page answers a house-chosen clause on what it shows; at the end, so no cited line moves

// ── RUN 23 (the twenty-sixth chair's ruling, 2026-12-23) ── THE GUARD LINE SHIPS FINISHED; at the END, so no cited line moves.
import { publicProseOf } from './publicProse.js'; import { ownWordsStampOf } from './ownWords.js';
/** The rungs of the `defense:posture` site that carry the guard line beside their own sentence; its eye and a maker's own words clear all three. */
const GUARD_CARRIERS = Object.freeze(['posture', 'terrain', 'prize']);

/**
 * The guard line as the save ships it: finished on the record the players' page is built from, the pay of the people that
 * page shows read off the owner's record. Its gate clause stays the page's own to answer (`hiddenHouseClauses.js`). Null where the line is the game master's own (it prints as written) or absent.
 * @param {any} settlement the owner's record @param {any} served the record of the players' page @returns {string | null}
 */
export function guardLineToShip(settlement, served) {
  const value = served?.economicState?.safetyProfile?.guardEffectivenessDesc;
  if (typeof value !== 'string' || !value.trim() || ownWordsStampOf(settlement).guardEffectivenessDesc) return null;
  const shown = new Set((Array.isArray(served.npcs) ? served.npcs : []).map((/** @type {any} */ n) => n?.id).filter(Boolean));
  const read = { ...served, npcs: (Array.isArray(settlement?.npcs) ? settlement.npcs : []).filter((/** @type {any} */ n) => shown.has(n?.id)) };
  return guardLineUnderTheForce(guardLineUnderTheLaw(value.trim(), read), read);
}

/**
 * The posture lens with the finished guard line in place of the stored one. @param {any} lens @param {string | null} line @returns {any}
 */
export function withGuardLineShipped(lens, line) {
  if (!lens || !line) return lens;
  return { ...lens, ...Object.fromEntries(GUARD_CARRIERS.filter((k) => lens[k]?.hasField).map((k) => [k, { ...lens[k], field: line }])) };
}

/**
 * The finished guard line a reader's copy carries, or null: no stamp, a hidden or reworded line, or a stamp of an older save,
 * which holds the line as stored (the page then reads the line as it did). Asked only where the line is not a maker's own. @param {unknown} settlement @param {string} stored @returns {string | null}
 */
function guardLineShippedOf(settlement, stored) {
  const lens = /** @type {Record<string, { field?: unknown } | null> | null} */ (publicProseOf(/** @type {never} */ (settlement), 'defense:posture'));
  const line = GUARD_CARRIERS.map((k) => lens?.[k]?.field).find((f) => typeof f === 'string' && f.trim());
  return typeof line === 'string' && line.trim() !== stored ? line.trim() : null;
}
import { saidOfMany } from './oneHouseOrMany.js';

// ── ROUND 1 (2026-12-25; docs/chair/2026-12-25/round-1/defence.md) ── at the END, so no cited line above moves.
import { courtOfLaw, judgesByNameOf, lawFearedHere, noGangHere, smallDealingKind } from './defenceTruths.js';
import { gangsServeTheHead } from './gangsOfTheHead.js'; // ROUND 2 (3)
import { decidesOnCrime } from '../facts/criminalStructureKey.js';
/** (1) One ring where no law stands to be feared, or where violence is common all the same. */
export const RING_WITH_NO_LAW_NOTE = 'One criminal ring decides what crime is allowed here. Its rules are predictable and it can be bargained with; it lives on protection money.';
/** (2) A few people's dealing, and no gang. */
export const SMALL_DEALING_NOTE = 'A few people here deal in stolen or forbidden goods. They hold no ground, and nobody rules them.';
/** The notes where no gang stands: people who deal in goods, people who live by gambling, crime houses of another kind or of several, and smugglers. */
export const SMALL_DEALING_NOTES = Object.freeze({
  goods: SMALL_DEALING_NOTE,
  gambling: 'A few people here live by gambling and petty crime. They hold no ground, and nobody rules them.',
  other: 'No gang holds ground here, and nobody rules the crime.',
  routes: 'Smugglers work the routes here, and nobody rules them.',
});
/** The reader's face: one note for every loose structure. */
export const LOOSE_NOTE_FOR_READERS = 'Nobody rules all the crime here.';
const LOOSE_KEY = 'semi-organized';
/** @param {unknown} note @returns {boolean} whether a note is one of a loose structure */
export const isLooseNote = (note) => typeof note === 'string'
  && (note === LOOSE_NOTE_FOR_READERS || note === CRIM_STRUCTURE_DATA[LOOSE_KEY].note || /** @type {string[]} */ (Object.values(SMALL_DEALING_NOTES)).includes(note) || /\banswers to one head\b/.test(note));
/**
 * The reader's face: one note for every loose structure. Any other structure keeps its own.
 * @param {string | null | undefined} note @param {unknown} [key] the structure's key @returns {string | null}
 */
export const crimeNoteForReaders = (note, key = null) => (key === LOOSE_KEY || isLooseNote(note) ? LOOSE_NOTE_FOR_READERS : note ?? null);
/**
 * The reader's face of the note, for the page and the print.
 * @param {unknown} settlement the served record @param {{ key?: unknown, note?: unknown } | null | undefined} structure the structure read off it @returns {string | null}
 */
export function crimeNoteServed(settlement, structure) {
  const shipped = /** @type {{ ringNote?: unknown } | null} */ (publicProseOf(/** @type {never} */ (settlement), 'defense:criminal'))?.ringNote;
  const note = typeof shipped === 'string' && shipped ? shipped : typeof structure?.note === 'string' ? structure.note : null;
  return crimeNoteForReaders(note, structure?.key);
}
/** The reader's face of the structure, its one note with it. @template {{ key: string, note: string }} T @param {unknown} settlement @param {T | null | undefined} structure @returns {T | null} */
export function crimeStructureServed(settlement, structure) {
  const note = crimeNoteServed(settlement, structure);
  if (isLooseNote(note)) return /** @type {T} */ (/** @type {unknown} */ (Object.freeze({ ...CRIM_STRUCTURE_DATA[LOOSE_KEY], note })));
  return structure ? /** @type {T} */ ({ ...structure, note }) : null;
}
/**
 * The structure's note as the law and the size of the trade let it stand: every vantage of the one ring says that it keeps violence down
 * for fear of the law, and the loose structure's own note speaks of gangs, routes and streets.
 * @param {{ key: string, label: string, color: string, bg: string, note: string }} row @param {DefenseDisplaySettlement} settlement
 * @returns {{ key: string, label: string, color: string, bg: string, note: string }}
 */
function ringNoteAsTheLawStands(row, settlement) {
  if (row.key === 'organized' && row.note !== RING_AMONG_RIVAL_GANGS_NOTE && /violence|streets quiet/i.test(row.note) && !lawFearedHere(settlement)) return Object.freeze({ ...row, note: RING_WITH_NO_LAW_NOTE });
  return row.key === 'semi-organized' && row.note === CRIM_STRUCTURE_DATA['semi-organized'].note && noGangHere(settlement) ? Object.freeze({ ...row, note: SMALL_DEALING_NOTES[smallDealingKind(settlement)] }) : row;
}

/**
 * A crisis's own note as the Defence page says it: without the sentence on how long the food lasts, which the Food endurance line alone
 * says there. The Crisis page and the Compendium keep the whole note. @param {string} note @returns {string}
 */
export const crisisNoteOnDefence = (note) => String(note ?? '').replace(/ The [a-z]+ can hold out as long as food and water last\.$/, '');
import { defenceAsManned } from '../facts/worksManned.js'; // ROUND 2 (6)
