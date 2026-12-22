/**
 * domain/editKit/kinds/economics.js: THE ECONOMICS PAGE'S KIND OF PART (QUILLS 1; row 17 of the one table): the words under an
 * income source, marked by its `source`. Its name and its share are worked out, so they are no fields.
 */

/** @type {Readonly<Record<string, import('../partFields.js').PartKind>>} */
export const ECONOMICS_KINDS = Object.freeze({
  income: { item: ['economicState', 'incomeSources'], marked: (src) => src?.source, heading: 'Income Sources', fields: [['desc', null]] },
});
