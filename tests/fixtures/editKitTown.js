/** A small hand-made town for the edit kit's cases: a history with a founding, two events and two tensions. */
export function editKitTown() {
  return {
    name: 'Quillmere', tier: 'village', population: 400,
    history: {
      age: 120,
      historicalCharacter: 'A ford town that outlived its bridge.',
      founding: { reason: 'A ford on the salt road.', foundedBy: 'Three drover families.', initialChallenge: 'Spring floods.', overcoming: 'Raised banks of turf.' },
      historicalEvents: [
        { id: 'event.the-long-flood', name: 'The Long Flood', type: 'disaster', description: 'The river stood in the streets for a month.', yearsAgo: 40, severity: 'major', lastingEffects: ['Houses on stilts'] },
        { id: 'event.the-toll-quarrel', name: 'The Toll Quarrel', type: 'political', description: 'The ford toll was fought over for a winter.', yearsAgo: 12, severity: 'minor' },
      ],
      currentTensions: [
        { id: 'tension.ford-rights', type: 'economic', description: 'The ferrymen and the toll-keeper both claim the ford.', severity: 'moderate' },
        { id: 'tension.old-grudge', type: 'social', description: 'The drover families keep an old grudge.', severity: 'low' },
      ],
    },
  };
}
