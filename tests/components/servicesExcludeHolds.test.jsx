/** @vitest-environment jsdom */
/**
 * servicesExcludeHolds.test.jsx — TOGGLES (a) (the fifteenth chair's ruling of 2026-12-05, after the P3 trace; vetoable by the
 * owner): A SERVICE THE SERVICES PANEL EXCLUDES STAYS OUT, the panel's own key and value, in natural and forced houses.
 *
 * The panel (`ServicesTogglePanel.jsx :: cycleService`) writes `${resolveServiceCatalogKey(house)}_service_${row}` →
 * `{ allow: false, force: false, forceExclude: true }`. The generator's empty-results fallback
 * (`generators/services/institutionServices.js`) read that object as "on" and gave the row back to any house its roll left
 * with none: every one-row menu (the Dwellings' Hospitality) and every house whose other rolls failed. Both places now read
 * the toggle through one local reading, `serviceToggleOf`.
 *
 * THIS FILE REDS WHEN
 *   · (1) an excluded row prints for its house in the five named births (each prints it with no toggle, and printed it
 *     excluded, before TOGGLES (a));
 *   · (2) any of the thirty natural births (seeds svc-nat-0..29, one excluded row each, the row its own house offers) prints
 *     the excluded row, or the house leaves the roster (11 of 30 held before TOGGLES (a));
 *   · (3) any of the thirty forced houses (a require, every catalogue row of the house excluded) prints an excluded row, or the
 *     house is no longer on the roster (1 of 30 held before);
 *   · (4) the house left with no row prints an empty heading or "undefined" on the Services tab, the players' Services tab,
 *     the Institutions tab, or the PDF view model's services, or the view model keeps the row.
 * Restoring the fallback's old reading (`overrides[byName] ?? overrides[byResolved] ?? def.on`) reds (1), (2) and (3).
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { resolveServiceCatalogKey } from '../../src/generators/services/institutionServices.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { expectAbsentWithAnchor, expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
afterEach(cleanup);
beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

/** The panel's exclude, as `cycleService` writes it. */
const EXCLUDE = Object.freeze({ allow: false, force: false, forceExclude: true });
/** The panel's key for a house's row. @param {string} house @param {string} row */
const panelKey = (house, row) => `${resolveServiceCatalogKey(house)}_service_${row}`;
/** @param {string} seed @param {string} tier @param {Record<string, any>} [extra] */
const born = (seed, tier, extra = {}) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, ...extra }), null, { seed, customContent: {} });
/** The rows the record prints for a house. @param {any} town @param {string} house */
const rowsOf = (town, house) => Object.values(town.availableServices || {}).flat().filter((r) => r && (r.institution || r.institutionName) === house).map((r) => r.name);
/** @param {any} town @param {string} house */
const onRoster = (town, house) => (town.institutions || []).some((i) => i.name === house);

