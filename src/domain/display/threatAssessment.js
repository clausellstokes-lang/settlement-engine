/**
 * domain/display/threatAssessment.js — the defense-readiness threat rows.
 *
 * `buildThreatAssessment` reframes a settlement's defense profile as five
 * "how ready is it against each pressure" rows (Beasts & Monsters, Invasion &
 * War, Internal Security, Economic Survival, Disasters & Famine), each with a
 * colour and a prose assessment. It is a PURE function of the settlement it is
 * handed — it reads `defenseProfile`, `economicState`, and `config` and returns
 * plain row objects; it draws no randomness and touches no clock.
 *
 * ⭐ IT ASKS THE ONE SET OF DEFENCE FACTS BEFORE IT SAYS ANYTHING (lane DEFENSE,
 * 2026-11-03). What stands and what tends the sick come from
 * `domain/defense/defenseFacts.js :: defenseFactsOf` — the live roster — so a row never
 * speaks of garrison pay where no garrison stands, or of a hospital where there is one
 * healer. It prints no stored food: that is the Economy tab's (the owner's word, 2026-11-03).
 * Its imports are that domain leaf and the score-band leaf, so the no-generator-edge reason
 * below still holds.
 *
 * ⭐ THE FAMINE ROW READS THE ONE FOOD RECORD (lane RUNG1B-F9 unit 1, 2026-11-04; the chair's
 * end-to-end reading: Al-karez printed "Food Security Deficit — active famine" on the Overview
 * and "Disasters & Famine: Adequate" here). `disasterReadinessScore` is the row's ONE score,
 * read by this tab and the PDF's readiness rows alike: under an ACTIVE FAMINE (the stored
 * record's `band === 'famine'`, `foodBalance.js :: deriveFoodRecord`) it is held to Weak at
 * most, and the row's sentence names the famine (never the stores: those are the Food
 * endurance line's, beside the bars). Without one nothing changes.
 *
 * It lives here (dependency-free leaf) rather than in generators/defenseGenerator
 * so the eager Defense/Economics display path (domain/display/defenseDisplay.js
 * and the Defense tab) can consume it WITHOUT statically importing the generator
 * engine chunk. defenseGenerator is generation-time code (the ~656 kB lazy
 * engine); this row-builder is display-time derivation and belongs with the
 * other display derivations. Moving it here cut the last eager
 * domain→generators edge in the defense surface. Verbatim extraction — behaviour
 * is byte-identical to its former home.
 */

import { statusCase } from './labelCase.js';
import { defenseFactsOf } from '../defense/defenseFacts.js'; import { courtHoldersOf, defenceOf } from '../facts/defence.js'; // FR19 item 6: the Legal row's own court and live prison
import { SCORE_BAND_CUTS, economicSurvivalBandOf, scoreBand } from './defenseScoreBands.js';
import { laidByBeforeCrisis } from './prosperityInCrisis.js';
import { standingDefenseForces } from '../institutions/defenseInstitutionBuckets.js';
import { clergyHouseStands } from './clergyHouse.js';
import { crisisOf } from '../facts/crisisKind.js';
import { safetyShownOf } from './safetyShown.js'; import { factsOf } from '../facts/factsOf.js'; import { atomHolds } from '../facts/factVocabulary.js'; // PAGE-1 SAFETY: the label's one reader (a reader's read: the label alone); AR-7: the desk's prosperity reader

/**
 * A HOUSE WITH CLERGY STANDS (EXPORTS-B1, the chair's ruling C on EXPORTS-MEASURE-1 B1): its one home is
 * `clergyHouse.js` (TAIL-DISPLAY-CIVIC-2 moved it there, verbatim, for the governing power's faith chip to read too).
 * The economy compound's `hasChurch` counts a shrine and a neighbour's church, so the clergy line reads this, not it.
 */
const clergyStand = clergyHouseStands;

/**
 * A FORCE STANDS (UPKEEP-8, F3, the chair's ruling (a)): a garrison, a militia (a household levy is one), a watch or a
 * contracted company, read from the lane's one projection and from no list of names of its own. A row's sentence that
 * says no force stands prints only where none does.
 * @param {{ institutions?: unknown } | null | undefined} r
 * @returns {boolean}
 */
export const forceStands = (r) => {
  const f = standingDefenseForces(r);
  return f.garrison.present || f.militia.present || f.watch.present || defenseFactsOf(r).hasMercenary; // a free company's hall is a hired company, as the guard's line reads it
};

/** Every band: a sentence that judges nothing is true under each. */
const BANDS = Object.freeze(['STRONG', 'ADEQUATE', 'WEAK', 'CRITICAL']);

