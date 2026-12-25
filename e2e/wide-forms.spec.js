/**
 * e2e/wide-forms.spec.js: EVERY FORM STANDS WHOLE ON THE WIDE PAPER (2026-12-25; styles/siteGrammar.css, THE LAW OF SPACE). The forge page's first
 * screen, its long form with every section open, a page that adds to a settlement, Account and Support, at 320, 390, 768, 1024, 1440 and 2560 px
 * wide and at a browser zoom of 200 percent (1440 by 900 read as 720 by 450): nothing scrolls sideways, no field is cut off or too narrow for what
 * it holds, no two things lie over one another (support/formFaults.js); no line of text stops short of the paper with nothing beside it
 * (support/paperSpace.js); and the choices of the long form stand in no more than the five columns they always had, across the whole paper.
 */
import { test, expect } from '@playwright/test';
import { AUTH } from './support/pageProof.js';
import { formFaults } from './support/formFaults.js';
import { shortLines } from './support/paperSpace.js';

test.skip(({ browserName }) => browserName !== 'chromium', 'the window is set by the case itself');

const WIDTHS = [[2560, 1440], [1440, 900], [1024, 768], [768, 1024], [720, 450], [390, 844], [320, 568]]; // 720 by 450: a zoom of 200 percent
const PHONE = 600;

async function signedIn(page) {
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, AUTH.paid);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
}
async function settled(page) {
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 60_000 });
  await page.evaluate(() => document.fonts.ready);
}
/** Reads the page at each width, wide to narrow. `lines`: the page's text is held to the paper's full length as well. */
// A label that holds its own short field (a choice from a list) is no line of text, and is left out of the lines.
async function standsWhole(page, where, { paper = '.sg-sheet', widths = WIDTHS, least = 5, lines = true, at = null } = {}) {
  for (const [width, height] of widths) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => { window.scrollTo(0, 0); return new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); }); });
    await expect.poll(async () => {
      const f = await page.evaluate(formFaults, paper);
      const short = lines ? (await page.evaluate(shortLines, paper)).filter((s) => !s.c.startsWith('label')).map((s) => `${s.w} of ${s.free} px: ${s.t}`) : [];
      return { side: Math.max(0, f.side), past: f.past, cut: f.cut, over: f.over, short, read: f.read >= least };
    }, { message: `${where} at ${width}`, timeout: 6_000 }).toEqual({ side: 0, past: [], cut: [], over: [], short: [], read: true });
    if (at) await at(width);
  }
}

test('the measure sees a fault: a page set wrong on purpose is named in every way', async ({ page }) => {
  await page.setContent(`<!doctype html><div class="paper" style="width:300px"><input aria-label="Narrow" value="far too long for its field" style="width:60px">
    <p style="margin:0;height:20px">One line</p><p style="margin:-18px 0 0">Over it</p><p style="position:absolute;left:3000px">Past</p></div>`);
  const f = await page.evaluate(formFaults, '.paper');
  expect(f.side).toBeGreaterThan(0);
  expect(f.past).toEqual(['p "Past"']);
  expect(f.cut[0]).toMatch(/^input "Narrow"/);
  expect(f.over).toEqual(['p "One line" and p "Over it"']);
});

test('the forge page: its first screen', async ({ page }) => {
  test.setTimeout(120_000);
  await signedIn(page);
  await page.goto('/forge');
  await expect(page.getByRole('button', { name: /^Forge a town/ })).toBeVisible({ timeout: 60_000 });
  await settled(page);
  await standsWhole(page, 'the first screen', { least: 20 });
});

