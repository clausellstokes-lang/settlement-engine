/**
 * siteSearchProof.test.js: THE PROOF LIST OF THE SITE'S SEARCH (the owner's search of the whole site, 2026-12-25): what a person
 * types who does not know the site's words, and the address that must stand first (`at` 1) or among the first three (`at` 3),
 * counted as the page prints them: group after group, each as far as its "Show all".
 *
 * SET TO THE NEW TRUTH 2026-12-25 (SEARCH IDEAS): the group that holds the best answer stands first, so "pdf" is answered by the Guide before
 * the Prices.
 *
 * It asks the site as this build shows it: a signed-out reader, every switch as it ships.
 */
import { compendiumCalamityShown } from '../../src/lib/compendiumOperationsGate.js';
import { beforeAll, describe, expect, test } from 'vitest';
import { loadThemes } from '../../src/domain/search/searchIdeas.js';
import { SEARCH_PAGE } from '../../src/copy/searchPage.js';
import { ACCOUNT_SECTIONS } from '../../src/components/account/accountSections.js';
import { makeSite, searchSite, sitePages } from '../../src/lib/siteSearch/siteIndex.js';
import { SITE_SECTIONS } from '../../src/lib/siteSearch/siteSections.generated.js';
import { SITE_WORDS, VISITS } from '../../src/lib/siteSearch/siteWords.js';
import { viewToPath } from '../../src/lib/routes.js';

const G = '/about/guide#';
const A = '/account?section=';
const C = '/compendium/';
const I = '/compendium/institutions#inst-';

