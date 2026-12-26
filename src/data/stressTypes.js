// stressTypes.js — PURE DATA (A+ Track H / data-schema.3).
//
// The executable `summary: (r) => …` closures (which captured rngContext.random
// and a runtime-global getInstFlags) were extracted to
// src/generators/stressNarrative.js (stressSummary). This file now holds only
// pure stressor fields — no runtime imports, no RNG capture — and is covered by
// the src/data purity lint (eslint.config.js) + tests/domain/dataPurity.test.js.
// De-minified from original minified identifiers.

// WIRING-W0 (2026-11-07, R-W7 e): the mass migration's ONE catalogue note, written once; its two
// halves (arrivals, departures) are cut from it below rather than restated (WIRING-W0-CLOSE trim).
// W4 PEOPLE second seat (2026-11-07, #30, the owner's style law): the two halves in plain words, each the
// consequence its own direction carries; the catalogue note names both, labelled, and the halves are
// cut from it after their labels, so each string still exists once.
const MIGRATION_ARRIVE = "If people arrive: ";
const MIGRATION_LEAVE = " If people leave: ";
const MIGRATION_VIABILITY_NOTE =
  "If people arrive: food will run short. There will not be work for everyone, and some newcomers will steal. If people leave: taxes will fall short, offices will stand empty, and the fields will lack the hands to work them.";
const MIGRATION_NOTE_CUT = MIGRATION_VIABILITY_NOTE.indexOf(MIGRATION_LEAVE);
/** @param {string} half @returns {string} the half with its first letter raised */
const sentenceOf = (half) => half.charAt(0).toUpperCase() + half.slice(1);

