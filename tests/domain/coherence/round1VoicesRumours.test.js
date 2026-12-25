/**
 * round1VoicesRumours.test.js: A RUMOUR, ITS VERDICT AND ITS TELLER, BESIDE THE CARDS THEY SPEAK OF. Births of every size as the forge's button
 * sends them, and the same after each kind of change a maker makes. What cannot stand together is found by the words a page prints and by lists of this file's own, so that nothing here leans on
 * the code it watches.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { townRumorsOf } from '../../../src/domain/rumors/townRumors.js';
import { readyRumoursOf, townRumorWordsOf } from '../../../src/domain/rumors/rumorWords.js';
import { RUMOR_LINES } from '../../../src/data/rumors/rumorLines.js';
import { coldBetween } from '../../../src/domain/rumors/powersAtOdds.js';
import { criminalKindOf } from '../../../src/domain/voices/houseFamily.js';
import { crisisHooksOf, houseInProse } from '../../../src/domain/crisis/crisisHooks.js';
import { tieBetween } from '../../../src/domain/display/powerSays.js';
import { facetValueOf } from '../../../src/components/new/tabs/magicView.js';
import { deriveMagicPosture } from '../../../src/domain/display/dossierViewModel.js';
import { birthsOfEverySize } from '../../helpers/round1Births.js';
import { CHANGES, changedInTurns } from '../../helpers/round1Changes.js';

/** @type {Array<Record<string, any>>} */
let births = [];
/** @type {Array<{ kind: string, s: Record<string, any> }>} */
let changed = [];
/** Every rumour told: { s, r, w, card } */
/** @type {Array<{ s: Record<string, any>, r: any, w: any, target: any }>} */
let told = [];
beforeAll(async () => {
  births = await birthsOfEverySize(14);
  changed = changedInTurns(births.filter((_, i) => i % 6 < 4 || i % 12 === 4));
  told = [...births, ...changed.map((x) => x.s)].flatMap((s) => {
    const words = new Map(townRumorWordsOf(s).map((w) => [w.id, w]));
    return townRumorsOf(s).filter((r) => words.has(r.id)).map((r) => ({ s, r, w: words.get(r.id), target: s.npcs.find((/** @type {any} */ n) => n.id === r.target) }));
  });
}, 120000);

const all = (/** @type {{ s: Record<string, any>, w: any }} */ x) => `${x.s._seed}: ${x.w.telling} | ${x.w.heard} | ${x.w.kind}. ${x.w.so} | ${x.w.card.name}`;
const cardOf = (/** @type {any} */ n) => `${n?.secret?.what || ''} | ${(n?.plotHooks || []).join(' | ')}`;

