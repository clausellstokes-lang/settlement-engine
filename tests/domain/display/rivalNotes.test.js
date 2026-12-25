/**
 * tests/domain/display/rivalNotes.test.js: a description gives up (src/domain/display/rivalNotes.js) every note on one rival that the
 * forge writes (generators/power/factionStanding.js) and no other sentence. The forge's own writer is run over rosters
 * of two powers and of all, at every gap that turns a note, with names of today and of before.
 */
import { describe, expect, test } from 'vitest';
import { RIVAL_NOTES } from '../../../src/data/powerPlaceNotes.js';
import { RIVAL_NOTE_PATTERNS, withoutRivalNotes } from '../../../src/domain/display/rivalNotes.js';
import { LADDER, RANK_STANDINGS, annotateFactionStanding } from '../../../src/generators/power/factionStanding.js';

const OWN = 'Their own words.';
const KINDS = [['Merchants', 'Merchant Guilds', 'Grand Merchant Oligarchy'], ['Artisans', 'Craft Guilds'], ['Organized Crime', "Thieves' Guild"], ['Military', 'Military/Guard'],
  ['Nobility', 'Noble Families', 'Gentry', 'Manor'], ['Religion', 'Religious Authorities'], ['Arcane', 'Arcane Orders', 'Arcane Council'], ['Feudal Stewardship', 'Feudal Appointee']];
const NAMES = KINDS.flat();
/** What the forge adds to each power's description on a roster. */
function addedOn(roster, force, seat) {
  const factions = roster.map(([faction, power, isGoverning = false]) => ({ faction, power, isGoverning, desc: OWN })).sort((a, b) => b.power - a.power);
  annotateFactionStanding(factions, force, seat);
  return factions.map((f) => f.desc);
}
const descriptions = [];
for (const a of NAMES) for (const b of NAMES) {
  if (a === b) continue;
  for (const [x, y] of [[20, 20], [20, 23], [21, 32], [20, 36], [9, 22], [8, 9], [31, 31]]) for (const rules of [null, a, b]) {
    for (const [force, seat] of [[{ body: 'garrison' }, null], [{ body: 'town watch', armed: true }, { way: 'council' }]]) {
      descriptions.push(...addedOn([[a, x, rules === a], [b, y, rules === b]], force, seat));
      descriptions.push(...addedOn([['Officials', 40, !rules], [a, x, rules === a], [b, y, rules === b], ['Commoners', 3]], force, seat));
    }
  }
}
const whole = (text) => RANK_STANDINGS.some((re) => re.exec(text)?.[0] === text);

describe('the notes on one rival', () => {
  test('what is left of a description is the power\'s own words and how near it stands to the first, nothing else', () => {
    const left = [...new Set(descriptions.map(withoutRivalNotes))].filter((text) => text !== OWN).map((text) => text.replace(`${OWN} `, ''));
    expect(left.filter((text) => !whole(text))).toEqual([]);
    expect(left.length, 'the ladder\'s lines stand').toBeGreaterThan(20);
  });
  test('the rosters turn the notes of every kind of rival, so nothing above was left unasked', () => {
    expect(descriptions.length).toBeGreaterThan(5000);
    const met = RIVAL_NOTE_PATTERNS.filter((note) => descriptions.some((text) => text.search(note) >= 0));
    expect(met.length, 'the wordings of today, beside those of older records').toBeGreaterThanOrEqual(33);
    const kinds = Object.entries(RIVAL_NOTES).filter(([, notes]) => notes.some((note) => met.some((each) => each.source.includes(new RegExp(note).source)))).map(([kind]) => kind);
    expect(kinds).toEqual(['merchant', 'craft', 'religion', 'arcane', 'military', 'steward', 'crime']);
  });
  test('a sentence between two notes stands, and the ladder is never cut', () => {
    const [first, second] = [RIVAL_NOTES.craft[1], RIVAL_NOTES.military[1]].map((note) => note.replaceAll('\\', ''));
    expect(withoutRivalNotes(`One. ${first} Two. ${second} Three.`)).toBe('One. Two. Three.');
    for (const name of ['the Merchants', 'the Merchant Guilds', 'the Noble Families']) for (const parts of Object.values(LADDER)) expect(withoutRivalNotes(parts.join(name))).toBe(parts.join(name));
  });
  test('a word that is no text comes back as it is', () => {
    for (const v of [null, undefined, 7, '']) expect(withoutRivalNotes(v)).toBe(v);
  });
});
