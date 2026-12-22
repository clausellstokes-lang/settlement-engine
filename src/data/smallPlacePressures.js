/**
 * data/smallPlacePressures.js: THE PRESSURE LINE OF A THORP OR A HAMLET WHERE NOTHING ELSE PRESSES (moved letter for letter out of
 * narrativeGenerator.js :: generatePressureSentence by QUILLS 2, so that the forge and the ready texts read one list). A row's
 * declaration is honoured after the forge's one draw.
 */
export const SMALL_PLACE_PRESSURES = Object.freeze([
  { text: 'A dispute over grazing rights and water access has been running for two seasons without resolution.', needs: ['livestock'], excludes: ['grain'] }, // WORDS-2 E3 (RULING G16): only where herding leads (foodSources [grain, livestock, …]: the herds first iff herds and no grain), the fact noGrazingQuarrelOf reads
  { text: 'The harvest was thin this year. Everyone knows it. Nobody is saying it directly.', excludes: ['food: ≥ secure'] }, // WORDS-2 E3 (RULING G13 (3)): never beside a printed Secure
  'A family moved away last spring. The reason is not discussed, but it affected the dynamics here.',
  { text: "The question of who tends the shared fields when the miller's household falls ill has never been properly settled.", needs: ['institution: mill'] },
  'Two families have been in a quiet feud over a boundary marker for longer than anyone can clearly remember.',
  { text: 'The last frost came late and damaged the seedstock. Recovery is possible but the margin is narrow.', excludes: ['food: ≥ secure'] }, // WORDS-2 E3 (G13 (3))
  'A stranger passed through a month ago and asked questions nobody found comfortable.',
]);
