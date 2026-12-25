/**
 * lib/siteSearch/siteIndex.js: EVERYTHING THE SITE'S SEARCH FINDS, and the finding (the owner, 2026-12-25: "You type things in there
 * it filters options in the whole website ... (minus what's specifically in a dossier)").
 *
 * NOTHING IS TYPED HERE THAT A PAGE SAYS. The pages come from the routes, with the line lib/seo.js or copy/searchPage.js gives each;
 * the parts of the Guide, About, Terms, Privacy and the Roadmap from `siteSections.generated.js`, which a script draws from the
 * pages; the Compendium from its own list (compendium/compendiumSearchList.js); a reader's settlements from the shelf, by name alone.
 *
 * HOW IT IS FOUND, AND THE ORDER, are those of every search of the site (domain/search/searchList.js): all of it is one list, asked once,
 * so the group that holds the best answer stands first and the first line of the page is the best answer of the whole site. What only
 * belongs to what was asked stands after the rest of its group, apart (`related`).
 *
 * WHAT IS HIDDEN IS NOT FOUND, by the switch that hides it: every list here is asked anew when the search opens, and each hidden
 * thing is left out by the very question its own page asks. A thing behind a closed door carries the door's name, and the page
 * draws the site's mark beside it. No staff page is listed.
 *
 * The list is made once per visit to the page (`makeSite`) and asked at every letter (`searchSite`). Nothing here sends, counts or
 * keeps what is typed.
 */
import { ACCOUNT_SECTIONS } from '../../components/account/accountSections.js';
import { compendiumThing, institutionLine } from '../../components/compendium/compendiumSearchList.js';
import { compendiumGlobalSearchIndex } from '../../components/compendium/institutionSearchEntries.js';
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { accountLines, pageLines } from '../../copy/searchPage.js';
import { SECTION_LABELS, cap } from '../../domain/compendium/sectionLists.js';
import { isPhantomSave } from '../../domain/edit/phantoms.js';
import { SAMPLE_SETTLEMENTS as SAMPLES } from '../../data/sampleSettlements.js'; // the list of the samples: this one line changes with it
import { LED, RELATED_SHOWN, askSearchList, isListAsked, makeSearchList } from '../../domain/search/searchList.js';
import { COMPENDIUM_SECTIONS } from '../compendiumSections.js';
import { customContentShown, firstHundredShown, surveyorButtonShown } from '../launchGate.js';
import { NAV, redirectForView, routeLabelForView, viewToPath } from '../routes.js';
import { VIEW_DESCRIPTIONS } from '../seo.js';
import { COMPENDIUM_SECTION_META, compendiumEntryPath } from '../seoCompendium.js';
import { DOOR } from '../underDevelopment.js';
import { HEADING, answersInName, askedAs, askedWords, lineFor, singular, wordsOf } from './siteMatch.js';
import { SITE_SECTIONS } from './siteSections.generated.js';
import { standsNow } from './siteSwitches.js';
import { sampleNamed } from '../sampleAddress.js';
import { SITE_WORDS, VISITS } from './siteWords.js';

/**
 * @typedef {Object} SitePlace  one thing that can be found
 * @property {string} href      the address it opens at
 * @property {string} name      its name, as its page prints it
 * @property {string} where     where it stands, in quiet words
 * @property {ReadonlyArray<string>} lines  its text
 * @property {ReadonlyArray<string>} [doors]  the doors its mark names (components/UnderDevelopmentMark.jsx)
 * @property {'signed-out'} [only]  a page that only a signed-out reader is shown
 * @property {any} [sample]  a sample settlement of the site
 */

/** The groups, in the order the page prints them where two hold an equally good answer. */
export const SITE_GROUPS = Object.freeze(['pages', 'guide', 'compendium', 'settlements', 'papers']);
/** How many of a group stand before "Show all". */
export const FIRST_SHOWN = 5;

