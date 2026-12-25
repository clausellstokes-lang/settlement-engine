/**
 * BACK, ONE SUBPAGE AT A TIME (the owner's orders of 2026-12-23 and 2026-12-25: from a page that has subpages the browser's Back goes back that one
 * subpage before it goes back a full page). The account's parts, an opened ticket and an opened conversation; the Library, a settlement opened from
 * it, its pages and its preview; the Gallery, a settlement opened from it, a maker's page; About's pages and the Guide's parts. Where a list was left
 * by opening one of its lines, Back stands at the same place in it. The Compendium: e2e/back-one-screen.spec.js. Create: e2e/leaving-create.spec.js.
 */
import { execFileSync } from 'node:child_process';
import { test, expect } from '@playwright/test';
import { CONFIGURED_URL } from '../playwright.config.js';
import { AUTH, MOCK_HOST, saveRecord } from './support/pageProof.js';

const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by each case itself'); test.setTimeout(120_000); });

/** A settlement of the engine's own making. The test runner's loader does not take the generator, so plain node makes it. @type {any} */
let town;
test.beforeAll(() => {
  const make = "import { makeSettlement } from './e2e/support/pageProof.js'; process.stdout.write(JSON.stringify(await makeSettlement(process.cwd())));";
  town = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', make], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
});

const where = (page) => { const u = new URL(page.url()); return u.pathname + u.search + u.hash; };
const at = (page, address) => expect.poll(() => where(page)).toBe(address);
const step = (page, n) => page.evaluate((by) => window.history.go(by), n);
const y = (page) => page.evaluate(() => Math.round(window.scrollY));
const near = (page, was) => expect.poll(async () => Math.abs((await y(page)) - was), 'the same place in the list').toBeLessThanOrEqual(2);
const site = (page, name) => page.locator('nav').getByRole('button', { name, exact: true }).filter({ visible: true }).first();
const panel = (page, id) => expect(page.locator(`#sf-panel-${id}`)).toBeVisible({ timeout: 30_000 });
const group = (page, name) => page.getByRole('tab', { name, exact: true }).first().click();

