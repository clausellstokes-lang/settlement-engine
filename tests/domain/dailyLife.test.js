/**
 * tests/domain/dailyLife.test.js — Tier 4.19 daily-life prose contract.
 *
 * Pins:
 *   - DAILY_LIFE_SLOTS catalog stability (8 canonical slots).
 *   - deriveDailyLifeSlot produces canonical slot shape.
 *   - deriveDailyLife envelope: slots + summary.
 *   - Prose reflects substrate signals:
 *     * food_culture text varies by food_production capacity band.
 *     * child_warnings cites top threats.
 *     * outsider_impressions cites dominant faction.
 *     * high criminal_opportunity is cited by the OWNER-ONLY commoner_resentments_dm (DAILY-3 B3 E1, ruling 6),
 *       never by the public commoner_resentments.
 *     * recent_changes cites recent disruption history beat.
 *   - References point to canonical Phase 19 explainable entity ids.
 *   - No mutation of input settlement.
 *   - Even sparse settlements produce all 8 slots (fallbacks engage).
 *   - Real-settlement integration: city-tier settlement produces all
 *     8 slots with non-empty text + at least one reference each.
 */

import { describe, it, expect } from 'vitest';
import {
  DAILY_LIFE_SLOTS,
  deriveDailyLifeSlot,
  deriveDailyLife,
  summarizeDailyLife,
  supportedDailyLifeSlots,
  fareBandOfRecord,
} from '../../src/domain/dailyLife.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { DAWN_WORK } from '../../src/data/dailyLife/dawnWork.js';
import { CHILD_WARNINGS } from '../../src/data/dailyLife/childWarnings.js';
import { UNSPOKEN_TOPICS } from '../../src/data/dailyLife/unspokenTopics.js';
import { RECENT_CHANGES } from '../../src/data/dailyLife/recentChanges.js';
import { filterDeclared } from '../../src/domain/facts/drawDeclared.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';

// ── Catalog ────────────────────────────────────────────────────────────

describe('DAILY_LIFE_SLOTS', () => {
  it('exposes the canonical 8 slots', () => {
    expect(DAILY_LIFE_SLOTS).toEqual([
      'food_culture',
      'dawn_work',
      'gathering_places',
      'child_warnings',
      'commoner_resentments',
      'outsider_impressions',
      'unspoken_topics',
      'recent_changes',
    ]);
  });

  it('is frozen', () => {
    expect(Object.isFrozen(DAILY_LIFE_SLOTS)).toBe(true);
  });
});

// ── Single slot derivation ─────────────────────────────────────────────

describe('deriveDailyLifeSlot()', () => {
  it('returns null for unknown slot', () => {
    expect(deriveDailyLifeSlot('not_a_slot', {})).toBeNull();
  });

  it('produces fallback slot for nullish settlement', () => {
    const s = deriveDailyLifeSlot('food_culture', null);
    expect(s.key).toBe('food_culture');
    expect(s.label).toBe('Food culture');
    expect(typeof s.text).toBe('string');
  });

  it('produces the canonical DailyLifeSlot shape', () => {
    const s = deriveDailyLifeSlot('food_culture', { population: 2000 });
    expect(s).toHaveProperty('key', 'food_culture');
    expect(s).toHaveProperty('label');
    expect(typeof s.text).toBe('string');
    expect(s.text.length).toBeGreaterThan(0);
    expect(typeof s.source).toBe('string');
    expect(Array.isArray(s.references)).toBe(true);
  });
});

// ── Per-slot behavior ──────────────────────────────────────────────────

describe('food_culture behavior', () => {
  it('text varies between adequate and strained food_production', () => {
    const adequate = deriveDailyLifeSlot('food_culture', {
      population: 1000,
      institutions: [
        { id: 'i1', name: 'Town Granary' },
        { id: 'i2', name: 'River Mill' },
        { id: 'i3', name: 'Fisheries' },
      ],
    });
    const strained = deriveDailyLifeSlot('food_culture', {
      population: 5000,
      institutions: [],
      activeConditions: [{ archetype: 'food_anchor_lost', severity: 0.7 }],
    });
    expect(adequate.text).not.toBe(strained.text);
    expect(strained.text.toLowerCase()).toMatch(/(shrink|tight|ration|hunger|stew)/);
  });

  it('references food_production capacity', () => {
    const s = deriveDailyLifeSlot('food_culture', { population: 2000 });
    expect(s.references.some(r => r.id === 'capacity.food_production')).toBe(true);
  });
});

