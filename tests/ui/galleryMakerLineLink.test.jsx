/** @vitest-environment jsdom */
/**
 * tests/ui/galleryMakerLineLink.test.jsx: THE MAKER'S LINE ON A LISTED SETTLEMENT'S PAGE IS ONE LINK (MAKERS 1, (d) and (e)).
 * The visitor's page (GalleryDetail) as tests/ui/galleryVisitorGuarantee.test.jsx draws it: "by", then the maker's public
 * name and picture together in ONE link to `/gallery/by/<public name>`; no maker shown, no link.
 */
import React, { act } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
vi.mock('../../src/lib/seoDossier.js', () => ({ setSharedDossierMeta: () => {} }));
vi.mock('../../src/lib/gallery.js', async (orig) => ({ ...(await orig()), fetchGalleryComments: async () => [] }));
vi.mock('../../src/components/OutputContainer.jsx', async () => {
  const DossierBar = (await import('../../src/components/organic/DossierBar.jsx')).default;
  const DossierRail = (await import('../../src/components/organic/DossierRail.jsx')).default;
  const Stand = (p) => (
    <div className="lk-dossier-card">
      {p.hideHeader ? null : <DossierBar settlement={p.settlement} readOnly={p.readOnly} saveId={p.saveId ?? null} playerView={p.playerView} visit={p.barVisit} />}
      <DossierRail name="Overview" settlement={p.settlement} {...(p.rail || {})}>
        <div><h2 className="lk-sechead__text" id="s-Alpha">Alpha</h2></div>
      </DossierRail>
    </div>
  );
  return { default: Stand };
});

import { listedMakerOf, publicIdentityOf } from '../../src/lib/publicIdentity.js';

const { default: GalleryDetail } = await import('../../src/components/gallery/GalleryDetail.jsx');

const FIXTURE = Object.freeze({
  id: 'zqid-0001', slug: 'zqslug-town', name: 'Zqtitle Listing', tier: 'town', unlisted: false, importable: true, shareDm: false,
  tags: [], description: '', imageUrl: '', imageAlt: '', publishedAt: '2026-03-04T12:00:00Z', viewCount: 4, commentCount: 0,
  netVotes: 0, aliveness: 61, voteState: { voted: false }, reactionState: {}, moreByCreator: [], chronicle: null,
  settlement: { name: 'Zqsettle', tier: 'town', population: 1234, config: {}, terrainType: 'forest' },
});

async function page(dossier) {
  let v;
  await act(async () => {
    v = render(<GalleryDetail dossier={dossier} auth={{ user: null, tier: 'anon' }} onVote={vi.fn()} onReact={vi.fn()} onReport={vi.fn(async () => true)}
      onImport={vi.fn()} onNavigate={vi.fn()} onOpen={vi.fn()} onBack={vi.fn()} />);
  });
  await screen.findByRole('heading', { name: 'Alpha' });
  return v;
}

afterEach(() => cleanup());

describe('the maker\'s line on a listed settlement\'s page', () => {
  test('the name and the picture together: ONE link to the person\'s page; "by" outside it', async () => {
    const c = await page({ ...FIXTURE, maker: listedMakerOf('Ashen_Quill') });
    const line = c.container.querySelector('[data-dark-bar] .lk-db__maker');
    expect(line.textContent).toBe('byAshen_QuillA');
    const links = line.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute('href')).toBe('/gallery/by/Ashen_Quill');
    expect(links[0].querySelector('.lk-db__makername').textContent).toBe('Ashen_Quill');
    expect(links[0].querySelector('[data-testid^="public-avatar"]')).toBeTruthy();
    expect(line.querySelector('.lk-db__by').closest('a')).toBeNull(); // anchored: the link is found above
  });

  test('no maker shown: no line, no link', async () => {
    const c = await page({ ...FIXTURE, maker: null });
    const bar = c.container.querySelector('[data-dark-bar]');
    expect(bar).toBeTruthy();
    expect(bar.querySelector('a[href^="/gallery/by/"]')).toBeNull(); // anchored: the bar is found above
  });

  // READER 1's rule (the chair, 2026-12-21): the link takes the public name alone; a maker built from a whole profile row, whose
  // public name is empty and whose display name is shaped like a public name, opens no one's page
  // RE-AIMED (MAKERS 1, (R), THE CHAIR'S NAMED CHANGE: the resolver reads the public name alone, never a display name): the
  // resolver now gives such a row a blank identity, so the page draws no maker's line at all, and no link
  test('a maker built from a profile row with no public name: no maker\'s line, no link, no other name', async () => {
    const maker = publicIdentityOf({ external_name: '', display_name: 'Ashen_Quill', public_identity_opt_in: true });
    expect(maker.displayName).toBe('');
    const c = await page({ ...FIXTURE, maker });
    const bar = c.container.querySelector('[data-dark-bar]');
    expect(bar).toBeTruthy();
    expect(bar.querySelector('.lk-db__maker')).toBeNull(); // anchored: the bar is found above
    expect(bar.textContent).not.toContain('Ashen_Quill'); // anchored: as above
    expect(bar.querySelector('a[href^="/gallery/by/"]')).toBeNull(); // anchored: as above
  });
});
