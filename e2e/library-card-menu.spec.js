import { test, expect } from '@playwright/test';

/**
 * e2e/library-card-menu.spec.js: C8 (b), THE LIBRARY CARD'S "Actions" MENU STANDS WHOLE (the chair's ruling of 09:01 UTC on
 * 2026-12-19: "A new maker with one saved settlement cannot see the card's menu whole; that is a fault at launch").
 *
 * MEASURED (CURES AFTER 13, the e2e build): the menu stood absolutely inside the register's scroll wrapper
 * (`UnassignedLedger.jsx`, `overflow-x: auto`, so `overflow-y` auto too), as tall as its table: with one card the wrapper was
 * 87 px tall at 1440 and the menu 97 px; the last of six cards' menu was cut 79 px at its foot at 1440 and 53 px at 390.
 *
 * THE PIN: the open menu is a layer of its own placed from its button (below it where there is room, above it where there is
 * not, held inside the window): for one card and for the last of six, at 1440 and at 390, the menu stands whole inside the
 * window and the element at each of its inset corners is the menu. It closes on a press outside, on Escape (focus back to its
 * button), on a resize and on the scroll of a box that holds the button. Where the phone's fixed bottom bar stands
 * (`[data-sf-bottom-nav]`), the window ends at the bar's top (the chair's ruling of 09:17 UTC): a menu opened just above the bar
 * stands whole above it.
 */

test.skip(({ browserName }) => browserName !== 'chromium', 'Measured in Chromium');

function save(i) {
  const id = `menu-${i}`;
  const name = ['Ashford', 'Brindle', 'Coldwater', 'Dunmere', 'Eastmere', 'Fallowby'][i];
  return {
    id, name, tier: 'town', timestamp: '2026-01-01T00:00:00.000Z',
    settlement: {
      id, name, tier: 'town', population: 1500, config: {}, institutions: [],
      powerStructure: { factions: [], conflicts: [] }, npcs: [],
      economicState: { primaryExports: [], primaryImports: [], activeChains: [] },
      activeConditions: [], neighbourNetwork: [],
    },
    campaignState: { phase: 'draft', eventLog: [], locks: {} },
  };
}

async function seat(page, count) {
  await page.addInitScript(({ saves }) => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem('dnd_settlement_saves', JSON.stringify(saves));
      localStorage.setItem('settlement_mock_auth', JSON.stringify({
        user: { id: 'mock-e2e', email: 'dm@example.test', user_metadata: {} },
        session: { access_token: 'mock-token' },
        tier: 'premium', role: 'user', displayName: 'DM', isFounder: false, needsVerification: false,
      }));
    } catch { /* storage unavailable */ }
  }, { saves: Array.from({ length: count }, (_, i) => save(i)) });
  await page.goto('/settlements');
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'));
  await expect(page.getByRole('button', { name: /^Open / }).first()).toBeVisible();
}

/** Open the last card's menu, its button scrolled into view. */
async function openLast(page) {
  const button = page.getByRole('button', { name: /^Actions for / }).last();
  await button.scrollIntoViewIfNeeded();
  await button.click();
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  return { button, menu };
}

// RE-AIMED (2d17f23a96, PHONE VIEW 1, the owner's order of 2026-12-20: at a phone's width a town is read, not changed): at 390 the card draws no "Actions", so
// the menu is read at 1440 and at 620, a tablet's
// width where the fixed bottom bar stands too, and is held gone at 390; the name still opens the town and "Delete" stays.
test('390: no card draws an "Actions", so no menu opens there', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seat(page, 6);
  await expect(page.getByRole('button', { name: /^Delete / }), 'positive control: six cards, each with its Delete').toHaveCount(6);
  await expect(page.getByRole('button', { name: /^Actions for / })).toHaveCount(0);
  await expect(page.getByRole('menu')).toHaveCount(0);
});

