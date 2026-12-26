/**
 * scripts/lib/arrowPlates.mjs: THE OUTLINES OF THE ARROW'S TWO BRASS PLATES, in the strip's pixels
 * (public/brand/arrow/arrow-strip.webp), and how much of a pixel an outline covers.
 *
 * Read by scripts/derive-night-arrow.mjs, which blackens the plates' fields by night, and by scripts/derive-brand-marks.mjs,
 * which cuts the name's plate out of the wood for the card of a link. Pure data and arithmetic. Pure ESM, no imports.
 */

/* THE TWO PLATES, read off the day's strip enlarged eleven times: the outer edge of the bright rim, and the field inside the rim's inner line. */
export const NAME_PLATE = Object.freeze({
  from: 124, to: 510,
  rim: [[127.5, 32.5], [134, 28.5], [140, 25], [144, 21], [149, 19], [151, 15.5], [152.5, 12], [156, 10], [161, 9.5], [164, 8], [165.5, 5], [169, 4], [230, 3.5],
    [262, 3], [280, 2.5], [283, 0], [338, 0], [341, 2], [400, 2], [472, 2.5], [473, 6.5], [477, 7], [481, 8.5], [485, 9.5], [488, 13], [489, 17.5], [492, 19.5],
    [497, 24.5], [501, 28], [506, 30.5], [504, 33], [498, 36], [494, 40], [490, 43.5], [488, 49], [485, 53], [477, 54], [474, 55.5], [473, 60], [470, 60.5],
    [400, 58.5], [345, 60], [330, 63], [275, 62], [262, 60], [230, 61], [172, 62], [167, 62.5], [165, 57], [160, 56.5], [154, 55], [151, 51.5], [150, 47.5],
    [145, 45], [139, 41], [134, 36.5], [128.5, 34]],
  field: [[172.5, 9.5], [230, 8.5], [340, 7.5], [400, 7], [467, 7], [467, 10], [468, 15], [470.5, 17.5], [479, 18.5], [480, 22], [483, 26.5], [487, 28.5],
    [487, 31.5], [482, 33], [480, 38], [480, 43], [476, 44.5], [470, 46], [467.5, 50], [467.5, 55], [400, 55], [345, 53.5], [300, 54], [250, 55], [230, 56.5],
    [172.5, 57.5], [171.5, 50], [168, 46.5], [160, 46.5], [157.5, 42], [156, 37], [153, 33.5], [152, 31.5], [156, 28], [158.5, 23], [160, 20.5], [167, 20.5],
    [171, 17], [172, 13]],
  rivets: [[169, 32.5, 6.4], [468, 30.5, 6]],
});
export const BLANK_PLATE = Object.freeze({
  from: 1624, to: 1880,
  rim: [[1628, 31], [1634, 28], [1640, 25], [1643, 20.5], [1648, 19], [1650, 16], [1651.5, 12], [1655, 8.5], [1660, 7.5], [1664.5, 7.5], [1665, 3], [1668, 2],
    [1700, 2], [1740, 1.5], [1838, 2], [1839, 6], [1841.5, 8.5], [1845, 7.5], [1849, 8], [1852, 10.5], [1854.5, 15], [1857, 17.5], [1860, 19], [1864, 23.5],
    [1870, 27], [1876.5, 30], [1876, 33.5], [1871, 37], [1864, 41], [1860, 43.5], [1857, 46], [1855.5, 50.5], [1852, 54], [1845, 55], [1840.5, 55.5],
    [1839, 59.5], [1834, 60], [1800, 59.5], [1790, 60.5], [1760, 61.5], [1740, 61.5], [1715, 61], [1705, 60], [1690, 60], [1667, 60.5], [1664, 60], [1664, 55],
    [1658, 54.5], [1652, 52.5], [1650, 47], [1647, 44.5], [1641, 41], [1636, 36.5], [1630, 33]],
  field: [[1672, 8.5], [1700, 9], [1720, 11], [1750, 11], [1790, 11], [1800, 9.5], [1833, 8], [1834, 14], [1836, 17], [1840, 18.5], [1846, 19.5], [1848, 24],
    [1850, 29], [1850.5, 31], [1849, 36], [1848, 43], [1845, 44.5], [1839, 45], [1835.5, 48], [1834, 54.5], [1800, 53.5], [1770, 51.5], [1730, 52], [1700, 54],
    [1672, 55], [1671.5, 49], [1668, 45], [1662, 43.5], [1659, 38], [1656, 33], [1655, 30], [1658, 25], [1659.5, 20], [1662, 19], [1669, 17.5], [1671.5, 13]],
  rivets: [[1671, 30.5, 6], [1835, 31, 5.6]],
});

