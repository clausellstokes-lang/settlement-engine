/** @vitest-environment jsdom */
/**
 * enhanceEvents.test.js: WHAT IS COUNTED OF THE ENHANCEMENT AND ITS CREDITS (the owner, 2026-12-26). Each helper sends its one event with its own
 * fields and no other, every value a key, a band, a number or yes and no; no word of the field and no name leaves the page.
 */
import { beforeEach, expect, test, vi } from 'vitest';

const sent = vi.hoisted(() => /** @type {[string, any][]} */ ([]));
vi.mock('../../src/lib/analytics.js', async () => ({
  EVENTS: (await import('../../src/lib/analyticsEvents.js')).EVENTS,
  track: (/** @type {string} */ name, /** @type {any} */ props) => { sent.push([name, props]); },
}));
import * as say from '../../src/lib/enhanceEvents.js';
import { EVENTS } from '../../src/lib/analyticsEvents.js';

beforeEach(() => { sent.length = 0; });
const DAY = 24 * 60 * 60 * 1000;

test('each helper sends its own event with its own fields', () => {
  const words = 'The mill belongs to Ansgar the Quiet';
  say.sawPage('bookmark', 'open', false);
  say.quoted(true, 'town', 1500);
  say.quoted(false, undefined, 20000);
  say.choseScribe('finest');
  say.sawOrder({ choice: 'fine', credits: 23, enough: false, words });
  say.leftOrder('fine', false);
  say.ordered({ choice: 'fine', credits: 23, again: true, words, own: 7 });
  say.priceMoved('fine', 25);
  say.madePdf('players', true, new Date().toISOString());
  say.wroteOver('npc');
  say.removed(new Date(Date.now() - 9 * DAY).toISOString());
  say.sawCredits('order', say.balanceBand(12));
  say.chosePack('credits_60');
  expect(sent).toEqual([
    ['enhancement_page_viewed', { from: 'bookmark', state: 'open', enhanced: false }],
    ['enhancement_quoted', { outcome: 'ok', size_band: 'town', wait_band: 'under_3s' }],
    ['enhancement_quoted', { outcome: 'failed', size_band: 'unknown', wait_band: 'over_10s' }],
    ['enhancement_choice_changed', { choice: 'finest' }],
    ['enhancement_order_shown', { choice: 'fine', credits: 23, enough: false, field_band: 'short' }],
    ['enhancement_order_closed', { choice: 'fine', enough: false }],
    ['enhancement_ordered', { choice: 'fine', credits: 23, again: true, field_band: 'short', own_words_band: 'some' }],
    ['enhancement_price_changed', { choice: 'fine', credits: 25 }],
    ['enhancement_pdf', { kind: 'players', outcome: 'made', age_band: 'day' }],
    ['enhancement_text_edited', { kind: 'npc' }],
    ['enhancement_removed', { age_band: 'month' }],
    ['credits_window_shown', { from: 'order', balance_band: 'to_25' }],
    ['credits_pack_chosen', { pack: 'credits_60' }],
  ]);
  expect(JSON.stringify(sent)).not.toContain('Ansgar');
});

test('the bands at their bounds', () => {
  expect([0, 200, 201, 1000, 1001].map((n) => say.fieldBand('x'.repeat(n)))).toEqual(['none', 'short', 'middle', 'middle', 'long']);
  expect([say.balanceBand(0), say.balanceBand(10), say.balanceBand(61), say.balanceBand(null), say.balanceBand(5, true)]).toEqual(['none', 'to_10', 'over_60', 'unknown', 'unlimited']);
  const now = Date.parse('2026-12-26T12:00:00Z');
  expect([0.5, 3, 20, 90].map((d) => say.ageBand(new Date(now - d * DAY).toISOString(), now))).toEqual(['day', 'week', 'month', 'older']);
  expect(say.ageBand(null, now)).toBe('unknown');
});

test('the two events of the free enhancement are gone from the list', () => {
  expect(Object.values(EVENTS)).toContain('enhancement_ordered');
  expect(Object.values(EVENTS).filter((name) => name.startsWith('welcome_credit'))).toEqual([]);
});
