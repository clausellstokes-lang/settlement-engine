/**
 * tests/domain/crisisPage.test.js — the Crisis page composed once
 * (src/domain/crisis/crisisPage.js :: composeCrisisPage; docs/DESIGN_CRISIS_TAB.md, "The Crisis
 * tab"): one section per active crisis, worst first, each with exactly the design's sections, every
 * cast door resolving through the dossier's entity index, and the crisis itself indexed for the tab.
 */
import { beforeAll, describe, it, expect } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { composeCrisisPage, hasActiveCrisis, CRISIS_PAGE_COPY } from '../../src/domain/crisis/crisisPage.js';
import { crisisNamePrinted } from '../../src/domain/display/crisisNamePrinted.js';
import { CAST_REASONS, STAKE_REASONS } from '../../src/domain/crisis/crisisCast.js';
import { buildDossierEntityIndex, TYPE_TO_TAB } from '../../src/domain/dossier/entityLinks.js';
import { _resolveEntity } from '../../src/store/settlementSliceHelpers.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { castReasonShown } from '../../src/domain/crisis/crisisHooks.js';

const gen = (seed, settType, stressTypes) => generateSettlementPipeline({ settType, stressTypes }, null, { seed, customContent: {} });
const entriesOf = (s) => (Array.isArray(s.stress) ? s.stress : [s.stress]).filter(Boolean);

describe('the Crisis page, one section per active crisis', () => {
  it('a two-crisis town composes two sections, worst first, each with the design\'s sections', () => {
    const s = gen('crisis-page-pair', 'town', ['famine', 'under_siege']);
    const entries = entriesOf(s);
    expect(entries.length).toBe(2);
    const page = composeCrisisPage(s);
    expect(page.map((x) => x.type)).toEqual([...entries].sort((a, b) => a.cast.rank - b.cast.rank).map((e) => e.type));
    for (const section of page) {
      const entry = entries.find((e) => e.type === section.type);
      expect(section.line.startsWith(crisisNamePrinted(entry.label))).toBe(true); // the crisis's one printed name
      expect(section.line).toBe(crisisNamePrinted(entry.label)); // RE-AIMED, sheet 6 row 642: no full stop on a heading
      expect(section.cast.map((r) => r.name)).toEqual(entry.cast.roles.map((r) => r.name));
      for (const r of section.cast) expect(r.reason.length).toBeGreaterThan(0);
      // re-keyed by identity (TAIL-CRISIS-6, K25 (c)): every stake the record holds prints its row, but an untouched power's
      // (the record's split with "it could side with either camp", where the page finds no quarrel and no seat) prints none
      const shown = section.stakes.map((k) => k.factionId);
      for (const k of entry.cast.stakes) if (k.reason !== 'it could side with either camp') expect(shown).toContain(k.factionId);
      for (const id of shown) expect(entry.cast.stakes.map((k) => k.factionId)).toContain(id);
      expect(section.levers.map((l) => l.institution)).toEqual(entry.cast.levers.map((l) => l.institution));
      expect(section.seeFirst.map((f) => f.id)).toEqual(['food', 'defence'].filter((id) => section.seeFirst.some((f) => f.id === id)));
      expect(section.seeFirst.some((f) => f.id === 'defence')).toBe(true);
      expect(section.ifNothingIsDone).toBe(entry.viabilityNote);
    }
  });

  it('every cast door, stake door and lever door resolves through the dossier\'s entity index', () => {
    const s = gen('crisis-page-doors', 'city', ['plague_onset', 'politically_fractured']);
    const index = buildDossierEntityIndex(s);
    const page = composeCrisisPage(s);
    expect(page.length).toBeGreaterThan(0);
    let doors = 0;
    for (const section of page) {
      for (const r of section.cast) { doors += 1; expect(index.resolve(r.doorId), `${r.role} ${r.name}`).toBeTruthy(); }
      for (const k of section.stakes) { doors += 1; expect(index.resolve(k.doorId), k.factionId).toBeTruthy(); }
      for (const l of section.levers) { doors += 1; expect(index.resolve(l.doorId), l.institution).toBeTruthy(); }
    }
    expect(doors).toBeGreaterThan(0);
  });

  it('each crisis is indexed for the Crisis tab, and the store addresses its record for an edit', () => {
    const s = gen('crisis-page-index', 'town', ['famine']);
    const [entry] = entriesOf(s);
    const hit = buildDossierEntityIndex(s).resolve(`crisis.${entry.type}`);
    expect(hit).toMatchObject({ type: 'crisis', tab: 'crisis' });
    expect(TYPE_TO_TAB.crisis).toBe('crisis');
    expect(_resolveEntity({ stress: [entry] }, 'crisis', 0)).toBe(entry);
    expect(_resolveEntity({ stress: entry }, 'crisis', 0)).toBe(entry);
    expect(_resolveEntity({ stress: entry }, 'crisis', 1)).toBeNull();
  });

  it('a calm town composes no page and has no crisis', () => {
    const s = generateSettlementPipeline({ settType: 'village', selectedStressesRandom: false, selectedStresses: [] }, null, { seed: 'crisis-page-calm', customContent: {} });
    expect(s.stress).toBeNull();
    expect(hasActiveCrisis(s)).toBe(false);
    expect(composeCrisisPage(s)).toEqual([]); // anchored: s.stress is pinned null above
  });

  it('a crisis the DM\'s own event began says so; a generated one prints no onset', () => {
    const page = composeCrisisPage({ stress: [{ type: 'famine', label: 'Famine', addedByEventId: 'e1' }, { type: 'wartime', label: 'Wartime' }] });
    expect(page.map((x) => x.line)).toEqual([`Famine, ${CRISIS_PAGE_COPY.begunByYou}`, 'Wartime']);
  });
});

