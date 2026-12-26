/** gmOnlyPlaces.js: the settlements on which it is proved what only the GM sees. */
/** The places every proof is made on: six sizes, one of each in a crisis. @type {ReadonlyArray<[string, string, string[]]>} */
export const GM_PLACES = Object.freeze([
  ['thorp', 'pl-20', []], ['thorp', 'pl-23', ['monster_pressure']],
  ['hamlet', 'pl-4', []], ['hamlet', 'pl-15', ['plague_onset']],
  ['village', 'pl-2', []], ['village', 'pl-10', ['famine']],
  ['town', 'pl-1', []], ['town', 'pl-9', ['under_siege', 'plague_onset']],
  ['city', 'pl-6', []], ['city', 'pl-22', ['infiltrated']],
  ['metropolis', 'pl-16', []], ['metropolis', 'pl-24', ['politically_fractured']],
]);