/**
 * The first of a branch's sentences whose words are true under the band its row prints, or '' (the band alone).
 * @param {ReadonlyArray<[string, ReadonlyArray<string>]>} lines @param {string} band @returns {string}
 */
const trueUnder = (lines, band) => (lines.find(([, bands]) => bands.includes(band)) || [''])[0];

/**
 * C-L7: a threat bar's colour is the band its row prints (UPKEEP-8 for Economic Survival; UPKEEP-9 for Invasion & War
 * and Internal Security, the chair's ruling of 2026-11-14): green where Strong, amber where Adequate, red below.
 * @param {string | null} band @returns {string}
 */
const bandBarColor = (band) => (band === 'STRONG' ? '#1a4a2a' : band === 'ADEQUATE' ? '#7a5010' : '#8b1a1a');

/**
 * WHAT MONEY THE PLACE HAS TO MEET A CRISIS: the Economic Survival row's own band, read from its ONE home
 * (`defenseScoreBands.js :: economicSurvivalBandOf`, COHERENCE-UPKEEP-6, the chair's ruling A), the band its
 * badge, its colour, the screen's row and the guard's purse clauses read. Its score is paid at the standing label.
 * @param {{ defenseProfile?: { scores?: { economic?: unknown } | null } | null } | null | undefined} r
 * @returns {'long' | 'short' | 'late' | 'none'}
 */
const moneyRungOf = (r) => {
  const band = economicSurvivalBandOf(r);
  return band === 'STRONG' ? 'long' : band === 'ADEQUATE' ? 'short' : band === 'WEAK' ? 'late' : 'none';
};

/** The top of the Weak band: the highest a famine-struck place's disaster readiness may read. */
export const FAMINE_DISASTER_CEILING = SCORE_BAND_CUTS.adequate - 1;

/**
 * The fields the famine and disaster-readiness readers consult.
 * @typedef {{
 *   defenseProfile?: { scores?: { disaster?: number, economic?: number } | null } | null,
 *   economicState?: {
 *     foodSecurity?: { foodRecord?: { band?: unknown } | null, resilienceScore?: number } | null,
 *     compound?: { inst?: { hasGranary?: unknown, hasHospital?: unknown, hasChurch?: unknown } | null } | null,
 *   } | null,
 * } | null | undefined} FamineReadinessRecord
 */

/**
 * Is the place in an active famine, by the one food record? Read, never re-derived.
 * @param {FamineReadinessRecord} r
 * @returns {boolean}
 */
export function inActiveFamine(r) {
  return r?.economicState?.foodSecurity?.foodRecord?.band === 'famine';
}

/**
 * The Disasters & Famine row's ONE readiness score — the stored disaster score (re-judged by
 * the world pulse as the campaign advances), else the food model's resilience score, else the
 * legacy blend — held to the top of Weak under an active famine.
 * @param {FamineReadinessRecord} r
 * @returns {number}
 */
export function disasterReadinessScore(r) {
  const scores = r?.defenseProfile?.scores || {};
  const f = r?.economicState?.compound?.inst || {};
  const raw = scores.disaster
    ?? r?.economicState?.foodSecurity?.resilienceScore
    ?? Math.round((((scores.economic || 0) * 0.4) + (f.hasGranary ? 60 : 20) + (f.hasHospital ? 70 : f.hasChurch ? 40 : 10)) / 2);
  return inActiveFamine(r) ? Math.min(raw, FAMINE_DISASTER_CEILING) : raw;
}

/**
 * The famine's own sentence. It names the famine and nothing in store: stored food is the
 * Economy tab's row, and its siege reading is the Food endurance line beside these bars (the
 * owner's word, 2026-11-03; tests/domain/defenseWordsFindings.test.js pins the tab's silence).
 */
export const FAMINE_SENTENCE = 'The famine has already come.';

/**
 * The healer named by what it is: a monastic house's infirmary, or a healer.
 * @param {string|null} healerName the roster name from `defenseFactsOf`
 * @returns {string}
 */
export function healerSubject(healerName) {
  return /monaster|friary|infirmar/i.test(String(healerName || '')) ? 'The monastic infirmary' : 'A healer';
}

/** The lead an outbreak in force gives the care sentence, and the clergy's sentence it keeps after it. */
const OUTBREAK_LEAD = 'The outbreak has come.';
const CLERGY_CARE = 'Clergy dress wounds here, but can do less than a hospital.';

