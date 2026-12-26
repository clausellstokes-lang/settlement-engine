/**
 * governmentNameClassifiers127.test.js — CULTURE-TRUE 127, U6b (the thirteenth chair's ruling 127-13 of 2026-11-30, on reader
 * 127's stopper): EVERY CLASSIFIER OF A GOVERNMENT BY ITS NAME READS THE NAME THROUGH ONE DOOR, the alias table's key
 * (`data/governmentNameAliases.js :: governmentMatchName`: a renamed government reads as its OLD name), so the old name and
 * the new name give the same answer. A newborn town stores no kind (124b's stored kind is written at the DM's first
 * rename), so these readers classify every new religious seat by its name.
 *   (1) the exported classifiers, each way, for the three renames (red before 127-13: "Temple Council" read as a civic
 *       `council`, "High Temple Council" lost the lawful order "Ecclesiastical Council" had, the archetype differed);
 *   (2) THE GUARD, in place of the matchers' "closed set": any line of src that reads a POWER'S NAME (124b's walker's
 *       spellings: `.faction`, `nameOf(`, `factionName(`, `nameOfRow(`, `factionLabel(`, `<faction|power|governing|gov|seat|
 *       rival|holder>.name`) and TESTS it (`.includes(`, `.match(`, `.test(`, `.search(`, `.startsWith(`, `.endsWith(`) for a word of the renamed names
 *       (church, ecclesiast, alderm, temple, notabl) reads it through the door on that line; a ninth classifier cannot be
 *       added beside it. MUTANT: one site's door removed reds (2).
 *       127-18 (reader 127's addendum) widened it: the guard also follows a power's name through a VARIABLE bound from it
 *       (`govFacName.includes('Church')`, conflicts.js), through a regex CONST that holds a renamed word (`RELIGIOUS.test(…)`,
 *       governanceNarrative.js, any file's const by its name), and reads `.government` and `governmentOf(` as names; the
 *       exported classifiers (`formKindOf`, `officeFamilyOfForm`, `factionArchetype(nameString)`) are judged each way in (1).
 *       127-25 F5 (reader 127's FINAL 2, GC1b): it also follows a power's name into a HELPER that tests its parameter for a
 *       renamed word (an arrow or a function, by its name in any file).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { rulerKindOfLabel } from '../../src/domain/facts/rulerKindLabel.js';
import { faithOfLabel, orderOfLabel, warOfLabel } from '../../src/domain/seat/formPatterns.js';
import { factionArchetype } from '../../src/domain/factionArchetypes.js';
import { formKindOf } from '../../src/domain/seat/seatTable.js';
import { officeFamilyOfForm } from '../../src/data/cultureOfficeTitles.js';

const PAIRS = /** @type {const} */ ([['Church Council', 'Temple Council'], ['Ecclesiastical Council', 'High Temple Council'], ['Council of Aldermen', 'Council of Notables']]);

describe('127-13 (1): every exported classifier of a government\'s name answers alike for the old and the new name', () => {
  for (const [oldName, name] of PAIRS) {
    test(`${oldName} / ${name}`, () => {
      expect(rulerKindOfLabel(name), 'ruler kind').toBe(rulerKindOfLabel(oldName));
      expect(orderOfLabel(name), 'order').toBe(orderOfLabel(oldName));
      expect(warOfLabel(name), 'war').toBe(warOfLabel(oldName));
      expect(faithOfLabel(name), 'faith').toEqual(faithOfLabel(oldName));
      expect(factionArchetype(name), 'archetype (a bare name)').toBe(factionArchetype(oldName));
      expect(factionArchetype({ faction: name }), 'archetype (a row)').toBe(factionArchetype({ faction: oldName }));
      expect(formKindOf(name), 'the seat table\'s kind (127-18)').toBe(formKindOf(oldName));
      expect(officeFamilyOfForm(name), 'the title family (127-18)').toBe(officeFamilyOfForm(oldName));
    });
  }
  test('anti-vacuity: today\'s answers for the old names are the ones the page printed before 127', () => {
    expect(rulerKindOfLabel('Church Council')).toBe('priest');
    expect(orderOfLabel('Ecclesiastical Council')).toBe('lawful');
  });
});

