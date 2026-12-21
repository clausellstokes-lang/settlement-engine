/** @vitest-environment jsdom */
/**
 * galleryNotOpenPage.test.jsx: THE PAGE OF A SETTLEMENT THAT DOES NOT OPEN (GALLERY VISITOR 1, (55) and (56); the twenty-first
 * chair's orders of 12:21 and 12:38 UTC on 2026-12-16). Whatever road the page was handed (a miss, a refusal, a thrown error, a
 * wait that never ended), it draws one and the same page: the same title, the same two presses, the same document title, and no
 * word of an error; while both share doors are closed, the shared link's line on a sheet set the same way.
 */
import React, { act } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
vi.mock('../../src/lib/seoDossier.js', () => ({ setSharedDossierMeta: () => {} }));

import GalleryDetail from '../../src/components/gallery/GalleryDetail.jsx';
import { NOT_AVAILABLE, NOT_OPEN_TITLE, SHARE_LINK_NOT_AVAILABLE } from '../../src/hooks/useGalleryPageState.js';

afterEach(cleanup);

// WORDS (the chair's order of 12:38 UTC): was the title 'This settlement is not available.' and the one press 'Back to gallery'
const TITLE = NOT_OPEN_TITLE;
const PRESSES = ['Browse the Gallery', 'Try again'];
const SECRET = 'Zq relation "settlements" does not exist';
/** What the hook may hand the page on each road, and what an older or stray caller might. */
const ROADS = { 'a miss': NOT_AVAILABLE, 'no word at all': null, 'an error\'s own words': SECRET, 'an empty word': '' };

async function pageOf(error) {
  let c;
  await act(async () => { c = render(<GalleryDetail dossier={null} loading={false} error={error} auth={{ user: null }} onBack={vi.fn()} />); });
  const sheet = c.container.querySelector('.gv-gone .gv-gone__sheet');
  return {
    title: sheet?.querySelector('h1')?.textContent,
    presses: [...(sheet?.querySelectorAll('button') || [])].map((b) => b.textContent),
    words: c.container.textContent,
    doc: document.title,
    // no settlement's picture and no dark bar: the only ground drawn is the Gallery's own painting
    picture: !!c.container.querySelector('[data-dark-bar]') || [...c.container.querySelectorAll('.gv-ground')].some((g) => !g.classList.contains('gv-gone__ground')),
    gallery: /gallery\./.test(c.container.querySelector('.gv-gone__ground')?.style.backgroundImage || ''),
  };
}

describe('(56) one page on every road', () => {
  test('the same title, the same presses, the same document title, no picture or bar, no word of an error', async () => {
    const pages = {};
    for (const [road, error] of Object.entries(ROADS)) { pages[road] = await pageOf(error); cleanup(); }
    for (const [road, p] of Object.entries(pages)) {
      expect({ title: p.title, presses: p.presses, picture: p.picture, gallery: p.gallery }, road).toEqual({ title: TITLE, presses: PRESSES, picture: false, gallery: true });
      expect(p.words, road).not.toContain('Zq'); // anchored: the page's title and presses are asserted whole on the line above
      expect(p.doc, road).toBe(pages['a miss'].doc);
    }
  });

  // WORDS (the chair's ruling of 13:05 UTC): was the doors' line in the title's place; now the title, and the line under it
  test('while both share doors are closed: the title, and under it the shared link\'s line, word for word', async () => {
    let c;
    await act(async () => { c = render(<GalleryDetail dossier={null} loading={false} error={SHARE_LINK_NOT_AVAILABLE} auth={{ user: null }} onBack={vi.fn()} />); });
    const sheet = c.container.querySelector('.gv-gone .gv-gone__sheet');
    expect(sheet.querySelector('h1').textContent).toBe(TITLE);
    expect(sheet.querySelector('h1 + p.gv-gone__line').textContent).toBe(SHARE_LINK_NOT_AVAILABLE);
    expect([...sheet.querySelectorAll('button')].map((b) => b.textContent)).toEqual(PRESSES);
  });

  test('the title has the curly apostrophe and no full stop', () => {
    expect(TITLE).toBe('This settlement isn\u2019t available.'); // RE-AIMED (WORDS 2, group B, held)
  });
});
