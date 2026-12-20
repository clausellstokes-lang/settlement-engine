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
import { derivePowerStrata, outrankingRivalOf } from '../../src/domain/dossier/powerStrata.js';
import { listedPowersOf } from '../../src/domain/dossier/powerSupport.js';
import { rulerRiskOf } from '../../src/components/new/tabs/power/PowerStrata.jsx';

const make = (settType, i) => generateSettlementPipeline({ settType, culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: `ts5-${settType}-${i}`, customContent: {} });
const TOWNS = [['village', 0], ['town', 0], ['city', 0]].map(([s, i]) => make(s, i));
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
      'Elder Council: influence 47 to 41, now strong',
      'Religious Authorities: influence 40 to 46, now dominant',
      'Most influence: Religious Authorities',
      'Risk to the seat: contested',
      'Religious Authorities now outranks the ruler',
      'Legitimacy falls',
    ]);
    // taken back: the shares and words return, the most influence returns, the risk returns, legitimacy rises
    expect(backsProjection(after, village)).toEqual([
      'Elder Council: influence 41 to 47, now dominant',
      'Religious Authorities: influence 46 to 40, now strong',
      'Most influence: Elder Council',
      'Risk to the seat: holding',
      'Legitimacy rises',
    ]);
  });

  test('the town and the city: only what changes is printed', () => {
    const [, town, city] = TOWNS;
    expect(backsProjection(town, pushRulerHouse(town).after)).toEqual([
      'Town Mayor: influence 31 to 24, now significant',
      'Merchant Guilds: influence 18 to 25, now strong',
      'Most influence: Merchant Guilds',
      'Merchant Guilds now outranks the ruler',
    ]);
    expect(backsProjection(city, pushRulerHouse(city).after)).toEqual([
      'Merchant Guild Council: influence 23 to 20',
      'Merchant Guilds: influence 16 to 19, now significant',
    ]);
  });

  test('each line is a difference of the Power page\'s own readings', () => {
    for (const town of TOWNS) {
      const { after } = pushRulerHouse(town);
      const lines = backsProjection(town, after);
      const a = pageRows(town); const b = pageRows(after);
      const moved = [...b].filter(([n, r]) => a.get(n) && a.get(n).power !== r.power);
      expect(lines.filter((l) => / influence \d+ to \d+/.test(l))).toEqual(moved.map(([n, r]) => {
        const was = a.get(n);
        return `${n}: influence ${was.power} to ${r.power}${was.powerLabel !== r.powerLabel && r.powerLabel ? `, now ${r.powerLabel.toLowerCase()}` : ''}`;
      }));
      const ra = rulerRiskOf(town)?.label; const rb = rulerRiskOf(after)?.label;
      expect(lines.includes(`Risk to the seat: ${String(rb).toLowerCase()}`)).toBe(!!ra && !!rb && ra !== rb);
      const va = outrankingRivalOf(town); const vb = outrankingRivalOf(after);
      expect(lines.includes(`${vb} now outranks the ruler`)).toBe(!!vb && vb !== va);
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
    for (const n of dropped) expect(out).toContain(`${n} no longer contends for the seat`);
    const back = backsProjection(quiet, town);
    for (const n of dropped) expect(back).toContain(standOf(a.get(n)) === 'could' ? `${n} could now contend for the seat` : `${n} now contends for the seat`);
  });

  test('where nothing changes, one line says so', () => {
    for (const town of TOWNS) {
      expect(backsProjection(town, structuredClone(town))).toEqual(["Nothing changes in the town's powers."]);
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
});
