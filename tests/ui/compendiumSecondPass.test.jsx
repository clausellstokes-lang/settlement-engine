/**
 * @vitest-environment jsdom
 *
 * tests/ui/compendiumSecondPass.test.jsx: the cures of the second pass on the Compendium's institutions and scales (rows 1288, 1299,
 * 1301, 1303 and 1305).
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, fireEvent, within } from '@testing-library/react';
import CompendiumPanel from '../../src/components/CompendiumPanel.jsx';
import { distinctInstitutions, institutionAnchor, compendiumGlobalSearchIndex } from '../../src/components/compendium/institutionSearchEntries.js';
import { matchCompendium } from '../../src/components/compendium/compendiumSearchList.js';
import { institutionFacts } from '../../src/domain/compendium/institutionFacts.js';
import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { viabilityVerdict } from '../../src/domain/display/viabilityVerdict.js';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { linkMentions } from '../../src/domain/dossier/linkMentions.js';
import { houseNameFormsOf } from '../../src/domain/display/churchLinesElsewhere.js';
import { institutionDisplayName } from '../../src/domain/display/institutionDisplayName.js';

afterEach(cleanup);

it('Outlook holds the two words the settlement\'s Outlook page prints (row 1288)', () => {
  const outlook = CD.bandLadders.find((l) => l.concept === 'Outlook');
  expect(outlook.levels.map((v) => v.name)).toEqual([viabilityVerdict({ viable: true }).label, viabilityVerdict({ viable: false }).label]);
});

describe('the priority an institution names is one of the Forge\'s five, and the one that makes it likelier (row 1299)', () => {
  it('each named one is a priority; a Core institution and one no priority lifts name none', () => {
    const all = distinctInstitutions().map((i) => [i, institutionFacts(i).priority]);
    expect([...new Set(all.map(([, p]) => p))].sort()).toEqual(['Crime', 'Economy', 'Magic', 'Military', 'Religion', null].sort());
    expect(all.filter(([i]) => i.required).map(([, p]) => p).filter(Boolean)).toEqual([]);
    const of = (name) => all.find(([i]) => i.name === name)[1];
    expect([of("Mages' guild"), of("Thieves' guild chapter"), of('Almshouse'), of('Palisade'), of('Blacksmith')]).toEqual(['Magic', 'Crime', 'Religion', 'Military', null]);
  });
});

describe('a search on the Institutions page', () => {
  const seen = (el) => !!el && !el.closest('[data-filter-hidden]');
  const page = () => { const { container } = render(<CompendiumPanel standalone routeSection="institutions" />); return { c: container, type: (q) => fireEvent.change(container.querySelector('input.cx-search'), { target: { value: q } }) }; };
  it('says so whenever no row stands, and names the size where one is chosen (row 1301)', () => {
    const { c, type } = page();
    type('zzqx'); // 2026-12-25: "reeve" is another word for what the page prints now, and finds it
    expect(c.querySelectorAll('li[id^="inst-"]')).toHaveLength(0);
    expect(c.querySelector('p.sg-notice')?.textContent.trim()).toBe('No institution matches this search. Clear it to see the list.');
    expect(seen(c.querySelector('p.sg-notice'))).toBe(true);
    fireEvent.click(within(c.querySelector('.cx-filters')).getByRole('button', { name: 'Thorpe' }));
    type('opera house');
    expect(c.querySelector('p.sg-notice')?.textContent.trim()).toBe('No institution of this size matches the search. Choose \u201cAll sizes\u201d to look further.');
    expect(seen(c.querySelector('p.sg-notice'))).toBe(true);
    expect(seen(c.querySelector('.cx-filters')), 'the sizes stand to be chosen').toBe(true);
  });
  it('one is no plural (row 1303)', () => {
    const { c, type } = page();
    type('opera house'); // itself, and the two whose goods it uses
    expect(c.querySelector('.cx-lead').textContent).toBe('3 results');
    type('planar embassy');
    expect(c.querySelectorAll('li[id^="inst-"]')).toHaveLength(1);
    expect(c.querySelector('.cx-lead').textContent).toBe('1 result');
    expect(seen(c.querySelector('.cx-lead'))).toBe(true);
  });
});

describe('a house whose printed name changed is known by both (row 1305)', () => {
  const HOUSES = [
    ['International trade center', 'International trade centre', "Foreign merchants' exchange"], ['Cemetery network', 'Cemetery network', 'Outer cemeteries'],
    ['Hospital network', 'Hospital network', 'City hospitals'], ['Aqueduct or water system', 'Aqueduct or water system', 'Aqueduct and cisterns'],
    ['Advanced water infrastructure', 'Advanced water infrastructure', 'Great aqueducts'], ['Barge and river transport company', 'Barge and river transport company', "Bargemen's company"],
  ];
  it('found, linked and withheld under the old name and the new', () => {
    const index = buildDossierEntityIndex({ institutions: HOUSES.map(([name]) => ({ name })) });
    for (const [stored, earlier, now] of HOUSES) {
      expect(institutionDisplayName(stored)).toBe(now);
      for (const q of [earlier, now, now.replace("'", '\u2019')]) expect(matchCompendium(q, compendiumGlobalSearchIndex()).map((e) => e.id), q).toContain(institutionAnchor(stored));
      for (const written of [earlier, now]) {
        expect(linkMentions(`Ask at the ${written}.`, index).filter((s) => s.type === 'link').map((s) => s.value), written).toEqual([written]);
        expect(houseNameFormsOf({ name: stored }), written).toContain(written);
      }
    }
  });
  it('its row still answers to the earlier name in the section\'s own search', () => {
    const { container } = render(<CompendiumPanel standalone routeSection="institutions" />);
    fireEvent.change(container.querySelector('input.cx-search'), { target: { value: 'cemetery network' } });
    const row = container.querySelector(`#${institutionAnchor('Cemetery network')}`);
    expect(row?.querySelector('.cx-name').textContent).toBe('Outer cemeteries');
    expect(row.closest('[data-filter-hidden]')).toBeNull();
  });
});
