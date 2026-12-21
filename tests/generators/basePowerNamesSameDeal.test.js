/**
 * tests/generators/basePowerNamesSameDeal.test.js: THE SIMPLER NAMES DEAL THE SAME PEOPLE (POWER LAW 6; the owner ordered
 * simpler names, not other people). Over the same-seed births of the corpus, the people, the ties, the quarrels, the
 * shares, the kinds, the legitimacy and the income lines are equal to what the same seed dealt before the births wrote
 * the simpler names, but for the powers' printed names. Every draw, id and name-drawn quarrel that was keyed on a power's
 * name is keyed on its birth key (`data/basePowerNames.js :: birthKeyOf`).
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthKeyOf, takesNoArticle, withoutBarredArticles } from '../../src/data/basePowerNames.js';
import { powerNameWithArticle, powerVerb } from '../../src/data/people/powerSentenceName.js';
import { seatMintTitleFor } from '../../src/generators/people/mintTitles.js';
import { SAME_DEAL_CORPUS, sameDealOf } from '../helpers/basePowerNamesSameDeal.js';

const before = JSON.parse(readFileSync(new URL('../fixtures/base-power-names/same-deal-before.json', import.meta.url), 'utf8'));

describe('the same seed under the simpler names', () => {
  test('deals the same people, ties, quarrels, shares, kinds, legitimacy and income lines', () => {
    /** @type {Record<string, Record<string, string>>} */ const now = {};
    for (const [settType, seed, crises] of SAME_DEAL_CORPUS) {
      now[seed] = sameDealOf(generateSettlementPipeline(
        crises.length ? { settType, selectedStressesRandom: false, selectedStresses: crises } : { settType }, null, { seed, customContent: {} }));
    }
    expect(now).toEqual(before);
  });

  test('the birth key is the old name a birth of that size wrote', () => {
    expect(birthKeyOf('Military')).toBe('Military/Guard');
    expect(birthKeyOf('Nobility', 'metropolis')).toBe('Noble Houses');
    expect(birthKeyOf('Nobility', 'city')).toBe('Noble Families');
    expect(birthKeyOf('Religion')).toBe('Religious Authorities');
    expect(birthKeyOf('Noble Houses', 'city')).toBe('Noble Houses');
    expect(birthKeyOf("Thieves' Guild")).toBe("Thieves' Guild");
  });

  test('a title keeps the words it had under the old name', () => {
    expect(seatMintTitleFor('Military')).toEqual(seatMintTitleFor('Military/Guard'));
    expect(seatMintTitleFor('Religion')).toEqual(seatMintTitleFor('Religious Authorities'));
    expect(seatMintTitleFor('Nobility')).toEqual(seatMintTitleFor('Noble Families'));
  });

  test('in a sentence each takes "the", but Religion: no article and a singular verb', () => {
    for (const name of ['Nobility', 'Merchants', 'Artisans', 'Mages', 'Gentry', 'Manor', 'Military']) {
      expect(powerNameWithArticle(name)).toBe(`the ${name}`);
      expect(powerNameWithArticle(name, true)).toBe(`The ${name}`);
    }
    expect(takesNoArticle('Religion')).toBe(true);
    expect(powerNameWithArticle('Religion')).toBe('Religion');
    expect(powerNameWithArticle('Religion', true)).toBe('Religion');
    expect(powerVerb('Religion', 'wants', 'want')).toBe('wants');
    expect(withoutBarredArticles('The Religion and the Religion; the Religious Authorities')).toBe('Religion and Religion; the Religious Authorities');
  });
});
