/**
 * THE GUARD (GOVERNMENT ONE 14): NO GOVERNMENT IS A POWER.
 *   (a) the law of the record: a place forged under any law and brought through every door has one marked row, `governingName` its name,
 *       `government` the name of no row, a sum of a hundred, no tie, quarrel or membership that names no row;
 *   (b) a walk over every list of powers a page, a print, an export or a model is handed: none holds a government's name, of the grid or
 *       of before it;
 *   (c) the reader's walk: `tests/security/readersFaceWhole.test.js` and its twin in SQL ask the face; the arm that reads it here is laid
 *       with the face (`domain/seat/readerFace.js`);
 *   (d) two shrinking lists of source files: those that read the marked row's NAME, and those that call `normalizeSettlement` without the
 *       door that folds (`domain/openSettlement.js`). They may only get shorter;
 *   (e) each arm bites: a council's row put back makes (a) and (b) red, a new reader makes (d) red;
 *   (f) the saved town's figures: the law of plan 1.7, on a town of each size and each crisis (the whole of it stands in
 *       `tests/domain/seat/savedTownKeepsItsFigures.test.js`).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import register from './governmentNeverAPower.register.json';
import { ALL_GOVERNMENT_NAMES, OLD_GOVERNMENT_NAMES, printedGovernmentName } from '../../src/data/governmentGrid.js';
import { foldSeat, openSave, openSettlement } from '../../src/domain/openSettlement.js';
import { governmentNameOf, layGovernment, seatPowerOf, weighedRows } from '../../src/domain/seat/governmentRecord.js';
import { foldNow, loadSettlementDoor, openedLifecycleNow } from '../../src/lib/settlementDoor.js';
import { derivePowerStrata } from '../../src/domain/dossier/powerStrata.js';
import { listedPowersOf } from '../../src/domain/dossier/powerSupport.js';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { enumerateDossierObjects } from '../../src/domain/dossier/dossierSearch.js';
import { deriveAllFactionProfiles } from '../../src/domain/factionProfile.js';
import { buildAiGroundingPayload } from '../../src/domain/aiGrounding.js';
import { extractFullContext } from '../../src/generators/aiLayer.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { buildWorldExport } from '../../src/lib/worldExport.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { buildJournalDocuments } from '../../foundry-module/scripts/build-journals.js';
import { TIERS, forgedTown } from '../helpers/oldSeatTowns.js';
import { movedFigures } from '../helpers/savedTownFigures.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GOVERNMENTS = new Set([...ALL_GOVERNMENT_NAMES, ...OLD_GOVERNMENT_NAMES].flatMap((name) => [name, String(printedGovernmentName(name))]));
const nameOf = (row) => String(row?.faction || row?.name || '');
const copy = (value) => JSON.parse(JSON.stringify(value));

// ── (a) the law of the record ──────────────────────────────────────────────

/** What is wrong with a record, in words. */
export function recordFaults(s) {
  const ps = s?.powerStructure;
  if (!ps?.seat) return ['no seat'];
  const names = ps.factions.map(nameOf);
  const marked = ps.factions.filter((row) => row.isGoverning);
  const stray = (what, name) => (names.includes(name) ? [] : [`${what} names "${name}", which is no row`]);
  return [
    ...(marked.length === 1 ? [] : [`${marked.length} marked rows`]),
    ...(marked.length && ps.governingName === nameOf(marked[0]) ? [] : ['governingName is not the marked row']),
    ...(names.includes(ps.government) ? [`the government "${ps.government}" is a row`] : []),
    ...names.filter((name) => GOVERNMENTS.has(name)).map((name) => `the row "${name}" is a government`),
    ...(ps.factions.reduce((sum, row) => sum + row.power, 0) === 100 ? [] : ['the sum is not a hundred']),
    ...(ps.factionRelationships || []).flatMap((tie) => [...tie.pair.flatMap((name) => stray('a tie', name)), ...(tie.pair[0] === tie.pair[1] ? ['a tie of a power with itself'] : [])]),
    ...[...(ps.conflicts || []), ...(s.conflicts || [])].flatMap((quarrel) => (quarrel.parties || []).flatMap((name) => stray('a quarrel', name))),
    ...(s.npcs || []).flatMap((card) => (card.memberships || []).flatMap((line) => stray('a membership', line.power))),
  ];
}

