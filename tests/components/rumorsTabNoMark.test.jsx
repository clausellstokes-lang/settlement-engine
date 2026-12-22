/** @vitest-environment jsdom */
/**
 * tests/components/rumorsTabNoMark.test.jsx: NO "Under development" ON THE RUMOURS TAB (the owner's words of 2026-12-21,
 * letter for letter: "Remove under development from rumors tab"; LIFT 2, unit U).
 *
 * Guaranteed: while the Realm's door is closed the Rumours tab draws no mark of the door registry and no teaser that held
 * it (no empty box, no gap), on the maker's own page and on a reader's two faces, at a desk's width and at a phone's. With no
 * rumour the tab shows "No rumours at present." alone. When the Realm's door reopens the launch pill is drawn as before.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ phone: false, realmOpen: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => H.phone }));
vi.mock('../../src/lib/underDevelopment.js', async (orig) => {
  const real = /** @type {any} */ (await orig());
  return { ...real, doorClosed: (/** @type {string} */ name) => (H.realmOpen && name === real.DOOR.REALM ? false : real.doorClosed(name)) };
});
const { default: RumorsTab } = await import('../../src/components/new/tabs/RumorsTab.jsx');

const MARK = 'Under development';
const LINE = 'No rumours at present.';
const EMPTY = { id: 'r-0', name: 'Ashby', tier: 'town' };
/** @type {any} */ let town;
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} });
}, 120_000);
afterEach(() => { cleanup(); H.phone = false; H.realmOpen = false; });

const FACES = /** @type {const} */ ([['the maker\'s own page', {}], ['the player view', { playerView: true }], ['the shared page', { publicDossier: true }]]);

describe('the Rumours tab draws no mark while the Realm is closed', () => {
  for (const phone of [false, true]) {
    for (const [name, face] of FACES) {
      test(`${name}, ${phone ? 'at a phone\'s width' : 'at a desk\'s width'}: no mark, no teaser`, () => {
        H.phone = phone;
        for (const settlement of [town, EMPTY]) {
          const { container } = render(<RumorsTab settlement={settlement} saveId="r-1" {...face} />);
          expect(container.querySelector('[data-under-development-mark]')).toBe(null);
          expect(screen.queryByTestId('rumors-teaser')).toBe(null);
          expect(container.textContent.trim().length).toBeGreaterThan(0);
          expect(container.textContent).not.toContain(MARK); // anchored: the same tab is found to draw words on the line above
          cleanup();
        }
      });
    }
  }
  for (const [name, face] of FACES) {
    test(`${name}: with no rumour, the line alone`, () => {
      const { container } = render(<RumorsTab settlement={EMPTY} saveId="r-0" {...face} />);
      const tab = screen.getByTestId('rumors-tab');
      expect(tab.children).toHaveLength(1);
      expect(container.textContent).toBe(LINE);
    });
  }
});

describe('when the Realm\'s door reopens', () => {
  test('the launch pill is drawn as before, and no mark', () => {
    H.realmOpen = true;
    const { container } = render(<RumorsTab settlement={EMPTY} saveId="r-0" publicDossier />);
    const teaser = screen.getByTestId('rumors-teaser');
    expect(teaser.firstElementChild?.tagName).not.toBe('P');
    expect(teaser.textContent?.length).toBeGreaterThan(0);
    expect(container.querySelector('[data-under-development-mark]')).toBe(null);
  });
});
