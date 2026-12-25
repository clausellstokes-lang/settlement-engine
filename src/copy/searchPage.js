/**
 * copy/searchPage.js: THE WORDS OF THE PAGE "Search" (the owner, 2026-12-25). Lazy: read by that page's own chunk alone.
 *
 * `pageLines` holds a line only for a page that has none of its own yet: every other page is described by its one description in
 * lib/seo.js (VIEW_DESCRIPTIONS), and its name comes from the routes. Every displayed apostrophe is U+2019.
 */
export const SEARCH_PAGE = Object.freeze({
  title: 'Search',
  label: 'Search the whole site',
  /** What the field searches, then one example of what it finds (tests/lib/siteSearchProof.test.js finds it). */
  temporary: 'Search the whole site: hide a secret',
  clear: 'Clear search',
  groups: Object.freeze({
    pages: 'Pages',
    guide: 'Guide and About',
    compendium: 'Compendium',
    settlements: 'Your settlements',
    papers: 'Terms, Privacy and Roadmap',
  }),
  account: 'Your account',
  showAll: 'Show all {count}',
  gallery: 'Search the Gallery for “{words}”',
  none: 'Nothing here matches “{words}”.',
  askHelp: 'Ask Support',
  /** While a sample settlement opens, as its button says elsewhere. */
  opening: 'Opening…',
  unread: 'Your settlements did not load, so they are not searched.',
  spokenOne: '1 result',
  spokenMany: '{count} results',
  spokenNone: 'No results',
});

/** One short line each, by the page's view. @type {Readonly<Record<string, string>>} */
export const pageLines = Object.freeze({
  settlements: 'Your saved settlements: open one, or delete it.',
  realm: 'The map your settlements share, where time passes.',
  feedback: 'Ask a question, or say what went wrong.',
  signin: 'Sign in with your email address, Google or Discord.',
  register: 'A free account, to save the settlements you forge.',
  'reset-password': 'Get a link by email to choose a new password.',
  account: 'Your profile, your plan, your messages and your settings.',
});

/** One short line each for the parts of the Account, by the part's id (components/account/accountSections.js). @type {Readonly<Record<string, string>>} */
export const accountLines = Object.freeze({
  profile: 'Your public name, your picture and your display name.',
  ai: 'Your own AI key, for the Surveyor.',
  data: 'What is recorded about you, and how to delete your work or your account.',
  messages: 'What other people and SettlementForge write to you.',
  preferences: 'The side the bookmark is on, and the email about new features.',
  security: 'Your password, your recovery questions and where you are signed in.',
  subscription: 'Your plan, your credits and your receipts.',
  support: 'Your tickets, and the answers to them.',
});

/** @param {string} line @param {Record<string, string | number>} vars */
export const fill = (line, vars) => line.replace(/\{(\w+)\}/g, (whole, name) => (Object.hasOwn(vars, name) ? String(vars[name]) : whole));

/** The quiet word over what only belongs to the words typed, the same in every search of the site. */
export const RELATED_WORD = 'Related';
