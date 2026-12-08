/**
 * doorMounts.walker.test.js — THE DOORS' WALKER (src/lib/underDevelopment.js; the
 * owner's order of 2026-12-06).
 *
 * Guarantees, read from the source:
 *   1. every door the registry names has its mount: a file that asks
 *      `doorClosed(DOOR.<NAME>)` and mounts `<UnderDevelopment door={DOOR.<NAME>}`;
 *   2. every render site of a closed page's component, anywhere in src/ outside the
 *      closed features' own files, sits in a file that asks the registry for that door;
 *   3. the free member's Realm pitch (`map_clicked`, src/App.jsx) asks the registry;
 *   4. the registry is code: a leaf that imports nothing and reads no environment,
 *      global, address or storage; the door imports no closed feature.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

import { CLOSED_DOORS, DOOR } from '../../src/lib/underDevelopment.js';
import { commentsOnly } from '../helpers/codeOnlySource.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel) => commentsOnly(readFileSync(join(ROOT, rel), 'utf8'));

/** The door's key in DOOR, by its name. */
const KEY = Object.fromEntries(Object.entries(DOOR).map(([k, v]) => [v, k]));

/** Each door's mount: the file that shows the two words in its page's place. */
const MOUNTS = Object.freeze({
  [DOOR.REALM]: ['src/AppViews.jsx'],
  [DOOR.CUSTOM_CONTENT]: ['src/components/CompendiumPanel.jsx'],
  [DOOR.SHARE_MAPS]: ['src/components/GalleryPage.jsx'],
  [DOOR.SHARE_CAMPAIGN]: ['src/components/GalleryPage.jsx'],
});

/** The closed pages' components, and the door each belongs to. */
const CLOSED_COMPONENTS = Object.freeze({
  WorldMap: DOOR.REALM,
  RealmPhoneNotice: DOOR.REALM,
  CustomContentManager: DOOR.CUSTOM_CONTENT,
  ReadOnlyCustomContentList: DOOR.CUSTOM_CONTENT,
  GalleryMaps: DOOR.SHARE_MAPS,
  GalleryCampaigns: DOOR.SHARE_CAMPAIGN,
  CampaignPlayerView: DOOR.SHARE_CAMPAIGN,
});

/** The closed features' own files: the door stands in front of them, not inside. */
const FEATURE_OWN = [
  /^src\/components\/WorldMap\.jsx$/,
  /^src\/components\/map\//,
  /^src\/components\/compendium\/CustomContent/,
  /^src\/components\/gallery\/(GalleryMaps|GalleryCampaigns|Campaign|MapShare)/,
];

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(js|jsx)$/.test(e)) out.push(relative(ROOT, p).split('\\').join('/'));
  }
  return out;
}
const SRC = walk(join(ROOT, 'src'));
const asks = (src, door) => src.includes(`doorClosed(DOOR.${KEY[door]})`);

