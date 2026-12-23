/**
 * doorsCuresSearchLines.test.js: WHILE A DOOR IS CLOSED, WHAT A SEARCH RESULT AND A LINK PREVIEW SHOW LEAVES THE CLOSED
 * THING OUT (src/lib/underDevelopment.js; row 5 of the doors' table, (j) of DOORS 26's resume plan, the ruled lines).
 *
 * Three lines, each made once in `src/lib/seo.js` at module load: the Guide's (`'about-guide'`, the Realm), the
 * Gallery's (`gallery`, the shared maps and campaigns: closed while both share doors are closed) and every page's
 * default (`DEFAULT_DESCRIPTION`, the Realm; it is also the site's description in the structured data every page
 * carries). The build bakes them into the static pages (`scripts/prerender-routes.mjs`): no baked page carries an open
 * line while its door is closed. The server's own head for the bare Gallery (`api/_metaShell.js`, what a link's
 * preview of the Gallery shows) takes the Gallery's ruled line too (the chair's ruling of 00:58 UTC on 2026-12-14).
 * Opened by the one helper, today's line returns, to the character.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { everyRow } from '../helpers/everyRow.js';

const H = vi.hoisted(() => ({ open: null }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});

const { DOOR } = await import('../../src/lib/underDevelopment.js');

const OPEN = {
  guide: 'How to forge, keep and share settlements in SettlementForge, from a first settlement to the living world.',
  gallery: 'Browse settlements and realms shared by the SettlementForge community.',
  fallback: 'Living tabletop-RPG settlements with economies, powers, NPCs and history, simulated as a world that keeps running.',
  server: 'Browse living settlements and realms shared by the SettlementForge community.',
};
const CLOSED = {
  guide: 'How to forge, keep and share settlements in SettlementForge.',
  gallery: 'Browse settlements shared by the SettlementForge community.',
  fallback: 'Living tabletop-RPG settlements with economies, powers, NPCs and history.',
};

// A shell in index.html's shape (the prerender's own pins use the same order).
const SHELL = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>SettlementForge</title>
    <meta name="description" content="Most generators roll on a table. This one simulates." />
    <meta property="og:title" content="SettlementForge" />
    <meta property="og:description" content="Most generators roll on a table. This one simulates." />
    <meta name="twitter:description" content="default" />
    <script type="module" crossorigin src="/assets/index-DEADBEEF.js"></script>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

/** The three lines as the module makes them, with the doors as they stand when it loads. */
async function lines() {
  vi.resetModules();
  const seo = await import('../../src/lib/seo.js');
  const shell = await import('../../api/_metaShell.js');
  return {
    guide: seo.VIEW_DESCRIPTIONS['about-guide'],
    gallery: seo.VIEW_DESCRIPTIONS.gallery,
    fallback: seo.DEFAULT_DESCRIPTION,
    site: seo.siteGraph()['@graph'].find((n) => n['@type'] === 'SoftwareApplication').description,
    server: shell.buildMetaForKind({ kind: 'gallery-index', noindex: false }, null).description,
  };
}

/** Every page the build bakes, as `[path, html]`, with the doors as they stand when the modules load. */
async function bakedPages() {
  vi.resetModules();
  const P = await import('../../scripts/prerender-routes.mjs');
  const { GALLERY_HUBS } = await import('../../src/lib/galleryHubs.js');
  const { COMPENDIUM_INDEX } = await import('../../src/domain/compendium/searchIndex.js');
  return [
    ...P.staticRouteViews().map(({ view, path }) => [path, P.renderStatic(SHELL, view, path)]),
    ...GALLERY_HUBS.map((hub) => [hub.path, P.renderHub(SHELL, hub)]),
    ...COMPENDIUM_INDEX.map((e) => [`/compendium/${e.id}`, P.renderEntry(SHELL, e)]),
    ...P.PRERENDERED_SECTION_SLUGS.map((s) => [`/compendium/${s}`, P.renderSection(SHELL, s)]),
  ];
}

const ogDescription = (html) => (html.match(/<meta\s+property="og:description"\s+content="([^"]*)"/i) || [])[1];

const beforeRow = () => { H.open = null; };
beforeEach(beforeRow);

describe('every door closed: the ruled lines', () => {
  test('the three lines where they are made, the site description in the structured data, and the server\'s Gallery line', async () => {
    expect(await lines()).toEqual({ guide: CLOSED.guide, gallery: CLOSED.gallery, fallback: CLOSED.fallback, site: CLOSED.fallback, server: CLOSED.gallery });
  });

  test('no baked page carries an open line; the Guide\'s page bakes its closed line', async () => {
    const pages = await bakedPages();
    // RE-AIMED (CURES AFTER 16, item (32)): more than 200 before; while the build hides the Compendium's Operations section
    // (lib/compendiumOperationsGate.js compendiumOperationsShown) neither it nor any operation's page is baked: 80 fewer (151 baked).
    expect(pages.length, 'anchor: the build bakes its pages').toBeGreaterThan(140); // 311 less the 80 shut doors' operations (PLAIN LAST 1), less the 80 of the hidden section
    const guide = pages.find(([path]) => path === '/about/guide');
    expect(guide, 'anchor: the Guide\'s page is baked').toBeTruthy();
    expect(ogDescription(guide[1])).toBe(CLOSED.guide);
    const carrying = pages.filter(([, html]) => Object.values(OPEN).some((line) => html.includes(line))).map(([path]) => path);
    // Anchored: every page carries the closed default in its structured data, on the same road the open one took.
    expect(pages.every(([, html]) => html.includes(CLOSED.fallback)), 'anchor: each page carries the site description').toBe(true);
    expect(carrying).toEqual([]);
  });
});

describe('the Realm opened by the one helper: today\'s Guide line and default; the Gallery\'s stays closed', () => {
  test('the lines', async () => {
    H.open = [DOOR.REALM];
    expect(await lines()).toEqual({ guide: OPEN.guide, gallery: CLOSED.gallery, fallback: OPEN.fallback, site: OPEN.fallback, server: CLOSED.gallery });
  });

  test('the Guide\'s baked page', async () => {
    H.open = [DOOR.REALM];
    const guide = (await bakedPages()).find(([path]) => path === '/about/guide');
    expect(ogDescription(guide[1])).toBe(OPEN.guide);
    expect(guide[1].includes(OPEN.fallback)).toBe(true);
  });
});

describe('one share door opened by the one helper: today\'s Gallery line; the Realm\'s lines stay closed', () => {
  test('every row: %s', () => everyRow([['share-maps'], ['share-campaign']], async (door) => {
    H.open = [door];
    expect(await lines()).toEqual({ guide: CLOSED.guide, gallery: OPEN.gallery, fallback: CLOSED.fallback, site: CLOSED.fallback, server: OPEN.server });
  }, beforeRow));
});