/**
 * ⭐ AN OUTBREAK IN FORCE IS NOT A HYPOTHESIS (TAIL-DISPLAY-CIVIC-2, READ-ALL-3 20491 26932 27231, the exports' read): the
 * care sentence spoke of what "a plague would" do and what "an outbreak would" outrun in towns where the record's own
 * crisis is the outbreak (`crisisOf(...).has('plague_onset')`, the one crisis reader). There the row says the outbreak has
 * come and who tends it, from the same roster facts; elsewhere it reads as before. The clergy sentence, true under an
 * outbreak, keeps its words after the outbreak's lead (a line is in its pool unless the town makes it false). Its
 * no-house twin names houses, not people: the outbreak's own stand-in ("Tends the sick", `crisisCast.js`) is a person,
 * and no house of care is kept.
 * @param {{ hasHospital: boolean, hasHealer: boolean, healerName: string|null }} facts @param {boolean} clergy
 * @param {boolean} outbreak @param {string} [house] the hospital as the page names it (`sickHouseWord`) @returns {string}
 */
export function careSentence(facts, clergy, outbreak, house = 'hospital') {
  if (outbreak) {
    return facts.hasHospital
      ? `The outbreak has come. The sick can be isolated in the ${house}.`
      : facts.hasHealer
        ? `The outbreak has come, and ${healerSubject(facts.healerName).replace(/^\w/, (ch) => ch.toLowerCase())} treats the sick one at a time.`
        : clergy
          ? `${OUTBREAK_LEAD} ${CLERGY_CARE}`
          : 'The outbreak has come, and no house here is kept to treat the sick.';
  }
  return facts.hasHospital
    ? `The ${house} can isolate the sick and keep an outbreak from spreading.`
    : facts.hasHealer
      ? healerSubject(facts.healerName) + ' treats the sick one at a time, and could not keep up with an outbreak.'
      : clergy
        ? CLERGY_CARE
        : 'Nobody here treats the sick, and a plague would run until it burned out.';
}

/**
 * ⭐ QUIET COUNTRY IS NOT SAID OF A PLACE UNDER ARMS (TAIL-DISPLAY-CIVIC-2, READ-ALL-3 22279 22277 22278 27635): the heartland
 * lines call the country quiet and its threats internal; under a siege, an occupation or a war (the threat family's
 * armed kinds and `wartime`) the danger is armed men from outside, and under a monster pressure creatures press even
 * here. There the row takes one twin, true under every band; elsewhere the heartland lines read as before.
 * @param {ReturnType<typeof crisisOf>} c @returns {string | null}
 */
function heartlandUnderArms(c) {
  if (c.has('monster_pressure')) return 'Heartland country, but creatures are pressing on it now.';
  if (c.has('under_siege') || c.has('occupied') || c.has('wartime')) return 'Few creatures trouble this country. The danger now is from armed men.';
  return null;
}

/**
 * @param {any} r A settlement object (reads `defenseProfile`, `economicState`,
 *   and `config`; tolerant of missing fields via optional chaining).
 * @returns {{label: string, color: string, assess: string}[]}
 *
 * NO ICON FIELD (owner icon-sweep directive, 2026-08-03). Each row previously
 * carried an empty-string icon slot — residue of an earlier emoji strip — which
 * the DefenseTab rendered as an empty span that still consumed its flex gap. The
 * label carries the meaning; the slot and its phantom spacing are both gone.
 * Do not reintroduce the slot: tests/lint/copyCorruption.test.js SIG 1 bans it.
 */
