import { test, expect } from '@playwright/test';

/**
 * e2e/frozen-notice-on-paper.spec.js: CARDS 3, STEP 3 (d), THE NOTICES. The Library row's notice that a town is frozen
 * (`SettlementCard.jsx`, "Frozen. Reactivate it before ...") is written on the paper in the notice's form (the chair's ruling of 06:56 UTC):
 * one line in the body ink under the kit's hairline; no ground of its own, no box, no side bar. Its words stay letter for
 * letter, and its first letter keeps its place. At 390 by 844 and at 1440 by 900; a frozen save seeded beside a live one.
 * RE-AIMED (2026-12-24, the owner's "The library should have the image of the settlement in there"): the words of a line stand right of
 * its picture, so the notice's first letter stands under the first letter of the settlement's name (it stood at 41 and at 269).
 */

test.skip(({ browserName }) => browserName !== 'chromium', 'Measured in Chromium');

function save(id, name, extra) {
  return {
    id, name, tier: 'town', timestamp: '2026-01-01T00:00:00.000Z',
    settlement: {
      id, name, tier: 'town', population: 1500, config: {}, institutions: [],
      powerStructure: { factions: [], conflicts: [] }, npcs: [],
      economicState: { primaryExports: [], primaryImports: [], activeChains: [] },
      activeConditions: [], neighbourNetwork: [],
    },
    campaignState: { phase: 'draft', eventLog: [], locks: {} },
    ...extra,
  };
}

for (const [width, height] of [[390, 844], [1440, 900]]) {
  test(`${width}: the frozen notice is one line in the body ink under the kit's hairline`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const list = [save('live-1', 'Ashford', {}), save('frozen-1', 'Brindle', { accessState: 'inactive_plan', retentionExpiresAt: '2027-03-20T12:00:00.000Z' })];
    await page.addInitScript((saves) => {
      try {
        localStorage.clear();
        localStorage.setItem('dnd_settlement_saves', JSON.stringify(saves));
        localStorage.setItem('settlement_mock_auth', JSON.stringify({
          user: { id: 'mock-e2e', email: 'dm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
          tier: 'premium', role: 'user', displayName: 'DM', isFounder: false, needsVerification: false,
        }));
      } catch { /* storage unavailable */ }
    }, list);
    await page.goto('/settlements');
    await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'));
    const line = page.getByText(/^Frozen\. /).first();
    await expect(line).toBeVisible({ timeout: 15_000 });
    const found = await line.evaluate((el) => {
      const cs = getComputedStyle(el);
      const first = (node) => { const r = document.createRange(); r.setStart(node, 0); r.setEnd(node, 1); return Math.round(r.getBoundingClientRect().left); };
      const sides = ['Right', 'Bottom', 'Left'].filter((s) => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== 'none');
      return {
        text: el.textContent, ground: cs.backgroundColor, color: cs.color, sides,
        top: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`, x: first(el.firstChild),
        name: first(el.closest('tr').querySelector('h3').firstChild), picture: Math.round(el.closest('tr').querySelector('img').getBoundingClientRect().right),
      };
    });
    // RE-AIMED: the line says what brings the settlement back and by when (row 767, f3b815077d; OLD "Frozen until {day}.")
    expect(found.text, 'its words stay').toMatch(/^Frozen\. Reactivate it before .*2027, or it is deleted.*\.$/);
    expect(found.ground, 'no ground of its own').toBe('rgba(0, 0, 0, 0)');
    expect(found.sides, 'no box and no side bar').toEqual([]);
    expect(found.top, 'the kit\'s hairline above').toBe('1px solid rgb(200, 184, 154)');
    // RE-AIMED: the body ink since the line is a sentence of two parts at 14 px (f3b815077d; OLD the second ink, rgb(44, 34, 16))
    expect(found.color, 'the body ink').toBe('rgb(74, 59, 34)');
    expect(found.x, 'its first letter under the name\'s').toBe(found.name);
    expect(found.x, 'right of the picture').toBeGreaterThan(found.picture);
  });
}
