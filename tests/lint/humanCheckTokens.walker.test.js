/**
 * humanCheckTokens.walker.test.js: no call of the sign-in service that takes a token is written without one.
 *
 * With the check that a person is there switched on (lib/humanCheck.js), the service refuses such a call when it brings
 * no token. So, over the whole of src: (1) every call on `<client>.auth.<method>(` whose method takes a token names
 * `captchaToken` in its arguments; the methods are read from the installed library, so a method that comes to take one is
 * watched from that day; (2) every call a component or a hook makes to the app's own sign-in actions hands a token on.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { codeOnly } from '../helpers/codeOnlySource.js';

const ROOT = resolve(import.meta.dirname, '../..');

/** The library's methods that send a token when they are given one. */
function methodsWithToken() {
  const src = readFileSync(join(ROOT, 'node_modules/@supabase/auth-js/dist/main/GoTrueClient.js'), 'utf8');
  const found = new Set(['signInWithWeb3']); // it hands its token to the two methods of the wallets, which are found below
  let method = '';
  for (const line of src.split('\n')) {
    method = /^ {4}async (\w+)\(/.exec(line)?.[1] ?? method;
    if (/captcha_token:/.test(line)) found.add(method);
  }
  return [...found];
}

/** The app's own actions that end in such a call, by the names a form calls them by. */
const ACTIONS = ['authSignUp', 'authSignIn', 'authMagicLink', 'authResetPassword',
  'signInWithMagicLink', 'resetPassword', 'changePassword', 'reauthenticateWithPassword'];
/** The one caller that sends none. No page uses it (the last test holds that), so it sends no call at all. */
const UNUSED = 'src/hooks/useConfirmPolling.js';

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.jsx?$/.test(name)) out.push(path);
  }
  return out;
}
const FILES = walk(join(ROOT, 'src')).map((path) => ({ file: relative(ROOT, path), code: codeOnly(readFileSync(path, 'utf8')) }));

/** Each call that `re` finds, with its arguments' text. @returns {{ at: string, args: string }[]} */
function callsOf(files, re) {
  const out = [];
  for (const { file, code } of files) {
    for (const m of code.matchAll(re)) {
      const from = m.index + m[0].length;
      let depth = 1;
      let to = from;
      while (to < code.length && depth > 0) { if (code[to] === '(') depth += 1; if (code[to] === ')') depth -= 1; to += 1; }
      out.push({ at: `${file}:${code.slice(0, m.index).split('\n').length} ${m[0]}`, args: code.slice(from, to - 1) });
    }
  }
  return out;
}
const bare = (calls, word) => calls.filter(({ args }) => !word.test(args)).map(({ at }) => at);
const serviceCall = (methods) => new RegExp(String.raw`\.auth\s*\??\.\s*(?:${methods.join('|')})\s*\(`, 'g');
const actionCall = new RegExp(String.raw`(?<!function )\b(?:${ACTIONS.join('|')})\s*\(`, 'g');

describe('the sign-in service\'s calls that take a token', () => {
  const methods = methodsWithToken();

  it('are read from the library', () => {
    expect(methods).toEqual(expect.arrayContaining(['signUp', 'signInWithPassword', 'signInWithOtp', 'resetPasswordForEmail', 'resend', 'signInAnonymously']));
  });

  it('each carry one, wherever in src they are written', () => {
    const calls = callsOf(FILES, serviceCall(methods));
    expect(calls.length).toBeGreaterThanOrEqual(5);
    expect(bare(calls, /\bcaptchaToken\b/)).toEqual([]);
  });

  it('are handed one by every form that asks for them', () => {
    const forms = FILES.filter(({ file }) => /^src\/(components|hooks)\//.test(file) && file !== UNUSED);
    const calls = callsOf(forms, actionCall);
    expect(calls.length).toBeGreaterThanOrEqual(6);
    expect(bare(calls, /token/i)).toEqual([]);
  });

  it('a call written without one is found (positive control)', () => {
    const planted = [{ file: 'planted.js', code: codeOnly("await supabase.auth.signInWithOtp({ email, options: { data: f(1) } });\nawait supabase.auth.resend({ email, options: { captchaToken } }); // captchaToken") }];
    expect(bare(callsOf(planted, serviceCall(methods)), /\bcaptchaToken\b/)).toEqual(['planted.js:1 .auth.signInWithOtp(']);
    expect(bare(callsOf([{ file: 'form.jsx', code: 'authMagicLink(email.trim());' }], actionCall), /token/i)).toEqual(['form.jsx:1 authMagicLink(']);
  });

  it('the poll that sends none is used by no page', () => {
    expect(FILES.filter(({ file, code }) => file !== UNUSED && /\buseConfirmPolling\b/.test(code)).map(({ file }) => file)).toEqual([]);
  });
});
