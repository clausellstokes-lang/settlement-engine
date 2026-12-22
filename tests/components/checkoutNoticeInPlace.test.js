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

  test('no layer, ground, shadow or rounding of its own', () => {
    const own = notices.slice(notices.indexOf('{checkoutToast && ('));
    const line = own.slice(0, own.indexOf('</div>'));
    expect(line.length).toBeGreaterThan(0);
    for (const mark of ['position', 'fixed', 'zIndex', 'gradient', 'boxShadow', 'borderRadius', 'transform', 'animation']) {
      expect(line, mark).not.toContain(mark);
    }
    expect(line).toContain('{checkoutToast.text}');
    expect(line).toContain('label="Dismiss"');
  });

  test('its words, letter for letter', () => {
    for (const words of [
      'Your dossier PDF is unlocked. It stays yours while this settlement is saved.',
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
    const own = notices.slice(notices.indexOf('{checkoutToast && ('));
    const line = own.slice(0, own.indexOf('</div>'));
    expect(line.match(/label="Dismiss"/g)).toHaveLength(1);
    const gate = line.indexOf('{checkoutToast.persistent && (');
    expect(gate).toBeGreaterThan(-1);
    const gated = line.slice(gate, line.indexOf('\n                )}', gate));
    expect(gated).toContain('label="Dismiss"');
    expect(line.slice(0, gate)).not.toContain('Dismiss');
  });
});
