/**
 * e2e/private-messages.spec.js: THE WHOLE ROAD OF THE MESSAGES PAGE in a real browser (MESSAGES 2; the owner's order of
 * 2026-12-23), at 390 and at 1280 wide: the number in the arrow, a conversation opened and answered, a message written, forwarded,
 * archived, moved back and deleted, a person blocked, who can write to one; and the road from a person's page in the Gallery to the sent message
 * (MESSAGES 3). The calls of the contract are answered here, from memory, on the
 * configured client of :5174; no request reaches a server. In every state nothing scrolls sideways, and every press is 44 px high on a
 * phone and the shared button's own 40 px at a desk (the page had a height of its own until 2026-12-25).
 */
import { test, expect } from '@playwright/test';
import { MOCK_HOST } from './support/pageProof.js';
import { CONFIGURED_URL } from '../playwright.config.js';

test.use({ baseURL: CONFIGURED_URL });

const USER = { id: '11111111-1111-4111-8111-111111111111', aud: 'authenticated', role: 'authenticated', email: 'gm@example.test', user_metadata: {}, app_metadata: {} };

/** The server's side of the contract, as far as the road goes. */
function mailServer() {
  const state = { from: 'anyone', blocks: [], sent: [], calls: [] };
  const row = (source, id, who, subject, excerpt, at, unread, more = {}) => ({ key: `${source}:${id}`, source, id, who, subject, excerpt, at, unread, archived: false,
    kind: null, message_class: null, settlement_slug: null, settlement_name: null, folder: 'inbox', ...more });
  const rows = [
    row('person', 't1', 'BenOfTheHill', 'Your crisis in Harrowmere', 'I ran it last night and the granary fire took them all by surprise.', '2026-12-22T18:20:00Z', true),
    row('reply', 'r1', 'Ann_Writes', '', 'Agreed, the ferryman is the best of them.', '2026-12-22T09:10:00Z', true, { kind: 'reply', settlement_slug: 'harrowmere-x1', settlement_name: 'Harrowmere' }),
    row('site', 's1', 'SettlementForge', 'About your Gallery item', 'Please reply with context.', '2026-12-21T12:00:00Z', true, { kind: 'direct', message_class: 'service' }),
    row('person', 't2', 'MarrowQuill', 'Thank you', 'The map of the lower town was just what we needed.', '2026-12-20T20:00:00Z', false),
  ];
  const message = (id, mine, body, at) => ({ id, mine, body, at, reported: false, forwarded: null });
  const threads = {
    t1: { id: 't1', subject: 'Your crisis in Harrowmere', name: 'BenOfTheHill', can_write: true, blocked: false, archived: false, messages: [
      message('m1', true, '<p>Do tell me how it went.</p>', '2026-12-21T10:00:00Z'),
      message('m2', false, '<p>I ran it <b>last night</b>.</p><blockquote>Who holds the key?</blockquote>', '2026-12-22T18:20:00Z')] },
    t2: { id: 't2', subject: 'Thank you', name: 'MarrowQuill', can_write: true, blocked: false, archived: false, messages: [
      message('m3', false, '<p>The map of the lower town was just what we needed.</p>', '2026-12-20T20:00:00Z')] },
  };
  const unread = (source) => rows.filter((r) => r.source === source && r.unread && r.folder === 'inbox').length;
  const answers = {
    get_my_mail_counts: () => [{ people: unread('person'), site: unread('site'), replies: unread('reply') }],
    list_my_mail: (a) => rows.filter((r) => r.folder === a.p_folder && (!a.p_source || r.source === a.p_source)),
    get_my_mail_thread: (a) => threads[a.p_thread] ?? null,
    get_my_operator_message: () => [{ id: 's1', kind: 'direct', message_class: 'service', sender_role: 'admin', subject: 'About your Gallery item', body: 'Please reply with context.', created_at: '2026-12-21T12:00:00Z', read_at: null }],
    find_person_to_write: (a) => (['SF-1234567', 'MARROWQUILL'].includes(a.p_to.toUpperCase()) ? [{ name: 'MarrowQuill' }] : []),
    list_gallery_by_maker_name: (a) => (a.maker_name.toUpperCase() === 'MARROWQUILL' ? { maker_name: 'MarrowQuill', settlement_count: 0, settlements: [], takes_messages: true } : null),
    send_private_message: (a) => {
      state.sent.push(a);
      if (a.p_thread) threads[a.p_thread].messages.push(message(`n${state.sent.length}`, true, a.p_body, '2026-12-23T08:00:00Z'));
      return [{ thread: a.p_thread || 't9', message: `n${state.sent.length}`, at: '2026-12-23T08:00:00Z' }];
    },
    set_my_mail_state: (a) => {
      const hit = rows.filter((r) => r.source === a.p_source && a.p_ids.includes(r.id));
      for (const r of hit) {
        if (a.p_state === 'read' || a.p_state === 'unread') r.unread = a.p_state === 'unread';
        else r.folder = { archived: 'archive', inbox: 'inbox', deleted: 'gone' }[a.p_state];
      }
      return hit.length;
    },
    block_person_in_mail: (a) => { state.blocks.push({ id: 'b1', name: threads[a.p_thread].name, at: '2026-12-23T08:00:00Z' }); return null; },
    unblock_person_in_mail: () => { state.blocks = []; return null; },
    list_my_mail_blocks: () => state.blocks,
    get_my_mail_settings: () => [{ messages_from: state.from, account_id: 'SF-7654321', public_name: 'Wanderer' }],
    set_my_mail_from: (a) => { state.from = a.p_from; return state.from; },
  };
  return { state, answers };
}

