/**
 * tests/domain/compendium/compendiumTrueLists.test.js: A SENTENCE OF THE COMPENDIUM THAT HOLDS A FIGURE OR A LIST, HELD TO THE CODE THAT
 * DECIDES IT (COMPENDIUM TRUE, 2026-12-25): the words of a scale, the sizes, the powers of a crisis, the institutions' own lines.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kindLabelOf, directionWordOf } from '../../../src/components/new/tabs/powerView.js';
import { servicesOfInstitution } from '../../../src/components/townPages/addingSearch.js';
import { compendiumGlobalSearchIndex, distinctInstitutions } from '../../../src/components/compendium/institutionSearchEntries.js';
import { COMPENDIUM_DATA as CD } from '../../../src/domain/compendium/generated/compendiumData.generated.js';
import { institutionFacts } from '../../../src/domain/compendium/institutionFacts.js';
import { INSTITUTION_TEXTS, WORLD_TEXTS, themesLineOf } from '../../../src/domain/compendium/institutionTexts.js';
import { COMPENDIUM_INDEX } from '../../../src/domain/compendium/searchIndex.js';
import { CRISIS_NOTES, POWERS_AFTER, SHADOW_ECONOMY, TIES_OF_POWERS, TIES_OF_POWERS_AFTER } from '../../../src/domain/compendium/sectionLists.js';
import { backingRowFor } from '../../../src/data/institutionBacking.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { resolveServiceCatalogKey } from '../../../src/data/serviceCatalogKey.js';
import { DESC_VARIANT_SIBLINGS, INSTITUTION_DESC_VARIANTS } from '../../../src/data/institutionDescVariants.js';
import { BLOCS, blocNameAtBirth } from '../../../src/data/blocNames.js';
import { CRISIS_ROWS } from '../../../src/data/governmentGrid.js';
import { STRESS_POWER_FACES } from '../../../src/data/stressPowerFaces.js';
import { STRESS_TYPE_MAP } from '../../../src/data/stressTypes.js';
import { GOODS_NUMBERS } from '../../../src/data/goodsTable.js';
import { RESOURCE_DATA } from '../../../src/data/resourceData.js';
import { SAFETY_BANDS } from '../../../src/domain/display/labelBands.js';
import { STOPPED_WORD } from '../../../src/domain/display/crisisStoppedRow.js';
import { SHADOW_CAPTURE_FLOOR } from '../../../src/domain/display/shadowEconomyShown.js';
import { FOOD_ENDURANCE_LABEL } from '../../../src/domain/display/defenseDisplay.js';
import { magicAvailabilityBands, magicRiskBands, magicRoleBands } from '../../../src/domain/magicProfile.js';
import { blocLeansOn } from '../../../src/domain/seat/blocRows.js';
import { landYieldText } from '../../../src/domain/supply/crisisPrices.js';
import { institutionSizes } from '../../../src/domain/townEdit/institutionSizes.js';

const ladder = (id) => CD.bandLadders.find((l) => l.id === id);
const reading = (id, name) => [...ladder(id).levels, ...(ladder(id).after || [])].find((v) => v.name === name).reading;
const capped = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const straight = (s) => s.replace(/\u2019/g, "'");

describe('the words of a scale', () => {
  it('safety: the five levels and the nine of a crisis are every word the forge can print, and no other', () => {
    const { levels, after, afterHead } = ladder('safety');
    expect(afterHead).toBe('In a crisis');
    expect([...levels, ...after].map((v) => v.name.toLowerCase()).sort()).toEqual(SAFETY_BANDS.map((w) => w.toLowerCase()).sort());
  });
  it('magic: availability, risk and uses name their scale in its order, less what no forged settlement prints', () => {
    const run = (bands) => bands.filter((b) => b !== 'extreme').map(capped).join(', ');
    expect(reading('magic-rows', 'Availability')).toContain(`From hardest to easiest: ${run(magicAvailabilityBands().slice(1))}.`);
    expect(reading('magic-rows', 'Risk')).toContain(`From least to most: ${run(magicRiskBands().slice(1))}.`);
    expect(reading('magic-rows', 'Uses of magic')).toContain(`From least to most: ${run(magicRoleBands())}.`);
    expect(ladder('magic-rows').blurb).toBe(`${{ 5: 'Five' }[ladder('magic-rows').levels.length]} parts of a settlement’s Magic page.`);
  });
  it('the criminal structure and the ties between powers have the words of their own pages', () => {
    const source = readFileSync('src/domain/display/defenseDisplay.js', 'utf8');
    const block = source.slice(source.indexOf('const CRIM_STRUCTURE_DATA'), source.indexOf('export function deriveCriminalStructure'));
    expect([...block.matchAll(/label: '([^']+)'/g)].map((m) => m[1])).toEqual(ladder('criminal-structure').levels.map((v) => v.name));
    const kinds = ['symbiotic', 'dependent', 'subordinate', 'tense', 'competitive', 'corrupted'];
    expect(TIES_OF_POWERS.map((t) => t.label)).toEqual(kinds.map(kindLabelOf));
    expect(TIES_OF_POWERS_AFTER.map((t) => t.label.toLowerCase())).toEqual([directionWordOf('escalating')]);
  });
  it('a supply chain in a crisis carries one of the three words the crisis brings', () => {
    const words = [...new Set(Object.values(STOPPED_WORD))].map(capped);
    expect(words.sort()).toEqual(['Curtailed', 'Scarce', 'Stopped']);
    for (const word of words) expect(reading('chain-status', 'In a crisis')).toContain(word);
  });
  it('the value of a resource’s goods has the three words, and is the resource’s own', () => {
    const values = new Set([...readFileSync('src/data/resourceChains.js', 'utf8').matchAll(/exportValue: ['"]([^'"]+)['"]/g)].map((m) => m[1]));
    for (const row of Object.values(RESOURCE_DATA)) if (row.exportValue) values.add(row.exportValue);
    const named = ladder('resource-exploitation').after[0].name.replace(/ value$/, '').split(/, | and /).map((w) => w.toLowerCase());
    expect(named).toEqual(['medium', 'high', 'very high']);
    for (const value of named) expect([...values], value).toContain(value);
  });
});

describe('the figures', () => {
  it('the land: more from an abundant resource, less from a depleted one, and no figure in the words', () => {
    expect(GOODS_NUMBERS.yields.rich).toBeGreaterThan(1);
    expect(GOODS_NUMBERS.yields.spent).toBeLessThan(1);
    expect(landYieldText()).not.toMatch(/\d|half|quarter|twice/);
    expect(() => landYieldText({ rich: 1, spent: 0.5 })).toThrow();
  });
  it('the shadow economy prints from more than a tenth', () => {
    expect(SHADOW_ECONOMY[1]).toContain('more than a tenth');
    expect(SHADOW_CAPTURE_FLOOR).toBe(11);
  });
  it('food endurance stands under the name a settlement’s Defence page gives it', () => {
    expect(ladder('food-security').after.map((v) => v.name)).toEqual([FOOD_ENDURANCE_LABEL]);
  });
});

describe('the powers', () => {
  const byStress = (stress) => ({
    famine: ['Grain Holders'], indebted: ["Creditor's Representative"], mass_migration: ["Newcomers' Settlement"], slave_revolt: ['Revolt Leadership'],
    insurgency: ["People's Council", 'Reform Movement'], religious_conversion: ['New Faith Community', 'Reform Congregation'],
  }[stress]);
  const row = POWERS_AFTER.find((r) => r.label === 'Powers of a crisis').reading;

  it('a power of a crisis is told by the name a settlement gives it', () => {
    for (const stress of ['famine', 'indebted', 'mass_migration', 'slave_revolt', 'insurgency', 'religious_conversion']) {
      expect(STRESS_TYPE_MAP[stress], stress).toBeTruthy();
      for (const born of byStress(stress)) {
        expect(CRISIS_ROWS.stays, born).toContain(born);
        expect(straight(row), born).toContain(blocNameAtBirth(born, null).replace(/^The /, ''));
      }
    }
  });
  it('no power that works in secret is named anywhere in the Compendium', () => {
    const veiled = STRESS_POWER_FACES.filter((f) => f.veiled).flatMap((f) => [f.power, blocNameAtBirth(f.power, null)]);
    expect(veiled.length).toBeGreaterThan(2);
    const all = straight(JSON.stringify([CD, compendiumGlobalSearchIndex(), POWERS_AFTER]));
    for (const name of veiled) expect(all.includes(name.replace(/^The /, '')), name).toBe(false);
  });
  it('nine powers can hold the seat: every power of a crisis but the Occupiers leans on one of them', () => {
    expect(CD.powers.rows).toHaveLength(9);
    for (const born of CRISIS_ROWS.stays.filter((n) => n !== 'Occupation Authority')) {
      expect(blocLeansOn({ faction: blocNameAtBirth(born, null) }), born).toBeTruthy();
    }
    expect(blocLeansOn({ faction: 'The Grain Holders' })).toBe('merchant');
  });
  it('the smaller groups named are two the forge makes', () => {
    const names = BLOCS.map((b) => b.name || b.was);
    expect(names).toEqual(expect.arrayContaining(['The Merchant Bloc', 'The Peerage']));
  });
});

describe('the institutions', () => {
  const rows = distinctInstitutions();
  it('one with a line of its own here stands in the catalogue, at more than one size', () => {
    for (const name of Object.keys(INSTITUTION_TEXTS)) {
      expect(rows.some((i) => i.name === name), name).toBe(true);
      expect(institutionSizes(name).sizes.length, name).toBeGreaterThan(1);
    }
  });
  it('the gaming quarter: each of its three stored lines is told without compelled truth where nobody works magic', () => {
    // round 1, magic: magic that exists somewhere compels no truth here; somebody has to work it (`caster`)
    expect(Object.keys(WORLD_TEXTS)).toEqual(['Gambling district']);
    const lines = [rows.find((i) => i.name === 'Gambling district').desc, ...INSTITUTION_DESC_VARIANTS['metropolis|Entertainment|Gambling district']];
    expect(lines).toHaveLength(3);
    for (const line of lines) {
      const [told, twin] = DESC_VARIANT_SIBLINGS[line];
      expect([told.text, [...told.needs]]).toEqual([line, ['caster']]);
      expect([twin.twinOf, [...twin.excludes]]).toEqual([line, ['caster']]);
      expect(twin.text).not.toMatch(/truth|magic|spell/i);
    }
  });
  it('the Themes leave out four, and those four say so', () => {
    expect(rows.filter((i) => themesLineOf(i)).map((i) => i.name).sort()).toEqual(['Human trafficking network', 'Kidnapping ring', 'Slave market', 'Slave market district']);
  });
  it('one of no weight backs nobody; every other has its powers', () => {
    for (const inst of rows) expect(!!institutionFacts(inst).backing, inst.name).toBe((backingRowFor(inst.name)?.weight ?? 0) > 0);
    expect(institutionFacts({ name: 'Water source' }).backing).toBeNull();
  });
  it('its services are those of the key the forge resolves', () => {
    for (const inst of rows) {
      const key = resolveServiceCatalogKey(inst.name);
      const names = key ? Object.keys(INSTITUTION_SERVICES[key]) : [];
      expect(institutionFacts(inst).services ?? [], inst.name).toEqual(names);
    }
    expect(institutionFacts({ name: 'Mine' }).services).toContain('Raw extraction');
  });
  it('two are Core at one of their sizes alone; every other Core one at all of its', () => {
    const some = rows.filter((i) => { const { core } = institutionFacts(i); return core && core.length < institutionSizes(i.name).sizes.length; });
    expect(some.map((i) => [i.name, institutionFacts(i).core])).toEqual([['Weekly market', ['town']], ['Access to parish church', ['hamlet']]]);
    for (const inst of rows.filter((i) => i.required)) expect(institutionFacts(inst).core, inst.name).toEqual([...institutionSizes(inst.name).sizes]);
  });
});

describe('an address outlives the name it was made from', () => {
  // The wording pass of 2026-12-25 renamed seven turns of "When priorities combine" and ten ties between people.
  const OLD = {
    'turn-crime-fills-the-vacuum': 'Crime in charge', 'turn-crusader-synthesis': 'Faith and arms', 'turn-magic-fills-the-void': 'Mages in place of priests',
    'turn-magic-militarized': 'Mages under orders', 'turn-merchant-criminal-blur': 'Merchant crime', 'turn-secular-brutalism': 'Rule by force', 'turn-theocratic-economy': 'Temple economy',
    'tie-commercial-complicity': 'Crooked trade', 'tie-corrupt-arrangement': 'Paid to look away', 'tie-family-complication': 'Family trouble', 'tie-financial-dependence': 'Borrowed money',
    'tie-institutional-cover': 'Hidden money', 'tie-jurisdictional-tension': 'Quarrel over orders', 'tie-mutual-leverage': 'A hold on each other', 'tie-pragmatic-alliance': 'Allies out of need',
    'tie-protection-arrangement': 'Protection money', 'tie-unresolved-history': 'Old quarrel',
  };
  it('each of the seventeen opens the row of its new name', () => {
    expect(Object.keys(OLD)).toHaveLength(17);
    for (const [id, term] of Object.entries(OLD)) expect(COMPENDIUM_INDEX.filter((e) => e.id === id).map((e) => [e.term, e.tab]), id).toEqual([[term, 'power']]);
  });
});

describe('the page that adds an institution', () => {
  it('finds each by the services its entry here prints', () => {
    for (const inst of distinctInstitutions()) expect(servicesOfInstitution(inst.name), inst.name).toEqual(institutionFacts(inst).services ?? []);
    expect(servicesOfInstitution('Wayside inn')).toContain('Lodging');
    expect(servicesOfInstitution('Alehouse')).toContain('Meals and drink');
  });
});

describe('the A to Z', () => {
  it('no two lines read alike', () => {
    const seen = new Map();
    for (const e of compendiumGlobalSearchIndex()) {
      const line = `${e.term}, ${e.category}`;
      expect(seen.get(line), `${line}: ${seen.get(line)} and ${e.id}`).toBeUndefined();
      seen.set(line, e.id);
    }
  });
  it('the headings that nothing found have a line of their own', () => {
    for (const [term, tab] of [['Cultural tradition', 'arcane'], ['Gods', 'arcane'], ['Terrain', 'tiers'], ['Trade routes', 'tiers'], ['Crises', 'stress'], ['The powers', 'power']]) {
      expect(COMPENDIUM_INDEX.filter((e) => e.term === term && e.tab === tab), term).toHaveLength(1);
    }
  });
  it('while the Calamity page is hidden nothing leads there and none of its kinds is named', () => {
    const all = compendiumGlobalSearchIndex();
    expect(all.filter((e) => e.tab === 'calamity')).toEqual([]);
    const words = JSON.stringify(all);
    for (const { title } of CD.calamity.flavors) expect(words.includes(title), title).toBe(false);
  });
});

it('the siege is told for every kind of place: the road, the river and the port', () => {
  expect(Object.keys(CRISIS_NOTES)).toEqual(['under_siege']);
  for (const word of ['road', 'gate', 'river', 'port']) expect(CRISIS_NOTES.under_siege).toContain(word);
});
