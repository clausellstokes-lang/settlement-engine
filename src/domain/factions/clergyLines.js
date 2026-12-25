/**
 * domain/factions/clergyLines.js: THE CLERGY'S TWO LINES AND THE RANK OF A POWER'S WORD, in a pure leaf (ENGINE-CURE 20; the
 * nineteenth chair's N-107 point 7 (b)). Moved verbatim from `generators/power/claimStanding.js`, which imports them back and
 * re-exports `settleClergyToFinalRoster`, so a change of ruling power (`domain/rulingPower.js`, on the first paint) reads the
 * births' own settler without the generator's tables. Draw-free.
 */

export const CLERGY_AT_MARGINS = 'The clergy stand at the margins of civic life; people respect them, but they have little say in politics.';
/** TAIL-POWERS-B-4 (the chair's P31 (1), vetoable by the owner; batch 6a's form): "at the margins ... leverage is limited" is false
 * of a faith that stands level with or above the seat on the final roster, or at Significant or above; there it takes this twin. */
export const CLERGY_WITH_WEIGHT = 'The faith holds no office in the hall, but people respect it, and its word counts in politics here.';
/** @type {Readonly<Record<string, number>>} */
export const LABEL_RANK = Object.freeze({ Suppressed: 0, Minor: 1, Significant: 2, Strong: 3, Dominant: 4 });

/**
 * Does the faith weigh too much for the margins line? By its word, or level with the seat: from the part of the seat's share at which a tie
 * calls a power about as strong, or one of the three strongest above half of the first, whose card may say that its support is worth buying
 * (`generators/power/factionStanding.js`; SLIPS POWER: "little say in politics" stood beside a faith two points behind the ruler).
 * @param {Record<string, unknown>} f @param {Record<string, unknown> | undefined} seat @param {ReadonlyArray<Record<string, unknown>>} factions
 */
const weighsHere = (f, seat, factions) => (LABEL_RANK[String(f.powerLabel)] ?? 0) >= LABEL_RANK.Significant
  || (!!seat && (Number(f.power || 0) >= Number(seat.power || 0) * 0.85 || oneOfTheThree(f, factions)));

/** One of the three strongest, and above half of the first: the third place's own sentence ("their support is worth buying") asks both. @param {Record<string, unknown>} f @param {ReadonlyArray<Record<string, unknown>>} factions */
export const oneOfTheThree = (f, factions) => {
  const [mine, all] = [Number(f.power || 0), factions.map((x) => Number(x?.power || 0))];
  return all.filter((share) => share > mine).length < 3 && mine * WORTH_BUYING_WITHIN > Math.max(...all);
};
/** A third power is close to the two above it only above the half of the first: 10 beside 68 is not. */
export const WORTH_BUYING_WITHIN = 2;

/**
 * THE CLERGY'S MARGINS ON THE FINAL ROSTER (TAIL-POWERS-B-4, P31 (1)): the margins line is written at the power step, and the
 * density law resizes the roster after it; read once on the final roster (beside keepOneDominant), a non-governing card that
 * stands at or above the seat's power, or holds a label of Significant or above, takes CLERGY_WITH_WEIGHT. Draw-free; mutates
 * the descriptions in place, as settleClaimsToLabel does.
 * @param {Array<Record<string, unknown>> | undefined} factions
 */
export function settleClergyToFinalRoster(factions) {
  if (!Array.isArray(factions)) return;
  const seat = factions.find((x) => x?.isGoverning);
  for (const f of factions) {
    if (!f || f.isGoverning || typeof f.desc !== 'string' || !f.desc.includes(CLERGY_AT_MARGINS)) continue;
    const weighty = weighsHere(f, seat, factions);
    if (weighty) f.desc = f.desc.replace(CLERGY_AT_MARGINS, CLERGY_WITH_WEIGHT);
  }
}

/**
 * THE CLERGY'S TWO LINES AFTER A CHANGE OF RULING POWER (ENGINE-CURE 20), on the rows whose word the transfer moved: as the births
 * end, the settler above reads them (and, ENGINE-CURE 21, its way back where a word fell), and then neither line is printed on the card of the power that holds the seat
 * (`claimStanding.js :: withholdAdvisoryFromHolder`, whose list holds both, cut in its own form). A transfer names that power
 * itself: its winner, handed as its row (no name is read). Draw-free; mutates the rows it is handed.
 * @param {Array<Record<string, unknown>>} factions the roster after the transfer @param {ReadonlySet<Record<string, unknown>>} moved
 * @param {Record<string, unknown> | undefined} holder the winner's row in that roster
 */
export function settleClergyAfterTransfer(factions, moved, holder) {
  if (!moved.size) return;
  settleClergyToFinalRoster(factions.filter((f) => moved.has(f) || f?.isGoverning));
  // ENGINE-CURE 21 (N-110 point 7, the chair's ruling of 04:19 UTC): the shares taken to a hundred LOWER words, so the settler's
  // way back: a moved card that carries the weight line and is no longer weighty by the settler's own predicate takes the margins
  // line again. No new sentence.
  const seat = factions.find((x) => x?.isGoverning);
  for (const f of factions) {
    if (!moved.has(f) || f.isGoverning || typeof f.desc !== 'string' || !f.desc.includes(CLERGY_WITH_WEIGHT)) continue;
    const weighty = weighsHere(f, seat, factions);
    if (!weighty) f.desc = f.desc.replace(CLERGY_WITH_WEIGHT, CLERGY_AT_MARGINS);
  }
  for (const f of factions) {
    if (!moved.has(f) || f !== holder || typeof f.desc !== 'string') continue;
    f.desc = [CLERGY_AT_MARGINS, CLERGY_WITH_WEIGHT].reduce((d, line) => d.replace(`${line} `, '').replace(line, ''), f.desc).trim();
  }
}
