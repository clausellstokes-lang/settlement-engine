/** @vitest-environment jsdom */
/**
 * withheldNamesWithAMark.test.jsx: A WITHHELD NAME THAT HOLDS A MARK STANDS ON THE READERS' PAGE IN NEITHER FORM (named by the
 * twenty-fifth chair, 2026-12-22; rows 468, 471 and 534). A settlement's words pass the printing helper last: after what a reader may
 * not see was taken out, and after every name was found. Read with the REAL helper: a person, a house and a power whose names hold
 * an apostrophe, withheld by the share, are on no page a reader opens, neither with the straight mark nor with the curly one; the
 * maker's own page prints each with the curly mark (the control), and a name with a mark in a sentence is still found and a link.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
vi.unmock('../../src/domain/display/townPrinted.js'); // this file reads the real helper
vi.mock('../../src/lib/supabase.js', async (importOriginal) => ({ ...(await importOriginal()), isConfigured: true }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import OutputContainer from '../../src/components/OutputContainer.jsx';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';

window.matchMedia = window.matchMedia || /** @type {any} */ ((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
window.HTMLElement.prototype.scrollIntoView = function () {};

const NAMES = { npc: "Sean O'Brien", institution: "Smith's yard", faction: "Drovers' Moot" };
const FULL_FACE_WITHHOLDS = [NAMES.institution]; // the maker shares their secrets there: the person and the power are served
const curly = (/** @type {string} */ s) => s.replace(/'/g, '\u2019');
/** @type {any} */ let town; /** @type {any} */ let open;
beforeAll(() => {
  const born = generateSettlementPipeline(/** @type {any} */ ({ settType: 'town' }), null, { seed: 'names-with-a-mark', customContent: {} });
  const at = born.powerStructure.factions.findIndex((/** @type {any} */ f) => !f.isGoverning);
  const marked = (/** @type {boolean} */ withheld) => ({ ...born,
    // each withheld as the record withholds a name whole: a covert person, a criminal house, a power that hides itself
    npcs: [...born.npcs, { id: 'npc.marked', name: NAMES.npc, role: 'Smith', ...(withheld ? { covert: true } : {}) }],
    institutions: [...born.institutions, { id: 'institution.marked', name: NAMES.institution, desc: 'A yard behind the tannery.', ...(withheld ? { category: 'Criminal', tags: ['criminal'] } : { category: 'Economy', tags: [] }) }],
    powerStructure: { ...born.powerStructure, factions: born.powerStructure.factions.map((/** @type {any} */ f, /** @type {number} */ i) => (i === at ? { ...f, faction: NAMES.faction, name: NAMES.faction, ...(withheld ? { hidden: true } : {}) } : f)) },
    // a sentence that names the power: its name is masked before the helper, never after
    history: { ...born.history, historicalEvents: [{ ...(born.history?.historicalEvents?.[0] || {}), name: 'The Toll', type: 'economic', description: `The ${NAMES.faction} bought the town's toll.` }] },
  });
  town = marked(true); open = marked(false);
}, 60000);
afterEach(cleanup);

/** Every page of a dossier, its text and its attributes. @param {React.ReactElement} el */
async function walked(el) {
  const { container } = render(el);
  const tabs = (/** @type {string} */ label) => [...container.querySelectorAll(`[aria-label="${label}"] [role="tab"]`)];
  await waitFor(() => expect(tabs('Dossier sections').length).toBeGreaterThan(0), { timeout: 20000 });
  let out = '';
  for (let g = 0; g < tabs('Dossier sections').length; g += 1) {
    fireEvent.click(tabs('Dossier sections')[g]);
    for (let i = 0; i < Math.max(1, tabs('Dossier pages').length); i += 1) {
      const tab = tabs('Dossier pages')[i];
      if (tab) {
        fireEvent.click(tab);
        const id = (tab.id || '').replace(/^sf-tab-/, '');
        try { await waitFor(() => expect((container.querySelector(`#sf-panel-${id}`)?.textContent || '').length).toBeGreaterThan(15), { timeout: 8000 }); } catch { /* read as it is */ }
      }
      await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
      out += container.innerHTML.replace(/&#x27;|&#39;|&apos;/g, "'");
    }
  }
  return out;
}

describe('a withheld name that holds a mark, with the real printing helper', () => {
  test('the control: the maker\'s own page prints the three with the curly mark', async () => {
    const page = await walked(<OutputContainer settlement={town} />);
    for (const name of Object.values(NAMES)) expect(page, name).toContain(curly(name));
  }, 180000);

  for (const [face, shareDm] of /** @type {const} */ ([['the full face', true], ['the players\' face', false]])) {
    test(`a shared page, ${face}: what the share withholds stands in neither form; where nothing withholds them they stand there curly`, async () => {
      const row = { id: 'p', public_slug: 'p', name: town.name, tier: town.tier, data: open, gallery_share_dm: shareDm };
      const shown = await walked(<PublicDossierView dossier={atRestDossier(row)} showHeader={false} />);
      cleanup();
      const served = atRestDossier({ ...row, data: town });
      const held = await walked(<PublicDossierView dossier={served} showHeader={false} />);
      // what the served record withholds, whatever the page does with it: all three on the players' face; the full face serves the other two
      const withheld = Object.values(NAMES).filter((name) => !JSON.stringify(served).includes(name));
      expect(withheld).toEqual(shareDm ? FULL_FACE_WITHHOLDS : Object.values(NAMES));
      expect(held, 'positive control: the shared page is drawn').toContain(town.name);
      for (const name of Object.values(NAMES)) expect(shown, `NOT VACUOUS: ${name} stands on the page that shows it`).toContain(curly(name));
      for (const name of withheld) {
        expect(held.includes(name), `${name}, straight`).toBe(false);
        expect(held.includes(curly(name)), `${name}, curly`).toBe(false);
      }
    }, 240000);
  }
});
