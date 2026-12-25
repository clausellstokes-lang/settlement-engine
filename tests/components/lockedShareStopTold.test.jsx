/** @vitest-environment jsdom */
/**
 * lockedShareStopTold.test.jsx - A SHARE THAT COULD NOT BE ENDED NAMES THE SETTLEMENT OF ITS OWN CARD, never the one the store holds; and every
 * press of the share settings hands its settlement's seed over. The real reporter, read off the wire.
 */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { catchReports } from '../helpers/reportsSent.js';
import { parsed, sourceOf, sourcesUnder, walk } from '../helpers/sourceReading.js';

vi.mock('../../src/lib/galleryUnlisted.js', async (actual) => ({ .../** @type {any} */ (await actual()), stopSharingSettlement: async () => { throw new TypeError('Marlow Quill is broken'); } }));

const [OWN, OPEN, OTHER] = ['mox1k2x4001a1b2c3d4e5f6g', 'mox1k2x4002a1b2c3d4e5f6g', 'mox1k2x4003a1b2c3d4e5f6g'];
/** @type {ReturnType<typeof catchReports>} */ let sent;
/** @type {any} */ let useLockedShareStop;
beforeEach(async () => {
  vi.resetModules();
  sent = catchReports();
  (await import('../../src/lib/errorReporter.js')).setCrashForensics(() => ({ seed: OPEN }));
  ({ useLockedShareStop } = await import('../../src/components/gallery/LockedShareStop.jsx'));
});
afterEach(cleanup);

test("the card's own seed goes with the report, and none where the card has none", async () => {
  for (const [save, seed] of [[{ id: 's1', settlement: { _seed: OWN } }, OWN], [{ id: 's2', seed: OTHER }, OTHER], [{ id: 's3', settlement: {} }, undefined]]) {
    sent.wire.length = 0;
    const { result } = renderHook(() => useLockedShareStop({ is_public: true, ...save }));
    await act(async () => { await result.current.stop(); });
    expect(result.current.failed).toBe('Sharing was not stopped. Try again.');
    expect(sent.bodies().map((r) => [r.kind, r.forensics.seed]), save.id).toEqual([['dossier.share.failed', seed]]);
    expect(sent.wire[0]).not.toMatch(/Marlow|Quill/);
  }
});

test('every press that shows these words hands a seed over', () => {
  /** @type {string[]} */ const without = [];
  let calls = 0;
  for (const file of sourcesUnder('src')) {
    const source = sourceOf(file);
    if (!source.includes('shareErrorWords(')) continue;
    walk(parsed(source), (node) => {
      if (node.type !== 'CallExpression' || node.callee.name !== 'shareErrorWords') return;
      calls += 1;
      if (node.arguments.length < 3) without.push(`${file}:${node.loc.start.line}`);
    });
  }
  expect(calls).toBeGreaterThan(15);
  expect(without).toEqual([]);
});