const inside = (outline, x, y) => {
  let odd = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i, i += 1) {
    const [[xi, yi], [xj, yj]] = [outline[i], outline[j]];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) odd = !odd;
  }
  return odd;
};
/** How much of a pixel an outline covers, 0 to 1, by sixteen points of it. */
export const cover = (outline, x, y) => {
  let n = 0;
  for (let k = 0; k < 16; k += 1) if (inside(outline, x + ((k % 4) + 0.5) / 4, y + ((k >> 2) + 0.5) / 4)) n += 1;
  return n / 16;
};

/**
 * The name's plate without its painted seal, for the card of a link, where a smaller one with its drips takes the place. Row by
 * row the brass on both sides of the disc and its shadow is carried across; a letter beside it counts as no brass and is not
 * touched. Then the letters after the seal, `rge`, move up to the smaller one.
 * @param {{ data: Uint8Array, width: number, height: number }} strip  RGBA, one byte a channel; changed in place
 * @param {{ cx: number, cy: number, r: number }} seal  the painted disc, in the strip's pixels
 * @param {number} close  how many of the strip's pixels the last three letters move to the left
 */
export function brassUnderSeal(strip, { cx, cy, r }, close) {
  const rows = [];
  for (let y = 7; y < 58; y += 1) {
    const half = Math.sqrt(Math.max(0, (r + 4) ** 2 - (y + 0.5 - cy - 1) ** 2));
    const [arm, foot] = [y > 15 && y < 23 ? 367 : 364, y > 22 && y < 43 ? 410 : strip.width];
    if (half) rows.push({ y, a: Math.max(arm, Math.floor(cx + 0.8 - half)), b: Math.min(foot, Math.ceil(cx + 0.8 + half)) });
  }
  const tone = (y, from, to) => {
    const sum = [0, 0, 0, 0];
    for (let x = from; x < to; x += 1) {
      const p = (y * strip.width + x) * 4;
      if (y < 52 && strip.data[p] < 148) continue;
      for (let c = 0; c < 3; c += 1) sum[c] += strip.data[p + c];
      sum[3] += 1;
    }
    return sum[3] > 1 ? sum.slice(0, 3).map((v) => v / sum[3]) : null;
  };
  const sides = rows.map(({ y, a, b }) => [tone(y, a - 5, a), tone(y, b, b + 5)]);
  for (const k of [0, 1]) {
    const known = sides.map((s, i) => (s[k] ? i : -1)).filter((i) => i >= 0);
    sides.forEach((s, i) => {
      if (s[k]) return;
      const up = known.filter((n) => n < i).pop() ?? known[0], down = known.find((n) => n > i) ?? up;
      const t = down === up ? 0 : (i - up) / (down - up);
      s[k] = sides[up][k].map((v, c) => v * (1 - t) + sides[down][k][c] * t);
    });
  }
  rows.forEach(({ y, a, b }, i) => {
    for (let x = a; x < b; x += 1) {
      const t = (x - a + 1) / (b - a + 1), p = (y * strip.width + x) * 4;
      for (let c = 0; c < 3; c += 1) strip.data[p + c] = Math.round(sides[i][0][c] * (1 - t) + sides[i][1][c] * t);
    }
  });
  for (let y = 9; y < 53; y += 1) for (let x = 410 - close; x < 460 - close; x += 1) {
    const [to, from] = [(y * strip.width + x) * 4, (y * strip.width + x + close) * 4];
    for (let c = 0; c < 3; c += 1) strip.data[to + c] = strip.data[from + c];
  }
}
