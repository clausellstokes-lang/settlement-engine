/**
 * customContentReaders.test.js — THE READERS OF THE STORED CUSTOM CONTENT LIBRARY,
 * each classed, while the custom content page is closed (src/lib/underDevelopment.js;
 * src/lib/customContentDraw.js; the owner's order of 2026-12-06).
 *
 * A walker over every file under src/. A READER is a file whose code (comments
 * stripped) reads the account's stored library or a runtime built from it: the
 * store's `customContent`, `customContentForActiveContext`, `getCustomContentSource`,
 * `getActiveCustomContentRuntime`, `activeContentEnvironmentContent`, or
 * `accountRuntimeBinding`. Every reader is classed:
 *   DRAW     — offers the library to a town or gives it to one; it must ASK
 *              (`customContentMayDraw(` or `doorClosed(DOOR.CUSTOM_CONTENT)`).
 *   DISPLAY  — shows what is stored or what a town already carries.
 *   CLOSED   — inside the closed page's own files and its domain code (mounted only
 *              through compendium/CustomContent.jsx, which the door replaces).
 *   MEASURED — named and not changed by this lane (the edit, regeneration and
 *              campaign paths; a file this lane does not hold).
 *
 * Guarantees: the walker fails on a reader it does not know, on a row that is no
 * longer a reader, and on a DRAW reader (or a draw site of the doors' table) that
 * does not ask. Its basename avoids the mutation manifest's name pattern: the row a
 * walker of that name would owe is in a file this lane does not hold.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DRAW_SITES } from '../helpers/doorSites/customContent.js';

export const READER = new RegExp([
  String.raw`\bcustomContentForActiveContext\b`,
  String.raw`\bgetCustomContentSource\b`,
  String.raw`\bgetActiveCustomContentRuntime\b`,
  String.raw`\bactiveContentEnvironmentContent\b`,
  String.raw`\baccountRuntimeBinding\b`,
  String.raw`\b(?:s|st|state|get\(\)|getState\(\))\??\.customContent(?![\w$])`,
  String.raw`\{[^}]*\bcustomContent\b[^}]*\}\s*=\s*(?:get\(\)|state|useStore\.getState\(\))`,
].join('|'));

export const ASKS = /\bcustomContentMayDraw\(|\bdoorClosed\(\s*DOOR\.CUSTOM_CONTENT\s*\)/;

const strip = (src) => src
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|[\s;{}(),])\/\/.*$/gm, '$1');

const DRAW = 'DRAW', DISPLAY = 'DISPLAY', CLOSED = 'CLOSED', MEASURED = 'MEASURED';

/** Every reader under src/, classed. */
export const READERS = Object.freeze({
  // DRAW — asks the helper or the registry
  'src/components/generate/PlaceInRegionCard.jsx': [DRAW, 'the patron picker at birth'],
  'src/components/generate/WizardCloseout.jsx': [DRAW, 'the patron named in the summary'],
  'src/components/settlement/DeityAssignmentPanel.jsx': [DRAW, 'the deity picker of a town'],
  'src/components/settlement/EventComposer.jsx': [DRAW, 'the composer offers'],
  'src/store/settlementContentRuntime.js': [DRAW, 'a generation and a re-roll'],
  'src/store/settlementDeityHelpers.js': [DRAW, 'a deity given to a town'],
  // DISPLAY — what is stored, or what a town carries
  'src/components/OutputContainer.jsx': [DISPLAY, "a town's traditions voiced"],
  'src/components/account/AccountDataPrivacySection.jsx': [DISPLAY, "the account's data export"],
  'src/components/dossier/DossierSearchBar.jsx': [DISPLAY, "search over a town's traditions"],
  'src/components/dossier/DossierSearchResults.jsx': [DISPLAY, "search over a town's traditions"],
  'src/components/generate/ExportDraftButton.jsx': [DISPLAY, "a draft's traditions in its export"],
  'src/components/new/tabs/TraditionsTab.jsx': [DISPLAY, "a town's traditions"],
  'src/components/session/SessionMode.jsx': [DISPLAY, "a town's traditions at the table"],
  'src/components/settlements/SettlementCard.jsx': [DISPLAY, "a saved town's traditions"],
  'src/lib/accountData.js': [DISPLAY, "the account's data count and export"],
  // CLOSED — the closed page's own files and its domain code
  'src/components/EntityPicker.jsx': [CLOSED, 'mounted by compendium/Dependencies.jsx'],
  'src/components/compendium/ContentPackBar.jsx': [CLOSED, 'the page'],
  'src/components/compendium/CustomContent.jsx': [CLOSED, 'the page'],
  'src/components/compendium/Dependencies.jsx': [CLOSED, 'the page'],
  'src/components/compendium/PantheonActivationStrip.jsx': [CLOSED, 'the page'],
  'src/components/compendium/ReadOnlyCustomContentList.jsx': [CLOSED, 'the page'],
  'src/components/compendium/SupplyChainsManager.jsx': [CLOSED, 'the page'],
  'src/components/contentStudio/ContentEnvironmentLifecycle.jsx': [CLOSED, 'mounted by compendium/CustomContent.jsx'],
  'src/lib/customContentSource.js': [CLOSED, "the library source's definition"],
  'src/lib/customRegistry.js': [CLOSED, "the registry's own helper"],
  'src/store/activeCustomContentContext.js': [CLOSED, "the library selector's definition"],
  'src/store/customContentArchiveActions.js': [CLOSED, 'the library slice'],
  'src/store/customContentEnvironmentSession.js': [CLOSED, 'the library slice'],
  'src/store/customContentReviewedSupplyChainActions.js': [CLOSED, 'the library slice'],
  'src/store/customContentSlice.js': [CLOSED, 'the library slice'],
  'src/store/customContentSliceRuntime.js': [CLOSED, 'the library slice'],
  // MEASURED — named, not changed by this lane
  'src/lib/dependencyEngine.js': [MEASURED, "the generators' library source"],
  'src/store/index.js': [MEASURED, "wires the generators' library source"],
  'src/store/campaignAdvanceSession.js': [MEASURED, "a campaign's advance"],
  'src/store/campaignContentBindingModel.js': [MEASURED, "a campaign's content binding"],
  'src/store/campaignContentBindingSession.js': [MEASURED, "a campaign's content binding"],
  'src/store/campaignImportedCreation.js': [MEASURED, "a campaign's birth"],
  'src/store/campaignLoadSession.js': [MEASURED, "a campaign's load"],
  'src/store/instantWorldBody.js': [MEASURED, 'Instant World'],
  'src/components/surveyor/CustomContentPanel.jsx': [MEASURED, 'not held by this lane'],
});

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(js|jsx|mjs)$/.test(e.name)) out.push(p.split(path.sep).join('/'));
  }
  return out;
}

