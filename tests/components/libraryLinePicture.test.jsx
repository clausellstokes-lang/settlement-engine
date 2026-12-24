/** @vitest-environment jsdom */
/**
 * libraryLinePicture.test.jsx: THE PICTURE ON A SETTLEMENT'S LINE IN THE LIBRARY (the owner, 2026-12-24: "The library should have
 * the image of the settlement in there as well"; "If they shared the dossier with a different image than default the library one
 * adjusts to that").
 *
 * Held here: ONE RULE, the Gallery's own (`settlementCardImage`): the picture its maker chose for sharing, else the painting of its
 * size, so that the line and the Gallery's card show the same picture for the same settlement; a fixed place, loaded late, no
 * second stop for the keyboard, the maker's own words for a chosen picture and none for a painting; a picture that cannot be loaded
 * gives way to the painting and the painting to the drawn sign, never a broken mark; and IT FOLLOWS AT ONCE, over the real store:
 * another cover, none, or the end of the share, on the share form and on a frozen line, show on the line without a reload.
 */
import React from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

const COVER = 'https://zq.example/storage/v1/object/public/gallery-images/u1/a.jpg';
const OTHER = 'https://zq.example/storage/v1/object/public/gallery-images/u1/b.jpg';
const M = vi.hoisted(() => ({ width: 1440 }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: (at = 640) => M.width < at, getIsMobile: () => M.width < 640 }));
// the server's two answers: the row as the patch leaves it, and a cover that leaves with its share
vi.mock('../../src/lib/gallery.js', async (importOriginal) => ({ ...(await importOriginal()),
  updateGalleryMetadata: vi.fn(async (_id, m) => ({ gallery_title: m.title || null, gallery_summary: m.summary || null, gallery_description: m.description || null, gallery_image_url: m.imageUrl || null })) }));
vi.mock('../../src/lib/galleryUnlisted.js', async (importOriginal) => ({ ...(await importOriginal()), stopSharingSettlement: vi.fn(async () => true) }));
vi.mock('../../src/lib/sharedPage.js', async (importOriginal) => ({ ...(await importOriginal()), fetchSharedPageStatus: vi.fn(async () => null) }));
// the field that takes a cover (its choosing and cropping are its own tests'): what it hands the form is all that is played here
vi.mock('../../src/components/gallery/CoverImageField.jsx', () => ({ default: ({ onChange }) => (
  <><button type="button" onClick={() => onChange('https://zq.example/storage/v1/object/public/gallery-images/u1/b.jpg')}>zq another cover</button><button type="button" onClick={() => onChange('')}>zq no cover</button></>
) }));

import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import UnassignedLedger from '../../src/components/settlements/UnassignedLedger.jsx';
import { PICTURE } from '../../src/components/settlements/SettlementPicture.jsx';
import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import GalleryListCard from '../../src/components/gallery/GalleryListCard.jsx';
import { TIER_STOCK_LADDER, tierStockImage } from '../../src/domain/display/tierStockImage.js';
import { SHARING } from '../../src/copy/sharing.js';
import { SHARE_SETTINGS } from '../../src/copy/shareSettings.js';
import { InRail, pressOf } from '../security/editTabsInRail.jsx';

beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
beforeEach(() => { M.width = 1440; });
afterEach(() => { cleanup(); useStore.setState({ savedSettlements: [] }); });

const save = (over = {}) => ({ id: 'zq-1', name: 'Zq Town', tier: 'town', timestamp: Date.now(), campaignState: { phase: 'draft' },
  settlement: { name: 'Zq Town', tier: 'town', config: {}, economicState: { prosperity: 'Comfortable' }, powerStructure: { factions: [{ faction: 'Council', power: 100 }] } }, ...over });
const shared = (over = {}) => save({ is_public: true, public_slug: 'zq', gallery_image_url: COVER, gallery_image_alt: 'The harbour at dusk', ...over });
const onView = vi.fn();
/** The Library's lines over the store's own rows, as the page draws them. */
function Shelf() {
  const rows = useStore((s) => s.savedSettlements);
  return <UnassignedLedger saves={rows} campaignsExist={false} allModifiers={new Map()} onView={onView} deleteId={null} setDeleteId={() => {}}
    deleteConfirmed={() => {}} onReactivate={() => {}} canReactivate={false} reactivatingId={null} onCanonize={() => {}} onNavigate={() => {}} selectMode={false}
    selectedIds={new Set()} onToggleSelect={() => {}} />;
}
const shelf = (...rows) => { useStore.setState({ savedSettlements: rows }); render(<Shelf />); };
const line = () => screen.getByTestId('settlement-card');
const picture = () => line().querySelector('img');
const shows = () => picture()?.getAttribute('src') ?? null;