export function buildThreatAssessment(r) {
  const d = defenceAsManned(r) || {}; // ROUND 2 (6)
  const scores = d.scores || {};
  // FR19 item 6: this assessment reads no stamped `compound.inst` flag (the internal line reads the live roster)
  const threat = r?.config?.monsterThreat || 'frontier';
  const facts = defenseFactsOf(r);
  const { hasWalls, hasGarrison, hasMilitia, hasCharter } = facts;
  // The enclosure by its own kind: a palisade is never called walls, stone walls never a palisade.
  const palisade = facts.wallKind === 'palisade';
  const force = forceStands(r);
  const crisis = crisisOf(r);
  const result = [];

  const monColor = threat === 'plagued'
    ? '#8b1a1a'
    : threat === 'frontier'
      ? '#7a5010'
      : '#1a5a28';
  // F3 (UPKEEP-8, the chair's ruling (b)): each sentence is printed only under the bands its own words are true of.
  // A branch offers its sentence and, where its contradicted cell held fifteen rows or more, ONE twin that says what
  // the place holds and what its country asks; a row with no true sentence prints its band alone.
  const monBand = beastsReadinessOf(r).grade; // P9 (G22): read against the need
  const milBand = scoreBand(scores.military || 0);
  const wallWord = palisade ? 'a palisade' : 'walls';
  /** @type {Array<[string, ReadonlyArray<string>]>} */
  let monLines = [];
  if (threat === 'plagued') {
    if (hasWalls && hasGarrison) {
      monLines = [['An embattled region, with creatures always at its edges. ' + (palisade ? 'A palisade' : 'Walls') + ' and a garrison make it a place to live in, as long as both are kept up. '
        + (hasCharter
          ? 'The charter hall sends specialists against monsters.'
          : 'There are no monster hunters here, so everything falls to the garrison.'), ['ADEQUATE', 'STRONG']]];
    } else if (hasWalls && hasMilitia) {
      monLines = [['An embattled region, with ' + (palisade ? 'a palisade' : 'walls') + ' and a citizen militia to hold it. The watches are thin, and several attacks at once would break through. '
        + (hasCharter
          ? 'The charter hall can send specialists.'
          : 'There are no monster hunters here.'), ['ADEQUATE', 'WEAK']],
      [`An embattled region, and only ${wallWord} and a citizen militia to hold it.`, ['WEAK', 'CRITICAL']]];
    } else if (hasCharter && !hasWalls) {
      // UPKEEP-12 (H2, the chair's ruling (b)): NO PERIMETER reads the walls fact the page's own walls line reads.
      monLines = [['No walls, but the charter hall sends specialists against the larger threats. A creature that gets past them is among the houses at once.', ['ADEQUATE', 'WEAK']]];
    } else if (hasWalls && !force) {
      monLines = [[palisade
        ? 'A palisade stands, but there are too few people to keep a watch on it.'
        : 'Walls stand, but there are too few people to keep a watch on them.', ['WEAK', 'CRITICAL']]];
    } else if (hasGarrison) {
      monLines = [['With no walls, the garrison has to fight in the open, and creatures can come from any side.', ['ADEQUATE', 'WEAK']]];
    } else if (!force && !hasWalls) {
      monLines = [['An embattled region, with no organized defence and no walls. People survive by knowing where to run.', ['CRITICAL']]];
    }
  } else if (threat === 'frontier') {
    if (hasWalls && hasGarrison) {
      monLines = [['Frontier country. ' + (palisade ? 'A palisade' : 'Walls') + ' and a garrison turn most creatures away. '
        + (hasCharter
          ? 'The charter hall handles anything beyond the garrison\u2019s usual work. '
          : '')
        + 'That is enough against the creatures here.', ['STRONG', 'ADEQUATE']]];
    } else if (hasWalls && hasMilitia) {
      monLines = [[(palisade ? 'A palisade' : 'Walls') + ' and a militia, as most frontier places have. They can deal with most creatures, but not with several attacks at once.'
        + (hasCharter
          ? ' The charter hall sends specialists when the militia is not enough.'
          : ''), ['ADEQUATE']]];
    } else if (hasGarrison || hasMilitia) {
      const held = hasGarrison ? 'a garrison' : 'a militia';
      monLines = [['Frontier country, with ' + held
        + ' but no walls, so an attacker can choose where to strike. That is enough for the usual dangers, but a planned attack would get through.', ['ADEQUATE', 'WEAK']],
      [`Active frontier, with ${held} but no walls, which is too little against the creatures here.`, ['CRITICAL']]];
    } else if (!force) {
      monLines = [['There is wild country all round and nobody organized to meet it, so any large creature would get in.', ['WEAK', 'CRITICAL']]];
    } else if (hasWalls && standingDefenseForces(r).watch.present) {
      monLines = [[`Active frontier, with ${wallWord} and a watch to meet what comes.`, BANDS]];
    }
  } else if (heartlandUnderArms(crisis)) {
    monLines = [[/** @type {string} */ (heartlandUnderArms(crisis)), BANDS]];
  } else {
    if (hasWalls && hasGarrison) {
      monLines = [['Quiet country, and far more defences than it calls for.', ['STRONG']]];
    } else if (hasWalls || force || hasCharter) {
      monLines = [['Safe heartland, where few creatures come. The defences kept here are enough for them.', ['ADEQUATE', 'STRONG']],
        ['Quiet country, and few defences are kept.', ['WEAK', 'CRITICAL']]];
    } else {
      monLines = [['Quiet country, so no organized defence is kept and none is needed.', ['ADEQUATE', 'STRONG']],
        ['Quiet country, but there is no organized defence at all.', ['WEAK', 'CRITICAL']]];
    }
  }
  const mon = beastsNow(r) ?? (threat === 'heartland' ? null : beastsTooFew(r)) ?? trueUnder(monLines, monBand); // ROUND 2 (4, 6)
  result.push({
    label: 'Beasts & Monsters',
    color: monColor,
    assess: mon, // '' where no sentence is true of what stands under the band: the row prints its band alone
  });

  // C-L7 (UPKEEP-9, the chair's ruling of 2026-11-14 01:30): the bar's colour reads the band its row prints, as the
  // Economic Survival bar does, not cuts of its own (60/35 against the band's 65/40).
  const milColor = bandBarColor(milBand);
  /** @type {Array<[string, ReadonlyArray<string>]>} */
  let milLines = [];
  if (hasWalls && hasGarrison) {
    // no word of the food here: the page's one reading of the stores is the Food endurance line (the owner's word of 2026-11-03)
    milLines = [[`${palisade ? 'A palisade' : 'Walls'} and a professional garrison make raiders and most armies think twice${openHarbour(r) ? ' about coming by land' : ''}.`, ['STRONG', 'ADEQUATE']]];
  } else if (hasWalls && hasMilitia) {
    milLines = [[(palisade ? 'A palisade' : 'Walls') + ' and armed citizens can turn raiders away, but they are not enough against an army that brings siege gear.', ['ADEQUATE', 'WEAK']],
      [palisade ? 'A palisade and armed citizens who know how to hold it.' : 'Walls and armed citizens who know how to hold them.', ['STRONG']]];
  } else if (hasWalls && !force) {
    // under a siege the townsfolk are on the walls (`forceTruths.js :: invasionNow`, ROUND 2 (4))
    milLines = [[palisade
      ? 'A palisade stands, but nobody is organized to man it. A determined attacker with ladders and time would take it.'
      : 'Walls stand, but nobody is organized to man them. A determined attacker with ladders and time would take them.', ['WEAK', 'CRITICAL']],
    [palisade
      ? 'There is a palisade, but nobody is organized to man it. It would slow a raid and no more.'
      : 'There are walls, but nobody is organized to man them. They would slow a raid and no more.', ['ADEQUATE']]];
  } else if (hasWalls && standingDefenseForces(r).watch.present && !hasGarrison && !hasMilitia) {
    milLines = [[palisade ? 'A palisade stands, and the watch would have to hold it.' : 'Walls stand, and the watch would have to hold them.', BANDS]]; // ROUND 2 (13): the watch was never meant for war
  } else if (hasGarrison) {
    milLines = [['A professional garrison can deal with raiders, but without walls it could not stand a siege.', ['ADEQUATE', 'WEAK']]];
  } else if (hasMilitia) {
    milLines = [['Armed citizens who know their ground would do well against raiders, but not against a trained army.', ['ADEQUATE', 'WEAK']],
      ['Armed citizens who know their ground, but too few to turn back any force that comes in earnest. There are no walls.', ['CRITICAL']]];
  } else if (!hasWalls) {
    const armyHere = crisis.has('under_siege') || crisis.has('occupied') || crisis.has('wartime');
    milLines = [[armyHere ? 'No walls, and no force that could keep an army out.' : `No walls and no garrison. An army could not be kept out${whyPassedBy(r)}.`, ['WEAK', 'CRITICAL']],
      [armyHere ? 'No walls, and no force that could keep an army out.' : someoneArmed(r) ? 'No walls or garrison. There is enough here to turn away raiders, but not an army.' : unarmedLine(r), ['ADEQUATE']]]; // ROUND 2 (4)
  }
  const milSaid = invasionNow(r) ?? (crisis.has('under_siege') ? null : invasionTooFew(r)) ?? trueUnder(milLines, milBand); // ROUND 2 (4, 6)
  const mil = crisis.has('occupied') ? milSaid : saidOfTheirArms(milSaid, r); // under an occupation the arms and the works are the occupiers'
  result.push({
    label: 'Invasion & War',
    color: milColor,
    assess: mil,
  });

  const intColor = bandBarColor(scoreBand(scores.internal || 0)); // C-L7 (UPKEEP-9): the band its row prints
  const sl = safetyShownOf(r).label || 'Moderate';
  // AR-6 (the chair's ruling of 2026-12-04; the lead-in for the owner's veto list, "Internal security: " -> "Safety: "): the
  // line prints the SAFETY label, so its lead-in names that measure in the product's own word for it (the Overview's and the
  // Defense section's "Safety" row), never the readiness row's name it sits under.
  let intA = 'Safety: ' + statusCase(safetyShownOf(r).band || sl) + '. ';
  // TAIL-DISPLAY-CIVIC-2 (READ-ALL-3 29824): a plain "Dangerous" is the crime ratio's own band and names its danger; a
  // label that names its cause after a dash ("Dangerous — Monster Threat", "— Plague Conditions") has named it, and
  // "organised crime" beside it named another (the governance account's law, `governanceAccount.js :: adverseSafetyWord`).
  if (sl.includes('Dangerous') && !/\s—\s/.test(sl)) {
    intA += organizedCrimeStands(r) ? 'Violence and organized crime are the main danger here. ' : 'Violence and theft are the main danger here. '; // ROUND 2 (3)
  }
  // TAIL-DISPLAY-CIVIC-2 (READ-ALL-3 28629): the court fact is a house that hears cases (a courthouse, or the town or
  // city hall, or the assembly: `defenseFacts.js :: COURT_RE`), so the court-without-gaol line says cases are heard, not
  // that "a court" stands where the roster lists a town hall.
  const court = courtHoldersOf(r).length > 0, prison = defenceOf(r).prison, judges = judgesByNameOf(r); if (judges) { // ROUND 1 (D1): the printed name says who judges
    intA += `${judges.who.charAt(0).toUpperCase()}${judges.who.slice(1)} ${judges.many ? 'hear' : 'hears'} cases here. There is ${prison ? 'a' : 'no'} gaol.`;
  } else if (court && prison) { // FR19 item 6: the Legal row's court and live prison, not `compound.inst`
    intA += 'Arrest, trial and gaol all work here.';
    if (/^(?:Unsafe|Dangerous)$/.test(sl) || crimeWaveStands(r)) intA += ' Even so, there is more crime than they can deal with.';
  } else if (court) {
    intA += 'Cases are heard here, but there is nowhere to hold anyone.';
  } else if (prison) {
    intA += 'People are locked up without trial.';
  } else {
    intA += courtOfLaw('There is no court and no gaol.', r);
  }
  result.push({
    label: 'Internal Security',
    color: intColor,
    assess: intA,
  });

  // C-L7 (UPKEEP-8): the bar's colour reads the band its row prints (the Economic Survival band's ONE home), not cuts of its own.
  const econBand = economicSurvivalBandOf(r);
  const econColor = bandBarColor(econBand);
  let econA;
  const money = moneyRungOf(r);
  // Where the crisis has lowered the word the page prints, the money that can pay was laid by before it: one clause,
  // the crisis named by the two-label sentence's own home (COHERENCE-UPKEEP-7, the third read's 1b-M3).
  const laid = laidByBeforeCrisis(r);
  const laidClause = laid ? `, ${laid}` : '';
  // AR-7 / AR-7b (the chair's rulings of 2026-12-04; for the owner's veto list): the defense desk's own prosperity reader (its
  // row's mark "prosperity: ≥ prosperous", read through factsOf). Where it holds, the page calls the town well off and the
  // desk's drawn row sentence already says so in the print's section 10, so no lead that denies the money prints here: the
  // denying clause is withheld and the rest of the line printed (the fallback where nothing else is left).
  const wellOff = money === 'late' || money === 'none'
    // AR-7c (the fifteenth chair's ruling, 2026-12-05; PDF-CURE): widened by one tier, Comfortable or better (the snapshot's
    // "Comfortable prosperity cushions shocks" stood beside "Money is already short" in 123 of 1,200 births); the same words
    // ROUND 1, wealth: one step wider again, Moderate or better: "Money ... is neither comfortable nor tight" beside "Money is already short"
    ? atomHolds('prosperity: ≥ moderate', /** @type {Parameters<typeof atomHolds>[1]} */ (factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (r))))
    : false;
  // SLIPS (9, 100, 125, 178, 285): one truth of the money. Below Adequate the desk's row above and the vocabulary's atom
  // (`nothing laid by`) say that nothing is laid by, so no line here empties reserves; a rich place has a little (the row's
  // own line there). Pay is "late" only where somebody is paid (`facts/orderForce.js`): volunteers are not.
  const paid = orderForceOf(r).paid && !crisis.has('occupied'); // ROUND 2 (force, 4): under an occupation no defenders of the place's own are named
  const kept = atomHolds('prosperity: \u2265 prosperous', /** @type {Parameters<typeof atomHolds>[1]} */ (factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (r))));
  const nothing = kept ? 'What is laid by would not last a long crisis' : 'Nothing is laid by for a long crisis';
  if (money === 'long' && owesDebtShown(r)) {
    econA = 'There is money for a long crisis, but the debt would have to be met from it too.';
  } else if (money === 'long') {
    econA = `Money enough to ride out a long crisis${laidClause}: emergency measures can be paid for, and `
      + (hasGarrison && !crisis.has('occupied') ? 'the garrison kept paid' : paid ? 'the defenders kept paid' : 'the place kept going')
      + ' while it lasts.';
  } else if (money === 'short') {
    econA = `Money enough for a short crisis${laidClause}; a long one would use up the reserves within months.`;
  } else if (wellOff) {
    econA = `${nothing}.`; // AR-7, AR-7b: no lead that denies the money beside a page that calls the place well off
  } else if (money === 'late') {
    econA = paid ? 'The defenders are already paid late, and nothing is laid by for a long crisis.'
      : 'Money is already short, and nothing is laid by for a long crisis.'; // EXPORTS-B1 (ruling C): no defenders to pay late where none is paid
  } else {
    econA = 'There is no money to meet a crisis, let alone a long one.';
  }
  result.push({
    label: 'Economic Survival',
    color: econColor,
    assess: econA,
  });

  // ⛔ NO STORED-FOOD OR GRANARY SENTENCE ON THE DEFENSE TAB (the owner's word, 2026-11-03:
  // "Do add storehouse months the economy tab."). Stored food is the Economy tab's, printed once
  // in months; this row speaks of who tends the sick, and of a famine by name (F9 unit 1).
  // Under an active famine the row's sentence names it first (F9 unit 1).
  const care = careBesideTheMark(careSentence(facts, clergyStand(r), crisis.has('plague_onset'), sickHouseWord(r)), r);
  const disA = inActiveFamine(r) ? `${FAMINE_SENTENCE} ${care}` : care;
  result.push({
    label: 'Disasters & Famine',
    color: '#1a4a5a',
    assess: disA,
  });

  return result.map((row) => ({ ...row, assess: saidOfMany(row.assess, r) })); // a city's several guilds, a metropolis's hospitals
}
import { saidOfMany } from './oneHouseOrMany.js';
import { beastsReadinessOf } from '../facts/beastsReadiness.js'; // P9 (RULING G22): the beasts grade read against the need; at the end of the file, so no cited line moves

