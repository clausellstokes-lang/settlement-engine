/**
 * The line under "Delete ...?" in the Library, for one settlement or several: it names only what these settlements
 * really lose with them (second pass, sheet 8, rows 772, 779 and 780), and ends the same way every time.
 * @param {Array<object|undefined>} saves  the settlements the press would delete
 * @returns {string}
 */
export function deleteDetails(saves) {
  const linked = saves.map((save) => (save?.settlement?.neighbourNetwork || []).length);
  const lost = [];
  if (saves.length === 1) {
    if (linked[0] > 1) lost.push(`Its ${linked[0]} neighbour links go with it.`);
    else if (linked[0] === 1) lost.push('Its neighbour link goes with it.');
  } else if (linked.some(Boolean)) {
    lost.push('Their neighbour links go with them.');
  }
  return [...lost, 'This cannot be undone.'].join(' ');
}