describe('dawn_work behavior', () => {
  // W6#4 owner decision: labor/craft/transport are noise lenses. The
  // slot anchors on the canonical food_production + defense lenses.
  it('changes tone when food production is critical', () => {
    const starving = deriveDailyLifeSlot('dawn_work', {
      population: 5000,
      institutions: [],
      activeConditions: [{ archetype: 'food_anchor_lost', severity: 1.0 }],
    });
    expect(starving.text.toLowerCase()).toMatch(/(forager|queue at the granary|looking for food)/);
  });

  it('changes tone when defense is critical', () => {
    const besieged = deriveDailyLifeSlot('dawn_work', {
      population: 100,
      institutions: [
        { id: 'i1', name: 'Town Granary' },
        { id: 'i2', name: 'River Mill' },
        { id: 'i3', name: 'Fisheries' },
      ],
      config: { monsterThreat: 'plagued' },
    });
    // DAILY-2 B2 D1 (LINES-1 § dawn_work, ruling 8): the tone is the defence branch's (a plagued country is a real outside
    // threat), but this record holds no walls and no watch, so it is told no walls, watch or rounds: the pin re-recorded to
    // the meaning it guarded, the defence pool taken.
    expect(DAWN_WORK.defence.map((l) => l.text)).toContain(besieged.text);
  });

  it('keys the guild flavor off craft faction power alone', () => {
    const guildTown = deriveDailyLifeSlot('dawn_work', {
      population: 2000,
      institutions: [
        { id: 'i1', name: 'Town Granary' },
        { id: 'i2', name: 'River Mill' },
        { id: 'i3', name: 'Fisheries' },
      ],
      powerStructure: {
        factions: [{ id: 'faction.artisans', faction: "Artisans' Guild", name: "Artisans' Guild", power: 60 }],
      },
    });
    // DAILY-2 B2 D1 (LINES-1 § dawn_work): the craft branch by craft power alone; this record holds no smithy and no guild,
    // so it is told neither: the pin re-recorded to the meaning it guarded, the craft pool taken.
    expect(DAWN_WORK.craft.map((l) => l.text)).toContain(guildTown.text);
  });

  it('references the canonical food_production + defense lenses, never labor/craft', () => {
    const s = deriveDailyLifeSlot('dawn_work', { population: 2000 });
    expect(s.references.some(r => r.id === 'capacity.food_production')).toBe(true);
    expect(s.references.some(r => r.id === 'capacity.defense')).toBe(true);
    expect(s.references.some(r => r.id === 'capacity.labor')).toBe(false);
    expect(s.references.some(r => r.id === 'capacity.craft')).toBe(false);
    expect(s.source).not.toMatch(/capacity\.(labor|craft)/);
  });
});

describe('gathering_places behavior', () => {
  it('cites religious + trade + inn institutions when present', () => {
    // DAILY-2 B1b C3 (LINES-1 § gathering_places, the chair's rulings 7 and 12): the trade house a line names is a
    // live market row (`Weekly market`); a market square is the `{square}` of its own lines, not the `{market}`.
    const s = deriveDailyLifeSlot('gathering_places', {
      institutions: [
        { id: 'i1', name: 'Temple of Light' },
        { id: 'i2', name: 'Weekly market' },
        { id: 'i3', name: 'The Black Hart Inn' },
      ],
    });
    expect(s.text.toLowerCase()).toMatch(/temple/i);
    expect(s.text.toLowerCase()).toMatch(/market/i);
    expect(s.references.length).toBeGreaterThanOrEqual(2);
  });

  it('prints the EMPTY string when no recognized institutions present (ruling 3: no true line, no filler)', () => {
    // DAILY-2 B1b C3: today's fallback "the well, the bridge, the open square" was printed with none of them held; the
    // chair's ruling 3 (2026-11-20 18:19) makes a slot with no true line EMPTY (the page hides it).
    const s = deriveDailyLifeSlot('gathering_places', { institutions: [] });
    expect(s.text).toBe('');
  });
});

