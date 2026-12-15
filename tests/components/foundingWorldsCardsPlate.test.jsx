/** @vitest-environment jsdom */
/**
 * foundingWorldsCardsPlate.test.jsx: THE SAMPLE TOWNS' PICTURE KEEPS THE OLD STRIP'S SHAPE (the seventeenth chair,
 * 2026-12-08 22:40 UTC: "the accepted sample's strip, not a square"). In the new cards
 * (generate/FoundingWorldsCards.jsx) every picture is the card's full width at the height the old component gives
 * it (generate/FoundingWorlds.jsx's SAMPLE_PLATE_IMAGE_H, READ FROM ITS SOURCE here, never typed), cropped by
 * cover, at desk width and on a phone; so the landing's reserve (SAMPLE_PLATE_H) holds when the landing mounts them.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const phone = vi.hoisted(() => ({ on: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => phone.on, getIsMobile: () => phone.on }));
const storeState = { generateSettlement: vi.fn(), updateConfig: vi.fn(), auth: { user: null }, lastRefusal: null, clearRefusal: vi.fn() };
vi.mock('../../src/store/index.js', () => ({ useStore: (sel) => sel(storeState) }));

import FoundingWorldsCards from '../../src/components/generate/FoundingWorldsCards.jsx';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';

const OLD = readFileSync(join(process.cwd(), 'src/components/generate/FoundingWorlds.jsx'), 'utf8');
const OLD_H = Number(OLD.match(/const SAMPLE_PLATE_IMAGE_H = (\d+);/)?.[1]);

afterEach(() => { cleanup(); phone.on = false; });

describe('the new cards\' picture is the old strip: full width, the old height, cropped by cover', () => {
  test('the old component still names its height', () => {
    expect(Number.isFinite(OLD_H) && OLD_H > 0, 'FoundingWorlds.jsx no longer declares SAMPLE_PLATE_IMAGE_H').toBe(true);
  });
  for (const [label, on] of [['1440', false], ['390', true]]) {
    test(`at ${label}: every picture's height is the old component's ${'constant'}, its width the card's, cover`, () => {
      phone.on = on;
      const { container } = render(<FoundingWorldsCards onNavigate={() => {}} />);
      const imgs = [...container.querySelectorAll('article img')];
      expect(imgs).toHaveLength(SAMPLE_SETTLEMENTS.length);
      for (const img of imgs) {
        const cs = getComputedStyle(img);
        expect(cs.height).toBe(`${OLD_H}px`);
        expect(cs.width).toBe('100%');
        expect(cs.objectFit).toBe('cover');
        expect(cs.aspectRatio || '').not.toBe('1 / 1');
      }
    });
  }
});
