/**
 * @vitest-environment jsdom
 *
 * playersCardCategoryWithheld.test.jsx — ON A PLAYERS' PAGE NO PRINTED LABEL TELLS THE CATEGORY OF A PERSON WHOSE ROLE
 * THE SAME PAGE WITHHOLDS (AR-4, the fifteenth chair's ruling of 2026-12-04; builder PAGE-CURE).
 *
 * The veil's floor keeps a card's `category`; the PRINT asks `display/cardCategoryShown.js :: cardCategoryShownOf`, so a
 * card that carries no role on the page prints no category: no archetype line under the name, no category colour on the
 * card or on the Summary's Key NPCs stripe. A card whose role the page shows keeps its category, so the owner's page
 * (every born card carries a role) reads as before.
 *
 * The page is built as the party link builds it (`lib/gallery.js`): `projectShareVeil(toPublicSafe(the saved record),
 * the default veil)`, the saved record stamped as the save stamps it.
 *
 * THE ARMS:
 *   1. RED FIRST, five births at the Create page's dials (a thorp, a city, a metropolis, a hamlet, a town) whose players'
 *      page holds a person with no role: the People tab prints no category archetype for any card.
 *   2. THE READER: a card with no role shows no category; a card with a role shows its own; the owner's cards all show
 *      theirs (every born card carries a role).
 *
 * @enforced-by this test
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { NPCsTab } from '../../src/components/new/tabs/NPCsTab.jsx';
import { NPCInlineCard } from '../../src/components/new/npcComponents.jsx';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import { factionArchetype, printedNameArchetypeOf } from '../../src/domain/factionArchetypes.js';
import { readerChipOf } from '../../src/components/new/tabs/power/PowerStrata.jsx';
import { isVeiledPower } from '../../src/domain/people/cardVeil.js';
import { BOUGHT_HALL_NAMES } from '../../src/data/boughtHallNames.js';
import { inferFactionCategory } from '../../src/generators/power/factionCategories.js';
import { enumerateDossierObjects } from '../../src/domain/dossier/dossierSearch.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { cardCategoryShownOf } from '../../src/domain/display/cardCategoryShown.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

afterEach(cleanup);
beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

/** @param {string} seed @param {string} tier */
const born = (seed, tier) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, _randomizePriorities: true }), null, { seed, customContent: {} });
/** The party link's page of a saved record. */
const partyPageOf = (owner) => projectShareVeil(toPublicSafe(withPublicProse(owner, composePublicProse(owner))), writeShareVeil({}, []));

const NAMED = Object.freeze([
  ['pagecure-create-0', 'thorp'], ['pagecure-create-4', 'city'], ['pagecure-create-5', 'metropolis'],
  ['pagecure-create-15', 'hamlet'], ['pagecure-create-17', 'town'],
]);
const ARCHETYPE_LINE = /\b(Ruler|Heir|Military|Merchant|Religious|Criminal|Arcane|Civic|Healer|Labor resource|Diplomat outsider|Dissident) archetype\b/i;

describe('1. the players\' People tab prints no category for a person whose role it withholds', () => {
  for (const [seed, tier] of NAMED) {
    it(`${seed} (${tier})`, () => {
      const page = partyPageOf(born(seed, tier));
      const withheld = (page.npcs || []).filter((c) => !c.role && typeof c.category === 'string' && c.category);
      expect(withheld.length, 'anchored: the page holds a person with no role').toBeGreaterThan(0);
      const { container } = render(<NPCsTab npcs={page.npcs} settlement={page} narrativeNote={null} publicDossier />); // the players' page
      const text = container.textContent || '';
      for (const card of withheld) expect(text.includes(String(card.name)), `anchored: ${card.name} is listed`).toBe(true);
      expect(text.match(ARCHETYPE_LINE)?.[0] ?? null).toBeNull();
    }, 60_000);
  }
});