export const STRESS_TYPE_MAP = {
  under_siege: {
    label: "Under Siege",
    colour: "#8b1a1a",
    probability: 0.025,
    requiresTier: null,
    crisisHook:
      "The settlement is surrounded. Someone in the leadership is considering terms. Someone else would rather risk a sortie.",
    // BAR3-PLACES-3 (the chair, 2026-11-15): "Field work and trade have stopped" in every siege town, where the food record still grows
    // 14 to 43 in a hundred of the food (SIEGE_PRODUCTION_KEPT) in all 31 of the 720: trade by road, gate and water stops; a part is still produced (VETOABLE wording)
    viabilityNote:
      "Trade by road, gate and water has stopped, and only part of the usual food is still produced here. The settlement can hold out as long as food and water last.",
    historyColour: "military",
  },
  famine: {
    label: "Famine",
    colour: "#8b5a1a",
    probability: 0.027,
    requiresTier: null,
    // BAR3-PLACES-2 (C4510, 2026-11-15): the slot's holder is the famine's lever (the master fishmonger in 11 of the census's
    // 21 mill towns, the miller, an elder, a reeve), and where the fishery is the source that failed, "has food" was read
    // as the failed good itself: the hook names no good, only a store laid in before the shortage (true of every holder).
    crisisHook:
      "A grain merchant has stores laid in before the shortage, enough to matter. They will sell, but not for money.",
    viabilityNote: "No one can earn a normal living while the famine lasts, and every coin goes on food.",
    historyColour: "economic",
  },
  occupied: {
    label: "Under Occupation",
    colour: "#4a3a6b",
    probability: 0.021,
    requiresTier: null,
    crisisHook:
      "A resistance cell needs outside help, from people who aren't known faces.",
    viabilityNote: "The occupiers take the revenue, and local offices work only under their eye.",
    historyColour: "political",
  },
  politically_fractured: {
    label: "Politically Fractured",
    colour: "#5a4a1a",
    probability: 0.034,
    requiresTier: null,
    crisisHook:
      "Something important (a resource, a prisoner, a decision) is claimed by more than one power at once.",
    viabilityNote:
      "Nothing gets decided, so repairs are put off and problems are left for later.",
    historyColour: "political",
  },
  indebted: {
    label: "Indebted to Outside Power",
    colour: "#1a4a5a",
    probability: 0.036,
    requiresTier: null,
    crisisHook:
      "The creditor has sent someone for one particular thing in place of money, and the locals cannot agree whether to hand it over.",
    viabilityNote:
      "Much of what is earned here goes straight to the creditor, and nothing is left to build with.",
    historyColour: "economic",
  },
  recently_betrayed: {
    label: "Recently Betrayed",
    colour: "#6b1a2a",
    probability: 0.027,
    requiresTier: null,
    crisisHook:
      "The harm from the betrayal is not over, and whoever did it may still be here.",
    viabilityNote: "People no longer trust those in charge, and some of the work that depends on that trust has stopped.",
    historyColour: "political",
  },
  infiltrated: {
    label: "Infiltrated",
    colour: "#1a3a4a",
    probability: 0.023,
    requiresTier: null,
    crisisHook:
      "One decision made no sense. The same person is seen in too many places, and a piece of information has reached the wrong hands.",
    viabilityNote: "Whoever has got inside is after influence, and has taken nothing yet.",
    historyColour: "political",
  },
  plague_onset: {
    label: "Disease Outbreak",
    colour: "#2a5a2a",
    probability: 0.027,
    requiresTier: null,
    crisisHook:
      "The healer who identified the outbreak first has gone quiet. Their last message suggested the disease is not natural, and the way to them lies through a quarantine that is badly kept.",
    viabilityNote: "Fewer people come to market. Travel is discouraged, and some goods stop arriving.",
    historyColour: "disaster",
  },
  succession_void: {
    label: "Succession Void",
    colour: "#5a3a1a",
    probability: 0.03,
    requiresTier: null,
    crisisHook:
      // TAIL-HISTORY batch 1 (the chair's Y2; READ-ALL 00169 HIGH, 04385): "three different powers" and "each office"
      // printed in a thorp of one power and no office; the words now claim no plurality of powers and no office (no
      // atom counts the powers or the offices: a reword, no draw). VETOABLE wording (the owner's).
      "The would-be successors each believe theirs is the legitimate or best claim, and all of them have a point.",
    viabilityNote: "Big decisions wait for a new leader, and in the meantime the place gets by on old habit.",
    historyColour: "political",
  },
  monster_pressure: {
    label: "Beast & Raider Threat",
    colour: "#3a1a1a",
    probability: 0.03,
    requiresTier: null,
    crisisHook:
      "The attacks follow a pattern, so someone must be directing them. It may be a rival lord or a beast of unusual cunning, or something stranger. Anyone who looks carefully will find the evidence.",
    viabilityNote:
      "Trade suffers as carts stop coming. People are afraid, and more is spent on defence.",
    historyColour: "military",
  },
  insurgency: {
    label: "Insurgency",
    colour: "#6b1a3a",
    probability: 0.029,
    requiresTier: null,
    crisisHook:
      "The governing power knows what is happening but cannot admit it in public without legitimizing the insurgency. They need something done but cannot openly ask.",
    // TAIL-HISTORY batch 1 (the chair's Y2; READ-ALL 18890): "some offices" printed in a hamlet of one headman; the
    // households pay or refuse in every place. VETOABLE wording (the owner's).
    viabilityNote:
      "Taxes are disputed, and some households no longer pay at all. The government keeps going out of habit.",
    historyColour: "political",
  },
  religious_conversion: {
    label: "Religious Conversion",
    colour: "#3a1a5a",
    probability: 0.023,
    requiresTier: null,
    crisisHook:
      "Records, oaths, property and sanctuary all depended on the religious authority, which is now contested. Someone is about to exploit that.",
    viabilityNote:
      "The tithe is split, feast days and fairs are held twice over, the old house's property has no clear owner, and trade across the faiths is harder.",
    historyColour: "religious",
  },
  slave_revolt: {
    label: "Slave Revolt",
    colour: "#6b1a1a",
    probability: 0.012,
    requiresTier: "town",
    crisisHook:
      "The leaders of the revolt have demands, some of them negotiable. The governing power has not said so in public, but one of its people is trying to open secret talks.",
    // R-U (CENSUS-2d; the chair's answer 2 to CENSUS-2c): presumes only the enslaved and their revolt.
    // "The slave market's commercial operations are suspended." presumed a slave market, which has
    // no fact home (`institution: slave market` is listed under "needs a home"). W2-FIX-DATA-13 (the chair's 13:01, R3C-REVOLTNOTE):
    // "everyone who keeps order is busy containing the revolt" named keepers of order in 11 of 24 revolt towns with no
    // force; the note now names none (its twin, stressTypesMeta.js, the same words). VETOABLE wording.
    viabilityNote:
      "Owners keep their gangs only on work they can watch, and less gets made while the revolt lasts.",
    historyColour: "political",
  },
  wartime: {
    label: "Wartime",
    colour: "#5a2a0a",
    probability: 0.026,
    requiresTier: null,
    // BAR3-PLACES (H2, 2026-11-15): no crown, no kingdom: a city-state at war answers to no higher lord, so the line names the war's own officers (true wherever it prints).
    crisisHook:
      "An army requisition officer has arrived with orders to take something the settlement cannot spare. The governing power must hand it over, bargain, or find some other way out.",
    viabilityNote:
      "The war takes most of the money. Trade suffers, though a few grow rich on army contracts, and the fields are short of the men called up.",
    historyColour: "military",
  },
  mass_migration: {
    label: "Mass Migration",
    colour: "#2a4a6b",
    probability: 0.025,
    requiresTier: null,
    crisisHook:
      "Whoever takes charge of the migration will decide who may stay and who must go, and will want something in return.",
    viabilityNote: MIGRATION_VIABILITY_NOTE,
    // WIRING-W0 (2026-11-07, R-W7 e): the catalogue's note above describes the TYPE both ways (the
    // compendium reads it); a settlement's entry carries the ONE half its own `direction` names
    // (stressGenerator.js :: buildStressEntry; domain/migrationDirection.js). The halves are the
    // note's own two parts, cut at " Emigration:", so the strings exist once.
    viabilityNoteByDirection: {
      arrivals: sentenceOf(MIGRATION_VIABILITY_NOTE.slice(MIGRATION_ARRIVE.length, MIGRATION_NOTE_CUT)),
      departures: sentenceOf(MIGRATION_VIABILITY_NOTE.slice(MIGRATION_NOTE_CUT + MIGRATION_LEAVE.length)),
    },
    historyColour: "demographic",
    // ONE DIRECTION (lane RUNG2-F13, on the chair's ruling 2 of 2026-10-30, ODQ §934.101): the
    // kind's direction, copied once onto the crisis entry (stressGenerator.js :: buildStressEntry)
    // and read by every migration line through domain/crisis/migrationDirection.js.
    direction: "influx",
  },
};

