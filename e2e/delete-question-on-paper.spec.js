import { test, expect } from '@playwright/test';

/**
 * e2e/delete-question-on-paper.spec.js: CARDS 1, STEP 2. THE QUESTION THAT DELETE ASKS IS WRITTEN ON THE PAPER (the owner's
 * word of 2026-12-20, AA-9 point 4: "I refuse any of those cards and they must be integrate in theme and brand").
 *
 * THE PIN, at 390 by 844 and at 1440 by 900, on the Library's row (`src/components/DeleteConfirmation.jsx`, drawn by
 * `SettlementCard.jsx`): the question's block and every block inside it but its two answers draw no border on any side, no
 * ground of their own and no shadow; the question stands in the danger ink, at least 4.5 to 1 on the paper beneath it (the
 * text floor of `tests/design/contrast.test.js`), and the line under it in the body ink; the two answers follow, the act's
 * first; and in the ledger no rule parts the question from the line it belongs to (RE-AIMED 2026-12-24: it unfolds right beneath that
 * line; the ledger's rule stands between settlements).
 */

test.skip(({ browserName }) => browserName !== 'chromium', 'Measured in Chromium');

const SAVE = {
  id: 'cards-1', name: 'Ashford', tier: 'town', timestamp: '2026-01-01T00:00:00.000Z',
  settlement: {
    id: 'cards-1', name: 'Ashford', tier: 'town', population: 1500, config: {}, institutions: [],
    powerStructure: { factions: [], conflicts: [] }, npcs: [],
    economicState: { primaryExports: [], primaryImports: [], activeChains: [] },
    activeConditions: [], neighbourNetwork: [],
  },
  campaignState: { phase: 'draft', eventLog: [], locks: {} },
};

async function ask(page) {
  await page.addInitScript((save) => {
    try {
      localStorage.clear();
      localStorage.setItem('dnd_settlement_saves', JSON.stringify([save]));
      localStorage.setItem('settlement_mock_auth', JSON.stringify({
        user: { id: 'mock-e2e', email: 'dm@example.test', user_metadata: {} },
        session: { access_token: 'mock-token' },
        tier: 'premium', role: 'user', displayName: 'DM', isFounder: false, needsVerification: false,
      }));
    } catch { /* storage unavailable */ }
  }, SAVE);
  await page.goto('/settlements');
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'));
  await page.getByRole('button', { name: 'Delete Ashford' }).click();
  // RE-AIMED (3b20eb2712): the marks about the name are the curled ones
  const question = page.getByText('Delete “Ashford”?', { exact: true });
  await expect(question).toBeVisible();
  return question;
}

/** What the question's block draws, read from the computed style. */
function readQuestion(line) {
  const rgb = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const block = line.parentElement;
  const drawn = [];
  for (const el of [block, ...block.querySelectorAll('*')]) {
    if (el.closest('button')) continue;
    const cs = getComputedStyle(el);
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      const w = parseFloat(cs[`border${side}Width`]) || 0;
      const c = rgb(cs[`border${side}Color`]);
      if (w > 0 && cs[`border${side}Style`] !== 'none' && c && c.a > 0) drawn.push(`${el.tagName} border-${side.toLowerCase()} ${w}px`);
    }
    const bg = rgb(cs.backgroundColor);
    if (bg && bg.a > 0) drawn.push(`${el.tagName} ground ${cs.backgroundColor}`);
    if (cs.backgroundImage !== 'none') drawn.push(`${el.tagName} ground-image`);
    if (cs.boxShadow !== 'none') drawn.push(`${el.tagName} shadow ${cs.boxShadow}`);
  }
  let paper = null;
  for (let p = block.parentElement; p && !paper; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c && c.a > 0.5) paper = c; }
  const ink = rgb(getComputedStyle(line).color);
  const under = line.nextElementSibling;
  const cell = block.closest('td');
  const cellRule = cell ? parseFloat(getComputedStyle(cell).borderTopWidth) || 0 : null;
  const answers = [...block.querySelectorAll('button')].map((b) => b.textContent.trim());
  return {
    drawn,
    ink: getComputedStyle(line).color,
    underInk: under ? getComputedStyle(under).color : null,
    contrast: paper ? Math.round(ratio(ink, paper) * 100) / 100 : null,
    cellRule,
    answers,
  };
}

for (const [width, height] of [[390, 844], [1440, 900]]) {
  test(`${width}: the question that Delete asks in the Library is written on the paper, with no box`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const question = await ask(page);
    const found = await question.evaluate(readQuestion);
    expect(found.drawn, `${width}: the question's block draws no border, no ground and no shadow`).toEqual([]);
    expect(found.ink, `${width}: the question stands in the danger ink`).toBe('rgb(139, 46, 46)'); // RE-AIMED (one red, 2026-12-25): it was 139, 26, 26
    expect(found.underInk, `${width}: the line under it stands in the body ink`).toBe('rgb(107, 83, 64)');
    expect(found.contrast, `${width}: the danger ink on the paper meets the text floor`).toBeGreaterThanOrEqual(4.5);
    expect(found.answers, `${width}: the two answers, the act's first`).toEqual(['Delete', 'Keep']);
    expect(found.cellRule, `${width}: in the ledger no rule parts the question from its line`).toBe(0);
  });
}
