/**
 * tests/copy/authMailedLinkNames.test.js — each link the sign-in family mails has one
 * name (section g of the words-by-page digest, the sixteenth chair's site-defects
 * lane A, 2026-12-06).
 *
 * Measured on the e2e build's pages and in copy/en.js `auth`: the mailed links were
 * called a "sign-in link", a "secure link", a "confirmation link", a "fresh link" and
 * a "recovery link". They are three things: the link that signs you in, the link that
 * confirms an address, and the link that resets a password. Each keeps the name the
 * family already prints most: sign-in link, confirmation link, reset link. "Fresh" is
 * not a fourth kind of link; a link asked for again is a new one, as
 * auth.setNew.requestProse already says.
 */
import { describe, test, expect } from 'vitest';
import { en } from '../../src/copy/en.js';

function strings(node, path = 'auth', out = []) {
  if (typeof node === 'string') out.push({ path, text: node });
  else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) strings(v, `${path}.${k}`, out);
  }
  return out;
}

const NAMES = new Set(['sign-in link', 'confirmation link', 'reset link']);

describe('the sign-in family names each mailed link once (section g)', () => {
  test('every "<kind> link" in the auth copy is one of the three names', () => {
    const found = strings(en.auth)
      .flatMap(({ path, text }) => [...text.matchAll(/\b([a-z][a-z-]*) link\b/gi)]
        .map((m) => ({ path, name: `${m[1].toLowerCase()} link` })));
    // A determiner, "new" or the verb "resend" names no kind of link ("the link", "a
    // new link", the button "Resend link"). `auth.email` is not printed anywhere (no
    // source reads it, measured 2026-12-06), so its "magic link" is no visitor's word.
    const strays = found.filter(({ path, name }) => !NAMES.has(name)
      && !/^(a|the|this|that|your|new|resend) link$/.test(name)
      && !path.startsWith('auth.email.'));
    expect(strays.map((s) => `${s.path}: ${s.name}`)).toEqual([]);
    expect(found.some(({ name }) => name === 'reset link')).toBe(true);
  });

  test('a link asked for again is a new one, never a fresh one', () => {
    const fresh = strings(en.auth).filter(({ text }) => /\bfresh (link|one)\b/i.test(text));
    expect(fresh.map((s) => s.path)).toEqual([]);
  });
});
