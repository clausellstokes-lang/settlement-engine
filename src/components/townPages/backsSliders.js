/**
 * townPages/backsSliders.js: THE SLIDERS' RULE on the page of who a house backs (TOWN SECOND 5, unit 3; the owner's words of
 * 2026-12-20, 13:14 UTC: "sliders for each if multiple that cumulatively add up to 100 percent"). Whole points of a hundred. Move one
 * slider, and the others that stand above nought give way or take up in proportion to their own shares, made whole by the largest
 * remainder (then the page's order), so the sum stays one hundred. A power at nought never moves by itself. Where no other power
 * stands above nought, the one that holds the hundred cannot be lowered by itself: it gives way when another is raised. Where no
 * power stands above nought at all, the one moved up takes the hundred.
 *
 * PURE: points in, points out; the same points handed back where the move cannot be made.
 */

/**
 * `total` whole points shared in proportion to `weights` by the largest remainder, ties by order.
 * @param {readonly number[]} weights each above nought @param {number} total @returns {number[]}
 */
function apportion(weights, total) {
  const sum = weights.reduce((acc, w) => acc + w, 0);
  const exact = weights.map((w) => (w / sum) * total);
  const out = exact.map(Math.floor);
  let left = total - out.reduce((acc, v) => acc + v, 0);
  const order = exact.map((v, i) => ({ i, r: v - Math.floor(v) })).sort((x, y) => y.r - x.r || x.i - y.i);
  for (const { i } of order) { if (left <= 0) break; out[i] += 1; left -= 1; }
  return out;
}

/**
 * The points after the slider at `at` is moved to `value`.
 * @param {readonly number[]} points whole, adding up to one hundred (or all nought) @param {number} at @param {number} value
 * @returns {readonly number[]}
 */
export function moveShare(points, at, value) {
  const v = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  if (v === points[at]) return points;
  const others = points.map((p, i) => i).filter((i) => i !== at && points[i] > 0);
  if (!others.length) {
    if (points[at] > 0) return points; // the lone backer cannot be lowered by itself
    if (v === 0) return points;
    return points.map((_, i) => (i === at ? 100 : 0)); // nothing stands above nought: the one moved up takes the hundred
  }
  const shared = apportion(others.map((i) => points[i]), 100 - v);
  const out = points.map((p) => (p > 0 ? p : 0));
  out[at] = v;
  others.forEach((i, k) => { out[i] = shared[k]; });
  return out;
}