describe('2. the reader', () => {
  it('a reader\'s page: no role, no category; a role: its own category', () => {
    expect(cardCategoryShownOf({ name: 'A', category: 'criminal' }, true)).toBeNull();
    expect(cardCategoryShownOf({ name: 'A', role: '', category: 'criminal' }, true)).toBeNull();
    expect(cardCategoryShownOf({ name: 'A', role: null, category: 'criminal' }, true)).toBeNull();
    expect(cardCategoryShownOf({ name: 'A', role: 'the house boss', category: 'criminal' }, true)).toBe('criminal');
    expect(cardCategoryShownOf(null, true)).toBeNull();
  });
  it('the owner\'s page: a card whose role is merely empty keeps its category and its archetype line', () => {
    expect(cardCategoryShownOf({ name: 'A', role: '', category: 'criminal' })).toBe('criminal');
    expect(cardCategoryShownOf({ name: 'A', category: 'criminal' })).toBe('criminal');
    const card = { id: 'npc.empty-role', name: 'Ada Vey', role: '', category: 'criminal' };
    const owner = render(<NPCInlineCard npc={card} settlement={{ npcs: [card] }} />).container.textContent || '';
    expect(owner).toContain('Criminal archetype');
    cleanup();
    const reader = render(<NPCInlineCard npc={card} settlement={{ npcs: [card] }} reader />).container.textContent || '';
    expect(reader, 'anchored: the card renders').toContain('Ada Vey');
    expect(reader).not.toContain('archetype'); // anchored: the same render prints the card's name (the line above)
  });
  it('every card the owner holds shows its own category (the owner\'s page unmoved)', () => {
    const failures = collectSeedFailures(NAMED, ([seed, tier]) => {
      const owner = born(seed, tier);
      const moved = (owner.npcs || []).filter((card) => cardCategoryShownOf(card, true) !== (card.category || null)).map((card) => card.name);
      expect(moved, seed).toEqual([]);
    });
    expectNoSeedFailures(failures, 'every owner card shows its own category');
  }, 60_000);
});

/**
 * AR-17 (the fifteenth chair's ruling of 2026-12-04): a players' card carries no sex, so where its title's pool holds no
 * sex-neutral form the gendered honorific is withheld, and the card's role row prints the card's own role word, as
 * production's players' card printed it; never the man's half.
 */
describe('AR-17 · a players\' card with no sex in hand', () => {
  const card = { id: 'npc.ar17', name: 'Asha Rao', title: 'the monarch', role: 'the monarch', category: 'noble',
    institution: { kind: 'house', key: 'Royal Court', title: 'the monarch', veiled: false } };
  const place = { name: 'Kashipur', config: { culture: 'south_asian' }, npcs: [card], institutions: [{ name: 'Royal Court' }], powerStructure: { factions: [] } };
  it('a pool with no neutral form: no gendered honorific, the role word stands', () => {
    const { container } = render(<NPCInlineCard npc={card} settlement={place} />);
    const text = container.textContent || '';
    expect(text, 'anchored: the card is rendered').toContain('Asha Rao');
    expect(text).not.toMatch(/Mahārāja|Mahārānī/); // anchored: the same render prints the card's name (the line above)
    expect(container.querySelector('[data-testid="npc-role"]')?.textContent).toBe('the monarch');
  });
  it('the owner\'s card, with the sex in hand, keeps her form', () => {
    const { container } = render(<NPCInlineCard npc={{ ...card, gender: 'female' }} settlement={place} />);
    expect(container.querySelector('[data-testid="npc-role"]')?.textContent).toBe('Mahārānī');
  });
});

/**
 * AR-4, THE POWERS (the chair's rulings (A') and (A'') of 2026-12-04): on a reader's page a power the veil classes as veiled
 * (`cardVeil.js :: isVeiledPower`) prints the chip its printed name reads (`factionArchetypes.js :: printedNameArchetypeOf`),
 * and the reader's search index carries no category word for it; every other row, and the owner's page, as before.
 * The invariances, both ways: (i) one printed name, one chip, over births; (ii) a name the bought hall's table holds reads as
 * an unveiled power of that name and its civic category reads (the category the generator's own name law gives it).
 */
