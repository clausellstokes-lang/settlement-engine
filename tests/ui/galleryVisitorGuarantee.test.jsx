/** @vitest-environment jsdom */
/**
 * tests/ui/galleryVisitorGuarantee.test.jsx: THE VISITOR'S PAGE OF A GALLERY SETTLEMENT SHOWS OF A SETTLEMENT NOTHING IT DID
 * NOT SHOW BEFORE (GALLERY VISITOR 1, unit 1; the twenty-first chair's X-4 point 2 (i) to (k), refined in X-5 point 2 (a) and
 * (b); SECURITY CLASS BY GUARANTEE).
 *
 * ONE FIXTURE of a shared settlement, every leaf of it a word no other part of the app prints. The page (GalleryDetail, the real
 * public renderer PublicDossierView under it) is rendered signed out and signed in; every text, spoken name, title and alt it
 * prints and every link target and picture it points at is read, and each leaf of the record found there is recorded. The
 * recorded set must stand inside the set the page printed BEFORE this unit (measured on its base, the one merge
 * `485cf28e978ad089b517fd3aa19ac9a6a4096063`, and written below): the new page prints no fact of the record the old one did not.
 *
 * The dossier's body is the real OutputContainer's, which this unit does not change: here it is a stand-in that draws the two
 * parts this unit hands more to (the dark bar, organic/DossierBar.jsx, and the box, organic/DossierRail.jsx, each the real part)
 * round a stand-in page, and the case holds that the body is handed the same record by the same path (the settlement object
 * itself, the player view unless the maker shared the DM's view, the chronicle the record carries).
 *
 * EACH CONTROL THE RULING MOVES OR RENAMES, named: the first card is gone ("Back to gallery" with it; its name, line of facts,
 * tags, description, buttons and reactions leave the top); the picture is the page's ground (a picture of the record, the same
 * address the card drew); the bar carries the living world's figure and the day it was shared; the box's "Jump to" ends with
 * "Comments" and the count; its "Actions" hold Import where the maker allows a copy (no first line where not: (45)(b)), "Like" (was "Vote") with its
 * arrow and count, "Copy link" (today's "Share", which only copies the address), "How it was made" (today's strip over the
 * dossier) and "Report"; under the dossier one sheet holds "From the maker", the description, the tags, the reactions, the views
 * and the comments, with "Sign in to comment" beside the title for a signed-out reader. A press that needs an account, signed
 * out, opens the sign-in pop-up that exists.
 */
import React, { act } from 'react';
import { afterEach, beforeAll, describe, expect, onTestFinished, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen, within } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
vi.mock('../../src/lib/seoDossier.js', () => ({ setSharedDossierMeta: () => {} }));
vi.mock('../../src/lib/gallery.js', async (orig) => ({ ...(await orig()), fetchGalleryComments: async () => [] }));

/** What the real OutputContainer is handed, kept for the path's case. */
const handed = [];
vi.mock('../../src/components/OutputContainer.jsx', async () => {
  const DossierBar = (await import('../../src/components/organic/DossierBar.jsx')).default;
  const DossierRail = (await import('../../src/components/organic/DossierRail.jsx')).default;
  const Stand = (p) => {
    handed.push(p);
    return (
      <div className="lk-dossier-card">
        {p.hideHeader ? null : <DossierBar settlement={p.settlement} readOnly={p.readOnly} saveId={p.saveId ?? null} playerView={p.playerView} visit={p.barVisit} />}
        <DossierRail name="Overview" settlement={p.settlement} {...(p.rail || {})}>
          <div>{['Alpha', 'Beta', 'Gamma', 'Delta'].map((w) => <h2 key={w} className="lk-sechead__text" id={`s-${w}`}>{w}</h2>)}</div>
          {/* (53): the Community tab's pages the host hands, each as the real dossier draws it when chosen */}
          {(p.rail?.visit?.community || []).map((c) => <section key={c.id} data-community={c.id}>{c.node}</section>)}
        </DossierRail>
      </div>
    );
  };
  return { default: Stand };
});