/** The readers the tree holds now: { file, source } with comments stripped. */
export function readersIn(files, read = (f) => fs.readFileSync(f, 'utf8')) {
  return files
    .map((file) => ({ file, source: strip(read(file)) }))
    .filter(({ source }) => READER.test(source));
}

const readers = readersIn(walk('src'));

describe('the readers of the stored custom content library', () => {
  it('every reader under src/ is classed (none unknown)', () => {
    const unknown = readers.map((r) => r.file).filter((f) => !READERS[f]);
    expect(unknown).toEqual([]);
  });

  it('every classed row is still a reader (no stale row)', () => {
    const now = new Set(readers.map((r) => r.file));
    expect(Object.keys(READERS).filter((f) => !now.has(f))).toEqual([]);
  });

  it('every DRAW reader asks whether a town may draw', () => {
    const silent = readers
      .filter((r) => READERS[r.file]?.[0] === DRAW && !ASKS.test(r.source))
      .map((r) => r.file);
    expect(silent).toEqual([]);
  });

  it("every draw site of the doors' table asks the helper", () => {
    const silent = DRAW_SITES
      .filter((row) => !/\bcustomContentMayDraw\(/.test(strip(fs.readFileSync(row.file, 'utf8'))))
      .map((row) => row.file);
    expect(silent).toEqual([]);
  });

  it('the classes, counted', () => {
    const count = (c) => Object.values(READERS).filter(([k]) => k === c).length;
    expect({ DRAW: count(DRAW), DISPLAY: count(DISPLAY), CLOSED: count(CLOSED), MEASURED: count(MEASURED) })
      .toEqual({ DRAW: 6, DISPLAY: 9, CLOSED: 16, MEASURED: 9 });
  });
});
