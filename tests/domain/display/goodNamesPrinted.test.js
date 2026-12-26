/**
 * goodNamesPrinted.test.js: THE TABLE OF A GOOD'S PRINTED NAME CANNOT HIDE A PRINTED WORD (SPELLING 5, step (1); the
 * chair's ruling A (iv) of the seating of SPELLING 5, 2026-12-20; group (E), AA-13 point 10 (a)).
 *
 * `src/domain/display/goodNamesPrinted.js` maps a stored name of a good to the word a person reads. Its keys are stored
 * names, kept letter for letter (rule (b)); so the table may hold no key that is not a stored name, and no value that
 * is anything but its key in the British spelling. Arms: (a) every key is found, letter for letter, in the source that
 * stores goods' names (the files below); a key the data no longer stores turns it red; (b) no key equals its value;
 * (c) each value differs from its key by these word pairs alone: armor and armour, jewelry and jewellery, draft and
 * draught, sulfur and sulphur, woolen and woollen; (d) the function gives the table's word for an exact key and every
 * other value as given; (e) the closed list: the leaf is imported by print-site files and `tradePillWord.js` alone.
 */
import { neededNamesOf } from '../../../src/components/new/tabs/economicsView.js';
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GOOD_NAMES_PRINTED, goodNamePrinted } from '../../../src/domain/display/goodNamesPrinted.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/** The source that stores goods' names (a stored name, or, in the price list's table, a stored name in lower case). */
const STORING_FILES = [
  'src/data/geographyData.js', // a terrain's critical needs (row 1455)
  'src/data/supplyGoods.js',
  'src/data/supplyChainData.js',
  'src/data/resourceData.js',
  'src/data/resourceChains.js',
  'src/data/tradeGoodsData.js',
  'src/generators/demandProfile.js',
  'src/domain/display/priceListNames.js',
];

/** THE CLOSED LIST OF THE LEAF'S IMPORTERS (B 3 of the seating of SPELLING 5): print-site files and `tradePillWord.js`
 * alone, never a seam. Each surface's commit adds its files; a seam that imports the leaf turns this red. */
const IMPORTERS = [
  // the second pass's rows 407 and 398: the adding page and the fit's sentences; what an institution needs and makes
  'src/components/townPages/TownAddingPage.jsx', 'src/copy/townFit.js', 'src/domain/supply/institutionSupply.js',
  'src/components/TradeDynamicsPanel.jsx',
  'src/domain/display/criticalImportsShown.js', // the list of what is needed (row 1455)
  'src/foundry/journalPages.js',
  'src/components/admin/usage/pickedNames.js', // the developer page (USAGE 1): a picked good, by the name printed
  // the changing pages: what a change adds and takes, and the names a settlement holds; the Compendium's own lists; the kinds of goods, A to Z
  'src/components/townPages/changeSummary.js', 'src/components/townPages/heldNames.js', 'src/components/townPages/saidOnPages.js',
  'src/components/townPages/TownResourcesPage.jsx', // PLACE: what a resource gives, by the name printed
  'src/components/changeLog/changeFacts.js', // the maker's change log: a good that came or went, by the name printed (CHRONICLE 1)
  'src/components/changeLog/createdLines.js', // CHRONICLE 2: a good forced or excluded on Create, told by its printed name
  'src/components/compendium/customContentPrinted.js', 'src/domain/display/goodKinds.js',
  // LISTS 2, Part 9: these two sort their goods by the name printed
  'src/components/new/tabs/EconomicsTab.jsx', 'src/components/new/tabs/RelationshipsTab.jsx',
  'src/components/new/tabs/economicsView.js', // the rolls stand A to Z by the name they print
  'src/components/new/tabs/ResourcesTab.jsx', // what a resource's chain ends in, by the name printed
  'src/components/new/tabs/resourcesView.js', // what a resource could be sold as, each good by its printed name (round 3 of 2026-12-26)
  'src/domain/dossier/dossierSearchPages.js', // the dossier's search: a good on Economics is found, and listed, by the name that page prints (2026-12-25)
  // LINKS 2, point B: the goods a house's entry says need it, by the name printed
  'src/domain/display/houseWork.js',
  'src/domain/search/searchThings.js', // a search finds a good by the name a person reads (2026-12-25)
  'src/pdf/lib/viewModelBodySlices.js',
  'src/pdf/sections/Cover.jsx',
  'src/pdf/sections/EconomicsTrade.jsx',
  'src/pdf/sections/ResourcesProduction.jsx',
  'src/pdf/sections/SupplyChainFlow.jsx',
];

/** Every file under src/ that imports the leaf. */
const importersFound = () => {
  /** @type {string[]} */ const out = [];
  /** @param {string} d */
  const walk = (d) => {
    for (const n of readdirSync(join(ROOT, d))) {
      const rel = `${d}/${n}`;
      if (statSync(join(ROOT, rel)).isDirectory()) walk(rel);
      else if (/\.(js|jsx|mjs)$/.test(n) && rel !== 'src/domain/display/goodNamesPrinted.js'
        && /from\s+['"][^'"]*goodNamesPrinted\.js['"]/.test(readFileSync(join(ROOT, rel), 'utf8'))) out.push(rel);
    }
  };
  walk('src');
  return out.sort();
};

/** The only word pairs a value may differ from its key by (American, British). */
const PAIRS = [['armor', 'armour'], ['jewelry', 'jewellery'], ['draft', 'draught'], ['sulfur', 'sulphur'], ['woolen', 'woollen']];

/** A stored name with every pair's American word turned British, the case of its first letter kept. @param {string} s */
const britishByPairs = (s) => PAIRS.reduce((acc, [us, gb]) => acc.replace(new RegExp(`\\b(${us[0]}|${us[0].toUpperCase()})${us.slice(1)}\\b`, 'g'), (_m, c) => c + gb.slice(1)), s);

describe('THE TABLE OF A GOOD\'S PRINTED NAME: stored names as keys, British spelling as values, nothing else', () => {
  const sources = STORING_FILES.map((f) => readFileSync(join(ROOT, f), 'utf8'));
  const entries = Object.entries(GOOD_NAMES_PRINTED);

  it('the table is frozen and holds the thirteen pairs', () => {
    expect(Object.isFrozen(GOOD_NAMES_PRINTED)).toBe(true);
    expect(entries.length).toBe(13); // 14 -> 13 (LAST LOOKS): 'Weapons & Armor' prints through printedNames.js, which writes the "and" out
  });

  it('(a) every key is a stored name, found letter for letter in the source that stores goods\' names', () => {
    const lost = entries.map(([k]) => k).filter((k) => !sources.some((src) => src.includes(`'${k}'`) || src.includes(`"${k}"`)));
    expect(lost).toEqual([]);
  });

  it('(b) no key equals its value', () => {
    expect(entries.filter(([k, v]) => k === v)).toEqual([]);
  });

  it('(c) each value differs from its key by the five word pairs alone', () => {
    expect(entries.filter(([k, v]) => britishByPairs(k) !== v)).toEqual([]);
  });

  it('(e) the closed list: the leaf is imported by its print-site files alone', () => {
    expect(importersFound()).toEqual([...IMPORTERS].sort());
  });

  it('(d) an exact key prints the table\'s word; every other value comes back as given', () => {
    expect(goodNamePrinted('Draft horses')).toBe('Draught horses');
    expect(goodNamePrinted('woolen cloth')).toBe('woollen cloth');
    expect(neededNamesOf(['Livestock for meat and draft'])).toEqual(['livestock for meat and draught']); // row 1455: the page's list
    expect(goodNamePrinted('Divine favor')).toBe('Divine favor');
    expect(goodNamePrinted('draft horses')).toBe('draft horses');
    expect(goodNamePrinted('Grain')).toBe('Grain');
    expect(goodNamePrinted('')).toBe('');
    expect(goodNamePrinted(undefined)).toBe(undefined);
    expect(goodNamePrinted(null)).toBe(null);
    expect(goodNamePrinted('constructor')).toBe('constructor');
  });
});
