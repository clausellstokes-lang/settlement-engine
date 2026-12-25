/**
 * lib/siteSearch/siteIndex.js: EVERYTHING THE SITE'S SEARCH FINDS, and the finding (the owner, 2026-12-25: "You type things in there
 * it filters options in the whole website ... (minus what's specifically in a dossier)").
 *
 * NOTHING IS TYPED HERE THAT A PAGE SAYS. The pages come from the routes, with the line lib/seo.js or copy/searchPage.js gives each;
 * the parts of the Guide, About, Terms, Privacy and the Roadmap from `siteSections.generated.js`, which a script draws from the
 * pages; the Compendium from its own list and its own scoring; a reader's settlements from the shelf, by name alone.
 *
 * WHAT IS HIDDEN IS NOT FOUND, by the switch that hides it: every list here is asked anew when the search opens, and each hidden
 * thing is left out by the very question its own page asks. A thing behind a closed door carries the door's name, and the page
 * draws the site's mark beside it. No staff page is listed.
 *
 * The list is made once per visit to the page (`makeSite`) and asked at every letter (`searchSite`). Nothing here sends, counts or
 * keeps what is typed.
 */
import { ACCOUNT_SECTIONS } from '../../components/account/accountSections.js';
import { compendiumGlobalSearchIndex, distinctInstitutions, institutionAnchor, institutionText } from '../../components/compendium/institutionSearchEntries.js';
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { accountLines, pageLines } from '../../copy/searchPage.js';
import { SECTION_LABELS, cap } from '../../domain/compendium/sectionLists.js';
import { searchCompendium } from '../../domain/compendium/searchIndex.js';
import { COMPENDIUM_SECTIONS } from '../compendiumSections.js';
import { customContentShown, firstHundredShown, surveyorButtonShown } from '../launchGate.js';
import { NAV, redirectForView, routeLabelForView, viewToPath } from '../routes.js';
import { VIEW_DESCRIPTIONS } from '../seo.js';
import { COMPENDIUM_SECTION_META, compendiumEntryPath } from '../seoCompendium.js';
import { DOOR } from '../underDevelopment.js';
import { answersInName, answersInText, askedAs, askedWords, lineFor, scoreOf, singular, vocabularyOf, wordsOf } from './siteMatch.js';
import { SITE_SECTIONS } from './siteSections.generated.js';
import { standsNow } from './siteSwitches.js';
import { COMPENDIUM_WORDS, SITE_WORDS } from './siteWords.js';

/**
 * @typedef {Object} SitePlace  one thing that can be found
 * @property {string} href      the address it opens at
 * @property {string} name      its name, as its page prints it
 * @property {string} where     where it stands, in quiet words
 * @property {ReadonlyArray<string>} lines  its text
 * @property {ReadonlyArray<string>} [doors]  the doors its mark names (components/UnderDevelopmentMark.jsx)
 * @property {'signed-out'} [only]  a page that only a signed-out reader is shown
 * @property {ReadonlyArray<string>} nameWords
 * @property {ReadonlyArray<string>} textWords
 */

/** The groups, in the order the page prints them. */
export const SITE_GROUPS = Object.freeze(['pages', 'guide', 'compendium', 'settlements', 'papers']);
/** How many of a group stand before "Show all". */
export const FIRST_SHOWN = 5;

/** @param {{ href: string, name: string, where?: string, lines?: ReadonlyArray<string>, doors?: ReadonlyArray<string>, [more: string]: any }} place @returns {SitePlace} */
const place = ({ where = '', lines = [], ...rest }) => ({
  where, lines, ...rest, nameWords: wordsOf(rest.name), textWords: [...new Set(lines.flatMap(wordsOf))],
});

/**
 * The site's pages, in the order the header and then the footer have them. Every other route is named in NOT_LISTED with the reason
 * (tests/lib/siteSearchIndex.test.js holds the two lists to the whole table of routes).
 */
export const PAGE_VIEWS = Object.freeze([
  'generate', 'settlements', 'realm', 'compendium', 'gallery', 'about-what-this-is', 'about-guide', 'pricing', 'roadmap', 'feedback',
  'terms', 'privacy', 'founders', 'first-hundred', 'screen', 'signin', 'register', 'reset-password', 'account',
]);
export const NOT_LISTED = Object.freeze({
  home: 'the site itself',
  search: 'this page',
  admin: 'for staff',
  refunds: 'a part of Terms',
  'set-new-password': 'opened by a link in an email',
  'verify-email': 'opened by a link in an email',
  'confirm-email': 'opened by a link in an email',
  'dossier-success': 'the return from a purchase',
});

