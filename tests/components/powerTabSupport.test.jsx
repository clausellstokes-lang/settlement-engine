/**
 * @vitest-environment jsdom
 *
 * tests/components/powerTabSupport.test.jsx
 *
 * ORDER A (owner 2026-07-22): clicking a power in the Power tab reveals the
 * institutions that stand behind it.
 *
 * THREE-STRATA REWORK (owner order 2026-07-22, "there are powers, there are
 * factions, and there are the relationships between several ... it needs a
 * rework"): the institution-support disclosure now lives on THE POWERS card (the
 * dominant stratum), not on the flat faction row — a faction's roster row carries
 * a compact "holds power" marker instead, so the web is never duplicated. These
 * pins were updated to target the power card accordingly. The two fixture
 * factions carry no `isGoverning`, so both are coup contenders → both are powers.
 * NO FOLDS F10 (the owner's words of 2026-12-21): the list is no disclosure any more:
 *   - the support list stands on the POWER CARD with no press, and a press on its line shuts nothing;
 *   - each supporting institution renders with its typed basis line;
 *   - the institution name is itself an interactive link (per ORDER B: institutions
 *     link to their in-context profile, which surfaces the compendium identity).
 */
import { describe, it, expect, afterEach } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { SUPPORT_BASIS } from '../../src/domain/dossier/powerSupport.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { governingModifierWordsOf } from '../../src/domain/display/governingModifierWords.js';
import { governingFactionOf } from '../../src/domain/rulingPower.js';
import { rulingChainOf } from '../../src/domain/dossier/powerStrata.js';
import { coupContenders, coupRiskLabel } from '../../src/domain/rulingPowerCoup.js';
import { structuralLensOf } from '../../src/domain/spatial/cohesionWeave.js';
import { settlementBlocs as politicsBlocsOf } from '../../src/domain/display/politicsRead.js';
import { powerStateProse } from '../../src/domain/display/stateProse/powerStateProse.js';
import { tierNounFor } from '../../src/domain/display/stateProse/weaveBlock.js';
import { townPrinted } from '../../src/domain/display/townPrinted.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

afterEach(cleanup);

// A minimal settlement whose institutions map to two different powers:
//  - Grand Market (economy)  -> aligned under Merchant Guild (top economy faction)
//  - City Barracks (military, factionSource) -> founded under the Watch
// Neither faction is the governing seat, so both present as coup contenders in
// THE POWERS stratum (each gets a power card).
function makeSettlement() {
  return {
    id: 'settlement.testburg',
    name: 'Testburg',
    powerStructure: {
      factions: [
        { faction: 'Merchant Guild', power: 60, category: 'economy', desc: 'The traders who hold the market.' },
        { faction: 'The Watch', power: 40, category: 'military', desc: 'The guards who hold the walls.' },
      ],
    },
    institutions: [
      { name: 'Grand Market', priorityCategory: 'economy' },
      { name: 'City Barracks', priorityCategory: 'military', factionSource: 'The Watch' },
    ],
  };
}


// RE-AIMED (NO FOLDS F10; the owner's words of 2026-12-21, "Remember there are no collapsible in the dossier."): a power's
// card is the kit's open form, pressed nowhere; the houses behind it always stand in its body. Each case's guarantee on what
// the card lists is unchanged.
const cardOf = (name) => { const c = [...document.querySelectorAll('.lk-power-seat .lk-power-at')].find((el) => el.querySelector('.lk-entry__name')?.textContent === name); if (!c) throw new Error(`no card named ${name}`); return c; };
const detailOf = (card) => card.querySelector(':scope > .lk-fold--open > .lk-fold__body');

/** @type {string[]} the entries the pressed links went to */
const went = [];
const render_ = () => {
  const s = makeSettlement();
  went.length = 0;
  return render(
    <DossierEntityContext.Provider value={{ index: buildDossierEntityIndex(s), navigateToEntity: (id) => { went.push(id); }, scope: null }}>
      <PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />
    </DossierEntityContext.Provider>,
  );
};

