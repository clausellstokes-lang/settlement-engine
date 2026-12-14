import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { expect, test } from '@playwright/test';
import { DOOR, openDoors, openDoorsInSource } from './support/openDoors.js';

/**
 * e2e/open-doors.spec.js — THE HELPER THAT PASSES A CLOSED DOOR, HELD (e2e/support/openDoors.js).
 *
 * GUARANTEED:
 *   1. A page that names no door meets every door closed, as a visitor does: the Realm shows
 *      the door, and the registry the browser runs answers "closed" for all four.
 *   2. The helper opens exactly the doors it is given, and no other.
 *   3. What the browser runs is the dev server's own registry with the named entries struck,
 *      nothing more; the registry's bytes on disk are not changed.
 *   4. It opens nothing silently: a name that is not a door, an empty list, or a registry
 *      that does not list the door throws.
 *   5. It reads nothing that could open a door: no environment, storage, address or query.
 */

test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium: the doors are the same at every width');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REGISTRY = join(ROOT, 'src', 'lib', 'underDevelopment.js');
const HELPER = join(ROOT, 'e2e', 'support', 'openDoors.js');
const MODULE = '/src/lib/underDevelopment.js';
const sha = (text) => createHash('sha256').update(text).digest('hex');

/** What the page's own copy of the registry answers, door by door. */
async function answers(page) {
  return page.evaluate(async (url) => {
    const m = await import(url);
    return Object.fromEntries(Object.values(m.DOOR).map((name) => [name, m.doorClosed(name)]));
  }, MODULE);
}

async function settle(page) {
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'));
}

test('a page that names no door meets every door closed, as a visitor does', async ({ page }) => {
  await page.goto('/realm');
  await settle(page);
  await expect(page.locator(`[data-under-development="${DOOR.REALM}"]`)).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('button', { name: /^Layers$/ })).toHaveCount(0);
  expect(await answers(page)).toEqual({
    [DOOR.REALM]: true, [DOOR.CUSTOM_CONTENT]: true, [DOOR.SHARE_MAPS]: true, [DOOR.SHARE_CAMPAIGN]: true,
  });
});

test('the helper opens the Realm and no other door', async ({ page }) => {
  await openDoors(page, [DOOR.REALM]);
  await page.goto('/realm');
  await settle(page);
  await expect(page.getByRole('button', { name: /^Layers$/ })).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-under-development]')).toHaveCount(0);
  expect(await answers(page)).toEqual({
    [DOOR.REALM]: false, [DOOR.CUSTOM_CONTENT]: true, [DOOR.SHARE_MAPS]: true, [DOOR.SHARE_CAMPAIGN]: true,
  });
});

test('the helper opens two named doors and leaves the other two closed', async ({ page }) => {
  await openDoors(page, [DOOR.SHARE_MAPS, DOOR.SHARE_CAMPAIGN]);
  await page.goto('/realm');
  await settle(page);
  await expect(page.locator(`[data-under-development="${DOOR.REALM}"]`)).toBeVisible({ timeout: 20_000 });
  expect(await answers(page)).toEqual({
    [DOOR.REALM]: true, [DOOR.CUSTOM_CONTENT]: true, [DOOR.SHARE_MAPS]: false, [DOOR.SHARE_CAMPAIGN]: false,
  });
});

test("the browser runs the dev server's own registry with the named entry struck, and the file is untouched", async ({ page }) => {
  const before = readFileSync(REGISTRY, 'utf8');
  // The dev server's own answer (a request of the test, which no page route touches).
  const served = await (await page.request.get(MODULE)).text();
  expect(served.startsWith(before), 'the dev server serves the registry as it is on disk').toBe(true);
  await openDoors(page, [DOOR.REALM]);
  await page.goto('/');
  // The page's own request, through the helper's route.
  const doubled = await page.evaluate(async (url) => (await fetch(url)).text(), MODULE);
  const entry = '  DOOR.REALM,\n';
  expect(served.split(entry)).toHaveLength(2);
  expect(doubled).toBe(served.replace(entry, ''));
  expect(sha(readFileSync(REGISTRY, 'utf8'))).toBe(sha(before));
});

test('it opens nothing silently: an unknown name, no name, or an entry the registry lacks throws', () => {
  const source = readFileSync(REGISTRY, 'utf8');
  expect(openDoorsInSource(source, [DOOR.REALM])).not.toContain('  DOOR.REALM,\n');
  expect(() => openDoorsInSource(source, ['the-library'])).toThrow(/is not a door/);
  expect(() => openDoorsInSource(source, [])).toThrow(/name at least one door/);
  expect(() => openDoorsInSource(source.replace('  DOOR.REALM,\n', ''), [DOOR.REALM])).toThrow(/does not list REALM once/);
  expect(() => openDoorsInSource('export const DOOR = {};', [DOOR.REALM])).toThrow(/no CLOSED_DOORS list/);
});

test('it reads nothing that could open a door: no environment, storage, address or query', () => {
  const helper = readFileSync(HELPER, 'utf8');
  const code = helper.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  // anchored: the same code holds the one route this helper installs
  expect(code).toMatch(/await page\.route\(REGISTRY_REQUEST, /);
  expect(code).not.toMatch(/process\.env|import\.meta|localStorage|sessionStorage|location|URLSearchParams|searchParams|addInitScript|cookie/);
});
