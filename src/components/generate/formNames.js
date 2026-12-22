/**
 * formNames.js: THE NAMES AND LINES THE FORM PRINTS (second pass, rows 320 and 335): an institution by the name its town and
 * the Compendium print, never the stored one; the catalogue's lines in the site's one spelling. A PRINT only: every key,
 * filter and choice keeps the stored name, and the search finds either. A number in brackets stays only where two rows of
 * the catalogue would else read alike ("Merchant guilds (3-8)", "(15-40)", "(50-100+)").
 * @enforced-by tests/components/formSaysWhatForgeDoes.test.jsx
 */
import { institutionalCatalog } from '../../data/institutionalCatalog.js';
import { institutionDisplayName, institutionHouseLabel, nameMarkPrinted } from '../../domain/display/institutionDisplayName.js';
import { lineBritish } from '../../domain/display/servicesLineBritish.js';

/** The labels two or more rows of the catalogue share without their brackets. @type {Set<string> | null} */
let shared = null;
function sharedLabels() {
  if (!shared) {
    const names = new Set(Object.values(institutionalCatalog).flatMap((size) => Object.values(size).flatMap((rows) => Object.keys(rows))));
    const once = new Set();
    shared = new Set();
    for (const name of names) {
      const label = institutionHouseLabel(name);
      if (once.has(label)) shared.add(label);
      once.add(label);
    }
  }
  return shared;
}

/** @param {string} name the stored name @returns {string} the name the form prints */
export function houseNamePrinted(name) {
  const label = institutionHouseLabel(name);
  return nameMarkPrinted(sharedLabels().has(label) ? institutionDisplayName(name) : label);
}

/** @param {string} name a service's stored name @returns {string} the name the form prints */
export const serviceNamePrinted = (name) => nameMarkPrinted(institutionDisplayName(name));

/** @param {unknown} line a catalogue line @returns {string} the line in the one spelling */
export const linePrinted = (line) => lineBritish(line);