describe('which picture stands on the line', () => {
  test('without a chosen one, the painting of its size, for every size there is', () => {
    for (const tier of TIER_STOCK_LADDER) {
      shelf(save({ tier }));
      expect(shows(), tier).toBe(tierStockImage(tier));
      expect(picture().getAttribute('alt'), 'a painting shows a size, not this place').toBe('');
      cleanup();
    }
  });

  test('with one its maker chose for sharing, that one, with the maker\'s own words; a blank counts as none', () => {
    shelf(shared());
    expect(shows()).toBe(COVER);
    expect(picture().getAttribute('alt')).toBe('The harbour at dusk');
    cleanup();
    shelf(shared({ gallery_image_url: '  ' }));
    expect(shows()).toBe(tierStockImage('town'));
    expect(picture().getAttribute('alt'), 'the words belong to the picture that is not there').toBe('');
  });

  test('the same picture as the Gallery\'s card of the same settlement, chosen or not', () => {
    for (const s of [shared(), save(), save({ tier: 'metropolis' })]) {
      shelf(s);
      const here = shows();
      cleanup();
      const { container } = render(<GalleryListCard item={{ id: 'g', slug: 'zq', name: s.name, tier: s.tier, imageUrl: s.gallery_image_url || '', imageAlt: '' }} onOpen={() => {}} onVote={() => {}} />);
      expect(here).toBeTruthy();
      expect(container.querySelector('.sg-plate img').getAttribute('src'), s.tier).toBe(here);
      cleanup();
    }
  });
});

describe('how it stands there', () => {
  for (const [face, width] of [['desk', 1440], ['desk', 700], ['phone', 390]]) {
    test(`at ${width}: a fixed place, loaded late, in the kit's plate`, () => {
      M.width = width;
      shelf(shared());
      const img = picture();
      const place = PICTURE[face];
      expect([img.getAttribute('width'), img.getAttribute('height'), img.style.width, img.style.height])
        .toEqual([String(place.width), String(place.height), `${place.width}px`, `${place.height}px`]);
      expect(img.getAttribute('loading')).toBe('lazy');
      expect(img.style.objectFit).toBe('cover');
      expect(img.closest('.sg-plate')).toBeTruthy();
    });
  }
  test('twice as wide as high over a phone\'s width, as the paintings are', () => {
    expect(PICTURE.desk.width).toBe(PICTURE.desk.height * 2);
  });

  test('it opens the dossier with the mouse, and is no stop for the keyboard', () => {
    onView.mockClear();
    shelf(shared());
    fireEvent.click(picture());
    expect(onView).toHaveBeenCalledTimes(1);
    expect(picture().closest('a, button, [tabindex], [role="button"], [role="link"]')).toBeNull();
  });
});

describe('a picture that cannot be loaded', () => {
  test('a chosen one gives way to the painting, the painting to the drawn sign: never a broken mark; another cover is tried', () => {
    shelf(shared());
    fireEvent.error(picture());
    expect(shows()).toBe(tierStockImage('town'));
    expect(picture().getAttribute('alt')).toBe('');
    fireEvent.error(picture());
    expect(picture()).toBeNull();
    const sign = line().querySelector('.lib-nopicture');
    expect(sign.querySelector('svg')).toBeTruthy();
    expect(sign.getAttribute('aria-hidden')).toBe('true');
    expect([sign.style.width, sign.style.height], 'the same place').toEqual([`${PICTURE.desk.width}px`, `${PICTURE.desk.height}px`]);
    act(() => { useStore.getState().updateSavedSettlement('zq-1', { gallery_image_url: OTHER }); });
    expect(shows()).toBe(OTHER);
  });

  test('the drawn sign stands only where there is no picture', () => {
    shelf(save());
    expect(line().querySelector('.lib-nopicture')).toBeNull();
    cleanup();
    shelf(save({ tier: null, settlement: { ...save().settlement, tier: null } }));
    expect(picture()).toBeNull();
    expect(line().querySelector('.lib-nopicture svg')).toBeTruthy();
  });
});

describe('it follows what its maker does, at once', () => {
  /** The share form of the same row beside the lines: what it writes, the line reads. */
  function Form() {
    const row = useStore((s) => s.savedSettlements[0]);
    return <InRail><MakerSharing saveId={row.id} save={row} settlement={row.settlement} auth={{ user: { id: 'u1' }, tier: 'premium' }} /></InRail>;
  }
  const both = async (row) => {
    useStore.setState({ savedSettlements: [row] });
    await act(async () => { render(<><Shelf /><Form /></>); });
  };
  const click = async (el) => { await act(async () => { fireEvent.click(el); }); };

  test('another cover on the share form, then none', async () => {
    await both(shared());
    expect(shows()).toBe(COVER);
    await click(screen.getByRole('button', { name: 'zq another cover' }));
    expect(shows()).toBe(OTHER);
    await click(screen.getByRole('button', { name: 'zq no cover' }));
    expect(shows()).toBe(tierStockImage('town'));
  });

  test('the first cover of a settlement that had none', async () => {
    await both(save());
    expect(shows()).toBe(tierStockImage('town'));
    await click(screen.getByRole('button', { name: 'zq another cover' }));
    expect(shows()).toBe(OTHER);
  });

  test('the end of the share, whose cover leaves with it', async () => {
    await both(shared());
    await click(pressOf(SHARING.stop));
    expect(shows(), 'the question changes nothing yet').toBe(COVER);
    await click(screen.getAllByRole('button').filter((b) => b.textContent.trim() === SHARING.stop).at(-1));
    expect(shows()).toBe(tierStockImage('town'));
  });

  test('the end of the share pressed on a frozen line itself', async () => {
    useStore.setState({ savedSettlements: [shared({ access_state: 'inactive_plan' })] });
    render(<Shelf />);
    expect(shows()).toBe(COVER);
    await click(screen.getByRole('button', { name: SHARE_SETTINGS.applyStop }));
    expect(shows(), 'the question changes nothing yet').toBe(COVER);
    await click(screen.getByRole('button', { name: SHARE_SETTINGS.applyStop }));
    expect(shows()).toBe(tierStockImage('town'));
  });
});
