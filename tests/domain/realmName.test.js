/**
 * realmName.test.js — A STORED DEFAULT REALM NAME PRINTS PLAIN (point 129).
 *
 * The default name is plain (composeInstantWorld; its own test). A stored default prints
 * plain wherever the owner's pages, books and file names print a realm's name, by an exact
 * comparison with the realm's own record; a name a DM typed prints as typed.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PLAIN_REALM_NAME, realmNameOf } from '../../src/domain/display/realmName.js';
import { collectWorldBook } from '../../src/utils/generateWorldBook.js';

const STORED = 'k3x9q2m1ab';
const storedDefault = (extra = {}) => ({ id: 'c1', name: `Instant Realm ${STORED}`, instantWorld: { seed: STORED, realmSize: 'small' }, settlementIds: [], ...extra });

describe('a stored default realm name prints plain', () => {
  it('the exact stored default prints as "Instant Realm"', () => {
    expect(realmNameOf(storedDefault())).toBe(PLAIN_REALM_NAME);
    expect(PLAIN_REALM_NAME).toBe('Instant Realm');
  });

  it('a name a DM typed prints as typed, even one that starts "Instant Realm"', () => {
    for (const name of ['The Marches', 'Instant Realm of the North', `Instant Realm ${STORED} II`, `instant realm ${STORED}`]) {
      expect(realmNameOf(storedDefault({ name }))).toBe(name);
    }
  });

  it('only the realm\'s own record matches; with nothing to compare the name prints as stored', () => {
    expect(realmNameOf(storedDefault({ instantWorld: { seed: 'another' } }))).toBe(`Instant Realm ${STORED}`);
    expect(realmNameOf(storedDefault({ instantWorld: undefined }))).toBe(`Instant Realm ${STORED}`);
    expect(realmNameOf(storedDefault({ instantWorld: { seed: '' } }))).toBe(`Instant Realm ${STORED}`);
  });

  it('a missing campaign or name prints the caller\'s fallback', () => {
    expect(realmNameOf(null, 'Untitled Campaign')).toBe('Untitled Campaign');
    expect(realmNameOf({ id: 'c2' }, 'campaign')).toBe('campaign');
  });

  it('the World Book\'s title prints the stored default plain', () => {
    const book = collectWorldBook(storedDefault(), []);
    expect(book.title).toBe('Instant Realm');
    expect(collectWorldBook(storedDefault({ name: 'The Marches' }), []).title).toBe('The Marches');
  });
});

// THE CENSUS: every place the owner's pages, books and files print a campaign's name asks
// realmNameOf. A direct `<campaign>.name` read in a printing tree is a site that would print
// the stored default raw. Writers and the store's own bookkeeping (src/store, src/lib) are
// not printing trees.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const PRINT_TREES = ['src/components', 'src/utils', 'src/pdf', 'src/hooks', 'src/domain/ai'];
const DIRECT_READ = /\b(?:campaign|activeCampaign|camp|realmCampaign|targetCampaign)\??\.name\b|getCampaignForSettlement\([^)]*\)\??\.name\b/g;
const CAMPAIGN_LIST_FILES = Object.freeze({
  // Lists that iterate campaigns as `c`: the census cannot tell a campaign `c` from a cult
  // `c` by name, so these files are named, and each must route its campaign label.
  'src/components/settlements/BulkActionBar.jsx': 1,
  'src/components/settlements/SettlementCard.jsx': 2,
  'src/components/map/WorldMapToolbar.jsx': 1,
  'src/components/generate/PlaceInRegionCard.jsx': 1,
  'src/components/admin/AdminSimTuningPanel.jsx': 1,
});

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(jsx?|mjs)$/.test(e)) out.push(p);
  }
  return out;
}

describe('every printing site asks realmNameOf', () => {
  const files = PRINT_TREES.flatMap((t) => walk(join(ROOT, t)));

  it('no printing tree reads a campaign\'s name directly', () => {
    const found = [];
    for (const abs of files) {
      const src = readFileSync(abs, 'utf8').split('\n');
      src.forEach((line, i) => {
        if (/^\s*(\/\/|\*)/.test(line)) return;
        for (const m of line.matchAll(DIRECT_READ)) found.push(`${relative(ROOT, abs)}:${i + 1} ${m[0]}`);
      });
    }
    expect(found).toEqual([]);
    expect(files.length, 'anchor: the printing trees were walked').toBeGreaterThan(500);
  });

  it('each campaign list routes its labels through realmNameOf', () => {
    for (const [rel, n] of Object.entries(CAMPAIGN_LIST_FILES)) {
      const src = readFileSync(join(ROOT, rel), 'utf8');
      expect((src.match(/realmNameOf\(c\b/g) || []).length, rel).toBeGreaterThanOrEqual(n);
    }
  });
});