describe('a verdict speaks of the tale and clears nobody', () => {
  test('there is something to read', () => { expect(births.length).toBe(84); expect(changed.length).toBeGreaterThan(60); expect(new Set(changed.map((x) => x.kind)).size).toBeGreaterThan(Object.keys(CHANGES).length - 3); expect(told.length).toBeGreaterThan(350); expect(told.filter((x) => x.r.kind === 'half').length).toBeGreaterThan(60); });
  test('no half right rumour says who or what is not in it', () => {
    expect(told.filter((x) => x.r.kind === 'half' && /\bnot\b|nothing ties/.test(x.w.so)).map(all)).toEqual([]);
    expect(Object.entries(RUMOR_LINES).filter(([pool]) => pool.startsWith('so.half.')).flatMap(([, lines]) => lines).filter((l) => /\bnot\b|nothing/.test(l.text))).toEqual([]);
  });
  test('the two a half right tale has at odds are not at odds by the record', () => {
    const quarrel = (/** @type {any} */ s, /** @type {string} */ a, /** @type {string} */ b) => (s.conflicts || []).some((/** @type {any} */ c) => (c.parties || []).includes(a) && c.parties.includes(b));
    const cold = (/** @type {any} */ s, /** @type {string} */ a, /** @type {string} */ b) => s.relationships.some((/** @type {any} */ t) => /^(?:rival|enemy|political)$/.test(t.type) && [t.from, t.to].includes(a) && [t.from, t.to].includes(b));
    expect(told.filter((x) => x.r.kind === 'half' && x.r.matter === 'cold-power' && quarrel(x.s, x.r.power, x.r.otherPower)).map(all)).toEqual([]);
    expect(told.filter((x) => x.r.kind === 'half' && x.r.matter === 'cold-tie' && cold(x.s, x.r.person, x.r.wrong)).map(all)).toEqual([]);
  });
  test('a verdict its maker took from the ready ones before says what they say now; the maker\'s own words stand', () => {
    const s = structuredClone(births.find((b) => b.tier === 'town'));
    const id = townRumorsOf(s)[0].id;
    const say = (/** @type {string} */ truth) => { const t = structuredClone(s); t.dmNotes = { rumours: { edits: { [id]: { words: 'A tale of the maker\'s.', truth } }, added: [] } }; return { so: townRumorWordsOf(t).find((w) => w.id === id)?.so, kept: t.dmNotes.rumours.edits[id].truth }; };
    expect(say('Half right. Anna Bell holds the secret, not Otto Reed.')).toEqual({ so: 'Half right. The secret in this tale is Anna Bell\'s.', kept: 'Half right. Anna Bell holds the secret, not Otto Reed.' });
    expect(say('Half right. It is the fence; nothing ties the inn to the crime.').so).toBe('Half right. The crime in this tale belongs to the fence.');
    expect(say('Half right. Anna Bell is at odds with Otto Reed, not with Jan Hale.').so).toBe('Half right. The bad blood in this tale is between Anna Bell and Otto Reed.');
    expect(say('Half right. The bad blood is between the Merchants and the Artisans, not the Military.').so).toBe('Half right. The bad blood in this tale is between the Merchants and the Artisans.');
    expect(say('Anna Bell holds the secret, and Otto Reed knows it.').so).toBe('Anna Bell holds the secret, and Otto Reed knows it.');
  });
});

describe('one alone does well out of a trouble', () => {
  test('is said only where one power gains by it, in the set and among the ready ones', () => {
    const one = (/** @type {any} */ s, /** @type {string} */ type) => [].concat(s.stress || []).filter((/** @type {any} */ x) => x?.type === type).flatMap((/** @type {any} */ x) => x.cast?.stakes || []).filter((/** @type {any} */ k) => k.stake === 'gains').length;
    const alone = /^Everyone is worse off for .+ except |^If anyone has done well out of /;
    expect(told.filter((x) => alone.test(x.w.telling) && one(x.s, x.r.trouble) !== 1).map(all)).toEqual([]);
    const many = births.filter((s) => [].concat(s.stress || []).every((/** @type {any} */ x) => one(s, x?.type) !== 1));
    expect(many.flatMap((s) => readyRumoursOf(s).filter((r) => alone.test(r.words)).map((r) => `${s._seed}: ${r.words}`))).toEqual([]);
  });
});

