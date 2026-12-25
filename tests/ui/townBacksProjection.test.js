/**
 * THE PROJECTION (TOWN SECOND 6, unit 5): what Save would change among the town's powers, each line a difference of the Power
 * page's own readings, naming only the powers the page lists; one line where nothing changes.
 */
import { describe, expect, test } from 'vitest';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { houseBackPointsOf } from '../../src/domain/dossier/powerSupport.js';
import { backingRowFor } from '../../src/data/institutionBacking.js';
import { governingFactionOf, nameOf } from '../../src/domain/rulingPower.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { backsProjection } from '../../src/components/townPages/backsProjection.js';
import { orderByName } from '../../src/design/organic/lookOrder.js';
import { derivePowerStrata, powersAboveRulerOf } from '../../src/domain/dossier/powerStrata.js';
import { listedPowersOf } from '../../src/domain/dossier/powerSupport.js';
import { rulerRiskOf } from '../../src/components/new/tabs/power/PowerStrata.jsx';
import { seatRiskLine } from '../../src/copy/townPages.js';
import { moveShare } from '../../src/components/townPages/backsSliders.js';

const make = (settType, i) => generateSettlementPipeline({ settType, culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: `ts5-${settType}-${i}`, customContent: {} });
// RE-KEYED 2026-12-23 (RUN 25): the village 0 to 2 and the town 0 to 5. Since the houses of a place were tuned (3d53e4737e) the ruler of ts5-village-0 and
// of ts5-town-0 stays the strongest when its house turns; 2 and 5 are the lowest whose projection prints the same kinds of lines.
const TOWNS = [['village', 2], ['town', 5], ['city', 0]].map(([s, i]) => make(s, i));
const ROW = (settlement) => ({ id: 's1', name: settlement.name, settlement });

function pushRulerHouse(town) {
  const ruler = nameOf(governingFactionOf(town));
  let best = null;
  for (const inst of town.institutions) {
    const p = houseBackPointsOf(town, inst.name);
    const at = p?.listed.indexOf(ruler) ?? -1;
    if (at < 0 || !p.split[at]) continue;
    const w = (backingRowFor(inst.name)?.weight ?? 1) * p.split[at];
    if (!best || w > best.w) best = { house: inst.name, p, w };
  }
  const rival = town.powerStructure.factions.filter((f) => !f.hidden && f.faction !== ruler).sort((a, b) => b.power - a.power)[0].faction;
  const split = best.p.split.slice();
  const ri = best.p.listed.indexOf(ruler); const vi = best.p.listed.indexOf(rival);
  split[vi] += split[ri]; split[ri] = 0;
  const result = applyTownChange(ROW(town), { kind: 'set-backs', house: best.house, split: best.p.listed.map((n, k) => [n, split[k]]) });
  expect(result.ok).toBe(true);
  return { after: result.town.settlement, ruler, rival };
}

const pageRows = (s) => {
  const listed = new Set(listedPowersOf(s));
  return new Map(derivePowerStrata(s).roster.filter((r) => listed.has(r.name)).map((r) => [r.name, r]));
};
const standOf = (r) => (r.powerRole === 'contender' ? (r.powerBound ? 'could' : 'contends') : 'none');

