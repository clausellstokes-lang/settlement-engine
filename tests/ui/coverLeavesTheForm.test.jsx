/** @vitest-environment jsdom */
/**
 * coverLeavesTheForm.test.jsx: AFTER "STOP SHARING" THE SHARING PAGE STOPS DRAWING THE COVER THAT LEFT (MEND 1, unit (I); the cases
 * of the file itself are tests/lib/galleryCovers.test.js's). A cover the row kept is still drawn.
 */
import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ left: true }));
vi.mock('../../src/lib/gallery.js', async (importOriginal) => ({ ...(await importOriginal()), stopSharingSettlement: vi.fn(async () => H.left) }));
vi.mock('../../src/lib/sharedPage.js', async (importOriginal) => ({ ...(await importOriginal()), fetchSharedPageStatus: vi.fn(async () => null) }));
import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import { SHARING } from '../../src/copy/sharing.js';
import { InRail, pressOf } from '../security/editTabsInRail.jsx';
import { everyRow } from '../helpers/everyRow.js';

afterEach(cleanup);
const COVER = 'https://zq.example/storage/v1/object/public/gallery-images/u1/a.jpg';

describe('the cover on the Sharing page after the share is ended', () => {
  test('every row: %s', () => everyRow([['the cover left with the share', true, 0], ['the row kept it', false, 1]], async (_n, left, drawn) => {
    H.left = left;
    const covers = () => document.querySelectorAll(`img[src="${COVER}"]`).length;
    await act(async () => { render(<InRail><MakerSharing saveId="zq-save" save={{ id: 'zq-save', gallery_share_dm: false, is_public: true, public_slug: 'zq', gallery_image_url: COVER }}
      settlement={{ name: 'Zq Town', tier: 'town', config: {} }} auth={{ user: { id: 'u1' }, tier: 'premium' }} /></InRail>); });
    expect(covers()).toBe(1);
    await act(async () => { fireEvent.click(pressOf(SHARING.stop)); });
    const yes = screen.getAllByRole('button').filter((b) => b.textContent.trim() === SHARING.stop).at(-1);
    await act(async () => { fireEvent.click(yes); });
    expect(covers()).toBe(drawn);
  }, cleanup));
});
