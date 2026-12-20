/**
 * tests/domain/townEdit/powerRename.test.js: RENAMING A TOWN'S POWERS THROUGH THE ONE DOOR (TOWN SECOND 7, unit 6; the owner's words of
 * 2026-12-20, about 18:41 and 18:44 UTC; the chair's ruling of 19:03 UTC, point 1). One step, `rename-powers`, carries the page's renames
 * together as `[from, to]` pairs; each is the site's own cascade (`factionRename.js :: applyFactionRenameToSettlement`) on the door's
 * copy, with the stored kind and the former name, as the store's rename calls it; the name guard and the typed name's refusals.
 */
import { describe, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { stepEnd } from '../../../src/domain/townEdit/backsFeed.js';
import powerRenameKind from '../../../src/domain/townEdit/powerRename.js';
import { applyFactionRenameToSettlement } from '../../../src/domain/factionRename.js';
import { houseBackPointsOf } from '../../../src/domain/dossier/powerSupport.js';
import { backingRowFor } from '../../../src/data/institutionBacking.js';
import { governingFactionOf, nameOf } from '../../../src/domain/rulingPower.js';
import { TYPED_NAME_MAX } from '../../../src/domain/townEdit/typedWords.js';
import { TERMS } from '../../../src/data/civilityLists.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const make = (settType, i) => generateSettlementPipeline({ settType, culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: `ts5-${settType}-${i}`, customContent: {} });
const TOWNS = SIZES.flatMap((size) => [0, 1, 2].map((i) => make(size, i)));
const ROW = (settlement) => ({ id: 's1', name: settlement.name, settlement });
const rename = (town, renames) => applyTownChange(ROW(town), { kind: 'rename-powers', renames });
const rows = (s) => s.powerStructure.factions;
/** Every figure hung on a power, by its place on the roster: its share, its word, its carried shift, its seat, its stamp. */
const hung = (s) => JSON.stringify(rows(s).map((f) => [f.power, f.powerLabel, f.backsShift ?? 0, !!f.isGoverning, f.hidden === true, f.category ?? null]));

/** The ruler's weightiest house, its whole share of the ruler moved to the strongest rival, through the one door. */
function pushed(town) {
  const ruler = nameOf(governingFactionOf(town));
  let best = null;
  for (const inst of town.institutions) {
    const p = houseBackPointsOf(town, inst.name);
    const at = p?.listed.indexOf(ruler) ?? -1;
    if (at < 0 || !p.split[at]) continue;
    const w = (backingRowFor(inst.name)?.weight ?? 1) * p.split[at];
    if (!best || w > best.w) best = { house: inst.name, p, w };
  }
  const rival = rows(town).filter((f) => !f.hidden && f.faction !== ruler).sort((a, b) => b.power - a.power)[0]?.faction;
  if (!best || !rival) return null;
  const split = best.p.split.slice();
  split[best.p.listed.indexOf(rival)] += split[best.p.listed.indexOf(ruler)];
  split[best.p.listed.indexOf(ruler)] = 0;
  const r = applyTownChange(ROW(town), { kind: 'set-backs', house: best.house, split: best.p.listed.map((n, k) => [n, split[k]]) });
  return r.ok ? { town: r.town.settlement, house: best.house, rival } : null;
}

/** Every power renamed so that the A to Z order reverses: fresh names no entity of the town goes by. */
const reversing = (town) => {
  const names = rows(town).map((f) => nameOf(f));
  const sorted = [...names].sort();
  return names.map((n) => [n, `${String.fromCharCode(90 - sorted.indexOf(n))}q Bloc`]);
};

describe('rename-powers: the step', () => {
  test('the site\'s own cascade on the door\'s copy, with the stored kind and the former name, as the store\'s rename calls it', () => {
    for (const town of TOWNS.slice(0, 9)) {
      const ruler = nameOf(governingFactionOf(town));
      const made = powerRenameKind.apply(structuredClone(town), { kind: 'rename-powers', renames: [[ruler, 'Qx Seat Bloc']] });
      expect(made.ok, made.code).toBe(true);
      const theirs = structuredClone(town);
      applyFactionRenameToSettlement(theirs, ruler, 'Qx Seat Bloc', { storeKind: true, keepFormer: true });
      expect(JSON.stringify(made.settlement)).toBe(JSON.stringify(theirs));
      const row = rows(made.settlement).find((f) => f.isGoverning);
      expect(nameOf(row)).toBe('Qx Seat Bloc');
      expect(row.formerNames).toContain(ruler);
      expect('kind' in row).toBe(true);
      expect(made.settlement.powerStructure.governingName).toBe('Qx Seat Bloc');
    }
  });

  test('every figure hung on a power stays where it was; the kind moves no legitimacy', () => {
    for (const town of TOWNS) {
      const made = powerRenameKind.apply(structuredClone(town), { kind: 'rename-powers', renames: reversing(town) });
      expect(made.ok, made.code).toBe(true);
      expect(hung(made.settlement)).toBe(hung(town));
      expect(JSON.stringify(made.settlement.powerStructure.publicLegitimacy)).toBe(JSON.stringify(town.powerStructure.publicLegitimacy));
      expect(rows(made.settlement).map((f) => nameOf(f))).toEqual(reversing(town).map(([, to]) => to));
    }
  });

  test('through the door, on towns plain and pushed: no share, word, carried shift, seat or stamp moves, and a push keeps its points', () => {
    let pushes = 0;
    for (const town of TOWNS) {
      const p = pushed(town);
      for (const before of [town, p?.town].filter(Boolean)) {
        const r = rename(before, reversing(before));
        expect(r.ok, r.code).toBe(true);
        expect(hung(r.town.settlement)).toBe(hung(before));
      }
      if (!p) continue;
      pushes += 1;
      const to = new Map(reversing(p.town));
      const r = rename(p.town, reversing(p.town));
      const was = houseBackPointsOf(p.town, p.house);
      const now = houseBackPointsOf(r.town.settlement, p.house);
      const byName = (pts, map) => Object.fromEntries(pts.listed.map((n, k) => [map ? map.get(n) : n, [pts.base[k], pts.push[k], pts.split[k]]]));
      expect(byName(now)).toEqual(byName(was, to));
    }
    expect(pushes).toBeGreaterThan(10);
  });

  test('the renames go together, and a hidden power is renamed and stays hidden', () => {
    const town = structuredClone(TOWNS[8]);
    const [a, b] = rows(town).filter((f) => !f.isGoverning);
    b.hidden = true;
    const r = rename(town, [[nameOf(a), 'Qa Bloc'], [nameOf(b), '  Qb   Bloc ']]);
    expect(r.ok, r.code).toBe(true);
    const names = rows(r.town.settlement).map((f) => nameOf(f));
    expect(names).toContain('Qa Bloc');
    expect(names).toContain('Qb Bloc');
    expect(rows(r.town.settlement).find((f) => nameOf(f) === 'Qb Bloc').hidden).toBe(true);
    expect(r.delta.filter((l) => l.thing.kind === 'power' && l.field === 'name').map((l) => l.thing.name).sort()).toEqual(['Qa Bloc', 'Qb Bloc']);
  });
});

describe('rename-powers: the refusals, the record untouched', () => {
  const town = TOWNS[9];
  const [ruler, other] = [rows(town).find((f) => f.isGoverning), rows(town).find((f) => !f.isGoverning)];
  const R = nameOf(ruler);
  const code = (renames) => rename(town, renames).code;

  test('a change not in its form: bad_change', () => {
    expect(code(undefined)).toBe('bad_change');
    expect(code([])).toBe('bad_change');
    expect(code([[R]])).toBe('bad_change');
    expect(code([[R, 7]])).toBe('bad_change');
    expect(code([[R, 'Qa Bloc'], [R, 'Qb Bloc']])).toBe('bad_change');
  });

  test('a power the town does not hold: unknown_power', () => {
    expect(code([['No Such Power', 'Qa Bloc']])).toBe('unknown_power');
  });

  test('the typed name: bad_name, name_too_long, name_refused, not_an_option', () => {
    expect(code([[R, 'Qa\nBloc']])).toBe('bad_name');
    expect(code([[R, 'Qa\u200bBloc']])).toBe('bad_name');
    expect(rename(town, [[R, 'x'.repeat(TYPED_NAME_MAX + 1)]])).toEqual({ ok: false, code: 'name_too_long', detail: TYPED_NAME_MAX });
    expect(code([[R, TERMS[0]]])).toBe('name_refused');
    expect(code([[R, '   ']])).toBe('not_an_option');
    expect(code([[R, ` ${R} `]])).toBe('not_an_option');
  });

  test('a name another power or a person goes by: the guard refuses it, two renames to one name too', () => {
    expect(code([[R, nameOf(other)]])).toBe('name_held_power');
    expect(code([[R, String(town.npcs[0].name)]])).toBe('name_held_person');
    expect(code([[R, 'Qa Bloc'], [nameOf(other), 'Qa Bloc']])).toBe('name_held_power');
  });
});

describe('the step\'s end reads the step\'s own renames (the chair\'s ruling of 19:41 UTC, point 2)', () => {
  // the four made towns where a rename alone laid the pass of the ruler's place (the measure of 18:55 UTC)
  const FELL = [TOWNS[0], TOWNS[2], TOWNS[4], TOWNS[7]];
  const whole = (s) => JSON.stringify([hung(s), s.powerStructure.publicLegitimacy]);

  test('a rename alone moves no share, word or legitimacy where it fell', () => {
    for (const town of FELL) {
      const r = rename(town, [[nameOf(governingFactionOf(town)), 'Qx Seat Bloc']]);
      expect(r.ok, r.code).toBe(true);
      expect(whole(r.town.settlement)).toBe(whole(town));
      expect(r.delta.some((l) => l.cause === 'ruler_place')).toBe(false);
    }
  });

  test('a rival named in the ruler\'s description is renamed, and the pass does not run', () => {
    for (const made of FELL) {
      const town = structuredClone(made);
      const ruler = rows(town).find((f) => f.isGoverning);
      const rival = rows(town).find((f) => !f.isGoverning && !f.hidden);
      ruler.desc = `${ruler.desc || ''} Wary of the ${nameOf(rival)}.`.trim();
      const r = rename(town, [[nameOf(rival), 'Qr Rival Bloc']]);
      expect(r.ok, r.code).toBe(true);
      expect(rows(r.town.settlement).find((f) => f.isGoverning).desc).toContain('Qr Rival Bloc');
      expect(whole(r.town.settlement)).toBe(whole(town));
    }
  });

  test('a step that hands no renames ends equal to the byte, read with renames or without', () => {
    for (const town of TOWNS) {
      const p = pushed(town);
      if (!p) continue;
      const after = structuredClone(p.town);
      expect(JSON.stringify(stepEnd(town, after, []))).toBe(JSON.stringify(stepEnd(town, after)));
    }
  });
});
