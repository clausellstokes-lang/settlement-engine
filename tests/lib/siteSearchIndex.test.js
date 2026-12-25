/**
 * siteSearchIndex.test.js: WHAT THE SITE'S SEARCH FINDS, AND WHAT IT NEVER SHOWS (the owner's search of the whole site,
 * 2026-12-25). Hidden things are held by their own switches, each turned here as the build turns it.
 */
import { beforeAll, afterEach, describe, expect, test, vi } from 'vitest';
import { loadThemes } from '../../src/domain/search/searchIdeas.js';

const doors = vi.hoisted(() => ({ open: /** @type {string[]} */ ([]) }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = /** @type {any} */ (await importOriginal());
  return { ...actual, doorClosed: (/** @type {string} */ name) => actual.CLOSED_DOORS.includes(name) && !doors.open.includes(name) };
});

import { SAMPLE_SETTLEMENTS as SAMPLES } from '../../src/data/sampleSettlements.js';
import { PHANTOM_KIND } from '../../src/domain/edit/phantoms.js';
import { ROUTES, viewToPath } from '../../src/lib/routes.js';
import { NOINDEX_VIEWS } from '../../src/lib/seo.js';
import { hashOfWords, wordsInHash } from '../../src/lib/searchHash.js';
import {
  FIRST_SHOWN, NOT_LISTED, PAGE_VIEWS, SITE_GROUPS, accountParts, compendiumList, isAsked, makeSite, samplePlaces, searchSite, siteParts, sitePages,
} from '../../src/lib/siteSearch/siteIndex.js';

const SAVES = [
  { id: 's-1', name: 'Björnholt', tier: 'town', settlement: { name: 'Björnholt', npcs: [{ name: 'Zenobia Quillfeather' }] } },
  { id: 's-2', name: 'King’s Refuge', tier: 'village', settlement: {} },
];
const hrefs = (/** @type {any[]} */ groups) => groups.flatMap((g) => g.hits.map((/** @type {any} */ h) => h.place.href));
const find = (/** @type {string} */ typed, reader = {}) => searchSite(makeSite(reader), typed);

afterEach(() => { vi.unstubAllEnvs(); doors.open = []; });

