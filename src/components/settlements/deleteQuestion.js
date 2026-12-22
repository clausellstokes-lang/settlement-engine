const isListed = (save) => Boolean(save?.is_public && save?.public_slug);

/**
 * The line under "Delete ...?" in the Library, for one settlement or several: it names only what these settlements
 * really lose with them (second pass, sheet 8, rows 772, 779 and 780), and ends the same way every time.
 * @param {Array<object|undefined>} saves  the settlements the press would delete
 * @param {boolean} [bought]  the one settlement's PDF was bought (said for a single settlement alone, row 780)
 * @returns {string}
 */
export function deleteDetails(saves, bought = false) {
  const linked = saves.map((save) => (save?.settlement?.neighbourNetwork || []).length);
  const lost = [];
  if (saves.length === 1) {
    if (linked[0] > 1) lost.push(`Its ${linked[0]} neighbour links go with it.`);
    else if (linked[0] === 1) lost.push('Its neighbour link goes with it.');
  } else if (linked.some(Boolean)) {
    lost.push('Their neighbour links go with them.');
  }
  // A shared one (row 779): its Gallery page, or its private link, goes with it.
  const listed = saves.filter(isListed).length;
  if (saves.length === 1) {
    if (listed) lost.push('Its page in the Gallery is deleted too, with its likes and comments.');
    else if (saves[0]?.visibility === 'unlisted' && saves[0]?.unlisted_slug) lost.push('Its private link stops working.');
  } else if (listed > 1) {
    lost.push(`${listed} of them are in the Gallery: their pages, likes and comments are deleted too.`);
  }
  // The bought right belongs to the one saved settlement and goes with it (row 780; migration 108's cascade).
  if (saves.length === 1 && bought) lost.push('Your right to download its PDF goes with it.');
  return [...lost, 'This cannot be undone.'].join(' ');
}