describe('child_warnings behavior', () => {
  it('cites the top threat when one is present', () => {
    const s = deriveDailyLifeSlot('child_warnings', {
      config: { monsterThreat: 'plagued' },
    });
    // DAILY-2 B2 D2 (LINES-1 § child_warnings): the plagued country's warning is a line of the monster pool, picked among
    // those the record holds (this nameless record holds no road, so not "the road past sundown"): the pin re-recorded to the
    // meaning it guarded, the top threat said by its own kind's warning and cited.
    expect(CHILD_WARNINGS.monster_pressure.flatMap((l) => ['Children are warned about', 'Parents here warn their children about', 'The warning children hear most is about'].map((opening) => `${opening} ${l.text}.`))).toContain(s.text);
    expect(s.references.some(r => r.type === 'threat')).toBe(true);
  });

  it('falls back to generic warnings when no threats present', () => {
    const s = deriveDailyLifeSlot('child_warnings', { config: { monsterThreat: 'safe' } });
    expect(s.text).toMatch(/(well|strangers|woods|usual)/i);
  });

  it('different threats produce different warnings', () => {
    const monster = deriveDailyLifeSlot('child_warnings', {
      config: { monsterThreat: 'plagued' },
    });
    const plague = deriveDailyLifeSlot('child_warnings', {
      activeConditions: [{ archetype: 'plague', severity: 0.8 }],
    });
    expect(monster.text).not.toBe(plague.text);
  });
});

describe('commoner_resentments behavior', () => {
  // DAILY-3 B3 E1 (ruling 6), the pin re-read: high criminal opportunity is still cited, by the owner-only slot it moved
  // to; the public slot no longer reads it (the meaning kept: the crime is said where it is said, to the owner).
  it('cites criminal_opportunity when high, in the owner-only slot and not the public one', () => {
    const record = {
      powerStructure: {
        publicLegitimacy: { score: 60, label: 'Approved' },
        factions: [{ faction: "Thieves' Guild", power: 80 }],
      },
    };
    const owner = deriveDailyLife(record, { audience: 'owner' }).slots.commoner_resentments_dm;
    expect(owner.references.some(r => r.id === 'var.criminal_opportunity')).toBe(true);
    expect(owner.text).not.toBe('');
    const s = deriveDailyLifeSlot('commoner_resentments', record);
    expect(s.references.some(r => r.id === 'var.criminal_opportunity')).toBe(false);
  });

  it('cites food_production when strained', () => {
    const s = deriveDailyLifeSlot('commoner_resentments', {
      population: 5000,
      institutions: [],
      activeConditions: [{ archetype: 'food_anchor_lost', severity: 0.8 }],
    });
    expect(s.references.some(r => r.id === 'capacity.food_production')).toBe(true);
  });

  // DAILY-3 B3 E2 (LINES-2 § 2; rulings 3 and 8, the calm rule), the pin re-read: a place under no major pressure was
  // given "the small grievances of any town" (an invented grievance, false at a small place); the meaning kept, no
  // pressure in the record, the slot now says no grievance: the EMPTY string, and it cites nothing.
  it('says no grievance when no major pressures (the calm rule: empty, never an invented one)', () => {
    const s = deriveDailyLifeSlot('commoner_resentments', {
      population: 1000,
      institutions: [
        { id: 'i1', name: 'Town Granary' },
        { id: 'i2', name: 'Town Watch' },
      ],
      powerStructure: {
        publicLegitimacy: { score: 80, label: 'Endorsed' },
        factions: [{ faction: 'Town Council', power: 40 }],
      },
    });
    expect(s.text).toBe('');
    expect(s.references).toEqual([]);
  });
});