describe('AR-4 · the players\' chip of a veiled power reads its printed name', () => {
  // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): the towns before are ruled in the open, or by a hidden power that carries no modifier. The family's
  // dials are by its number i: the size by i mod 7 (3 town, 4 city, 5 metropolis), the criminal slider 60 + (7i mod 41). Each new one is the lowest of its size whose
  // ruler is veiled, the first two with a modifier besides: town 17 (was 3), metropolis 117 (was 5), town 31 (was 10); city 67 holds.
  // Case (i) asks for more than three veiled rows on the readers' pages, and two of these towns carry none, so the list takes the two lowest
  // numbers whose page holds one: metropolis 5 (one) and city 11 (two).
  const CRIM = Object.freeze([
    ['pagecure-crim-17', { settType: 'town', priorityCriminal: 97 }], ['pagecure-crim-117', { settType: 'metropolis', priorityCriminal: 100 }],
    ['pagecure-crim-31', { settType: 'town', priorityCriminal: 72 }], ['pagecure-crim-67', { settType: 'city', priorityCriminal: 78 }],
    ['pagecure-crim-5', { settType: 'metropolis', priorityCriminal: 95 }], ['pagecure-crim-11', { settType: 'city', priorityCriminal: 96 }],
  ]);
  const LABEL = { government: 'Government', criminal: 'Criminal', other: 'Other' };
  // RE-AIMED 2026-12-22 (RUN 2, the law of the seat): a hidden power that holds the seat stands only under the seat law before the grid's, so these towns are born under it
  const bornAt = (seed, dials) => generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, ...dials }), _seatLawVersion: 2 }, null, { seed, customContent: {} });
  const tabText = (record, props) => {
    const { container } = render(<PowerTab powerStructure={record.powerStructure} settlement={record} narrativeNote={null} {...props} />);
    const text = container.textContent || '';
    cleanup();
    return text;
  };
  // THE SWITCH'S FORM (TABS SWITCH F 1, T-19 point 2 (c)): the rebuilt card reads the power's name, then its mark, its strength, and last its
  // kind where the name does not say it (POWER-KINDS.md): Government is never printed, so on a reader's page a veiled ruler is given no kind at all
  for (const [seed, dials] of CRIM) {
    it(`${seed} (${dials.settType}): the ruler's chip on the players' page and the owner's preview is its printed name's; the owner's page as before`, () => {
      const owner = bornAt(seed, dials);
      const page = partyPageOf(owner);
      const ruler = (page.powerStructure?.factions || []).find((f) => f.isGoverning);
      const own = (owner.powerStructure?.factions || []).find((f) => f.isGoverning);
      expect(own && isVeiledPower(own), 'anchored: the ruler is a power the veil classes as veiled').toBe(true);
      expect(isVeiledPower(ruler), 'ONE 4: on the players\' record the seat wears the reader\'s face').toBe(false);
      const chip = LABEL[printedNameArchetypeOf(ruler.faction)];
      expect(chip, 'anchored').toBe('Government');
      const headOf = (text, name = own.faction) => new RegExp(`${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} Holds the seat(?:, (?:uncontested|contested|could lose it))?(?: · (?:Dominant|Strong|Significant|Minor|Suppressed))?(?: · (Criminal|Government))?`).exec(text);
      const players = headOf(tabText(page, { publicDossier: true }), ruler.faction);
      expect(headOf(tabText(page, { publicDossier: true })), 'ONE 4: the seat\'s own name is nowhere at the head').toBeNull(); // anchored: the head stands under the face's name, the line above
      expect(players, 'the ruler\'s head').toBeTruthy();
      expect(players[1], 'no kind').toBeUndefined(); // anchored: the head itself, the line above
      const preview = headOf(tabText(owner, { playerView: true }));
      expect(preview, 'the owner\'s preview').toBeTruthy();
      expect(preview[1], 'the owner\'s preview: no kind').toBeUndefined(); // anchored: the head itself, the line above
      expect(headOf(tabText(owner, {}))?.[1], 'the owner\'s page').toBe('Criminal');
    }, 60_000);
  }
  for (const [seed, dials] of CRIM.slice(0, 2)) {
    it(`${seed} (${dials.settType}): on the players' page and the owner's preview a veiled row prints its name and nothing that classes it; the owner's page as before`, () => {
      const owner = bornAt(seed, dials);
      const ruler = (owner.powerStructure?.factions || []).find((f) => f.isGoverning);
      expect(ruler && isVeiledPower(ruler) && ruler.modifier, 'anchored: a veiled ruler that carries a modifier').toBeTruthy();
      const modifierOf = (record, props) => {
        const { container } = render(<PowerTab powerStructure={record.powerStructure} settlement={record} narrativeNote={null} {...props} />);
        const chip = container.querySelector('[data-testid="ruling-chain-modifier"]')?.textContent ?? null;
        cleanup();
        return chip;
      };
      expect(modifierOf(owner, {}), 'the owner\'s page').toBeTruthy();
      expect(modifierOf(owner, { playerView: true }), 'the owner\'s preview').toBeNull();
      expect(modifierOf(partyPageOf(owner), { publicDossier: true }), 'the players\' page').toBeNull();
    }, 60_000);
  }
  it('(i) one printed name, one chip: veiled rows read their name, every other row its own archetype', () => {
    const chips = new Map();
    const broken = [];
    let veiled = 0;
    for (const [seed, dials] of CRIM) {
      const page = partyPageOf(bornAt(seed, dials));
      for (const f of page.powerStructure?.factions || []) {
        const chip = readerChipOf(page, f.faction, factionArchetype(f), true);
        if (isVeiledPower(f)) { veiled += 1; expect(chip).toBe(printedNameArchetypeOf(f.faction)); } else expect(chip, f.faction).toBe(factionArchetype(f));
        if (chips.has(f.faction) && chips.get(f.faction) !== chip) broken.push(`${f.faction}: ${chips.get(f.faction)} / ${chip}`);
        chips.set(f.faction, chip);
        expect(readerChipOf(page, f.faction, factionArchetype(f), false), 'the owner\'s chip').toBe(factionArchetype(f));
      }
    }
    expect(veiled, 'anchored: veiled rows seen').toBeGreaterThan(3);
    expect(broken).toEqual([]);
  }, 60_000);
  it('(ii) every name of the bought hall\'s table reads as an unveiled power of that name and its civic category', () => {
    for (const { birthName } of BOUGHT_HALL_NAMES) {
      // the civic category: the generator's own name law on the name's words, not on the exact birth name (which the law reads
      // as the hall's old name): "The <name>" carries the same words and is no birth name
      expect(inferFactionCategory(birthName), 'anchored: the exact birth name reads as the hall').toBe('criminal');
      const civic = inferFactionCategory(`The ${birthName}`);
      expect(civic, birthName).toBe('government');
      const veiledRow = { faction: birthName, category: 'criminal' };
      const unveiled = { faction: birthName, category: civic, createdByEventId: 'evt.ar4' };
      expect(isVeiledPower(veiledRow)).toBe(true);
      expect(isVeiledPower(unveiled)).toBe(false);
      expect(readerChipOf({ powerStructure: { factions: [veiledRow] } }, birthName, factionArchetype(veiledRow), true), birthName)
        .toBe(readerChipOf({ powerStructure: { factions: [unveiled] } }, birthName, factionArchetype(unveiled), true));
    }
  });
  it("(A'') the players' index carries no category word for a veiled power; every other power and the owner's index keep theirs", () => {
    const owner = bornAt(...CRIM[0]);
    const page = partyPageOf(owner);
    const rows = new Map((page.powerStructure?.factions || []).map((f) => [f.faction, f]));
    const textOf = (o) => JSON.stringify(o.text || []).toLowerCase();
    const players = enumerateDossierObjects(page, { publicDossier: true }).objects.filter((o) => o.type === 'faction');
    let veiled = 0;
    for (const o of players) {
      const f = rows.get(o.raw?.faction);
      if (!f) continue;
      if (isVeiledPower(f)) { veiled += 1; expect(textOf(o), f.faction).not.toContain('criminal'); } // anchored: the owner's index of the same rows holds the word (asserted below)
      else if (f.category) expect(textOf(o), f.faction).toContain(String(f.category).toLowerCase());
    }
    expect(veiled, 'anchored').toBeGreaterThan(0);
    const dm = enumerateDossierObjects(owner, {}).objects.filter((o) => o.type === 'faction' && isVeiledPower(o.raw));
    expect(dm.some((o) => textOf(o).includes('criminal')), 'the owner\'s index keeps the word').toBe(true);
  }, 60_000);
});
