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
 * hosts) and `r2r-hamlet-14` (its grain chain stands with no house once K3 is built).
 * RE-KEYED 2026-12-23 (RUN 25): r2r-hamlet-40 to r2r-hamlet-14. Since the houses of a place were tuned (3d53e4737e) -40's grain goes by a mill;
 * -14 is the lowest hamlet of the plan whose grain card stands with no house.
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
import { EconomicsTab as EconomicsLedger } from '../../src/components/new/tabs/EconomicsTab.jsx';

const plan = new Map(censusPlan('r2').map((row) => [row.seed, row]));
const birth = (seed) => generateSettlementPipeline(configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} });
const text = (el) => String(el?.textContent || '').trim();

/** The tab's chain cards, each its title and its "Via" value or null where it prints no "Via" label. */
function tabCards(s) {
  const { container } = render(<EconomicsTab settlement={s} economicState={s.economicState} narrativeNote={null} />);
  // TABS SWITCH C 1 (FORM, T-19 point 2 (c)): the switched tab's chain cards are the flows' entries; a card's title is its
  // name's own words (the icons are spans of their own), its "Via" the line under that label (the old tab's markup: a
  // bordered div, a "Via" div and the value beside it). The services' entries, under the group "Service economy", are no
  // chain's card and are left out, as the old reader left the service cards out.
  let inServices = false;
  const entries = [...container.querySelectorAll('.lk-group, .lk-ledger-flow')].filter((el) => {
    if (el.classList.contains('lk-group')) { inServices = text(el.querySelector('.lk-group__text')) === 'Service economy'; return false; }
    return !inServices;
  });
  const cards = entries.map((card) => {
    const name = card.querySelector('.lk-entry__name');
    const via = [...card.querySelectorAll('.lk-entry__line')].find((l) => text(l.querySelector('.lk-entry__label')) === VIA);
    return { title: [...(name?.childNodes || [])].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join('').trim(), via: via ? text(via).slice(VIA.length).trim() : null };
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
  it.each(['r2r-metropolis-6', 'r2r-hamlet-14'])('%s: on the Economics tab, no "Via" label over nothing', (seed) => {
    const cards = tabCards(birth(seed));
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.filter((c) => c.via === '').map((c) => c.title)).toEqual([]);
  }, 60_000);

  it.each(['r2r-metropolis-6', 'r2r-hamlet-14'])('%s: in the proving ledger, no "Via" line over nothing', (seed) => {
    const vias = ledgerVias(birth(seed));
    expect(vias.length).toBeGreaterThan(0);
    expect(vias.filter((v) => v === '')).toEqual([]);
  }, 60_000);

  it('r2r-metropolis-6: the grain card prints no "Via"; a card that names a house prints it as before', () => {
    const s = birth('r2r-metropolis-6');
    const grain = s.economicState.activeChains.find((c) => c.chainId === 'grain');
    expect(grain.processingInstitutions).toEqual([]);
    const cards = tabCards(s);
    expect(cards.find((c) => c.title === 'Grain and bread')?.via).toBeNull();
    expect(cards.find((c) => c.title === 'River fishing')?.via).toBe('Fish market'); // 2026-12-25: fish is the fish market's, not the cooper's (chainWorkers.js) // RE-AIMED 2026-12-22 (RUN 2, row 532): the names on one line are parted by commas
  }, 60_000);

  it('r2r-hamlet-14 (K3, N-41 point 3 (b)): the grain card stands and prints no "Via"', () => {
    const cards = tabCards(birth('r2r-hamlet-14'));
    const grain = cards.find((c) => c.title === 'Grain and bread');
    expect(grain).toBeDefined();
    expect(grain.via).toBeNull();
  }, 60_000);
});