/** (2) The thirty natural births: (seed, tier, the house, the row it offers), as the P3 trace drew them. */
const NATURAL = [
  ["svc-nat-0", "thorp", "Dwellings (1-8)", "Hospitality"],
  ["svc-nat-1", "hamlet", "Dwellings (5-25)", "Hospitality"],
  ["svc-nat-2", "village", "Dwellings (15-100)", "Hospitality"],
  ["svc-nat-3", "town", "Inn (multiple)", "Accommodation"],
  ["svc-nat-4", "city", "Inns and taverns (district)", "Full accommodation"],
  ["svc-nat-5", "metropolis", "Inns and taverns (district)", "Full accommodation"],
  ["svc-nat-6", "thorp", "Dwellings (1-8)", "Hospitality"],
  ["svc-nat-7", "hamlet", "Dwellings (5-25)", "Hospitality"],
  ["svc-nat-8", "village", "Travelers' inn", "Accommodation"],
  ["svc-nat-9", "town", "Inn (multiple)", "Accommodation"],
  ["svc-nat-10", "city", "Inns and taverns (district)", "Full accommodation"],
  ["svc-nat-11", "metropolis", "Inns and taverns (district)", "Full accommodation"],
  ["svc-nat-12", "thorp", "Dwellings (1-8)", "Hospitality"],
  ["svc-nat-13", "hamlet", "Dwellings (5-25)", "Hospitality"],
  ["svc-nat-14", "village", "Dwellings (15-100)", "Hospitality"],
  ["svc-nat-15", "town", "Inn (multiple)", "Accommodation"],
  ["svc-nat-16", "city", "Inns and taverns (district)", "Full accommodation"],
  ["svc-nat-17", "metropolis", "Inns and taverns (district)", "Full accommodation"],
  ["svc-nat-18", "thorp", "Dwellings (1-8)", "Hospitality"],
  ["svc-nat-19", "hamlet", "Dwellings (5-25)", "Hospitality"],
  ["svc-nat-20", "village", "Dwellings (15-100)", "Hospitality"],
  ["svc-nat-21", "town", "Inn (multiple)", "Accommodation"],
  ["svc-nat-22", "city", "Inns and taverns (district)", "Full accommodation"],
  ["svc-nat-23", "metropolis", "Inns and taverns (district)", "Full accommodation"],
  ["svc-nat-24", "thorp", "Dwellings (1-8)", "Hospitality"],
  ["svc-nat-25", "hamlet", "Dwellings (5-25)", "Hospitality"],
  ["svc-nat-26", "village", "Dwellings (15-100)", "Hospitality"],
  ["svc-nat-27", "town", "Inn (multiple)", "Accommodation"],
  ["svc-nat-28", "city", "Inns and taverns (district)", "Full accommodation"],
  ["svc-nat-29", "metropolis", "Inns and taverns (district)", "Full accommodation"],
];
/** (1) Five named among them: a thorp, a hamlet and a village Dwellings, a city inn district, town svc-nat-27. */
const NAMED = ['svc-nat-0', 'svc-nat-1', 'svc-nat-2', 'svc-nat-4', 'svc-nat-27'];

