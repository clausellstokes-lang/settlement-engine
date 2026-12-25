/** @vitest-environment jsdom */
/**
 * accountShareTakeDown.test.jsx — the Account page's take-down for a person's shared maps
 * and campaigns (src/components/account/AccountShareTakeDown.jsx; the owner's word of
 * 2026-12-06: "And yes to the account page").
 *
 * GUARANTEED: every map and campaign of the person's that is shared — listed in the gallery,
 * shared by a party link, or both — is listed by its title with its kind and its state, and
 * each share has ONE control that ends it; no link, slug or address is shown. Each act is
 * confirmed in place first: no call is made before the confirmation and Cancel makes none.
 * "Remove from the gallery" calls unshareMap with the map's id and nothing else; "End link"
 * calls revokeMapUnlisted with the map's id and nothing else. A failure keeps the row and
 * says so in fixed words; the done line is said in a polite live region. A list that cannot
 * be read says so with "Try again". Nothing renders with no person or nothing shared. The
 * section mounts it beside the bulk delete; it imports nothing of the closed features and
 * renders the same with every door open or closed.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import {
  ACCOUNT_SHARES as copy, controlLabel, endQuestion, removeQuestion,
} from '../../src/copy/accountShares.js';
import { DOOR } from '../../src/lib/underDevelopment.js';

const H = vi.hoisted(() => ({
  fetchMyListedMaps: null,
  fetchMyUnlistedMaps: null,
  revokeMapUnlisted: null,
  unshareMap: null,
  others: {},
  doorsOpen: false,
}));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  const opened = openDoors(actual);
  return { ...actual, doorClosed: (name) => (H.doorsOpen ? opened.doorClosed(name) : actual.doorClosed(name)) };
});

vi.mock('../../src/lib/galleryUnlisted.js', () => {
  const others = {};
  for (const name of [
    'shareMapUnlisted', 'rotateMapUnlistedSlug', 'fetchUnlistedMap', 'fetchUnlistedCampaign',
    'shareSettlementUnlisted', 'rotateSettlementUnlistedSlug', 'revokeSettlementUnlisted',
    'fetchMyUnlistedDossiers',
  ]) others[name] = vi.fn();
  Object.assign(H.others, others);
  return {
    ...others,
    fetchMyListedMaps: (...args) => H.fetchMyListedMaps(...args),
    fetchMyUnlistedMaps: (...args) => H.fetchMyUnlistedMaps(...args),
    revokeMapUnlisted: (...args) => H.revokeMapUnlisted(...args),
  };
});

vi.mock('../../src/lib/gallery.js', () => {
  const others = {};
  for (const name of ['shareMap', 'updateMapGalleryMetadata', 'fetchCampaignGalleryFields', 'publishToGallery', 'unpublishFromGallery']) {
    others[name] = vi.fn();
  }
  Object.assign(H.others, others);
  return { ...others, unshareMap: (...args) => H.unshareMap(...args) };
});

import AccountShareTakeDown from '../../src/components/account/AccountShareTakeDown.jsx';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const LISTED = [
  { id: 'm-1', name: 'The Ashen March', shareKind: 'map_with_campaign', publishedAt: '2026-12-01' },
  { id: 'm-3', name: 'Both Ways', shareKind: 'map', publishedAt: '2026-11-30' },
];
const LINKED = [
  { id: 'm-2', slug: 'secret-two', name: 'Saltreach', shareKind: 'map', unlisted: true },
  { id: 'm-3', slug: 'secret-three', name: 'Both Ways', shareKind: 'map', unlisted: true },
  { id: 'm-4', slug: 'secret-four', name: '', shareKind: 'map_with_campaign', unlisted: true },
];

const row = (id) => document.querySelector(`[data-share-row="${id}"]`);
const calls = () => [
  H.unshareMap.mock.calls.length, H.revokeMapUnlisted.mock.calls.length,
  ...Object.values(H.others).map((fn) => fn.mock.calls.length),
];

beforeEach(() => {
  H.doorsOpen = false;
  H.fetchMyListedMaps = vi.fn(() => Promise.resolve(LISTED));
  H.fetchMyUnlistedMaps = vi.fn(() => Promise.resolve(LINKED));
  H.revokeMapUnlisted = vi.fn(() => Promise.resolve());
  H.unshareMap = vi.fn(() => Promise.resolve());
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('the take-down on the Account page', () => {
  test('lists every shared map and campaign by its title, kind and state, one control per share, and shows no link', async () => {
    const { container } = render(<AccountShareTakeDown userId="u1" />);
    await screen.findByText('The Ashen March');
    expect(screen.getByText(copy.heading)).toBeTruthy();
    expect([...container.querySelectorAll('[data-share-row]')].map((li) => li.getAttribute('data-share-row')))
      .toEqual(['m-1', 'm-3', 'm-2', 'm-4']);
    expect(row('m-1').textContent).toBe(`The Ashen March${copy.kindCampaign}${copy.stateListed}${copy.removeControl}`);
    expect(row('m-2').textContent).toBe(`Saltreach${copy.kindMap}${copy.stateLinked}${copy.endControl}`);
    expect(row('m-3').textContent).toBe(
      `Both Ways${copy.kindMap}${copy.stateListed}${copy.removeControl}${copy.stateLinked}${copy.endControl}`,
    );
    expect(row('m-4').textContent).toBe(`${copy.untitled}${copy.kindCampaign}${copy.stateLinked}${copy.endControl}`);
    expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual([
      controlLabel(copy.removeControl, 'The Ashen March'),
      controlLabel(copy.removeControl, 'Both Ways'), controlLabel(copy.endControl, 'Both Ways'),
      controlLabel(copy.endControl, 'Saltreach'),
      controlLabel(copy.endControl, copy.untitled),
    ]);
    // anchored: the same text was just read to hold every title, kind, state and control above
    expect(container.textContent).not.toMatch(/secret-|https?:|\/share\/|\/gallery\//);
    expect(container.querySelectorAll('a, input, form').length).toBe(0);
    expect(H.fetchMyListedMaps).toHaveBeenCalledTimes(1);
    expect(H.fetchMyListedMaps).toHaveBeenCalledWith('u1');
    expect(H.fetchMyUnlistedMaps).toHaveBeenCalledTimes(1);
    expect(H.fetchMyUnlistedMaps).toHaveBeenCalledWith({ throwOnError: true });
    expect(calls().every((n) => n === 0)).toBe(true);
  });

  test('a control opens its confirmation in place and calls nothing; Cancel calls nothing and puts the control back', async () => {
    render(<AccountShareTakeDown userId="u1" />);
    fireEvent.click(await screen.findByRole('button', { name: controlLabel(copy.removeControl, 'The Ashen March') }));
    const panel = within(row('m-1'));
    expect(panel.getByText(removeQuestion('The Ashen March'))).toBeTruthy();
    expect(panel.getByText(copy.confirmNote)).toBeTruthy();
    expect(panel.getAllByRole('button').map((b) => b.textContent)).toEqual([copy.removeConfirm, copy.cancel]);
    expect(document.activeElement.textContent).toBe(copy.cancel);
    expect(calls().every((n) => n === 0)).toBe(true);
    fireEvent.click(panel.getByRole('button', { name: copy.cancel }));
    expect(row('m-1').textContent).toBe(`The Ashen March${copy.kindCampaign}${copy.stateListed}${copy.removeControl}`);
    fireEvent.click(screen.getByRole('button', { name: controlLabel(copy.endControl, 'Saltreach') }));
    expect(within(row('m-2')).getByText(endQuestion('Saltreach'))).toBeTruthy();
    expect(within(row('m-2')).getAllByRole('button').map((b) => b.textContent)).toEqual([copy.endConfirm, copy.cancel]);
    fireEvent.click(within(row('m-2')).getByRole('button', { name: copy.cancel }));
    expect(calls().every((n) => n === 0)).toBe(true);
    expect(screen.getByRole('status').textContent).toBe('');
  });

  test('"Remove from the gallery", confirmed, calls unshareMap with the id alone and nothing else, and says so once done', async () => {
    render(<AccountShareTakeDown userId="u1" />);
    fireEvent.click(await screen.findByRole('button', { name: controlLabel(copy.removeControl, 'The Ashen March') }));
    fireEvent.click(within(row('m-1')).getByRole('button', { name: copy.removeConfirm }));
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe(copy.removed));
    expect(screen.getByRole('status').getAttribute('aria-live')).toBe('polite');
    expect(H.unshareMap.mock.calls).toEqual([['m-1']]);
    expect(H.revokeMapUnlisted).not.toHaveBeenCalled();
    for (const fn of Object.values(H.others)) expect(fn).not.toHaveBeenCalled();
    expect(row('m-1')).toBeNull();
    expect(row('m-2')).toBeTruthy();
  });

  test('"End link", confirmed, calls revokeMapUnlisted with the id alone and nothing else, and says so once done', async () => {
    render(<AccountShareTakeDown userId="u1" />);
    fireEvent.click(await screen.findByRole('button', { name: controlLabel(copy.endControl, 'Saltreach') }));
    fireEvent.click(within(row('m-2')).getByRole('button', { name: copy.endConfirm }));
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe(copy.ended));
    expect(H.revokeMapUnlisted.mock.calls).toEqual([['m-2']]);
    expect(H.unshareMap).not.toHaveBeenCalled();
    for (const fn of Object.values(H.others)) expect(fn).not.toHaveBeenCalled();
    expect(row('m-2')).toBeNull();
  });

  test('a row both listed and linked keeps its other share when one is ended', async () => {
    render(<AccountShareTakeDown userId="u1" />);
    fireEvent.click(await screen.findByRole('button', { name: controlLabel(copy.endControl, 'Both Ways') }));
    fireEvent.click(within(row('m-3')).getByRole('button', { name: copy.endConfirm }));
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe(copy.ended));
    expect(H.revokeMapUnlisted.mock.calls).toEqual([['m-3']]);
    expect(row('m-3').textContent).toBe(`Both Ways${copy.kindMap}${copy.stateListed}${copy.removeControl}`);
  });

  test('a failure keeps the row and says so in fixed words, never the server\'s', async () => {
    H.unshareMap = vi.fn(() => Promise.reject(new Error('server words one')));
    H.revokeMapUnlisted = vi.fn(() => Promise.reject(new Error('server words two')));
    const { container } = render(<AccountShareTakeDown userId="u1" />);
    fireEvent.click(await screen.findByRole('button', { name: controlLabel(copy.removeControl, 'The Ashen March') }));
    fireEvent.click(within(row('m-1')).getByRole('button', { name: copy.removeConfirm }));
    expect((await screen.findByRole('alert')).textContent).toBe(copy.removeFailed);
    expect(within(row('m-1')).getByText(removeQuestion('The Ashen March'))).toBeTruthy();
    fireEvent.click(within(row('m-1')).getByRole('button', { name: copy.cancel }));
    fireEvent.click(screen.getByRole('button', { name: controlLabel(copy.endControl, 'Saltreach') }));
    fireEvent.click(within(row('m-2')).getByRole('button', { name: copy.endConfirm }));
    expect((await screen.findByRole('alert')).textContent).toBe(copy.endFailed);
    // anchored: the same container holds the failure line and the four rows asserted beside it
    expect(container.textContent).not.toMatch(/server words/);
    expect(screen.getByRole('status').textContent).toBe('');
    expect(row('m-1')).toBeTruthy();
    expect(row('m-2')).toBeTruthy();
    expect(container.querySelectorAll('[data-share-row]')).toHaveLength(4);
  });

  test('a list that cannot be read says so, and "Try again" reads it again', async () => {
    H.fetchMyUnlistedMaps = vi.fn(() => Promise.reject(new Error('server words')));
    const { container } = render(<AccountShareTakeDown userId="u1" />);
    expect((await screen.findByRole('alert')).textContent).toBe(copy.loadFailed);
    // anchored: the same container held the load-failure line just asserted
    expect(container.textContent).not.toMatch(/server words/);
    expect(container.querySelectorAll('[data-share-row]')).toHaveLength(0);
    H.fetchMyUnlistedMaps = vi.fn(() => Promise.resolve(LINKED));
    fireEvent.click(screen.getByRole('button', { name: copy.retry }));
    await screen.findByText('Saltreach');
    expect(H.fetchMyListedMaps).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  test('renders nothing when nothing is shared, and reads nothing without a person', async () => {
    H.fetchMyListedMaps = vi.fn(() => Promise.resolve([]));
    H.fetchMyUnlistedMaps = vi.fn(() => Promise.resolve([]));
    const { container, rerender } = render(<AccountShareTakeDown userId="u1" />);
    await waitFor(() => expect(H.fetchMyUnlistedMaps).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(H.fetchMyListedMaps).toHaveBeenCalledTimes(1));
    expect(container.innerHTML).toBe('');
    H.fetchMyListedMaps = vi.fn(() => Promise.resolve(LISTED));
    H.fetchMyUnlistedMaps = vi.fn(() => Promise.resolve(LINKED));
    rerender(<AccountShareTakeDown userId={null} />);
    expect(container.innerHTML).toBe('');
    expect(H.fetchMyListedMaps).not.toHaveBeenCalled();
    expect(H.fetchMyUnlistedMaps).not.toHaveBeenCalled();
  });

  test("a person's list is gone the moment no one is signed in", async () => {
    const { container, rerender } = render(<AccountShareTakeDown userId="u1" />);
    await screen.findByText('The Ashen March');
    rerender(<AccountShareTakeDown userId={null} />);
    expect(container.innerHTML).toBe('');
  });

  test('it renders the same with every door open or closed', async () => {
    const closed = render(<AccountShareTakeDown userId="u1" />);
    await screen.findByText('The Ashen March');
    const html = closed.container.innerHTML;
    cleanup();
    H.doorsOpen = true;
    const { doorClosed } = await import('../../src/lib/underDevelopment.js');
    expect(Object.values(DOOR).some((name) => doorClosed(name))).toBe(false);
    const open = render(<AccountShareTakeDown userId="u1" />);
    await screen.findByText('The Ashen March');
    expect(open.container.innerHTML).toBe(html);
  });

  test('the section mounts it beside the bulk delete, and it imports nothing of the closed features', () => {
    const section = readFileSync(join(ROOT, 'src/components/account/AccountDataPrivacySection.jsx'), 'utf8');
    expect(section).toMatch(/import AccountShareTakeDown from '\.\/AccountShareTakeDown\.jsx';/);
    const mount = section.indexOf('<AccountShareTakeDown');
    expect(mount).toBeGreaterThan(-1);
    expect(section.indexOf('Bulk content deletion', mount)).toBeGreaterThan(mount);
    const src = readFileSync(join(ROOT, 'src/components/account/AccountShareTakeDown.jsx'), 'utf8');
    const imports = [...src.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1]).sort();
    expect(imports).toEqual([
      // ACCOUNT SHEET 1 took out the two size helpers' imports: its small print is 14 px on every width.
      // LISTS 200: the one sorting helper; it reads no feature, open or closed.
      '../../copy/accountShares.js', '../../design/organic/lookOrder.js',
      // 2026-12-25: Account's own sizes, which grow with the paper; that file reads the theme alone.
      '../../lib/galleryUnlisted.js', '../primitives/Button.jsx', '../theme.js', './accountTheme.js', 'react',
    ]);
    // The gallery's module is taken lazily, exactly once, at the person's first confirmed removal (T-4 (a)).
    expect(src.match(/import\('\.\.\/\.\.\/lib\/gallery\.js'\)/g)).toHaveLength(1);
    // anchored: the same source was just read for its one lazy import of the gallery's module
    expect(src).not.toMatch(/from\s+'\.\.\/\.\.\/lib\/gallery\.js'/);
    // anchored: the same source was just read for its exact import list above
    expect(src).not.toMatch(/underDevelopment|WorldMap|components\/map\/|CustomContent|GalleryMaps|GalleryCampaigns|Campaign[A-Z]|MapShare|rotateMapUnlistedSlug/);
  });
});