/** The siege's note at a port with gates in its wall. */
export const SIEGE_AT_A_PORT = 'Trade by road and gate has stopped, little comes in by sea, and only part of the usual food is still produced here. The settlement can hold out as long as food and water last.';
/**
 * The siege's other notes, each naming only the ways in that its place has. No two are admitted of one place: the door takes the twin where a
 * port has gates, else the one row that its place admits (`drawDeclared.js`, which reads one twin of a line). @param {string} of the line they stand in for
 */
const siegeNotesFor = (of) => [
  Object.freeze({ text: SIEGE_AT_A_PORT, twinOf: of, needs: ['route: port', 'gate'] }),
  Object.freeze({ text: 'Trade by road has stopped, little comes in by sea, and only part of the usual food is still produced here. The settlement can hold out as long as food and water last.', needs: ['route: port'], excludes: ['gate'] }),
  Object.freeze({ text: SIEGE_WITH_NO_WAY_NAMED, excludes: ['gate', 'route: port'] }),
  Object.freeze({ text: SIEGE_WITH_NO_WAY_NAMED, needs: ['gate'], excludes: ['navigable', 'route: port'] }),
];
/** The siege's note where no gate stands, or no water to trade by. */
const SIEGE_WITH_NO_WAY_NAMED = 'Nothing comes in or goes out, and only part of the usual food is still produced here. The settlement can hold out as long as food and water last.';

/**
 * THE DECLARED CELLS OF STRESS_TYPE_MAP (CENSUS-2d unit 3; Phase A's ledger
 * `docs/census/declarations/STRESS_TYPE_MAP.json`; the dissolved-twin shape CENSUS-1c keyed by
 * the original's text, accepted by the chair's R-P 3). A crisisHook / viabilityNote that presumes a
 * fact its stressor alone does not guarantee is a sibling set keyed by its own text: the original
 * with its atoms, and its twin (`twinOf`, the complementary atom) where Phase A drafted one. The
 * table's cells stay strings, so its ~20 readers are untouched; the T-branch wiring (CENSUS-1e)
 * resolves a printed cell through `resolveSibling`. A crisis-keyed cell does not re-declare its key
 * (R-B1). Each twin is the chair's ruling (R-G), recorded in docs/CENSUS_2_LANE_2026-11-04.md
 * "CENSUS-2d": a T cell, so a twin moves only the births whose original is refused, once wired.
 * @type {Readonly<Record<string, ReadonlyArray<Readonly<{ text: string, needs?: string[], excludes?: string[], twinOf?: string }>>>>}
 */
