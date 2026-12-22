/**
 * tests/data/basePowerNamesWords.test.js: THE SIMPLER NAMES IN A SENTENCE (the chair's ruling of 2026-12-21). A town born
 * now reads its base powers as: the name with "the" ("the Merchants", "the Military", "the Nobility", "the Manor"), but
 * "Religion" with no article; a plural name with a plural verb ("the Merchants gain", "the Mages have"), a singular name
 * with a singular one ("Religion tells people", "the Military loses most"). ONE table beside the names
 * (`data/basePowerNames.js :: BASE_POWER_WORDS`) gives each its article and number; every door that names a base power in a
 * sentence reads it. A town stored before keeps its old names, and each old name's forms print exactly as before.
 */
import { describe, expect, test } from 'vitest';
import { BASE_POWER_NEW_NAMES, BASE_POWER_RENAMES, BASE_POWER_WORDS } from '../../src/data/basePowerNames.js';
import {
  pluralPowerName, powerNameInSentence, powerNameWithArticle, powerPossessive, powerSentenceName, powerVerb, withPowerArticle, withPowerVerb,
} from '../../src/data/people/powerSentenceName.js';
import { pluralPowerName as domainPlural } from '../../src/domain/display/pluralPowerName.js';
import { powerHeadline } from '../../src/pdf/lib/headlines.js';
import { CRISIS_PAGE_COPY, stakeWordOf } from '../../src/domain/crisis/crisisPage.js';

/** name -> [inside a sentence, opening one, plural] */
const NEW = {
  Religion: ['Religion', 'Religion', false],
  Merchants: ['the Merchants', 'The Merchants', true],
  Artisans: ['the Artisans', 'The Artisans', true],
  Military: ['the Military', 'The Military', false],
  Mages: ['the Mages', 'The Mages', true],
  Nobility: ['the Nobility', 'The Nobility', false],
  Gentry: ['the Gentry', 'The Gentry', false],
  Manor: ['the Manor', 'The Manor', false],
};

/** old name -> [powerSentenceName, powerNameWithArticle, opening, plural, possessive] as they printed before the ruling */
const OLD = {
  'Religious Authorities': ['Religious Authorities', 'the Religious Authorities', 'The Religious Authorities', true, "Religious Authorities'"],
  'Merchant Guilds': ['Merchant Guilds', 'the Merchant Guilds', 'The Merchant Guilds', true, "Merchant Guilds'"],
  'Craft Guilds': ['Craft Guilds', 'the Craft Guilds', 'The Craft Guilds', true, "Craft Guilds'"],
  'Military/Guard': ['The Guard', 'the Guard', 'The Guard', false, "The Guard's"],
  'Military Party': ['Military Party', 'the Military Party', 'The Military Party', false, "Military Party's"],
  'Arcane Orders': ['Arcane Orders', 'the Arcane Orders', 'The Arcane Orders', true, "Arcane Orders'"],
  'Noble Houses': ['Noble Houses', 'the Noble Houses', 'The Noble Houses', true, "Noble Houses'"],
  'Noble Families': ['Noble Families', 'the Noble Families', 'The Noble Families', true, "Noble Families'"],
  'Landed Gentry': ['Landed Gentry', 'the Landed Gentry', 'The Landed Gentry', false, "Landed Gentry's"],
  'Manor Household': ['Manor Household', 'the Manor Household', 'The Manor Household', false, "Manor Household's"],
};

describe('the one table: each simpler name\'s article and number', () => {
  test('the table holds the eight names, and only them', () => {
    expect(Object.keys(BASE_POWER_WORDS).sort()).toEqual([...BASE_POWER_NEW_NAMES].sort());
    for (const [name, [, , plural]] of Object.entries(NEW)) {
      expect(BASE_POWER_WORDS[name], name).toEqual({ article: name !== 'Religion', plural });
    }
  });
});

