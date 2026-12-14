// SITE-GROUND 4, unit 1a: the resolver's answer for every address of the routes table, under each store state,
// printed as JSON. Run on the base to make tests/config/viewPages.test.js's TODAY table (field for field):
//   node docs/chair/2026-12-08/seventeenth/site-ground/tools/viewGroundTable.mjs > <file>
// The addresses: every exact path of ROUTES, one address per param route, the bare root, a legacy ?view= link and
// a gallery ?slug= link. The store states: no mode and no settlement; each mode; a settlement with no mode.
import { ROUTES, resolveLocation } from '../../../../../../src/lib/routes.js';
import { resolveViewBackground } from '../../../../../../src/config/pageBackgrounds.js';

export const ADDRESSES = [
  '/',
  ...ROUTES.map((r) => r.path),
  '/settlements/abc', '/compendium/tiers', '/compendium/custom', '/compendium/tier-thorpe', '/compendium/not-an-entry',
  '/gallery/terrain/coastal', '/gallery/at-war', '/gallery/some-slug', '/gallery?slug=some-slug',
  '/?view=gallery&slug=some-slug', '/compendium?mode=custom', '/no-such-page',
];
export const STATES = [[null, false], ['basic', false], ['advanced', false], ['custom', false], [null, true]];
export const FIELDS = ['url', 'href', 'type', 'isFlow', 'clean', 'paintedBelowHeader', 'scrimProfile', 'ground', 'washName', 'width'];

const out = {};
for (const a of ADDRESSES) {
  const { view, params } = resolveLocation(a);
  const search = a.includes('?') ? a.slice(a.indexOf('?')) : '';
  for (const [wizardMode, settlement] of STATES) {
    const r = resolveViewBackground({ view, wizardMode, settlement, params, search });
    out[`${a} ${wizardMode}/${settlement}`] = FIELDS.map((f) => r[f]);
  }
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  process.stdout.write(`${JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"')}\n`);
}
