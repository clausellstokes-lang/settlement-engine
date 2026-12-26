/**
 * checkoutNoticeInPlace.test.js: POP-UPS 9, MONEY $5 (the owner's order of 13:01:52 UTC on 2026-12-20: the sign-in is the one
 * pop-up the site keeps). The checkout's result notice (App.jsx, `checkoutToast`) is a line with the site's notices at the
 * page's head, in its flow, as the stale-deploy notice is: no fixed layer over the page, no coloured ground, shadow or
 * rounding. Its words stay letter for letter, and a notice that waits keeps its "Dismiss".
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const app = readFileSync(join(process.cwd(), 'src/App.jsx'), 'utf8');
const notices = app.slice(app.indexOf('<SiteNotices>'), app.indexOf('</SiteNotices>'));
const at = app.indexOf('{checkoutToast && (');
const block = app.slice(at, app.indexOf('\n      )}', app.indexOf('{checkoutToast && (', at)) + 1);

describe('MONEY $5: the checkout notice is a line in the page\'s flow', () => {
  test('it is drawn with the site\'s notices, once', () => {
    expect(app.match(/\{checkoutToast && \(/g)).toHaveLength(1);
    expect(notices).toContain('{checkoutToast && (');
  });

  // RE-AIMED (the second pass, rows 1020 and 1023): the line is the notices' one dress (components/SiteNotices.jsx, `Notice`).
  const code = (src) => src.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  const drawn = code(notices).slice(code(notices).indexOf('{checkoutToast && ('));
  const line = drawn.slice(0, drawn.indexOf('</Notice>'));
  const shared = code(readFileSync(join(process.cwd(), 'src/components/SiteNotices.jsx'), 'utf8'));
  const dress = shared.slice(shared.indexOf('export function Notice('), shared.indexOf('export function NoticeHead('));
  test('no layer, ground, shadow or rounding of its own', () => {
    expect(line).toContain('<Notice ');
    expect(dress).toContain('className="sf-notice"');
    for (const mark of ['position', 'fixed', 'zIndex', 'gradient', 'boxShadow', 'borderRadius', 'transform', 'animation', 'background']) {
      expect(line, mark).not.toContain(mark); // anchored: the notice's own part is found in it above
      expect(dress, mark).not.toContain(mark); // anchored: its class is found in it above
    }
    expect(line).toContain('{checkoutToast.text}');
  });

  test('its words, letter for letter', () => {
    for (const words of [
      'Your dossier PDF is unlocked. You find it under GM’s Tab, then Exports.', // RE-AIMED (sheet 7, row 760)
      'The purchase was cancelled.', // row 762
      'Confirming your purchase\u2026',
      'You are on Cartographer.',
      'Credits added.',
      'Your purchase is not confirmed yet. Reload the page later. If nothing has changed, send your Stripe receipt through Support.',
      'This purchase could not be confirmed. If you were charged, send your Stripe receipt through Support.',
      'The purchase was cancelled. Your settlement is back.',
    ]) expect(app).toContain(words);
    expect(block.length).toBeGreaterThan(0);
  });

  // (f2), POP-UPS 10 (the second reader's finding on $5): a confirmed success leaves by itself and draws no "Dismiss"; only
  // a notice that waits (persistent) keeps one.
  test('Dismiss only on a waiting notice', () => {
    expect(line.match(/onDismiss=/g)).toHaveLength(1);
    expect(line).toContain('onDismiss={checkoutToast.persistent ? () => setCheckoutToast(null) : null}');
    expect(dress).toMatch(/\{onDismiss && \([\s\S]*Dismiss\s*<\/Button>/);
  });

  test('red for the purchase that failed, and for no other line of the checkout', () => {
    expect(line).toContain('failed={checkoutToast.text === UNCONFIRMED}');
  });
});