describe('the pages', () => {
  test('every route is a page the search lists, a forwarded address, or left out for a reason that is written down', () => {
    const forwarded = ['map', 'about', 'howto', 'workshop', 'covenant', 'bounty', 'compare', 'compare-chatgpt', 'compare-worldographer', 'compare-kanka'];
    expect([...PAGE_VIEWS, ...Object.keys(NOT_LISTED), ...forwarded].sort()).toEqual(ROUTES.map((r) => r.view).sort());
  });
  test('each has its name, its line and its own address', () => {
    for (const p of [...sitePages(), ...accountParts()]) {
      expect(p.name, p.href).not.toBe('');
      expect(p.lines[0], p.href).toMatch(/\.$/);
    }
    expect(new Set(sitePages().map((p) => p.href)).size).toBe(sitePages().length);
  });
  test('the part for a provider\u2019s key stands as the Account itself answers', () => {
    expect(accountParts(true).some((p) => p.href.endsWith('=ai'))).toBe(true);
    expect(accountParts(false).some((p) => p.href.endsWith('=ai'))).toBe(false);
  });
  test('an example drawn on a page is no text of it, and no small heading is a line shown', () => {
    const how = siteParts(true).find((p) => p.href.endsWith('#how-it-works'));
    expect(how.lines.join(' ')).not.toContain('Horse');
    expect(how.lines.join(' ')).toContain('From the dossier of Sonneborn');
    for (const g of find('what you set')) for (const h of g.hits) expect(h.line).not.toMatch(/^# /);
  });
  test('the page itself is not indexed and is no result of its own', () => {
    expect(viewToPath('search')).toBe('/search');
    expect(NOINDEX_VIEWS.has('search')).toBe(true);
    expect(hrefs(find('search'))).not.toContain('/search');
  });
  test('the sign-in pages stand for a signed-out reader alone', () => {
    expect(hrefs(find('login'))).toContain('/signin');
    expect(hrefs(find('login', { signedIn: true }))).not.toContain('/signin');
    for (const typed of ['login', 'sign in', 'sign up', 'register']) expect(hrefs(find(typed, { signedIn: true }))[0], typed).toBe('/account');
  });
});

describe('the finding', () => {
  test('begins at the second letter', () => {
    expect([isAsked(''), isAsked(' r '), isAsked('re')]).toEqual([false, false, true]);
    expect(find('r')).toEqual([]);
    expect(find('re').length).toBeGreaterThan(0);
  });
  // 2026-12-25 (SEARCH IDEAS): the group of the best answer stands first, the others by their own best; before, they kept one order
  test('answers with the group of the best answer first, up to five of each before "Show all"', () => {
    const groups = find('settlement', { signedIn: true, saves: [{ id: 'x', name: 'Settlement Rock' }] });
    expect(groups.map((g) => g.id).sort()).toEqual([...SITE_GROUPS].sort());
    const best = groups.map((g) => g.hits[0]?.score || 0);
    expect(best).toEqual([...best].sort((a, b) => b - a));
    expect(best[0]).toBe(Math.max(...groups.flatMap((g) => g.hits.map((h) => h.score))));
    expect(find('blacksmith')[0].hits[0].place.name).toBe('Blacksmith');
    expect(find('refund')[0].hits[0].place.href).toBe('/terms#terms-refunds');
    for (const g of groups) {
      expect(g.first).toBeGreaterThan(0);
      expect(g.first).toBeLessThanOrEqual(Math.min(FIRST_SHOWN, g.hits.length));
    }
  });
  test('says where a thing stands', () => {
    const at = (/** @type {string} */ typed, /** @type {string} */ href) => find(typed).flatMap((g) => g.hits).find((h) => h.place.href === href)?.place.where;
    expect(at('undo', '/about/guide#take-back-a-change')).toBe('Guide, Change a saved settlement');
    expect(at('famine', '/compendium/stress-famine')).toBe('Compendium, Crises and safety');
    expect(at('subscription', '/account?section=subscription')).toBe('Account');
    expect(at('surveyor', '/roadmap#the-interpreter')).toBe('Roadmap, Under development');
  });
  test('nothing is found for a word the site does not have, and a long question loses a word before it finds nothing', () => {
    expect(find('zzzzqq')).toEqual([]);
    expect(hrefs(find('tavern zzzzqq')).length).toBeGreaterThan(0);
  });
  test('one address stands once in a group', () => {
    for (const typed of ['craft', 'mine', 'religion', 'inn', 'stable']) {
      for (const g of find(typed)) expect(new Set(g.hits.map((h) => h.place.href)).size, typed).toBe(g.hits.length);
    }
  });
});

describe('THE SAMPLES ARE FOUND', () => {
  test('each by its name, by its size and by the words for an example, with its own line and the address of its page', () => {
    const found = (/** @type {string} */ typed) => find(typed).flatMap((g) => g.hits).filter((h) => h.place.sample).map((h) => h.place.name);
    expect(samplePlaces().map((p) => p.name)).toEqual(SAMPLES.map((s) => `Visit ${s.name}`));
    for (const s of SAMPLES) {
      const [first] = find(s.name)[0].hits;
      // RE-AIMED 2026-12-25 (SAMPLE WORDS I): a visit leads to the sample's page in the Gallery; it had no address and opened on Forge
      expect([first.place.name, first.place.where, first.place.lines, first.place.href]).toEqual([`Visit ${s.name}`, 'Gallery', [s.teaser], `/gallery/${s.name.toLowerCase().replaceAll(' ', '-')}`]);
      expect(found(`visit ${s.name}`)[0]).toBe(`Visit ${s.name}`);
      expect(found(s.tier), s.tier).toContain(`Visit ${s.name}`);
    }
    for (const typed of ['example', 'sample', 'demo town', 'ready made']) {
      expect(found(typed), typed).toEqual(SAMPLES.map((s) => `Visit ${s.name}`));
      expect(hrefs(find(typed)), typed).toContain('/gallery');
    }
  });
});

describe('the reader’s own settlements', () => {
  test('are found by name, accents and either apostrophe forgiven, and open at their own address', () => {
    const own = (/** @type {string} */ typed) => find(typed, { signedIn: true, saves: SAVES }).find((g) => g.id === 'settlements')?.hits.map((h) => h.place.href) || [];
    expect(own('bjorn')).toEqual(['/settlements/s-1']);
    expect(own("king's ref")).toEqual(['/settlements/s-2']);
    expect(own('kings refuge')).toEqual(['/settlements/s-2']);
  });
  test('with a slip, by the middle, and by a beginning that is a word itself; by no other word', () => {
    const saves = ['Millbrook', 'Stonehaven', 'Greywater'].map((name, i) => ({ id: `o-${i}`, name, tier: 'town', settlement: { name } }));
    const own = (/** @type {string} */ typed) => find(typed, { signedIn: true, saves }).filter((g) => g.id === 'settlements').flatMap((g) => [...g.hits, ...g.related].map((h) => h.place.name));
    for (const [typed, name] of [['milbrook', 'Millbrook'], ['mill', 'Millbrook'], ['stonehavn', 'Stonehaven'], ['haven', 'Stonehaven'], ['grey water', 'Greywater']]) expect(own(typed), typed).toEqual([name]);
    for (const typed of ['harbour', 'miller', 'town', 'river']) expect(own(typed), typed).toEqual([]);
  });
  test('one off the stage is on no list', () => {
    const saves = [...SAVES, { id: 's-9', name: 'Offstage Hollow', tier: 'town', settlement: { kind: PHANTOM_KIND, name: 'Offstage Hollow' } }];
    expect(hrefs(find('offstage hollow', { signedIn: true, saves })).filter((h) => h.includes('s-9'))).toEqual([]);
    expect(makeSite({ signedIn: true, saves }).settlements).toHaveLength(SAVES.length);
  });
  test('two of one name are two', () => {
    const saves = [{ id: 'a', name: 'Bree', tier: 'town' }, { id: 'b', name: 'Bree', tier: 'town' }];
    const own = (/** @type {string} */ typed) => find(typed, { signedIn: true, saves }).find((g) => g.id === 'settlements')?.hits.map((h) => h.place.href) || [];
    expect(own('bree').sort()).toEqual(['/settlements/a', '/settlements/b']);
  });
  test('nothing inside a dossier is searched, and a signed-out reader has none', () => {
    expect(hrefs(find('Quillfeather', { signedIn: true, saves: SAVES }))).toEqual([]);
    expect(hrefs(find('bjornholt', { signedIn: false, saves: SAVES }))).not.toContain('/settlements/s-1');
  });
});

describe('WHAT IS HIDDEN IS NOT FOUND, and comes back by its own switch', () => {
  const guide = () => siteParts(true).map((p) => p.href);
  test('the staff’s page is never listed', () => {
    const site = makeSite({ signedIn: true });
    expect([...site.pages, ...site.guide, ...site.papers].filter((p) => p.href.includes('admin'))).toEqual([]);
    expect(find('admin panel', { signedIn: true }).flatMap((g) => g.hits).filter((h) => h.place.name === 'Admin panel')).toEqual([]);
  });
  test('what opens with purchases', () => {
    expect(guide()).not.toContain('/about/guide#export-a-pdf');
    expect(hrefs(find('coupon'))).not.toContain('/about/guide#redeem-code');
    vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
    expect(guide()).toContain('/about/guide#export-a-pdf');
    expect(find('pdf').find((g) => g.id === 'guide')?.hits[0].place.href).toBe('/about/guide#export-a-pdf');
    expect(hrefs(find('coupon'))).toContain('/about/guide#redeem-code');
    // the line that says it opens at launch leaves with it
    const table = siteParts(true).find((p) => p.href === '/about/guide#at-the-table');
    expect(table?.lines.some((l) => l.includes('open at launch'))).toBe(false);
  });
  test('the First Hundred, when its window is over', () => {
    expect(hrefs(find('first hundred'))).toContain('/first-hundred');
    vi.stubEnv('VITE_LAUNCHED_ON', '2020-01-01');
    expect(hrefs(find('first hundred'))).not.toContain('/first-hundred');
  });
  test('the Surveyor’s key, custom content and the Compendium’s Operations', () => {
    expect(accountParts().map((p) => p.name)).not.toContain('AI provider and keys');
    expect(compendiumList().map((e) => e.href)).not.toContain('/compendium/custom');
    expect(compendiumList().map((e) => e.href)).not.toContain('/compendium/operations');
    vi.stubEnv('VITE_SURVEYOR_BUTTON_SHOWN', 'true');
    vi.stubEnv('VITE_CUSTOM_CONTENT_SHOWN', 'true');
    vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true');
    expect(accountParts().map((p) => p.name)).toContain('AI provider and keys');
    expect(compendiumList().find((e) => e.href === '/compendium/custom')?.doors).toEqual(['custom-content']);
    expect(compendiumList().map((e) => e.href)).toContain('/compendium/operations');
  });
  test('what waits behind a closed door keeps the door’s name for the mark, and the Guide’s part of it comes with the door', () => {
    expect(sitePages().find((p) => p.href === '/realm')?.doors).toEqual(['realm']);
    expect(compendiumList().find((e) => e.href === '/compendium/living-world')?.doors).toEqual(['realm']);
    expect(siteParts(true).find((p) => p.href === '/about/what-this-is#when-time-passes')?.doors).toEqual(['realm', 'custom-content']);
    expect(guide()).not.toContain('/about/guide#the-living-world');
    doors.open = ['realm'];
    expect(guide()).toContain('/about/guide#the-living-world');
  });
});

describe('RELATED', () => {
  beforeAll(loadThemes);
  test('never stands before an answer: not before the next group\u2019s, nor over one that waits behind "Show all"', () => {
    let some = 0;
    for (const q of ['man knows history', 'city below', 'star', 'ink', 'running', 'honor', 'torch', 'bandit', 'heist', 'a hard winter', 'lost my town', 'guard']) {
      const groups = find(q);
      const last = groups.map((g) => g.hits.length > 0).lastIndexOf(true);
      groups.forEach((g, i) => { if (g.related.length) { some += 1; expect(i >= last && g.hits.length <= g.first, `${q}: ${g.id}`).toBe(true); expect(g.related.length).toBeLessThanOrEqual(5); } });
    }
    expect(some).toBeGreaterThan(0);
  });
});

describe('the words in the address', () => {
  test('stand after the # and come back as they were typed', () => {
    for (const words of ['refund', 'hide a secret', 'player’s 100% & more = #1', 'Björn']) {
      expect(hashOfWords(words).startsWith('#q=')).toBe(true);
      expect(wordsInHash(hashOfWords(words))).toBe(words);
    }
    expect(wordsInHash(hashOfWords('tavern \ud83c')), 'half a sign breaks nothing').toBe('tavern ');
    expect([hashOfWords(''), wordsInHash(''), wordsInHash('#terms-refunds'), wordsInHash('#q=%E0%A4%A')]).toEqual(['', '', '', '']);
  });
});