describe('a town born now: each simpler name through the doors', () => {
  test.each(Object.entries(NEW))('%s: its sentence form, opening and inside, and its number', (name, [inside, opening, plural]) => {
    expect(powerNameWithArticle(name)).toBe(inside);
    expect(powerNameWithArticle(name, true)).toBe(opening);
    expect(powerNameInSentence(name)).toBe(inside);
    expect(powerNameInSentence(name, true)).toBe(opening);
    expect(pluralPowerName(name)).toBe(plural);
    expect(domainPlural(name)).toBe(plural);
    expect(pluralPowerName(inside)).toBe(plural);
    expect(powerVerb(name, 'gains', 'gain')).toBe(plural ? 'gain' : 'gains');
    expect(powerPossessive(name)).toBe(plural ? `${name}'` : `${name}'s`);
  });

  test('a held template\'s "the {name}" reads the name\'s article, and its verb the name\'s number', () => {
    expect(withPowerVerb(withPowerArticle('; the Religion controls one district, a rival controls another', 'Religion'), 'Religion', 'controls', 'control'))
      .toBe('; Religion controls one district, a rival controls another');
    expect(withPowerArticle('The Religion tells people.', 'Religion')).toBe('Religion tells people.');
    expect(withPowerVerb(withPowerArticle('; the Merchants controls one district', 'Merchants'), 'Merchants', 'controls', 'control')).toBe('; the Merchants control one district');
    expect(withPowerVerb(withPowerArticle('; the Military controls one district', 'Military'), 'Military', 'controls', 'control')).toBe('; the Military controls one district');
    // only that name moves
    expect(withPowerArticle('the Religion of the hills; the Religious Authorities', 'Religious Authorities')).toBe('the Religion of the hills; the Religious Authorities');
  });

  test('the PDF headline: "more weight lies with the Military", "The Merchants hold the seat"', () => {
    const power = (/** @type {string} */ top, /** @type {string} */ rival) => ({ factions: [{ name: top, isGoverning: true, power: 10 }, { name: rival, power: 20 }] });
    expect(powerHeadline(power('Elder Council', 'Military'))).toMatch(/^The Elder Council holds the seat, but more weight lies with the Military\b/);
    expect(powerHeadline(power('Elder Council', 'Religion'))).toMatch(/^The Elder Council holds the seat, but more weight lies with Religion\b/);
    expect(powerHeadline(power('Merchants', 'Nobility'))).toMatch(/^The Merchants hold the seat, but more weight lies with the Nobility\b/);
    expect(powerHeadline({ factions: [{ name: 'Mages', isGoverning: true, power: 10 }] })).toMatch(/^The Mages govern\b/);
  });

  test('a crisis stake row: "the Merchants gain", "the Military loses", "the Artisans are already at odds"', () => {
    const word = (/** @type {string} */ name, /** @type {any} */ stake) => CRISIS_PAGE_COPY.stake[stakeWordOf(name, stake)];
    expect(`${powerNameInSentence('Merchants', true)} ${word('Merchants', 'gains')}`).toBe('The Merchants gain');
    expect(`${powerNameInSentence('Mages', true)} ${word('Mages', 'loses')}`).toBe('The Mages lose');
    expect(`${powerNameInSentence('Military', true)} ${word('Military', 'loses')}`).toBe('The Military loses');
    expect(`${powerNameInSentence('Religion', true)} ${word('Religion', 'gains')}`).toBe('Religion gains');
    expect(word('Artisans', 'split')).toBe('are split');
    expect(word('Military', 'split')).toBe('is split');
  });
});

describe('a town stored before: every old name takes its article and its number too (row 1450)', () => {
  test('the ten old names are the closed list', () => {
    expect(Object.keys(OLD).sort()).toEqual(Object.keys(BASE_POWER_RENAMES).sort());
  });
  test.each(Object.entries(OLD))('%s: its forms', (name, [said, inside, opening, plural, possessive]) => {
    expect(powerSentenceName(name)).toBe(said);
    expect(powerNameInSentence(name)).toBe(inside); // a bare slot brings the article (row 1450)
    expect(powerNameInSentence(name, true)).toBe(opening);
    expect(powerNameWithArticle(name)).toBe(inside);
    expect(powerNameWithArticle(name, true)).toBe(opening);
    expect(pluralPowerName(name)).toBe(plural);
    expect(powerPossessive(name)).toBe(possessive);
    expect(withPowerArticle(`; the ${said} controls one district`, name)).toBe(`; the ${said} controls one district`);
  });
  test('the headline and the stake words', () => {
    const power = (/** @type {string} */ top, /** @type {string} */ rival) => ({ factions: [{ name: top, isGoverning: true, power: 10 }, { name: rival, power: 20 }] });
    expect(powerHeadline(power('Elder Council', 'Military/Guard'))).toMatch(/^The Elder Council holds the seat, but more weight lies with the Guard\b/);
    expect(powerHeadline(power('Merchant Guilds', 'Noble Houses'))).toMatch(/^The Merchant Guilds (?:hold|holds) the seat, but more weight lies with the Noble Houses\b/);
    for (const [name, [, , , plural]] of Object.entries(OLD)) {
      for (const stake of ['gains', 'loses', 'split']) expect(stakeWordOf(name, /** @type {any} */ (stake)), `${name} ${stake}`).toBe(plural ? `${stake}Many` : stake);
    }
  });
});
