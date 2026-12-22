/**
 * sectionHelp.test.js — THE ? PILLS' WORDS, HELD TO THE OWNER'S RULE (X-42, 2026-11-02):
 * "at most 1 to 2 sentences per pill", "simple direct language", "nothing specific to the
 * settlement", "don't make it meta", "only the bare minimum of pills needed".
 *
 * Four arms: the shape of every entry (two sentences at most, no digit, no em dash, no word
 * for the page, the tab or the section itself); the count (the bare minimum is the nine the
 * owner saw listed, and a tenth is a decision, not a drift); every entry worn by exactly one
 * header in src; the Systems Health vintage shared with the document's chapter.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECTION_HELP, SYSTEMS_HEALTH_VINTAGE } from '../../src/copy/sectionHelp.js';
import { en } from '../../src/copy/en.js';
import { whisperById } from '../../src/domain/display/guidanceRegistry.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const META_WORDS = /\b(this (section|page|tab|panel|card)|the (section|page|tab) (shows|explains|lists)|click|tap|hover|below|above)\b/i;

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.jsx?$/.test(entry)) out.push(p);
  }
  return out;
}

describe('the ? pills say one plain thing each', () => {
  const entries = Object.entries(SECTION_HELP);

  it('the Systems Health entry says nothing while the Realm is closed (sheet 10, row 1138)', () => {
    expect(SECTION_HELP.systemsHealth).toBe('');
  });

  // RE-AIMED (2026-12-21, POP-UPS 5, the chair's ruling (B) of 05:37 UTC). OLD: the nine the owner saw listed. NEW: the one
  // entry left. Cause: the words lane (WORDS 2, group B; the owner's sheet of 2026-12-21) cut the other eight from
  // copy/sectionHelp.js; the one left is the sentence the printed dossier reads (the last case of this file).
  it('holds the one entry left, the sentence the printed dossier reads, no more and no fewer', () => {
    expect(Object.keys(SECTION_HELP).sort()).toEqual(['systemsHealth']);
  });

  for (const [key, text] of entries.filter(([, t]) => t !== '')) {
    it(`${key}: at most two sentences, no digit, no em dash, nothing about the page itself`, () => {
      expect(typeof text).toBe('string');
      expect(text.trim().length).toBeGreaterThan(12);
      const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
      expect(sentences.length, text).toBeLessThanOrEqual(2);
      expect(/[0-9]/.test(text), `a digit in: ${text}`).toBe(false);
      expect(text.includes('—'), `an em dash in: ${text}`).toBe(false);
      expect(META_WORDS.test(text), `a word about the page in: ${text}`).toBe(false);
      expect(/[.!?]$/.test(text.trim()), `no terminal stop: ${text}`).toBe(true);
    });
  }

  // A TAB AND ITS PROVING TWIN ARE ONE WEARER (ruled in advance by the chair, 2026-12-13, in
  // docs/chair/2026-12-13/nineteenth/prompts/START-JOIN-CURES-3.txt on the chair's record, unit 1): each
  // file under src/components/organic/proving/ is the same face as its live tab, in the look whose switch
  // is held for the owner's word, so a pill worn by the pair counts once and no pill is taken from either.
  const PROVING_TWIN_OF = {
    'src/components/organic/proving/EconomicsLedger.jsx': 'src/components/new/tabs/EconomicsTab.jsx',
  };

  // RE-AIMED (2026-12-21, POP-UPS 5, the chair's ruling (B) of 05:37 UTC). OLD: every entry worn by exactly one header in src.
  // NEW: no header in src wears an entry. Cause: the owner's order of 2026-12-21, "Remove the ? And their associated text":
  // the section heads draw no "?", so no file reads `SECTION_HELP.<key>`. The scan and its unknown-key arm are kept.
  it('no header in src wears an entry, and no header wears an unknown key', () => {
    const wearers = new Map(entries.map(([k]) => [k, new Map()])); // key -> file -> count
    const unknown = [];
    for (const file of walk(join(ROOT, 'src'))) {
      const src = readFileSync(file, 'utf8');
      const rel = relative(ROOT, file).split(sep).join('/');
      for (const m of src.matchAll(/SECTION_HELP\.([A-Za-z]+)/g)) {
        if (!wearers.has(m[1])) { unknown.push(`${file}: ${m[1]}`); continue; }
        const byFile = wearers.get(m[1]);
        byFile.set(rel, (byFile.get(rel) ?? 0) + 1);
      }
    }
    expect(unknown).toEqual([]);
    // anchored: the walk reads the tree (the copy file itself is among the files read) and the entries are the live ones
    expect(walk(join(ROOT, 'src')).map((f) => relative(ROOT, f).split(sep).join('/'))).toContain('src/copy/sectionHelp.js');
    expect(wearers.size, 'anchored: the entries are read').toBe(entries.length);
    expect(wearers.size).toBeGreaterThan(0);
    // No key is worn by any file, a proving twin included.
    const worn = [...wearers.entries()]
      .map(([k, byFile]) => [k, [...byFile.entries()].map(([f, n]) => [PROVING_TWIN_OF[f] ?? f, n])])
      .filter(([, files]) => files.length > 0);
    expect(worn, 'a header in src wears a "?" entry').toEqual([]);
  });

  // NO PILL HOLDS MORE THAN TWO SENTENCES (PLAIN LAST 1, unit 4, 2026-12-14; the owner's word of 2026-11-02 as N-90 (b)
  // holds it): the cap above reaches every pill a person can open, because every pill is handed one of the nine. A
  // pill's text is read where it is handed: `<InfoPill text={...}>`, and the `pill`/`help` a section's head passes on
  // to it (organic/Devices.jsx SectionHead and SectionFold, new/Primitives.jsx Section). The look's sample pages are
  // not a person's and are left out.
  it('no pill holds more than two sentences: every pill a person can open is handed one of the nine', () => {
    const WRAPPERS = new Set(['src/components/organic/Devices.jsx', 'src/components/new/Primitives.jsx']);
    const HANDED = /<InfoPill\b[^>]*?\btext=\{([^}]*)\}|<InfoPill\b[^>]*?\btext=("[^"]*"|'[^']*')|<(?:SectionHead|SectionFold|Section)\b[^>]*?\b(?:pill|help)=(\{[^}]*\}|"[^"]*"|'[^']*')/g;
    const handed = [];
    const wrong = [];
    for (const file of walk(join(ROOT, 'src'))) {
      const rel = relative(ROOT, file).split(sep).join('/');
      if (rel.includes('/organic/samples/')) continue;
      const src = readFileSync(file, 'utf8');
      for (const m of src.matchAll(HANDED)) {
        const value = (m[1] ?? m[2] ?? m[3]).replace(/^\{|\}$/g, '').trim();
        handed.push(`${rel}: ${value}`);
        const passedOn = WRAPPERS.has(rel) && /^(?:pill|help)$/.test(value);
        if (!/^SECTION_HELP\.[A-Za-z]+$/.test(value) && !passedOn) wrong.push(`${rel}: ${value}`);
      }
    }
    expect(handed.length, 'anti-vacuity: the pills are found where they are handed').toBeGreaterThanOrEqual(entries.length);
    expect(wrong, 'a pill handed words that are not one of the nine').toEqual([]);
  });

  // EVERY HELP ON THE PAGE THAT MAKES A SETTLEMENT IS READ AGAINST ITS CONTROL (the chair, N-133 point 2 (b),
  // 2026-12-14; PLAIN LAST 2, unit A): each `<Lbl topic="x">Label</Lbl>` whose help the registry knows opens a help
  // titled by the control's own label, letter for letter, in two sentences at most, naming no raw key.
  // RE-AIMED 2026-12-22 (RUN 2, the owner's order of 2026-12-21, "Remove the ? And their associated text", and c1b15737a0): the page's
  // eight controls are groups of pressed choices, `<ChoiceGroup label="X">`, and carry no "?"; so each help the registry keeps for the
  // page is read from the registry's side: its title is one control's label, letter for letter, and no two helps share a control.
  it('every help on the page that makes a settlement is titled by its control and holds two sentences at most', () => {
    const panel = readFileSync(join(ROOT, 'src/components/ConfigurationPanel.jsx'), 'utf8');
    const read = [];
    const wrong = [];
    const labels = [...panel.matchAll(/<ChoiceGroup label="([^"]+)"/g)].map((m) => m[1]);
    expect(panel, 'no "?" beside a control').not.toMatch(/<Lbl topic=|HelpPopover/); // anchored: the controls' labels are read from this same source below
    for (const [camel, { title, body }] of Object.entries(en.guidance.compendium)) {
      const topic = camel.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
      if (!whisperById(`config_${topic}`)) continue;
      read.push(topic);
      if (labels.filter((l) => l === title).length !== 1) wrong.push(`${topic}: title "${title}" is not one control's label (${labels.join(', ')})`);
      const sentences = body.split(/(?<=[.!?])\s+/).filter(Boolean);
      if (sentences.length > 2) wrong.push(`${topic}: ${sentences.length} sentences`);
      if (/"[a-z][a-z_-]*"|[=≠]/.test(body)) wrong.push(`${topic}: a raw key or a sign in "${body}"`);
    }
    expect(read.length, 'anti-vacuity: the six helps are read').toBe(6);
    expect(new Set(read.map((topic) => en.guidance.compendium[topic.replace(/_([a-z])/g, (_, c) => c.toUpperCase())].title)).size, 'each its own control').toBe(6);
    expect(wrong).toEqual([]);
  });

  it('the Systems Health pill carries the vintage sentence the document prints (the G5 twin)', () => {
    expect(SECTION_HELP.systemsHealth.endsWith(SYSTEMS_HEALTH_VINTAGE)).toBe(true);
    expect(readFileSync(join(ROOT, 'src/pdf/sections/Overview.jsx'), 'utf8')).toContain('SYSTEMS_HEALTH_VINTAGE');
  });
});
