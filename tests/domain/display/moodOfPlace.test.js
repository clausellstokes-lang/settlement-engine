/**
 * moodOfPlace.test.js: ONE PLACE KEEPS TO ONE SIDE of how loud, how full, how clean and how friendly it is (the four points of 2026-12-25,
 * docs/chair/2026-12-25/slips/STATE-place.md), at the tables and in the lines the page prints.
 */
import { describe, expect, test } from 'vitest';
import { ARRIVAL_MEMORIES, ARRIVAL_PEOPLE, ARRIVAL_SENSES, ARRIVAL_TENSIONS } from '../../../src/data/arrivalProse.js';
import { OUTSIDER_IMPRESSIONS } from '../../../src/data/dailyLife/outsiderImpressions.js';
import { churchLineShown } from '../../../src/domain/display/churchLinesElsewhere.js';
import { arrivalShown, GIVES_WAY, linesOnItsSide, NO_SIDE_LINE, OUTSIDER_SIDES, sidesClash, sidesOfPlace } from '../../../src/domain/display/moodOfPlace.js';

/** @param {unknown} v @returns {string[]} every line of an arrival table */
const lines = (v) => (typeof v === 'function' ? [String(v('Testholm'))] : typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(lines) : v && typeof v === 'object' ? ('text' in v ? lines(v.text) : Object.values(v).flatMap(lines)) : []);
const ARRIVAL = [ARRIVAL_MEMORIES, ARRIVAL_PEOPLE, ARRIVAL_SENSES, ARRIVAL_TENSIONS].flatMap(lines);
const POLITICS = 'People argue politics in the open, loudly, and seem to enjoy it.';
/** @param {string} arrivalScene @param {object} [more] @returns {any} */
const place = (arrivalScene, more = {}) => ({ name: 'Testholm', tier: 'town', config: { culture: 'latin' }, institutions: [{ name: 'Market square' }], arrivalScene, ...more });
const ordinary = OUTSIDER_IMPRESSIONS.ordinary.slice(0, 4);