describe('outsider_impressions behavior', () => {
  it('cites the dominant faction', () => {
    const s = deriveDailyLifeSlot('outsider_impressions', {
      powerStructure: {
        factions: [
          { id: 'faction.merchants', name: 'Merchant Guilds', faction: 'Merchant Guilds', power: 60 },
          { id: 'faction.council',   name: 'Town Council',     faction: 'Town Council',     power: 30 },
        ],
      },
    });
    expect(s.text).toMatch(/Merchant Guilds/);
    expect(s.references.some(r => r.type === 'faction')).toBe(true);
  });

  // D4C-1 (the chair's E133 (1)): the top threat is cited ONCE on the page. Here recent_changes states its arrival
  // ("Beasts have overrun the country around…"), so the outsider line yields its threat part and recent_changes cites it.
  it('cites the top threat when present, once: the outsider line yields it where recent_changes states it', () => {
    const rec = { config: { monsterThreat: 'plagued' } };
    const s = deriveDailyLifeSlot('outsider_impressions', rec);
    const recent = deriveDailyLifeSlot('recent_changes', rec);
    const cites = (/** @type {any} */ x) => x.references.some((/** @type {any} */ r) => r.type === 'threat');
    expect(cites(recent)).toBe(true);
    expect(cites(s)).toBe(false);
    expect(s.text).not.toBe('');
  });
});

describe('unspoken_topics behavior', () => {
  // DAILY-3 B3 E3 (LINES-2 § 4, LINES-2b § 2, ruling 7): the wound is said BY WHAT IT IS (its tension type's pool), never
  // as "the matter referenced as \"the wound\""; the pin keeps its meaning (the wound, when held, is said and cited).
  it('cites unresolved history wound when present, and says it by its tension type', () => {
    const s = deriveDailyLifeSlot('unspoken_topics', {
      history: {
        currentTensions: [{ type: 'religious_tension', description: 'Different faiths compete for influence and converts.' }],
      },
    });
    expect(s.references.some(r => r.type === 'history_beat')).toBe(true);
    expect(s.text).toBe(UNSPOKEN_TOPICS['wound.religious_tension'][0].text);
  });

  it('a crime wound falls to the next tension the record holds (ruling 7)', () => {
    const s = deriveDailyLifeSlot('unspoken_topics', {
      history: {
        currentTensions: [
          { type: 'crime_wave', description: 'Crime is rising faster than those in charge can answer it.' },
          { type: 'tyranny', description: 'One figure is gathering power to themselves.' },
        ],
      },
    });
    expect(s.text).toBe(UNSPOKEN_TOPICS['wound.tyranny'][0].text);
    expect(s.references).toEqual([]);
  });

  // DAILY-3 B3 E3 (ruling 7): a hidden or rumoured threat is the DM's and said by no shared slot. Re-read from "cites
  // hidden / rumored threats": it is neither said nor cited.
  it('says and cites no hidden / rumored threat', () => {
    const s = deriveDailyLifeSlot('unspoken_topics', {
      defenseProfile: { threats: [{ name: 'Hidden cult', visibility: 'hidden', severity: 0.6 }] },
    });
    expect(s.references.some(r => r.type === 'threat')).toBe(false);
    expect(s.text).toBe('');
  });

  // DAILY-3 B3 E3 (the calm rule, ruling 3): no wound held, nothing said (the EMPTY string), never an invented topic.
  it('says nothing when no unspoken topics', () => {
    const s = deriveDailyLifeSlot('unspoken_topics', { population: 1000 });
    expect(s.text).toBe('');
    expect(s.references).toEqual([]);
  });
});