/** (3) The P3 forced set: (seed, tier, category, the required house, every catalogue row of it). */
const FORCED = [
  ["forced2-p3-180", "thorp", "Religious", "Wayside shrine", ["Wayside blessing", "Traveller's prayer", "Donation accepted"]],
  ["forced2-p3-183", "thorp", "Criminal", "Outlaw shelter", ["Hideout rental", "Forged travel papers", "Underground contacts"]],
  ["forced2-p3-186", "hamlet", "Economy", "Salt works", ["Salt production", "Cured goods"]],
  ["forced2-p3-189", "hamlet", "Government", "Lord's steward", ["Estate management", "Record keeping", "Supplier contracts"]],
  ["forced2-p3-192", "hamlet", "Criminal", "Bandit affiliate", ["Protection racket", "Contraband fencing", "Road intelligence", "Safe house"]],
  ["forced2-p3-195", "village", "Economy", "Travelers' inn", ["Accommodation", "Meals", "Route information"]],
  ["forced2-p3-198", "village", "Economy", "Toll bridge", ["Crossing fee", "Cargo inspection"]],
  ["forced2-p3-201", "village", "Crafts", "Bowyer & fletcher", ["Bow crafting", "Arrow and bolt production", "Bow maintenance", "Custom orders"]],
  ["forced2-p3-204", "village", "Crafts", "Brickmaker", ["Fired brick", "Roof tiles", "Drainage pipe"]],
  ["forced2-p3-207", "village", "Religious", "Druid Circle", ["Nature magic services", "Seasonal rituals", "Wilderness guidance", "Healing (nature)", "Weather forecasting"]],
  ["forced2-p3-210", "village", "Criminal", "Underground network", ["Discreet passage", "Untaxed storage", "No-questions transport", "Safe house"]],
  ["forced2-p3-213", "town", "Economy", "Stable district", ["Horse hire", "Livery and boarding", "Horse trading", "Carriage hire"]],
  ["forced2-p3-216", "town", "Economy", "Merchant warehouses", ["Goods storage", "Inventory management"]],
  ["forced2-p3-219", "town", "Economy", "Listening post", ["Road register", "Claim weighing", "Standing question", "Traveller vouching"]],
  ["forced2-p3-222", "town", "Crafts", "Vintner", ["Table wine", "Aged wine", "Wine wholesale", "Wine appraisal"]],
  ["forced2-p3-225", "town", "Crafts", "Chandler", ["Tallow candles", "Beeswax candles", "Soap", "Rope"]],
  ["forced2-p3-228", "town", "Religious", "Small hospital", ["Wound treatment", "Fever and illness", "Midwifery"]],
  ["forced2-p3-231", "town", "Government", "Guild governance", ["Trade regulation", "Standard setting", "Member discipline"]],
  ["forced2-p3-234", "town", "Defense", "Gates (if walled)", ["Toll collection", "Entry inspection", "Curfew enforcement"]],
  ["forced2-p3-237", "town", "Magic", "Mages' guild", ["Spell services", "Arcane training", "Magic item appraisal", "Research access"]],
  ["forced2-p3-240", "town", "Criminal", "Front businesses", ["Money laundering", "Legitimate cover documents", "Goods movement"]],
  ["forced2-p3-243", "town", "Entertainment", "Gladiatorial school", ["Gladiator training", "Gladiator hire", "Combat instruction"]],
  ["forced2-p3-246", "city", "Economy", "Slave market district", ["Slave auction", "Brokerage", "Registry", "Import processing", "Skilled labor matching"]],
  ["forced2-p3-249", "city", "Crafts", "Cartographer's guild", ["Commissioned maps", "Survey expeditions", "Sea charts", "Map archive access"]],
  ["forced2-p3-252", "city", "Government", "Guild consortium", ["Inter-guild arbitration", "Joint ventures", "Political lobbying"]],
  ["forced2-p3-255", "city", "Defense", "Mercenary quarter", ["Mercenary hire", "Veteran expertise", "Equipment purchase"]],
  ["forced2-p3-258", "city", "Criminal", "Thieves' guild chapter", ["Theft coordination", "Fencing", "Safe house", "Protection"]],
  ["forced2-p3-261", "city", "Entertainment", "Gambling halls", ["Organised games", "High-stakes tables", "Tournament events"]],
  ["forced2-p3-264", "metropolis", "Religious", "Major monasteries (5-10)", ["Advanced scribing", "Rare texts", "Higher healing", "Reliquary access"]],
  ["forced2-p3-267", "metropolis", "Magic", "Academy of magic", ["Arcane instruction", "Spell research", "Magical consultation", "Library access", "Apprenticeship placement"]],
];

describe('1. the named births: the row prints with no toggle and stays out when the panel excludes it', () => {
  for (const seed of NAMED) {
    const [, tier, house, row] = /** @type {string[]} */ (NATURAL.find((n) => n[0] === seed));
    test(`${seed} ${tier}: ${house} :: ${row}`, () => {
      const town = born(seed, tier, { _servicesToggles: { [panelKey(house, row)]: EXCLUDE } });
      expectPresentThenAbsent(rowsOf(born(seed, tier), house), rowsOf(town, house), row, `${seed} ${house}`);
      expect(onRoster(town, house)).toBe(true);
    }, 120_000);
  }
});

describe('2. thirty natural births: the excluded row stays out, 30 of 30', () => {
  test('every birth', () => {
    const failures = [];
    for (const [seed, tier, house, row] of NATURAL) {
      const town = born(seed, tier, { _servicesToggles: { [panelKey(house, row)]: EXCLUDE } });
      if (rowsOf(town, house).includes(row)) failures.push(`${seed} ${tier} ${house}: "${row}" excluded yet printed`);
      if (!onRoster(town, house)) failures.push(`${seed} ${tier}: ${house} left the roster`);
    }
    expect(failures).toEqual([]);
  }, 600_000);
});

