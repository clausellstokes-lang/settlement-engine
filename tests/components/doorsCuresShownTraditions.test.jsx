/** @vitest-environment jsdom */
/**
 * doorsCuresShownTraditions.test.jsx — WHILE CUSTOM CONTENT IS CLOSED, A TOWN SHOWS ONLY WHAT ITS
 * OWN RECORD HOLDS (the doors' second reader's second guarantee; src/lib/underDevelopment.js;
 * src/lib/customContentDraw.js :: shownCustomTraditions).
 *
 * Three arms, each by execution:
 *   CLOSED — an account whose library holds one tradition: a town whose record holds no traditions
 *            mirror (the form every town made today takes) shows exactly what it shows for an account
 *            whose library holds none, on the Traditions tab and in a draft's export.
 *   OPENED — with the door opened by the shared double (tests/helpers/openDoors.js), the library's
 *            tradition is shown and handed to the export, as before the door.
 *   THE SEAM — the selector's closed answer is one stable empty value; no file under src/ but the
 *            helper's reads the library's traditions from the store itself.
 */
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const doors = vi.hoisted(() => ({ open: false }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const opened = (await import('../helpers/openDoors.js')).openDoors(actual);
  return {
    ...actual,
    doorClosed: (name) => (doors.open ? opened.doorClosed(name) : actual.doorClosed(name)),
  };
});

const generateSettlementPDF = vi.fn(() => Promise.resolve());
vi.mock('../../src/utils/generateSettlementPDF.js', () => ({
  generateSettlementPDF: (...args) => generateSettlementPDF(...args),
}));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
vi.mock('../../src/components/settlement/ExportSheet.jsx', () => ({
  default: ({ onExport }) => (
    <button type="button" data-testid="export-trigger" onClick={() => onExport('canon_dossier', false)}>export</button>
  ),
}));

const data = vi.hoisted(() => ({}));
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(data); }
  useStore.getState = () => data;
  useStore.subscribe = () => () => {};
  return { useStore };
});

import { DOOR, doorClosed } from '../../src/lib/underDevelopment.js';
import * as seam from '../../src/lib/customContentDraw.js';
import TraditionsTab from '../../src/components/new/tabs/TraditionsTab.jsx';
import ExportDraftButton from '../../src/components/generate/ExportDraftButton.jsx';

const RITE = Object.freeze({
  id: 'dc20-rite', name: 'The Weirward Vigil', motifElement: 'tide', motifAct: 'vigil', epithet: 'kept at the weir',
});
const LIBRARY = Object.freeze([RITE]);
/** A town's record with no traditions mirror: its founding set is derived from the record alone. */
const TOWN = Object.freeze({ name: 'Weirford', _seed: 'dc20-weir-1', tier: 'town', config: {} });

function seed(traditions) {
  for (const k of Object.keys(data)) delete data[k];
  Object.assign(data, {
    settlement: TOWN,
    customContent: { traditions },
    isElevated: () => true,
    canExport: () => true,
    phase: 'draft',
    aiSettlement: null,
    aiDailyLife: null,
    systemState: null,
    eventLog: [],
    markExported: vi.fn(),
  });
}

function tabText(traditions) {
  seed(traditions);
  const { container, unmount } = render(<TraditionsTab settlement={TOWN} />);
  const text = container.textContent;
  unmount();
  return text;
}

async function exportedTraditions(traditions) {
  seed(traditions);
  generateSettlementPDF.mockClear();
  render(<ExportDraftButton />);
  // RE-AIMED 2026-12-22 (RUN 2, WORDS 2 group A, 6597eeb003): the draft's control reads "Export dossier".
  fireEvent.click(screen.getByText('Export dossier'));
  fireEvent.click(await screen.findByTestId('export-trigger'));
  await waitFor(() => expect(generateSettlementPDF).toHaveBeenCalledTimes(1));
  cleanup();
  return generateSettlementPDF.mock.calls[0][1].customTraditions;
}

beforeEach(() => { doors.open = false; });
afterEach(() => { cleanup(); doors.open = false; });

describe('custom content closed: a town shows only what its own record holds', () => {
  it('the custom content door is closed in the registry', () => {
    expect(doorClosed(DOOR.CUSTOM_CONTENT)).toBe(true);
  });

  it("the Traditions tab: the library's tradition is not shown, and the tab equals an empty library's", () => {
    const withLibrary = tabText(LIBRARY);
    const withNone = tabText([]);
    // anchored: the opened arm below renders this same tab and finds RITE.name; the next line pins the whole text
    expect(withLibrary).not.toContain(RITE.name);
    expect(withLibrary).toBe(withNone);
  });

  it("a draft's export: the library's traditions are not handed to it; it gets an empty library's", async () => {
    const handed = await exportedTraditions(LIBRARY);
    expect(handed).not.toBe(LIBRARY);
    expect(handed).toEqual([]);
    expect(handed).toEqual(await exportedTraditions([]));
  });
});

describe('custom content opened: the behaviour before the door returns whole', () => {
  it("the Traditions tab shows the library's tradition", () => {
    doors.open = true;
    expect(tabText(LIBRARY)).toContain(RITE.name);
  });

  it("a draft's export is handed the library's traditions themselves", async () => {
    doors.open = true;
    expect(await exportedTraditions(LIBRARY)).toBe(LIBRARY);
  });
});

describe('the seam', () => {
  it('closed: one stable, frozen, empty answer whatever the library holds', () => {
    const read = seam.shownCustomTraditions;
    expect(typeof read).toBe('function');
    const a = read({ customContent: { traditions: LIBRARY } });
    const b = read({ customContent: { traditions: [RITE, RITE] } });
    const c = read({});
    expect(a).toEqual([]);
    expect(Object.isFrozen(a)).toBe(true);
    expect(b).toBe(a);
    expect(c).toBe(a);
  });

  it("opened: the store's own value, by reference, as the inline read gave it", () => {
    doors.open = true;
    const read = seam.shownCustomTraditions;
    expect(read({ customContent: { traditions: LIBRARY } })).toBe(LIBRARY);
    expect(read({ customContent: {} })).toBeUndefined();
    expect(read({})).toBeUndefined();
  });

  it("no file under src/ but the helper's reads the library's traditions from the store itself", () => {
    const strip = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;{}(),])\/\/.*$/gm, '$1');
    const walk = (dir, out = []) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p, out);
        else if (/\.(js|jsx|mjs)$/.test(e.name)) out.push(p.split(path.sep).join('/'));
      }
      return out;
    };
    const readers = walk('src')
      .filter((f) => /\bcustomContent\??\.traditions\b/.test(strip(fs.readFileSync(f, 'utf8'))));
    expect(readers).toEqual(['src/lib/customContentDraw.js']);
  });
});
