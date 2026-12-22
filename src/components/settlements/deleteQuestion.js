const isListed = (save) => Boolean(save?.is_public && save?.public_slug);
const isPrivate = (save) => !isListed(save) && save?.visibility === 'unlisted' && Boolean(save?.unlisted_slug);

/**
 * The line under "Delete ...?" in the Library, for one settlement or several: it names only what these settlements
 * really lose with them (second pass, sheet 8, rows 772, 779 and 780), and ends the same way every time.
 * @param {Array<object|undefined>} saves  the settlements the press would delete
 * @param {Array<boolean|null>} bought  for each, whether its PDF was bought: true, false, or null when not known
 * @returns {string}
 */
export function deleteDetails(saves, bought = []) {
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
  const linkedByHand = saves.filter(isPrivate).length;
  if (saves.length === 1) {
    if (listed) lost.push('Its page in the Gallery is deleted too, with its likes and comments.');
    else if (linkedByHand) lost.push('Its private link stops working.');
  } else {
    if (listed === 1) lost.push('1 of them is in the Gallery: its page, likes and comments are deleted too.');
    else if (listed) lost.push(`${listed} of them are in the Gallery: their pages, likes and comments are deleted too.`);
    if (linkedByHand === 1) lost.push('1 of them has a private link, which stops working.');
    else if (linkedByHand) lost.push(`${linkedByHand} of them have private links, which stop working.`);
  }
  // The bought right belongs to the one saved settlement and goes with it (row 780; migration 108's cascade).
  // Only a known "no" for every one says nothing: a reading that failed, or is on its way, is not a "no".
  if (saves.length === 1) {
    if (bought[0] === true) lost.push('Your right to download its PDF goes with it.');
    else if (bought[0] !== false) lost.push('If you bought its PDF, your right to download it goes too.');
  } else if (saves.some((_, i) => bought[i] !== false)) {
    lost.push('If you bought the PDF of one of them, your right to download it goes too.');
  }
  return [...lost, 'This cannot be undone.'].join(' ');
}
