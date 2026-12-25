/**
 * e2e/support-pictures.spec.js: PICTURES ON A MESSAGE TO SUPPORT, in a real browser (the owner's order of 2026-12-25). Chosen, dropped and
 * pasted; taken off again; a file that is no picture and a fifth picture refused beside the field; a send that fails and keeps
 * everything; what leaves the browser is a plain JPEG of at most 2000 px with nothing of the file's own words; a new ticket, a reply and the
 * thread in Account; the staff's desk; a phone. The configured client of :5174: every call is answered here, none reaches a server.
 */
import { test, expect } from '@playwright/test';
import { MOCK_HOST } from './support/pageProof.js';
import { CONFIGURED_URL } from '../playwright.config.js';

test.use({ baseURL: CONFIGURED_URL });
test.beforeEach(({}, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself'); });

const USER = { id: '11111111-1111-4111-8111-111111111111', aud: 'authenticated', role: 'authenticated', email: 'gm@example.test', user_metadata: {}, app_metadata: {} };
const NAME = new RegExp(`^${USER.id}/[0-9a-f-]{36}\\.jpg$`);
const SECRET = 'GPS 51.5N 0.12W';

/** Signed in, every request to the backend answered here. `state` says what fails, and keeps what was asked. */
async function signIn(page, { role = 'user', events = [] } = {}) {
  const state = { uploads: [], sent: [], actions: [], failUpload: false, failSend: false, events };
  const now = Math.floor(Date.now() / 1000);
  await page.addInitScript((session) => {
    localStorage.setItem('sb-mock-auth-token', JSON.stringify(session));
    // what leaves the browser, byte for byte: the test reads it from the page, since a request's file is not told to it
    window.sentPictures = [];
    const real = window.fetch;
    window.fetch = async (url, init) => {
      if (init?.body instanceof FormData) for (const part of init.body.values()) if (part instanceof Blob) window.sentPictures.push(part);
      return real(url, init);
    };
  }, { access_token: 'mock', token_type: 'bearer', expires_in: 86400, expires_at: now + 86400, refresh_token: 'mock', user: USER });
  const picture = await png(page, 900, 600);
  await page.route(`https://${MOCK_HOST}/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    const upload = /\/storage\/v1\/object\/support-pictures\/(.+)$/.exec(url.pathname);
    if (upload && request.method() === 'POST') {
      if (state.failUpload) return json({ statusCode: '403', error: 'Unauthorized', message: 'new row violates row-level security policy' }, 400);
      state.uploads.push(upload[1]);
      return json({ Key: upload[1], Id: 'x' });
    }
    if (url.pathname.startsWith('/storage/v1/object/sign/')) return route.fulfill({ status: 200, contentType: 'image/png', body: picture });
    if (url.pathname.endsWith('/rpc/send_support_message') || (url.pathname.endsWith('/support_messages') && request.method() === 'POST')) {
      if (state.failSend) return json({ message: 'down', code: '500' }, 500);
      state.sent.push({ road: url.pathname.split('/').pop(), ...request.postDataJSON() });
      return json('22222222-2222-4222-8222-222222222222');
    }
    if (/\/functions\/v1\/(account|admin)-actions$/.test(url.pathname) && request.method() === 'POST') {
      const body = request.postDataJSON();
      state.actions.push(body);
      const ticket = { id: 't1', ticket_number: 'SF-000007', subject: 'The map is blank', status: 'new', priority: 'normal', email_masked: 'g***@example.test' };
      return json({ success: true, tickets: [ticket], events: state.events, ticket });
    }
    if (url.pathname.endsWith('/auth/v1/user')) return json(USER);
    if (url.pathname.endsWith('/profiles')) return json({ id: USER.id, tier: 'free', role, display_name: 'Wanderer', is_founder: false, email: USER.email, avatar_url: null, email_notifications: true, model_preference: null, external_name: 'Wanderer' });
    return json(url.pathname.includes('/rpc/') ? null : []);
  });
  return state;
}

/** A real picture of this size, drawn by the browser. */
async function drawn(page, width, height, type) {
  const base64 = await page.evaluate(({ width: w, height: h, type: t }) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#c9a24c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#5a2a10'; ctx.font = `${Math.round(h / 6)}px serif`; ctx.fillText('The map is blank', w / 12, h / 2);
    return canvas.toDataURL(t, 0.9).split(',')[1];
  }, { width, height, type });
  return Buffer.from(base64, 'base64');
}
const png = (page, w, h) => drawn(page, w, h, 'image/png');
/** A photograph with the words a camera writes into it, right after the file's first two bytes. */
async function photo(page, w, h) {
  const plain = await drawn(page, w, h, 'image/jpeg');
  const words = Buffer.from(`Exif\0\0${SECRET}`, 'latin1');
  const head = Buffer.from([0xff, 0xe1, 0, words.length + 2]);
  return Buffer.concat([plain.subarray(0, 2), head, words, plain.subarray(2)]);
}
/** A file let fall on, or pasted into, the message. */
const give = (page, kind, { name, type, bytes, text }) => page.getByRole('textbox', { name: 'Message' }).evaluate((field, file) => {
  const data = new DataTransfer();
  if (file.bytes) data.items.add(new File([Uint8Array.from(atob(file.bytes), (c) => c.charCodeAt(0))], file.name, { type: file.type }));
  if (file.text) data.setData('text/plain', file.text);
  const event = file.kind === 'paste' ? new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })
    : new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true });
  field.dispatchEvent(event);
  return event.defaultPrevented;
}, { kind, name, type, text, bytes: bytes?.toString('base64') });

const choose = (page, files) => page.locator('input[type=file][multiple]').setInputFiles(files);
const thumbs = (page) => page.getByRole('img', { name: /^Picture \d, / });
const sentPictures = (page) => page.evaluate(() => Promise.all(window.sentPictures.map(async (blob) => {
  const { width, height } = await createImageBitmap(blob);
  return { type: blob.type, size: blob.size, width, height, words: new TextDecoder('latin1').decode(await blob.arrayBuffer()).includes('GPS') };
})));

/** Nothing scrolls sideways, and on a phone every press of the form is a finger's height. */
async function standsWell(page, where) {
  const got = await page.evaluate(() => ({
    over: document.documentElement.scrollWidth - window.innerWidth,
    small: [...document.querySelectorAll('main button, .sg button')].map((el) => [el.textContent, el.getBoundingClientRect().height]).filter(([, h]) => h > 0 && h < 43.5),
  }));
  expect(got.over, `${where}: nothing scrolls sideways`).toBeLessThanOrEqual(0);
  if (page.viewportSize().width < 500) expect(got.small, `${where}: every press is 44 px high`).toEqual([]);
}

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`the Support page at ${width}: chosen, dropped, pasted, taken off, refused, kept through a failure, sent`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const state = await signIn(page);
    await page.goto('/feedback');
    const message = page.getByRole('textbox', { name: 'Message' });
    const send = page.getByRole('button', { name: 'Send', exact: true });
    await message.fill('The map stays blank.');

    await test.step('chosen, by the keyboard: the browser is asked for pictures', async () => {
      const asked = page.waitForEvent('filechooser'); // before the Tab: the listener is laid a moment after it is asked for
      await message.press('Tab');
      await expect(page.getByRole('button', { name: 'Add pictures' })).toBeFocused();
      await page.keyboard.press('Enter');
      const chooser = await asked;
      expect(chooser.isMultiple()).toBe(true);
      await chooser.setFiles([{ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: await photo(page, 3000, 1500) }]);
      await expect(thumbs(page)).toHaveCount(1);
      await expect(page.getByRole('img', { name: 'Picture 1, photo.jpg' })).toBeVisible();
    });

    await test.step('dropped, and pasted; words pasted stay words', async () => {
      expect(await give(page, 'drop', { name: 'map.png', type: 'image/png', bytes: await png(page, 400, 300) })).toBe(true);
      await expect(thumbs(page)).toHaveCount(2);
      expect(await give(page, 'paste', { name: 'image.png', type: 'image/png', bytes: await png(page, 300, 700) })).toBe(true);
      await expect(thumbs(page)).toHaveCount(3);
      expect(await give(page, 'paste', { name: 'image.png', type: 'image/png', bytes: await png(page, 30, 30), text: 'words' })).toBe(false);
      await expect(thumbs(page)).toHaveCount(3);
    });

    await test.step('no picture, and one that cannot be read: a sentence beside the field, and everything stands', async () => {
      await choose(page, [{ name: 'notes.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') }]);
      await expect(page.getByRole('alert')).toHaveText('“notes.pdf” is not a PNG, JPEG or WebP picture.');
      await choose(page, [{ name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') }]);
      await expect(page.getByRole('alert')).toHaveText('“broken.png” could not be read as a picture.');
      await expect(thumbs(page)).toHaveCount(3);
      await expect(message).toHaveValue('The map stays blank.');
    });

    await test.step('too many: the fourth is taken and the fifth refused', async () => {
      const small = await png(page, 50, 50);
      await choose(page, ['four.png', 'five.png'].map((name) => ({ name, mimeType: 'image/png', buffer: small })));
      await expect(page.getByRole('alert')).toHaveText('A message can carry four pictures.');
      await expect(thumbs(page)).toHaveCount(4);
      await standsWell(page, 'four pictures');
      await page.screenshot({ path: test.info().outputPath(`support-${width}.png`), fullPage: true });
    });

    await test.step('taken off: the press goes back to where pictures are added', async () => {
      await page.getByRole('button', { name: 'Remove Picture 2, map.png' }).click();
      await expect(thumbs(page)).toHaveCount(3);
      await expect(page.getByRole('alert')).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Add pictures' })).toBeFocused();
      await expect(page.getByRole('img', { name: 'Picture 2, image.png' })).toBeVisible();
    });

    await test.step('pictures that do not go through: nothing is sent, and all of it stands', async () => {
      state.failUpload = true;
      await send.click();
      await expect(page.getByRole('alert')).toHaveText('Nothing was sent, because the pictures did not go through. Try again, or remove them.');
      expect(state.sent).toEqual([]);
      state.failUpload = false;
      state.failSend = true;
      await send.click();
      await expect(page.getByRole('alert')).toHaveText('The message was not sent. Try again.');
      await expect(thumbs(page)).toHaveCount(3);
      await expect(message).toHaveValue('The map stays blank.');
      state.failSend = false;
    });

    await test.step('sent: one call, the message with its three pictures', async () => {
      await page.evaluate(() => { window.sentPictures = []; });
      await send.click();
      await expect(page.getByText(/^Message sent\./)).toBeVisible();
      expect(state.sent).toHaveLength(1);
      expect(state.sent[0]).toMatchObject({ road: 'send_support_message', p_message: 'The map stays blank.', p_email: USER.email, p_category: 'other' });
      expect(state.sent[0].p_pictures).toEqual(expect.arrayContaining(state.uploads.slice(-3)));
      expect(state.sent[0].p_pictures).toHaveLength(3);
      for (const name of state.sent[0].p_pictures) expect(name).toMatch(NAME);
      const out = (await sentPictures(page)).sort((a, b) => b.width - a.width); // they go up side by side
      expect(out.map(({ type, width: w, height: h, words }) => [type, w, h, words])).toEqual([
        ['image/jpeg', 2000, 1000, false], ['image/jpeg', 300, 700, false], ['image/jpeg', 50, 50, false]]);
      await page.getByRole('button', { name: 'Send another' }).click();
      await expect(thumbs(page)).toHaveCount(0);
    });
  });

  test(`Account at ${width}: a new ticket, the thread, a reply`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const sign = (n) => `https://${MOCK_HOST}/storage/v1/object/sign/support-pictures/${USER.id}/${n}.jpg?token=t`;
    const state = await signIn(page, { events: [
      { id: 't1', author_role: 'user', kind: 'user_reply', visibility: 'user', body: 'The map stays blank.', pictures: [sign(1), sign(2)] },
      { id: 'e1', author_role: 'support', kind: 'user_reply', visibility: 'user', body: 'Which browser is it?' }] });
    await page.goto('/account?section=support');
    await page.getByRole('button', { name: 'New ticket' }).click();
    await page.getByRole('textbox', { name: 'Subject' }).fill('The map is blank');
    await page.getByRole('textbox', { name: 'Message' }).fill('It is blank.');
    await choose(page, [{ name: 'map.png', mimeType: 'image/png', buffer: await png(page, 400, 300) }]);
    await expect(thumbs(page)).toHaveCount(1);
    await page.screenshot({ path: test.info().outputPath(`ticket-${width}.png`), fullPage: true });
    await page.getByRole('button', { name: 'Create ticket' }).click();
    await page.getByRole('button', { name: /The map is blank/ }).click();
    const made = state.actions.find((a) => a.action === 'create_ticket');
    expect(made.pictures).toEqual(state.uploads);
    expect(made.pictures[0]).toMatch(NAME);

    const second = page.getByRole('button', { name: 'Picture 2 of 2' });
    await expect(second).toHaveAttribute('aria-expanded', 'false');
    await second.click();
    await expect(second).toHaveAttribute('aria-expanded', 'true');
    const whole = page.getByRole('img', { name: 'Picture 2 of 2, whole' });
    await expect(whole).toBeVisible();
    // whole, in its place: its own shape, and no box cuts it
    const got = await whole.evaluate((img) => {
      const { width: w, height: h } = img.getBoundingClientRect();
      const box = img.closest('[style*="overflow-y"]');
      return { shape: w / h, cut: box.scrollHeight - box.clientHeight };
    });
    expect(got.shape).toBeCloseTo(1.5, 1);
    expect(got.cut).toBeLessThanOrEqual(1);
    await standsWell(page, 'the thread');
    await page.screenshot({ path: test.info().outputPath(`thread-${width}.png`), fullPage: true });
    await second.click();
    await expect(whole).toHaveCount(0);

    await page.getByRole('textbox', { name: 'Your reply' }).fill('Firefox.');
    await choose(page, [{ name: 'about.png', mimeType: 'image/png', buffer: await png(page, 200, 100) }]);
    await expect(thumbs(page)).toHaveCount(1);
    await page.getByRole('button', { name: 'Reply', exact: true }).click();
    await expect(thumbs(page)).toHaveCount(0);
    expect(state.actions.find((a) => a.action === 'reply_ticket')).toMatchObject({ ticketId: 't1', body: 'Firefox.', pictures: [state.uploads.at(-1)] });
  });
}

test("the staff's desk: a ticket's pictures, small, each opening whole in its place", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const sign = (n) => `https://${MOCK_HOST}/storage/v1/object/sign/support-pictures/${USER.id}/${n}.jpg?token=t`;
  await signIn(page, { role: 'admin', events: [
    { id: 't1', author_role: 'user', kind: 'user_reply', visibility: 'user', body: 'The map stays blank.', pictures: [sign(1)] },
    { id: 'e1', author_role: 'user', kind: 'user_reply', visibility: 'user', body: 'And here.', pictures: [sign(2), sign(3)] }] });
  await page.goto('/admin');
  await page.getByRole('button', { name: 'Accounts and support' }).click();
  await page.getByRole('button', { name: 'Show tickets' }).click();
  await page.getByRole('row', { name: /The map is blank/ }).click();
  await page.getByRole('button', { name: 'Picture 1 of 1' }).click();
  const whole = page.getByRole('img', { name: /, whole$/ });
  await expect(whole).toHaveAttribute('src', sign(1));
  // one at a time: the next opened puts the first away
  await page.getByRole('button', { name: 'Picture 2 of 2' }).click();
  await expect(whole).toHaveCount(1);
  await expect(whole).toHaveAttribute('src', sign(3));
  expect(await whole.evaluate((img) => { const box = img.closest('[style*="overflow-y"]'); return box.scrollHeight - box.clientHeight; })).toBeLessThanOrEqual(1);
  await page.screenshot({ path: test.info().outputPath('desk.png') });
});

test('with no picture the message takes the road it took before', async ({ page }) => {
  const state = await signIn(page);
  await page.goto('/feedback');
  await page.getByRole('textbox', { name: 'Message' }).fill('Thank you.');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByText(/^Message sent\./)).toBeVisible();
  expect(state.sent.map((s) => s.road)).toEqual(['support_messages']);
  expect(state.uploads).toEqual([]);
});
