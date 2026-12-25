/**
 * @vitest-environment jsdom
 *
 * tests/components/powerStrata.test.jsx — the three-strata rework (owner order
 * 2026-07-22: "there are powers, there are factions, and there are the
 * relationships between several ... it needs a rework").
 *
 * Pins the rework's load-bearing invariants:
 *   - CENSUS: THE POWERS = exactly {governing seat} ∪ {coup contenders} the
 *     canonical derivation yields (criminal factions never a power); THE FACTIONS
 *     = every faction; each faction is flagged isPower iff it is a power. No
 *     duplication of an entity across the powers set.
 *   - WEB: relationships group by their finite typed kind, from REAL pipeline
 *     data, deterministically (same seed ⇒ byte-identical render).
 *   - LINK: a power's roster row carries a keyboard-operable marker ("Holds power" for the ruler, "Contests the seat" for a contender)
 *     whose target power card exists in the DOM (the in-tab anchor).
 *   - FLUSH: within a stratum the cards are born flush — one framing border, a
 *     single 1px seam between cards, none on the last.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import { PowerStrata } from '../../src/components/new/tabs/power/PowerStrata.jsx';
import { coupRiskLabel } from '../../src/domain/rulingPowerCoup.js';
import {
  derivePowerStrata, groupRelationships, RELATIONSHIP_KIND_ORDER,
} from '../../src/domain/dossier/powerStrata.js';
import { governingFactionOf, nameOf } from '../../src/domain/rulingPower.js';
import { coupContenders } from '../../src/domain/rulingPowerCoup.js';
import { factionArchetype } from '../../src/domain/factionArchetypes.js';
import { factionIdFromName } from '../../src/lib/entities.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

afterEach(cleanup);

// A fully generated settlement — bare generatePowerStructure differs from the
// full pipeline (the recorded probe hazard), so the census must be proven
// against the pipeline output the dossier actually renders.
const city = generateSettlementPipeline(
  { settType: 'city', terrain: 'grassland', tradeRouteAccess: 'road' },
  null,
  { seed: 'power-strata-census', customContent: {} },
);

describe('powerStrata — THE POWERS / THE FACTIONS census (real pipeline)', () => {
  it('THE POWERS is exactly the governing seat plus the coup contenders', () => {
    const { powers } = derivePowerStrata(city);
    const gov = governingFactionOf(city);
    const cc = coupContenders(city);

    const expected = new Set([nameOf(gov), ...cc.challengers.map((c) => c.name)].filter(Boolean));
    expect(new Set(powers.map((p) => p.name))).toEqual(expected);

    // Exactly one ruler (the seat), the rest contenders.
    expect(powers.filter((p) => p.role === 'ruler').length).toBe(gov ? 1 : 0);
    expect(powers.filter((p) => p.role === 'contender').length).toBe(cc.challengers.length);

    // No entity double-lists across the powers set.
    expect(powers.length).toBe(new Set(powers.map((p) => p.name)).size);
  });

  it('THE FACTIONS is every faction, each flagged isPower iff it is a power', () => {
    const { powers, roster } = derivePowerStrata(city);
    const rawNames = city.powerStructure.factions.map((f) => nameOf(f));
    expect(roster.map((r) => r.name)).toEqual(rawNames);

    const powerNames = new Set(powers.map((p) => p.name));
    for (const r of roster) {
      expect(r.isPower).toBe(powerNames.has(r.name));
    }
  });

  it('no power is a criminal faction (criminals contest via capture, not coup)', () => {
    const { powers, roster } = derivePowerStrata(city);
    // The invariant: a criminal archetype never appears in THE POWERS — the
    // domain routes crime through the capture ladder, not the coup field.
    for (const p of powers) expect(p.archetype).not.toBe('criminal');
    // Any criminal faction the generator seeded is roster-only.
    const criminals = roster.filter((r) => factionArchetype(r.faction) === 'criminal');
    for (const c of criminals) expect(c.isPower).toBe(false);
  });
});

describe('powerStrata — THE WEB grouping from real relationships', () => {
  it('groups by the finite typed kind, in the fixed presentation order', () => {
    const groups = groupRelationships(city.powerStructure.factionRelationships);
    expect(groups.length).toBeGreaterThan(0);

    // Every group's kind is a real relationship kind, and every edge carries a
    // two-name pair (both link targets present).
    for (const g of groups) {
      expect(typeof g.kind).toBe('string');
      for (const e of g.edges) {
        expect(e.pair).toHaveLength(2);
        expect(e.type).toBe(g.kind);
      }
    }

    // Known kinds appear in RELATIONSHIP_KIND_ORDER order.
    const known = groups.map((g) => g.kind).filter((k) => RELATIONSHIP_KIND_ORDER.includes(k));
    const ordered = [...known].sort(
      (a, b) => RELATIONSHIP_KIND_ORDER.indexOf(a) - RELATIONSHIP_KIND_ORDER.indexOf(b),
    );
    expect(known).toEqual(ordered);
  });

  it('renders THE WEB deterministically from the same seed (byte-identical x2)', () => {
    const a = generateSettlementPipeline(
      { settType: 'city', terrain: 'grassland', tradeRouteAccess: 'road' },
      null,
      { seed: 'power-strata-web-det', customContent: {} },
    );
    const b = generateSettlementPipeline(
      { settType: 'city', terrain: 'grassland', tradeRouteAccess: 'road' },
      null,
      { seed: 'power-strata-web-det', customContent: {} },
    );

    const r1 = render(<PowerTab powerStructure={a.powerStructure} settlement={a} narrativeNote={null} />);
    const t1 = r1.container.textContent;
    cleanup();
    const r2 = render(<PowerTab powerStructure={b.powerStructure} settlement={b} narrativeNote={null} />);
    const t2 = r2.container.textContent;

    expect(t1).toBe(t2);
    // The Web actually rendered with at least one typed kind label.
    expect(t1).toMatch(/Ties between the powers/); // the rebuilt tab's head, in the kit's sentence case (TABS SWITCH F 1)
  });
});

// A crafted settlement: a governing seat, one non-criminal contender, one
// criminal (roster-only), and two typed relationships.
function craftedSettlement() {
  return {
    id: 'settlement.keyburg',
    name: 'Keyburg',
    powerStructure: {
      factions: [
        { faction: 'Town Council', power: 30, isGoverning: true, powerLabel: 'Strong', category: 'government', desc: 'The elected council.' },
        { faction: 'Merchant Guilds', power: 20, powerLabel: 'Significant', category: 'economy', desc: 'The traders.' },
        { faction: 'Thieves Guild', power: 8, category: 'criminal', desc: 'The underworld.' },
      ],
      factionRelationships: [
        { pair: ['Town Council', 'Merchant Guilds'], type: 'dependent', direction: 'stable', narrative: 'They need each other.' },
        { pair: ['Town Council', 'Thieves Guild'], type: 'competitive', direction: 'escalating', narrative: 'Open conflict.' },
      ],
    },
    institutions: [],
  };
}

describe('powerStrata — the holds-power marker links to the power card (in-tab anchor)', () => {
  it('a power roster row exposes a keyboard-operable marker whose card exists', () => {
    const s = craftedSettlement();
    render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);

    // Merchant Guilds is a contender → its roster row carries the marker; "Holds power" is the ruler's word alone (lane
    // RULERS). D6 (WORDS-1, the tenth chair's G7): this fixture's web makes the Merchant Guilds the Town Council's
    // DEPENDENT, so its marker reads "Could contest the seat" (a contender the web does not bind reads "Contests the seat").
    // THE SWITCH'S FORM (TABS SWITCH F 1): the old marker's label is the rebuilt jump's description, word for word; no glyph
    const marker = screen.getByRole('button', { description: 'Go to Merchant Guilds in The seat and its contenders' });
    expect(marker.textContent).toBe('Could contend, bound to the Town Council'); // it says why since 2026-12-25 (the owner's word)
    expect(screen.getByRole('button', { description: 'Go to Town Council in The seat and its contenders' }).textContent).toBe('Holds the seat');
    expect(marker.tagName).toBe('BUTTON');
    // Its target power card exists in the DOM (the anchor the marker scrolls to).
    const anchorId = `power-card-${factionIdFromName('Merchant Guilds')}`;
    expect(document.getElementById(anchorId)).toBeTruthy();
    // Keyboard-operable: activating it must not throw (scrollIntoView is a no-op in jsdom).
    expect(() => fireEvent.keyDown(marker, { key: 'Enter' })).not.toThrow();

    // The criminal faction is roster-only → NO holds-power marker.
    expect(screen.queryByRole('button', { name: /Thieves Guild (holds power|contests the seat)/i })).toBeNull(); // anchored: the Merchant Guilds marker is found on this render
  });
});

describe('powerStrata — a faction row counts its members by their own affiliation (GS-2)', () => {
  it('the member line reads the NPCs filed under the faction, never a minted group', () => {
    // GS-2 (ODQ §934.101): the sub-row used to print a tie-component's invented name bound to
    // this faction by category. It now counts the named NPCs whose own power affiliation is it.
    // Re-keyed factionAffiliation -> memberships (PEOPLE-LAND cure, 2026-11-07): lane 5A (053283dfd) reads a card's
    // powers from its `memberships` (PowerStrata.jsx :: FactionRow, membership.js :: membersByRank); the field is retired.
    const s = {
      ...craftedSettlement(),
      npcs: [
        { id: 'n1', name: 'Ada', memberships: [{ power: 'Merchant Guilds', rank: 1 }] },
        { id: 'n2', name: 'Bram', memberships: [{ power: 'Merchant Guilds', rank: 2 }] },
        { id: 'n3', name: 'Cole', memberships: [{ power: 'Town Council', rank: 1 }] },
      ],
      factions: [{ name: 'The Merchant Bloc', powerFactionName: 'Merchant Guilds', members: [{ id: 'n3', name: 'Cole' }] }],
    };
    const { container } = render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);
    const text = container.textContent;
    expect(text).toContain('2 members');
    expect(text).toContain('1 member');
    expectAbsentWithAnchor(text, 'The Merchant Bloc', '2 members', 'GS-2: no minted group name on the roster');
  });
});

// THE OLD LAYOUT'S CASE LEFT WITH THE OLD POWER TAB (TABS SWITCH F 1, T-19 point 2 (c), for the chair's signing): "THE
// POWERS cards sit in one bordered container with a single 1px seam between them" held the old cards' inline borders; the
// rebuilt tab draws its cards as the kit's entries, no box or seam of its own (E-66 point 4).

describe('V-9 (13)-c: the ruler\'s coup chip says the page\'s own band, the word the succession prose reads', () => {
  // the chair's ruling of 16:52 UTC 2026-11-29: the chip read `contenderCount` and called every contested-by-anyone seat
  // "Contested"; on a Holding seat (C dp-town-60: "Nobody at Koltun has moved against the Guild Council…") it now says Holding.
  // The chip stands alone where the succession sentence is not drawn (T2-18), as here: `showCoupChip`.
  // RE-AIMED 2026-12-22 (RUN 2, a sample that moved with the law of the seat, AB-20): the lowest dp-town of today at that band; was dp-town-60
  // RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126: every major power for every settlement): dp-town-2 is the lowest dp-town at that band now (was dp-town-0)
  it('C dp-town-2, a Holding seat: the chip reads "Holding", the band coupRiskLabel(coupContenders(s)) reads', async () => {
    const pipe = await import('../../src/generators/generateSettlementPipeline.js');
    const dens = await import('../../src/domain/density/densityCreateBoundary.js');
    await dens.loadGenerationLawPayloads();
    const s = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town' }), null, { seed: 'dp-town-2', customContent: {} });
    expect(coupRiskLabel(/** @type {any} */ (coupContenders(s)))).toBe('Holding');
    render(<PowerStrata settlement={s} powerStructure={s.powerStructure} expandedFaction={null} setExpandedFaction={() => {}}
      focusIndex={-1} focusedRowRef={{ current: null }} showCoupChip />);
    expect(screen.getByLabelText('Coup risk: Holding').textContent).toBe('Holding');
    // the colour (13)-c chose, unchanged by routing it through the file's seat accent: #8b6a1a
    expect(getComputedStyle(screen.getByLabelText('Coup risk: Holding')).color).toBe('rgb(139, 106, 26)');
    expect(screen.queryByLabelText('Coup risk: Contested')).toBeNull();
  }, 120_000);
  // R3-4 (READER VOICES 3 FINAL, the chair's 00:10 UTC 2026-11-30 ruling (1)): the chip's other words, each its own case
  /** the chip a born town of C shows, the chip standing alone @param {string} seed @param {string} settType */
  const chipOf = async (seed, settType, law = {}) => {
    const pipe = await import('../../src/generators/generateSettlementPipeline.js');
    const dens = await import('../../src/domain/density/densityCreateBoundary.js');
    await dens.loadGenerationLawPayloads();
    const s = pipe.generateSettlementPipeline({ ...dens.birthConfig({ settType }), ...law }, null, { seed, customContent: {} });
    render(<PowerStrata settlement={s} powerStructure={s.powerStructure} expandedFaction={null} setExpandedFaction={() => {}}
      focusIndex={-1} focusedRowRef={{ current: null }} showCoupChip />);
    return { band: coupRiskLabel(/** @type {any} */ (coupContenders(s))), chips: screen.queryAllByLabelText(/^Coup risk:/).map((c) => c.textContent) };
  };
  // RE-AIMED 2026-12-22 (RUN 2, a sample that moved with the law of the seat, AB-20): the lowest dp-town of today at that band; was dp-town-42
  // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): dp-town-11 is the lowest dp-town at that band now whose seat is held, a vacant seat has no chip (was dp-town-422)
  it('C dp-town-11, a Critical seat: the chip reads "Critical"', async () => {
    expect(await chipOf('dp-town-11', 'town')).toEqual({ band: 'Critical. The seat could fall', chips: ['Critical'] });
  }, 120_000);
  // RE-AIMED 2026-12-22 (RUN 2, a sample that moved with the law of the seat, AB-20): the lowest dp-thorp of today at that band; was dp-thorp-1
  // RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126: every major power for every settlement): dp-thorp-12 is the lowest dp-thorp at that band now (was dp-thorp-19)
  it('C dp-thorp-12, a Contested seat: the chip reads "Contested"', async () => {
    expect(await chipOf('dp-thorp-12', 'thorp')).toEqual({ band: 'Contested', chips: ['Contested'] });
  }, 120_000);
  // RE-AIMED 2026-12-23 (RUN 9, 59e25f41d9, R123: the powers of the law of the governments): a ruler always has someone beside them, and no dp-thorp of
  // 0..599 is Stable today; the chip's word is read on the birth of the older law, law 2
  it('C dp-thorp-0 under law 2, a Stable seat: the chip reads "Uncontested"', async () => {
    expect(await chipOf('dp-thorp-0', 'thorp', { _seatLawVersion: 2 })).toEqual({ band: 'Stable', chips: ['Uncontested'] });
  }, 120_000);
});