/** @param {{ href: string, name: string, where?: string, lines?: ReadonlyArray<string>, doors?: ReadonlyArray<string>, [more: string]: any }} place @returns {SitePlace} */
const place = ({ where = '', lines = [], ...rest }) => ({ where, lines, ...rest });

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

/** The sample settlements, each by the words of its own button, "Visit <name>"; it leads where that button does, to the sample's page in the Gallery. @returns {SitePlace[]} */
export const samplePlaces = () => SAMPLES.map((s) => place({ href: viewToPath('gallery', { slug: sampleNamed(s.name)?.slug }), name: `Visit ${s.name}`, where: nameOfView('gallery'), lines: [s.teaser], sample: s }));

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
/** @param {boolean} [keysShown] the Account's own answer whether "AI provider and keys" stands in it (useAccountKeysShown) @returns {SitePlace[]} */
export function accountParts(keysShown = surveyorButtonShown()) {
  return ACCOUNT_SECTIONS.filter((s) => s.id !== 'ai' || keysShown).map((s) => place({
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
    ? { ...e, text: institutionLine(e.id), href: `/compendium/institutions#${e.anchor}` }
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
    if (isPhantomSave(save)) return []; // one off the stage is on no list of the reader's
    const id = save?.id || save?.settlement?.id;
    const name = save?.name || save?.settlement?.name;
    if (!id || !name) return [];
    const size = SIZE_LABEL[save?.tier || save?.settlement?.tier];
    return [{ ...place({ href: viewToPath('settlements', { id: String(id) }), name }), where: nameOfView('settlements'), lines: size ? [size] : [] }];
  });
}

/** @type {Map<string, { words: string[], at: number }[]> | null} */
let ledBy = null;
/** The everyday words that lead to an address, each with its place in its row. @param {string} href */
function ledTo(href) {
  if (!ledBy) {
    ledBy = new Map();
    for (const r of SITE_WORDS) {
      const phrases = r.typed.map((t) => askedWords(t).map(singular));
      r.to.forEach((to, at) => { const had = /** @type {Map<string, any[]>} */ (ledBy).get(to) || []; /** @type {Map<string, any[]>} */ (ledBy).set(to, [...had, ...phrases.map((words) => ({ words, at }))]); });
    }
  }
  return ledBy.get(href) || [];
}

/** A place as the list search reads it. @param {string} group @returns {(p: SitePlace) => import('../../domain/search/searchList.js').ListThing} */
const thingOf = (group) => (p) => ({
  // a settlement is found by its own name alone, by no other word and no idea
  names: [p.name, ...(p.sample ? [p.sample.name] : [])], ...(p.sample ? { kinds: [p.sample.tier] } : {}), text: group === 'settlements' ? [] : p.lines.map((l) => (l.startsWith(HEADING) ? l.slice(HEADING.length) : l)), key: p.href, led: ledTo(p.sample ? VISITS : p.href), held: group === 'settlements', own: group === 'settlements', raw: { group, place: p },
});

/**
 * Everything that can be found by this reader now.
 * @param {{ signedIn?: boolean, saves?: ReadonlyArray<any>, keysShown?: boolean }} [reader]
 */
export function makeSite({ signedIn = false, saves = [], keysShown } = {}) {
  const pages = [...sitePages().filter((p) => p.only !== 'signed-out' || !signedIn), ...accountParts(keysShown)];
  const guide = siteParts(true);
  const papers = siteParts(false);
  const settlements = signedIn ? settlementPlaces(saves) : [];
  const compendium = compendiumList();
  const list = makeSearchList([
    ...pages.map(thingOf('pages')), ...samplePlaces().map(thingOf('pages')), ...guide.map(thingOf('guide')),
    ...compendium.map((/** @type {any} */ e) => { const p = compendiumPlace(e); return { ...compendiumThing(e), world: true, led: ledTo(p.href), raw: { group: 'compendium', place: p } }; }),
    ...settlements.map(thingOf('settlements')), ...papers.map(thingOf('papers')),
  ]);
  return { pages, guide, papers, settlements, compendium, list };
}

/**
 * One answer: where it opens, the line it shows, and what was asked of it.
 * @typedef {{ place: SitePlace, line: string, asked: ReadonlyArray<import('./siteMatch.js').Asked>, score: number }} SiteHit
 * @typedef {{ id: string, hits: SiteHit[], related: SiteHit[], first: number }} SiteGroup  `first`: how many hits stand before "Show all"
 */

/** Whether enough is typed for an answer: from the second letter on. @param {string} query */
export const isAsked = (query) => isListAsked(query);

/** The group whose things are of the world a settlement stands in, and not of the site. */
const WORLD = 'compendium';
/** An answer that is more than a mention: the thing itself, by its name or another word for it. */
const ITSELF = 2000;

/**
 * What answers these words, group by group: the group of the best answer first, the best first in each.
 * @param {ReturnType<typeof makeSite>} site @param {string} query
 * @returns {SiteGroup[]} the groups that hold something
 */
export function searchSite(site, query) {
  if (!isAsked(query)) return [];
  const { direct, related, words } = askSearchList(site.list, query);
  const typed = askedWords(words.join(' '));
  const asked = typed.map((w) => askedAs(w, site.list.vocabulary));
  const best = direct[0]?.score || 0;
  /** @type {Map<string, SiteGroup>} */
  const by = new Map();
  const seen = new Set();
  const put = (/** @type {any} */ h, /** @type {'hits' | 'related'} */ to) => {
    const { group, place: p } = h.thing.raw;
    // the catalogue holds a few houses under one printed name and one line; two things that differ in either, and two settlements, are two
    const key = group === 'settlements' ? p.href : `${group}|${p.name}|${p.where}|${p.lines.join('|')}`;
    if (seen.has(key)) return;
    seen.add(key);
    let g = by.get(group);
    if (!g) { g = { id: group, hits: [], related: [], first: 0 }; by.set(group, g); }
    if (to === 'related' && g.related.length >= RELATED_SHOWN) return;
    g[to].push({ place: p, line: lineFor(p.lines, asked, !asked.every((a) => answersInName(a, wordsOf(p.name)))), asked, score: h.score });
  };
  for (const h of direct) put(h, 'hits');
  // A question the site itself answers ("log out", "free trial") is none about the world: of what is only related, the pages stand alone.
  const groupOf = (/** @type {{ thing: { raw?: unknown } }} */ h) => /** @type {{ group: string }} */ (h.thing.raw).group;
  const ofSite = best >= LED.TELLING && WORLD !== groupOf(direct[0]);
  for (const h of related) if (!ofSite || groupOf(h) !== WORLD) put(h, 'related');
  const worth = (/** @type {SiteGroup} */ g) => (g.hits[0] || g.related[0])?.score || 0;
  const groups = [...by.values()].sort((a, b) => Number(!a.hits.length) - Number(!b.hits.length) || worth(b) - worth(a) || SITE_GROUPS.indexOf(a.id) - SITE_GROUPS.indexOf(b.id));
  const answers = groups.filter((g) => g.hits.length);
  // Where the thing itself is found, the parts that only mention the words wait behind "Show all" (one of each group stands), so that the
  // next group's answer is near the top. Under the last group nothing waits its turn: it shows its first few.
  for (const g of groups) {
    const near = best >= ITSELF && g !== answers[answers.length - 1] ? Math.max(1, g.hits.filter((h) => h.score >= ITSELF).length) : g.hits.length;
    g.first = Math.min(FIRST_SHOWN, near, g.hits.length);
  }
  // What is only related never stands before an answer: not before the next group's, nor over one that waits behind "Show all".
  for (const g of answers) if (g !== answers[answers.length - 1] || g.hits.length > g.first) g.related = [];
  return groups;
}