/** [typed, the address, how near the top it must stand] */
const PROOF = [
  // money
  ['refund', '/terms#terms-refunds', 3], ['money back', '/terms#terms-refunds', 1], ['i was charged twice', '/terms#terms-refunds', 3],
  ['cancel', `${A}subscription`, 1], ['cancel my subscription', `${A}subscription`, 1], ['unsubscribe', `${A}subscription`, 1],
  ['price', '/pricing', 1], ['how much does it cost', '/pricing', 1], ['free', '/pricing', 1], ['upgrade', '/pricing', 1],
  ['credits', '/pricing', 1], ['receipt', `${A}subscription`, 1], ['invoice', `${A}subscription`, 1], ['discount', '/pricing', 1],
  ['if my plan ends', `${G}if-your-plan-ends`, 1],
  // the account
  ['login', '/signin', 1], ['log in', '/signin', 1], ['sign up', '/register', 1], ['create account', '/register', 1],
  ['forgot password', '/reset-password', 1], ['I forgot my password', '/reset-password', 1], ['change password', `${A}security`, 1],
  ['delete my account', `${A}data`, 1], ['delete my account', `${G}delete-your-account`, 3], ['how do I close my account?', `${A}data`, 1],
  ['log out', '/account', 1], ['avatar', `${A}profile`, 1], ['username', `${A}profile`, 1], ['settings', '/account', 1],
  ['newsletter', `${A}preferences`, 1], ['inbox', `${A}messages`, 1], ['block someone', `${A}messages`, 1], ['hacked', `${A}security`, 1],
  ['recovery questions', `${G}recovery-questions`, 3],
  // help
  ['bug', '/feedback', 1], ['contact', '/feedback', 1], ['help', '/feedback', 1], ['not working', '/feedback', 1], ['complaint', '/feedback', 1],
  ['tutorial', '/about/guide', 1], ['getting started', '/about/guide', 1], ['coming soon', '/roadmap', 1],
  // making and changing a settlement
  ['town generator', '/forge', 1], ['create a town', '/forge', 1], ['my saved towns', '/settlements', 1], ['undo', `${G}take-back-a-change`, 1],
  ['restore an older version', `${G}take-back-a-change`, 1], ['rename a town', `${G}change-an-npc`, 1], ['add npc', `${G}add-an-npc`, 1],
  ['delete a settlement', `${G}delete-a-settlement`, 3], ['backup', '/privacy#privacy-export', 3], ['add a tavern', `${G}change-institutions-and-goods`, 1],
  ['population', `${G}change-the-size-or-land`, 1], ['designer mode', `${G}power-user`, 1], ['builder mode', `${G}power-user`, 1], ['edit text', `${G}change-a-text`, 1],
  // sharing
  ['players link', `${G}share-a-settlement`, 1], ['players’ link', `${G}share-a-settlement`, 1], ['hide a secret', `${G}choose-what-readers-see`, 1],
  ['spoilers', `${G}choose-what-readers-see`, 1], ['stop sharing', `${G}update-or-stop-sharing`, 1], ['unpublish', `${G}update-or-stop-sharing`, 1],
  ['community', '/gallery', 1],
  // at the table, and what this is
  ['pdf', `${G}at-the-table`, 3], ['print', `${G}at-the-table`, 1], ['pdf', '/pricing', 3], ['ai', '/privacy#privacy-ai', 3], ['chatgpt', '/privacy#privacy-ai', 3],
  ['game night', `${G}at-the-table`, 1], ['dnd', '/about/what-this-is#what-this-is', 1], ['world anvil', '/about/what-this-is#how-we-compare', 1],
  ['who made this', '/about/what-this-is#who-we-are', 1], ['world map', '/realm', 1], ['lifetime', '/founders', 1], ['founders hall', '/founders', 1],
  ['wiki', '/compendium', 1],
  // the papers
  ['cookies', '/privacy#privacy-cookies', 1], ['tracking', '/privacy#privacy-consent', 3], ['sell my data', '/privacy#privacy-never', 3],
  ['gdpr', `${A}data`, 1], ['copyright', '/terms#terms-content', 3], ['terms', '/terms', 1], ['privacy', '/privacy', 1], ['roadmap', '/roadmap', 1],
  // the Compendium
  ['pub', `${I}alehouse`, 3], ['cult', `${C}level-pantheon-rank-cult`, 1], ['jail', `${I}small-prison-stocks`, 3], ['doctor', `${I}healer-divine-1st-level`, 3],
  ['church', `${I}parish-church`, 3], ['police', `${I}town-watch`, 3], ['hotel', `${I}wayside-inn`, 3], ['plague', `${C}stress-plague-onset`, 3],
  ['famine', `${C}stress-famine`, 3], ['starvation', `${C}stress-famine`, 1], ['rebellion', `${C}stress-insurgency`, 1], ['war', `${C}stress-wartime`, 5],
  ['blacksmith', `${I}blacksmith`, 3], ['thieves guild', `${I}thieves-guild-chapter`, 3], ['king', `${I}royal-seat`, 1],
  // the Compendium's Calamity page is hidden (the owner, 2026-12-25), so the word leads to what the Compendium still says of a calamity
  ['earthquake', compendiumCalamityShown() ? `${C}calamity-quake` : `${C}system-calamity`, 3],
  ['village', `${C}tier-village`, 3], ['neighbours', `${C}neighbours`, 3], ['black market', `${I}black-market`, 1],
  // slips of the finger, capitals, accents, plurals
  ['refumd', '/terms#terms-refunds', 3], ['pasword', `${A}security`, 1], ['priavcy', '/privacy', 1], ['compendum', '/compendium', 1], ['blaksmith', `${I}blacksmith`, 3],
  ['GALLERY', '/gallery', 1], ['prícing', '/pricing', 1], ['refunds', '/terms#terms-refunds', 3], ['blacksmiths', `${I}blacksmith`, 3], ['subscripton', `${A}subscription`, 1],
];

beforeAll(loadThemes);
const site = makeSite();
/** The addresses as the page prints them before any "Show all" is pressed. @param {string} typed */
const printed = (typed) => searchSite(site, typed).flatMap((g) => g.hits.slice(0, g.first).map((h) => h.place.href));