const SIGNED_OUT_PAGES = new Set(['signin', 'register', 'reset-password']);
const DOOR_OF_PAGE = Object.freeze({ realm: [DOOR.REALM] });
const nameOfView = (/** @type {string} */ view) => NAV.find((n) => n.id === view)?.label || routeLabelForView(view) || '';

/** A view that is forwarded elsewhere, or whose time is over, is no page now. @param {string} view */
const isPageNow = (view) => !redirectForView(view) && (view !== 'first-hundred' || firstHundredShown());

/** The pages, and after them the parts of the Account. @returns {SitePlace[]} */
export function sitePages() {
  return PAGE_VIEWS.filter(isPageNow).map((view) => place({
    href: viewToPath(view), name: nameOfView(view), lines: [pageLines[view] || VIEW_DESCRIPTIONS[view] || ''],
    ...(DOOR_OF_PAGE[view] ? { doors: DOOR_OF_PAGE[view] } : {}),
    ...(SIGNED_OUT_PAGES.has(view) ? { only: 'signed-out' } : {}),
  }));
}
/** @returns {SitePlace[]} */
export function accountParts() {
  return ACCOUNT_SECTIONS.filter((s) => s.id !== 'ai' || surveyorButtonShown()).map((s) => place({
    href: `${viewToPath('account')}?section=${s.id}`, name: s.label, where: nameOfView('account'), lines: [accountLines[s.id] || ''], part: true,
  }));
}

const GUIDE_VIEWS = new Set(['about-guide', 'about-what-this-is']);
/** The parts of the reading pages that stand now, each with the lines that stand now. @param {boolean} guide the Guide's and About's, or the others' @returns {SitePlace[]} */
export function siteParts(guide) {
  const nameOf = new Map(SITE_SECTIONS.map((s) => [`${s.view}#${s.id}`, s.name]));
  return SITE_SECTIONS.filter((s) => GUIDE_VIEWS.has(s.view) === guide && standsNow(s.when)).map((s) => {
    const over = s.under ? nameOf.get(`${s.view}#${s.under}`) : s.state;
    return place({
      href: `${viewToPath(s.view)}#${s.id}`, name: s.name, where: [nameOfView(s.view), over].filter(Boolean).join(', '),
      lines: s.lines.filter((l) => typeof l === 'string' || standsNow(l.slice(1))).map((l) => (typeof l === 'string' ? l : l[0])),
      ...(s.doors ? { doors: s.doors } : {}),
    });
  });
}

/**
 * The Compendium's list as its own scoring reads it: its sections, its entries, and each institution with the line its row prints.
 * A section stands only while the list holds an entry of it, so a section the build hides is not found either.
 */
export function compendiumList() {
  const entries = compendiumGlobalSearchIndex();
  const said = new Map(distinctInstitutions().map((/** @type {any} */ i) => [institutionAnchor(i.name), institutionText(i)]));
  /** The doors a whole section waits behind: those of its first entry, where every entry of it waits. @param {string} tab */
  const doorsOf = (tab) => {
    if (tab === 'custom') return [DOOR.CUSTOM_CONTENT];
    const own = entries.filter((e) => e.tab === tab);
    return own.length > 0 && own.every((e) => e.doors) ? own[0].doors : undefined;
  };
  const sections = COMPENDIUM_SECTIONS
    .filter((s) => (s.tab === 'custom' ? customContentShown() : s.tab === 'az' || entries.some((e) => e.tab === s.tab)))
    .map((s) => ({
      id: `section-${s.slug}`, term: SECTION_LABELS[s.tab], category: '', tab: '', anchor: '', doors: doorsOf(s.tab), href: `/compendium/${s.slug}`,
      text: (COMPENDIUM_SECTION_META[s.tab]?.desc || '').replace(/ Under development\.$/, ''), // the mark says it
    }));
  return [...sections, ...entries.map((e) => (e.tab === 'institutions'
    ? { ...e, text: said.get(e.id) || '', href: `/compendium/institutions#${e.anchor}` }
    : { ...e, href: compendiumEntryPath(e.id) }))];
}
/** @param {any} e an entry of `compendiumList` @returns {SitePlace} */
const compendiumPlace = (e) => place({
  href: e.href, name: e.term, where: [nameOfView('compendium'), SECTION_LABELS[e.tab]].filter(Boolean).join(', '),
  lines: [cap(e.text || e.category)].filter(Boolean), ...(e.doors ? { doors: e.doors } : {}),
});

