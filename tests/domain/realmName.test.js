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
import { filesWithoutSeeds } from '../../src/lib/exportSeedStrip.js';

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
    // A typed seed (outside the generated shape, ruling 129-S4) isolates the exact arm.
    const typed = (extra) => ({ id: 'c1', name: 'Instant Realm River-7', settlementIds: [], ...extra });
    expect(realmNameOf(typed({ instantWorld: { seed: 'River-7' } }))).toBe('Instant Realm');
    expect(realmNameOf(typed({ instantWorld: { seed: 'another' } }))).toBe('Instant Realm River-7');
    expect(realmNameOf(typed({ instantWorld: undefined }))).toBe('Instant Realm River-7');
    expect(realmNameOf(typed({ instantWorld: { seed: '' } }))).toBe('Instant Realm River-7');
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

describe('a stored default with no record to compare prints plain by its one shape (ruling 129-S4)', () => {
  const noRecord = (name) => ({ id: 'c9', name, settlementIds: [] });

  it('the words and one generated token, with any number of " (imported)", print plain', () => {
    expect(realmNameOf(noRecord('Instant Realm k3x9q2m1ab'))).toBe('Instant Realm');
    expect(realmNameOf(noRecord('Instant Realm k3x9q2m1ab (imported)'))).toBe('Instant Realm (imported)');
    expect(realmNameOf(noRecord('Instant Realm k3x9q2m1ab (imported) (imported)'))).toBe('Instant Realm (imported) (imported)');
    expect(realmNameOf(noRecord('Instant Realm mx4zsgk30004abc12'))).toBe('Instant Realm');
  });

  it('every near miss prints as typed', () => {
    for (const name of [
      'Instant Realm of the North',
      'Instant Realm k3x9q2m1a',
      'Instant Realm k3x9q2m1abc',
      'Instant Realm k3x9q2m1ab and the Coast',
      'The Instant Realm k3x9q2m1ab',
      'Realm Instant k3x9q2m1ab',
      'Instant Realm K3X9Q2M1AB',
      'Instant Realm k3x9q2m1ab (copy)',
      'Instant  Realm k3x9q2m1ab',
    ]) {
      expect(realmNameOf(noRecord(name)), name).toBe(name);
    }
  });

  // ⛔ A NAME A DM TYPED IN THE SHAPE'S LETTERS IS HIS (ruling 129-S16 (2)): a generated token
  // holds at least one digit, so an all-letter word of ten or seventeen letters is a name, not a
  // default, and is left alone on every surface and in the export.
  it('an all-letter word of the token\'s length is a typed name: printed and exported as typed', () => {
    for (const name of ['Instant Realm northwards', 'Instant Realm lighthouse', 'Instant Realm abcdefghijklmnopq', 'Instant Realm northwards (imported)']) {
      expect(realmNameOf(noRecord(name)), name).toBe(name);
      const [exported] = filesWithoutSeeds({ campaigns: [noRecord(name)] }).campaigns;
      expect(exported.name, `${name} in the export`).toBe(name);
    }
    const [anchor] = filesWithoutSeeds({ campaigns: [noRecord('Instant Realm k3x9q2m1ab')] }).campaigns;
    expect(anchor.name, 'anchor: the export still writes a generated default plain').toBe('Instant Realm');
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
  // settlements/SettlementCard.jsx LEFT (2026-12-24): its menu's list of campaigns went with the menu; a line prints no campaign's name.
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

  // A campaign FOUND in a roster and read for its name (`campaigns.find(...)?.name`) is a
  // print site the direct-read pattern cannot see (ruling 129-S7: SettlementCard's
  // "name · world" line). The two sites named below print a found campaign's name and are
  // OUTSIDE ruling 129-S7's scope ("nothing else of the display side is chased"); they are
  // named here so the list can only shrink, and the chair rules on them.
  const FOUND_READ = /\bcampaigns\b[^;\n]*?\.find\([^)]*\)\??\.name\b/g;
  const FOUND_READ_NAMED = Object.freeze([
    'src/components/generate/PlaceInRegionCard.jsx',
    'src/components/generate/WizardCloseout.jsx',
  ]);

  it('no printing tree reads a found campaign\'s name directly, beyond the named sites', () => {
    const found = [];
    for (const abs of files) {
      const src = readFileSync(abs, 'utf8').split('\n');
      src.forEach((line, i) => {
        if (/^\s*(\/\/|\*)/.test(line)) return;
        for (const m of line.matchAll(FOUND_READ)) found.push(`${relative(ROOT, abs)}:${i + 1} ${m[0]}`);
      });
    }
    const files_ = [...new Set(found.map((f) => f.split(':')[0]))].sort();
    expect(files_).toEqual([...FOUND_READ_NAMED].sort());
    expect(found.length, 'anchor: the pattern still sees the named sites').toBe(FOUND_READ_NAMED.length);
  });

  it('each campaign list routes its labels through realmNameOf', () => {
    for (const [rel, n] of Object.entries(CAMPAIGN_LIST_FILES)) {
      const src = readFileSync(join(ROOT, rel), 'utf8');
      expect((src.match(/realmNameOf\(c\b/g) || []).length, rel).toBeGreaterThanOrEqual(n);
    }
  });
});
