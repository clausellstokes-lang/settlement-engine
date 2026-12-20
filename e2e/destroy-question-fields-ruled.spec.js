import { test, expect } from '@playwright/test';

/**
 * e2e/destroy-question-fields-ruled.spec.js: CARDS 2, the chair's word of 07:21 UTC, point (ii). THE TWO FIELDS INSIDE THE
 * DESTRUCTION QUESTION (`DestroySettlementControl.jsx`, "Type its exact name" and "Cause (optional)") TAKE THE HOUSE'S OWN
 * FIELD FORM: a ruled line to write on, as the Library's search field is drawn (LIBRARY SHEET 1, L6): no ground, no box, the
 * keyboard ring kept.
 *
 * THE PIN, at 390 by 844 and at 1440 by 900, read from the computed style: each field draws no ground and no border at its
 * top, its right or its left, and one rule of at least 1 px beneath; while it holds the keyboard's focus the house's ring
 * (a11y.css, 3 px) is drawn round it; its spoken name stands as it did.
 */

test.skip(({ browserName }) => browserName !== 'chromium', 'Measured in Chromium');

function canonSave(id, name) {
  return {
    id, name, tier: 'town', timestamp: '2026-01-01T00:00:00.000Z',
    settlement: {
      id, name, tier: 'town', population: 1500, config: {}, institutions: [],
      powerStructure: { factions: [], conflicts: [] }, npcs: [],
      economicState: { primaryExports: [], primaryImports: [], activeChains: [] },
      activeConditions: [], neighbourNetwork: [],
    },
    campaignState: { phase: 'canon', eventLog: [], locks: {} },
  };
}

async function seat(page, saves) {
  await page.addInitScript((list) => {
    try {
      localStorage.clear();
      localStorage.setItem('dnd_settlement_saves', JSON.stringify(list));
      localStorage.setItem('settlement_mock_auth', JSON.stringify({
        user: { id: 'mock-e2e', email: 'dm@example.test', user_metadata: {} },
        session: { access_token: 'mock-token' },
        tier: 'premium', role: 'user', displayName: 'DM', isFounder: false, needsVerification: false,
      }));
    } catch { /* storage unavailable */ }
  }, saves);
  await page.goto('/settlements');
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'));
}

/** What a field draws, read from its computed style. */
function readField(el) {
  const cs = getComputedStyle(el);
  const alpha = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return 0; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return p.length > 3 ? p[3] : 1; };
  const side = (s) => (cs[`border${s}Style`] !== 'none' && alpha(cs[`border${s}Color`]) > 0 ? parseFloat(cs[`border${s}Width`]) || 0 : 0);
  return {
    ground: alpha(cs.backgroundColor) > 0 ? cs.backgroundColor : null,
    box: { top: side('Top'), right: side('Right'), left: side('Left') },
    rule: side('Bottom'),
    ring: cs.outlineStyle !== 'none' ? parseFloat(cs.outlineWidth) || 0 : 0,
  };
}

for (const [width, height] of [[390, 844], [1440, 900]]) {
  test(`${width}: the destruction question's two fields are ruled lines to write on`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seat(page, [canonSave('canon-1', 'Ashford')]);
    await page.getByRole('button', { name: 'Actions for Ashford' }).click();
    await page.getByRole('button', { name: 'Record its destruction' }).click();
    await expect(page.getByText('Record the destruction of Ashford?', { exact: true })).toBeVisible();
    for (const name of ['Type its exact name', 'Cause (optional)']) {
      const field = page.getByRole('textbox', { name, exact: true });
      await expect(field, `${width}: "${name}" keeps its spoken name`).toHaveCount(1);
      const rest = await field.evaluate(readField);
      expect(rest.ground, `${width}: "${name}" draws no ground`).toBeNull();
      expect(rest.box, `${width}: "${name}" draws no box`).toEqual({ top: 0, right: 0, left: 0 });
      expect(rest.rule, `${width}: "${name}" stands on a rule`).toBeGreaterThanOrEqual(1);
      await field.focus();
      const held = await field.evaluate(readField);
      expect(held.ring, `${width}: "${name}" keeps the keyboard's ring`).toBeGreaterThanOrEqual(3);
    }
  });
}
