/**
 * copy/enhance.js: THE WORDS OF THE ENHANCEMENT PAGE AND OF ITS TWO POP-UPS (the owner's orders of 2026-12-26). No price stands here.
 */
import { formatCount } from '../domain/formatNumber.js';

/** @param {number} n */
export const creditsWords = (n) => `${formatCount(n)} ${n === 1 ? 'credit' : 'credits'}`;
const counted = (/** @type {number} */ n, /** @type {string} */ one, /** @type {string} */ many) => `${formatCount(n)} ${n === 1 ? one : many}`;
/** "4 Quick, 2 Fine or 1 Finest" @param {string[]} parts */
const orList = (parts) => (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} or ${parts[parts.length - 1]}`);

export const ENHANCE = Object.freeze({
  // the page
  credits: 'Your credits',
  unlimited: 'Unlimited',
  purchaseMore: 'Purchase more credits',
  dossiers: 'Your dossiers',
  asForged: 'As forged',
  enhanced: 'Enhanced',
  /** @param {number} n */
  showAll: (n) => `Show all ${n}`,
  makingPdf: 'Making the PDF…',
  pdfFailed: 'The PDF was not made. Try again.',
  dossiersUnread: 'Your dossiers did not load.',
  notKept: 'The two PDFs of this enhancement were not kept. Save them now.',
  ask: 'What should it know or change?',
  example: 'For example: an orc warband camps to the north, the baron owes the party a debt, and the tone should be darker.',
  care: 'How much care should it take?',
  working: 'Working it out',
  priceFailed: 'The price did not load.',
  again: 'Try again',
  freeFirst: 'Free, your first',
  free: 'Free',
  sum: 'This enhancement',
  sumFrom: 'Worked out from this settlement’s length. Both PDFs included.',
  press: 'Enhance',
  pressAgain: 'Enhance again',
  /** @param {string} choice @param {string} day */
  done: (choice, day) => `Enhanced with ${choice} on ${day}.`,
  runs: 'If you leave this page, or your connection is lost, before it is done, its credits are spent.',
  signedOut: 'Sign in to enhance this settlement.',
  signIn: 'Sign in',

  // the pop-up "Purchase credits"
  buyTitle: 'Purchase credits',
  /** @param {string} n */
  youHave: (n) => `You have ${n}.`,
  packs: 'Credits to purchase',
  /** @param {string} price */
  each: (price) => `${price} a credit`,
  /** @param {{ name: string, n: number }[]} reach @param {string} settlement */
  buys: (reach, settlement) => `${orList(reach.map((r) => `${r.n} ${r.name}`))} of ${settlement}`,
  /** @param {string} price */
  checkout: (price) => `Go to checkout: ${price}`,
  opening: 'Opening the checkout…',
  notNow: 'Not now',
  thenBack: 'You pay on Stripe’s page, then come back here.',
  checkoutFailed: 'The checkout did not open. Try again.',

  // the pop-up "Your order"
  orderTitle: 'Your order',
  /** @param {string} day */
  replaces: (day) => `This replaces the enhancement of ${day}.`,
  staysKept: 'Its two PDFs stay in your dossiers.',
  rows: Object.freeze({
    settlement: 'Settlement', enhancement: 'Enhancement', instructions: 'Your instructions', get: 'You also get', price: 'Price',
    have: 'You have', left: 'Left afterwards', need: 'You need',
  }),
  /** @param {string} name @param {string} noun @param {number | null} people */
  place: (name, noun, people) => `${name}, a ${noun}${people == null ? '' : ` of ${formatCount(people)}`}`,
  /** @param {{ name: string, by: string }} choice */
  by: (choice) => `${choice.name}, by ${choice.by}`,
  /** @param {string} words */
  instructions: (words) => {
    const said = words.trim();
    return said ? `${counted(said.split('\n').filter((l) => l.trim()).length, 'line', 'lines')}, ${counted(said.length, 'letter', 'letters')}` : 'None';
  },
  /** @param {string} day */
  pdfs: (day) => `Two PDFs dated ${day}: as forged, and enhanced`,
  /** @param {number} n */
  more: (n) => `${formatCount(n)} more`,
  /** @param {string} credits */
  confirm: (credits) => `Enhance for ${credits}`,
  confirmFree: 'Enhance for free',
  starting: 'Starting…',
  taken: 'Taken when you press, and given back if it fails.',
  facts: 'The settlement’s facts stay as they are, and GM notes are never sent.',
  backToOrder: 'You pay on Stripe’s page and come back to this order. Nothing is enhanced until you press Enhance.',
  /** @param {string} credits */
  priceNow: (credits) => `The price is now ${credits}.`,
  confirming: 'Confirming your purchase…',
  notConfirmed: 'Your purchase is not confirmed yet. Reload the page later.',
});
