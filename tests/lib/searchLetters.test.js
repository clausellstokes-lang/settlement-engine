/** tests/lib/searchLetters.test.js: a name with accents is found by its plain letters, everywhere a person types to find one (R92). */
import { describe, expect, it } from 'vitest';
import { searchLetters } from '../../src/lib/searchLetters.js';
import { substituteWholeWord } from '../../src/lib/wholeWord.js';
import { powerNameHits, substitutePowerName } from '../../src/domain/powerNameMatch.js';
import { compareNames, orderByName } from '../../src/design/organic/lookOrder.js';
import { foldSearchText } from '../../src/domain/dossier/dossierSearch.js';
import { rankAddingRows } from '../../src/components/townPages/addingSearch.js';
import { housesFound } from '../../src/components/generate/searchWords.js';
import { matchCompendium } from '../../src/components/compendium/compendiumSearchList.js';
import { matchesQuery, sortGroupsAlphabetical } from '../../src/components/map/heraldFilter.js';
import { humanize } from '../../src/pdf/lib/format.js';
import { shareCardFilename } from '../../src/lib/shareImage.js';
import { interiorExportFilename } from '../../src/domain/interior/interiorExport.js';
import { applyLibraryFilters } from '../../src/components/library/LibraryToolbar.jsx';

/** One name of each people the maps mark, beside what a person types. */
const NAMES = [['Björn Hrólfsson', 'bjorn hrolfsson'], ['Weißermel', 'weissermel'], ['Gráinne', 'grainne'], ['Siôn', 'sion'], ['Božidar Đorđević', 'bozidar dordevic'],
  ['Khadīja al-Tamīmiyya', 'khadija al-tamimiyya'], ['Satō Shirō', 'sato shiro'], ["Hö'elün", "ho'elun"], ['Kümüsh', 'kumush'], ['Lakshmī', 'lakshmi'], ['Kọlade Ariyọ', 'kolade ariyo']];

describe('a name is found by its plain letters', () => {
  it('the word typed plain and the name as printed compare as one, in every finder', () => {
    for (const [name, typed] of NAMES) {
      expect(searchLetters(name)).toBe(typed);
      expect(foldSearchText(name)).toBe(typed);
      expect(foldSearchText(typed)).toBe(typed);
      expect(housesFound({ Economy: { [name]: { desc: '' }, Other: { desc: '' } } }, typed).matches.size).toBe(1);
      expect(rankAddingRows([{ name: 'Other' }, { name }], typed, (r) => [r.name])?.map((r) => r.name)).toEqual([name]);
      expect(matchCompendium(typed, [{ term: name, category: '' }])).toHaveLength(1);
      expect(matchesQuery({ headline: `${name} spoke.` }, typed)).toBe(true);
      expect(matchesQuery({ headline: `${name} spoke.` }, name)).toBe(true);
      expect(applyLibraryFilters([{ id: 'a', name, settlement: { name } }, { id: 'b', name: 'Other', settlement: { name: 'Other' } }], { query: typed }).map((s) => s.id)).toEqual(['a']);
    }
  });

  it('a marked letter sorts with its plain one', () => {
    expect(compareNames('Đurić', 'Duric')).toBe(0);
    expect(orderByName(['Zayn', 'Āmina', 'Ásmund', 'Egil', 'Ọba'], (n) => n)).toEqual(['Āmina', 'Ásmund', 'Egil', 'Ọba', 'Zayn']);
    expect(sortGroupsAlphabetical([{ settlementId: 'b', name: 'Bergen' }, { settlementId: 'a', name: 'Ásgard' }]).map((g) => g.name)).toEqual(['Ásgard', 'Bergen']);
  });

  it('a rename finds the name written plain, and leaves every other letter as it stands', () => {
    expect(substituteWholeWord('Ísólf met Bjorn; Björn\'s son and Björnsson.', 'Björn', 'Kári')).toBe('Ísólf met Kári; Kári\'s son and Björnsson.');
    expect(substituteWholeWord('Ísólf met Björn.', 'Bjorn', 'Kari')).toBe('Ísólf met Kari.');
    expect(substituteWholeWord('Ísólf slept.', 'Bjorn', 'Kari')).toBe('Ísólf slept.');
    expect(substituteWholeWord('Half the town fears Hálf.', 'Hálf', 'Kári')).toBe('Half the town fears Kári.');
    expect(substituteWholeWord('Rusk and Ruskovia', 'Rusk', '$&')).toBe('$& and Ruskovia');
    expect(substitutePowerName('Ísólf serves the Björn Guard. The Bjorn Guard pays.', 'The Björn Guard', 'The Watch')).toBe('Ísólf serves the Watch. The Watch pays.');
    expect(powerNameHits('the Bjorn Guard', 'Björn Guard')).toBe(true);
  });

  it("a file's name stands in plain letters, one town of each people", () => {
    for (const [name, stem] of [['Björnheim', 'bjornheim'], ['Weißermünde', 'weissermunde'], ['Dún Árann', 'dun-arann'], ['Tŷ Glas', 'ty-glas'], ['Stara Gradiška', 'stara-gradiska'], ['Bāb-al-Hayr', 'bab-al-hayr'],
      ['Yamakyō', 'yamakyo'], ['Öndörkhot', 'ondorkhot'], ['Üchköl', 'uchkol'], ['Mahānagara', 'mahanagara'], ['Ọka-pupa', 'oka-pupa'], ['Chengshan', 'chengshan']]) {
      expect(shareCardFilename(name)).toBe(`${stem}-settlementforge.png`);
      expect(interiorExportFilename(name, 'Temple', 'svg')).toBe(`${stem}-temple-interior.svg`);
    }
  });

  it('a name of one word keeps its capitals in print: no capital after a marked letter', () => {
    for (const name of ['Stíg', 'Dísa', 'Kümüsh', 'Lakshmī', 'Ọba', 'Öljeitü']) expect(humanize(name)).toBe(name);
    expect(humanize('guild_master')).toBe('Guild Master');
  });
});