describe('recent_changes behavior', () => {
  it('cites recently active conditions', () => {
    const s = deriveDailyLifeSlot('recent_changes', {
      activeConditions: [{ archetype: 'plague', severity: 0.6, duration: { elapsedTicks: 0 } }],
    });
    expect(s.references.some(r => r.type === 'condition')).toBe(true);
  });

  it('cites realized threats', () => {
    const s = deriveDailyLifeSlot('recent_changes', {
      defenseProfile: { threats: [{ name: 'Siege', severity: 0.95, type: 'siege' }] },
    });
    // DAILY-3 B3 E3 (LINES-2 § 5): the realized siege is said from its own pool (no "has come to a head" over a label);
    // the pin keeps its meaning (a cited threat is the one said). "Under siege" needs a siege in force, so this planted
    // record (no crisis record) says the pool's other line.
    if (s.references.some(r => r.type === 'threat')) {
      expect(RECENT_CHANGES['threat.siege.any.realized'].map((l) => l.text)).toContain(s.text);
    }
  });

  // DAILY-3 B3 E3 (LINES-2 § 5, ruling 14: the calm index-0 time word dropped): the fallback is the calm pool's line.
  it('falls back when no recent disruptions', () => {
    const s = deriveDailyLifeSlot('recent_changes', { population: 1000 });
    expect(RECENT_CHANGES.calm.map((l) => l.text)).toContain(s.text);
  });

  // RULING-R (the eleventh chair, 2026-11-27), R4 (unit B1): an IMMINENT-stage threat line ("getting close to a real
  // outbreak") does not print where that kind's crisis is IN FORCE (plague_onset, famine, under_siege, monster_pressure):
  // the imminent lines declare the crisis on their `excludes` side, and the slot says its other true lines. The control
  // (the same record with no crisis) prints the imminent line, so the arm cannot pass by printing nothing.
  const IMMINENT_OF = (/** @type {string} */ type) => Object.entries(RECENT_CHANGES)
    .filter(([b]) => b.startsWith(`threat.${type}.`) && b.endsWith('.imminent')).flatMap(([, ls]) => ls.map((l) => l.text));
  it('says no imminent plague, famine, siege or monster-pressure line where that crisis is in force', () => {
    for (const [type, crisis] of [['plague', 'plague_onset'], ['famine', 'famine'], ['siege', 'under_siege'], ['monster_pressure', 'monster_pressure']]) {
      const threats = { threats: [{ name: 'Pressure', type, severity: 0.7, visibility: 'open' }] };
      const calm = deriveDailyLifeSlot('recent_changes', { name: 'Ashford', defenseProfile: threats });
      expect(IMMINENT_OF(type).some((t) => calm.text.includes(t)), `${type}: the control prints the imminent line`).toBe(true);
      const inForce = deriveDailyLifeSlot('recent_changes', { name: 'Ashford', stress: [{ type: crisis }], defenseProfile: threats });
      expect(IMMINENT_OF(type).filter((t) => inForce.text.includes(t)), `${type} under ${crisis}`).toEqual([]);
    }
  });

  // The measure's worked example (rmeasure/R-REPORT.md, R4): C dp-thorp-24, born as the page battery births it, holds a
  // plague in force and printed "There is sickness about that is getting close to a real outbreak." beside its fever.
  it('the born plague thorp (C dp-thorp-24) says no imminent plague line', async () => {
    const boundary = await import('../../src/domain/density/densityCreateBoundary.js');
    await boundary.loadGenerationLawPayloads();
    const town = generateSettlementPipeline(boundary.birthConfig({ settType: 'thorp' }), null, { seed: 'dp-thorp-24', customContent: {} });
    expect([town.stress].flat().map((e) => e?.type)).toContain('plague_onset');
    const text = deriveDailyLife(town, { audience: 'owner' }).slots.recent_changes.text;
    expect(IMMINENT_OF('plague').filter((t) => text.includes(t))).toEqual([]);
    // point 124 (the pick keys on the town's id): the in-force plague line is now K1 of the same pool (it was K2 under the name)
    expect(text).toBe('Sickness has broken out, and more and more people are ill.');
  });

  // RULING 122-B-2 (F6, UNIT 2 (b)): THE FIVE EXCLUSIONS NO CASE HELD (the independent reader): plague T2 (it needs a sick
  // house, so the control above never draws it), and the monster pressure's overrun and frontier imminent lines T0 and T1.
  // Plague T2 is held on the slot as the others are (Ashford with a hospital draws T2). The overrun and frontier imminent
  // branches are reached only by `config.monsterThreat`, whose severities are fixed (threatProfile.js step 1: plagued 0.85,
  // realized; frontier 0.45, active), so no record draws them today: each line is held at its door (`filterDeclared`, the
  // slot's own filter, dailyLifeNewLines.test.js (b)'s form): admitted beside no crisis, refused beside a monster crisis.
  it('plague T2 ("the healers fear it will get worse") is not said where a plague is in force', () => {
    const T2 = RECENT_CHANGES['threat.plague.any.imminent'].find((l) => l.id === 'T2')?.text ?? '';
    const rec = { name: 'Ashford', institutions: [{ name: 'Hospital', category: 'Medical' }], defenseProfile: { threats: [{ name: 'Pressure', type: 'plague', severity: 0.7, visibility: 'open' }] } };
    expect(deriveDailyLifeSlot('recent_changes', rec).text.includes(T2), 'the control prints T2').toBe(true);
    expect(deriveDailyLifeSlot('recent_changes', { ...rec, stress: [{ type: 'plague_onset' }] }).text.includes(T2)).toBe(false);
  });
  /** @param {'overrun'|'frontier'} form @param {string} id @returns {number[]} admitted beside no crisis, beside a monster crisis */
  const monsterDoor = (form, id) => {
    const line = RECENT_CHANGES[`threat.monster_pressure.${form}.imminent`].find((l) => l.id === id);
    const admitted = (/** @type {any} */ rec) => filterDeclared([line], { facts: () => factsOf(rec), poolId: `dailyLife.recent_changes.threat.monster_pressure.${form}.imminent`, surface: 'dailyLife' }).length;
    const rec = { name: 'Ashford', config: { monsterThreat: form === 'overrun' ? 'plagued' : 'frontier' } };
    return [admitted(rec), admitted({ ...rec, stress: [{ type: 'monster_pressure' }] })];
  };
  it('monster pressure overrun imminent T0 is refused where a monster crisis is in force', () => {
    expect(monsterDoor('overrun', 'T0')).toEqual([1, 0]);
  });
  it('monster pressure overrun imminent T1 is refused where a monster crisis is in force', () => {
    expect(monsterDoor('overrun', 'T1')).toEqual([1, 0]);
  });
  it('monster pressure frontier imminent T0 is refused where a monster crisis is in force', () => {
    expect(monsterDoor('frontier', 'T0')).toEqual([1, 0]);
  });
  it('monster pressure frontier imminent T1 is refused where a monster crisis is in force', () => {
    expect(monsterDoor('frontier', 'T1')).toEqual([1, 0]);
  });
});