/** The five threats as a page prints them (W3 of the table of every list): the stored label stays the key every score, sentence and test reads. */
const THREAT_PRINTED = Object.freeze({
  'Beasts & Monsters': 'Beasts and monsters',
  'Disasters & Famine': 'Disasters and famine',
  'Economic Survival': 'Economic survival',
  'Internal Security': 'Internal security',
  'Invasion & War': 'Invasion and war',
});
/** @param {string} label @returns {string} */
export const threatLabelPrinted = (label) => THREAT_PRINTED[/** @type {keyof typeof THREAT_PRINTED} */ (label)] ?? label;
/** The same reader, by the name the lists' lane gave it. */
export const threatPrinted = threatLabelPrinted;

// ── SLIPS (2026-12-25; docs/chair/2026-12-25/slips/defence.md) ── at the END, so no cited line above moves.
import { orderForceOf } from '../facts/orderForce.js'; import { crimeWaveStands } from '../facts/lawBand.js';
import { nothingLaidByShown, owesDebtShown } from './solvencyShown.js';
import { INSTITUTION_KIND_PATTERNS } from '../facts/institutions.js'; import { liveInstitutions } from '../institutions/institutionRoster.js';
import { institutionDisplayNameShownIn } from './institutionDisplayNameShown.js';

/**
 * CAN THE PLACE SEE OFF A RAID (17, 32, 121)? The answer the Invasion & War row gives in every branch above: yes where its band is
 * Adequate or better, and at Weak where a garrison, a militia or a hired company stands ("could turn raiders away", "would do well
 * against raiders"). The posture's lines that say the place could not hold off a raid read it (`postureLineDisqualifiers.js`).
 * @param {{ defenseProfile?: { scores?: { military?: unknown } | null } | null, institutions?: unknown } | null | undefined} r
 * @returns {boolean}
 */