describe('V-9 (14): on a VACANT seat the chip gives no coup-risk band (the vacancy is said once, by the seat row\'s "Stands empty")', () => {
  it('V dp-town-70, -118, -133, -144: no coup-risk chip, the chip standing alone', async () => {
    const pipe = await import('../../src/generators/generateSettlementPipeline.js');
    const dens = await import('../../src/domain/density/densityCreateBoundary.js');
    const { isSeatVacant } = await import('../../src/domain/people/seatKeeper.js');
    await dens.loadGenerationLawPayloads();
    const failures = collectSeedFailures(['dp-town-70', 'dp-town-118', 'dp-town-133', 'dp-town-144'], (seed) => {
      const s = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null,
    settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50,
    priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [],
    nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [],
    customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true }), null, { seed, customContent: {} });
      expect(isSeatVacant(s), `${seed}: the seat is vacant`).toBe(true);
      render(<PowerStrata settlement={s} powerStructure={s.powerStructure} expandedFaction={null} setExpandedFaction={() => {}}
        focusIndex={-1} focusedRowRef={{ current: null }} showCoupChip />);
      try { expect(screen.queryByLabelText(/^Coup risk:/), seed).toBeNull(); } finally { cleanup(); }
    });
    expectNoSeedFailures(failures, 'every vacant town: no coup-risk chip');
  }, 300_000);
});
