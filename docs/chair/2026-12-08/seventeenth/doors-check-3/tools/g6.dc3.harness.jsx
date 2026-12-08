/** @vitest-environment jsdom */
/**
 * DOORS CHECK 3, guarantee 6, by execution through the REAL store and the REAL readers.
 * Copied into a tree's tests/components/ for one run and removed. Mode by env DC3_MODE:
 * 'closed' (the registry as it stands) or 'opened' (custom content opened by tests/helpers/openDoors.js).
 * Writes [{ state, seed, reader, rite, text }] to DC3_OUT (text: what the reader shows, or the PDF's traditions argument).
 */
import { writeFileSync } from 'node:fs';
import { describe, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  if ((process.env.DC3_MODE || 'closed') !== 'opened') return actual;
  return (await import('../helpers/openDoors.js')).openDoors(actual, ['custom-content']);
});
const pdf = vi.hoisted(() => ({ calls: [] }));
vi.mock('../../src/utils/generateSettlementPDF.js', () => ({ generateSettlementPDF: (...a) => { pdf.calls.push(a); return Promise.resolve(); } }));
vi.mock('../../src/lib/analytics.js', () => ({ track: () => {}, Funnel: { track: () => {} }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/components/settlement/ExportSheet.jsx', () => ({ default: ({ onExport }) => <button type="button" data-testid="export-trigger" onClick={() => onExport('canon_dossier', false)}>export</button> }));

import { useStore } from '../../src/store/index.js';
import { emptyCustomContentGroups } from '../../src/lib/customContentEmpty.js';
import { shownTraditionsOf } from '../../src/domain/traditions/shownTraditions.js';
import TraditionsTab from '../../src/components/new/tabs/TraditionsTab.jsx';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';
import DossierSearchBar from '../../src/components/dossier/DossierSearchBar.jsx';
import SessionMode from '../../src/components/session/SessionMode.jsx';
import ExportDraftButton from '../../src/components/generate/ExportDraftButton.jsx';

const RITE = Object.freeze({ id: 'dc3-rite', name: 'The Weirward Vigil', motifElement: 'tide', motifAct: 'vigil', epithet: 'kept at the weir' });
const SEEDS = [['dc3-weir-0417', 'village'], ['dc3-ash-88', 'town'], ['dc3-salt-5', 'city']];
const pristine = useStore.getState();
const put = (lib, tier) => {
  useStore.setState(pristine, true);
  useStore.setState((st) => {
    st.customContent = lib ? { ...emptyCustomContentGroups(), traditions: [{ ...RITE }] } : emptyCustomContentGroups();
    st.config.settType = tier; st.randomSliderMode = false;
    st.canCustomizePreGeneration = () => true; st.isTierAllowed = () => true; st.isElevated = () => true; st.canExport = () => true;
  });
};
const shot = (el) => { const { container, unmount } = render(el); const t = container.textContent; unmount(); return t; };
async function readers(town) {
  const out = {};
  const safe = async (k, f) => { try { out[k] = await f(); } catch (e) { out[k] = 'ERR ' + String(e).slice(0, 120); } };
  await safe('traditionsTab', () => shot(<TraditionsTab settlement={town} />));
  await safe('searchResults', () => shot(<DossierSearchResults settlement={town} query="Weirward vigil" tabs={[]} />));
  await safe('searchBar', () => shot(<DossierSearchBar settlement={town} query="Weirward" onQueryChange={() => {}} tabs={[]} />));
  await safe('sessionMode', () => shot(<SessionMode settlement={town} onClose={() => {}} />));
  await safe('draftPdf', async () => {
    pdf.calls.length = 0;
    useStore.setState((st) => { st.settlement = town; st.phase = 'draft'; });
    render(<ExportDraftButton />);
    fireEvent.click(screen.getByText('Export PDF'));
    fireEvent.click(await screen.findByTestId('export-trigger'));
    await waitFor(() => { if (pdf.calls.length !== 1) throw new Error('no export'); });
    cleanup();
    return JSON.stringify(pdf.calls[0][1].customTraditions ?? null);
  });
  return out;
}
describe(`dc3 g6 (${process.env.DC3_MODE || 'closed'})`, () => {
  it('reads every reader for a town made without and with a library, and a town whose record holds the rite', async () => {
    const rows = [];
    for (const [seed, tier] of SEEDS) {
      for (const lib of [false, true]) {
        put(lib, tier);
        const town = await useStore.getState().generateSettlement(seed);
        const r = await readers(town);
        for (const [reader, text] of Object.entries(r)) rows.push({ state: lib ? 'made·lib' : 'made·none', seed, reader, rite: String(text).includes('Weirward'), text });
        if (lib) {
          // A town whose own record holds the rite: its lit mirror is the set the tab showed while the rite was in the library.
          const mirrored = { ...town, traditions: shownTraditionsOf(town, [{ ...RITE }]).recs };
          for (const libNow of [false, true]) {
            put(libNow, tier);
            const m = await readers(mirrored);
            for (const [reader, text] of Object.entries(m)) rows.push({ state: libNow ? 'record·lib' : 'record·none', seed, reader, rite: String(text).includes('Weirward'), mirror: mirrored.traditions.length, text });
          }
        }
      }
    }
    writeFileSync(process.env.DC3_OUT, JSON.stringify(rows));
  }, 600000);
});
