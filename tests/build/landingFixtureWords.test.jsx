/** @vitest-environment jsdom */
/**
 * tests/build/landingFixtureWords.test.jsx: THE HOME PAGE SHOWS THE SAME CNOCBY AS "VISIT CNOCBY" (SAMPLE WORDS, 2026-12-25). What is written for the sample
 * stands in the home page's card too, and the card then says "Narrated"; an empty file changes nothing, and no written word reaches a fact, a count or a receipt.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';

const held = vi.hoisted(() => ({ town: /** @type {any} */ (null) }));
vi.mock('../../src/components/home/landingFixture.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { fixture: { ...real.fixture, get town() { return held.town || real.fixture.town; } } };
});

import { MiniDossierCard } from '../../src/components/home/LandingArtifacts.jsx';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import { buildFixture } from '../../scripts/generate-landing-fixture.mjs';
import { forgeSample } from '../../scripts/sample-words.mjs';
import { emptyFile } from '../helpers/sampleWordsGuard.js';
import { wordsOfMine } from '../helpers/sampleWordsOfMine.js';

const SEED = 'lf-033';
afterEach(() => { cleanup(); held.town = null; });

describe('the home page\'s Cnocby', () => {
  const plain = buildFixture(SEED, { words: emptyFile() });
  const words = wordsOfMine(forgeSample(SAMPLE_SETTLEMENTS[0]));
  const told = buildFixture(SEED, { words });

  it('is as it was while nothing is written', () => {
    expect(Object.hasOwn(plain.town, 'narrated')).toBe(false);
    held.town = plain.town;
    render(<MiniDossierCard onNavigate={() => {}} />);
    expect(screen.queryByText('Narrated')).toBeNull();
  });

  it('takes the written sentences, and nothing else moves', () => {
    expect(told.town.narrated).toBe(true);
    expect(told.town.prose).toMatch(/^Smoke comes first, then the roofs\. /);
    expect(told.town.hooks[0].rest).toMatch(/Nothing else will do\.$/);
    const { town, ...rest } = told;
    const { town: before, ...restBefore } = plain;
    expect(rest).toEqual(restBefore);
    const facts = (/** @type {any} */ t) => ({ ...t, narrated: null, prose: null, pressure: null, hooks: t.hooks.map((/** @type {any} */ h) => ({ ...h, rest: null })) });
    expect(facts(town)).toEqual(facts(before));
  });

  it('and the card that prints them says so, once', () => {
    held.town = told.town;
    const { container } = render(<MiniDossierCard onNavigate={() => {}} />);
    expect(within(container).getAllByText('Narrated')).toHaveLength(1);
    expect(container.textContent).toContain('Smoke comes first, then the roofs.');
  });

  it('a file written for a sentence the forge says otherwise now marks nothing', () => {
    const old = { ...words, words: words.words.map((/** @type {any} */ w) => ({ ...w, was: `${w.was} ` })) };
    expect(buildFixture(SEED, { words: old })).toEqual(plain);
  });
}, 120_000);
