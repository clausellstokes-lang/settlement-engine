/**
 * @vitest-environment jsdom
 *
 * unsubscribePage.test.js: the link in an announcement mail opens a page of the site, whose one button posts the
 * link's token to the `unsubscribe` function and then says that function's own sentences. The function's own address
 * is no page: its host sends HTML as plain text.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderOperatorMessageEmail } from '../../supabase/functions/_shared/operatorMessageEmail.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const html = readFileSync(join(ROOT, 'public/unsubscribe.html'), 'utf8');
const script = readFileSync(join(ROOT, 'public/unsubscribe.js'), 'utf8');
const TOKEN = '11111111-1111-4111-8111-111111111111';
const settle = async () => { for (let i = 0; i < 6; i += 1) await new Promise((r) => { setTimeout(r, 0); }); };
const answer = (status, title, words) => ({ status, text: async () => `<html><body><main><h1>${title}</h1><p>${words}</p></main></body></html>` });

function open(hash, server = 'https://project.supabase.co') {
  window.history.replaceState(null, '', `/unsubscribe.html${hash}`);
  document.body.innerHTML = /<body>([\s\S]*)<\/body>/.exec(html)[1].replace(/<noscript>[\s\S]*?<\/noscript>/, '');
  new Function(script.replace('%VITE_SUPABASE_URL%', server))();
  return document.querySelector('button');
}
const said = () => [document.querySelector('h1').textContent, document.querySelector('#line').textContent];

describe('the unsubscribe page', () => {
  beforeEach(() => { vi.stubGlobal('fetch', vi.fn()); });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('is what the mail links to, while the one-click header stays on the function', () => {
    const fn = `https://project.supabase.co/functions/v1/unsubscribe?token=${TOKEN}&category=product_updates`;
    const mail = renderOperatorMessageEmail({
      messageClass: 'announcement', subject: 'News', body: 'Body', unsubscribeUrl: fn,
      accountUrl: 'https://settlementforge.com/?view=account&section=messages',
    });
    expect(mail.text).toContain(`https://settlementforge.com/unsubscribe.html#token=${TOKEN}&category=product_updates`);
    expect(mail.text.includes('supabase.co')).toBe(false);
    expect(mail.headers['List-Unsubscribe']).toBe(`<${fn}>`);
  });

  it('asks first, posts the token at the press, and says what the function says', async () => {
    fetch.mockResolvedValue(answer(200, 'You are unsubscribed', 'You will get no more emails of this kind.'));
    const button = open(`#token=${TOKEN}&category=product_updates`);
    expect(said()).toEqual(['Unsubscribe', 'Stop announcements by email?']);
    expect(window.location.href.endsWith('/unsubscribe.html')).toBe(true); // the address holds no token once it is read
    expect([button.hidden, button.textContent]).toEqual([false, 'Unsubscribe']);
    expect(fetch).toHaveBeenCalledTimes(0);
    button.click();
    await settle();
    expect(fetch.mock.calls).toEqual([[`https://project.supabase.co/functions/v1/unsubscribe?token=${TOKEN}&category=product_updates`, { method: 'POST' }]]);
    expect(said()).toEqual(['You are unsubscribed', 'You will get no more emails of this kind.']);
    expect(button.hidden).toBe(true);
    expect(document.body.innerHTML.includes(TOKEN)).toBe(false);
  });

  it('keeps the button where a second press can help', async () => {
    fetch.mockResolvedValueOnce(answer(503, 'You are still subscribed', 'Your preference was not changed.')).mockRejectedValueOnce(new TypeError('offline'));
    const button = open(`#token=${TOKEN}`);
    button.click();
    await settle();
    expect([said()[0], button.hidden, button.disabled]).toEqual(['You are still subscribed', false, false]);
    button.click();
    await settle();
    expect([said()[1], button.hidden, button.disabled]).toEqual(['Check your connection, then try again.', false, false]);
  });

  it('a link without a token gives no button', () => {
    const button = open('#token=nope');
    expect([...said(), button.hidden]).toEqual(['This link does not work', 'Choose which emails you get in Account, under Preferences.', true]);
  });

  it('a build that was given no server says where emails are chosen, and gives no button', () => {
    const button = open(`#token=${TOKEN}`, '');
    expect([...said(), button.hidden]).toEqual(['This link does not work', 'Choose which emails you get in Account, under Preferences.', true]);
  });

  it('opens in the look the reader chose, before its first paint, with dark letters on the gold in both', () => {
    expect(html.indexOf('src="/look.js"')).toBeLessThan(html.indexOf('</head>'));
    const night = /:root\[data-night\] \{([^}]*)\}/.exec(html)[1];
    expect(night).toMatch(/--paper: #2A2217; --ink: #ECE0C6; --body: #D8C8A8;/);
    expect(night.includes('--ongold') || night.includes('--gold')).toBe(false);
    expect(html).toMatch(/color: var\(--ongold\); background: var\(--gold\)/);
  });

  it('keeps out of the search engines and asks nothing the site\'s policy refuses', () => {
    expect(html).toMatch(/<meta name="robots" content="noindex" \/>/);
    const csp = readFileSync(join(ROOT, 'vercel.json'), 'utf8');
    expect(csp).toMatch(/connect-src 'self' https:\/\/\*\.supabase\.co/);
    expect([...html.matchAll(/<script[^>]*>([^<]*)<\/script>/g)].map((m) => m[0])).toEqual(['<script src="/look.js"></script>', '<script src="/unsubscribe.js" defer></script>']);
    expect(html.match(/\son[a-z]+=/g)).toBe(null);
  });
});