const USER = { id: '11111111-1111-4111-8111-111111111111', aud: 'authenticated', role: 'authenticated', email: 'gm@example.test', user_metadata: {}, app_metadata: {} };
/** The configured client, its account, tickets, messages and Gallery answered here. */
async function backend(page, { signedIn = false } = {}) {
  if (signedIn) {
    const now = Math.floor(Date.now() / 1000);
    await page.addInitScript((s) => { try { localStorage.setItem('sb-mock-auth-token', JSON.stringify(s)); } catch { /* private mode */ } }, { access_token: 'mock', token_type: 'bearer', expires_in: 86400, expires_at: now + 86400, refresh_token: 'mock', user: USER });
  }
  const tile = (i) => ({ id: `srv-${i}`, public_slug: `town-${i}`, name: `Town ${i}`, tier: 'town', published_at: '2026-11-01T10:00:00Z', view_count: 12, is_curated: false, gallery_description: '', gallery_image_url: '', gallery_tags: [], population: 900, data: { ...town, name: `Town ${i}` }, author_name: 'MarrowQuill', maker_name: 'MarrowQuill', net_votes: 0, total_count: 24, terrain: 'river' });
  const tickets = [1, 2].map((i) => ({ id: `k${i}`, subject: `Ticket ${i}`, status: 'open', category: 'general', priority: 'normal', created_at: '2026-12-01T10:00:00Z', updated_at: '2026-12-01T10:00:00Z' }));
  const mail = [1, 2].map((i) => ({ key: `person:t${i}`, source: 'person', id: `t${i}`, who: 'BenOfTheHill', subject: `Letter ${i}`, excerpt: 'Words.', at: '2026-12-22T18:20:00Z', unread: false, archived: false, kind: null, message_class: null, settlement_slug: null, settlement_name: null, folder: 'inbox' }));
  await page.route(`https://${MOCK_HOST}/**`, async (route) => {
    const url = route.request().url();
    const fn = /rpc\/([a-z_]+)/.exec(url)?.[1];
    let args = {};
    try { args = route.request().postDataJSON() || {}; } catch { args = {}; }
    let body = /** @type {any} */ ([]);
    if (fn === 'list_gallery_dossiers') body = Array.from({ length: 24 }, (_, i) => tile(i));
    else if (fn === 'get_gallery_dossier') body = [tile(Number(String(args.dossier_slug).split('-')[1]))];
    else if (fn === 'list_gallery_by_maker_name') body = { maker_name: 'MarrowQuill', settlement_count: 12, settlements: Array.from({ length: 12 }, (_, i) => tile(i)), takes_messages: true };
    else if (fn === 'list_my_mail') body = mail;
    else if (fn === 'get_my_mail_counts') body = [{ people: 0, site: 0, replies: 0 }];
    else if (fn === 'get_my_mail_settings') body = [{ messages_from: 'anyone', account_id: 'SF-1', public_name: 'Wanderer' }];
    else if (fn === 'get_my_mail_thread') body = { id: args.p_thread, subject: `Letter ${String(args.p_thread).slice(1)}`, name: 'BenOfTheHill', can_write: true, blocked: false, archived: false, messages: [{ id: 'm1', mine: false, body: '<p>Words.</p>', at: '2026-12-22T18:20:00Z', reported: false, forwarded: null }] };
    else if (fn) body = /^get_/.test(fn) ? null : [];
    else if (url.includes('/functions/v1/account-actions')) body = args.action === 'list_my_tickets' ? { tickets } : { events: [{ id: 'e1', kind: 'message', body: 'We are looking.', created_at: '2026-12-01T10:00:00Z', actor: 'staff' }] };
    else if (url.includes('/auth/v1/user')) body = USER;
    else if (url.includes('/profiles')) body = { id: USER.id, tier: 'free', role: 'user', display_name: 'Wanderer', is_founder: false, email: USER.email, avatar_url: null, email_notifications: true, model_preference: null, external_name: 'Wanderer' };
    await route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: JSON.stringify(body) });
  });
}

