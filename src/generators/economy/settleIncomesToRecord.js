/**
 * generators/economy/settleIncomesToRecord.js: AN INCOME IS BORNE OUT BY WHAT THE FINISHED PAGE SELLS (ROUND 1, wealth). The rows are held against the
 * exports while the economy is made (`incomeLineSiblings.js :: keepRowsThePageBearsOut`); later steps settle the exports by the account of goods, and
 * coal, clay or grain can leave them after that. So the same rule is asked once more, on the finished record: a row nothing bears out leaves, and the
 * shares of the others are filled up by the one reckoner (`incomeShares.js`). A maker's own row and an institution's are never asked.
 *
 * It comes after the last word on the powers, the crime, the prices and the prosperity, none of which reads it again: the income rows are all that
 * moves. The word for the breadth of the economy stays as it was made, since the capacities are reckoned from it. No draw. In place; where every row
 * stands, nothing is written.
 * @enforced-by tests/domain/coherence/round1WealthIncomes.test.js
 */
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { availableNativeResourceKeys } from '../../domain/resourceSemantics.js';
import { layIncomeShares, settleTithesLine } from '../weightPass.js';
import { rowsThePageBearsOut } from './incomeLineSiblings.js';

/** @param {any} settlement the finished record @returns {void} */
export function settleIncomesToRecord(settlement) {
  const eco = settlement?.economicState;
  const rows = Array.isArray(eco?.incomeSources) ? eco.incomeSources : [];
  if (!rows.length) return;
  const borneOut = rowsThePageBearsOut(rows, {
    roster: liveInstitutions(settlement).map((i) => String(i?.name ?? '').toLowerCase()),
    ground: availableNativeResourceKeys(settlement.config || {}),
    exports: (eco.primaryExports || []).filter((/** @type {unknown} */ x) => !/\(transit\)/i.test(String(x))),
    grainOver: eco.foodSecurity?.foodRecord?.growsMoreThanEats === true,
  });
  if (borneOut.length === rows.length || !borneOut.some((/** @type {any} */ row) => !row.isCriminal)) return;
  settlement.economicState = { ...eco, incomeSources: borneOut };
  layIncomeShares(settlement);
  settleTithesLine(settlement);
}