/** Every door, as the record leaves it. */
const DOORS = {
  'the opening': (s) => openSettlement(s),
  'a whole save': (s) => openSave({ id: 'x', settlement: s }).settlement,
  'the narrated copy beside it': (s) => openSave({ id: 'x', settlement: s, aiData: { aiSettlement: copy(s) } }).aiData.aiSettlement,
  'an import with its past': (s) => openedLifecycleNow(s, { aiData: { aiSettlement: copy(s) }, campaignState: { phase: 'draft', eventLog: [] } }).aiData.aiSettlement,
  'a revert, an undo, a rewind': (s) => foldNow(s),
  'an undo over a folded town': (s) => foldSeat({ ...openSettlement(s), powerStructure: copy(s.powerStructure) }, { twin: openSettlement(s) }),
  'a neighbour beside another town': (s) => openSettlement({ ...copy(s), neighborRelationship: { ...copy(s), name: 'Beside' } }).neighborRelationship,
  'a save, and an opening again': (s) => openSettlement(copy(openSettlement(s))),
};

const PLACES = TIERS.flatMap((tier) => [1, 2, 3].map((law) => ({ tier, law, name: `a ${tier} under law ${law}` })));
/** @type {Map<string, any>} */
const forged = new Map();
const place = (tier, i, law) => {
  const key = `${tier} ${i} ${law}`;
  if (!forged.has(key)) forged.set(key, forgedTown(tier, i, law));
  return forged.get(key);
};

beforeAll(async () => { await loadSettlementDoor(); });

describe('(a) the law of the record, through every door', () => {
  it.each(PLACES)('$name', ({ tier, law }) => {
    const faults = [0, 1, 2, 3].flatMap((i) => Object.entries(DOORS).flatMap(([door, open]) => recordFaults(open(place(tier, i, law))).map((fault) => `${i}, ${door}: ${fault}`)));
    expect(faults).toEqual([]);
  }, 60_000);

  it('a place whose seat is held by a power that is not the largest goes through every door unchanged, mark and figures', () => {
    let below = 0;
    for (const tier of TIERS.slice(2)) {
      const folded = openSettlement(place(tier, 0, 3));
      const rows = folded.powerStructure.factions.map(({ isGoverning: _mark, ...row }) => row);
      const [holder] = [...rows].sort((a, b) => a.power - b.power);
      const { seat, ...rest } = folded.powerStructure;
      const { v: _v, born: _born, ...facts } = seat;
      // as a place is born under the grid: a figure is the power's own strength and nothing else
      const born = { ...folded, powerStructure: layGovernment({ ...rest, factions: rows }, { ...facts, from: 'born', power: nameOf(holder), kind: 'merchant', officePart: 0, crisis: null, standing: null }) };
      const figures = (s) => s.powerStructure.factions.map((row) => [nameOf(row), row.power, !!row.isGoverning]);
      expect(figures(born)).toEqual(rows.map((row) => [nameOf(row), row.power, row === holder]));
      if (holder.power < Math.max(...rows.map((row) => row.power))) below += 1;
      for (const [door, open] of Object.entries(DOORS)) {
        const out = open(copy(born));
        expect(recordFaults(out), door).toEqual([]);
        expect(figures(out), door).toEqual(figures(born));
        expect(out.powerStructure.seat, door).toEqual(copy(born.powerStructure.seat));
        expect(seatPowerOf(out), door).toBe(nameOf(holder));
      }
      expect(weighedRows(born)).toEqual(born.powerStructure.factions);
    }
    expect(below).toBeGreaterThan(2);
  }, 60_000);

  it('a served page is folded by the reader\'s own reading, and holds the same law of its rows', () => {
    for (const tier of TIERS) {
      const s = foldSeat(toPublicSafe(place(tier, 0, 2)), { audience: 'reader' });
      expect(recordFaults(s).filter((fault) => !fault.startsWith('a membership') && !fault.startsWith('a tie names') && !fault.startsWith('a quarrel names'))).toEqual([]);
    }
  });
});

// ── (b) every list of powers ───────────────────────────────────────────────