// SW-6 CRISIS-SURFACES (STYLE-RULINGS-2 B3; STYLE-2-SURFACES A·C4): "Noble Families: split. not touched yet; it
// could side with either camp." contradicted itself on every untouched row (soak1k-4, -5, -9, -10). The page prints
// an untouched power as having no stake yet; the record keeps its split for the waverer's rule.
describe('the Crisis page: an untouched power is never "split"', () => {
  it('an untouched stake prints no row (re-keyed by identity, TAIL-CRISIS-6 K25 (c): it printed "no stake yet"), and no row says both split and untouched', () => {
    const s = gen('crisis-page-pair', 'town', ['famine', 'under_siege']);
    for (const section of composeCrisisPage(s)) {
      for (const k of section.stakes) {
        const printed = `${k.factionId}: ${CRISIS_PAGE_COPY.stake[k.stake]}. ${k.reason}.`;
        // anchored: the subject is the exact text or constant asserted positively beside it (SW-6), so it cannot have drifted away
        expect(printed).not.toMatch(/split\. not touched/);
        // TAIL-CRISIS batch 4 (K12, re-keyed by identity): the label has its verb, agreeing with the name
        if (/either camp/.test(k.reason)) expect(['has no stake yet', 'have no stake yet']).toContain(CRISIS_PAGE_COPY.stake[k.stake]);
      }
    }
    expect(composeCrisisPage(s).some((x) => x.stakes.some((k) => k.stake === 'untouched' || k.stake === 'untouchedMany'))).toBe(false);
    // what prints instead: the record's stakes that are not untouched keep their rows
    expect(composeCrisisPage(s).some((x) => x.stakes.length > 0)).toBe(true);
  });
});

describe('a wording the record of an old settlement still holds prints in today\'s words', () => {
  it('what the occupiers gain, and that a power stands to gain', () => {
    const s = structuredClone(gen('crisis-page-held', 'town', ['occupied']));
    const occupier = entriesOf(s)[0].cast.stakes.find((k) => k.reason === STAKE_REASONS.gainsOccupier);
    const stakes = () => composeCrisisPage(s)[0].stakes.filter((k) => k.factionId === occupier.factionId).map((k) => k.reason);
    expect(stakes()).toEqual(['the taxes now go to them']);
    occupier.reason = 'the occupier gains by it';
    expect(stakes()).toEqual(['the taxes now go to them']);
    expect(castReasonShown(`its power gains from the crisis; ${CAST_REASONS.nextInLine}`)).toBe('stands to gain from the crisis');
  });
});

