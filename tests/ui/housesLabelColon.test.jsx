/**
 * housesLabelColon.test.jsx: THE OWNER'S COLON ON THE HOUSES' PAGES (LOOK HOUSES 10, unit 3; the owner's word of
 * 2026-12-12 as E-124 point 4 rules it, "Via" by E-129 point 4). On every houses page of the look samples (Institutions,
 * Services and Power, both towns, both faces), every capitals label that its value follows on the same line (the kit's
 * entry line and field list) ends in EXACTLY ONE colon, the one the kit's `labelWords` prints: never typed by hand in a
 * twin's own source, never doubled. The contact row's "Connection:" is the live card's own words, not a capitals label,
 * and prints as the live card prints it, one colon. NON-VACUITY: the labels the start file names ("Backs", "Services")
 * and Power's field labels are read on the pages.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { LOOK_SAMPLES } from '../../src/components/organic/samples/look/registry.jsx';
import { labelWords } from '../../src/components/organic/Devices.jsx';

const ROOT = process.cwd();
const HOUSES = LOOK_SAMPLES.filter((s) => s.id.startsWith('look-houses-'));
const docOf = (s) => new JSDOM(`<!doctype html><html lang="en"><body>${renderToStaticMarkup(s.render())}</body></html>`).window.document;
/** The kit's two labels that a value follows on the same line (E-124 point 4 (b)), as the kit prints them. */
const TAKES_COLON = ['.lk-entry__label', '.lk-fields__label'];
/** The three twins whose own labels this lane holds. */
const TWINS = ['src/components/new/tabs/InstitutionsTab.jsx', 'src/components/new/tabs/ServicesTab.jsx', 'src/components/new/tabs/PowerTab.jsx']; // a twin switched in place holds its tab's path (T-19); the Power register is the Power tab since TABS SWITCH F 1

describe('THE OWNER\'S COLON on the houses\' pages: a capitals label that its value follows ends in one colon, through the kit', () => {
  const read = {};
  const faults = [];
  let connections = 0;
  for (const s of HOUSES) {
    const doc = docOf(s);
    for (const sel of TAKES_COLON) {
      for (const el of doc.querySelectorAll(sel)) {
        const words = el.textContent;
        const bare = words.replace(/:+\s*$/, '');
        read[bare] = (read[bare] || 0) + 1;
        if (words !== labelWords(bare) || !/[^:]:$/.test(words)) faults.push(`${s.id}: "${words}" (${sel}) is not its words and one colon`);
        if (/^\s*:/.test(el.nextSibling?.textContent ?? '')) faults.push(`${s.id}: "${words}" (${sel}) is followed by a colon run`);
      }
    }
    for (const el of doc.querySelectorAll('[data-testid="institution-face-label"]')) {
      connections += 1;
      if (el.textContent !== 'Connection:') faults.push(`${s.id}: the contact row's label prints "${el.textContent}", not the live card's "Connection:"`);
    }
  }

  it('reads every houses page, and on them the labels the rulings name', () => {
    expect(HOUSES.length).toBe(12);
    for (const w of ['Backs', 'Services', 'Stability', 'Public legitimacy']) expect(read[w], `"${w}" is read on the houses' pages`).toBeGreaterThan(0);
    expect(connections, 'NON-VACUITY: the contact row prints on the owner\'s Institutions pages').toBeGreaterThan(0);
  });

  it('every such label ends in exactly one colon, the kit\'s; the contact row keeps the live card\'s one colon', () => {
    expect(faults).toEqual([]);
  });

  it('no twin types a colon into a label by hand: its labels are words alone, the kit adds the colon', () => {
    const typed = [];
    for (const f of TWINS) {
      const src = readFileSync(resolve(ROOT, f), 'utf-8');
      for (const m of src.matchAll(/\blabel:\s*'([^']*)'/g)) if (/:\s*$/.test(m[1])) typed.push(`${f}: label '${m[1]}'`);
    }
    expect(typed).toEqual([]);
  });
});