/** A reader's settlements, by name alone. @param {ReadonlyArray<any>} saves @returns {SitePlace[]} */
export function settlementPlaces(saves) {
  return (saves || []).flatMap((save) => {
    const id = save?.id || save?.settlement?.id;
    const name = save?.name || save?.settlement?.name;
    if (!id || !name) return [];
    const size = SIZE_LABEL[save?.tier || save?.settlement?.tier];
    return [{ ...place({ href: viewToPath('settlements', { id: String(id) }), name }), where: nameOfView('settlements'), lines: size ? [size] : [] }];
  });
}

/** The typed side of a table of everyday words, as it is compared. @param {ReadonlyArray<{ typed: ReadonlyArray<string>, to: ReadonlyArray<string> }>} rows */
const phrasesOf = (rows) => rows.flatMap((r) => r.typed.map((t) => ({ words: askedWords(t).map(singular), to: r.to })));

/**
 * Everything that can be found by this reader now.
 * @param {{ signedIn?: boolean, saves?: ReadonlyArray<any> }} [reader]
 */
export function makeSite({ signedIn = false, saves = [] } = {}) {
  const pages = [...sitePages().filter((p) => p.only !== 'signed-out' || !signedIn), ...accountParts()];
  const guide = siteParts(true);
  const papers = siteParts(false);
  const settlements = signedIn ? settlementPlaces(saves) : [];
  const compendium = compendiumList();
  const phrases = phrasesOf(SITE_WORDS);
  const asks = phrasesOf(COMPENDIUM_WORDS);
  const vocabulary = vocabularyOf([
    ...[...pages, ...guide, ...papers, ...settlements].flatMap((p) => [...p.nameWords, ...p.textWords]),
    ...compendium.flatMap((/** @type {any} */ e) => wordsOf(`${e.term} ${e.category} ${(e.also || []).join(' ')} ${e.text}`)),
    ...[...phrases, ...asks].flatMap((p) => p.words),
  ]);
  return { pages, guide, papers, settlements, compendium, phrases, asks, vocabulary };
}

/**
 * How an everyday phrase answers what is asked: 3 the very phrase, 2 a phrase of several words within it, 1 the phrase as far as it is typed, 0 not.
 * @param {ReadonlyArray<string>} phrase @param {ReadonlyArray<import('./siteMatch.js').Asked>} asked
 */
function phraseAnswers(phrase, asked) {
  const forms = asked.map((a) => a.forms.map(singular));
  if (phrase.every((w) => forms.some((f) => f.includes(w)))) {
    if (phrase.length === asked.length) return 3;
    if (phrase.length > 1) return 2;
  }
  const n = asked.length - 1;
  return phrase.length > n && phrase.slice(0, n).every((w, i) => forms[i].includes(w))
    && (forms[n].includes(phrase[n]) || (!asked[n].whole && asked[n].forms.some((f) => f.length >= 3 && phrase[n].startsWith(f)))) ? 1 : 0;
}
const PHRASE_WORTH = [0, 140, 170, 300];

/** The addresses the everyday words lead to, each with what that is worth. @param {ReturnType<typeof makeSite>} site @param {ReadonlyArray<import('./siteMatch.js').Asked>} asked */
function ledTo(site, asked) {
  /** @type {Map<string, number>} */
  const to = new Map();
  for (const p of site.phrases) {
    const worth = PHRASE_WORTH[phraseAnswers(p.words, asked)];
    if (worth) p.to.forEach((href, i) => { to.set(href, Math.max(to.get(href) || 0, worth - i)); });
  }
  return to;
}

/**
 * The Compendium's answer: its own list, asked by its own scoring.
 * @param {ReturnType<typeof makeSite>} site @param {string} query @param {ReadonlyArray<import('./siteMatch.js').Asked>} asked
 */
