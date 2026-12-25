/** @vitest-environment jsdom */
/**
 * anonForkSalt.test.js: NOBODY'S OWN MARK GROWS INTO A SAMPLE'S SEED ANY MORE (REVIEW-P F1, ODQ §934.63; the owner, 2026-12-25).
 *
 * RE-AIMED 2026-12-25 (SAMPLE WORDS I8). OLD: two visitors who pressed "Fork this sample" had to be given two different settlements, so the browser minted a
 * salt of its own (`sf.anon.fork-salt`), a signed-in reader's id was digested, and this file held the lifecycle of both. NEW: a sample is one settlement, the
 * same for everybody, with a page of its own in the Gallery; the module that minted is gone. The promise of the old file, one visitor and one press, one
 * settlement, however often and wherever, is held here for every visitor at once.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import FoundingWorldsCards from '../../src/components/generate/FoundingWorldsCards.jsx';
import { useStore } from '../../src/store/index.js';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import { sampleOf } from '../../src/lib/sampleVisit.js';
import { sampleDossier } from '../../src/lib/sampleDossier.js';
import { SAMPLE_NAMES } from '../../src/data/samples/names.js';

const OLD_KEY = 'sf.anon.fork-salt';
const VISITORS = /** @type {const} */ ([
  ['a new visitor', null, null], ['another visitor, whose browser kept an old mark', null, '0a1b2c3d4e5f'],
  ['an account', 'aaaaaaaa-1111-4000-8000-000000000001', null], ['an account whose id begins with the same eight signs', 'aaaaaaaa-1111-4000-8000-000000000002', null],
]);
const roads = { served: null, page: async (/** @type {any} */ row) => row };

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); window.scrollTo = () => {}; });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('a sample is the same for everybody', () => {
  it('the module that minted a visitor\'s own mark is gone', () => {
    expect(existsSync('src/lib/anonForkSalt.js')).toBe(false);
    expect(existsSync('src/lib/sampleVisit.js'), 'anchor: the paths are read from the root').toBe(true);
  });

  it('every visitor is led to the same address, again and again, and a visit writes no mark', () => {
    const addresses = new Set();
    for (const [who, user, mark] of VISITORS) {
      localStorage.clear();
      if (mark) localStorage.setItem(OLD_KEY, mark);
      useStore.setState((/** @type {any} */ s) => ({ auth: { ...s.auth, tier: user ? 'free' : 'anon', user: user ? { id: user } : null } }));
      for (let again = 0; again < 2; again += 1) {
        render(createElement(FoundingWorldsCards));
        const went = SAMPLE_SETTLEMENTS.map((s) => { fireEvent.click(screen.getByRole('link', { name: `Visit ${s.name}` })); return location.pathname; });
        addresses.add(went.join(' '));
        cleanup();
      }
      expect(localStorage.getItem(OLD_KEY), who).toBe(mark);
    }
    expect([...addresses]).toEqual(['/gallery/cnocby /gallery/mossgate /gallery/black-crag']);
  });

  it('and to the same settlement there: nothing the browser keeps changes a letter of it, and storage that refuses is not asked', async () => {
    for (const sample of SAMPLE_NAMES) {
      const first = JSON.stringify(await sampleDossier(sample, roads));
      expect(first.length).toBeGreaterThan(50_000);
      localStorage.setItem(OLD_KEY, 'ffffffffffff');
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('SecurityError'); });
      expect(JSON.stringify(await sampleDossier(sample, roads)) === first, sample.name).toBe(true);
      vi.restoreAllMocks();
    }
  });

  it('a settlement saved from an older visit, its seed grown with its presser\'s own mark, is still known as that sample\'s', () => {
    for (const sample of SAMPLE_SETTLEMENTS) {
      for (const mark of ['anon', '0a1b2c3d4e5f', 'aaaaaaaa']) {
        expect(sampleOf({ _seed: `${sample.config.seed}-${mark}`, _config: { _forkedFromSample: sample.id } }), `${sample.id} ${mark}`).toBe(sample);
      }
    }
  });
});