test('the forge page: the long form, every section open', async ({ page }) => {
  test.setTimeout(180_000);
  await signedIn(page);
  await page.goto('/forge');
  await page.getByRole('button', { name: 'Builder mode' }).click({ timeout: 60_000 });
  await page.getByRole('button', { name: 'Advanced', exact: true }).click();
  await settled(page);
  const shut = page.locator('.sheet-fold-head[aria-expanded="false"]');
  await expect(shut).toHaveCount(4);
  for (let n = 4; n > 0; n -= 1) { await shut.first().click(); await expect(shut).toHaveCount(n - 1); }
  // a phone draws no long form, so its widths are the first screen's
  await standsWhole(page, 'the long form', { least: 200, widths: WIDTHS.filter(([w]) => w > PHONE), at: async (width) => {
    const rows = await page.evaluate(() => {
      const paper = document.querySelector('.cr-body').getBoundingClientRect().width;
      return [...document.querySelectorAll('.cr-chips')].map((e) => { const c = getComputedStyle(e).gridTemplateColumns.split(' ').map(parseFloat); return { n: c.length, short: Math.round(paper - e.getBoundingClientRect().width) + Math.round(e.getBoundingClientRect().width - c.reduce((a, b) => a + b, 0) - 8 * (c.length - 1)) }; });
    });
    expect(rows.length, 'the lists of choices are read').toBeGreaterThan(10);
    expect([...new Set(rows.map((r) => r.n))], `one number of columns at ${width}, never more than five`).toEqual([width >= 1024 ? 5 : 3]);
    expect(rows.filter((r) => Math.abs(r.short) > 6), `the columns fill the paper at ${width}`).toEqual([]);
  } });
});

test('a page that adds to a settlement: "What changes" beside the names where it fits, under them where it does not', async ({ page }) => {
  test.setTimeout(180_000);
  await signedIn(page);
  await page.goto('/forge');
  await page.getByRole('button', { name: /^Forge a town/ }).click({ timeout: 60_000 });
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 15_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  const tab = page.locator('#sf-tab-institutions');
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
  if (!(await tab.isVisible())) await page.getByRole('tab', { name: /^Systems/ }).first().click();
  await tab.click();
  await page.locator('[data-town-add="institution"]').filter({ visible: true }).first().click();
  await expect(page.locator('[data-town-page="institution"]')).toBeVisible({ timeout: 15_000 });
  await page.locator('.tp-names button[aria-pressed="false"]').first().click();
  // an adding page is not drawn at a phone's width; its line at the head runs to the column "What changes", as far as that column is tall
  await standsWhole(page, 'the adding page', { paper: '.lk-page', least: 60, lines: false, widths: WIDTHS.filter(([w]) => w > PHONE), at: async (width) => {
    const { list, pick } = await page.evaluate(() => Object.fromEntries([['list', '.tp-list'], ['pick', '.tp-pick']].map(([k, s]) => { const r = document.querySelector(s).getBoundingClientRect(); return [k, { left: r.left, right: r.right, top: r.top, bottom: r.bottom }]; })));
    if (width > 720) expect(pick.left, `beside the names at ${width}`).toBeGreaterThanOrEqual(list.right);
    else expect(pick.top, `under the names at ${width}`).toBeGreaterThanOrEqual(list.bottom);
  } });
});

for (const [section, open] of [['profile', 'Change display name'], ['security', 'Change password'], ['data', null], ['preferences', null], ['subscription', null], ['support', 'New ticket']]) {
  test(`Account, ${section}${open ? `, with "${open}" pressed` : ''}`, async ({ page }) => {
    test.setTimeout(120_000);
    await signedIn(page);
    await page.goto(`/account?section=${section}`);
    await expect(page.locator('.acct-panel h2').first()).toBeVisible({ timeout: 60_000 });
    await settled(page);
    if (open) await page.getByRole('button', { name: open }).click();
    await standsWhole(page, `Account, ${section}`, { least: 10 });
  });
}

test('Support, the page of its own', async ({ page }) => {
  test.setTimeout(120_000);
  await signedIn(page);
  await page.goto('/feedback');
  await expect(page.getByRole('textbox', { name: 'Message' })).toBeVisible({ timeout: 60_000 });
  await settled(page);
  await standsWhole(page, 'Support', { least: 3 });
});
