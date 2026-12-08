/**
 * e2e/support/openDoors.js — THE ONE WAY AN END-TO-END SPEC PASSES A CLOSED DOOR.
 *
 * The doors (src/lib/underDevelopment.js) close four pages by the owner's order of
 * 2026-12-06. The registry is code: no build switch, environment variable, address, query
 * or stored flag opens a door, and a production build carries no way to open one. The
 * chair's ruling (W-136): "A spec-side double on the dev server serves the registry with
 * no closed door; nothing a production build can carry."
 *
 * So a spec that tests a closed page names its doors here, and this helper routes ITS OWN
 * BROWSER's request for the registry module on the dev server. The dev server's own answer
 * is fetched and served with the named entries struck from CLOSED_DOORS, which is the
 * registry's own way to reopen a page ("Remove a name to reopen that page"). Nothing under
 * src/ changes, nothing is written, and the route lives only as long as the spec's page.
 * A spec that names no door meets every door closed, as a visitor does.
 *
 * It fails loudly rather than open nothing: a name that is not a door, or a registry whose
 * list no longer holds the entry, throws. Its own spec is e2e/open-doors.spec.js.
 */
import { DOOR } from '../../src/lib/underDevelopment.js';

export { DOOR };

/** The dev server's address for the registry module (Vite may add a query). */
export const REGISTRY_REQUEST = /\/src\/lib\/underDevelopment\.js(?:\?[^#]*)?$/;

const LIST = /export const CLOSED_DOORS = Object\.freeze\(\[([\s\S]*?)\]\);/;

/**
 * The registry's served source with the named doors' entries struck from CLOSED_DOORS.
 * Every other byte is the dev server's own.
 * @param {string} source  the module as the dev server served it
 * @param {readonly string[]} names  door names (DOOR's values) to open
 * @returns {string}
 */
export function openDoorsInSource(source, names) {
  if (!Array.isArray(names) || names.length === 0) throw new Error('openDoors: name at least one door');
  const list = source.match(LIST);
  if (!list) throw new Error('openDoors: the registry has no CLOSED_DOORS list in the form this helper reads');
  let body = list[1];
  for (const name of names) {
    const key = Object.keys(DOOR).find((k) => DOOR[k] === name);
    if (!key) throw new Error(`openDoors: "${name}" is not a door`);
    const entry = new RegExp(`^[ \\t]*DOOR\\.${key},[ \\t]*\\n`, 'm');
    const found = body.match(new RegExp(entry.source, 'gm')) || [];
    if (found.length !== 1) throw new Error(`openDoors: the registry does not list ${key} once (found ${found.length})`);
    body = body.replace(entry, '');
  }
  return source.replace(LIST, `export const CLOSED_DOORS = Object.freeze([${body}]);`);
}

/**
 * Open the named doors for this page's whole life: its own browser's request for the
 * registry is answered with the dev server's module, the named entries struck.
 * @param {import('@playwright/test').Page} page
 * @param {readonly string[]} names  door names (DOOR's values)
 */
export async function openDoors(page, names) {
  openDoorsInSource('export const CLOSED_DOORS = Object.freeze([\n' +
    Object.keys(DOOR).map((k) => `  DOOR.${k},\n`).join('') + ']);', names);
  await page.route(REGISTRY_REQUEST, async (route) => {
    const response = await route.fetch();
    const served = await response.text();
    const headers = { ...response.headers() };
    delete headers['content-length'];
    await route.fulfill({ status: response.status(), headers, body: openDoorsInSource(served, names) });
  });
}