function askCompendium(site, query, asked) {
  /** @type {Map<string, { e: any, asked: ReadonlyArray<import('./siteMatch.js').Asked>, near: boolean }>} */
  const found = new Map();
  const add = (/** @type {any[]} */ entries, /** @type {ReadonlyArray<import('./siteMatch.js').Asked>} */ by, near = true) => {
    for (const e of entries) {
      const key = `${e.term}|${e.category}|${e.tab}`; // the catalogue holds a few houses under one printed name
      if (!found.has(key)) found.set(key, { e, asked: by, near });
    }
  };
  const ask = (/** @type {string} */ q) => searchCompendium(q, { index: site.compendium, limit: site.compendium.length });
  // the words as typed, then their singulars, then each word a slip may have meant
  const tries = [query, asked.map((a) => a.forms[0]).join(' '), asked.map((a) => singular(a.forms[0])).join(' '), ...(asked.length === 1 ? asked[0].forms : [])];
  // Its scoring also finds letters inside a word of the text; here a word is found as everywhere on this page (siteMatch.js).
  const own = [...new Set(tries.map((q) => q.trim()).filter(Boolean))].flatMap(ask).filter((e) => {
    const text = wordsOf(`${(e.also || []).join(' ')} ${e.category} ${e.text}`);
    return asked.every((a) => answersInName(a, wordsOf(e.term)) || answersInText(a, text));
  });
  for (const p of site.asks) {
    if (phraseAnswers(p.words, asked) !== 3) continue;
    for (const words of p.to) {
      const each = askedWords(words).map((w) => ({ forms: [w], whole: true }));
      add(ask(words).filter((e) => each.every((a) => answersInName(a, wordsOf(e.term)) > 0)).slice(0, 4), [...asked, ...each]);
    }
  }
  add(own.filter((e) => asked.every((a) => answersInName(a, wordsOf(e.term)) >= 3)), asked);
  add(own.filter((e) => asked.every((a) => answersInName(a, wordsOf(e.term)))), asked);
  add(own, asked, false);
  return [...found.values()].map(({ e, ...rest }) => ({ place: compendiumPlace(e), ...rest }));
}

/**
 * One answer: where it opens, the line it shows, what was asked of it, and whether it is near: found by its name or by an everyday word.
 * @typedef {{ place: SitePlace, line: string, asked: ReadonlyArray<import('./siteMatch.js').Asked>, near: boolean }} SiteHit
 * @typedef {{ id: string, hits: SiteHit[], first: number }} SiteGroup  `first`: how many stand before "Show all"
 */

/** Whether enough is typed for an answer: from the second letter on. @param {string} query */
export const isAsked = (query) => wordsOf(query).join('').length >= 2;

/**
 * What answers these words, group by group, best first in each.
 * @param {ReturnType<typeof makeSite>} site @param {string} query
 * @returns {SiteGroup[]} the groups that hold something, in the page's order
 */
export function searchSite(site, query) {
  if (!isAsked(query)) return [];
  const asked = askedWords(query).map((w) => askedAs(w, site.vocabulary));
  const led = ledTo(site, asked);
  const everyday = [...site.phrases, ...site.asks].some((p) => phraseAnswers(p.words, asked) === 3);
  const pick = (/** @type {ReadonlyArray<SitePlace>} */ places, /** @type {number} */ spare) => places
    .map((p, i) => ({ p, i, score: Math.max(led.get(p.href) || 0, scoreOf(p, asked, spare)) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map(({ p }) => ({ place: p, line: lineFor(p.lines, asked, led.has(p.href)), asked, near: led.has(p.href) || asked.every((a) => answersInName(a, p.nameWords) > 0) }));
  const groups = (/** @type {number} */ spare) => {
    /** @type {Record<string, SiteHit[]>} */
    const by = {
      pages: pick(site.pages, spare),
      guide: pick(site.guide, spare),
      compendium: askCompendium(site, query, asked).map((h) => ({ ...h, line: lineFor(h.place.lines, h.asked) })),
      settlements: pick(site.settlements, 0),
      papers: pick(site.papers, spare),
    };
    // Where something is called just that, or an everyday word has its answer, the parts that only mention the word wait behind
    // "Show all" (one of each group stands), so the answer is near the top.
    const called = (/** @type {SiteHit} */ h) => h.place.nameWords.length === asked.length && asked.every((a) => answersInName(a, h.place.nameWords) >= 3);
    const answered = everyday || SITE_GROUPS.some((id) => by[id].some(called));
    return SITE_GROUPS.filter((id) => by[id].length > 0).map((id) => {
      const hits = by[id];
      const near = answered ? Math.max(1, hits.filter((h) => h.near).length) : hits.length;
      return { id, hits, first: Math.min(FIRST_SHOWN, near) };
    });
  };
  const whole = groups(0);
  // A question no part answers whole is asked again with one of its words left out.
  return whole.length || asked.length < 2 ? whole : groups(1);
}
