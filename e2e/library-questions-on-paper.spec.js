import { test, expect } from '@playwright/test';
import { CANONIZE_LINE_SHOWN } from '../src/config/bookmarkLines.js';

/**
 * e2e/library-questions-on-paper.spec.js: CARDS 1, STEP 3 (a). THE LIBRARY'S TWO OTHER QUESTIONS ARE WRITTEN ON THE PAPER, as
 * the question that Delete asks is (e2e/delete-question-on-paper.spec.js; the owner's word of 2026-12-20, AA-9 point 4, and the
 * chair's ruling of 06:56 UTC: "A question as STEP 2").
 *
 * THE PIN, at 390 by 844 and at 1440 by 900: the question that records a canon town's destruction
 * (`DestroySettlementControl.jsx`) and the question that ends the share of a town the plan has locked (`LockedShareStop.jsx`,
 * drawn by the Sharing form's own `ShareAsk.jsx`): from the question's line up to the ledger's cell, and every block inside the
 * question but its answers and its typing fields, nothing draws a border, a ground or a shadow; the question's row stands under
 * its own line, no rule between them (RE-AIMED 2026-12-24: it unfolds right beneath the line it belongs to; the ledger's rule stands
 * between settlements); the answers stand as they did.
 *
 * RE-AIMED (2026-12-24, by the owner's "The problem with action is that it creates a box"): the line's "Actions" menu is gone, and
 * "Record its destruction" is a button of the line, behind the switch that hides the canon for release (config/bookmarkLines.js ::
 * CANONIZE_LINE_SHOWN). While it is closed no line offers it at any width, which is what is read here; its question, opened by the
 * switch, is held by tests/ui/libraryLinePresses.test.jsx and tests/components/librarySettlementDestroy.test.jsx.
 */

test.skip(({ browserName }) => browserName !== 'chromium', 'Measured in Chromium');

function save(over) {
  const id = over.id;
  return {
    id, name: over.name, tier: 'town', timestamp: '2026-01-01T00:00:00.000Z',
    settlement: {
      id, name: over.name, tier: 'town', population: 1500, config: {}, institutions: [],
      powerStructure: { factions: [], conflicts: [] }, npcs: [],
      economicState: { primaryExports: [], primaryImports: [], activeChains: [] },
      activeConditions: [], neighbourNetwork: [],
    },
    campaignState: { phase: 'draft', eventLog: [], locks: {} },
    ...over.extra,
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

/** What the question draws, read from the computed style, from its line up to the ledger's cell and through its block. */
function readAsk(line) {
  const rgb = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { a: p.length > 3 ? p[3] : 1 }; };
  const cell = line.closest('td');
  const drawn = [];
  const look = (el, where) => {
    const cs = getComputedStyle(el);
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      if (el === cell && side === 'Top') continue;
      const w = parseFloat(cs[`border${side}Width`]) || 0;
      const c = rgb(cs[`border${side}Color`]);
      if (w > 0 && cs[`border${side}Style`] !== 'none' && c && c.a > 0) drawn.push(`${where} ${el.tagName} border-${side.toLowerCase()} ${w}px`);
    }
    const bg = rgb(cs.backgroundColor);
    if (bg && bg.a > 0) drawn.push(`${where} ${el.tagName} ground ${cs.backgroundColor}`);
    if (cs.boxShadow !== 'none') drawn.push(`${where} ${el.tagName} shadow`);
  };
  for (let el = line; el && el !== cell.parentElement; el = el.parentElement) look(el, 'up');
  const block = line.parentElement;
  for (const el of block.querySelectorAll('*')) { if (el.closest('button') || el.matches('input, textarea')) continue; look(el, 'in'); }
  return {
    drawn,
    cellRule: parseFloat(getComputedStyle(cell).borderTopWidth) || 0,
    answers: [...block.querySelectorAll('button')].map((b) => b.textContent.trim()),
  };
}

// RE-AIMED (2d17f23a96, PHONE VIEW 1, the owner's order of 2026-12-20: at a phone's width a town is read, not changed): at 390 the card draws no "Actions", so
// the destruction's question is asked at a tablet's width and at a desk's, and not on a phone; the name still opens the town and "Delete" stays.
for (const [width, height] of CANONIZE_LINE_SHOWN ? [[390, 844]] : [[390, 844], [620, 900], [1440, 900]]) {
  test(`${width}: the line offers no "Actions" and no "Record its destruction"`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seat(page, [save({ id: 'canon-1', name: 'Ashford', extra: { campaignState: { phase: 'canon', eventLog: [], locks: {} } } })]);
    for (const [name, n] of [['Visit Ashford', 2], ['Delete Ashford', 1]]) await expect(page.getByRole('button', { name }), 'positive control: the line stands, its name and its button both spoken "Visit"').toHaveCount(n);
    await expect(page.getByRole('button', { name: /^Actions for / })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Record its destruction/ })).toHaveCount(0);
  });
}

for (const [width, height] of CANONIZE_LINE_SHOWN ? [[620, 900], [1440, 900]] : []) {
  test(`${width}: the question that records a canon town's destruction is written on the paper`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seat(page, [save({ id: 'canon-1', name: 'Ashford', extra: { campaignState: { phase: 'canon', eventLog: [], locks: {} } } })]);
    await page.getByRole('button', { name: 'Record its destruction: Ashford' }).click();
    const line = page.getByText('Record the destruction of Ashford?', { exact: true });
    await expect(line).toBeVisible();
    const found = await line.evaluate(readAsk);
    expect(found.drawn, `${width}: no border, ground or shadow`).toEqual([]);
    expect(found.cellRule, `${width}: no rule parts it from its line`).toBe(0);
    expect(found.answers.length, `${width}: its answers stand`).toBe(2);
  });
}

for (const [width, height] of [[390, 844], [1440, 900]]) {
  test(`${width}: the question that ends a locked town's share is written on the paper`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seat(page, [save({ id: 'locked-1', name: 'Brindle', extra: { accessState: 'inactive_plan', unlisted_slug: 'party-brindle' } })]);
    await page.getByRole('button', { name: 'Stop sharing' }).click();
    const line = page.getByText('Stop sharing this settlement?', { exact: true });
    await expect(line).toBeVisible();
    const found = await line.evaluate(readAsk);
    expect(found.drawn, `${width}: no border, ground or shadow`).toEqual([]);
    expect(found.cellRule, `${width}: no rule parts it from its line`).toBe(0);
    expect(found.answers, `${width}: its answers stand`).toEqual(['Stop sharing', 'Cancel']);
  });
}