/** Signed in on the configured client, every request to the backend answered here. */
async function signIn(page, { state, answers }) {
  const now = Math.floor(Date.now() / 1000);
  await page.addInitScript((session) => {
    try { localStorage.setItem('sb-mock-auth-token', JSON.stringify(session)); } catch { /* no storage: the page stays signed out and the road fails */ }
  }, { access_token: 'mock', token_type: 'bearer', expires_in: 86400, expires_at: now + 86400, refresh_token: 'mock', user: USER });
  await page.route(`https://${MOCK_HOST}/**`, async (route) => {
    const url = route.request().url();
    const name = /rpc\/([a-z_]+)/.exec(url)?.[1];
    let body = [];
    if (name) {
      state.calls.push(name);
      let args = {};
      try { args = route.request().postDataJSON() || {}; } catch { args = {}; }
      body = answers[name] ? answers[name](args) : null;
    } else if (url.includes('/auth/v1/user')) body = USER;
    else if (url.includes('/profiles')) body = { id: USER.id, tier: 'free', role: 'user', display_name: 'Wanderer', is_founder: false, email: USER.email, avatar_url: null, email_notifications: true, model_preference: null, external_name: 'Wanderer' };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}

/** Nothing scrolls sideways; on a phone every press and field of the page is a finger's height, at a desk every press the shared button's. */
async function standsWell(page, where) {
  const phone = page.viewportSize().width <= 600;
  const got = await page.evaluate(([floor, parts]) => ({
    over: document.documentElement.scrollWidth - window.innerWidth,
    presses: document.querySelectorAll('.mail button').length,
    small: [...document.querySelectorAll(parts)]
      .map((el) => [el.getAttribute('aria-label') || el.textContent, el.getBoundingClientRect().height])
      .filter(([, h]) => h > 0 && h < floor),
  }), [phone ? 43.5 : 39.5, `.mail button, .mail a, .mail .mail-tick, .mail .mail-all${phone ? ', .mail input:not([type=checkbox]), .mail select' : ''}`]);
  expect(got.presses, `${where}: the page is drawn`).toBeGreaterThan(1);
  expect(got.over, `${where}: nothing scrolls sideways`).toBeLessThanOrEqual(0);
  expect(got.small, `${where}: every press is ${phone ? 44 : 40} px high`).toEqual([]);
}

for (const width of [390, 1280]) {
  test(`the whole road at ${width}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    const server = mailServer();
    const { state } = server;
    await signIn(page, server);
    const button = (name, exact = true) => page.locator('.mail').getByRole('button', { name, exact });
    const plate = (count) => page.getByRole('button', { name: count ? new RegExp(`Account menu, ${count} unread messages?$`) : /Account menu$/ });

    await test.step('at a page\'s load the counts alone, once, and the number in the plate', async () => {
      await page.goto('/pricing');
      await expect(plate(3)).toContainText('(3)');
      expect(state.calls.filter((c) => /mail/.test(c))).toEqual(['get_my_mail_counts']);
    });

    await test.step('the list', async () => {
      await page.goto('/account?section=messages');
      await expect(page.locator('.mail-row')).toHaveCount(4);
      await expect(button('Inbox, 3 unread messages')).toContainText('(3)');
      await expect(button('Other people, 1 unread message')).toContainText('(1)');
      await standsWell(page, 'the list');
    });

    await test.step('a conversation opened: the number falls; an answer, with a quote', async () => {
      await button(/^BenOfTheHill: /, false).click();
      await expect(plate(2)).toContainText('(2)');
      await expect(page.locator('.mail-thread > li')).toHaveCount(2);
      await standsWell(page, 'a conversation');
      await button('Reply').click();
      await page.getByRole('textbox', { name: 'Message' }).click();
      await page.keyboard.type('The reeve does.');
      await button('Quote').click();
      await expect(button('Quote')).toHaveAttribute('aria-pressed', 'true');
      await standsWell(page, 'an answer');
      await button('Send').click();
      await expect(page.locator('.mail').getByText('Sent.', { exact: true })).toBeVisible();
      await expect(page.locator('.mail-thread > li')).toHaveCount(3);
      expect(state.sent.at(-1)).toMatchObject({ p_thread: 't1', p_to: null });
      expect(state.sent.at(-1).p_body).toMatch(/^<blockquote>(<p>)?The reeve does\.(<\/p>)?<\/blockquote>$/);
    });

    await test.step('a message forwarded', async () => {
      await button('Forward').nth(1).click();
      await expect(page.getByRole('region', { name: 'Forwarded message' })).toContainText('From BenOfTheHill, 22 Dec 2026');
      await page.getByLabel('To', { exact: true }).fill('SF-1234567');
      await page.keyboard.press('Enter');
      await expect(page.locator('.mail-found')).toHaveText('MarrowQuill');
      await page.getByRole('textbox', { name: 'Message' }).click();
      await page.keyboard.type('See this.');
      await standsWell(page, 'a forward');
      await button('Send').click();
      await expect(page.locator('.mail').getByText('Sent.', { exact: true })).toBeVisible();
      expect(state.sent.at(-1)).toMatchObject({ p_to: 'SF-1234567', p_forward_source: 'person', p_forward_id: 'm2' });
    });

    await test.step('a new message: nobody found, then somebody; a draft asks before it is left', async () => {
      await button('Write a message').click();
      await page.getByLabel('To', { exact: true }).fill('SF-0000000');
      await button('Find').click();
      await expect(page.getByRole('alert')).toHaveText("No one found. Check the spelling. Some people do not take messages.");
      await expect(button('Send')).toBeDisabled();
      await button('Cancel').click();
      await expect(page.getByRole('group', { name: 'Leave this page?' })).toBeVisible();
      await standsWell(page, 'the question');
      await button('Keep writing').click();
      await page.getByLabel('To', { exact: true }).fill(' sf-1234567 ');
      await button('Find').click();
      await expect(page.locator('.mail-found')).toHaveText('MarrowQuill');
      await page.getByLabel('Subject', { exact: true }).fill('The lower town');
      await page.getByRole('textbox', { name: 'Message' }).click();
      await page.keyboard.type('May I use it?');
      await button('Send').click();
      await expect(page.locator('.mail').getByText('Sent.', { exact: true })).toBeVisible();
      expect(state.sent.at(-1)).toMatchObject({ p_subject: 'The lower town', p_forward_id: null });
    });

    await test.step('the browser\'s Back goes back one of them, and a draft asks first', async () => {
      await button('Sent').click();
      await expect(button('Sent')).toHaveAttribute('aria-pressed', 'true');
      await button('Write a message').click();
      await page.getByLabel('Subject', { exact: true }).fill('Half a thought');
      await page.goBack();
      await page.getByRole('group', { name: 'Leave this page?' }).getByRole('button', { name: 'Discard message' }).click();
      await expect(button('Sent')).toHaveAttribute('aria-pressed', 'true');
      await page.goBack();
      await expect(button(/^Inbox/, false)).toHaveAttribute('aria-pressed', 'true');
      await button(/^BenOfTheHill: /, false).click();
      await expect(page.locator('.mail-thread')).toBeVisible();
      await page.reload();
      await expect(page.locator('.mail-thread'), 'loaded again, it stands where it stood').toBeVisible();
      await page.goBack();
      await expect(page.locator('.mail-row').first()).toBeVisible();
      await expect(page).toHaveURL(/\/account\?section=messages$/);
    });

    await test.step('ticked, archived, moved back, deleted', async () => {
      const tick = () => page.getByRole('checkbox', { name: 'MarrowQuill: Thank you' });
      await tick().check();
      await standsWell(page, 'ticked');
      await button('Archive').nth(1).click();
      await expect(page.locator('.mail-row')).toHaveCount(3);
      await button('Archive').click();
      await tick().check();
      await button('Move to inbox').click();
      await expect(page.locator('.mail').getByText('Nothing archived.')).toBeVisible();
      await button(/^Inbox/, false).click();
      await tick().check();
      await button('Delete').click();
      await page.getByRole('group', { name: 'Delete this conversation?' }).getByRole('button', { name: 'Delete' }).click();
      await expect(page.locator('.mail-row')).toHaveCount(3);
    });

    await test.step('a person blocked, and let back in', async () => {
      await button(/^BenOfTheHill: /, false).click();
      await button('Block').click();
      await page.getByRole('group', { name: 'Block BenOfTheHill?' }).getByRole('button', { name: 'Block' }).click();
      // RE-AIMED (f739281c81, the words of messages): old, "Blocked."; new, the line says where it is taken back
      await expect(page.locator('.mail').getByText('You blocked BenOfTheHill. To write again, unblock them at the foot of Messages.', { exact: true })).toBeVisible();
      await button('Back to messages').click();
      await button('Unblock BenOfTheHill').click();
      await expect(button('Unblock BenOfTheHill')).toHaveCount(0);
    });

    await test.step('who can write: three choices, each with its line; on "No one", no writing', async () => {
      await expect(page.locator('.mail').getByText('People can find you by your public name, Wanderer, or by your account ID.')).toBeVisible();
      await button('People with my account ID').click();
      await expect(page.locator('.mail').getByText('Only people who have your account ID can start a conversation with you.')).toBeVisible();
      await standsWell(page, 'people with the account ID');
      await button('No one').click();
      await expect(button('No one')).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.mail').getByText(/^No one can find you or write to you/)).toBeVisible();
      await button('Write a message').click();
      await expect(page.getByRole('alert')).toHaveText('“Who can write to you” is set to “No one”, so you cannot write either. Change it at the foot of Messages.');
      await standsWell(page, 'no one can write');
    });
  });

  test(`from a person's page to the sent message at ${width}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    const server = mailServer();
    const { state } = server;
    await signIn(page, server);
    const button = (name) => page.locator('.mail').getByRole('button', { name, exact: true });
    const finds = () => state.calls.filter((c) => c === 'find_person_to_write').length;

    await page.goto('/gallery/by/marrowquill');
    await expect(page.getByRole('heading', { level: 1, name: 'Settlements by MarrowQuill' })).toBeVisible();
    const write = page.getByRole('link', { name: 'Write a message' });
    await expect(write).toBeVisible();
    expect((await write.boundingBox()).height).toBeGreaterThanOrEqual(43.5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await write.click();
    await expect(page).toHaveURL(/\/account\?section=messages&to=MarrowQuill$/);
    await expect(page.getByLabel('To', { exact: true })).toHaveValue('MarrowQuill');
    await expect(page.locator('.mail-found')).toHaveText('MarrowQuill');
    expect(finds(), 'looked up once').toBe(1);
    expect(state.sent, 'an address sends nothing').toEqual([]);
    await standsWell(page, 'the writing page with a name');
    await page.getByLabel('Subject', { exact: true }).fill('The lower town');
    await page.getByRole('textbox', { name: 'Message' }).click();
    await page.keyboard.type('May I use it?');
    await button('Send').click();
    await expect(page.locator('.mail').getByText('Sent.', { exact: true })).toBeVisible();
    expect(state.sent).toHaveLength(1);
    expect(state.sent[0]).toMatchObject({ p_to: 'MarrowQuill', p_thread: null, p_subject: 'The lower town' });
    await page.goBack();
    await expect(page, 'Back is the person\'s page').toHaveURL(/\/gallery\/by\/marrowquill$/);
  });
}