describe('127-13 (2): THE GUARD: no power\'s name is classified by a renamed word outside the door', () => {
  test('every such line in src reads the name through governmentMatchName', () => {
    const NAME = /\.faction\b|\bnameOf\(|\bfactionName\(|\bnameOfRow\(|\bfactionLabel\(|\b(?:faction|power|governing|gov|seat|rival|holder)(?:\?\.|\.)name\b|\.government\b|\bgovernmentOf\(/; // 127-21: `power?.name` too
    const TESTS = /\.(?:includes|match|test|search|startsWith|endsWith)\(/;
    const WORD = /(['"`/][^'"`/\n]*\b(?:church|ecclesiast|alderm|temple|notabl)[^'"`/\n]*['"`/])/i;
    const DOOR = /governmentMatchName\(/;
    /** @param {string} dir @returns {string[]} */
    const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.(js|jsx)$/.test(f) ? [p] : []; });
    const all = files('src').filter((f) => f !== join('src', 'data', 'governmentNameAliases.js')); // the door itself
    // 127-18: a regex const that holds a renamed word, by its name in any file (RELIGIOUS, LAWFUL_GOVERNMENT_PATTERN …)
    const consts = new Set();
    for (const f of all) for (const l of readFileSync(f, 'utf8').split('\n')) {
      const m = /(?:const|let|var)\s+([\w$]+)\s*=\s*(?:Object\.freeze\()?(\/.*\/[a-z]*|new RegExp\(.*)/.exec(l);
      if (m && /church|ecclesiast|alderm|temple|notabl/i.test(m[2])) consts.add(m[1]);
    }
    const constRe = consts.size ? new RegExp(String.raw`\b(?:${[...consts].join('|')})\.(?:test|exec)\(|\.(?:match|search)\(\s*(?:${[...consts].join('|')})\b`) : /$^/;
    // 127-25 F5 (GC1b, reader 127's FINAL 2): a HELPER that tests its own parameter for a renamed word (`const isTemple = (g) =>
    // /temple/i.test(g)`, or a function doing so in its body), by its name in any file: a call handing it a power's name is a site
    const wordedCode = (/** @type {string} */ c) => (TESTS.test(c) && WORD.test(c)) || constRe.test(c);
    const helpers = new Set();
    for (const f of all) {
      const ls = readFileSync(f, 'utf8').split('\n');
      ls.forEach((l, i) => {
        const a = /(?:const|let|var)\s+([\w$]+)\s*=\s*\(?\s*([\w$]+)[^=]*=>\s*(.*)$/.exec(l);
        if (a && wordedCode(a[3]) && !DOOR.test(a[3]) && new RegExp(String.raw`\b${a[2]}\b`).test(a[3])) helpers.add(a[1]); // a helper reading through the door is the door's
        const fn = /function\s+([\w$]+)\s*\(\s*([\w$]+)/.exec(l);
        if (fn) for (let k = i; k < Math.min(ls.length, i + 40) && !(k > i && /^}/.test(ls[k])); k += 1) {
          if (wordedCode(ls[k]) && !DOOR.test(ls[k]) && new RegExp(String.raw`\b${fn[2]}\b`).test(ls[k])) { helpers.add(fn[1]); break; }
        }
      });
    }
    const helperCall = helpers.size ? new RegExp(String.raw`\b(?:${[...helpers].join('|')})\(([^)]*)\)`, 'g') : null;
    const sites = []; const bare = [];
    for (const f of all) {
      /** @type {Array<[number, string]>} */ const bound = [];
      readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
        const code = line.replace(/\s\/\/ .*$/, '').trim();
        if (code.startsWith('*') || code.startsWith('/*') || code.startsWith('//')) return;
        const b = /(?:const|let|var)\s+([\w$]+)\s*=\s*(.*)$/.exec(code);
        if (b && NAME.test(b[2]) && !DOOR.test(b[2])) bound.push([i, b[1]]); // a variable holding a power's name, read raw
        const worded = (TESTS.test(code) && WORD.test(code)) || constRe.test(code);
        const direct = NAME.test(code) && worded;
        const viaVar = worded && bound.some(([at, v]) => i > at && i <= at + 60 && new RegExp(String.raw`\b${v}\b`).test(code));
        const viaHelper = !!helperCall && [...code.matchAll(helperCall)].some((m) => NAME.test(m[1])
          || bound.some(([at, v]) => i > at && i <= at + 60 && new RegExp(String.raw`\b${v}\b`).test(m[1])));
        if (!(direct || viaVar || viaHelper)) return;
        sites.push(`${f}:${i + 1}`);
        if (!DOOR.test(code)) bare.push(`${f}:${i + 1}: ${code.slice(0, 140)}`);
      });
    }
    expect(sites.length, 'anti-vacuity: the guard finds the classifiers it guards').toBeGreaterThanOrEqual(14);
    expect(consts.has('RELIGIOUS'), 'anti-vacuity: a regex const is seen by its name').toBe(true);
    expect(bare).toEqual([]);
    // the conflicts generator tests a name VARIABLE (govFacName): the variable is the door's own output
    expect(readFileSync('src/generators/power/conflicts.js', 'utf8')).toMatch(/const govFacName = governmentMatchName\(/);
  });
});

describe('127-31 F3: NO NEW RENAMED-WORD TEST LITERAL WHERE A POWER\'S NAME IS READ (a closed list, shrink-only)', () => {
  test('a file that reads a power\'s name holds no more short literals of a renamed word than listed', () => {
    // READER 127's FINAL 3 F3: C1 `.indexOf('temple')`, C2 a lookup keyed 'Temple Council', C3 a method-shorthand helper's
    // /temple/i, C4 `=== 'Temple Council'` stepped around the line guard above. A classifier of a name needs its word as a
    // LITERAL (a string or a regex of at most three words), so in the files that read a power's name (the guard's own spellings)
    // the count of such literals is closed: today's (127-31; each read through the door above or no classifier of a name), and
    // it may only shrink. A NEW one reds until it reads through governmentMatchName and is listed with its reason.
    const NAME = /\.faction\b|\bnameOf\(|\bfactionName\(|\bnameOfRow\(|\bfactionLabel\(|\b(?:faction|power|governing|gov|seat|rival|holder)(?:\?\.|\.)name\b|\.government\b|\bgovernmentOf\(/;
    const LISTED = Object.freeze({
      // 2026-12-22, the program's builds since; none tests a government's name
      [join('src', 'components', 'new', 'tabs', 'powerView.js')]: 1, // the words that say a kind (KIND_SAID_BY), old name and new alike: a kind is printed only where the name does not say it
      [join('src', 'domain', 'rumors', 'townRumors.js')]: 1, // 'temple': a family of places a rumour is heard at
      [join('src', 'foundry', 'journalPages.js')]: 1, // 'notableNpcs': the key of a page
      [join('src', 'components', 'new', 'generalDeskRead.js')]: 1,
      [join('src', 'components', 'settlement', 'EventComposer.jsx')]: 3,
      [join('src', 'data', 'boughtHallNames.js')]: 1,
      [join('src', 'domain', 'capacityModel.js')]: 1,
      [join('src', 'domain', 'crisis', 'crisisCast.js')]: 3,
      [join('src', 'domain', 'display', 'governingModifierWords.js')]: 3,
      [join('src', 'domain', 'display', 'settlementRumors.js')]: 2,
      [join('src', 'domain', 'districtProfile.js')]: 1,
      [join('src', 'domain', 'dossier', 'faithReading.js')]: 9,
      [join('src', 'domain', 'events', 'affordanceManifest.js')]: 2,
      [join('src', 'domain', 'events', 'factionResponses.js')]: 5,
      [join('src', 'domain', 'events', 'mutateEntities.js')]: 1,
      [join('src', 'domain', 'factionArchetypes.js')]: 1,
      [join('src', 'domain', 'facts', 'registeredWords.js')]: 13,
      [join('src', 'domain', 'magicAtHand.js')]: 1, // 2026-12-26 (r1-magic): the houses whose magic heals and does no more; an institution's name, no power's
      [join('src', 'domain', 'npcProfile.js')]: 3,
      [join('src', 'domain', 'people', 'allegiance.js')]: 1,
      [join('src', 'domain', 'seat', 'seatTable.js')]: 6,
      [join('src', 'domain', 'summary', 'settlementQuickGuide.js')]: 2,
      [join('src', 'domain', 'worldPulse', 'applyWorldPulse.js')]: 1,
      [join('src', 'domain', 'worldPulse', 'armyTransitKernel.js')]: 1,
      [join('src', 'domain', 'worldPulse', 'assizeKernel.js')]: 1,
      [join('src', 'domain', 'worldPulse', 'beliefMap.js')]: 1,
      [join('src', 'domain', 'worldPulse', 'convergence.js')]: 2,
      [join('src', 'domain', 'worldPulse', 'demographicsHerald.js')]: 3,
      [join('src', 'domain', 'worldPulse', 'dispositionNews.js')]: 1,
      [join('src', 'domain', 'worldPulse', 'factionCompetition.js')]: 2,
      [join('src', 'domain', 'worldPulse', 'factionDensityKernel.js')]: 3,
      [join('src', 'domain', 'worldPulse', 'navalKernel.js')]: 3,
      [join('src', 'domain', 'worldPulse', 'npcAgency.js')]: 2,
      [join('src', 'domain', 'worldPulse', 'npcLadderContest.js')]: 5,
      [join('src', 'domain', 'worldPulse', 'npcLadderKernel.js')]: 2,
      [join('src', 'domain', 'worldPulse', 'realmVerbExecution.js')]: 2,
      [join('src', 'domain', 'worldPulse', 'religionLegitimacy.js')]: 1,
      [join('src', 'generators', 'factionDynamics.js')]: 4,
      [join('src', 'generators', 'historyGenerator.js')]: 5,
      [join('src', 'generators', 'legacyGenerator.js')]: 1,
      [join('src', 'generators', 'narrativeGenerator.js')]: 8,
      [join('src', 'generators', 'npcGenerator.js')]: 3,
      [join('src', 'generators', 'power', 'conflicts.js')]: 1,
      [join('src', 'generators', 'power', 'governanceNarrative.js')]: 5,
      [join('src', 'generators', 'power', 'rulingStructure.js')]: 18,
      [join('src', 'generators', 'power', 'stressFactions.js')]: 6
    });
/** a source file's code with its comments blanked (strings and regex literals kept) */
const codeOf = (/** @type {string} */ src) => { let out = ''; let i = 0; const n = src.length; while (i < n) { const c = src[i], d = src[i + 1];
  if (c === '/' && d === '/') { const j = src.indexOf('\n', i); i = j < 0 ? n : j; continue; }
  if (c === '/' && d === '*') { const j = src.indexOf('*/', i + 2); const k = j < 0 ? n : j + 2; out += src.slice(i, k).replace(/[^\n]/g, ' '); i = k; continue; }
  if (c === '"' || c === "'" || c === '`') { let j = i + 1; while (j < n && src[j] !== c) { if (src[j] === '\\') j++; j++; } out += src.slice(i, j + 1); i = j + 1; continue; }
  out += c; i++; } return out; };
/** the same code with the module specifier of every import or export statement (and of a dynamic `import(...)`) emptied:
 *  a specifier is a path, never a literal a line tests a name against (the chair's ruling on JOIN-REDS 2.1, 2026-12-08) */
const specifiersOff = (/** @type {string} */ code) => code.replace(/((?:^|;)[ \t]*(?:import|export)\b[^'"`;]*?\bfrom[ \t]*|(?:^|;)[ \t]*import[ \t]*|\bimport[ \t]*\([ \t]*)(['"])[^'"\n]*\2/gm, (_, pre, q) => `${pre}${q}${q}`);
    /** @param {string} dir @returns {string[]} */
    const files = (dir) => readdirSync(dir).flatMap((f) => { const q = join(dir, f); return statSync(q).isDirectory() ? files(q) : /\.(js|jsx)$/.test(f) ? [q] : []; });
    /** @type {Record<string, number>} */ const found = {};
    for (const f of files('src')) {
      if (f === join('src', 'data', 'governmentNameAliases.js')) continue; // the door itself
      const c = codeOf(readFileSync(f, 'utf8')); if (!NAME.test(c)) continue;
      for (const m of specifiersOff(c).matchAll(/(['"`])((?:(?!\1)[^\n])*?)\1|\/((?:[^/\n\\]|\\.)+)\/[a-z]*/g)) {
        const t = m[2] ?? m[3] ?? '';
        if (/\b(?:church|ecclesiast|alderm|temple|notabl)/i.test(t) && t.trim().split(/\s+/).length <= 3) found[f] = (found[f] ?? 0) + 1;
      }
    }
    expect(Object.keys(found).length, 'anti-vacuity: the name-reading files are seen').toBeGreaterThanOrEqual(20);
    expect(Object.entries(found).filter(([f, n]) => n > (LISTED[f] ?? 0)).map(([f, n]) => `${f}: ${n} (listed ${LISTED[f] ?? 0})`), 'a NEW renamed-word literal where a name is read').toEqual([]);
    expect(Object.entries(LISTED).filter(([f, n]) => (found[f] ?? 0) !== n).map(([f, n]) => `${f}: listed ${n}, found ${found[f] ?? 0}`), 'a listed count the code no longer holds (shrink it)').toEqual([]);
  });
});