export const STRESS_TYPE_SIBLINGS = Object.freeze({
  // a siege from the land leaves a port its sea: a little still comes in by water. R1 CRISIS, class 16: a line that lists the ways in names
  // only those the place has; with no gate, or no water to trade by, the line lists none (a port with no gate keeps its sea)
  [STRESS_TYPE_MAP.under_siege.viabilityNote]: Object.freeze([
    Object.freeze({ text: STRESS_TYPE_MAP.under_siege.viabilityNote, needs: ['gate', 'navigable'], excludes: ['route: port'] }),
    ...siegeNotesFor(STRESS_TYPE_MAP.under_siege.viabilityNote),
  ]),
  // W2-FIX-DATA-7 (2026-11-13; CENSUS-2 kind a, the famine's grain merchant in 25 census towns, every one a thorp or a
  // hamlet): the hook's "A grain merchant" is the slot `crisisHooks.js :: CRISIS_HOOK_SLOTS` fills with the lever's holder,
  // and the lever is a person only where a mill stands (the miller, or a market's trader); where none stands it is the
  // external mill, the slot stays empty and the line names a merchant the place lacks. Measured at bfadaa767 over 1,440
  // births: the slot is empty in exactly the famine towns with no mill (25 census, 28 fresh) and filled in every one
  // with a mill. VETOABLE wording (the owner's).
  [STRESS_TYPE_MAP.famine.crisisHook]: Object.freeze([
    Object.freeze({ text: STRESS_TYPE_MAP.famine.crisisHook, needs: ['institution: mill'] }),
    Object.freeze({ text: 'Someone here still has food put by, enough to matter. They will sell it, but not for money.', twinOf: STRESS_TYPE_MAP.famine.crisisHook, excludes: ['institution: mill'] }),
  ]),
  [STRESS_TYPE_MAP.plague_onset.crisisHook]: Object.freeze([
    Object.freeze({ text: STRESS_TYPE_MAP.plague_onset.crisisHook, needs: ['healer'] }),
    Object.freeze({ text: 'The first person to name the outbreak has gone quiet. Their last message suggested the disease is not natural, and the way to them lies through a quarantine that is badly kept.', twinOf: STRESS_TYPE_MAP.plague_onset.crisisHook, excludes: ['healer'] }),
  ]),
  [STRESS_TYPE_MAP.plague_onset.viabilityNote]: Object.freeze([
    Object.freeze({ text: STRESS_TYPE_MAP.plague_onset.viabilityNote, needs: ['market'] }),
    Object.freeze({ text: 'Travel is discouraged, and some goods stop arriving.', twinOf: STRESS_TYPE_MAP.plague_onset.viabilityNote, excludes: ['market'] }),
  ]),
  [STRESS_TYPE_MAP.religious_conversion.crisisHook]: Object.freeze([
    Object.freeze({ text: STRESS_TYPE_MAP.religious_conversion.crisisHook, needs: ['institution: temple'] }),
  ]),
  [STRESS_TYPE_MAP.religious_conversion.viabilityNote]: Object.freeze([
    Object.freeze({ text: STRESS_TYPE_MAP.religious_conversion.viabilityNote, needs: ['institution: temple', 'market'] }),
    Object.freeze({ text: 'The tithe is split, and the old house\'s property has no clear owner.', twinOf: STRESS_TYPE_MAP.religious_conversion.viabilityNote, needs: ['institution: temple'], excludes: ['market'] }),
  ]),
});