describe('PowerTab — the institution-support web (on THE POWERS card)', () => {
  it('shows the support list on the card with no press', () => {
    render_();
    expect(document.body.textContent).toMatch(/Institutions behind this power/i);
    expect(document.body.textContent).toContain('Grand Market');
    expect(document.querySelector('.lk-power-page details, .lk-power-page summary, .lk-power-page [aria-expanded]:not([aria-haspopup])'), 'no fold on the page (a house\'s link opens a dialog, not a fold)').toBeNull();
  });

  it('lists the supporting institutions; the caption of their kind is said by the heading alone (row 1081)', () => {
    render_();
    const card = cardOf('Merchant Guild');
    const detail = detailOf(card);
    expect(detail).toBeTruthy();
    expect(within(detail).getByText('Grand Market')).toBeTruthy();
    expect(within(detail).queryByText(SUPPORT_BASIS.aligned.merchant)).toBeNull(); // anchored: the house itself is read on this render
    // Its name is the one link to the house's own entry. RE-AIMED (LINKS 2, point B): it opened the small page of the house, and
    // said its accessible name once more as a title.
    fireEvent.click(within(detail).getByRole('link', { name: 'Go to Grand Market' }));
    expect(went).toEqual([expect.stringMatching(/grand/i)]);
  });

  it('a press on the card\'s line shuts nothing: its list stays', () => {
    render_();
    const card = cardOf('Merchant Guild');
    fireEvent.click(card.querySelector('.lk-fold__summary'));
    fireEvent.click(card.querySelector('.lk-fold__summary'));
    expect(within(detailOf(card)).getByText('Grand Market')).toBeTruthy();
  });

  it('lists a founded institution under the faction that raised it', () => {
    render_();
    const card = cardOf('The Watch');
    const detail = detailOf(card);
    expect(within(detail).getByText('City Barracks')).toBeTruthy();
    expect(within(detail).getByText(SUPPORT_BASIS.founded)).toBeTruthy();
  });
});

// ── THE BASIS IS A CAPTION, NOT A ROW (2026-09-18) ──────────────────────────
// `why` is keyed by the BACKING FACTION'S archetype, so every aligned institution
// under one power carries the same sentence. Printed per row it read as a stutter:
// a merchant power with three houses behind it said "A commercial house of this
// power" three times down the card. The phrase now captions the group.
describe('PowerTab — the support basis is said once per group', () => {
  const manyAligned = () => ({
    id: 'settlement.stutterburg',
    name: 'Stutterburg',
    powerStructure: {
      factions: [
        { faction: 'Merchant Guild', power: 70, category: 'economy', desc: 'The traders who hold the market.' },
      ],
    },
    institutions: [
      { name: 'Grand Market', priorityCategory: 'economy' },
      { name: 'Coin Hall', priorityCategory: 'economy' },
      { name: 'Wool Exchange', priorityCategory: 'economy' },
    ],
  });

  it('says no caption over a bucket holding several aligned institutions', () => {
    const s = manyAligned();
    render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);
    const card = cardOf('Merchant Guild');
    const detail = detailOf(card);

    // All three houses are listed…
    expect(within(detail).getByText('Grand Market')).toBeTruthy();
    expect(within(detail).getByText('Coin Hall')).toBeTruthy();
    expect(within(detail).getByText('Wool Exchange')).toBeTruthy();
    // …and no caption that says no more than the heading (row 1081).
    expect(within(detail).queryAllByText(SUPPORT_BASIS.aligned.merchant)).toHaveLength(0);
  });

  it('a bucket carrying both bases captions the houses this power raised, after those that need no caption', () => {
    // The Watch raised the Barracks (founded) and backs the Armoury (aligned).
    const s = {
      id: 'settlement.bothburg',
      name: 'Bothburg',
      powerStructure: {
        factions: [{ faction: 'The Watch', power: 60, category: 'military', desc: 'The guards who hold the walls.' }],
      },
      institutions: [
        { name: 'City Barracks', priorityCategory: 'military', factionSource: 'The Watch' },
        { name: 'The Armoury', priorityCategory: 'military' },
      ],
    };
    render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);
    const card = cardOf('The Watch');
    const detail = detailOf(card);

    expect(within(detail).getAllByText(SUPPORT_BASIS.founded)).toHaveLength(1);
    expect(within(detail).queryAllByText(SUPPORT_BASIS.aligned.military)).toHaveLength(0); // anchored: the raised houses' caption, the line above
    const words = detail.textContent;
    expect(words.indexOf('The Armoury')).toBeGreaterThan(-1);
    expect(words.indexOf(SUPPORT_BASIS.founded)).toBeGreaterThan(words.indexOf('The Armoury'));
    expect(words.indexOf('City Barracks')).toBeGreaterThan(words.indexOf(SUPPORT_BASIS.founded));
  });
});

