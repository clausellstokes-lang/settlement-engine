/**
 * domain/facts/institutionFlags.js — THE INSTITUTION PRESENCE FLAGS' ONE HOME.
 *
 * `getInstitutionNames(institutions)` classifies a roster into the boolean presence flags a town's
 * condition carries (`economicState.compound.inst`, and its copy under
 * `economicState.safetyProfile.compound.inst`). It moved here byte for byte from
 * `generators/priorityHelpers.js` (where `getInstFlags` still calls it), so that the players'
 * veil can ask the same classifier over the houses a record shows, from the domain side of the
 * boundary. No keyword, order or expression changed in the move.
 *
 * Pure: no randomness, no clock. Imports only domain modules.
 */
import { gangHousesOf } from '../crimeSignal.js';
import { defenseFactsOf } from '../defense/defenseFacts.js';
import { hasMarketInstitution } from './market.js';
import { nativeSemanticNames } from '../content/customContentSemanticAuthority.js';
// Shared phrases hoisted once (train EM-T16's worker buy-back, judgment 214c): each is spelled here and referenced below; every emitted value is byte-identical.
const PROFESSIONAL_CITY_WATCH = 'professional city watch';

// ─── Institution classification ──────────────────────────────────────────────

/** True if any element of nameList contains any of the keywords. @param {string[]} nameList @param {string[]} keywords @returns {boolean} */
const hasAny = (nameList, keywords) =>
  keywords.some(k => nameList.some(n => n.includes(k)));

// Real port infrastructure only — word-bounded so 'Barge and river transport
// company' and 'Teleportation circle' never read as harbours, and 'Airship
// docking' never reads as docks. Matches 'Docks/port facilities',
// "Harbour master's office", 'Shipyard' (and Major port/Navy if ever cataloged).
const PORT_INFRA_RE = /\b(?:port|docks?|harbou?r|shipyard|navy)\b/;

/**
 * Classify a settlement's institution list into boolean presence flags.
 * All comparisons are lowercase; call this once and pass the result around.
 *
 * @param {Array<{name:string}>} institutions
 * @returns {Object} Boolean presence flags
 */
const getInstitutionNames = (institutions = []) => {
  const names = nativeSemanticNames(institutions)
    .map(name => name.toLowerCase());
  const home = defenseFactsOf({ institutions });
  return {
    hasMilitaryInst:  hasAny(names, ['garrison','barracks','guard','watch','citadel','walls','militia','mercenary','navy','charter hall']),
    // UPKEEP-CAPACITY C2 (the chair's G1): the professional city watch is the watch, the top of the watch's ladder,
    // and not a garrison: it opens the watch alone (`hasWatch`), on every home (the defence buckets read the same).
    hasGarrison:      hasAny(names, ['garrison','barracks','professional guard','multiple garrison']),
    // UPKEEP-CAPACITY C3 (the chair's G2): the thorp's Household levy is its militia (the catalogue's militia family
    // row at the thorp), as the defence bucket and the facts home already read it: the rating counts the force the page shows.
    hasMilitia:       hasAny(names, ['citizen militia','militia','household levy']),
    hasWatch:         hasAny(names, ['town watch','city watch',PROFESSIONAL_CITY_WATCH,'village watch']), // F1: the village rung
    // COHERENCE-AGREE: a hired company and a gate are the defence home's answers (defenseFactsOf):
    // this list counted a hireling hall and a veteran's lodge as a company, and a palisade as gates.
    hasMercenary:     home.hasMercenary,
    hasFreeCompany:   hasAny(names, ['free company hall']),
    hasCharterHall:   hasAny(names, ["adventurers' charter hall","adventurers' guild hall","multiple adventurers'","adventurers' guild","hireling hall"]),
    hasWalls:         hasAny(names, ['walls','citadel','gates (if walled)','inner citadel','massive walls','palisade','earthwork']),
    hasGates:         home.hasGate,
    hasPrison:        home.hasPrison, // COHERENCE-AGREE-6 (F8 (ii)): the prison is the defence home's atom (defenseFactsOf.hasPrison)
    // COHERENCE-AGREE: the court is the defence home's answer (defenseFactsOf.hasCourt), the same names
    // off the live roster — a ruined courthouse tries no case.
    hasCourtSystem:   home.hasCourt,
    hasMarket:        hasMarketInstitution(institutions), // CENSUS-1 fact 5: the market home ('black market' and 'stock exchange' are not markets)
    hasGuild:         hasAny(names, ['guild','guild consortium','guild governance']),
    hasMerchantGuild: hasAny(names, ['merchant guild','merchant oligarchy']),
    hasBank:          hasAny(names, ['bank','money changer','counting','stock exchange']),
    hasWarehouse:     hasAny(names, ['warehouse']),
    hasPort:          names.some(n => PORT_INFRA_RE.test(n)),
    hasNavy:          hasAny(names, ['navy','major port']),
    hasGranary:       hasAny(names, ['granar']),
    hasHospital:      home.hasHospital || home.hasHealer, // COHERENCE-AGREE-7 (P1): the defence home's hospital or healer (the plural monasteries tend the sick; a ruined hospital does not)
    hasChurch:        hasAny(names, ['church','cathedral','temple','monastery','friary','shrine','priest','abbey']),
    hasCathedral:     hasAny(names, ['cathedral','great cathedral']),
    hasMonastery:     hasAny(names, ['monastery','friary','major monasteries']),
    hasMagicInst:     hasAny(names, ['wizard','mage','alchemist','enchant','arcane','academy of magic','scroll scribe','spellcasting','hedge wizard']),
    hasMagesGuild:    hasAny(names, ["mages' guild",'mages district','enchanting quarter']),
    hasWizardTower:   hasAny(names, ["wizard's tower",'multiple wizard towers']),
    hasAlchemist:     hasAny(names, ['alchemist shop','alchemist quarter']),
    hasCriminalInst:  hasAny(names, ["thieves' guild",'black market','smuggling','assassins','street gang','front business','gambling den','underground city','multiple criminal']),
    hasThievesGuild:  hasAny(names, ["thieves' guild chapter","thieves' guild (powerful)"]),
    hasBlackMarket:   hasAny(names, ['black market','black market bazaar']),
    hasSmuggling:     hasAny(names, ['smuggling network','smuggling operation']),
    // UPKEEP-9 (#1082): a gang is a gang house (the two GANG_HOUSES_OF counts); a criminal front is not a gang.
    hasGangInfra:     gangHousesOf(names) > 0, // TAIL-CLOSE-SRC-3: the crime home's gang houses (`crimeSignal.js :: gangHousesOf`)
    names,
  };
};

export { getInstitutionNames };
