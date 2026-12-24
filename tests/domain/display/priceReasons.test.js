/**
 * priceReasons.test.js: the reason after a price (`src/domain/display/priceReasons.js`; the owner's order 130 of 2026-12-24).
 *
 * THIS FILE REDS WHEN a key a settlement can store says nothing, says another sentence, or names no crisis, ware or kind; when a key nobody
 * stores says anything; or when a kind whose price can follow the number of its institutions has no noun.
 */
import { describe, expect, it } from 'vitest';
import { CRISIS_SERVICES } from '../../../src/data/crisisServices.js';
import { CRISIS_GOODS, SERVICE_MIDDLES } from '../../../src/data/goodsTable.js';
import { SERVICE_KINDS } from '../../../src/data/serviceKinds.js';
import { crisisNamedOf } from '../../../src/domain/display/crisisStoppedRow.js';
import { KIND_NOUNS, priceReasonInPrint, priceReasonLine, wareCalledShort } from '../../../src/domain/display/priceReasons.js';
import { WARE_NAMES } from '../../../src/domain/display/wareNames.js';

const TABLE = {
  'short:bar_iron': 'Short of iron.', short: 'There is too little of it.', makers: 'Too few hands to make it.', 'much:bar_iron': 'More iron than needed.',
  much: 'More of it than needed.', outside: 'Some of it has to come from outside.', 'outside:bar_iron': 'Needs iron from outside.',
  'few:healing': 'Short of healers.', 'many:storage': 'More storage than needed.', few: 'Short of hands.', many: 'More hands than needed.', 'few:courts': 'Short of hands.',
  'want:under_siege': 'The siege raises demand.', 'want:wartime:bar_iron': 'The war raises demand for iron.', 'idle:plague_onset': 'The outbreak lowers demand.',
  'fewer:plague_onset': 'The outbreak leaves fewer hands.', 'more:mass_migration': 'Newcomers bring more hands.',
  'want:monster_pressure:arms': 'The raids raise demand for weapons and armour.', 'fewer:slave_revolt': 'The revolt leaves fewer hands.', 'more:indebted': 'The debt crisis brings more hands.',
};
const CRISES = [...new Set([...Object.keys(CRISIS_SERVICES), ...Object.keys(CRISIS_GOODS), 'mass_migration'])];

describe('the sentences', () => {
  it.each(Object.entries(TABLE))('%s: %s', (why, line) => {
    expect(priceReasonLine(why)).toBe(line);
    expect(priceReasonInPrint(why)).toBe(line.charAt(0).toLowerCase() + line.slice(1, -1));
  });

  it('a key nobody stores says nothing', () => {
    const none = [undefined, null, '', 7, 'none', 'want', 'idle', 'fewer', 'more', 'sellers:under_siege', 'short:', 'short:nothing', 'makers:grain', 'short:grain:grain', 'want:nothing', 'want:under_siege:nothing',
      'idle:famine:grain', 'few:healing:x', 'toString', 'short:toString', 'constructor:grain'];
    expect(none.map((why) => [priceReasonLine(why), priceReasonInPrint(why)]).filter(([a, b]) => a !== null || b !== null)).toEqual([]);
  });

  it('every ware reads in each sentence that takes one, and a reason tells which ware it calls short or brought in', () => {
    for (const [ware, noun] of Object.entries(WARE_NAMES)) {
      expect(['short', 'much', 'outside', 'want:famine'].map((c) => priceReasonLine(`${c}:${ware}`))).toEqual([`Short of ${noun}.`, `More ${noun} than needed.`, `Needs ${noun} from outside.`, `The famine raises demand for ${noun}.`]);
      expect([`short:${ware}`, `outside:${ware}`].map(wareCalledShort)).toEqual([noun, noun]);
    }
    expect(['short', 'outside', 'much:grain', 'few:healing', null].map(wareCalledShort)).toEqual([null, null, null, null, null]);
  });
});

describe('the crises', () => {
  it('every crisis that moves a price has a noun, and reads right in all four sentences', () => {
    expect(CRISES.length).toBeGreaterThan(12);
    for (const crisis of CRISES) {
      expect(crisisNamedOf(crisis)?.noun, crisis).toMatch(/^the [a-z ]+$/);
      const lines = ['want', 'idle', 'fewer', 'more'].map((c) => priceReasonLine(`${c}:${crisis}`));
      const plural = crisis === 'monster_pressure';
      expect(lines.slice(0, 3).every((l) => (plural ? /^The [a-z ]+ (raise|lower|leave) /.test(l) : /^The [a-z ]+ (raises|lowers|leaves) /.test(l))), lines.join(' ')).toBe(true);
      expect(lines[3]).toMatch(plural || crisis === 'mass_migration' ? / bring more hands\.$/ : / brings more hands\.$/);
    }
    expect([crisisNamedOf('calm'), crisisNamedOf(''), crisisNamedOf(undefined), crisisNamedOf('toString')]).toEqual([null, null, null, null]);
  });
});

describe('the kinds of service', () => {
  it('every kind whose price can follow the number of its institutions has a noun, and no other kind has one', () => {
    const priced = (/** @type {any} */ kind) => kind.priced && Object.values(kind.services).flat().some((/** @type {any} */ entry) => entry.priced !== false && !entry.pays);
    const counted = Object.keys(SERVICE_MIDDLES).filter((kind) => SERVICE_KINDS[kind] && priced(SERVICE_KINDS[kind]));
    expect(counted.length).toBeGreaterThan(40);
    // these three have no word of their own and say "hands"
    expect(counted.filter((kind) => !KIND_NOUNS[kind])).toEqual(['politics', 'processing', 'public_works']);
    expect(Object.keys(KIND_NOUNS).filter((kind) => !SERVICE_KINDS[kind])).toEqual([]);
  });
});
