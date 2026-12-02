/**
 * domain/criminalIncome.js — THE CRIMINAL INCOME ROW's LABEL RULE, spelled ONCE.
 *
 * The economy writes one income row for the criminal economy
 * (`generators/economy/economicState.js`, the block under `blackMarketCapture > 10`) and
 * LABELS IT FROM THE ROSTER's CRIMINAL HOUSES: their labels in
 * `safetyProfile.criminalInstitutions` raise three flags (a guild, a black market, a
 * smuggling network), and the flags choose the row's `source` and its sentence.
 *
 * WHY IT LIVES IN THE DOMAIN (the ledger-leak cure, unit 6d; the chair's ruling LL-12). The
 * gallery veil judges that row at serve time by the SAME rule, over the houses a reader is
 * shown (`display/veilWithheld.js :: withholdHiddenHousesInEconomy`): a row whose label the
 * shown houses do not give is withheld (6i: the label they give must BE the row's label). The
 * domain may not import `src/generators`, so the rule moved here VERBATIM and the generator
 * imports it: one spelling, the birth byte-identical.
 *
 * PURE HEADLESS LEAF: no imports, no state, no clock.
 */

/** @typedef {{ hasGuild: boolean, hasMarket: boolean, hasSmuggling: boolean }} CriminalIncomeFlags */

/**
 * The flags the criminal houses' labels raise (substring tests, as born).
 * @param {ReadonlyArray<unknown>} crimInsts  `safetyProfile.criminalInstitutions`, or the part a reader is shown
 * @returns {CriminalIncomeFlags}
 */
export function criminalIncomeFlags(crimInsts) {
  const labels = crimInsts.filter(/** @returns {inst is string} */ (inst) => typeof inst === 'string');
  return {
    hasGuild: labels.some((inst) => inst.toLowerCase().includes('guild') || inst.toLowerCase().includes('thieves')),
    hasMarket: labels.some((inst) => inst.toLowerCase().includes('black market') || inst.toLowerCase().includes('underground')),
    hasSmuggling: labels.some((inst) => inst.toLowerCase().includes('smuggl') || inst.toLowerCase().includes('front')),
  };
}

/**
 * The row's label.
 * @param {CriminalIncomeFlags} flags @param {number} bmc  `safetyProfile.blackMarketCapture`
 * @returns {string}
 */
export function criminalIncomeLabel(flags, bmc) {
  return flags.hasGuild && flags.hasMarket
    ? 'Criminal Syndicate Revenue'
    : flags.hasGuild
      ? "Thieves' Guild Revenue"
      : flags.hasSmuggling
        ? 'Smuggling Network Revenue'
        : bmc >= 20
          ? 'Shadow Economy (untaxed)'
          : 'Black Market Revenue';
}

/**
 * The row's sentence.
 * @param {CriminalIncomeFlags} flags @param {number} bmc
 * @returns {string}
 */
export function criminalIncomeDesc(flags, bmc) {
  return `An estimated ${bmc}% of economic activity flows through unofficial channels: ${
    flags.hasGuild
      ? 'guild-organised fencing, extortion, and black market trade'
      : flags.hasSmuggling
        ? 'smuggling margins, contraband networks, and protection rackets'
        : 'untaxed trade, fencing, and criminal margins'
  }. This income stays in the settlement but flows to criminal actors, not the public treasury.`;
}

/**
 * The flags that GIVE a label (LL-12's provenance): a house that raises one of them is a house
 * the row's label is derived from. The generic rows (`Shadow Economy (untaxed)`, `Black Market
 * Revenue`) are given by no house: none.
 * @param {unknown} label @returns {ReadonlyArray<keyof CriminalIncomeFlags>}
 */
export function criminalIncomeLabelFlags(label) {
  if (label === 'Criminal Syndicate Revenue') return ['hasGuild', 'hasMarket'];
  if (label === "Thieves' Guild Revenue") return ['hasGuild'];
  if (label === 'Smuggling Network Revenue') return ['hasSmuggling'];
  return [];
}

/**
 * LL-12: is this income row a house-labelled criminal row that the SHOWN houses no longer label?
 * True only when (1) the row is the criminal row and the rule over ALL the criminal houses gives
 * its very label (provenance), (2) that label is one houses give, and (3) the label the ONE
 * labelling function gives for the SHOWN houses is not the row's label (6i, the chair's ruling on
 * the mixed case: a "Criminal Syndicate Revenue" row whose guild is hidden whole and whose market
 * is shown tells of the hidden guild, so it goes; it stays only while the shown houses give it).
 * The caller adds the visible-power test (LL-11 (2)) and owns the withholding. (The criminal
 * row of ANY label also leaves with the capture reading, `block:power.criminalUnderside`: that
 * is the block's own remover, galleryVeil.js :: GROUPING_REMOVERS, not this rule.)
 * @param {unknown} row  an `incomeSources[]` entry
 * @param {ReadonlyArray<unknown>} allInsts  every criminal house label, as served before the veil
 * @param {ReadonlyArray<unknown>} shownInsts  the ones a reader is shown
 * @param {unknown} bmc
 * @returns {boolean}
 */
export function criminalIncomeRowUnlabelled(row, allInsts, shownInsts, bmc) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return false;
  const { source, isCriminal } = /** @type {{ source?: unknown, isCriminal?: unknown }} */ (row);
  const needs = criminalIncomeLabelFlags(source);
  if (isCriminal !== true || !needs.length) return false;
  if (criminalIncomeLabel(criminalIncomeFlags(allInsts), typeof bmc === 'number' ? bmc : 0) !== source) return false;
  return criminalIncomeLabel(criminalIncomeFlags(shownInsts), typeof bmc === 'number' ? bmc : 0) !== source;
}
