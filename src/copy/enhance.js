/**
 * copy/enhance.js: THE WORDS OF THE ENHANCEMENT PAGE, ITS TWO POP-UPS AND THE PAGE "EXPORTS" (the owner's orders of 2026-12-26). No price stands
 * here, and no scribe's name (config/pricing.js :: ENHANCEMENT_CHOICES). Each thing is said once: a sentence stands only where somebody needs it to
 * decide, or where money or the law asks for it.
 */
import { formatCount } from '../domain/formatNumber.js';

/** @param {number} n */
export const creditsWords = (n) => `${formatCount(n)} ${n === 1 ? 'credit' : 'credits'}`;

export const ENHANCE = Object.freeze({
  // the page
  page: 'Enhancement',
  credits: 'Your credits',
  unlimited: 'Unlimited',
  purchaseMore: 'Purchase more credits',
  who: 'Who would you like to scribe this?',
  working: 'Working out the price…',
  priceFailed: 'The price did not load.',
  again: 'Try again',
  /** @param {string} dollars */
  atMost: (dollars) => `${dollars} at most`,
  continueFrom: 'Continue from',
  nothing: 'Nothing',
  carriesOn: 'The new text carries on from there.',
  sum: 'This enhancement',
  included: 'Two PDFs included.',
  ask: 'What should it know or change?',
  example: 'An orc warband camps to the north. The baron owes the party a debt. Make the tone darker.',
  saving: 'Saving…',
  saved: 'Saved',
  saveFirst: 'Save this settlement to enhance it.',
  signedOut: 'Sign in to enhance this settlement.',
  signIn: 'Sign in',
  starts: 'Reading the settlement…',
  writing: 'Writing…',
  leave: 'You can leave this page. The text is kept when it is done.',
  /** @param {string} when "12 Dec 2026, 09:03, Scribe" */
  last: (when) => `Last enhanced: ${when}`,
  done: 'Enhanced. The PDFs are under',
  /** @param {number} n */
  partBack: (n) => `A part could not be finished. ${creditsWords(n)} ${n === 1 ? 'is' : 'are'} back.`,
  /** @param {number} n */
  plainAgain: (n) => (n === 1 ? '1 text is plain again, because what it told of has changed.' : `${formatCount(n)} texts are plain again, because what they told of has changed.`),
  notKept: 'The PDFs of this enhancement were not kept. Save the full one now.',

  // the page "Exports"
  exports: 'Exports',
  keeps: 'Each enhancement keeps two PDFs here: one for you, and one without the secrets for your players.',
  noPdfs: 'No PDFs yet. Each enhancement puts two here.',
  unread: 'Your PDFs did not load.',
  full: 'Full PDF',
  players: 'Players’ PDF',
  size: 'Size',
  sizes: Object.freeze([Object.freeze({ id: 'A4', name: 'A4' }), Object.freeze({ id: 'LETTER', name: 'US Letter' })]),
  paper: 'Paper',
  papers: Object.freeze([Object.freeze({ id: 'vellum', name: 'Vellum' }), Object.freeze({ id: 'plain', name: 'Plain' })]),
  makingPdf: 'Making the PDF…',
  pdfFailed: 'The PDF was not made. Try again.',

  // the pop-up "Purchase credits"
  buyTitle: 'Purchase credits',
  /** @param {string} n */
  youHave: (n) => `You have ${n}.`,
  /** @param {number} n */
  needMore: (n) => `You need ${formatCount(n)} more.`,
  packs: 'Credits to purchase',
  /** @param {number} n @param {string} name the settlement's @param {string} scribe */
  enough: (n, name, scribe) => `Enough for ${formatCount(n)} like ${name}, by ${/^[AEIOU]/.test(scribe) ? 'an' : 'a'} ${scribe}`,
  /** @param {string} each in dollars @param {boolean} lowest */
  each: (each, lowest) => `${each} a credit${lowest ? ', the lowest' : ''}`,
  checkoutFirst: 'Go to checkout',
  /** @param {string} price */
  checkout: (price) => `Go to checkout: ${price}`,
  opening: 'Opening the checkout…',
  foot: 'Credits never expire. You pay once, on Stripe’s page, and come back here. An unspent pack can be returned within 14 days.',
  checkoutFailed: 'The checkout did not open. Try again.',

  // the pop-up "Your order"
  orderTitle: 'Your order',
  rows: Object.freeze({
    settlement: 'Settlement', scribe: 'Scribed by', continues: 'Continues from', instructions: 'Your instructions', pdfs: 'PDFs', price: 'Price',
    have: 'You have', left: 'Left afterwards',
  }),
  /** @param {string} name @param {string} noun @param {number | null} people */
  place: (name, noun, people) => `${name}, a ${noun}${people == null ? '' : ` of ${formatCount(people)}`}`,
  /** @param {string} words */
  instructions: (words) => {
    const n = words.split('\n').filter((l) => l.trim()).length;
    return n ? `${formatCount(n)} ${n === 1 ? 'line' : 'lines'}` : 'None';
  },
  pdfs: 'A full one, and one for your players',
  /** @param {string} credits */
  confirm: (credits) => `Enhance for ${credits}`,
  starting: 'Starting…',
  taken: 'Credits are taken when you press, and given back if it fails. The work starts at once, so a finished enhancement cannot be returned. Today’s text stays under Simulated, and GM notes are never sent.',
  /** @param {string} credits */
  priceNow: (credits) => `The price is now ${credits}.`,
  fromGone: 'The earlier enhancement is gone. This one starts afresh.',
  confirming: 'Confirming your purchase…',
  notConfirmed: 'Your purchase is not confirmed yet. Reload the page later.',
});
