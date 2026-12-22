/** @vitest-environment jsdom */
/**
 * tests/security/hookNamesMakerOnly.test.jsx: THE NAMED HOOK IS DRAWN ON THE MAKER'S OWN PAGE ALONE (HOOKS 2, the chair's
 * ruling of 2026-12-21: the name is drawn, never stored and never served). Three guarantees:
 *   1. NO FILE ON A READER'S ROAD IMPORTS THE NAMING FUNCTION: the import walk from every reader's root, lazy edges
 *      followed, never reaches `src/domain/dossier/hookNames.js`; the maker's page does (the walk is not vacuous).
 *   2. THE STORED RECORD AND EVERY SERVED RECORD OF A TOWN ARE THE SAME WITH THE NAMING ON AND OFF: byte for byte.
 *   3. THE PLOT HOOKS TAB PRINTS A NAMED FORM ONLY INSIDE THE MAKER'S PROVIDER, and never on a reader's page even there.
 *
 * @enforced-by npx vitest run tests/security/hookNamesMakerOnly.test.jsx
 */
import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import PlotHooksTab from '../../src/components/new/tabs/PlotHooksTab.jsx';
import { HookNamesContext } from '../../src/components/dossier/HookNamesContext.jsx';
import { hookNamesOf, NAMED_HOOK_FORMS, NAME_SLOT } from '../../src/domain/dossier/hookNames.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { galleryPayloadFor } from '../../src/domain/display/galleryVeil.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { importClosure, chainTo, FOLLOW_ALL } from '../helpers/routeClosure.js';
import { birthOnTheButtonsRoad, forgeConfigFor } from '../../scripts/generate-landing-fixture.mjs';

const ROOT = resolve(__dirname, '../..');
const rel = (/** @type {string} */ f) => relative(ROOT, f).split('\\').join('/');
const NAMING = 'src/domain/dossier/hookNames.js';
const MAKER_PAGE = 'src/components/SettlementDetail.jsx';
/** every root of a reader's road: the shared page, the players' page, the Gallery, the print, what the store saves and sends */
const READER_ROOTS = [
  'src/components/PublicDossierView.jsx', 'src/components/PartyLinkView.jsx',
  'src/components/gallery/GalleryDetail.jsx', 'src/components/GalleryPage.jsx', 'src/components/gallery/GalleryHubPage.jsx', 'src/components/gallery/CampaignPlayerView.jsx', 'src/components/gallery/ReaderPreview.jsx',
  'src/components/gallery/SharingPreview.jsx', 'src/components/gallery/CampaignWorldView.jsx', 'src/components/ShareToGallery.jsx',
  'src/hooks/useGalleryShareControls.js', 'src/components/new/publicProseCompose.js',
  'src/domain/display/publicSafe.js', 'src/domain/display/galleryVeil.js', 'src/domain/display/printRecord.js',
  'src/lib/gallery.js', 'src/lib/worldExport.js', 'src/lib/saves.js',
  'src/utils/pdfRender.worker.js', 'src/utils/generateSettlementPDF.js', 'src/utils/generateCampaignPDF.js', 'src/utils/generateWorldBook.js',
  'src/foundry/generateFoundryModule.js', 'src/pdf/lib/viewModel.js', 'src/pdf/SettlementPDF.jsx',
  'src/store/index.js', 'src/store/settlementSlice.js', 'src/store/persistProjection.js', 'src/store/persistMerge.js', 'src/store/outbox.js', 'src/store/townEditSession.js',
];

const SEEDS = ['owner-typical-village-1', 'owner-typical-town-1', 'owner-typical-city-1', 'owner-typical-metropolis-2'];
/** @type {Map<string, any>} */ const towns = new Map();
const townOf = (/** @type {string} */ seed) => { if (!towns.has(seed)) towns.set(seed, birthOnTheButtonsRoad(forgeConfigFor(seed.split('-')[2]), seed)); return towns.get(seed); };
/** every named form the town draws @param {any} town @returns {string[]} */
const namedForms = (town) => { const name = hookNamesOf(town); return town.npcs.flatMap((/** @type {any} */ n) => { const f = typeof n.plotHooks?.[0] === 'string' ? name(n.id, n.plotHooks[0]) : null; return f === null ? [] : [f]; }); };
/** every record a reader is served of a town, and the print's @param {any} town */
const served = (town) => JSON.stringify([
  toPublicSafe(town), toPublicSafe(town, { full: true }), toPublicSafe(town, { pressed: true }),
  galleryPayloadFor(town), galleryPayloadFor(town, { shareDm: true }),
  printRecordOf(town, { audience: 'owner' }), printRecordOf(town, { audience: 'reader' }),
]);