export function raidSeenOff(r) {
  const score = defenceAsManned(r)?.scores?.military;
  if (typeof score !== 'number' || !Number.isFinite(score)) return false;
  const band = scoreBand(score);
  if (band === 'STRONG' || band === 'ADEQUATE') return someoneArmed(r);
  const f = standingDefenseForces(r);
  return band === 'WEAK' && (f.garrison.present || f.militia.present || defenseFactsOf(r).hasMercenary);
}

/**
 * THE HOUSE THAT TENDS THE SICK, BY THE NAME THE PAGE GIVES IT (142): "hospital" where its printed name says so, else that name
 * ("the healing temple"), as Institutions prints it.
 * @param {unknown} r @returns {string}
 */
export function sickHouseWord(r) {
  const names = liveInstitutions(/** @type {never} */ (r)).map((i) => String(/** @type {{ name?: unknown }} */ (i)?.name ?? '')).filter((n) => INSTITUTION_KIND_PATTERNS.hospital.test(n))
    .map((n) => String(institutionDisplayNameShownIn(n, /** @type {never} */ (r)) || n));
  if (!names.length || names.some((n) => /hospital/i.test(n))) return 'hospital';
  return names[0].charAt(0).toLowerCase() + names[0].slice(1);
}

/**
 * WHETHER THE PAGE SAYS THAT MONEY IS SHORT (178): the Economic Survival row reads Weak or Critical, and the page does not call the
 * place well off (AR-7c's reading above). Elsewhere a row's shortfall is said without that lead.
 * @param {unknown} r @returns {boolean}
 */