// ── X-45 (the owner, 2026-11-02): every house backs a power, some back two ───────────────
describe('PowerTab — every house backs a power (X-45)', () => {
  it('a stranger with nothing of its own is listed under the seat; a split house is listed under both powers', () => {
    const s = {
      id: 'settlement.totalburg',
      name: 'Totalburg',
      powerStructure: { factions: [
        { faction: 'Town Council', power: 55, category: 'government', isGoverning: true, desc: 'The seat.' },
        { faction: 'Merchant Guild', power: 45, category: 'economy', desc: 'The traders who hold the market.' },
      ] },
      institutions: [
        { name: 'Hermit shrine' },            // not in the catalogue, no economy tag: the default
        { name: 'Docks/port facilities' },    // the catalogue: merchant 0.6, government 0.4
      ],
    };
    render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);
    const council = cardOf('Town Council');
    const councilDetail = detailOf(council);
    expect(within(councilDetail).getByText('Hermit shrine')).toBeTruthy();
    expect(within(councilDetail).getByText('Docks and wharves')).toBeTruthy();
    for (const why of [SUPPORT_BASIS.default, SUPPORT_BASIS.aligned.government]) expect(within(councilDetail).queryAllByText(why)).toHaveLength(0); // anchored: both houses are read above (row 1081)
    const guild = cardOf('Merchant Guild');
    const guildDetail = detailOf(guild);
    expect(within(guildDetail).getByText('Docks and wharves')).toBeTruthy();
    expect(within(guildDetail).queryByText('Hermit shrine')).toBeNull(); // anchored: the shrine is under the seat above
  });
});