// R3-CODE-C-3 (ROUND-3-CUT-INCREMENT #ww-702, #ww-1263): the page's two claims of zero say only what the record holds.
// THE GUARD TOWNS are the readers' own, born in the app's shape.
describe('R3-CODE-C-3: an empty cast and an empty lever list claim no zero the record does not hold', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  const appShape = (seed) => {
    const m = seed.match(/^rww-(\w+)-([a-z_]+)-(\d+)$/);
    return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: m[1], selectedStressesRandom: false, selectedStresses: m[2] === 'calm' ? [] : [m[2]], _randomizePriorities: true }), null, { seed, customContent: {} });
  };
  it('the copy: no institution lever is not nobody holding the lever; an empty cast is not a crisis that touches nobody', () => {
    expect(typeof CRISIS_PAGE_COPY.noLevers === 'string' && CRISIS_PAGE_COPY.noLevers.trim().length > 0).toBe(true);
    // anchored: the copy is asserted a non-empty string on the line above, so a renamed or emptied key reds there
    expect(CRISIS_PAGE_COPY.noLevers).not.toMatch(/^nobody/i);
    expect(CRISIS_PAGE_COPY.nobody).not.toBe('nobody');
  });
  it('rww-thorp-monster_pressure-1: the acting warden holds the lever role, and the lever line says no house holds it', () => {
    const [section] = composeCrisisPage(appShape('rww-thorp-monster_pressure-1'));
    expect(section.cast.some((r) => r.role === 'lever' && r.temporary)).toBe(true);
    expect(section.levers).toEqual([]);
    expect(CRISIS_PAGE_COPY.noLevers).toBe('No institution here holds it.');
  });
  // RE-AIMED 2026-12-23 (81215189b0, R126): was rww-metropolis-infiltrated-1, where a power now stands that gains and casts an instigator; no
  // metropolis of 13 and no city of 28 has an empty cast, and this is the first town that has one.
  it('rww-town-infiltrated-0: the cast is empty (the infiltrator is the roster\'s secret), and the page does not say nobody', () => {
    const s = appShape('rww-town-infiltrated-0');
    const [section] = composeCrisisPage(s);
    expect(section.cast).toEqual([]);
    expect((s.npcs || []).some((n) => /infiltrat/i.test(String(n?.secret?.what ?? '')))).toBe(true);
    expect(CRISIS_PAGE_COPY.nobody).toBe('No one is named for it.');
  });
});

// R1 (RULING-R, the eleventh chair, 2026-11-27; R-MEASURE's worked example, C dp-village-5): a cast row whose first choice
// was passed over stores its reason with "; next in line, …", the builder's note. The page prints the reason without it;
// the stored reason is not re-worded and no birth moves.
describe('R1: the Crisis page never prints the next-in-line note of a stored cast reason', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  // RE-AIMED 2026-12-23 (81215189b0, R126): was dp-village-5, whose passed-over brunt is Religion itself now; dp-village-111 is the first
  // village of the family whose one next-in-line row is a person who bears the brunt.
  it('C dp-village-111: the brunt\'s row reads "one of a power that loses by the crisis", and the record keeps the note', () => {
    const s = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'dp-village-111', customContent: {} });
    const stored = entriesOf(s).flatMap((e) => e.cast.roles).filter((r) => r.reason.endsWith(`; ${CAST_REASONS.nextInLine}`));
    expect(stored.map((r) => `${r.role} ${r.name}`)).toEqual(['brunt Far\u012bha bint Fikr\u012b']);
    const rows = composeCrisisPage(s).flatMap((x) => x.cast);
    expect(rows.filter((r) => r.reason.includes(CAST_REASONS.nextInLine))).toEqual([]);
    // RE-AIMED 2026-12-22 (the grid's law): the brunt is a person of the losing power, was Religion and "its people tend the sick"
    expect(rows.find((r) => r.role === 'brunt' && r.name === 'Far\u012bha bint Fikr\u012b')?.reason).toBe('one of a power that loses by the crisis');
  });
});
