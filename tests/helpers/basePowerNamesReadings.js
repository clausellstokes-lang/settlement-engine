/**
 * tests/helpers/basePowerNamesReadings.js: WHAT A STORED TOWN'S POWERS READ AS (POWER LAW 5). The readings the saved-town
 * case pins: each power's kinds (the category stamp, the archetypes, the stored kind's verdicts, its crisis row, its
 * sentence forms, its seat title), the town's guild, the ruler's place, the legitimacy and the income lines.
 */
import { inferFactionCategory } from '../../src/generators/power/factionCategories.js';
import { factionArchetype, printedNameArchetypeOf } from '../../src/domain/factionArchetypes.js';
import { backingArchetypeOf, backingLedger } from '../../src/domain/dossier/powerSupport.js';
import { kindFromName, familiesNamedBy } from '../../src/domain/facts/powerKind.js';
import { faceRowsOfName, stressPowerRowOf } from '../../src/domain/people/stressPowerFaces.js';
import { STRESS_POWER_FACES } from '../../src/data/stressPowerFaces.js';
import { guildOf } from '../../src/domain/facts/guild.js';
import { rulerPlaceOf } from '../../src/domain/factions/rulerPlace.js';
import { withRulerPlaceCut } from '../../src/domain/factions/legitimacyPlace.js';
import { seatMintTitleFor } from '../../src/generators/people/mintTitles.js';
import { pluralPowerName, powerNameWithArticle, powerPossessive, powerSentenceName } from '../../src/data/people/powerSentenceName.js';
import { annotateFactionStanding } from '../../src/generators/power/factionStanding.js';

/** @param {any} town a stored record @returns {any} plain data */
export function readingsOf(town) {
  const powers = town.powerStructure.factions.map((/** @type {any} */ f) => {
    const name = f.faction;
    const row = stressPowerRowOf(town, f);
    return {
      name,
      stamp: inferFactionCategory(name),
      archetype: factionArchetype(f),
      archetypeOfName: factionArchetype(name),
      archetypeOfBareRow: factionArchetype({ faction: name }),
      printedArchetype: printedNameArchetypeOf(name),
      backing: backingArchetypeOf(f),
      backingOfBareRow: backingArchetypeOf({ faction: name }),
      kind: kindFromName(name, { governing: false, label: name, body: null, face: [...faceRowsOfName(name)] }),
      families: familiesNamedBy(name),
      crisisRow: row ? STRESS_POWER_FACES.indexOf(row) : null,
      said: powerSentenceName(name),
      saidWithArticle: powerNameWithArticle(name),
      plural: pluralPowerName(name),
      possessive: powerPossessive(name),
      seatTitle: seatMintTitleFor(name),
    };
  });
  const standing = town.powerStructure.factions.map((/** @type {any} */ f) => ({ faction: f.faction, power: f.power, isGoverning: f.isGoverning, category: f.category, desc: '' }));
  annotateFactionStanding(standing);
  return JSON.parse(JSON.stringify({
    powers,
    guild: guildOf(town),
    rulerPlace: rulerPlaceOf(town),
    legitimacy: withRulerPlaceCut(town).powerStructure.publicLegitimacy,
    incomeLines: (town.economicState?.incomeSources || []).map((/** @type {any} */ l) => ({ source: l.source, share: l.percentage ?? l.share ?? null })),
    backing: backingLedger(town),
    standing: standing.map((/** @type {any} */ f) => f.desc),
  }));
}
