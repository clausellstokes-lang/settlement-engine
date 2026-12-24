import { test, expect } from '@playwright/test';

/**
 * e2e/library-folder-head.spec.js: LOOK PANELS 8, unit (3), THE LIBRARY'S CAMPAIGN FOLDER HEAD ON A PHONE.
 *
 * MEASURED at the lane's tip `5edf5de2` (Chromium, 390 by 844 and 360 by 780, a short and a long folder name): the head
 * stood on THREE lines. The name took a line of its own (its least width 60 per cent of the row), the count
 * ("1 settlement") a second line alone, and the actions ("Books and export", "Rename", "Delete") a third. At 1,440 it
 * stood on one line.
 *
 * THE PIN: at phone width the head stands on at most two lines (the fold's control, the folder's mark, the name and
 * the count on the first; the actions on the second); every control of the head is at least 44 px each way; no word of
 * the name is broken across lines; at 1,440 the head stays one line.
 */

test.skip(({ browserName }) => browserName !== 'chromium', 'Measured in Chromium');

function save(id, name) {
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

const NAMES = { short: 'The Reach', long: 'The Grand Duchy of the Westmarch Highlands' };

async function seat(page, name) {
  const campaigns = [{
    id: 'camp-head', name, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    settlementIds: ['in-folder'], collapsed: false, mapState: null,
  }];
  await page.addInitScript(({ saves, campaigns }) => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem('dnd_settlement_saves', JSON.stringify(saves));
      localStorage.setItem('sf_campaigns', JSON.stringify(campaigns));
      localStorage.setItem('sf_campaigns:mock-e2e', JSON.stringify(campaigns));
      localStorage.setItem('settlement_mock_auth', JSON.stringify({
        user: { id: 'mock-e2e', email: 'dm@example.test', user_metadata: {} },
        session: { access_token: 'mock-token' },
        tier: 'premium', role: 'user', displayName: 'DM', isFounder: false, needsVerification: false,
      }));
    } catch { /* storage unavailable */ }
  }, { saves: [save('in-folder', 'Hearthfell')], campaigns });
  await page.goto('/settlements');
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'));
  await expect(page.getByRole('heading', { name: 'Library', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: `Collapse ${name}`, exact: true })).toBeVisible(); // RE-AIMED (2026-12-24): the fold names its campaign
}

/** The head's lines (its drawn children grouped by vertical overlap), its controls' boxes, the name's broken words. */
async function measureHead(page, name) {
  return page.evaluate((folderName) => {
    // The head is the row that holds the fold: since LIBRARY SHEET 1's row (L9) the fold stands in a span of its own at
    // the head's right end, so the head is the nearest div above the fold, not the fold's own parent.
    const head = [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === `Collapse ${folderName}`).closest('div');
    const kids = [...head.children].map((el) => el.getBoundingClientRect()).filter((r) => r.height > 0)
      .sort((a, b) => a.top - b.top);
    const lines = [];
    for (const r of kids) {
      const line = lines.find((l) => r.top < l.bottom && r.bottom > l.top);
      if (line) { line.top = Math.min(line.top, r.top); line.bottom = Math.max(line.bottom, r.bottom); } else lines.push({ top: r.top, bottom: r.bottom });
    }
    const small = [...head.querySelectorAll('button')].map((b) => [b.getAttribute('aria-label') || b.textContent.trim(), b.getBoundingClientRect()])
      .filter(([, r]) => r.width < 44 || r.height < 44).map(([n, r]) => `${n}: ${Math.round(r.width)} by ${Math.round(r.height)}`);
    const nameEl = [...head.querySelectorAll('span')].find((s) => s.textContent === folderName);
    const text = nameEl.firstChild;
    const broken = [];
    for (const m of folderName.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(text, m.index);
      range.setEnd(text, m.index + m[0].length);
      const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
      if (tops.size > 1) broken.push(m[0]);
    }
    return { lines: lines.length, small, broken, overflows: nameEl.scrollWidth > nameEl.clientWidth + 1 };
  }, name);
}

for (const [w, h] of [[390, 844], [360, 780]]) {
  for (const [kind, name] of Object.entries(NAMES)) {
    test(`at ${w} px, a ${kind} folder name: the head stands on at most two lines, every control 44 px, no word broken`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await seat(page, name);
      const m = await measureHead(page, name);
      expect(m.lines, 'the head\'s lines').toBeLessThanOrEqual(2);
      expect(m.small, 'controls under 44 px').toEqual([]);
      expect(m.broken, 'words of the name broken across lines').toEqual([]);
      expect(m.overflows, 'the name runs out of its box').toBe(false);
    });
  }
}

test('at 1,440 px the head stays one line', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await seat(page, NAMES.long);
  const m = await measureHead(page, NAMES.long);
  expect(m.lines).toBe(1);
  expect(m.broken).toEqual([]);
});