describe('1. no file on a reader\'s road imports the naming function', () => {
  test.each(READER_ROOTS)('%s', (root) => {
    const { seen, parent } = importClosure([resolve(ROOT, root)], FOLLOW_ALL);
    const hit = [...seen].find((f) => rel(f) === NAMING);
    expect(hit ? chainTo(parent, hit, ROOT).map(rel).join(' <- ') : '', `${root} reaches the naming function`).toBe('');
    expect([...seen].some((f) => rel(f) === MAKER_PAGE), `${root} reaches the maker's page`).toBe(false);
  });

  test('NOT VACUOUS: the walk reaches the tab that prints a hook from the shared page, and the naming function from the maker\'s page', () => {
    const shared = new Set([...importClosure([resolve(ROOT, 'src/components/PublicDossierView.jsx')], FOLLOW_ALL).seen].map(rel));
    expect(shared.has('src/components/new/tabs/PlotHooksTab.jsx')).toBe(true);
    expect(shared.has('src/components/dossier/HookNamesContext.jsx')).toBe(true);
    const maker = new Set([...importClosure([resolve(ROOT, MAKER_PAGE)], FOLLOW_ALL).seen].map(rel));
    expect(maker.has(NAMING)).toBe(true);
  });

  test('the naming function has ONE importer in the application, the maker\'s page; the context file imports nothing of it', () => {
    const all = [...importClosure([resolve(ROOT, 'src/main.jsx')], FOLLOW_ALL).seen];
    expect(all.length).toBeGreaterThan(500);
    const importers = all.filter((f) => rel(f) !== NAMING && /hookNames\.js['"]/.test(readFileSync(f, 'utf8'))).map(rel);
    expect(importers).toEqual([MAKER_PAGE]);
    const context = readFileSync(resolve(ROOT, 'src/components/dossier/HookNamesContext.jsx'), 'utf8');
    expect(context).toMatch(/export /);
    expect(context).not.toMatch(/from\s+['"][^'"]*hookNames\.js['"]/); // anchored: the same source is found to hold an export on the line above
  });

  test('the server\'s engine does not hold the naming function', () => {
    const bundle = readFileSync(resolve(ROOT, 'supabase/functions/_shared/engineBundle.js'), 'utf8');
    expect(bundle.includes('hookNamesOf')).toBe(false);
    expect(Object.keys(NAMED_HOOK_FORMS).length).toBeGreaterThan(0);
  });
});

describe('2. the stored record and every served record are the same with the naming on and off', () => {
  test.each(SEEDS)('%s', (seed) => {
    const town = townOf(seed);
    const storedOff = JSON.stringify(town);
    const servedOff = served(town);
    const forms = namedForms(town); // THE NAMING ON: every hook of the town drawn
    expect(JSON.stringify(town), 'the stored record').toBe(storedOff);
    expect(served(town), 'the served records').toBe(servedOff);
    for (const form of forms) { expect(storedOff.includes(form), form).toBe(false); expect(servedOff.includes(form), form).toBe(false); }
  }, 300000);

  test('NOT VACUOUS: the sample draws a named form', () => {
    expect(SEEDS.reduce((n, seed) => n + namedForms(townOf(seed)).length, 0)).toBeGreaterThan(3);
  }, 300000);
});

describe('3. the Plot Hooks tab prints a named form inside the maker\'s provider alone', () => {
  const town = () => townOf('owner-typical-metropolis-2');
  /** the words the tab prints, its marks taken off @param {any} props @param {any} [value] */
  const draw = (props, value) => renderToStaticMarkup(value === undefined
    ? <PlotHooksTab settlement={town()} {...props} />
    : <HookNamesContext.Provider value={value}><PlotHooksTab settlement={town()} {...props} /></HookNamesContext.Provider>)
    .replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const tails = () => namedForms(town());

  test('the maker\'s page: inside the provider the named form is printed', () => {
    const html = draw({}, hookNamesOf(town()));
    const t = tails();
    expect(t.length).toBeGreaterThan(0);
    for (const tail of t) expect(html.includes(tail), tail).toBe(true);
  }, 300000);

  test('with no provider the tab is what it is with the naming off, and holds no named form', () => {
    const off = draw({}, undefined);
    expect(draw({}, null)).toBe(off);
    for (const tail of tails()) expect(off.includes(tail), tail).toBe(false);
  }, 300000);

  test('a reader\'s page takes no name even inside a provider', () => {
    const reader = draw({ publicDossier: true }, undefined);
    expect(draw({ publicDossier: true }, hookNamesOf(town()))).toBe(reader);
    for (const tail of tails()) expect(reader.includes(tail), tail).toBe(false);
  }, 300000);
});