import { useStore } from '../../src/store/index.js';
import { listedMakerOf } from '../../src/lib/publicIdentity.js';
import { swatch } from '../../src/components/theme.js';
import { dayOf } from '../helpers/dayColour.js';

const FIXTURE = Object.freeze({
  id: 'zqid-0001', slug: 'zqslug-town', name: 'Zqtitle Listing',
  tier: 'town', unlisted: false, importable: true, shareDm: false,
  tags: ['zqtagone'], description: '<p>Zqdesc maker words</p>',
  imageUrl: 'https://img.test/zqpicture.png', imageAlt: 'Zqalt picture',
  publishedAt: '2026-03-04T12:00:00Z', viewCount: 4321, commentCount: 7, netVotes: 23, aliveness: 61,
  voteState: { voted: false }, reactionState: {}, moreByCreator: [], chronicle: null,
  settlement: { name: 'Zqsettle', tier: 'town', population: 1234, config: { tradeRouteAccess: 'river' }, terrainType: 'zqterrain' },
});

/** Every leaf of the record, as the page could print it. */
function leaves(o, path = '', out = []) {
  if (o == null) return out;
  if (typeof o === 'object') { for (const [k, v] of Object.entries(o)) leaves(v, path ? `${path}.${k}` : k, out); return out; }
  if (typeof o === 'string' && o.length >= 3) out.push([path, o.replace(/<[^>]+>/g, '')]);
  if (typeof o === 'number' && o >= 10) out.push([path, String(o)]);
  return out;
}

/** What the page prints: its text, every spoken name, title and alt, and every link target and picture it points at. */
function printed(root) {
  const parts = [root.textContent || ''];
  for (const el of root.querySelectorAll('*')) {
    for (const a of ['aria-label', 'title', 'alt', 'href', 'src', 'placeholder', 'value']) { const v = el.getAttribute(a); if (v) parts.push(v); }
    const bg = el.style?.backgroundImage; if (bg) parts.push(bg);
  }
  return parts.join('\n');
}
/** The record's leaves as the page formats them (a day, a count of views, a population). */
const FORMED = [['publishedAt (formed)', 'Mar 4, 2026'], ['publishedAt (formed long)', 'March 4, 2026'], ['viewCount (formed)', '4.3k'], ['settlement.population (formed)', '1,234']];
const found = (root) => [...leaves(FIXTURE), ...FORMED].filter(([, v]) => printed(root).includes(v)).map(([p]) => p).sort();

/**
 * MEASURED ON THE BASE (`485cf28e`), by this case's own `found` over the page as it stood: the leaves of the record the page
 * printed, signed out and signed in.
 */
const BEFORE = {
  out: ['aliveness', 'description', 'imageAlt', 'imageUrl', 'name', 'netVotes', 'publishedAt (formed)', 'settlement.name', 'settlement.population (formed)', 'tags.0', 'viewCount (formed)'],
  in: ['aliveness', 'description', 'imageAlt', 'imageUrl', 'name', 'netVotes', 'publishedAt (formed)', 'settlement.name', 'settlement.population (formed)', 'tags.0', 'viewCount (formed)'],
};

let GalleryDetail = null;
beforeAll(async () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  window.HTMLElement.prototype.scrollIntoView = function () {};
  GalleryDetail = (await import('../../src/components/gallery/GalleryDetail.jsx')).default;
});
afterEach(() => { cleanup(); handed.length = 0; useStore.setState({ authModalOpen: false }); });

const SIGNED_IN = { user: { id: 'zq-reader' }, tier: 'premium', role: null };
const SIGNED_OUT = { user: null, tier: 'anon' };
async function page(auth, dossier = FIXTURE, more = {}) {
  let v;
  await act(async () => {
    v = render(<GalleryDetail dossier={dossier} auth={auth} onVote={vi.fn()} onReact={vi.fn()} onReport={vi.fn(async () => true)} onImport={vi.fn()}
      onNavigate={vi.fn()} onOpen={vi.fn()} onBack={vi.fn()} {...more} />);
  });
  await screen.findByRole('heading', { name: 'Alpha' });
  await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
  return v;
}
const box = (c) => c.container.querySelector('aside.lk-dr');
const actionWords = (c) => [...box(c).querySelectorAll('.lk-dr__actions .lk-act__words')].map((el) => el.textContent);

