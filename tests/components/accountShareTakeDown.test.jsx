/** @vitest-environment jsdom */
/**
 * accountShareTakeDown.test.jsx — the Account page's take-down for a person's shared
 * maps (src/components/account/AccountShareTakeDown.jsx; the owner's word of
 * 2026-12-06: "And yes to the account page").
 *
 * Each party link the person holds is listed by its title with one control, "Rotate
 * link", which calls rotateMapUnlistedSlug with that map's id and nothing else; nothing
 * is rendered when the person has none; a failed call says so and changes nothing else
 * on the page. The section mounts it beside the bulk delete, and it imports nothing of
 * the closed features.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ACCOUNT_SHARES as copy } from '../../src/copy/accountShares.js';

const H = vi.hoisted(() => ({
  fetchMyUnlistedMaps: null,
  rotateMapUnlistedSlug: null,
  others: {},
}));

vi.mock('../../src/lib/galleryUnlisted.js', () => {
  const others = {};
  for (const name of [
    'shareMapUnlisted', 'fetchUnlistedMap', 'fetchUnlistedCampaign', 'shareSettlementUnlisted',
    'rotateSettlementUnlistedSlug', 'revokeSettlementUnlisted', 'fetchMyUnlistedDossiers',
  ]) others[name] = vi.fn();
  H.others = others;
  return {
    ...others,
    fetchMyUnlistedMaps: (...args) => H.fetchMyUnlistedMaps(...args),
    rotateMapUnlistedSlug: (...args) => H.rotateMapUnlistedSlug(...args),
  };
});

import AccountShareTakeDown from '../../src/components/account/AccountShareTakeDown.jsx';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const TWO = [
  { id: 'm-1', slug: 'secret-one', name: 'The Ashen March', shareKind: 'map_with_campaign', unlisted: true },
  { id: 'm-2', slug: 'secret-two', name: 'Saltreach', shareKind: 'map', unlisted: true },
];

beforeEach(() => {
  H.fetchMyUnlistedMaps = vi.fn(() => Promise.resolve(TWO));
  H.rotateMapUnlistedSlug = vi.fn(() => Promise.resolve('fresh-slug'));
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('the take-down on the Account page', () => {
  test('lists each party link by its title, with one control each, and shows no link', async () => {
    const { container } = render(<AccountShareTakeDown userId="u1" />);
    await screen.findByText('The Ashen March');
    expect(screen.getByText('Saltreach')).toBeTruthy();
    expect(screen.getByText(copy.heading)).toBeTruthy();
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual([
      `${copy.rotate}: The Ashen March`, `${copy.rotate}: Saltreach`,
    ]);
    expect(buttons.map((b) => b.textContent)).toEqual([copy.rotate, copy.rotate]);
    expect(container.textContent).not.toMatch(/secret-one|secret-two/);
    expect(container.querySelectorAll('a, input, form').length).toBe(0);
    expect(H.fetchMyUnlistedMaps).toHaveBeenCalledTimes(1);
    expect(H.fetchMyUnlistedMaps).toHaveBeenCalledWith();
  });

  test("the control rotates that map's link, by its id, and calls nothing else", async () => {
    render(<AccountShareTakeDown userId="u1" />);
    fireEvent.click(await screen.findByRole('button', { name: `${copy.rotate}: Saltreach` }));
    await screen.findByRole('status');
    expect(H.rotateMapUnlistedSlug).toHaveBeenCalledTimes(1);
    expect(H.rotateMapUnlistedSlug).toHaveBeenCalledWith('m-2');
    expect(screen.getByRole('status').textContent).toBe(copy.rotated);
    for (const fn of Object.values(H.others)) expect(fn).not.toHaveBeenCalled();
    // The list stands: both titles, both controls.
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(screen.queryByText('fresh-slug')).toBeNull();
  });

  test('renders nothing when the person has no party link, and reads nothing without a person', async () => {
    H.fetchMyUnlistedMaps = vi.fn(() => Promise.resolve([]));
    const { container, rerender } = render(<AccountShareTakeDown userId="u1" />);
    await waitFor(() => expect(H.fetchMyUnlistedMaps).toHaveBeenCalledTimes(1));
    expect(container.innerHTML).toBe('');
    H.fetchMyUnlistedMaps = vi.fn(() => Promise.resolve(TWO));
    rerender(<AccountShareTakeDown userId={null} />);
    expect(container.innerHTML).toBe('');
    expect(H.fetchMyUnlistedMaps).not.toHaveBeenCalled();
  });

  test("a person's list is gone the moment no one is signed in", async () => {
    const { container, rerender } = render(<AccountShareTakeDown userId="u1" />);
    await screen.findByText('The Ashen March');
    rerender(<AccountShareTakeDown userId={null} />);
    expect(container.innerHTML).toBe('');
  });

  test('a failed call says so and changes nothing else on the page', async () => {
    H.rotateMapUnlistedSlug = vi.fn(() => Promise.reject(new Error('server words')));
    const { container } = render(<AccountShareTakeDown userId="u1" />);
    await screen.findByText('The Ashen March');
    const before = container.querySelector('ul').innerHTML;
    fireEvent.click(screen.getByRole('button', { name: `${copy.rotate}: The Ashen March` }));
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe(copy.rotateFailed);
    expect(container.textContent).not.toContain('server words');
    expect(screen.queryByRole('status')).toBeNull();
    alert.remove();
    expect(container.querySelector('ul').innerHTML).toBe(before);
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
      '../../copy/accountShares.js', '../../design/proseScale.js', '../../hooks/useIsMobile.js',
      '../../lib/galleryUnlisted.js', '../primitives/Button.jsx', '../theme.js', 'react',
    ]);
    expect(src).not.toMatch(/underDevelopment|WorldMap|components\/map\/|CustomContent|GalleryMaps|GalleryCampaigns|Campaign[A-Z]|MapShare/);
  });
});