export const moneyShortShown = (r) => nothingLaidByShown(r)
  && atomHolds('prosperity: \u2265 moderate', /** @type {Parameters<typeof atomHolds>[1]} */ (factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (r)))) !== true;

// ── ROUND 1 (2026-12-25; docs/chair/2026-12-25/round-1/defence.md) ── at the END, so no cited line above moves.
import { armsShortHere, courtOfLaw, judgesByNameOf, openHarbour, someoneArmed, whyPassedBy } from './defenceTruths.js';

/**
 * WHETHER A RAID GETS THROUGH (5): only where the Invasion & War row says so, Weak or Critical with nobody to see it off. Where the band
 * is higher and nobody is under arms (magic, faith or quiet ground lifts it) the page says neither.
 * @param {Parameters<typeof raidSeenOff>[0]} r @returns {boolean}
 */
export function raidGetsThrough(r) {
  const score = defenceAsManned(r)?.scores?.military;
  const high = typeof score === 'number' && Number.isFinite(score) && ['STRONG', 'ADEQUATE'].includes(scoreBand(score));
  return !raidSeenOff(r) && !high;
}

/** An unwalled place with nobody under arms whose band is Adequate (5): what stands there, and no force. @param {unknown} r @returns {string} */
function unarmedLine(r) {
  const magic = defenceHoldsArcane(/** @type {never} */ (r));
  // the country is quiet by its ground, and while no crisis of the threat family stands
  const quiet = String(/** @type {{ config?: { monsterThreat?: unknown } | null } | null} */ (r)?.config?.monsterThreat ?? '') === 'heartland'
    && atomHolds('crisis: threat', /** @type {Parameters<typeof atomHolds>[1]} */ (factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (r)))) !== true;
  const stands = magic ? 'Raiders would have to reckon with the magic here, but an' : quiet ? 'The country around is quiet, but an' : 'An';
  return `No walls, and nobody under arms. ${stands} army could not be kept out.`;
}
import { defenceHoldsArcane } from '../facts/magic.js';