describe('THE PROOF LIST: everyday words lead to the right place', () => {
  test('it holds at least eighty searches', () => {
    expect(new Set(PROOF.map(([typed]) => typed)).size).toBeGreaterThanOrEqual(80);
  });
  test.each(PROOF)('%s: %s stands among the first %i', (typed, href, at) => {
    expect(printed(typed).slice(0, at)).toContain(href);
  });
  test('the hidden Calamity page is never found, nor an entry of it', () => {
    if (compendiumCalamityShown()) return;
    const every = [...sitePages(), ...site.list.things.map((t) => t.raw.place)].map((p) => p.href);
    expect(every.length).toBeGreaterThan(300);
    expect(every.filter((href) => /^\/compendium\/calamit/.test(href))).toEqual([]);
    for (const typed of ['calamity', 'earthquake', 'great quake', 'great flood', 'disaster']) {
      expect(searchSite(site, typed).flatMap((g) => [...g.hits, ...g.related].map((h) => h.place.href)).filter((h) => /^\/compendium\/calamit/.test(h)), typed).toEqual([]);
    }
  });
  test('the Account\'s import and export are gone, and the search says neither (2026-12-25)', () => {
    for (const typed of ['import data', 'export data', 'json', 'backup', 'download data']) expect(printed(typed), typed).not.toContain(`${A}data`);
    expect(JSON.stringify(SITE_SECTIONS)).not.toMatch(/Download JSON|Choose export file/);
  });
  test('a word of the site keeps nothing of the world from its own name', () => {
    for (const [typed, href, at] of [['port town', '/compendium/route-port', 1], ['no road', '/compendium/route-isolated', 3], ['how do prices work', '/compendium/econ-prices', 1], ['printing', `${I}printing-house`, 1], ['war', `${C}stress-wartime`, 1]]) expect(printed(typed).slice(0, at), typed).toContain(href);
    for (const typed of ['mining town gone broke', 'a town that remembers', 'population size', 'high magic', 'old man', 'old woman']) expect(printed(typed).slice(0, 1).filter((h) => !h.startsWith('/compendium')), typed).toEqual([]);
  });
  test('the field’s own example finds what it says', () => {
    const example = SEARCH_PAGE.temporary.split(': ')[1];
    expect(printed(example)[0]).toBe(`${G}choose-what-readers-see`);
  });
});

describe('THE TABLE OF EVERYDAY WORDS', () => {
  // Every address the search can ever open, whatever the switches say today.
  const known = new Set([
    ...sitePages().map((p) => p.href), ...ACCOUNT_SECTIONS.map((s) => `${A}${s.id}`), '/compendium/custom',
    ...SITE_SECTIONS.map((s) => `${viewToPath(s.view)}#${s.id}`),
  ]);
  test('every address it leads to is a part of the site', () => {
    expect(SITE_WORDS.flatMap((r) => r.to).filter((href) => href !== VISITS && !known.has(href))).toEqual([]);
  });
  // The Compendium's own everyday words moved to the one table of the whole site (2026-12-25): each word of the rows that stood here still finds.
  test('every word the Compendium was asked by still finds an entry', () => {
    const asked = ('pub bar saloon beer hotel lodging hostel jail gaol dungeon lockup doctor physician medic clinic pharmacy chemist drugs potion bank loan moneylender police guard sheriff constable '
      + 'army soldier troops church chapel cathedral cult cultist sect god deity pantheon faith wizard mage sorcerer spell thief burglar robber criminal mafia gang assassin hitman murder shop store market smith '
      + 'weapon armour armor armory king queen ruler lord monarch government council mayor politics war battle invasion plague disease sickness illness epidemic pandemic hunger starvation starving food refugee '
      + 'rebellion uprising riot revolution monster creature dragon disaster volcano earthquake boat ship harbor school university college library books graveyard cemetery tomb casino gambling dice theater '
      + 'theatre music bard thorp size poverty wealth rich poor gold culture names adventurer quest').split(' ').concat('crime boss', 'natural disaster', 'settlement size');
    const nothing = asked.filter((w) => { const g = searchSite(site, w).find((x) => x.id === 'compendium'); return !g || !(g.hits.length + g.related.length); });
    expect(nothing).toEqual([]);
  });
  test('no word leads two ways', () => {
    const typed = SITE_WORDS.flatMap((r) => r.typed);
    expect(typed.filter((w, i) => typed.indexOf(w) !== i)).toEqual([]);
  });
});
