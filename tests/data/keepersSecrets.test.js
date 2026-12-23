/**
 * THE KEEPER'S SECRETS (SAMPLE CURES S13, 2026-12-23): the lines of the house's keeper and of the district's, whole and in their order. No line
 * speaks of anyone too young, and as a man may hold the office no line names its keeper a madam.
 */
import { describe, expect, it } from 'vitest';
import { TITLE_SECRETS } from '../../src/data/people/titleSecretsPresentations.js';

const secretsOf = (/** @type {keyof typeof TITLE_SECRETS} */ title) => TITLE_SECRETS[title].map((s) => [s.secret, s.stakes]);

describe('the keeper of a house and of its quarter', () => {
  it('has these secrets, in this order', () => {
    expect(secretsOf('the madam')).toEqual([
      ["Keeps a list of the house's most respected customers and what they like", 'The people on that list would pay to see it burned, and some would sooner see its keeper gone'],
      ['Has been writing down what the customers let slip, and selling it', 'If that were known, the house would close, and the customers would turn on its keeper to save themselves'],
      ['Pays someone in authority to leave the house alone and to send word before any raid', 'If the arrangement became known, both of them would fall, and the official would deny knowing the keeper'],
    ]);
    expect(secretsOf('the district madam')).toEqual([
      ['Keeps a book of every important customer and what they asked for', 'The people in that book would pay to see it burned, and some would rather see the keeper burned with it'],
      ["Has been holding the women's wages back as debts they can never pay off", "The women are close to turning on the keeper, and they know a great deal about the district's customers"],
      ["Pays a share of every house's takings to someone in authority who keeps the district open", 'If that arrangement became known, the district would close, and the person paid would deny it first'],
    ]);
  });
});
