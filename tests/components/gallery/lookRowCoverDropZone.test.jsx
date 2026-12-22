/**
 * @vitest-environment jsdom
 *
 * LOOK 1, row L3, STRUCK BY THE OWNER (about 15:25 UTC on 2026-12-21: "The cover image upload box can remain a box. It's
 * one of the things that has to remain. Recognizable"). The chair's named re-aim (LOOK 2): the cover picture's empty drop
 * zone is the box again, as on join 27: its dashed line (1.5px, BORDER; GOLD while a file is dragged over), its fill
 * (CARD; CARD_ALT while dragged over), its words in INK bold and the notes' ink; no blot. It still opens the picker.
 */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { BORDER, CARD, CARD_ALT, GOLD, INK } from '../../../src/components/theme.js';

vi.mock('../../../src/lib/imageUpload.js', () => ({ uploadImage: vi.fn(), deleteImage: vi.fn() }));
vi.mock('../../../src/components/gallery/ImageCropper.jsx', () => ({ default: () => null }));

afterEach(cleanup);

const zoneOf = (c) => [...c.querySelectorAll('[role="button"]')].find((d) => /Choose an image/.test(d.textContent));
/** The value as the page's style holds it (jsdom normalises colours), for a side by side with the zone's own. */
const as = (prop, value) => { const d = document.createElement('div'); d.style[prop] = value; return d.style[prop]; };

describe('the cover picture\'s drop zone (L3 struck: the box)', () => {
  it('is the box: the dashed line, the fill, the words\' colours; dragged over, the gold line and the second fill', async () => {
    const CoverImageField = (await import('../../../src/components/gallery/CoverImageField.jsx')).default;
    const { container } = render(<CoverImageField value="" onChange={() => {}} ownerId="u" settlementId="s" />);
    const zone = zoneOf(container);
    expect(zone, 'anchored: the empty zone is drawn').toBeTruthy();
    expect(zone.classList.contains('sf-blot')).toBe(false);
    expect(zone.style.getPropertyValue('--blot-ink')).toBe('');
    expect(zone.style.getPropertyValue('--blot-words')).toBe('');
    expect(zone.style.borderStyle).toBe('dashed');
    expect(zone.style.border).toBe(as('border', `1.5px dashed ${BORDER}`));
    expect(zone.style.background).toBe(as('background', CARD));
    const [head, note] = zone.querySelectorAll('span');
    expect(head.style.color).toBe(as('color', INK));
    expect(head.style.fontWeight).toBe('800');
    expect(note.style.color).toBe('var(--oc-ink-secondary)'); // RE-AIMED (NEW WORDS 4, row 232): the page's other notes' ink
    fireEvent.dragOver(zone);
    expect(zone.style.border).toBe(as('border', `1.5px dashed ${GOLD}`));
    expect(zone.style.background).toBe(as('background', CARD_ALT));
  });

  it('still opens the picker', async () => {
    const CoverImageField = (await import('../../../src/components/gallery/CoverImageField.jsx')).default;
    const { container } = render(<CoverImageField value="" onChange={() => {}} ownerId="u" settlementId="s" />);
    const input = container.querySelector('input[type="file"]');
    const click = vi.spyOn(input, 'click');
    fireEvent.click(zoneOf(container));
    expect(click).toHaveBeenCalled();
  });
});