/**
 * SURVEY S-E-3-a (the chair's ruling of 00:08 UTC, 2026-11-29; the twin's words the chair's, for the owner's veto): THE
 * PRINT-ONLY SET a stress entry's stored `crisisHook` is re-answered against where it prints (`crisis/crisisHooks.js ::
 * crisisHookFor`, the one reader of the Crisis tab, the PDF, the Overview and Summary cards and the Quick Guide): the birth
 * set above, plus ONE twin of the religious conversion's hook, which presumes a house of the faith in the place
 * (`institution: temple`, true to its words). The twin is NOT in the birth set: there it would move births (the late re-read
 * of `generators/steps/assembleSettlement.js` would draw it). Read at print only; the stored record is untouched.
 */
/** The note of a migration's arrivals, as an entry stores it. */
const MIGRATION_ARRIVALS_NOTE = sentenceOf(MIGRATION_VIABILITY_NOTE.slice(MIGRATION_ARRIVE.length, MIGRATION_NOTE_CUT));
export const STRESS_TYPE_PRINT_SIBLINGS = Object.freeze({
  ...STRESS_TYPE_SIBLINGS,
  // the port's own line as it was stored before: a port with no gate reads the line that names none
  [SIEGE_AT_A_PORT]: Object.freeze([
    Object.freeze({ text: SIEGE_AT_A_PORT, needs: ['route: port', 'gate'] }),
    ...siegeNotesFor(SIEGE_AT_A_PORT).filter((row) => row.text !== SIEGE_AT_A_PORT),
  ]),
  [STRESS_TYPE_MAP.religious_conversion.crisisHook]: Object.freeze([
    ...STRESS_TYPE_SIBLINGS[STRESS_TYPE_MAP.religious_conversion.crisisHook],
    Object.freeze({ text: 'With the faith in dispute, nobody here is sure any more whose word settles a burial, an oath or a marriage. Someone is about to exploit that.', twinOf: STRESS_TYPE_MAP.religious_conversion.crisisHook, excludes: ['institution: temple'] }),
  ]),
  // ROUND 3, crises (4, 5, 6): two crises on one page do not say two things of one fact. Newcomers do not make food short where it is short already;
  // not every coin goes on food where a war, a creditor or an occupier takes most of them; and no cart is missed where a siege lets none through.
  [MIGRATION_ARRIVALS_NOTE]: Object.freeze([
    Object.freeze({ text: MIGRATION_ARRIVALS_NOTE, excludes: ['crisis: hunger'] }),
    Object.freeze({ text: 'Food is short already, and every newcomer has to be fed. There will not be work for everyone, and some newcomers will steal.', twinOf: MIGRATION_ARRIVALS_NOTE }),
  ]),
  [STRESS_TYPE_MAP.famine.viabilityNote]: Object.freeze([
    Object.freeze({ text: STRESS_TYPE_MAP.famine.viabilityNote, excludes: ['crisis: wartime', 'crisis: indebted', 'crisis: occupied'] }),
    Object.freeze({ text: 'No one can earn a normal living while the famine lasts, and what coin people still have goes on food.', twinOf: STRESS_TYPE_MAP.famine.viabilityNote }),
  ]),
  [STRESS_TYPE_MAP.insurgency.viabilityNote]: Object.freeze([
    Object.freeze({ text: STRESS_TYPE_MAP.insurgency.viabilityNote, excludes: ['crisis: occupied'] }),
    Object.freeze({ text: 'Taxes are disputed, and some households no longer pay at all. Only force keeps the government going.', twinOf: STRESS_TYPE_MAP.insurgency.viabilityNote }),
  ]),
  [STRESS_TYPE_MAP.monster_pressure.viabilityNote]: Object.freeze([
    Object.freeze({ text: STRESS_TYPE_MAP.monster_pressure.viabilityNote, excludes: ['crisis: under_siege'] }),
    Object.freeze({ text: 'People are afraid, and more is spent on defence.', twinOf: STRESS_TYPE_MAP.monster_pressure.viabilityNote }),
  ]),
});

/** POINT 128 (the chair's rulings 128-S7 F5 and 128-S8): the occupation's collaborator sentence, the line's own words less the
 *  party clause. It prints ONLY with the name of a collaborator the crisis cast holds (`crisisHooks.js` CRISIS_HOOK_SLOTS.occupied
 *  carries it after the hook's last sentence); with none it is omitted (the line's no-cast sentence was the party clause
 *  whole), so the hook ends on "…people who aren't known faces." */
export const OCCUPIED_COLLABORATOR_SENTENCE = "The occupation's local collaborators include {holder}.";
