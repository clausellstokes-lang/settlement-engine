/**
 * @vitest-environment jsdom
 *
 * LOOK 1, row L3 (the census's owner sheet: the cover picture's drop zone on Sharing, a dashed line and a pale fill): the
 * empty zone is drawn as the house's blot (the sepia ink of a secondary action), its line and its fill off; its words
 * take the blot's own colour; while a file is dragged over it the ink deepens a step. It still opens the picker.
 */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../../src/lib/imageUpload.js', () => ({ uploadImage: vi.fn(), deleteImage: vi.fn() }));
vi.mock('../../../src/components/gallery/ImageCropper.jsx', () => ({ default: () => null }));

afterEach(cleanup);

const zoneOf = (c) => [...c.querySelectorAll('[role="button"]')].find((d) => /Choose an image/.test(d.textContent));

describe('the cover picture\'s drop zone (L3)', () => {
  it('is a blot: the sepia ink, no line, no fill', async () => {
    const CoverImageField = (await import('../../../src/components/gallery/CoverImageField.jsx')).default;
    const { container } = render(<CoverImageField value="" onChange={() => {}} ownerId="u" settlementId="s" />);
    const zone = zoneOf(container);
    expect(zone, 'anchored: the empty zone is drawn').toBeTruthy();
    expect(zone.classList.contains('sf-blot')).toBe(true);
    expect(zone.style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotsepia)');
    expect(zone.style.getPropertyValue('--blot-words')).toBe('var(--oc-btn-blotsepiaink)');
    expect(zone.style.borderStyle).not.toBe('dashed');
    expect(zone.style.border).toBe('1px solid var(--blot-line, transparent)');
    expect(zone.style.background).toBe('var(--blot-fill, transparent)');
    for (const s of zone.querySelectorAll('span')) expect(s.style.color).toBe('inherit');
    fireEvent.dragOver(zone);
    expect(zone.style.getPropertyValue('--blot-ink')).toBe('color-mix(in srgb, var(--oc-btn-blotsepia), #1c1409 8%)');
  });
});