for (const width of [1440, 620]) {
  for (const count of [1, 6]) {
    test(`${width}: with ${count} card(s) the last card's open menu stands whole inside the window`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 1024 ? 844 : 900 });
      await seat(page, count);
      const { menu } = await openLast(page);
      const m = await menu.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const inset = 3;
        const corners = [[r.left + inset, r.top + inset], [r.right - inset, r.top + inset], [r.left + inset, r.bottom - inset], [r.right - inset, r.bottom - inset]];
        return {
          rect: [r.left, r.top, r.right, r.bottom],
          vw: window.innerWidth,
          vh: window.innerHeight,
          cornersAreMenu: corners.map(([x, y]) => { const hit = document.elementFromPoint(x, y); return !!hit && el.contains(hit); }),
        };
      });
      expect(m.rect[0]).toBeGreaterThanOrEqual(0);
      expect(m.rect[1]).toBeGreaterThanOrEqual(0);
      expect(m.rect[2]).toBeLessThanOrEqual(m.vw);
      expect(m.rect[3]).toBeLessThanOrEqual(m.vh);
      expect(m.cornersAreMenu).toEqual([true, true, true, true]);
    });
  }
}

test('620: the last card standing just above the bottom bar opens its menu whole above the bar', async ({ page }) => {
  await page.setViewportSize({ width: 620, height: 844 });
  await seat(page, 6);
  const button = page.getByRole('button', { name: /^Actions for / }).last();
  await button.scrollIntoViewIfNeeded();
  // The button's foot set about 100 px above the bar's top: room below it inside the window, none above the bar.
  await page.evaluate(() => {
    const barTop = document.querySelector('[data-sf-bottom-nav]').getBoundingClientRect().top;
    const b = [...document.querySelectorAll('button')].filter((e) => /^Actions for /.test(e.getAttribute('aria-label') || '')).pop();
    window.scrollBy(0, b.getBoundingClientRect().bottom - (barTop - 100));
  });
  await page.waitForTimeout(300);
  const placed = await page.evaluate(() => {
    const barTop = document.querySelector('[data-sf-bottom-nav]').getBoundingClientRect().top;
    const b = [...document.querySelectorAll('button')].filter((e) => /^Actions for /.test(e.getAttribute('aria-label') || '')).pop();
    return { barTop, foot: b.getBoundingClientRect().bottom, vh: window.innerHeight };
  });
  expect(placed.barTop).toBeLessThan(placed.vh); // the bar stands (presence)
  expect(placed.barTop - placed.foot).toBeGreaterThan(60);
  expect(placed.barTop - placed.foot).toBeLessThan(140);
  await button.click();
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  const m = await menu.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const barTop = document.querySelector('[data-sf-bottom-nav]').getBoundingClientRect().top;
    const corners = [[r.left + 3, r.top + 3], [r.right - 3, r.top + 3], [r.left + 3, r.bottom - 3], [r.right - 3, r.bottom - 3]];
    return { bottom: r.bottom, barTop, cornersAreMenu: corners.map(([x, y]) => { const hit = document.elementFromPoint(x, y); return !!hit && el.contains(hit); }) };
  });
  expect(m.bottom).toBeLessThanOrEqual(m.barTop);
  expect(m.cornersAreMenu).toEqual([true, true, true, true]);
});

test('1440: the menu closes on Escape (focus back to its button), a press outside, a resize and a scroll', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await seat(page, 6);
  let { button, menu } = await openLast(page);
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(button).toBeFocused();

  ({ menu } = await openLast(page));
  await page.mouse.click(5, 450);
  await expect(menu).toHaveCount(0);

  ({ menu } = await openLast(page));
  await page.setViewportSize({ width: 1400, height: 900 });
  await expect(menu).toHaveCount(0);

  ({ button, menu } = await openLast(page));
  await page.evaluate(() => window.scrollBy(0, -40));
  await expect(menu).toHaveCount(0);
});