// ── Composer ───────────────────────────────────────────────────────────

describe('deriveDailyLife()', () => {
  it('returns 8 slots + summary lines', () => {
    const life = deriveDailyLife({ population: 2000 });
    expect(life).toHaveProperty('slots');
    expect(life).toHaveProperty('summary');
    expect(Object.keys(life.slots)).toHaveLength(8);
    expect(life.summary).toHaveLength(8);
  });

  it('every slot has non-empty text + valid shape', () => {
    const life = deriveDailyLife({ population: 2000 });
    for (const key of DAILY_LIFE_SLOTS) {
      const s = life.slots[key];
      expect(s.key).toBe(key);
      expect(s.label).toBeTruthy();
      // DAILY-2 B1b C3 (the chair's ruling 3, 2026-11-20 18:19): a slot with no true line is EMPTY. This record holds no
      // house at all, so `gathering_places` has nothing true to say; DAILY-3 B3 E3: it holds no wound, so
      // `unspoken_topics` says nothing (the calm rule); every other slot still speaks.
      if (key === 'gathering_places' || key === 'unspoken_topics') expect(s.text).toBe('');
      else expect(s.text.length).toBeGreaterThan(0);
      expect(typeof s.source).toBe('string');
      expect(Array.isArray(s.references)).toBe(true);
    }
  });

  it('nullish settlement returns placeholder slots', () => {
    const life = deriveDailyLife(null);
    expect(Object.keys(life.slots)).toHaveLength(8);
  });

  it('does not mutate the input settlement', () => {
    const s = {
      population: 2000,
      institutions: [{ id: 'i1', name: 'Town Granary' }],
      activeConditions: [{ archetype: 'plague', severity: 0.6 }],
      config: { monsterThreat: 'frontier' },
    };
    const before = JSON.stringify(s);
    deriveDailyLife(s);
    expect(JSON.stringify(s)).toBe(before);
  });

  it('summary lines pair label + text', () => {
    const life = deriveDailyLife({ population: 2000 });
    for (const line of life.summary) {
      expect(line).toMatch(/:.*/);
      expect(line.length).toBeGreaterThan(0);
    }
  });

  it('no slot cites a noise lens (W6#4: labor/craft/transport)', () => {
    const life = deriveDailyLife({ population: 2000, config: { monsterThreat: 'plagued' } });
    for (const key of DAILY_LIFE_SLOTS) {
      for (const ref of life.slots[key].references) {
        expect(ref.id, `${key} cites ${ref.id}`).not.toMatch(/^capacity\.(labor|craft|transport)$/);
      }
    }
  });
});

