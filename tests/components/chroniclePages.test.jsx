/** @vitest-environment jsdom */
/**
 * tests/components/chroniclePages.test.jsx: THE PAGES THE CHRONICLE READS ARE THE DOSSIER'S OWN (CHRONICLE 2). HELD: the names and the order it prints pages
 * by are the dossier's; every page a settlement has is read, by the dossier's own word, and none of Notes, Chronicle or Versions; a page that cannot be
 * drawn is named as failed and the others are read; the reading of one state is the same reading twice.
 */
import { describe, expect, it, vi } from 'vitest';

const fail = vi.hoisted(() => ({ magic: false }));
vi.mock('../../src/components/new/tabs/MagicTab.jsx', async (original) => {
  const { default: Real } = /** @type {any} */ (await original());
  return { default: (/** @type {any} */ props) => { if (fail.magic) throw new Error('no such spell'); return <Real {...props} />; } };
});
import { TAB_GROUPS } from '../../src/components/OutputContainer.jsx';
import { DRAWN_PAGES, PAGE_ORDER, pageLabel } from '../../src/components/changeLog/dossierPages.js';
import { readDossier } from '../../src/components/changeLog/readPages.jsx';
import { forged } from '../helpers/forgedTown.js';

const town = await forged('village', 'chronicle-pages', ['under_siege']);
const NOT_READ = ['dm_notes', 'ai_notes', 'exports', 'chronicle', 'versions', 'neighbours'];

describe('the pages of the dossier', () => {
  it('stand in the dossier\'s order', () => {
    const own = Object.values(TAB_GROUPS).flatMap((g) => g.tabs).filter((id) => PAGE_ORDER.includes(id));
    expect(DRAWN_PAGES.map((p) => p.id)).toEqual(own);
    const left = Object.values(TAB_GROUPS).flatMap((g) => g.tabs).filter((id) => !PAGE_ORDER.includes(id));
    expect(left.filter((id) => !NOT_READ.includes(id)), 'a page the Chronicle has no name for').toEqual([]);
  });
  it('are read whole, by the dossier\'s own word for which there are, the same twice', async () => {
    const { pages } = await readDossier({ settlement: town });
    expect(pages.filter((p) => p.failed)).toEqual([]);
    expect(pages.map((p) => p.id)).toEqual(expect.arrayContaining(['overview', 'crisis', 'institutions', 'npcs', 'rumors', 'history']));
    expect(pages.map((p) => p.id).filter((id) => NOT_READ.includes(id) || pageLabel(id) === id)).toEqual([]);
    for (const p of pages) expect(p.blocks.length, p.id).toBeGreaterThan(0);
    expect(await readDossier({ settlement: town })).toEqual({ pages });
  }, 60_000);
  it('stand open: nothing on them waits for a press to be drawn', async () => {
    const drawn = { places: 0, closed: /** @type {string[]} */ ([]) };
    await readDossier({ settlement: town }, { take: (place) => {
      drawn.places += 1;
      drawn.closed.push(...[...place.querySelectorAll('[aria-expanded="false"], details:not([open])')].map((el) => el.textContent || el.tagName));
      return [];
    } });
    expect(drawn.places).toBeGreaterThan(12);
    expect(drawn.closed).toEqual([]);
  }, 60_000);
  it('one that cannot be drawn is named, and the others are read', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fail.magic = true;
    const { pages } = await readDossier({ settlement: town });
    fail.magic = false;
    expect(pages.filter((p) => p.failed).map((p) => p.id)).toEqual(['magic']);
    expect(pages.length).toBeGreaterThan(12);
  }, 60_000);
});
