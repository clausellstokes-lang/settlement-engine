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
      ["Keeps a list of the house's most respected customers and what they like", 'Some of the people on it would sooner see its keeper gone'],
      ['Writes down what the customers let slip, and sells it', 'No one would come to the house again'],
      ['Pays someone in authority to leave the house alone and to send word before any raid', 'The official would deny ever knowing the keeper'],
    ]);
    expect(secretsOf('the district madam')).toEqual([
      ['Keeps a book of every important customer and what they asked for', 'None of them knows there is a book'],
      ["Holds back the women's wages against debts they can never pay off", "The women know a great deal about the district's customers"],
      ["Pays a share of every house's takings to someone in authority who keeps the district open", 'If that came out, the district would close'],
    ]);
  });
});