/** Each list a power is printed from, as names. A list that prints the government prints it in a field of its own, which is not here. */
const LISTS = {
  'the Power page\'s strata': (s) => { const { powers, roster } = derivePowerStrata(s, { audience: 'owner' }); return [...powers, ...roster].map((each) => each.name); },
  'the list of the renaming page and the sliders': (s) => listedPowersOf(s).map((each) => (typeof each === 'string' ? each : nameOf(each) || nameOf(each?.faction))),
  'the links': (s) => buildDossierEntityIndex(s).factions.map((each) => each.label),
  'the search': (s) => enumerateDossierObjects(s, { owner: true }).objects.filter((each) => /^(?:faction|power)$/.test(each.type)).map((each) => String(each.names[0])), // the name printed; the seat's entry is found by its government's name too
  'the profiles': (s) => deriveAllFactionProfiles(s).map((each) => each.name),
  'the web and the quarrels': (s) => [...(s.powerStructure.factionRelationships || []).flatMap((tie) => tie.pair), ...(s.conflicts || []).flatMap((each) => each.parties || [])],
  'the print': (s) => (buildViewModel({ settlement: s, phase: 'draft' }).power?.factions || []).map(nameOf),
  'the grounding of a narration': (s) => namesUnder(buildAiGroundingPayload(s), /faction|power/i),
  'the maker\'s prompt': (s) => extractFullContext(s).factions.map((line) => line.replace(/ \(\d+%\)$/, '')),
  'the public copy': (s) => toPublicSafe(s).powerStructure.factions.map(nameOf),
  'the world\'s file': (s) => ['dm', 'player'].flatMap((variant) => buildWorldExport({ name: 'R', settlements: [{ id: 'a', name: s.name, settlement: s }] }, { variant }).settlements[0].dossier.powerStructure.factions.map(nameOf)),
};

/** The names of the records in every list whose key matches. @param {any} value @param {RegExp} key @returns {string[]} */
function namesUnder(value, key, held = false) {
  if (Array.isArray(value)) return value.flatMap((each) => (held && each && typeof each === 'object' ? [nameOf(each)] : []).concat(namesUnder(each, key, false)));
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([at, each]) => namesUnder(each, key, key.test(at)));
}

/** The lists that hold a government. */
const listFaults = (s) => Object.entries(LISTS).flatMap(([list, read]) => [...new Set(read(s))]
  .filter((name) => GOVERNMENTS.has(name) || (!!name && name === governmentNameOf(s))).map((name) => `${list}: ${name}`));

describe('(b) no list of powers holds a government', () => {
  it.each(TIERS)('a %s in peace, besieged, occupied, sick and at war', (tier) => {
    const faults = [0, 1, 2, 3, 4].flatMap((i) => listFaults(openSettlement(place(tier, i, 2))).map((fault) => `${i}: ${fault}`));
    expect(faults).toEqual([]);
  }, 60_000);

  it('the Foundry pages and the world\'s journal list no government among the powers', () => {
    for (const tier of TIERS) {
      const s = openSettlement(place(tier, 0, 2));
      const pages = buildJournalPages(buildViewModel({ settlement: s, phase: 'draft' }), { settlement: s });
      expect(pages.length).toBeGreaterThan(0);
      const world = buildJournalDocuments(buildWorldExport({ name: 'R', settlements: [{ id: 'a', name: s.name, settlement: s }] }, { variant: 'dm' }));
      const listed = world.flatMap((doc) => doc.pages).map((page) => String(page.text?.markdown || page.text?.content || '')).join('\n').split('\n')
        .map((line) => /^- \*\*(.+?)\*\*/.exec(line)?.[1]).filter(Boolean);
      expect(listed.filter((name) => GOVERNMENTS.has(name))).toEqual([]);
    }
  });

  it('every list was read, and holds the power in the seat', () => {
    const s = openSettlement(place('city', 0, 2));
    for (const list of ['the Power page\'s strata', 'the profiles', 'the print', 'the public copy', 'the world\'s file', 'the grounding of a narration', 'the maker\'s prompt', 'the links', 'the search', 'the list of the renaming page and the sliders']) {
      expect(LISTS[list](s), list).toContain(seatPowerOf(s));
    }
  });
});

// ── (d) the lists that may only get shorter ────────────────────────────────