describe('the sides', () => {
  test('a loud place is not the quiet one its visitors find', () => {
    const town = place(`The road is dry. ${POLITICS}`);
    expect(churchLineShown(town.arrivalScene, town)).toBe('The road is dry. People argue in the open, loudly, and seem to enjoy it.');
    expect(linesOnItsSide(ordinary, 'ordinary', town).map((l) => l.id)).toEqual(['O2', 'O3']);
    expect(linesOnItsSide(ordinary, 'ordinary', place('The road is dry.'))).toBe(ordinary);
  });
  test('where the eye meets magic nothing is ordinary, and the line without a side is said', () => {
    const town = place('So much spellwork is done here that the air prickles. People argue in the open, loudly, and seem to enjoy it.');
    expect(linesOnItsSide(ordinary, 'ordinary', town)).toEqual([NO_SIDE_LINE]);
  });
  test('people under a ruler who watches them do not shout, and another line of their own table is said', () => {
    const watched = { economicState: { safetyProfile: { safetyLabel: 'Controlled' } } };
    expect(arrivalShown(`${POLITICS} People here keep their eyes down and speak low.`, place('', watched)))
      .toBe('Two men shake hands on a bargain and then, to be sure, have it written down. People here keep their eyes down and speak low.');
    expect(arrivalShown('The market is loud with haggling long before noon.', place('', watched))).toBe('A child weaves between the stalls with a basket bigger than she is.');
  });
  test('people who walk quickly are in some hurry, a crowd at the market is no quiet street, and a city has none', () => {
    expect(linesOnItsSide(ordinary, 'ordinary', place('People walk quickly and do not stop to talk to anyone they do not know.')).map((l) => l.id)).toEqual(['O0', 'O2', 'O3']);
    expect(linesOnItsSide(ordinary, 'ordinary', place(''), 'Children are told to keep close in the crowd at the fish market and not get lost among the stalls.').map((l) => l.id)).toEqual(['O2', 'O3']);
    expect(linesOnItsSide(ordinary, 'ordinary', place('', { tier: 'metropolis' })).map((l) => l.id)).toEqual(['O2', 'O3']);
    expect(arrivalShown('Testholm is an ordinary place. People live there and work and argue and sleep. So much spellwork is done here that the air prickles.', place(''))).toMatch(/^People live in Testholm and work and argue and sleep\./);
  });
  test('no visitor finds an occupied place ordinary, nor a place quiet whose quarrel is carried on in the open', () => {
    expect(linesOnItsSide(ordinary, 'ordinary', place('', { stress: [{ type: 'occupied' }] }))).toEqual([NO_SIDE_LINE]);
    expect(linesOnItsSide(ordinary, 'ordinary', place('', { stress: [{ type: 'infiltrated' }] }))).toBe(ordinary);
    expect(linesOnItsSide(ordinary, 'ordinary', place('', { history: { currentTensions: [{ type: 'popular_uprising' }] } })).map((l) => l.id)).toEqual(['O2', 'O3']);
  });
  test('a closed door and an open one, a swept step and a foul lane', () => {
    expect(arrivalShown('Travellers are offered water before anyone asks their business. People walk quickly and do not stop to talk to anyone they do not know.', place('')))
      .toMatch(/^Two partners go over their accounts/);
    expect(arrivalShown('The lane is all hoofprints and dung, and you have to watch where you step. Doorsteps are swept, shutters are painted, and the brass on more than one door has been polished.', place('')))
      .toMatch(/A new cart stands in a yard/);
  });
  test('a line that a danger brought about stays, whatever the side', () => {
    const plague = OUTSIDER_IMPRESSIONS['threat.plague.any'].filter((l) => l.id !== 'PL3');
    expect(linesOnItsSide(plague, 'threat.plague.any', place('Travellers are offered water before anyone asks their business.'))).toBe(plague);
  });
  test('the smithy that is cold does not make the lanes quiet', () => {
    expect(arrivalShown('The lanes are quiet, and nobody is hammering today.', place(''))).toBe('Nobody is hammering today.');
  });
  test('the marks of a second congregation want one', () => {
    expect(arrivalShown('Two congregations keep to their own sides of the lane on holy days.', place(''))).toBe('Someone points out two houses whose families once fell out over the faith.');
    expect(arrivalShown('Pilgrims still come through on the old route, and buy from the stalls along the road.', place(''))).toBe('Pilgrim badges are nailed above doorways, collected over years.');
  });
});

describe('the tables', () => {
  test('each line that gives way is a line the scene can hold, and so is the one said in its place, which takes no side against it', () => {
    const now = ARRIVAL.map((l) => arrivalShown(l, place('')));
    for (const [re, sides, instead] of GIVES_WAY) {
      expect(now.some((l) => re.test(l)) || ARRIVAL.some((l) => re.test(l)), String(re)).toBe(true);
      expect(ARRIVAL, instead).toContain(instead);
      expect(GIVES_WAY.some(([other]) => other.test(instead)), instead).toBe(false);
      expect(sides.length).toBeGreaterThan(0);
    }
  });
  test('every line of the scene that speaks of noise in the open has a side', () => {
    const loud = ARRIVAL.filter((l) => /\b(?:loud|loudly|shouts?|singing|all talking)\b/.test(l) && !/fishmonger|judge it out loud/.test(l));
    expect(loud.length).toBeGreaterThan(6);
    expect(loud.filter((l) => !sidesClash(['still'], sidesOfPlace(place(l))))).toEqual([]);
  });
  test('the visitors\' sides are of lines that stand in their tables', () => {
    const ids = new Set(Object.values(OUTSIDER_IMPRESSIONS).flat().map((l) => l.id));
    expect(Object.keys(OUTSIDER_SIDES).filter((id) => !ids.has(id))).toEqual([]);
    const quiet = Object.values(OUTSIDER_IMPRESSIONS).flat().filter((l) => /\bquiet\b/.test(l.text)).map((l) => l.id);
    expect(quiet.filter((id) => !OUTSIDER_SIDES[id]?.includes('still'))).toEqual([]);
  });
});