for (const [size, viewport] of [['a desk', DESK], ['a phone', PHONE]]) {
  test(`${size}: the Account: its parts, an opened ticket, an opened conversation`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await backend(page, { signedIn: true });
    await page.goto(`${CONFIGURED_URL}/compendium`);
    await page.goto(`${CONFIGURED_URL}/account`);
    const part = async (id) => {
      await page.locator(`main a[href="/account?section=${id}"]`).filter({ visible: true }).first().click();
      await at(page, `/account?section=${id}`);
    };
    const landed = where(page);
    await part('security');
    await part('support');
    await page.getByRole('button', { name: /Ticket 1/ }).first().click();
    await expect(page.getByText('We are looking.')).toBeVisible();
    await step(page, -1);
    await expect(page.getByRole('button', { name: /Ticket 2/ }).first()).toBeVisible();
    await at(page, '/account?section=support');
    await step(page, 1);
    await expect(page.getByText('We are looking.')).toBeVisible();
    await part('messages');
    await page.getByRole('button', { name: /Letter 1/ }).first().click();
    await expect(page.getByText('Words.', { exact: true }).last()).toBeVisible();
    await expect(page.getByRole('button', { name: /Letter 2/ })).toHaveCount(0);
    await step(page, -1);
    await expect(page.getByRole('button', { name: /Letter 2/ }).first()).toBeVisible();
    await at(page, '/account?section=messages');
    // the ticket left open behind it, its list, then the parts
    await step(page, -1); await at(page, '/account?section=support');
    await step(page, -1); await at(page, '/account?section=support');
    await expect(page.getByRole('button', { name: /Ticket 2/ }).first()).toBeVisible();
    await step(page, -1); await at(page, '/account?section=security');
    await step(page, -1); await at(page, landed);
    await step(page, -1); await at(page, '/compendium');
  });

  test(`${size}: the Library: a settlement opened, its pages, and the same place in the list`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const saves = Array.from({ length: 30 }, (_, i) => { const r = saveRecord({ ...town, name: `Town ${i}` }); return { ...r, id: `s-${i}`, settlement: { ...r.settlement, id: `s-${i}` } }; });
    await page.addInitScript(([a, s]) => { try { localStorage.setItem('settlement_mock_auth', a); if (!localStorage.getItem('dnd_settlement_saves')) localStorage.setItem('dnd_settlement_saves', s); } catch { /* private mode */ } }, [JSON.stringify(AUTH.paid), JSON.stringify(saves)]);
    await page.goto('/compendium');
    await site(page, 'Library').click();
    const row = page.getByText('Town 20', { exact: true }).first();
    await expect(row).toBeVisible({ timeout: 20_000 });
    await row.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const stood = await y(page);
    expect(stood, 'positive control: the list is scrolled').toBeGreaterThan(100);
    const visit = page.getByRole('button', { name: /(Visit|Open|Read).*Town 20\b|Town 20\b/ }).filter({ visible: true }).first();
    await visit.click();
    await at(page, '/settlements/s-20');
    await panel(page, 'overview');
    await group(page, 'World'); await panel(page, 'npcs');
    await group(page, 'Systems'); await panel(page, 'institutions');
    await step(page, -1); await panel(page, 'npcs');
    await step(page, -1); await panel(page, 'overview');
    await step(page, -1); await at(page, '/settlements');
    await expect(row).toBeVisible();
    await near(page, stood);
    await step(page, -1); await at(page, '/compendium');
  });

  test(`${size}: the Gallery: a settlement opened, its pages, the same place in the list; a maker's page likewise`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await backend(page);
    for (const list of ['/gallery', '/gallery/by/MarrowQuill']) {
      await page.goto(`${CONFIGURED_URL}/compendium`);
      if (list === '/gallery') await site(page, 'Gallery').click(); else await page.goto(`${CONFIGURED_URL}${list}`);
      const card = page.getByRole('button', { name: /Town 9\b/ }).filter({ visible: true }).first();
      await expect(card).toBeVisible({ timeout: 20_000 });
      await card.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      const stood = await y(page);
      expect(stood, 'positive control: the list is scrolled').toBeGreaterThan(100);
      await card.click();
      await at(page, '/gallery/town-9');
      await panel(page, 'overview');
      await group(page, 'World'); await panel(page, 'npcs');
      await step(page, -1); await panel(page, 'overview');
      await step(page, -1); await at(page, list);
      await expect(card).toBeVisible({ timeout: 20_000 });
      await near(page, stood);
      await step(page, -1); await at(page, '/compendium');
    }
  });

  test(`${size}: About and the Guide: one section at a time, then the page before`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/compendium');
    await site(page, 'About').click();
    await at(page, '/about/what-this-is');
    for (const path of ['/about/what-this-is', '/about/guide']) {
      if (path === '/about/guide') await page.goto(path);
      const jump = page.locator('nav.sg-jump');
      const fold = jump.locator('summary');
      const press = async (i) => {
        const link = jump.locator('a').nth(i);
        await expect(jump).toBeVisible();
        if (await fold.count()) await expect(async () => { if (!(await link.isVisible())) await fold.click(); await expect(link).toBeVisible({ timeout: 500 }); }).toPass();
        const to = await link.getAttribute('href');
        await link.click();
        await at(page, `${path}${to}`);
        await page.waitForTimeout(400);
        return { to, y: await y(page) };
      };
      const first = await press(0);
      const second = await press(1);
      expect(second.y).not.toBe(first.y);
      await step(page, -1);
      await at(page, `${path}${first.to}`);
      await near(page, first.y);
      await step(page, -1);
      await at(page, path);
    }
    await step(page, -1);
    await at(page, '/about/what-this-is');
    await step(page, -1);
    await at(page, '/compendium');
  });
}