describe('the projection', () => {
  test('the village shows the most lines: shares with their words, most influence, the risk, the rival outranking, legitimacy falls', () => {
    const [village] = TOWNS;
    const { after } = pushRulerHouse(village);
    expect(backsProjection(village, after)).toEqual([
      'Elder Council: influence from 51 to 40, now strong',
      'Religion: influence from 37 to 48, now dominant',
      'Most influence: Religion',
      'The seat: now contested',
      'Religion: now above the ruler',
      'Legitimacy falls, now tolerated',
    ]);
    // taken back: the shares and words return, the most influence returns, the risk returns, legitimacy rises
    expect(backsProjection(after, village)).toEqual([
      'Elder Council: influence from 40 to 51, now dominant',
      'Religion: influence from 48 to 37, now strong',
      'Most influence: Elder Council',
      'The seat: now held',
      'Legitimacy rises, now approved',
    ]);
  });

  test('the town and the city: only what changes is printed', () => {
    const [, town, city] = TOWNS;
    expect(backsProjection(town, pushRulerHouse(town).after)).toEqual([
      'Guild Council: influence from 31 to 24, now significant',
      'Merchants: influence from 18 to 25, now strong',
      'Most influence: Merchants',
      'Merchants: now above the ruler',
    ]);
    expect(backsProjection(city, pushRulerHouse(city).after)).toEqual([
      // MEASURED ON THE WORDS BASE (the births lane and the crime lane both moved these lines): the merged tree's own figures
      // RE-READ 2026-12-23 (RUN 25, 3d53e4737e): the council 24 to 21, now 27 to 24, which moves its word too
      'Merchant Guild Council: influence from 27 to 24, now significant',
      'Merchants: influence from 17 to 20, now significant',
    ]);
  });

  test('the marks on the seat are said as a sentence says them', () => {
    expect(['Holding', 'Critical', 'Contested'].map(seatRiskLine)).toEqual(['The seat: now held', 'The seat: could now be lost', 'The seat: now contested']);
  });

  test('each line is a difference of the Power page\'s own readings', () => {
    for (const town of TOWNS) {
      const { after } = pushRulerHouse(town);
      const lines = backsProjection(town, after);
      const a = pageRows(town); const b = pageRows(after);
      const moved = [...b].filter(([n, r]) => a.get(n) && a.get(n).power !== r.power);
      expect(lines.filter((l) => / influence from \d+ to \d+/.test(l))).toEqual(orderByName(moved, ([n]) => n).map(([n, r]) => { // the powers A to Z (LISTS 1, row 19)
        const was = a.get(n);
        return `${n}: influence from ${was.power} to ${r.power}${was.powerLabel !== r.powerLabel && r.powerLabel ? `, now ${r.powerLabel.toLowerCase()}` : ''}`;
      }));
      const ra = rulerRiskOf(town)?.label; const rb = rulerRiskOf(after)?.label;
      expect(lines.includes(seatRiskLine(rb))).toBe(!!ra && !!rb && ra !== rb);
      const va = powersAboveRulerOf(town); const vb = powersAboveRulerOf(after);
      expect(lines.filter((l) => l.endsWith(': now above the ruler'))).toEqual(
        orderByName([...b.keys()].filter((n) => vb.includes(n) && !va.includes(n)), (n) => n).map((n) => `${n}: now above the ruler`),
      );
      const la = town.powerStructure.publicLegitimacy; const lb = after.powerStructure.publicLegitimacy;
      expect(lines.some((l) => l.startsWith('Legitimacy falls'))).toBe(lb.score < la.score);
      expect(lines.some((l) => l.startsWith('Legitimacy rises'))).toBe(lb.score > la.score);
      expect(lines.some((l) => /leads/i.test(l))).toBe(false);
    }
  });

  test('who contends for the seat, where that changes, in the page\'s own words', () => {
    const [, town] = TOWNS;
    const a = pageRows(town);
    const contenders = [...a].filter(([, r]) => standOf(r) !== 'none').map(([n]) => n);
    expect(contenders.length).toBeGreaterThan(0);
    const quiet = structuredClone(town);
    for (const f of quiet.powerStructure.factions) if (contenders.includes(f.faction)) f.power = 0;
    const b = pageRows(quiet);
    const dropped = contenders.filter((n) => standOf(b.get(n)) === 'none');
    expect(dropped.length).toBeGreaterThan(0);
    const out = backsProjection(town, quiet);
    for (const n of dropped) expect(out).toContain(`${n}: no longer a contender for the seat`);
    const back = backsProjection(quiet, town);
    for (const n of dropped) expect(back).toContain(standOf(a.get(n)) === 'could' ? `${n}: could now contend for the seat` : `${n}: now a contender for the seat`);
  });

  test('where nothing changes, one line says so', () => {
    for (const town of TOWNS) {
      expect(backsProjection(town, structuredClone(town))).toEqual(['Nothing changes among the powers.']);
    }
  });

  test('silent about a power the page does not list', () => {
    for (const town of TOWNS) {
      const { after, rival } = pushRulerHouse(town);
      const hide = (s) => { const c = structuredClone(s); for (const f of c.powerStructure.factions) if (f.faction === rival) f.hidden = true; return c; };
      const lines = backsProjection(hide(town), hide(after));
      expect(lines.some((l) => l.includes(rival))).toBe(false);
    }
  });

  // THE RULE (the owner was told it): the line prints for a power only when it NEWLY outranks the ruler
  test('a power that already outranked the ruler gets no outranks line', () => {
    const s = generateSettlementPipeline({ settType: 'city', selectedStressesRandom: false, selectedStresses: ['politically_fractured'] }, null, { seed: 'pl-politically_fractured-city-0', customContent: {} });
    expect(nameOf(governingFactionOf(s))).toBe('City Council');
    const p = houseBackPointsOf(s, 'City hall');
    const pts = moveShare(p.split, p.listed.indexOf('Military'), 60);
    const result = applyTownChange(ROW(s), { kind: 'set-backs', house: 'City hall', split: p.listed.map((n, k) => [n, pts[k]]) });
    expect(result.ok).toBe(true);
    const power = (t, n) => t.powerStructure.factions.find((f) => f.faction === n).power;
    expect(power(s, 'Military')).toBeGreaterThan(power(s, 'City Council'));
    const lines = backsProjection(s, result.town.settlement);
    expect(lines.length).toBeGreaterThan(0);
    expect(lines).not.toContain('Military: now above the ruler'); // anchored: the same projection is found to hold lines on the line above
    // RE-AIMED 2026-12-22 (RUN 2, LISTS 1 row 19, ef37824e6e): inside a kind of line the powers stand A to Z
    expect(lines.filter((l) => l.endsWith(': now above the ruler'))).toEqual(
      orderByName([...pageRows(result.town.settlement).keys()].filter((n) => n !== 'City Council'
        && power(s, n) <= power(s, 'City Council') && power(result.town.settlement, n) > power(result.town.settlement, 'City Council')), (n) => n) // A to Z, as every line of the projection
        .map((n) => `${n}: now above the ruler`),
    );
  });

  test('a power that newly rises above the ruler gets the line; two that rise get a line each', () => {
    const [village] = TOWNS;
    const ruler = nameOf(governingFactionOf(village));
    const rivals = village.powerStructure.factions.filter((f) => !f.hidden && f.faction !== ruler && listedPowersOf(village).includes(f.faction));
    expect(powersAboveRulerOf(village).includes(rivals[0].faction) || powersAboveRulerOf(village).includes(rivals[1].faction)).toBe(false);
    const one = structuredClone(village);
    one.powerStructure.factions.find((f) => f.faction === rivals[0].faction).power = 99;
    expect(backsProjection(village, one).filter((l) => l.endsWith(': now above the ruler'))).toEqual([`${rivals[0].faction}: now above the ruler`]);
    const two = structuredClone(one);
    two.powerStructure.factions.find((f) => f.faction === rivals[1].faction).power = 98;
    expect(backsProjection(village, two).filter((l) => l.endsWith(': now above the ruler')).sort()).toEqual(
      [`${rivals[0].faction}: now above the ruler`, `${rivals[1].faction}: now above the ruler`].sort(),
    );
    // the one that already stood above: no line for it
    expect(backsProjection(one, two).filter((l) => l.endsWith(': now above the ruler'))).toEqual([`${rivals[1].faction}: now above the ruler`]);
  });
});
