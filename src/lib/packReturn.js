/**
 * lib/packReturn.js: A PACK OF CREDITS SENT BACK (the owner's order of 2026-12-26): for 14 days after it was bought, a pack in the account's "Past
 * purchases" has the press "Return this pack". It opens a ticket to Support with its words written; Support looks whether a credit of it is spent and
 * pays it back. Held in memory between the two parts of the account, and taken once.
 */
const RETURN_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Whether a purchase is a pack that can still be sent back. @param {import('./purchaseHistory.js').PurchaseRow} row @param {number} [now] */
export const mayBeReturned = (row, now = Date.now()) => row.kind === 'credit_pack' && row.status === 'paid' && now - Date.parse(row.occurredAt) < RETURN_DAYS * DAY_MS;

/** @typedef {{ category: string, subject: string, message: string }} TicketStart */
/** @type {TicketStart | null} */
let waiting = null;

/** The ticket's words for one pack, for Support to find it by. @param {import('./purchaseHistory.js').PurchaseRow} row @returns {TicketStart} */
export const returnTicket = (row) => ({
  category: 'billing',
  subject: 'Return a pack of credits',
  message: `Please take back the pack of credits I bought on ${row.dateLabel} for ${row.amountLabel}. None of its credits is spent.\nPurchase: ${row.id}`,
});
/** @param {TicketStart} ticket */
export const keepTicketStart = (ticket) => { waiting = ticket; };
/** @returns {TicketStart | null} */
export const takeTicketStart = () => { const one = waiting; waiting = null; return one; };
