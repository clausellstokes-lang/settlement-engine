/**
 * tests/generators/gapSaysWhichKind.test.js — REVIEW-INTAKE-3 R9 (unit 4b): "a gap says which
 * kind".
 *
 * `resourceGenerator.js :: evaluateInstitutionChain` wrote "X exists but lacks access to Y"
 * whenever Y's chain was not ACTIVE here (terrain allows it AND it was rolled nearby), reading
 * none of the record's own supply evidence. It now classifies each would-be line against the
 * record: the input is held LOCALLY (the non-depleted nearby roster, the economy's
 * `localProduction`, or a local producer per `localInstitutionSupplies`) — no line, the
 * activation mismatch is not a gap; IMPORTED (the economy's `primaryImports`, or for grain the
 * food record's import share) — written as `kind: 'imported'`, "runs on imported Y"; neither —
 * `kind: 'missing'`, the line as before.
 *
 * Red-first per class on the planted rosters below and on READER R1's named births
 * (`soak-review/corpus.mjs :: birth`), whose TRUE gaps (the potter's and the brickmaker's clay,
 * the vintner's grapes, the sawmill's timber) must stay written as missing.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateResourceAnalysis } from '../../src/generators/resourceGenerator.js';
import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';

const LACKS = /exists but lacks access to/;
const potterOn = (economicState) => generateResourceAnalysis('desert', [], [], [{ name: 'Potter' }], {}, economicState);
const clayLines = (analysis) => (analysis.gaps || []).filter((g) => g.institution === 'Potter' && g.chain === 'clay');

describe('a gap says which kind — planted on one roster (a desert Potter, no clay rolled)', () => {
  it('missing: no record of clay anywhere is written as kind missing, the line as before', () => {
    const lines = clayLines(potterOn({ primaryImports: [], localProduction: [] }));
    expect(lines).toHaveLength(1);
    expect(lines[0].kind).toBe('missing');
    expect(lines[0].impact).toMatch(LACKS);
  });

  it('imported: clay on the economy\'s imports is written as kind imported, the house running on it', () => {
    const lines = clayLines(potterOn({ primaryImports: ['Clay (river barges)'], localProduction: [] }));
    expect(lines).toHaveLength(1);
    expect(lines[0].kind).toBe('imported');
    expect(lines[0].impact).toBe('Potter runs on imported clay');
    expect(lines[0].impact).not.toMatch(LACKS); // anchored: the line above pins the live imported-line text, so a vanished line cannot pass this
  });

  it('local: clay the economy produces here is no gap, so no line is written', () => {
    expect(clayLines(potterOn({ primaryImports: ['Clay'], localProduction: ['clay'] }))).toEqual([]);
  });

  it('grain: the food record\'s import share answers imported; a local farm answers local', () => {
    const mill = (institutions, foodSecurity) => generateResourceAnalysis('desert', [], [], institutions, {},
      { primaryImports: [], localProduction: [], foodSecurity })
      .gaps.filter((g) => g.institution === 'Mill' && g.chain === 'grain');
    expect(mill([{ name: 'Mill' }], { importPct: 0 }).map((g) => g.kind)).toEqual(['missing']);
    expect(mill([{ name: 'Mill' }], { importPct: 17 }).map((g) => g.kind)).toEqual(['imported']);
    expect(mill([{ name: 'Mill' }, { name: 'Subsistence farming' }], { importPct: 17 })).toEqual([]);
  });
});

// RE-KEYED BY IDENTITY (REVIEW-INTAKE-LAND, 2026-11-07, the merge onto rung 1's tip `77bfd3535`),
// one cause: rung 1's institution budget (X-46-3) re-draws the rosters, so soak1k-4 no longer
// seats Bakers (5-15) or a Vintner and soak1k-8 no longer seats a Dairy farmer (the dairy arm
// would have passed vacuously). Each moved pair is re-seated on the FIRST birth, in the soak's
// own order, that seats the house and reads the asserted kind at the merged tip: soak1k-5 for
// the Bakers' imported grain and the Vintner's missing grapes; soak1k-289 (a hamlet; the first
// of 11 Dairy farmers in soak1k-0..289 whose herds are rolled nearby) for the local dairy.
// Every other pair holds on its original birth. The assertions are unchanged.
// RE-KEYED BY IDENTITY (TAIL-DEFECON-R M-V, the chair's ruling of 2026-11-15: grapes and glass sand come by any route),
// one cause: soak1k-5 (a metropolis on a port) now has its vintner's grapes reach it by trade, so no row is written. The
// pair "a vintner its grapes do not reach" is re-seated on the FIRST birth in the soak's order that seats a Vintner and
// reads it missing: soak1k-9 (a town of 1,867, isolated). The assertion is unchanged.
describe('a gap says which kind — READER R1\'s named births', () => {
  /** @type {Map<number, Array<{institution: string, chain: string, kind?: string, impact: string}>>} */
  const lines = new Map();
  /** @type {Map<number, Set<string>>} the roster, so a local arm proves its house is seated */
  const seats = new Map();
  beforeAll(async () => {
    await ensureLaws();
    for (const i of [0, 4, 5, 8, 12, 22, 24, 50, 143, 289, 302, 704, 233]) {
      const { settlement } = birth(i);
      lines.set(i, (settlement.resourceAnalysis?.gaps || []).filter((g) => g.institution));
      seats.set(i, new Set((settlement.institutions || []).map((inst) => inst.name)));
    }
  }, 120_000);
  const at = (i, institution, chain) => (lines.get(i) || [])
    .filter((g) => g.institution === institution && g.chain === chain);

  it('local: the grain the place grows or a farm supplies is no longer written as lacking', () => {
    for (const [i, house] of [[0, 'Access to external mill'], [12, 'Access to external mill'],
      [24, 'Access to external mill'], [8, 'Mill']]) {
      expect(at(i, house, 'grain'), `soak1k-${i} ${house} -> grain`).toEqual([]);
    }
    expect(seats.get(289)?.has('Dairy farmer'), 'soak1k-289 seats a Dairy farmer, so the arm is not vacuous').toBe(true);
    expect(at(289, 'Dairy farmer', 'livestock'), 'soak1k-289: the dairy\'s herds are rolled nearby').toEqual([]);
  });

  it('imported: the smelter\'s iron ore and the city bakers\' grain run on imports', () => {
    for (const [i, house, good] of [[4, 'Smelter', 'iron ore'], [22, 'Smelter', 'iron ore'],
      [5, 'Bakers (5-15)', 'grain'], [22, 'Bakers (5-15)', 'grain']]) {
      const hit = at(i, house, good);
      expect(hit.map((g) => g.kind), `soak1k-${i} ${house} -> ${good}`).toEqual(['imported']);
      expect(hit[0].impact).toContain(`runs on imported ${good}`);
    }
  });

  it('missing: the TRUE gaps stay written — the potter\'s and brickmaker\'s clay, the vintner\'s grapes, the sawmill\'s timber', () => {
    // RE-KEYED BY IDENTITY (BIRTH-1, 2026-11-17): the birth now brings clay and timber in for a potter, a brickmaker and a
    // sawmill on a connected road no siege shuts (`resourceGenerator.js :: importsBroughtAtBirth`), so soak1k-4's potter
    // and brickmaker and soak1k-8's sawmill run on imported input; each pair is re-seated on the FIRST birth in the soak's
    // order that seats the house and reads it missing: soak1k-9 (the potter and the brickmaker, as its vintner) and
    // soak1k-302 (the sawmill). The assertion is unchanged.
    // RE-KEYED BY IDENTITY (BIRTH-3, 2026-11-17; the owner's supply rule, BR5: the seed picks the story, and a house the land
    // never gave its material buys it in where the town can trade): soak1k-302's sawmill now runs on imported timber; the
    // first birth in the soak's order that seats a sawmill and reads its timber missing is soak1k-764 (on no road)
    // RE-KEYED BY IDENTITY (point 117, the chair's ruling 117-4 (A1), 2026-11-25; the close's B1(i): the land withholds a
    // house whose material it cannot grow): soak1k-764 (a desert place, on no road) no longer seats a Sawmill. A Sawmill the
    // land does not withhold can still lack its timber: on no road, where none is brought in. Searched in the soak's order, seeds 0 to 2999 (97 Sawmills seated): 10 Sawmill timber rows read `missing` with the
    // LACKS line (1196 1346 1730 1982 1988 2192 2708 2762 2822 2846), none with the failed venture's line; the first is
    // soak1k-1196 (a coastal village of 282, isolated). The assertion is unchanged.
    // RE-KEYED 2026-12-23 (RUN 15; the forge's figures were set for the opening, 3d53e4737e to d4c98b156a, so every seed deals another settlement):
    // soak1k-9 seats no potter and no vintner short of its good now; the first births in the soak's order that do are soak1k-50 (the potter) and
    // soak1k-143 (the vintner); soak1k-1196 seats no sawmill short of timber, and the first that does is soak1k-704. The assertion is unchanged.
    for (const [i, house, good] of [[50, 'Potter', 'clay'], [233, 'Brickmaker', 'clay'], // RE-PICKED 2026-12-22: town 9 seats no brickmaker short of clay today; 233 is the first that does
     
      [143, 'Vintner', 'grapes'], [704, 'Sawmill', 'timber']]) {
      const hit = at(i, house, good);
      expect(hit.map((g) => g.kind), `soak1k-${i} ${house} -> ${good}`).toEqual(['missing']);
      expect(hit[0].impact).toMatch(LACKS);
    }
  });
});