describe('3. thirty forced houses with every row excluded: the house stands and prints none of them', () => {
  test('every house', () => {
    const failures = [];
    for (const [seed, tier, cat, house, rows] of FORCED) {
      const town = born(String(seed), String(tier), {
        _institutionToggles: { [`${tier}::${cat}::${house}`]: { require: true } },
        _servicesToggles: Object.fromEntries(/** @type {string[]} */ (rows).map((r) => [`${house}_service_${r}`, EXCLUDE])),
      });
      const printed = rowsOf(town, String(house)).filter((r) => /** @type {string[]} */ (rows).includes(r));
      if (printed.length) failures.push(`${seed} ${tier} ${house}: excluded yet printed: ${printed.join(', ')}`);
      if (!onRoster(town, String(house))) failures.push(`${seed} ${tier}: ${house} left the roster`);
    }
    expect(failures).toEqual([]);
  }, 600_000);
});

describe('4. the house left with no row: no empty heading, no "undefined", on every surface', () => {
  test('thorp svc-nat-0, the Dwellings\' Hospitality excluded', async () => {
    const { ServicesTab } = await import('../../src/components/new/tabs/ServicesTab.jsx');
    const { default: InstitutionsTab } = await import('../../src/components/new/tabs/InstitutionsTab.jsx');
    const house = 'Dwellings (1-8)';
    const town = born('svc-nat-0', 'thorp', { _servicesToggles: { [panelKey(house, 'Hospitality')]: EXCLUDE } });
    expect(rowsOf(town, house)).toEqual([]);
    expect(onRoster(town, house)).toBe(true);

    // The owner's Services tab: the Lodging group (the house's only row's) is gone whole, no empty heading.
    const owner = render(<ServicesTab services={town.availableServices} settlement={town} narrativeNote={null} />).container.textContent || '';
    cleanup();
    // The players' Services tab, on the party link's page of the record.
    const party = projectShareVeil(toPublicSafe(withPublicProse(town, composePublicProse(town))), writeShareVeil({}, []));
    const players = render(<ServicesTab services={party.availableServices} settlement={party} narrativeNote={null} playerView />).container.textContent || '';
    cleanup();
    // RE-AIMED 2026-12-22 (RUN 2, 6683048c09): the group is headed "Food and drink"
    // The anchors are the page's other rows and groups, which travel the same rendering path.
    for (const text of [owner, players]) {
      expectAbsentWithAnchor(text, 'Hospitality', 'Fresh fish retail', 'the excluded row');
      expectAbsentWithAnchor(text, 'Lodging (', 'Food and drink (', 'the emptied group\'s heading'); // the tab's fold head (T-19: re-aimed at the switch from the old button's run-together count)
      expectAbsentWithAnchor(text, 'undefined', 'Fresh fish retail', 'no undefined');
    }

    // The Institutions tab: the house still prints, with no "Services" heading over nothing.
    const inst = render(<InstitutionsTab settlement={town} />).container;
    expectAbsentWithAnchor(inst.textContent || '', 'undefined', 'Dwellings', 'the Institutions tab');
    for (const node of inst.querySelectorAll('[data-testid="institution-services"]')) expect((node.textContent || '').trim()).not.toBe('Services');

    // The PDF view model: no Hospitality row, the lodging list empty (the PDF's Services section drops an empty category).
    const vm = buildViewModel({ settlement: town, dmView: true });
    const json = JSON.stringify(vm.services);
    expectAbsentWithAnchor(json, 'Hospitality', 'Fresh fish retail', 'the view model\'s rows');
    expectAbsentWithAnchor(json, 'undefined', 'Fresh fish retail', 'the view model, no undefined');
    expect(vm.services.available.lodging).toEqual([]);
  }, 300_000);
});
