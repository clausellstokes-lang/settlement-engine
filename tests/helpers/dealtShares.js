/**
 * tests/helpers/dealtShares.js: a record with both families of its shares dealt over the rows it carries, by the page's own rule
 * (src/domain/display/wholeShares.js), as a served record holds them (migration 250). The record handed in is changed and handed back.
 */
import { sharesOfPrinted } from '../../src/domain/display/wholeShares.js';

export function dealtShares(record) {
  for (const [rows, figure] of [[record?.powerStructure?.factions, 'power'], [record?.economicState?.incomeSources, 'percentage']]) {
    sharesOfPrinted(rows, figure)?.forEach((share, i) => { rows[i][figure] = share; });
  }
  return record;
}
