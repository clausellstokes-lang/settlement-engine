/**
 * THE TWELVE LAWS OF SUPPLY (SUPPLY ACCOUNT 1, unit A2). Each law armed on a small planted town that breaks it and one
 * that holds it, the lawful classes with them. The recipes are written here, standing for SUPPLY 2's rows.
 */
import { describe, it, expect } from 'vitest';
import { SUPPLY_GOODS } from '../../../src/data/supplyGoods.js';
import { supplyAccount, HOUSEHOLD_NEEDS } from '../../../src/domain/supply/supplyAccount.js';
import { supplyLaws, goodsOfListName, law1, law2, law3, law4, law5, law6, law7, law8, law9, law10, law11, law12 } from '../../../src/domain/supply/supplyLaws.js';

const R = (needs, makes, more = {}) => ({ needs, makes, doesWorkOf: [], ...more });
const G = (gives, standsInFor = []) => ({ gives, standsInFor });
const tables = (recipes, grounds = {}, households = []) => ({ recipes, goods: SUPPLY_GOODS, grounds, placeGives: {}, households });
const input = (houses, grounds = {}, road = 'open', tier = 'village') => ({
  tier, houses: houses.map((id) => ({ id, at: 'work' })), grounds: Object.entries(grounds).map(([key, state]) => ({ key, state })), place: [], road, food: 'fed',
});
const record = (imports = [], exports = [], tradeDependencies = []) => ({ economicState: { primaryImports: imports, primaryExports: exports, tradeDependencies } });
const things = (bs) => bs.map((b) => `${b.thing}${b.cls ? `|${b.cls}` : ''}`).sort();

const HUNT = { hunting_grounds: G(['raw_hides']) };
const COBBLER = { cobbler: R([['leather']], ['boots']) };
const hides = (road = 'open') => { const t = tables(COBBLER, HUNT); return { t, a: supplyAccount(input(['cobbler'], { hunting_grounds: 'sound' }, road), t) }; };

describe('a name on a list', () => {
  it('resolves whole, or with a mark of the code struck; never by a likeness', () => {
    expect(goodsOfListName('Ale (barrel)')).toEqual(['ale']);
    expect(goodsOfListName('Raw hides (transit)')).toEqual(['raw_hides']);
    expect(goodsOfListName('Raw hide')).toBe(null);
    expect(goodsOfListName('Raw hides (smuggled)')).toBe(null);
  });
});

