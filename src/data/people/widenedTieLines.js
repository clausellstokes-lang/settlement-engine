/**
 * src/data/people/widenedTieLines.js: the new kinds of tie, as DATA (TIES 2; the owner's order of 2026-12-21,
 * "Update and expand ties and quarrels"; the sheet docs/chair/2026-12-21/twenty-fifth/ties/NEW-LINES.md, part B, for
 * the owner to strike: a struck kind leaves by the revert of its own commit).
 *
 * In every line `r` is the card the kind's row of the sheet names first and `s` the other (the tie draw writes
 * the two in that order: `generators/npc/tieWiden.js :: WIDENED_TIE_FACTS`). desc[i] and tension[i] are written as a
 * pair: one index picks both (`relationshipArchetypes.js :: createTieProseDraw`). Every line is marked
 * `colour: true`: none names a house, an office, a faith or a count of years, so none presumes a fact of the
 * record. `npcData.js` wraps these arrays in its own `pairProse` and joins the kinds into
 * STRESS_ECONOMIC_EFFECTS; each rides one of the ten standing type words, so every reader of a tie's type
 * (the hiding among them) reads a new kind as it reads the standing ones.
 */

/** @typedef {{ name?: string }} TieCard */
/** @typedef {Readonly<{ line: (r: TieCard, s: TieCard) => string, colour: boolean }>} TieRow */

export const WIDENED_TIE_LINES = Object.freeze({
  // K1 ({r} the patron, {s} the client)
  patron_favour: Object.freeze({
    label: 'Patron and Client',
    type: 'patron_client',
    desc: Object.freeze([
      (r, s) => `${r.name} speaks for ${s.name} where ${s.name} would not be heard, and ${s.name} is at ${r.name}'s door whenever ${r.name} sends word.`,
      (r, s) => `${s.name} got a start on ${r.name}'s good word and still works under it. ${r.name} has never let the favour be called a debt.`,
      (r, s) => `${r.name} looks after ${s.name}'s interests and expects ${s.name}'s loyalty in return. Both of them find the price fair.`,
      (r, s) => `When ${s.name} needs a door opened, ${r.name} opens it. When ${r.name} needs a thing done quietly, ${s.name} does it.`,
      (r, s) => `${s.name} is known here as one of ${r.name}'s people, and is treated a little better for it than ${s.name}'s own standing would earn.`,
      (r, s) => `${r.name} has stood behind ${s.name} through two bad seasons. ${s.name} repays it in errands, news and a steady show of respect.`,
      (r, s) => `${s.name} brings ${r.name} the first word of anything worth knowing, and ${r.name} sees that ${s.name} never goes short of work.`,
      (r, s) => `${r.name} could have anyone for the work ${s.name} does, and keeps ${s.name}. Neither of them has ever said why.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${s.name} has been offered better terms by someone ${r.name} dislikes, and has not yet said no.`,
      (r, s) => `${s.name} used ${r.name}'s name last month without asking. ${r.name} heard of it from a stranger.`,
      (r, s) => `${r.name} has asked ${s.name} for something that would cost ${s.name} friends. ${s.name} has asked for a few days.`,
      (r, s) => `${r.name} has asked ${s.name} to do a thing that cannot be done quietly. ${s.name} has not yet answered.`,
      (r, s) => `${r.name}'s standing has slipped this year, and ${s.name} is working out how much of it ${s.name} still needs.`,
      (r, s) => `${s.name} has started to do well without ${r.name}'s help. ${r.name} has noticed, and is deciding whether to be pleased.`,
      (r, s) => `${s.name} has asked ${r.name} to speak for a friend as well. ${r.name} thinks one client's worth of favours is enough.`,
      (r, s) => `${r.name} has taken up a second client who does the same work as ${s.name}, and has not explained it.`,
    ]),
  }),
});

/**
 * THE WIDENING (the sheet, part A): the new kinds that may stand in a rolled kind's place, where their fact holds
 * of the two people. A rolled kind not listed here does not widen.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const TIE_WIDENS = Object.freeze({
  mentor_legacy: Object.freeze(['patron_favour']),
  old_debt: Object.freeze(['patron_favour']),
});
