/**
 * @vitest-environment jsdom
 *
 * A CHAIN'S CARD THAT NAMES NO HOUSE PRINTS NO "Via" LINE (STAPLE BUILD 9; the chair's ruling of 14:23 UTC on
 * 2026-12-13, N-43, on this seat's stop at K3: N-41 point 3 (b)'s own condition met by a cure). Where the staple withholds
 * every house a chain names (STAPLE BUILD 8, K7: the stored list keeps no withheld house), the card printed its "Via"
 * label over an empty value, on the Economics tab and in its proving ledger. A card that names a house prints its "Via"
 * line exactly as before. The PDF's flow prints no label and is not touched.
 *
 * Births: `r2r-metropolis-6` (its grain chain read by a sawmill, the list emptied by K7; red on `49baf6563517` in both
 * hosts) and `r2r-hamlet-40` (its grain chain stands with no house once K3 is built).
 */
import React from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { censusPlan, configOf } from '../components/pageCensusWalk.shared.mjs';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { EconomicsLedger } from '../../src/components/organic/proving/EconomicsLedger.jsx';

const plan = new Map(censusPlan('r2').map((row) => [row.seed, row]));
const birth = (seed) => generateSettlementPipeline(configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} });
const text = (el) => String(el?.textContent || '').trim();

/** The tab's chain cards, each its title and its "Via" value or null where it prints no "Via" label. */
function tabCards(s) {
  const { container } = render(<EconomicsTab settlement={s} economicState={s.economicState} narrativeNote={null} />);
  const labelled = (word) => [...container.querySelectorAll('div')].filter((d) => d.children.length === 0 && text(d) === word);
  if (labelled('From').length === 0 && labelled('Via').length === 0) {
    for (const el of [...container.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^Economic Flows/.test(text(e)))) fireEvent.click(el);
  }
  const cards = [...container.querySelectorAll('div[style*="border-width: 1px 1px 1px 3px"]')].map((card) => {
    const via = [...card.querySelectorAll('div')].find((d) => d.children.length === 0 && text(d) === 'Via');
    return { title: text(card.querySelector('span')), via: via ? text(via.nextElementSibling) : null };
  });
  cleanup();
  return cards;
}

/** The ledger's label as the joined kit prints it: every capitals label ends in the owner's colon (`Devices.jsx ::
 *  labelWords`, the look's ledger 9). Re-aimed by JOIN CURES 5 (the chair's word of 05:01 UTC on 2026-12-14). */
const VIA = 'Via:';

/** The ledger's flow entries' "Via" lines, each the value printed after the label. */
function ledgerVias(s) {
  const { container } = render(<EconomicsLedger settlement={s} economicState={s.economicState} narrativeNote={null} />);
  const vias = [...container.querySelectorAll('.lk-ledger-flow .lk-entry__line')]
    .filter((line) => text(line.querySelector('.lk-entry__label')) === VIA)
    .map((line) => text(line).slice(VIA.length).trim());
  cleanup();
  return vias;
}

beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('a chain\'s card that names no house prints no "Via" line', () => {
  it.each(['r2r-metropolis-6', 'r2r-hamlet-40'])('%s: on the Economics tab, no "Via" label over nothing', (seed) => {
    const cards = tabCards(birth(seed));
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.filter((c) => c.via === '').map((c) => c.title)).toEqual([]);
  }, 60_000);

  it.each(['r2r-metropolis-6', 'r2r-hamlet-40'])('%s: in the proving ledger, no "Via" line over nothing', (seed) => {
    const vias = ledgerVias(birth(seed));
    expect(vias.length).toBeGreaterThan(0);
    expect(vias.filter((v) => v === '')).toEqual([]);
  }, 60_000);

  it('r2r-metropolis-6: the grain card prints no "Via"; a card that names a house prints it as before', () => {
    const s = birth('r2r-metropolis-6');
    const grain = s.economicState.activeChains.find((c) => c.chainId === 'grain');
    expect(grain.processingInstitutions).toEqual([]);
    const cards = tabCards(s);
    expect(cards.find((c) => c.title === 'Grain & Bread')?.via).toBeNull();
    expect(cards.find((c) => c.title === 'River Fishing')?.via).toBe('Cooper · Merchant guilds');
  }, 60_000);

  it('r2r-hamlet-40 (K3, N-41 point 3 (b)): the grain card stands and prints no "Via"', () => {
    const cards = tabCards(birth('r2r-hamlet-40'));
    const grain = cards.find((c) => c.title === 'Grain & Bread');
    expect(grain).toBeDefined();
    expect(grain.via).toBeNull();
  }, 60_000);
});
