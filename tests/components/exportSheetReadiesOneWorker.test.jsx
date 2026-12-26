/**
 * @vitest-environment jsdom
 *
 * exportSheetReadiesOneWorker.test.jsx: while the panel "Export dossier" is open and would make a PDF, one worker stands
 * ready for the press; when the panel closes, turns to the Foundry module or leaves the page, the idle worker goes with it.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

let idle = 0;
const readyPdfWorker = vi.fn(() => { idle = 1; });
const dropIdlePdfWorker = vi.fn(() => { idle = 0; });
vi.mock('../../src/utils/generateSettlementPDF.js', () => ({ readyPdfWorker, dropIdlePdfWorker }));
vi.mock('../../src/store/index.js', () => ({ useStore: (pick) => pick({ phase: 'draft', eventLog: [], aiSettlement: null }) }));
const { default: ExportSheet } = await import('../../src/components/settlement/ExportSheet.jsx');

const sheet = (more) => <ExportSheet open onClose={() => {}} onExport={() => {}} onExportFoundry={() => {}} {...more} />;
const settle = () => act(async () => { await new Promise((done) => { setTimeout(done, 20); }); });
beforeEach(() => { idle = 0; vi.stubGlobal('Worker', class {}); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

describe('the worker that stands ready', () => {
  test('with the panel, and only once however often it is drawn', async () => {
    const { rerender } = render(sheet({ open: false })); await settle();
    expect(readyPdfWorker).not.toHaveBeenCalled(); // anchored: it is called on the next line's render
    rerender(sheet()); await settle(); rerender(sheet({ exporting: true })); await settle();
    expect(readyPdfWorker).toHaveBeenCalledTimes(1);
    expect(idle).toBe(1);
    rerender(sheet({ open: false })); await settle();
    expect(idle).toBe(0);
  });

  test('none for a Foundry module, one again for the PDF', async () => {
    render(sheet()); await settle();
    fireEvent.click(screen.getByRole('button', { name: 'Foundry module' })); await settle();
    expect(idle).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: 'PDF' })); await settle();
    expect(idle).toBe(1);
  });

  test('none is left when the person leaves, however soon', async () => {
    const { unmount } = render(sheet()); await settle();
    unmount(); await settle();
    expect(idle).toBe(0);
    render(sheet()).unmount(); await settle();
    expect(idle).toBe(0);
  });

  test('a browser without workers is asked for nothing', async () => {
    vi.stubGlobal('Worker', undefined);
    render(sheet()); await settle();
    expect(readyPdfWorker).not.toHaveBeenCalled(); // anchored: the first case calls it on the same panel
  });
});