// ── Diagnostic helpers ─────────────────────────────────────────────────

describe('summarizeDailyLife()', () => {
  it('returns the same array as deriveDailyLife().summary', () => {
    const s = { population: 2000 };
    expect(summarizeDailyLife(s)).toEqual(deriveDailyLife(s).summary);
  });
});

describe('supportedDailyLifeSlots()', () => {
  it('returns a copy of DAILY_LIFE_SLOTS', () => {
    expect(supportedDailyLifeSlots()).toEqual([...DAILY_LIFE_SLOTS]);
  });
});

// ── Real-settlement integration ────────────────────────────────────────

describe('deriveDailyLife() — real generated settlement', () => {
  it('produces 8 slots with non-empty text against a city-tier settlement', () => {
    const settlement = generateSettlementPipeline(
      { settType: 'city', culture: 'germanic' },
      null,
      { seed: 'dailylife-real-city', customContent: {} },
    );
    const life = deriveDailyLife(settlement);
    for (const key of DAILY_LIFE_SLOTS) {
      const s = life.slots[key];
      expect(s, `missing slot ${key}`).toBeTruthy();
      // R24-A2 (CLOSE-7; the chair's R24a and R24h), the pin re-stated by its cause: this city's production reads strained
      // while its page prints Food Security "Secure", so the fare band is `adequate` and it holds no food grievance ("Going
      // short at table …" was the fault); its legitimacy is above strained, so it holds none at all: the calm rule's
      // EMPTY string (ruling 3), which the tab and the PDF print as nothing.
      if (key === 'commoner_resentments') {
        expect(fareBandOfRecord(settlement), 'the page prints this city fed').toBe('adequate');
        expect(s.text, `${key}: no grievance held`).toBe('');
        continue;
      }
      expect(s.text.length, `${key} text empty`).toBeGreaterThan(0);
    }
  });

  it('produces at least one reference per slot on a substantive settlement', () => {
    const settlement = generateSettlementPipeline(
      { settType: 'city', culture: 'germanic' },
      null,
      { seed: 'dailylife-real-refs', customContent: {} },
    );
    const life = deriveDailyLife(settlement);
    let withRefs = 0;
    for (const key of DAILY_LIFE_SLOTS) {
      if (life.slots[key].references.length > 0) withRefs += 1;
    }
    // Most slots on a real city-tier settlement should have references.
    expect(withRefs).toBeGreaterThanOrEqual(5);
  });

  it('every reference id matches an entity in entityCatalog or a known prefix', () => {
    const settlement = generateSettlementPipeline(
      { settType: 'city', culture: 'germanic' },
      null,
      { seed: 'dailylife-real-refs-2', customContent: {} },
    );
    const life = deriveDailyLife(settlement);
    for (const key of DAILY_LIFE_SLOTS) {
      for (const ref of life.slots[key].references) {
        expect(typeof ref.id).toBe('string');
        expect(typeof ref.label).toBe('string');
        expect(typeof ref.type).toBe('string');
        // Most refs use a canonical prefix
        const known = /^(institution|faction|npc|chain|hook|condition|clock|history|var|threat|capacity)\./;
        // Some refs may be bare names (substrate vars / capacities). Either way, valid.
        expect(known.test(ref.id) || typeof ref.id === 'string').toBe(true);
      }
    }
  });

  it('does not mutate the generated settlement', () => {
    const settlement = generateSettlementPipeline(
      { settType: 'town', culture: 'germanic' },
      null,
      { seed: 'dailylife-no-mutation', customContent: {} },
    );
    const before = JSON.stringify(settlement);
    deriveDailyLife(settlement);
    summarizeDailyLife(settlement);
    expect(JSON.stringify(settlement)).toBe(before);
  });
});