/**
 * THE SICKNESS SENTENCE BESIDE THE MARK (9): the row's mark reckons more than sickness, and its sentence speaks of sickness alone, so where
 * the two pull apart the sentence says that sickness is the weak point, or that the care is not what the place is short of. Stored food
 * stays off this page (the word of 2026-11-03). Under a famine or an outbreak the row's own lead stands.
 * @param {string} care @param {Parameters<typeof disasterReadinessScore>[0]} r @returns {string}
 */
function careBesideTheMark(care, r) {
  if (inActiveFamine(r)) return care;
  const band = scoreBand(disasterReadinessScore(r));
  const good = band === 'STRONG' || band === 'ADEQUATE';
  if (good && /^Nobody here treats the sick/.test(care)) return `Sickness is the weak point: ${care.charAt(0).toLowerCase()}${care.slice(1)}`;
  if (band === 'STRONG' && care === CLERGY_CARE) return `Sickness is the weak point: ${care.charAt(0).toLowerCase()}${care.slice(1)}`;
  return !good && / can isolate the sick and keep an outbreak from spreading\.$/.test(care) ? care.replace(/ and keep an outbreak from spreading\.$/, ', but a bad harvest would be harder to meet.') : care;
}
import { defenceAsManned } from '../facts/worksManned.js';
import { beastsNow, beastsTooFew, invasionNow, invasionTooFew, organizedCrimeStands } from './forceTruths.js'; // ROUND 2 (force.md beside docs/chair/2026-12-25/round-2/ORDER.md)

/** R1 CRISIS (the chair's round 2, class 1): what the row says of the force, where the force goes short of arms. @param {string} said @param {Parameters<typeof armsShortHere>[0]} r @returns {string} */
function saidOfTheirArms(said, r) {
  if (!said || !armsShortHere(r)) return said;
  return `${said.replace('There is enough here to turn away raiders, but not an army.', 'Those who would stand here might turn away raiders, but not an army.')} The defenders are short of arms.`;
}
