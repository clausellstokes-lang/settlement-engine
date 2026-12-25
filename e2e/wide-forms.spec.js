/**
 * e2e/wide-forms.spec.js: EVERY FORM STANDS WHOLE ON THE WIDE PAPER (2026-12-25; styles/siteGrammar.css, THE LAW OF SPACE). The forge page's first
 * screen, its long form with every section open, the pages that add to a settlement and change it, the page that edits a text, Account, Messages and
 * Support (its answer after a send, and after a failed one, as well), at 320, 390, 768, 1024, 1440 and 2560 px
 * wide and at a browser zoom of 200 percent (1440 by 900 read as 720 by 450): nothing scrolls sideways, no field is cut off or too narrow for what
 * it holds, no two things lie over one another (support/formFaults.js); no line of text stops short of the paper with nothing beside it
 * (support/paperSpace.js); and the choices of the long form stand in no more than the five columns they always had, across the whole paper. A page that
 * adds or changes ends with its last line: its painted paper runs no further, but for one shorter than the window, which is held to it.
 * NOT READ HERE: the page of the powers, closed by its one constant (townPages/powersPageOpen.js), and the three pages a mail leads to.
 */
import { test, expect } from '@playwright/test';
import { AUTH, MOCK_HOST } from './support/pageProof.js';
import { formFaults } from './support/formFaults.js';
import { shortLines } from './support/paperSpace.js';
import { mailServer, signIn } from './support/mailServer.js';
import { CONFIGURED_URL } from '../playwright.config.js';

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