describe('the doors walker', () => {
  test('the walker knows every door the registry names, and no other', () => {
    expect(Object.keys(MOUNTS).sort()).toEqual(Object.values(DOOR).sort());
    expect(CLOSED_DOORS.every((d) => Object.values(DOOR).includes(d))).toBe(true);
  });

  test('every door has its mount: it asks the registry and mounts the door', () => {
    // One plain test over the rows (the lighting walker's prescription for a table-driven test):
    // every row is checked and every failing door is named, never only the first.
    const problems = [];
    let checked = 0;
    for (const [door, files] of Object.entries(MOUNTS)) {
      if (files.length === 0) problems.push(`door ${door}: no mount file listed`);
      for (const rel of files) {
        const src = read(rel);
        checked += 1;
        if (!asks(src, door)) problems.push(`door ${door}: ${rel} does not ask doorClosed(DOOR.${KEY[door]})`);
        if (!src.includes(`<UnderDevelopment door={DOOR.${KEY[door]}}`)) problems.push(`door ${door}: ${rel} does not mount the door`);
      }
    }
    expect(checked, 'every listed mount file was read').toBe(Object.values(MOUNTS).flat().length);
    expect(problems, 'each door asks the registry and mounts the door in its page\'s place').toEqual([]);
  });

  test('every render site of a closed page sits in a file that asks the registry for its door', () => {
    const sites = [];
    for (const rel of SRC) {
      if (FEATURE_OWN.some((re) => re.test(rel))) continue;
      const src = read(rel);
      for (const [name, door] of Object.entries(CLOSED_COMPONENTS)) {
        if (new RegExp(`<${name}\\b`).test(src)) sites.push({ rel, name, door, asks: asks(src, door) });
      }
    }
    // Anti-vacuity: the seven known sites are found.
    expect(sites.map((s) => s.name).sort()).toEqual(Object.keys(CLOSED_COMPONENTS).sort());
    expect(sites.filter((s) => !s.asks)).toEqual([]);
  });

  test('a party link keeps only the fact that it is a campaign: the hook asks the registry', () => {
    const src = read('src/hooks/useGalleryPageState.js');
    expect(src).toMatch(/fetchUnlistedCampaign\(/);
    expect(asks(src, DOOR.SHARE_CAMPAIGN)).toBe(true);
  });

  test("the free member's Realm pitch (map_clicked) asks the registry", () => {
    const src = read('src/App.jsx');
    const at = src.indexOf("triggerPricingMoment('map_clicked'");
    expect(at).toBeGreaterThan(-1);
    const guard = src.lastIndexOf("if (id === 'realm'", at);
    expect(guard).toBeGreaterThan(-1);
    expect(src.slice(guard, at)).toContain('!doorClosed(DOOR.REALM)');
  });

  test('the registry is code: a leaf that reads no environment, global, address or storage', () => {
    const src = read('src/lib/underDevelopment.js');
    expect(src).toMatch(/export function doorClosed\(name\) \{\s*return CLOSED_DOORS\.includes\(name\);/);
    // anchored: the same source is read live one line up (the registry's one question, its body whole)
    expect(src).not.toMatch(/\bimport\b/);
    // anchored: the same source is read live two assertions up (the registry's one question, its body whole)
    expect(src).not.toMatch(/import\.meta|process\.env|window|globalThis|localStorage|sessionStorage|location|document/);
  });

  test('the door imports no closed feature and stays a leaf', () => {
    const src = read('src/components/UnderDevelopment.jsx');
    const imports = [...src.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1]).sort();
    expect(imports).toEqual([
      '../copy/index.js', '../hooks/useIsMobile.js', './doorLetteringOutline.js', './primitives/Page.jsx', './theme.js', 'react',
    ]);
  });

  test("the lettering's outlines are data, imported by the door alone (so they ride only the door's lazy chunk)", () => {
    const outline = read('src/components/doorLetteringOutline.js');
    expect(outline).toMatch(/export const DOOR_LETTERING_VIEWBOX = '0 0 18036 1474';\s*export const DOOR_LETTERING_PATH =/);
    // anchored: the same source is read live one line up (both of its exports, in order)
    expect(outline).not.toMatch(/\bimport\b/);
    const importers = [];
    const walk = (dir) => {
      for (const name of readdirSync(join(ROOT, dir))) {
        const rel = `${dir}/${name}`;
        if (statSync(join(ROOT, rel)).isDirectory()) walk(rel);
        else if (/\.(?:js|jsx|mjs|ts|tsx)$/.test(name) && /doorLetteringOutline/.test(read(rel))) importers.push(rel);
      }
    };
    walk('src');
    expect(importers).toEqual(['src/components/UnderDevelopment.jsx']);
  });

  test('the eager shell takes the door lazily', () => {
    const src = read('src/AppViews.jsx');
    expect(src).toMatch(/const UnderDevelopment = lazy\(\(\) => import\('\.\/components\/UnderDevelopment\.jsx'\)\)/);
    // anchored: the same source is shown one line up to take the door by its lazy import
    expect(src).not.toMatch(/import UnderDevelopment from/);
  });
});