describe('what is called false is false beside the card', () => {
  const LIKE = /** @type {Record<string, RegExp>} */ ({
    'short-weight': /false weights|scales were found|under weight|an arm short|light and keeps|weighs? (?:heavier|more)|[Ww]aters the ale|[Tt]hins the ale|full price|make the measure|Pads the books|Overcharges|as (?:pure|good steel|full measure)/,
    'night-goods': /stolen|smuggl|contraband|at night|after dark|under the counter|someone else's woods|half price from a man/i,
    'favour-bought': /[Bb]ribes?\b|someone else's work|higher place, if|lower duties|forged papers|Pays (?:an official|someone in authority)|settle a bribe|called a bribe/,
    sweetheart: /love affair|sleeping with|second family|sweetheart/,
    debt: /^Owes (?!.+'s life)|gambling debts|debts in their name/,
  });
  const falses = () => told.filter((x) => x.r.kind === 'false' && x.target);
  test('no secret, hook or hidden tie bears the tale out', () => {
    expect(falses().length).toBeGreaterThan(60);
    expect(falses().filter((x) => LIKE[x.r.matter]?.test(cardOf(x.target))).map((x) => `${all(x)} | ${cardOf(x.target)}`)).toEqual([]);
    expect(falses().filter((x) => /^(?:sweetheart|night-goods|favour-bought)$/.test(x.r.matter) && (x.target.allegiance || x.s.relationships.some((/** @type {any} */ t) => t.covert && [t.from, t.to].includes(x.target.id)))).map(all)).toEqual([]);
  });
  test('two powers with no bad blood between them have none on any page: no tie, no quarrel, and no faith that is hostile to magic', () => {
    const kind = (/** @type {any} */ x, /** @type {string} */ power) => x.s.powerStructure.factions.find((/** @type {any} */ f) => f.faction === power)?.category;
    const hostile = (/** @type {any} */ x) => { const posture = deriveMagicPosture(x.s); return posture.available && /^hostile/i.test(String(facetValueOf(x.s, posture, 'religiousAcceptance'))); };
    const cleared = told.filter((x) => x.r.kind === 'false' && x.r.matter === 'cold-power');
    expect(cleared.length).toBeGreaterThan(25);
    expect(cleared.filter((x) => tieBetween(x.s, x.r.power, x.r.otherPower) === 'rivals').map(all)).toEqual([]);
    const faithful = (/** @type {any} */ x) => [kind(x, x.r.power), kind(x, x.r.otherPower)].sort().join() === 'magic,religious';
    expect(cleared.filter((x) => faithful(x) && hostile(x)).map(all)).toEqual([]);
    // and where the faith is hostile the two are passed over whatever the draw: asked of every place where both stand
    const both = [...births, ...changed.map((x) => x.s)].filter((s) => ['religious', 'magic'].every((c) => s.powerStructure.factions.some((/** @type {any} */ f) => f.category === c)));
    const cold = both.filter((s) => hostile({ s }));
    expect(cold.length).toBeGreaterThan(5);
    for (const s of cold) {
      const [faith, arcane] = ['religious', 'magic'].map((c) => s.powerStructure.factions.find((/** @type {any} */ f) => f.category === c).faction);
      expect(coldBetween(s, faith, arcane), s._seed).toBe(true);
    }
  });
  test('a debt told of the wrong one of two is told of nobody who owes a debt too', () => {
    const owes = (/** @type {any} */ s, /** @type {string} */ id) => s.relationships.some((/** @type {any} */ t) => t.type === 'debtor_creditor' && t.from === id);
    const sides = told.filter((x) => x.r.kind === 'half' && x.r.matter === 'debt');
    expect(sides.length).toBeGreaterThan(20);
    expect(sides.filter((x) => owes(x.s, x.r.person)).map(all)).toEqual([]);
    // the person on the chip is one of the two that the verdict names
    expect(sides.filter((x) => !x.w.so.includes(x.w.card.name)).map(all)).toEqual([]);
  });
  test('nobody without scales gives short weight, and nobody without a house has a busy back door', () => {
    const noScales = /captain|commander|sergeant|priest|abb[eo]|warden|gaoler|circle-keeper|charter master|keeper of the houses?\b|stable|bath-keeper|innkeeper|midwife|magistrate|librarian|lord|lady|toll-keeper|crier|banker|sage/;
    const noDoor = /(?<!mine )captain|commander|sergeant|priest|abb[eo]|warden|gaoler|circle-keeper|magistrate|midwife|toll-keeper|crier|librarian|sage/;
    expect(falses().filter((x) => x.r.matter === 'short-weight' && (noScales.test(x.target.title) || x.target.institution?.kind !== 'house')).map((x) => `${x.target.title}: ${all(x)}`)).toEqual([]);
    expect(falses().filter((x) => x.r.matter === 'night-goods' && (noDoor.test(x.target.title) || x.target.institution?.kind !== 'house')).map((x) => `${x.target.title}: ${all(x)}`)).toEqual([]);
  });
  test('a rumour its maker wrote on stays the one it was', () => {
    // the ids of the set as it is dealt with a mark on the rumour told of the first aimed at
    const s = births.find((b) => townRumorsOf(b).some((r) => r.kind === 'false'));
    const id = townRumorsOf(/** @type {any} */ (s)).find((r) => r.kind === 'false')?.id || '';
    const t = structuredClone(/** @type {any} */ (s)); t.dmNotes = { rumours: { edits: { [id]: { words: 'The maker\'s own.' } }, added: [] } };
    expect(townRumorsOf(t).map((r) => r.id)).toEqual(townRumorsOf(/** @type {any} */ (s)).map((r) => r.id));
  });
  test('and so does one that was dealt before the other pages were asked: each of these is passed over now, and stands where its maker wrote on it', () => {
    const before = /** @type {Array<[string, string]>} */ ([
      ['v-hamlet-1', 'rumor.3.8a46606f'], ['v-hamlet-5', 'rumor.2.ff113793'], ['v-hamlet-5', 'rumor.3.469da64e'], ['v-hamlet-8', 'rumor.1.79da49ac'], ['v-hamlet-9', 'rumor.1.3db39c66'],
      ['v-hamlet-9', 'rumor.3.373665dd'], ['v-hamlet-12', 'rumor.2.b2c984d4'], ['v-town-9', 'rumor.3.abe866e0'], ['v-town-14', 'rumor.1.04fb842c'],
    ]);
    for (const [seed, id] of before) {
      const s = /** @type {any} */ (births.find((b) => b._seed === seed));
      const ids = (/** @type {any} */ rumours) => townRumorsOf({ ...s, dmNotes: { rumours } }).map((r) => r.id);
      expect(ids({ edits: {}, added: [] }), `${seed} ${id}`).not.toContain(id);
      expect(ids({ edits: { [id]: { words: 'The maker\'s own.' } }, added: [] }), `${seed} ${id}`).toContain(id);
      expect(ids({ edits: {}, removed: [id], added: [] }), `${seed} ${id}`).toContain(id);
    }
  });
});

describe('the house and the teller', () => {
  test('a rookery is a loft of unsigned messages, not a house of stolen goods', () => { expect(criminalKindOf('rookery', 'Rookery')).toBe('secrets'); });
  test('no house is named with its bracket, beside a rumour or in a crisis hook', () => {
    expect(told.filter((x) => /\(/.test(`${x.w.card.name}${x.w.heard}${x.w.telling}${x.w.so}`)).map(all)).toEqual([]);
    for (const name of ['Apothecary (established)', 'Tanner (established)', 'Bowyers & fletchers (guild)', 'Priest (resident)', 'Mint (official)', "Thieves' guild (powerful)"]) expect(houseInProse(name, births[0])).not.toMatch(/\(/);
    expect(births.flatMap((s) => [].concat(s.stress || []).flatMap((/** @type {any} */ x) => crisisHooksOf(s, x))).map((h) => JSON.stringify(h.text ?? h)).filter((h) => /\([a-z ]+\)/.test(h))).toEqual([]);
  });
  test('a teller holds a post the house has', () => {
    const met = /** @type {Array<[RegExp, RegExp]>} */ ([
      [/caretaker|bell-ringer|candle-seller/i, /church|cathedral|monaster|friary|burial|graveyard|cemetery/i], [/gravedigger/i, /burial|graveyard|cemetery/i],
      [/stallholder/i, /market|fair|trade center/i], [/\bnurse|orderly/i, /hospital|foundling|almshouse/i], [/\bstudent|\bpage\b/i, /library|academy|sage|embassy/i],
      [/serving hand/i, /\binn|tavern|caravanserai/i], [/threshing hand|sack-carrier/i, /granar|mill|baker/i],
    ]);
    expect(told.filter((x) => met.some(([who, where]) => who.test(x.w.heard) && !where.test(x.r.place?.name || ''))).map(all)).toEqual([]);
    const guarded = (/** @type {any} */ s) => s.institutions.some((/** @type {any} */ i) => /watch|garrison|militia|levy|barracks|citadel|mercenar|company|blades|warden/i.test(i.name));
    expect(told.filter((x) => /guard off duty|sentry|recruit|watch sergeant/i.test(x.w.heard) && !guarded(x.s)).map(all)).toEqual([]);
  });
});