// ── §815 — THE RULING CHAIN: power → faction → named NPC, honest absence ─────
describe('PowerTab — the §815 ruling chain ("Who runs this settlement?")', () => {
  const base = () => ({
    id: 'settlement.chainburg',
    name: 'Chainburg',
    powerStructure: {
      government: 'Town Council',
      factions: [
        { faction: 'Merchant Guild', power: 55, powerLabel: 'Dominant', category: 'economy', isGoverning: true },
        { faction: 'The Watch', power: 30, category: 'military' },
      ],
    },
    npcs: [],
  });

  it('renders all three links when a ruler-titled NPC sits in the governing faction', () => {
    const s = base();
    s.npcs = [
      { id: 'n1', name: 'Aldric Vane', role: 'Guildmaster Mayor', factionAffiliation: 'Merchant Guild' },
      { id: 'n2', name: 'Plain Member', role: 'Clerk', factionAffiliation: 'Merchant Guild' },
    ];
    render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);
    const chain = screen.getByTestId('ruling-chain');
    expect(chain.textContent).toContain('Who runs this settlement');
    expect(chain.textContent).toContain('Merchant Guild');
    expect(chain.textContent).toContain('Town Council');
    expect(screen.getByTestId('ruling-chain-npc').textContent).toBe('Aldric Vane');
    expect(screen.queryByTestId('ruling-chain-absence')).toBeNull();
  });

  it('NEVER shows a merely-senior member as the seat — the chain ends honestly at the faction', () => {
    const s = base();
    s.npcs = [{ id: 'n2', name: 'Plain Member', role: 'Senior Clerk', factionAffiliation: 'Merchant Guild', importance: 9 }];
    render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);
    expect(screen.queryByTestId('ruling-chain-npc')).toBeNull();
    const absence = screen.getByTestId('ruling-chain-absence');
    expect(absence.textContent).toBe('No one is named to the seat.');
    expect(screen.getByTestId('ruling-chain').textContent).not.toContain('Plain Member'); // anchored: the chain block and its absence line were proven present above, so the surface lives; the absent name is the never-merely-senior claim.
  });

  it('a live missing-seat stressor reads AS the stressor story — the seat stands empty; claimants circle', () => {
    const s = base();
    s.powerStructure.factions[0].modifiers = ['vacant'];
    s.powerStructure.factions.push(
      { faction: 'Claimant Bloc A', power: 18, desc: 'Legal claim.' },
      { faction: 'Claimant Bloc B', power: 15, desc: 'Popular claim.' },
    );
    // Even a ruler-titled NPC does not fill a VACANT seat — the stressor owns it.
    s.npcs = [{ id: 'n1', name: 'Old Mayor', role: 'Mayor (deposed)', factionAffiliation: 'Merchant Guild' }];
    render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);
    const absence = screen.getByTestId('ruling-chain-absence');
    // The row's label is "The seat", so the line opens on the verb (lane RULERS: it read "The seat The seat stands empty").
    expect(absence.textContent).toMatch(/^Stands empty; 2 claimants circle: Claimant Bloc A, Claimant Bloc B\./);
    // The vacancy is said once, by the seat row (lane RULERS, chair ruling b): no faction-row clause.
    expect(screen.getByTestId('ruling-chain').textContent.match(/stands (empty|vacant)/gi)).toHaveLength(1);
    expect(screen.queryByTestId('ruling-chain-npc')).toBeNull();
  });

  it('a ladder-lit world resolves the seat from the governing faction top rung (warSeatBooks convention)', () => {
    const s = base();
    s.npcLadder = {
      factions: {
        // The mirror key is ladderFactionKeyOf's own spelling: `fac.` + slug.
        'fac.merchant_guild': { rungs: [{ npcId: 'x1', name: 'Serena Copperlane', standing: 0.9 }, { npcId: 'x2', name: 'Under Clerk', standing: 0.4 }] },
      },
    };
    render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);
    expect(screen.getByTestId('ruling-chain-npc').textContent).toBe('Serena Copperlane');
  });

  // RE-KEYED BY IDENTITY (POWERS-13, the bar's HIGH row #272; P4.8 ww#639 ww#980 pf#1 pf#23): the chip prints the
  // modifier's PLAIN WORDS, and only where the town's record bears it out (display/governingModifierWords.js); the
  // stored key ('corruption-riddled', 'mage-advised') is never printed. The guard town is the row's own,
  // bar0-village-famine-rand-1 (the bar's probes' app shape): "Elder Council (significant) mage-advised" with no
  // mage and no magic house; r2r-town-1 is its twin, an arcane house standing.
  it('STOP-1 (R7): the governing faction modifier rides the power line, its one home since T2-17 cut the Governing authority box', async () => {
    const s = base();
    s.powerStructure.factions[0].modifier = 'corruption-riddled';
    s.institutions = [{ name: "Thieves' guild chapter" }];
    // POWERS-15 (REVIEW-POWERS-5 A5): the crime family is borne out by the HALL's rung, the fact its line on the same tab
    // reads ("Criminal capture: Corrupted Officials"), never by a criminal house alone
    s.powerStructure.criminalCaptureState = 'corrupted';
    render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);
    const chip = screen.getByTestId('ruling-chain-modifier');
    expect(chip.textContent).toBe('criminal sway');
    expect(screen.getByTestId('ruling-chain').textContent.split('criminal sway').length - 1, 'said once on the page').toBe(1);
    expectAbsentWithAnchor(screen.getByTestId('ruling-chain').textContent, 'corruption-riddled', 'Merchant Guild', 'the stored key is never printed');
    cleanup();
    const houseOnly = base(); // a criminal house stands and the hall is free of it: the chip is silent
    houseOnly.powerStructure.factions[0].modifier = 'corruption-riddled';
    houseOnly.institutions = [{ name: "Thieves' guild chapter" }];
    render(<PowerTab powerStructure={houseOnly.powerStructure} settlement={houseOnly} narrativeNote={null} />);
    expect(screen.getByTestId('ruling-chain').textContent, 'anchored: the chain block renders').toContain('Merchant Guild');
    expect(screen.queryByTestId('ruling-chain-modifier'), 'the hall is free of the criminals: no "criminal sway"').toBeNull();
    cleanup();
    const bare = base();
    bare.powerStructure.factions[0].modifier = 'corruption-riddled'; // no criminal house, no criminal power: not borne out
    render(<PowerTab powerStructure={bare.powerStructure} settlement={bare} narrativeNote={null} />);
    expectAbsentWithAnchor(screen.getByTestId('ruling-chain').textContent, 'corruption-riddled', 'Merchant Guild', 'an unborne modifier prints nothing');
    expect(screen.queryByTestId('ruling-chain-modifier'), 'not borne out, no chip').toBeNull(); // anchored: the chain block renders (above)
    cleanup();
    render(<PowerTab powerStructure={base().powerStructure} settlement={base()} narrativeNote={null} />);
    expect(screen.getByTestId('ruling-chain').textContent).toContain('Merchant Guild');
    expect(screen.queryByTestId('ruling-chain-modifier'), 'no modifier, no chip').toBeNull(); // anchored: the chain block renders on this render
    cleanup();
    await loadGenerationLawPayloads();
    const row = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'village', selectedStressesRandom: false, selectedStresses: ['famine'], _randomizePriorities: true }), null, { seed: 'bar0-village-famine-rand-1', customContent: {} });
    expect(governingFactionOf(row)?.modifier, 'the guard town stores the key').toBe('mage-advised');
    expect(governingModifierWordsOf(row), 'no mage, no magic house: nothing prints').toBe('');
    const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
    const twin = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: 'town' }), null, { seed: 'r2r-town-1', customContent: {} });
    expect(governingFactionOf(twin)?.modifier, 'the twin stores the key').toBe('arcane-advised');
    expect(governingModifierWordsOf(twin), 'an arcane house stands: its plain words').toBe('mage counsel');
  }, 60000);

  it('a pre-density settlement with no NPCs renders the chain as far as the data goes', () => {
    const s = base();
    render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);
    const chain = screen.getByTestId('ruling-chain');
    expect(chain.textContent).toContain('Merchant Guild');
    // Re-keyed by identity 2026-11-09 (SW-8 RENAME-POWERS C9-4, the owner's map): the same absence line, "at the power".
    expect(screen.getByTestId('ruling-chain-absence').textContent).toBe('No one is named to the seat.');
  });
});