describe('the twelve laws, each broken and held', () => {
  it('LAW 1, every need has a source: the leather the account brings in, missing from the record, breaks it; with no road the need is lawful', () => {
    const { a } = hides();
    expect(things(law1(record([], ['Raw hides']), a))).toEqual(['leather']);
    expect(law1(record(['Tanned leather'], ['Raw hides']), a)).toEqual([]);
    expect(things(law1(record(), hides('closed').a))).toEqual(['cobbler:leather|noRoad']);
  });
  it('LAW 2, every output has an end: the hide the account sells, not on the exports, breaks it; kept with no road is lawful', () => {
    expect(things(law2(record(['Tanned leather'], []), hides().a))).toEqual(['raw_hides']); // unit X: the boots, worn here, are MAY
    expect(law2(record(['Tanned leather'], ['Raw hides', 'Boots and shoes']), hides().a)).toEqual([]);
    expect(things(law2(record(), hides('closed').a))).toEqual(['raw_hides|noRoad']);
  });
  it('LAW 3, every import has a taker: salt with no taker breaks it', () => {
    expect(things(law3(record(['Tanned leather', 'Salt']), hides().a))).toEqual(['salt']);
    expect(law3(record(['Tanned leather']), hides().a)).toEqual([]);
  });
  it('LAW 4, every export has a maker: iron with no maker breaks it', () => {
    expect(things(law4(record([], ['Raw hides', 'Refined iron']), hides().a))).toEqual(['bar_iron']);
    expect(law4(record([], ['Raw hides']), hides().a)).toEqual([]);
  });
  it('LAW 5, every ground worked, sold raw or said unworked: a ground sold raw off the list breaks it; one with no road lies unworked, lawfully', () => {
    const t = tables({}, HUNT);
    const open = supplyAccount(input([], { hunting_grounds: 'sound' }), t);
    expect(things(law5(record(), open, t))).toEqual(['hunting_grounds']);
    expect(law5(record([], ['Raw hides']), open, t)).toEqual([]);
    expect(things(law5(record(), supplyAccount(input([], { hunting_grounds: 'sound' }, 'closed'), t), t))).toEqual(['hunting_grounds|groundUnworkable']);
  });
  it('LAW 6, every house has in and out or says its work takes none: a house that makes nothing and says nothing breaks it; a house with no recipe is apart', () => {
    const t = tables({ shrine: R([], []), chapel: R([], [], { ruling: 'Its work is worship and takes no supply.' }) });
    const a = supplyAccount(input(['shrine', 'chapel', 'stranger']), t);
    expect(things(law6(record(), a, t))).toEqual(['shrine', 'stranger|noRecipe']);
  });
  it('LAW 7, home first: grain imported beside the town\'s own fields breaks it', () => {
    const t = tables({}, { grain_fields: G(['grain']) }, HOUSEHOLD_NEEDS);
    const a = supplyAccount(input([], { grain_fields: 'sound' }), t);
    expect(things(law7(record(['Grain', 'Salt']), a))).toEqual(['grain']);
    expect(law7(record(['Salt']), a)).toEqual([]);
  });
  it('LAW 8, a missing middle step done abroad on both lists: hides sold, leather not bought, breaks it', () => {
    const t = tables({ ...COBBLER, tannery: R([['raw_hides']], ['leather']) }, HUNT);
    const a = supplyAccount(input(['cobbler'], { hunting_grounds: 'sound' }), t);
    expect(things(law8(record([], ['Raw hides']), a, t))).toEqual(['raw_hides>leather (tannery)']);
    expect(law8(record(['Tanned leather'], ['Raw hides']), a, t)).toEqual([]);
  });
  it('LAW 9, every reason true: a house said to hang on trade for a good it takes at home breaks it', () => {
    const t = tables({ city_walls_and_gates: R([['cut_stone', 'stone']], ['defence']) }, { stone_quarry: G(['stone']) });
    const a = supplyAccount(input(['city_walls_and_gates'], { stone_quarry: 'sound' }), t);
    const dep = (resource) => [{ institution: 'City walls and gates', resource, severity: 'vulnerable' }];
    expect(things(law9(record([], [], dep('Quarried stone')), a))).toEqual(['city_walls_and_gates:stone']);
    expect(law9(record([], [], dep('Iron + fuel')), a)).toEqual([]);
    expect(law9(record([], [], dep('Trade access')), a)).toEqual([]);
  });
  it('LAW 10, the lists whole: an import and an export the account writes, missing from the record, break it', () => {
    expect(things(law10(record(), hides().a))).toEqual(['export:raw_hides', 'import:leather']); // unit X: the boots are MAY
    expect(law10(record(['Tanned leather'], ['Raw hides', 'Boots and shoes']), hides().a)).toEqual([]);
  });
  it('LAW 11, AS NARROWED (H3): a condition never stands on a list; a service stands where the account can say why', () => {
    const t = { ...tables({ banking_houses: R([], ['finance']), caravan_masters_exchange: R([['finance']], ['commerce']), courthouse: R([], ['justice']) }), goods: { ...SUPPLY_GOODS, finance: { ...SUPPLY_GOODS.finance, reach: 'road' }, justice: { ...SUPPLY_GOODS.justice, reach: 'here' } } };
    const banker = supplyAccount(input(['banking_houses', 'courthouse']), t);
    expect(things(law11(record([], ['Financial services (letters of credit)', 'Legal services']), banker, t))).toEqual([]);
    expect(things(law11(record(['Fresh water (local oasis unavailable)'], []), banker, t))).toEqual(['Fresh water (local oasis unavailable)']);
    const closed = supplyAccount(input(['banking_houses'], {}, 'closed'), t);
    expect(things(law11(record([], ['Financial services (letters of credit)']), closed, t))).toEqual(['Financial services (letters of credit)']);
    const none = supplyAccount(input([]), t);
    expect(things(law11(record([], ['Legal services']), none, t))).toEqual(['Legal services']);
    const caravans = supplyAccount(input(['caravan_masters_exchange']), t);
    expect(things(law11(record(['Financial services'], []), caravans, t))).toEqual([]);
    expect(things(law11(record(['Financial services', 'Legal services'], []), banker, t))).toEqual(['Financial services', 'Legal services']);
    expect(things(law11(record(['Financial services'], []), none, t))).toEqual(['Financial services']);
  });
  it('LAW 12, no fact rests on a likeness of names: a name the table does not resolve breaks it', () => {
    expect(things(law12(record(['Hides, sort of'], [])))).toEqual(['Hides, sort of']);
    expect(law12(record(['Salt'], ['Ale (barrel)']))).toEqual([]);
  });
  it('LIST P (the chair, 18:01 UTC): a label of the packs on the import list names its want\'s first good, the one wanted (no breach); a label that goes is law 12\'s, refused under its own label; a stranger stays a plain breach', () => {
    expect(law12(record(['Exotic incense', 'Fine furs and pelts', 'Imported wine and spices'], []))).toEqual([]);
    expect(law12(record(['Undeclared cattle', 'Tin and lead', 'Hides, sort of'], []))).toEqual([
      { law: 12, thing: 'Undeclared cattle', cls: null, label: 'wantRefused' },
      { law: 12, thing: 'Tin and lead', cls: null, label: 'wantRefused' },
      { law: 12, thing: 'Hides, sort of', cls: null },
    ]);
    const t = tables({}, {}, []);
    const a = supplyAccount({ ...input([], {}, 'open', 'town'), factionWants: ['Imported wine and spices'] }, t);
    expect(things(law3(record(['Imported wine and spices'], []), a))).toEqual(['wine']); // the label names wine; nothing of the tables here brings it in
  });
  it('UNIT C (E-113 point 2 (d)): A NEED ON A HOUSE\'S OWN GROUND CARRIES ITS CAUSE: a spent ground is lawful under its own name; no ground at all is a breach under its own label', () => {
    const t = tables({ mine: R([], [], { wins: ['iron_deposits'], deposit: true }) }, { iron_deposits: G(['iron_ore']) });
    const spent = supplyAccount(input(['mine'], { iron_deposits: 'spent' }), t);
    expect(spent.houses.mine.needs[0].causes.map((i) => spent.causes[i].kind)).toEqual(['groundSpent']);
    expect(law1(record(), spent)).toEqual([{ law: 1, thing: 'mine:iron_deposits', cls: 'groundSpent' }]);
    const none = supplyAccount(input(['mine'], {}), t);
    expect(none.houses.mine.needs[0].causes.map((i) => none.causes[i].kind)).toEqual(['noGround']);
    expect(law1(record(), none)).toEqual([{ law: 1, thing: 'mine:iron_deposits', cls: null, label: 'noGround' }]);
    // the label rides only on a breach of no ground; every other breach keeps its shape
    expect(law1(record(), hides('closed').a)).toEqual([{ law: 1, thing: 'cobbler:leather', cls: 'noRoad' }]);
  });
  it('UNIT X (the chair\'s line of 16:11 UTC, (c)): A LISTED GOOD MADE HERE THAT THE ACCOUNT REFUSES is law 4\'s breach under its own label, `refused`; a listed MAY good sold, or a good not made here, keeps its shape', () => {
    const t = tables({ blacksmith: R([], ['tools'], { toOrder: ['arms'] }), garrison: R([['arms']], ['defence']) }, { hunting_grounds: G(['game_meat']) }, HOUSEHOLD_NEEDS);
    const ex = ['Game meat', 'Weapons and armour', 'Refined iron', 'Metal tools'];
    const a = supplyAccount({ ...input(['blacksmith', 'garrison'], { hunting_grounds: 'sound' }, 'open', 'town'), listed: ['arms', 'bar_iron', 'game_meat', 'tools'] }, t);
    expect(law4(record([], ex), a).sort((x, y) => (x.thing < y.thing ? -1 : 1))).toEqual([
      { law: 4, thing: 'arms', cls: null, label: 'refused' },
      { law: 4, thing: 'bar_iron', cls: null },
      { law: 4, thing: 'game_meat', cls: null, label: 'refused' },
    ]);
    // over, the game is MAY and sold; the road closed, nothing is refused (nothing is sold there by rule (i))
    const over = supplyAccount({ ...input(['blacksmith', 'garrison'], { hunting_grounds: 'sound' }, 'open', 'town'), food: 'over', listed: ['game_meat'] }, t);
    expect(law4(record([], ['Game meat']), over)).toEqual([]);
    const closed = supplyAccount({ ...input(['blacksmith', 'garrison'], { hunting_grounds: 'sound' }, 'closed', 'town'), listed: ['arms', 'game_meat'] }, t);
    expect(law4(record([], ['Game meat', 'Weapons and armour']), closed)).toEqual([]);
  });
  it('ALL TWELVE: a town whose record agrees with its account holds every law but the lawful states', () => {
    const { t, a } = hides();
    expect(supplyLaws(record(['Tanned leather'], ['Raw hides', 'Boots and shoes']), a, t)).toEqual([]);
    const closed = hides('closed');
    expect(supplyLaws(record(), closed.a, closed.t).every((b) => b.cls !== null)).toBe(true);
  });
});