/** A settlement of the maker's own, forged and kept; returns its id. */
async function savedTown(page) {
  await signedIn(page);
  await page.goto('/forge');
  await page.getByRole('button', { name: /^Forge a town/ }).click({ timeout: 60_000 });
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 15_000 });
  return page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
}
/** Opens one of the settlement's pages by its group and its tab, at a desk. */
async function openTab(page, id, group, tabId, editMode = false) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
  if (editMode) await page.evaluate(() => window.__store.getState().setEditMode(true));
  const tab = page.locator(`#sf-tab-${tabId}`);
  if (!(await tab.isVisible())) await page.getByRole('tab', { name: new RegExp(`^${group}`) }).first().click();
  await tab.click();
  await expect(page.locator(`#sf-panel-${tabId}`)).toBeVisible({ timeout: 15_000 });
}
/** How far the painted paper runs on under the last line written on the page. */
const underTheLastLine = (page) => page.evaluate(() => {
  const ends = [...document.querySelectorAll('.ek-page *')]
    .filter((e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
    .map((e) => e.getBoundingClientRect()).filter((r) => r.height > 1).map((r) => r.bottom);
  return Math.round(document.querySelector('.lk-dossier-card').getBoundingClientRect().bottom - Math.max(...ends));
});
/** Whether the page is shorter than the window: its card then stands at its least height, so that the picture shows as tall under it as over it. */
const heldToTheWindow = (page) => page.evaluate(() => {
  const card = document.querySelector('.dossier-ground');
  return Math.abs(card.getBoundingClientRect().height - parseFloat(getComputedStyle(card).minHeight)) < 1;
});
const paperEnds = (page, where) => async (width) => {
  const under = await underTheLastLine(page);
  expect(under, `${where} at ${width}: the paper holds the last line`).toBeGreaterThanOrEqual(0);
  // RE-AIMED (the owner's newest order of 2026-12-25; siteWash.css, EQUAL ROOM): a page shorter than the window is held to it, and e2e/paper-ends-with-its-text.spec.js reads that. Was: every page
  if (!await heldToTheWindow(page)) expect(under, `${where} at ${width}: the paper ends with the last line`).toBeLessThanOrEqual(96);
};
const DESKS = WIDTHS.filter(([w]) => w > PHONE); // a page that adds or changes is not drawn at a phone's width

test('a page that adds to a settlement: "What changes" beside the names where it fits, above them where it does not', async ({ page }) => {
  test.setTimeout(180_000);
  await openTab(page, await savedTown(page), 'Systems', 'institutions');
  await page.locator('[data-town-add="institution"]').filter({ visible: true }).first().click();
  await expect(page.locator('[data-town-page="institution"]')).toBeVisible({ timeout: 15_000 });
  await page.locator('.tp-names button[aria-pressed="false"]').first().click();
  // the line at the page's head runs to the column "What changes", as far as that column is tall: the lines are not held here
  await standsWhole(page, 'the adding page', { paper: '.lk-page', least: 60, lines: false, widths: DESKS, at: async (width) => {
    await paperEnds(page, 'the adding page')(width);
    const { list, pick } = await page.evaluate(() => Object.fromEntries([['list', '.tp-list'], ['pick', '.tp-pick']].map(([k, sel]) => { const q = document.querySelector(sel).getBoundingClientRect(); return [k, { left: q.left, right: q.right, top: q.top, bottom: q.bottom }]; })));
    if (width > 720) expect(pick.left, `beside the names at ${width}`).toBeGreaterThanOrEqual(list.right);
    else expect(pick.bottom, `above the names at ${width}, near the press`).toBeLessThanOrEqual(list.top);
  } });
});

test('every other page that adds or changes, and the page that edits a text: whole, and the paper ends with the last line', async ({ page: first }) => {
  test.setTimeout(300_000);
  const id = await savedTown(first);
  // a tab of its own for each: the site opens a tab again at the screen it was left on
  const fresh = async () => { const tab = await first.context().newPage(); await signedIn(tab); return tab; };
  for (const [group, tabId, kind, drawn] of [['Summary', 'crisis', 'crisis', 'crisis'], ['Systems', 'economics', 'trade', 'trade'], ['Summary', 'overview', 'place', 'place'],
    ['Systems', 'resources', 'resources', 'resources'], ['World', 'npcs', 'person', 'new-person'], ['World', 'rumors', 'rumours:add', 'rumours']]) {
    const page = await fresh();
    await openTab(page, id, group, tabId);
    await page.locator(`[data-town-add="${kind}"]`).filter({ visible: true }).first().click();
    await expect(page.locator(`[data-town-page="${drawn}"]`)).toBeVisible({ timeout: 15_000 });
    await standsWhole(page, kind, { paper: '.lk-page', lines: false, widths: DESKS, at: paperEnds(page, kind) });
    await page.close();
  }
  let page = await fresh();
  await openTab(page, id, 'Systems', 'institutions', true);
  await page.getByRole('button', { name: /^Edit who is backed by / }).first().click();
  await expect(page.locator('[data-town-page="backs"]')).toBeVisible({ timeout: 15_000 });
  await standsWhole(page, 'who a house backs', { paper: '.lk-page', lines: false, widths: DESKS, at: paperEnds(page, 'who a house backs') });
  await page.close();
  page = await fresh();
  await openTab(page, id, 'Summary', 'overview', true);
  await page.locator('#sf-panel-overview .ek-mark--quill').first().click();
  await expect(page.locator('.ek-page .ek-field__words').first()).toBeVisible({ timeout: 15_000 });
  await standsWhole(page, 'the page that edits a text', { paper: '.lk-page', lines: false, widths: DESKS, at: paperEnds(page, 'the page that edits a text') });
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

test.describe('on the client with a server, every request answered here', () => {
  test.use({ baseURL: CONFIGURED_URL });

  test('Messages: the list, a conversation with an answer begun, and a message being written', async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await signIn(page, mailServer());
    await page.goto('/account?section=messages');
    await expect(page.locator('.mail-row')).toHaveCount(4, { timeout: 60_000 });
    await settled(page);
    await standsWhole(page, 'the list', { least: 20 });
    const press = (name) => page.locator('.mail').getByRole('button', { name });
    await page.setViewportSize({ width: 1440, height: 900 });
    await press('Write a message').click();
    await expect(page.locator('.mail').getByText('Subject', { exact: true })).toBeVisible();
    await standsWhole(page, 'a message being written', { least: 12 });
    await press('Cancel').click();
    await page.setViewportSize({ width: 1440, height: 900 });
    await press(/^BenOfTheHill: /).click();
    await expect(page.locator('.mail-thread > li')).toHaveCount(2);
    await press('Reply').click();
    await standsWhole(page, 'a conversation', { least: 15 });
  });

  for (const [how, status, says] of [['sent', 201, /^Message sent\./], ['not sent', 500, /was not sent/]]) {
    test(`Support, a message ${how}: its answer is no smaller than the page's own lines`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: 1440, height: 900 });
      await signIn(page, mailServer());
      await page.route(`https://${MOCK_HOST}/rest/v1/support_messages**`, (route) => route.fulfill({ status, contentType: 'application/json', body: status === 201 ? '[]' : '{"message":"refused"}' }));
      await page.goto('/feedback');
      await page.getByRole('textbox', { name: 'Message' }).fill('The mill is gone.', { timeout: 60_000 });
      await page.getByRole('button', { name: 'Send', exact: true }).click();
      const answer = page.locator('.sg-sheet').getByText(says);
      await expect(answer).toBeVisible();
      await standsWhole(page, `Support, ${how}`, { least: 3, at: async (width) => {
        const size = await answer.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
        expect(size, `the answer's letters at ${width}`).toBeGreaterThanOrEqual(width >= 2560 ? 18 : 14);
      } });
    });
  }
});