/** A line that reads the marked row's NAME: what prints it prints a power, and never the government. */
const MARKED_NAME = /isGoverning\)\s*\??\.\s*(?:faction|name)\b|\.governingName\b|nameOf\((?:governing|govFaction|gov|seat|ruler)\)|(?:governing|govFaction|govFac)\??\.(?:faction|name)\b/g;
const SHAPE_ONLY = /\bnormalizeSettlement\s*\(/g;

/** The code of a file without its comments. @param {string} text */
const codeOf = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');

/** How often each file of the source matches. @param {RegExp} pattern @param {(file: string) => string} [read] @returns {Record<string, number>} */
function census(pattern, read = (file) => readFileSync(join(ROOT, file), 'utf8')) {
  /** @type {Record<string, number>} */
  const counts = {};
  for (const top of ['src', 'foundry-module', 'supabase/functions']) {
    for (const entry of readdirSync(join(ROOT, top), { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || !/\.(?:js|jsx|ts)$/.test(entry.name)) continue;
      const file = relative(ROOT, join(entry.parentPath, entry.name)).split('\\').join('/');
      if (/generated|\/_shared\/|\/node_modules\//.test(file)) continue;
      const count = (codeOf(read(file)).match(pattern) || []).length;
      if (count) counts[file] = count;
    }
  }
  return counts;
}

/** What stands above the register, and what of the register no longer stands. */
function against(counts, held) {
  return {
    more: Object.entries(counts).filter(([file, count]) => count > (held[file] || 0)).map(([file, count]) => `${file}: ${held[file] || 0} -> ${count}`),
    fewer: Object.entries(held).filter(([file, count]) => (counts[file] || 0) < count).map(([file, count]) => `${file}: ${count} -> ${counts[file] || 0}`),
  };
}

describe('(d) the lists that may only get shorter', () => {
  it('the readers of the marked row\'s name', () => {
    const { more, fewer } = against(census(MARKED_NAME), register.markedName);
    expect(more, 'a government is printed by governmentNameOf; the power in the seat is seatPowerOf. No file is added here').toEqual([]);
    expect(fewer, 'the list got shorter: take the row down in governmentNeverAPower.register.json').toEqual([]);
  });

  it('nobody but the door and the birth brings a settlement to its shape without folding it', () => {
    expect(census(SHAPE_ONLY)).toEqual(register.shapeWithoutFold);
  });
});

// ── (e) the guard bites ────────────────────────────────────────────────────

describe('(e) the guard bites', () => {
  /** A folded town with its council's row put back beside its power. */
  const planted = () => {
    // re-aimed old-seat-0 to old-seat-6 on 2026-12-23: the tuning weighs the first town's five powers above the council put back, and
    // the maker's prompt says the five strongest; here, a town in peace too, the council is among them
    // re-aimed 2026-12-24 (RANKS D: a power's people move its figure) from old-seat-6, whose five strongest leave the council out now: the lowest of the family with it among them, in peace
    const s = copy(openSettlement(place('town', 1, 2)));
    const ps = s.powerStructure;
    ps.factions[0].power -= 10;
    ps.factions.push({ faction: ps.government, power: 10, category: 'government', desc: 'A council.', powerLabel: 'Minor' });
    return s;
  };

  it('(a) and (b) red with a council\'s row put back', () => {
    const s = planted();
    expect(recordFaults(s)).toContain(`the government "${s.powerStructure.government}" is a row`);
    const faults = listFaults(s);
    for (const list of ['the Power page\'s strata', 'the profiles', 'the print', 'the public copy', 'the world\'s file', 'the grounding of a narration', 'the maker\'s prompt', 'the links', 'the search', 'the list of the renaming page and the sliders']) {
      expect(faults.some((fault) => fault.startsWith(`${list}: `)), list).toBe(true);
    }
  });

  it('(a) red with a second mark, a lost sum, a tie to a government', () => {
    const s = copy(openSettlement(place('town', 0, 2)));
    const { factions } = s.powerStructure;
    factions.find((row) => !row.isGoverning).isGoverning = true;
    factions[0].power += 3;
    s.powerStructure.factionRelationships.push({ pair: [s.powerStructure.government, nameOf(factions[0])] });
    expect(recordFaults(s)).toEqual(expect.arrayContaining(['2 marked rows', 'the sum is not a hundred', `a tie names "${s.powerStructure.government}", which is no row`]));
  });

  it('(d) red with one reader more, in a file of the list and in a new one', () => {
    const [listed] = Object.keys(register.markedName);
    const more = (file) => against(census(MARKED_NAME, (at) => readFileSync(join(ROOT, at), 'utf8') + (at === file ? '\nconst x = settlement.powerStructure.governingName;\n' : '')), register.markedName).more;
    expect(more(listed)).toHaveLength(1);
    expect(more('src/kernel/prng.js')).toEqual(['src/kernel/prng.js: 0 -> 1']);
  });
});

// ── (f) the saved town's figures ───────────────────────────────────────────

describe('(f) opening a saved town moves no figure', () => {
  it.each(TIERS)('a %s, in peace and under each crisis', (tier) => {
    expect(movedFigures([0, 1, 2, 3, 4, 5].map((i) => ({ name: `${tier} ${i}`, settlement: place(tier, i, 2) })))).toEqual([]);
  }, 60_000);
});