/**
 * ⭐ UX CONSOLIDATION 2026-10-30 — THE POWER PAGE SAYS WHO GOVERNS ONCE (RULINGS-T2 T2-17..T2-19;
 * RUBRIC R2, R4, R6; RULINGS-CROSS X-4). A REAL generated town, because the desk lines this
 * describe watches are drawn from generated state. Each absence is anchored on the same render.
 */
describe('UX consolidation — Power (T2-17..T2-19)', () => {
  // Seed re-pointed power-u5-c → power-u5-t (TIPFIX, 2026-11-03): FOOD-2's base numbers
  // (a7f13fef, foodBalance.js :: grownShareOf / hinterlandShareOf) moved power-u5-c's faction
  // powers so its underworld no longer reaches equilibrium (Thieves' Guild 6 vs Guild Council 15:
  // adversarial). power-u5-t is the first power-u5-<a..z> town that keeps every premise below
  // (equilibrium capture, the faction IS the power, conflicts and tensions present) with the same
  // desk arms drawing as power-u5-c drew before (no capture reading; lens, hold, title, blocs).
  // RE-AIMED 2026-12-22 (RUN 2, a sample that moved): power-u5-t's hall is no longer at equilibrium; power-u5-fv is the first power-u5-<a..zz> town of today that
  // keeps every premise below, its seat contested (was power-u5-t).
  const town = generateSettlementPipeline({ settType: 'town', tradeRouteAccess: 'road' }, null, { seed: 'power-u5-fv', customContent: {} });
  const desk = (playerView = false) => powerStateProse(town, {
    ...(coupContenders(town) ? { contenders: coupContenders(town), riskLabel: coupRiskLabel(coupContenders(town)) } : {}),
    structuralLens: structuralLensOf(town),
    politics: politicsBlocsOf({ worldState: null, settlementId: town.id, includeGroundTruth: !playerView, includeCovert: !playerView }),
  }, { seed: String(town._seed ?? town.id ?? ''), audience: playerView ? 'player' : 'dm', tierNoun: tierNounFor(town.tier) });
  const view = (props = {}) => render(<PowerTab powerStructure={town.powerStructure} settlement={town} narrativeNote={null} {...props} />).container.textContent;

  it('T2-17: the ruling chain names the power once; no faction row, no Governing authority, no TabIntro', () => {
    const chain = rulingChainOf(town);
    expect(chain.faction.name, 'fixture premise: the faction IS the power').toBe(chain.power.name);
    const text = view({ publicDossier: true });
    const block = screen.getByTestId('ruling-chain');
    expect(block.textContent).toContain(chain.power.name);
    expect(block.textContent.split(chain.power.name).length - 1, 'the power is named once in the chain').toBe(1);
    expect(block.textContent).not.toContain('holds the governing seat'); // anchored: the power name is asserted in this block above
    expect(text).not.toContain('Governing authority'); // anchored: the chain block is on this render
  });

  // Re-keyed by identity, COHERENCE-POWERS-7 (the owner, 2026-11-13: show the ratings, never the machinery; cold list
  // REVIEW-W2A-3 MEDIUM #20 #51 #107 #169 #199 #287): THE TRIM's moved chips are gone too — no modifier prints as a
  // chip, moved or not, and the heading never prints; the score and its band stay (asserted on this render).
  it('THE TRIM (2026-11-01), then the owner\'s ratings-not-machinery (2026-11-13): no modifier is a chip and the heading never prints', () => {
    const leg = town.powerStructure.publicLegitimacy;
    const mixed = { ...town, powerStructure: { ...town.powerStructure, publicLegitimacy: { ...leg, breakdown: { prosperity: 8, safety: 0, defense: -3, food: 0 } } } };
    const a = render(<PowerTab powerStructure={mixed.powerStructure} settlement={mixed} narrativeNote={null} publicDossier />).container.textContent;
    expect(a).toContain('Public legitimacy');
    expect(document.querySelector('.lk-scale__fill')?.style.getPropertyValue('--lk-level'), 'the score, drawn as the Rating\'s measure (E-66 point 4)').toBe(`${leg.score}%`);
    expect(a).not.toContain('Breakdown'); // anchored: the score is asserted on this render
    expectAbsentWithAnchor(a, 'Prosperity +8', 'Public legitimacy', 'a modifier chip on the legitimacy block');
    expectAbsentWithAnchor(a, 'Defense -3', 'Public legitimacy', 'a modifier chip on the legitimacy block');
    expectAbsentWithAnchor(a, 'Safety 0', 'Public legitimacy', 'a modifier chip on the legitimacy block');
    expectAbsentWithAnchor(a, 'Food 0', 'Public legitimacy', 'a modifier chip on the legitimacy block');
    cleanup();
    const still = { ...town, powerStructure: { ...town.powerStructure, publicLegitimacy: { ...leg, breakdown: { prosperity: 0, safety: 0, defense: 0, food: 0 }, governanceFractured: true } } };
    const b = render(<PowerTab powerStructure={still.powerStructure} settlement={still} narrativeNote={null} publicDossier />).container.textContent;
    expect(b).toContain('Public legitimacy');
    expect(b).not.toContain('Governance fractured.'); // anchored: the label on this render (row 1099: the word beside it says it)
    expect(b).not.toContain('Breakdown'); // anchored: the label on this render
  });

  // Re-keyed by identity, COHERENCE-POWERS-7 (the owner, 2026-11-13: ratings, never the machinery): the breakdown and
  // its label left the page; the score's own label stays.
  it('T2-18, then 2026-11-13: no "Breakdown" label and no base figure; the fracture is said by the legitimacy word alone', () => {
    const text = view({ publicDossier: true });
    expect(text).toContain('Public legitimacy');
    expect(text).not.toContain('Breakdown'); // anchored: toContain('Public legitimacy') on this render
    expect(text).not.toContain('(base 50)'); // anchored: toContain('Public legitimacy') on this render
    const fractured = { ...town, powerStructure: { ...town.powerStructure, publicLegitimacy: { ...town.powerStructure.publicLegitimacy, governanceFractured: true } } };
    cleanup();
    const f = render(<PowerTab powerStructure={fractured.powerStructure} settlement={fractured} narrativeNote={null} publicDossier />).container.textContent;
    expect(f).toContain('Public legitimacy');
    expect(f).not.toContain('Governance fractured.'); // anchored: the label on this render (row 1099)
    // re-keyed by identity at W3 POW #189 (2026-11-08, the owner's style law: the crisis note says the one thing the banner does not): the unnamed claim's new words.
    expect(f).not.toContain('decisions that matter are made elsewhere'); // anchored: toContain('Public legitimacy') on this render
  });

  it('T2-18: the cut lenses do not draw (DS-POW-2 lens, legitimacy hold, governing title, dormant blocs) and the kept ones do', () => {
    const d = desk(false);
    const text = view({ publicDossier: false });
    expect(d.stabilityHeader?.sentence, 'fixture premise: the stability ladder line draws').toBeTruthy();
    // Re-keyed OWNER-WORDS-DOSSIER item 3 (2026-11-09): the hall line's row glances; the governance block is
    // one paragraph, so the ladder line no longer prints and the succession line below is the kept anchor.
    expect(text, 'the DS-POW-2 hall line still prints').not.toContain(d.stabilityHeader.sentence.slice(-40)); // anchored: the succession line on this render, next
    expect(text).toContain(d.successionRisk.sentence.slice(-40));
    for (const [lens, rung] of [['stabilityLens', d.stabilityLens], ['successionHold', d.successionHold], ['governingTitle', d.governingTitle], ['blocPresence (dormant)', d.blocPresence]]) {
      if (!rung?.sentence) continue;
      expect(text, `${lens} still draws`).not.toContain(rung.sentence.slice(-40)); // anchored: the stability and succession lines are asserted on this render above
    }
    expect(String(d.blocPresence?.provenance?.poolKey)).toMatch(/^layer DORMANT/);
    expect(text).not.toContain('Sides and combinations'); // anchored: same render as the kept lenses above
  });

  it('T2-18: the coup-risk and capture chips stand on public and yield where their sentences speak', () => {
    expect(town.powerStructure.criminalCaptureState).toBe('equilibrium');
    const pub = view({ publicDossier: true });
    expect(pub).toContain('Living with the criminals');
    expect(document.querySelector('.lk-power-seat')?.textContent, 'the public seat\'s mark says how firmly it is held (row 1098)').toMatch(/Holds the seat, (uncontested|contested|could lose it)/);
    cleanup();
    const d = desk(false);
    const dm = view({ publicDossier: false });
    expect(dm).toContain(d.successionRisk.sentence.slice(-40));
    expect(document.querySelector('.lk-power-seat')?.textContent, 'the seat\'s mark stands').toContain('Holds the seat');
    expect(document.querySelector('.lk-power-seat')?.textContent, 'the firmness beside its own sentence').not.toMatch(/Holds the seat,/); // anchored: the mark, the line above
    if (d.captureReading?.sentence) expect(dm).not.toContain('Living with the criminals'); // anchored: the succession sentence is asserted on this render
  });

  // RE-AIMED (the owner's words of 2026-12-25, "you have relationships between powers in the power page and relationships ... I would remove
  // it from relationship"): OLD neither stood here; NEW the conflicts stand here and nowhere else as a list, the tensions still on History
  it('T2-19: the active conflicts stand on the Power page, worst first, right before the ties between the powers; the current tensions do not', () => {
    expect(town.conflicts.length, 'fixture premise: the town has a conflict').toBeGreaterThan(0);
    expect(town.history.currentTensions.length, 'fixture premise: the town has tensions').toBeGreaterThan(0);
    for (const props of [{ publicDossier: true }, { playerView: true }, { publicDossier: false }]) {
      const text = view(props);
      const heads = [...document.querySelectorAll('h2.lk-sechead__text[id]')].map((h) => h.id);
      expect(heads.indexOf('power-conflicts'), 'the conflicts have a head of their own').toBeGreaterThan(-1);
      expect(heads[heads.indexOf('power-conflicts') + 1], 'the ties between the powers follow').toBe('power-web');
      expect(document.getElementById('power-conflicts')?.textContent).toBe(`Active conflicts (${town.conflicts.length})`);
      const entries = [...document.querySelectorAll('section.lk-entry.lk-power-conflict')].map((el) => el.textContent);
      expect(entries).toHaveLength(town.conflicts.length);
      for (const c of town.conflicts) expect(entries.filter((words) => words.includes(` against `) && words.includes(townPrinted(c.issue))).length, c.issue).toBeGreaterThan(0);
      const steps = entries.map((words) => ['High tension', 'Moderate tension', 'Low tension'].findIndex((step) => words.startsWith(step)));
      expect(steps, 'worst first').toEqual([...steps].sort((a, b) => a - b));
      expect(steps).not.toContain(-1); // anchored: every entry begins with its step
      expect(text).not.toMatch(/Current tensions/i); // anchored: the head of the conflicts is read above on this render
      cleanup();
    }
  });
});