describe('the visitor\'s page shows of a settlement nothing it did not show', () => {
  for (const [face, auth] of [['out', SIGNED_OUT], ['in', SIGNED_IN]]) {
    test(`signed ${face}: every leaf of the record it prints, it printed before`, async () => {
      const c = await page(auth);
      const now = found(c.container);
      expect(now.filter((p) => !BEFORE[face].includes(p))).toEqual([]);
    });
  }

  test('the body is handed the same record by the same path', async () => {
    await page(SIGNED_OUT);
    const p = handed.at(-1);
    expect(p.settlement).toBe(FIXTURE.settlement);
    expect(p.readOnly).toBe(true);
    expect(p.playerView).toBe(true);
    expect(Object.keys(p).filter((k) => /chronicle/i.test(k))).toEqual([]); // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23, "Chronicles does not show in shared"): was publicChronicle
    expect(p.saveId ?? null).toBe(null);
  });
});

describe('each control the ruling moves or renames', () => {
  test('the first card is gone: no "Back to gallery", no title over the dossier but the bar\'s', async () => {
    const c = await page(SIGNED_OUT);
    expect(screen.queryByText(/back to (the )?gallery/i)).toBeNull(); // RE-AIMED (STRICT D, the chair's ruling of 08:59 UTC), D89: the key now reads 'Back to the Gallery'
    expect(c.container.querySelector('.gallery-detail-hero')).toBeNull();
    expect(c.container.querySelectorAll('h1').length).toBe(0);
  });

  test('the picture is the page\'s ground, the same address the card drew', async () => {
    const c = await page(SIGNED_OUT);
    const ground = c.container.querySelector('.gv-ground');
    expect(ground).not.toBeNull();
    expect(ground.getAttribute('aria-hidden')).toBe('true');
    expect(ground.style.backgroundImage).toContain(FIXTURE.imageUrl);
    expect(c.container.querySelector('img')).toBeNull();
  });

  test('the bar carries no living world\'s figure (51), and at its right end the day it was shared, the count of views and (53) the count of comments', async () => {
    const c = await page(SIGNED_OUT);
    const bar = c.container.querySelector('[data-dark-bar]');
    // anchored: the bar's whole text is asserted exactly below, day, views and comments
    expect(bar.textContent).not.toContain('Living world'); // RE-AIMED (51), the owner's word of 2026-12-16: was toContain('Living world 61')
    const end = [...bar.querySelectorAll('.lk-db__end .lk-db__fact > :not(.lk-db__dot)')].map((s) => s.textContent);
    // V2 (the chair's order of 01:07 UTC on 2026-12-16): the count of views beside the day, in the same letters
    // RE-AIMED (53), the chair's order of 08:11 UTC on 2026-12-16: was ['shared Mar 4, 2026', '4.3k views']; "N comments" after them
    expect(end).toEqual(['Shared 4 Mar 2026', '4.3k views', '7 comments']); // RE-AIMED (the chair's order of 09:32 UTC): was 'shared', now sentence case
    // V3: a dot between every two facts and between the day and the count, a mark of the bar's own, never spoken
    expect(bar.querySelector('.lk-db__end').textContent).toBe('Shared 4 Mar 2026\u00B74.3k views\u00B77 comments');
    // (53): "N comments" is a link (singular for one)
    expect(bar.querySelector('.lk-db__end a.lk-db__endlink').textContent).toBe('7 comments');
    const facts = [...bar.querySelector('.lk-db__facts').children].flatMap((f) => [...f.children]).map((el) => (el.classList.contains('lk-db__dot') ? '.' : el.textContent));
    for (let i = 1; i < facts.length; i += 2) expect(facts[i], facts.join('|')).toBe('.');
    for (const d of bar.querySelectorAll('.lk-db__dot')) expect(d.getAttribute('aria-hidden')).toBe('true');
  });

  test('(09:32) one facts line in one face and one case, in the sheet\'s words: the kind, the population, the road, the terrain, then the war\'s words', async () => {
    const T = { ...FIXTURE.settlement, config: { ...FIXTURE.settlement.config, terrainType: 'hills', monsterThreat: 'plagued' } };
    const c = await page(SIGNED_OUT, { ...FIXTURE, settlement: T });
    const facts = c.container.querySelector('[data-dark-bar] .lk-db__facts');
    const words = [...facts.children].flatMap((f) => [...f.children]).filter((el) => !el.classList.contains('lk-db__dot')).map((el) => el.textContent.replace(/\u00A0?\s?\u00B7$/, '').trim());
    expect(words).toEqual(['Town', 'population 1,234', 'River', 'Rolling hills', 'Embattled region']); // the Forge's word for the land (row 627)
    expect(facts.querySelectorAll('.lk-word').length).toBe(0); // no clerk's word on a visitor's bar: one face, one case
    expect(facts.textContent).not.toMatch(/route/i); // anchored: the road's word "River" is asserted on the line above
  });

  test('(53) the maker at the bar\'s right end: "by", the public name, then the picture in its gold ring (its letter circle until a picture may be shown)', async () => {
    const maker = listedMakerOf('Zqmaker Name');
    const c = await page(SIGNED_OUT, { ...FIXTURE, maker });
    const line = c.container.querySelector('[data-dark-bar] .lk-db__side > .lk-db__maker');
    expect(line.textContent).toBe('byZqmaker NameZ');
    expect(line.querySelector('.lk-db__makername').textContent).toBe('Zqmaker Name');
    const circle = line.querySelector('[data-testid="public-avatar-letter"]');
    expect(circle.getAttribute('aria-hidden')).toBe('true');
    expect(circle.style.boxShadow).toContain(dayOf(swatch['#C9A24C'])); // PublicAvatar's gold ring: the house's named gold (the chair, 17:03 UTC on 2026-12-18)
    expect(line.querySelector('img')).toBeNull();
    // the facts line beneath it, at the same right end
    expect(line.nextElementSibling.classList.contains('lk-db__end')).toBe(true);
    // the one new thing the page prints of the listing is the maker's public name
    expect(found(c.container).filter((p) => !BEFORE.out.includes(p))).toEqual([]);
  });

  test('(54) a maker with a picture: the picture in its gold ring after the name, its words the name', async () => {
    const maker = listedMakerOf('Zqmaker Name', 'https://zqproject.supabase.co/storage/v1/object/public/avatars/7f2c1b9e-4d3a-4c8e-9b1a-0e5d6f7a8b9c/0123456789abcdef.webp');
    const c = await page(SIGNED_OUT, { ...FIXTURE, maker });
    const img = c.container.querySelector('[data-dark-bar] .lk-db__maker img[data-testid="public-avatar-image"]');
    expect(img.getAttribute('alt')).toContain('Zqmaker Name');
    expect(img.getAttribute('src')).toMatch(/^https:\/\/zqproject\.supabase\.co\/storage\/v1\/object\/public\/avatars\/7f2c1b9e-[0-9a-f-]+\/0123456789abcdef(-32)?\.webp$/);
    expect(img.previousElementSibling.textContent).toBe('Zqmaker Name');
  });

  // RE-AIMED (53), the chair's order of 08:11 UTC on 2026-12-16 (1): (52)'s case at the maker's new place in the top dark bar
  test('(52) no name shows for a maker who has not opted in: the maker\'s place is empty and the facts line stands alone', async () => {
    for (const maker of [null, undefined, listedMakerOf(null), { displayName: '', imageUrl: '', optedIn: false }]) {
      const c = await page(SIGNED_OUT, { ...FIXTURE, maker });
      const bar = c.container.querySelector('[data-dark-bar]');
      expect(bar.querySelector('.lk-db__maker')).toBeNull();
      expect(bar.querySelector('.lk-db__side')).toBeNull();
      expect(bar.querySelector('[data-testid^="public-avatar"]')).toBeNull();
      expect(bar.textContent).not.toMatch(/\bby\b/); // anchored: the bar is present and its facts line asserted present below
      expect(bar.querySelector(':scope > .lk-db__end')).not.toBeNull();
      cleanup();
    }
  });

  // RE-AIMED (53), the chair's order of 08:11 UTC on 2026-12-16: was '"Jump to" ends with "Comments"' ((50) (c)) and '(50) (b) the
  // box's column holds the lower sheet'. The lower sheet and the list's "Comments" tail are gone; the comments are the dossier's own.
  test('(53) no lower sheet and no "Comments" tail: the Community tab\'s pages are handed to the dossier, in order', async () => {
    const c = await page(SIGNED_IN, { ...FIXTURE, moreByCreator: [{ slug: 'zq-other', name: 'Zqother Town', tier: 'village' }] });
    const links = [...box(c).querySelectorAll('.lk-sl-list a')].map((a) => [a.textContent, a.getAttribute('href')]);
    // RE-AIMED BY EDIT TABS 3, unit J5 (the owner's word of 2026-12-19, "Tabs should be renamed to pages"): the first entry reads "Pages" (was 'Top')
    expect(links[0][0]).toBe('Pages');
    expect(links.map(([w]) => w)).not.toContain('Comments'); // anchored: the list is live: its first entry "Pages" is asserted on the line above
    expect(c.container.querySelector('.gv-sheet')).toBeNull();
    const visit = handed.at(-1).rail.visit;
    expect(visit.tail ?? null).toBeNull();
    expect(visit.after ?? null).toBeNull();
    expect(visit.community.map((p) => [p.id, p.label])).toEqual([
      ['community_description', 'Description'], ['community_comments', 'Comments'], ['community_maker', 'By this maker']]);
  });

  test('(53) a Community page with nothing to show is not handed: no description, no Description; no other settlements, no From the maker', async () => {
    const c = await page(SIGNED_OUT, { ...FIXTURE, description: '' });
    expect(handed.at(-1).rail.visit.community.map((p) => p.id)).toEqual(['community_comments']);
    expect(c.container.textContent).not.toContain('zqtagone'); // anchored: the page drew: its Community pages are asserted on the line above
    cleanup(); handed.length = 0;
    await page(SIGNED_OUT);
    expect(handed.at(-1).rail.visit.community.map((p) => p.id)).toEqual(['community_description', 'community_comments']);
  });

  test('(53) "From the maker": the Gallery\'s own cards, one for each other listed settlement, printing no maker\'s name', async () => {
    const others = [{ slug: 'zq-a', name: 'Zqother A', tier: 'village', authorName: 'Zqhidden Name' }, { slug: 'zq-b', name: 'Zqother B', tier: 'town' }];
    const c = await page(SIGNED_OUT, { ...FIXTURE, moreByCreator: others });
    const maker = c.container.querySelector('[data-community="community_maker"]');
    expect(maker.querySelector('h2.lk-sechead__text').textContent).toBe('By this maker');
    expect([...maker.querySelectorAll('ul.sg-cards > li.gx-card h3')].map((h) => h.textContent)).toEqual(['Zqother A', 'Zqother B']);
    expect(maker.textContent).not.toContain('Zqhidden Name'); // anchored: the cards drew: their names are asserted on the line above
  });

  test('(53) the Comments page: "Readers say" and the comments, each a part the list names', async () => {
    const c = await page(SIGNED_OUT);
    const pageOf = c.container.querySelector('[data-community="community_comments"]');
    expect([...pageOf.querySelectorAll('[data-lk-mark]')].map((el) => el.getAttribute('data-lk-mark'))).toEqual(['Readers say', 'Comments']);
    expect(pageOf.querySelector('#gallery-comments')).not.toBeNull();
  });

  // RE-AIMED BY POP-UPS 2 (the owner's word of 19:48 UTC on 2026-12-20; the chair's M-ACT (2)): "How it was made" leaves the line.
  test('signed in on a plan, the actions in order: Import, Vote, Share, Report apart', async () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'true'); // RE-AIMED (EDIT PAGE 3, U5 (A)): the Import line stands only while purchases are open
    onTestFinished(() => vi.unstubAllEnvs());
    const c = await page(SIGNED_IN);
    expect(actionWords(c)).toEqual(['Import', 'Like', 'Share', 'Report']);
    // the like's mark (the owner's word of 2026-12-16: a thumbs-up outline, the up arrow being the fold's): the shared ink mark, unspoken
    const mark = [...box(c).querySelectorAll('.lk-dr__actions .lk-act__words')].find((w) => w.textContent === 'Like').querySelector('.sf-ink-mark.sf-ink-mark--thumb');
    expect(mark).not.toBeNull();
    expect(mark.getAttribute('aria-hidden')).toBe('true');
    expect(box(c).querySelector('.lk-dr__act--apart').textContent).toContain('Report');
    expect(within(box(c)).getByText('23')).toBeTruthy();
  });

  // RE-AIMED (45)(b), the owner's word of about 05:40 UTC on 2026-12-16 ("No:" to the visitor page keeping its own "Forge your
  // own"): was "where the maker allows no copy the first line is Forge your own".
  test('where the maker allows no copy there is no first line: the actions begin with Like, and none is "Forge your own"', async () => {
    for (const auth of [SIGNED_IN, SIGNED_OUT]) {
      const c = await page(auth, { ...FIXTURE, importable: false });
      expect(actionWords(c)).toEqual(['Like', 'Share', 'Report']); // RE-AIMED BY POP-UPS 2: "How it was made" leaves (M-ACT (2))
      // anchored: the actions are asserted exactly on the line above
      expect(c.container.textContent).not.toMatch(/forge your own/i);
      cleanup();
    }
  });

  test('once voted the arrow line is pressed', async () => {
    const c = await page(SIGNED_IN, { ...FIXTURE, voteState: { voted: true } });
    const vote = [...box(c).querySelectorAll('.lk-act__press')].find((b) => b.textContent.startsWith('Like'));
    expect(vote.getAttribute('aria-pressed')).toBe('true');
  });

  test('signed out, Import, Vote and Report open the sign-in pop-up that exists', async () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'true'); // RE-AIMED (EDIT PAGE 3, U5 (A)): the Import line stands only while purchases are open
    onTestFinished(() => vi.unstubAllEnvs());
    for (const words of ['Import', 'Like', 'Report']) {
      const c = await page(SIGNED_OUT);
      const press = [...box(c).querySelectorAll('.lk-act__press')].find((b) => b.textContent === words);
      await act(async () => { fireEvent.click(press); });
      expect(useStore.getState().authModalOpen).toBe(true);
      cleanup(); useStore.setState({ authModalOpen: false });
    }
  });

  // RE-AIMED (53): was 'one sheet under the dossier: "From the maker", the description, then the comments'
  test('(53) the Description page: the maker\'s description and its tags; the Comments page: the comments; the views are on the bar', async () => {
    const c = await page(SIGNED_OUT);
    const sheet = c.container.querySelector('[data-community="community_description"]');
    expect(sheet.querySelector('h2').textContent).toBe('Description');
    expect(sheet.textContent).toContain('Zqdesc maker words');
    expect(sheet.textContent).toContain('Zqtagone'); // RE-AIMED (NEW WORDS 3, the second pass's row 109): sentence case
    // anchored: the sheet's description and tag are asserted present just above
    expect(sheet.textContent).not.toContain('views'); // V2: the count of views stands on the bar
    const comments = c.container.querySelector('[data-community="community_comments"] #gallery-comments');
    expect(comments).not.toBeNull();
    expect(within(comments).getByRole('button', { name: 'Sign in to comment' })).toBeTruthy();
  });

  test('V4 STRUCK BY THE OWNER (the chair\'s message of 03:49 UTC on 2026-12-16): no button at the settlement sheet\'s foot; the first Actions line carries its control in all four cases', async () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'true'); // RE-AIMED (EDIT PAGE 3, U5 (A)): the Import line stands only while purchases are open
    onTestFinished(() => vi.unstubAllEnvs());
    // nothing stands between the settlement's page and the lower sheet (RE-AIMED (50): both in the box's column, the sheet right
    // after the tab's page; was: the two sheets as siblings in the page's body)
    let c = await page(SIGNED_IN);
    expect(c.container.querySelector('.gv-make')).toBeNull();
    expect(c.container.querySelector('.gv-sheet')).toBeNull(); // RE-AIMED (53): no lower sheet (was: the sheet right after the tab's page)
    // the four cases of the first line, each in the box
    expect(actionWords(c)[0]).toBe('Import');
    cleanup();
    c = await page(SIGNED_IN, { ...FIXTURE, importable: false });
    expect(actionWords(c)[0]).toBe('Like'); // (45)(b): where the maker allows no copy, no first line (was "Forge your own")
    cleanup();
    c = await page({ ...SIGNED_IN, tier: 'free' });
    expect(actionWords(c)[0]).toBe('Import'); // RE-AIMED (NEW WORDS 3, the second pass's row 134): the plan's name is the line's quiet word
    cleanup();
    c = await page(SIGNED_OUT);
    expect(actionWords(c)[0]).toBe('Import');
    const press = [...box(c).querySelectorAll('.lk-act__press')].find((x) => x.textContent === 'Import');
    await act(async () => { fireEvent.click(press); });
    expect(useStore.getState().authModalOpen).toBe(true);
  });

  test('(48) "Readers say" stands above the comments; the row of six phrases under "From the maker" is gone', async () => {
    const c = await page(SIGNED_OUT);
    const sheet = c.container.querySelector('[data-community="community_comments"]'); // RE-AIMED (53): was '.gv-sheet'
    const readers = sheet.querySelector('.gv-readers');
    expect(readers.querySelector('h2').textContent).toBe('Readers say');
    expect(readers.parentElement.nextElementSibling.querySelector(':scope > #gallery-comments')).not.toBeNull(); // RE-AIMED (53): each in its part
    expect(readers.querySelector('.gv-readers__line').textContent).toBe('No reader has picked a phrase yet.');
    expect(within(sheet).queryByRole('button', { name: /^React: / })).toBeNull();
    expect(within(readers).getByRole('button', { name: 'Sign in to add yours' })).toBeTruthy();
  });

  test('(51) no Gallery view and no visitor\'s page prints "Living world"', async () => {
    for (const auth of [SIGNED_OUT, SIGNED_IN]) {
      const c = await page(auth);
      expect(actionWords(c)).toContain('Like');
      // anchored: the page's actions are asserted drawn on the line above
      expect(c.container.textContent).not.toMatch(/Living world/i);
      expect(c.container.querySelector('[aria-label^="Aliveness"]')).toBeNull();
      cleanup();
    }
    // every view the Gallery draws, by its source: no file under components/gallery, nor the Gallery's page, prints the words
    const { readdirSync, readFileSync } = await import('node:fs');
    const { join } = await import('node:path');
    const dir = join(process.cwd(), 'src/components/gallery');
    const files = [...readdirSync(dir).filter((f) => /\.jsx?$/.test(f)).map((f) => join(dir, f)), join(process.cwd(), 'src/components/GalleryPage.jsx')];
    expect(files.length).toBeGreaterThan(1);
    // anchored: the files are read from disk and counted on the line above; readFileSync throws on a missing one
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toMatch(/Living world|AlivenessBadge/);
  });

  test('signed in, the comments offer one line to write on and "Post comment"', async () => {
    const c = await page(SIGNED_IN);
    const comments = c.container.querySelector('#gallery-comments');
    expect(within(comments).getByRole('button', { name: 'Post comment' })).toBeTruthy();
    expect(within(comments).queryByText(/sign in to comment/i)).toBeNull();
  });
});
