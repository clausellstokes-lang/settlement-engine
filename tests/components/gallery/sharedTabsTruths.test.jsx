/** @vitest-environment jsdom */
/**
 * THE GALLERY'S MAPS AND CAMPAIGNS TABS SAY WHAT IS SO (NEW WORDS 3, the second pass's rows 156 to 158, 161 to 168, 172, 173, 177, 180, 191 to
 * 194): a failed read is no empty list and prints none of the server's words; a list with more to come prints no count and brings the
 * rest; a lost connection is not a thing taken away; a shared world's ties, contests and settings are printed, not kept in a hover.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

const H = vi.hoisted(() => ({ list: vi.fn(), one: vi.fn(), state: { auth: { tier: 'premium', user: { id: 'u' } }, importGalleryMap: vi.fn(), importGalleryMapWithCampaign: vi.fn(), setActiveCampaign: vi.fn() } }));
vi.mock('../../../src/lib/gallery.js', () => ({ fetchGalleryMaps: H.list, fetchGalleryMap: H.one, GALLERY_SORT_OPTIONS: [] }));
vi.mock('../../../src/store/index.js', () => ({ useStore: (selector) => selector(H.state) }));

const { default: GalleryMaps } = await import('../../../src/components/gallery/GalleryMaps.jsx');
const { default: GalleryCampaigns } = await import('../../../src/components/gallery/GalleryCampaigns.jsx');
const { default: CampaignStatePanel } = await import('../../../src/components/gallery/CampaignStatePanel.jsx');
const { suggestedTagsForCampaign } = await import('../../../src/components/gallery/galleryMapsUtils.js');

const share = (n, over = {}) => ({ slug: `s-${n}`, name: `Share ${n}`, tags: [], member_count: 1, ...over });
const many = (from, n) => Array.from({ length: n }, (_, i) => share(from + i));
const TABS = [['map', GalleryMaps, 'View'], ['campaign', GalleryCampaigns, 'View']];

beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { cleanup(); vi.resetAllMocks(); vi.restoreAllMocks(); });

describe.each(TABS)('the %s list', (noun, Tab, view) => {
  test('a failed read says so, counts nothing and prints none of the server\'s words', async () => {
    H.list.mockRejectedValue(new Error('relation "saved_maps" does not exist'));
    render(<Tab />);
    expect((await screen.findByRole('alert')).textContent).toBe(`The shared ${noun}s did not load. Reload the page.`);
    expect(screen.getByRole('status').textContent).toBe('');
    expect(screen.queryByText(/No shared|saved_maps/)).toBeNull();
  });

  test('a full page prints no count and "Show more" brings the rest; a page that failed is asked for again', async () => {
    H.list.mockResolvedValueOnce({ items: many(0, 36) }).mockRejectedValueOnce(new Error('raw')).mockResolvedValueOnce({ items: many(36, 2) });
    render(<Tab />);
    fireEvent.click(await screen.findByRole('button', { name: 'Show more' }));
    expect(screen.queryByText(/36 shared/)).toBeNull();
    const line = await screen.findByRole('alert');
    expect(line.closest('.gx-more')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(await screen.findByText('Share 37')).toBeTruthy();
    expect(H.list.mock.calls.map(([q]) => q.page)).toEqual([0, 1, 1]);
    expect(screen.getByRole('status').textContent).toBe(`38 shared ${noun}s`);
    expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();
  });

  test('View and Import each name their own listing; a lost connection is not a thing taken away', async () => {
    H.list.mockResolvedValue({ items: [share(1)] });
    H.one.mockRejectedValueOnce(new Error('raw')).mockResolvedValueOnce(null);
    render(<Tab />);
    expect(await screen.findByRole('button', { name: 'Import Share 1' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: `${view} Share 1` }));
    expect(screen.getByText(`Opening the ${noun}\u2026`)).toBeTruthy();
    expect((await screen.findByRole('alert')).textContent).toBe(`This ${noun} did not load. Go back to ${noun}s and open it again.`);
    fireEvent.click(screen.getByRole('button', { name: `Back to ${noun}s` }));
    fireEvent.click(await screen.findByRole('button', { name: `${view} Share 1` }));
    expect(await screen.findByText(`This ${noun} is no longer available.`)).toBeTruthy();
  });

  test('an import that failed is told under its own listing', async () => {
    H.list.mockResolvedValue({ items: [share(1), share(2)] });
    H.state.importGalleryMap.mockRejectedValue(new Error('')); H.state.importGalleryMapWithCampaign.mockRejectedValue(new Error(''));
    render(<Tab />);
    fireEvent.click(await screen.findByRole('button', { name: 'Import Share 2' }));
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe(`The ${noun} was not imported. Try again.`);
    expect(within(alert.closest('li')).getByText('Share 2')).toBeTruthy();
  });
});

describe('a campaign\'s listing', () => {
  test('its facts, one settlement as one, its world\'s age in words, and its stored tags without the program\'s hyphens', async () => {
    H.list.mockResolvedValue({ items: [share(1, { author_name: 'Ash', world_age: 'years-past', tags: ['hamlet-cluster', 'small-realm', 'thorp-to-city', 'uniform', 'sea-side'] })] });
    const { container } = render(<GalleryCampaigns />);
    await screen.findByText('Share 1');
    expect(container.querySelector('.sg-card-meta').textContent).toBe('by Ash \u00B7 World age: several years \u00B7 1 settlement');
    expect(container.querySelector('p.gx-line').textContent).toBe('Sea-side \u00B7 Small realm \u00B7 Thorpe to city'); // A to Z (LISTS 196)
  });
  test('the tags the site writes carry no hyphen, no "thorp" and nothing that says nothing', () => {
    const of = (tiers) => suggestedTagsForCampaign({}, tiers.map((tier, i) => ({ id: i, tier, settlement: { config: {} } })));
    expect(of(['town', 'town', 'town'])).toEqual(['peaceful']);
    expect(of(['thorp', 'town', 'city', 'town'])).toEqual(['small realm', 'peaceful', 'thorpe to city']);
  });
});

describe('a shared world\'s page prints what its hover notes held', () => {
  const snapshot = {
    dashboard: { simulationRules: { propagationMode: 'first_order', intensity: 'normal', migrationMode: 'roll' } },
    chronicle: [{ tick: 1, headlines: [{ summary: 'x' }] }],
    pantheon: [{ deityId: 'a', name: 'Tide', tier: 'major', seats: 2, wins: 3, losses: 1 }, { deityId: 'b', name: 'Ash', tier: 'cult', seats: 1, wins: 0, losses: 0 }],
    warNetwork: {
      sieges: [], tradeWars: [{ prizeId: 'p', buyerId: '1', buyerName: 'Bram', winnerId: '2', winnerName: 'Ashford', commodityLabel: 'Grain' }],
      channels: [{ id: 'c', type: 'trade_dependency', from: '1', to: '2' }],
    },
  };
  test('the ties, the trade won, the settings with their labels, the faiths and an event with no name', () => {
    const { container } = render(<CampaignStatePanel snapshot={snapshot} sections={['dashboard', 'chronicle', 'pantheon', 'warNetwork']} />);
    const text = container.textContent;
    for (const words of ['Grain: Ashford won Bram\u2019s trade', 'Trade dependency: Bram to Ashford', 'How far events spread: nearest neighbours',
      'How eventful the realm is: normal', 'Where people go: left to chance', 'Major faiths (1)', 'Cults (1)', '2 settlements \u00B7 3 contests won, 1 lost',
      '1 settlement \u00B7 0 contests won, 0 lost', 'Unnamed event']) expect(text).toContain(words);
  });
});
