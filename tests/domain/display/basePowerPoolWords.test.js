/**
 * tests/domain/display/basePowerPoolWords.test.js: THE POOLS THAT FILL A BARE POWER NAME read the simpler names' table (the
 * chair's ruling of 2026-12-21, d2's pools). A town born now names its base powers in these lines as the one table gives
 * (`data/basePowerNames.js :: BASE_POWER_WORDS`): "the Merchants" ("The Merchants" at a sentence's head) with a plural verb,
 * "the Military" with a singular one, "Religion" with no article. The two homes:
 *   - `domain/display/stateProse/generalStateProse.js`: DS-GEN-2 (the quarrel lines, "{faction} and {faction2} are at odds")
 *     and DS-REL-1's cross-settlement engagement ("{faction} of {settlement} is feuding with its rivals").
 *   - `domain/worldPulse/factionCompetition.js`: the power's moves ("X is manoeuvring", "X has the weight now", the
 *     headlines, the summaries and the reasons).
 * A town stored before (old names) prints exactly as it did.
 */
import { describe, expect, test } from 'vitest';
import { generalStateProse } from '../../../src/domain/display/stateProse/generalStateProse.js';
import { DOSSIER_STATE_PROSE_GENERAL } from '../../../src/data/dossierStateProse/general.generated.js';
import { evaluateFactionRules, pressureIndex } from '../../../src/domain/worldPulse/index.js';
import { variantByVid } from '../../helpers/drawnProse.js';

/** name -> [inside a sentence, opening one, plural] (the table's words) */
const BORN = {
  Merchants: ['the Merchants', 'The Merchants', true],
  Military: ['the Military', 'The Military', false],
  Religion: ['Religion', 'Religion', false],
  Arcane: ['the Arcane', 'The Arcane', false],
  Nobility: ['the Nobility', 'The Nobility', false],
};
/** old name -> its sentence form as it printed before (no article added, the roster's verb) */

const esc = (/** @type {string} */ s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SEEDS = Array.from({ length: 160 }, (_, i) => `pool-${i}`);

/** Every variant of a pool that names {faction}. */
function factionVariants(/** @type {string} */ block, /** @type {string} */ pool) {
  return /** @type {any} */ (DOSSIER_STATE_PROSE_GENERAL)[block].pools[pool].filter((/** @type {any} */ v) => /\{faction\}/.test(v.text));
}

/** The template as a pattern: each faction slot its expected words (its capital form where it opens a sentence, the first or a later one), every other slot any words. */
function templatePattern(/** @type {string} */ template, /** @type {Record<string, [string, string]>} */ forms) {
  const parts = template.split(/(\{\w+\})/).filter(Boolean);
  return new RegExp(parts.map((part, i) => {
    const slot = /^\{(\w+)\}$/.exec(part)?.[1];
    if (!slot) return esc(part.replace(/\.$/, ''));
    if (forms[slot]) return esc(forms[slot][i === 0 || /[.!?]\s+$/.test(parts[i - 1]) ? 1 : 0]);
    return '.+?';
  }).join(''));
}

describe('DS-GEN-2: every quarrel line names a born power as the table gives', () => {
  const POOLS = ['intensity: low', 'intensity: moderate', 'intensity: high'];
  const draw = (/** @type {string} */ a, /** @type {string} */ b, /** @type {string} */ intensity, /** @type {string} */ seed) => generalStateProse({ name: 'Thornwall' }, {
    conflicts: [{ parties: [a, b], issue: 'Military conscription of guild apprentices', stakes: 'Labor control', intensity: intensity.replace('intensity: ', '') }],
  }, { seed, audience: 'dm' }).overview.conflicts[0]?.sentence ?? null;

  for (const [a, b] of [['Merchants', 'Military'], ['Religion', 'Arcane'], ['Nobility', 'Merchants']]) {
    test(`${a} and ${b}: each line, each slot, the article and the head`, () => {
      const forms = { faction: /** @type {[string, string]} */ (BORN[a].slice(0, 2)), faction2: /** @type {[string, string]} */ (BORN[b].slice(0, 2)) };
      for (const pool of POOLS) {
        const lines = SEEDS.map((seed) => draw(a, b, pool, seed));
        expect(lines.every((line) => typeof line === 'string' && line.length > 0), pool).toBe(true);
        for (const variant of factionVariants('DS-GEN-2', pool)) {
          const pattern = templatePattern(variant.text, forms);
          expect(lines.some((line) => pattern.test(/** @type {string} */ (line))), `${pool} :: ${variant.text}`).toBe(true);
        }
        for (const line of /** @type {string[]} */ (lines)) {
          for (const name of [a, b]) {
            if (BORN[name][0] === name) expect(line, line).not.toMatch(new RegExp(`\\b[Tt]he ${name}\\b`)); // anchored: the same lines are each found a sentence, matching their variants, above
            else expect(line, line).not.toMatch(new RegExp(`(?<!\\b[Tt]he )\\b${name}\\b`)); // anchored: the same lines are each found a sentence, matching their variants, above
          }
          expect(line, line).not.toMatch(/(^|[.!?]\s+)the /); // anchored: the same lines are each found a sentence, matching their variants, above
        }
      }
    });
  }

  test('a town stored before: the old names take their article too (row 1450)', () => {
    const both = (/** @type {string} */ body) => /** @type {[string, string]} */ ([`the ${body}`, `The ${body}`]);
    const forms = { faction: both('Merchant Guilds'), faction2: both('Guard') };
    for (const pool of POOLS) {
      const lines = SEEDS.map((seed) => draw('Merchant Guilds', 'Military/Guard', pool, seed));
      for (const variant of factionVariants('DS-GEN-2', pool)) {
        const pattern = templatePattern(variant.text, forms);
        expect(lines.some((line) => pattern.test(/** @type {string} */ (line))), `${pool} :: ${variant.text}`).toBe(true);
      }
      for (const line of /** @type {string[]} */ (lines)) {
        expect(/(?<!\b[Tt]he )\b(?:Merchant Guilds|Guard)\b/.test(String(line)), String(line)).toBe(false);
      }
    }
  });
});

describe('DS-REL-1: the cross-settlement engagement line', () => {
  const draws = (/** @type {string} */ name) => SEEDS.map((seed) => generalStateProse({ name: 'Thornwall' }, {
    crossEngagements: [{ type: 'faction_engagement', partnerSettlement: 'Eastmarch', factionName: name }],
  }, { seed, audience: 'dm' }).relationships.engagements[0]?.sentence ?? '');
  // the banked sentence, with the verb turned for a plural house
  const LINE = (/** @type {string} */ who, /** @type {boolean} */ plural = false) => {
    const said = variantByVid({ leaf: 'general', blockId: 'DS-REL-1', poolKey: 'cross-settlement engagements', vid: 1, slots: { faction: who, settlement: 'Thornwall', counterpart: 'Eastmarch' } });
    return plural ? said.replace(/ is (\w+) with its /, ' are $1 with their ') : said;
  };

  test.each([
    ['Merchants', LINE('The Merchants', true)],
    ['Arcane', LINE('The Arcane')],
    ['Military', LINE('The Military')],
    ['Religion', LINE('Religion')],
    ['Merchant Guilds', LINE('The Merchant Guilds', true)],
    ['Military/Guard', LINE('The Guard')],
  ])('%s', (name, expected) => {
    const lines = draws(name);
    expect(lines.some((line) => line.includes(expected)), expected).toBe(true);
    expect(lines.filter((line) => line.includes(' of Thornwall ')).every((line) => line.includes(expected))).toBe(true);
  });
});

describe('factionCompetition: a power\'s moves name it as the table gives', () => {
  /** @param {Record<string, number>} scores */
  const pressures = (scores) => pressureIndex(Object.entries(scores).map(([kind, score]) => ({ settlementId: 'ashford', kind, score, label: kind, reasons: [kind] })));
  const HIGH = { food: 0.88, disease: 0.88, conflict: 0.88, trade: 0.88, legitimacy: 0.88, crime: 0.88 };
  const LOW_CRIME = { ...HIGH, crime: 0.1 };
  /** Every printed sentence of every candidate the named power raises, over many ticks and the moves' kinds. */
  function sentencesOf(/** @type {string} */ name, rival = 'Nobility') {
    const id = (/** @type {string} */ n) => `ashford:${n.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`;
    /** @type {string[]} */
    const out = [];
    for (const archetype of ['merchant', 'military']) {
      for (const exhaustion of [0, 0.7]) {
        for (const scores of [HIGH, LOW_CRIME]) {
          for (let tick = 3; tick < 40; tick += 1) {
            const state = (/** @type {string} */ n, /** @type {string} */ other) => ({
              factionId: id(n), settlementId: 'ashford', name: n, archetype, governmentPreference: 'merchant_charter',
              controlledInstitutions: [], suppressedInstitutions: [], lawPreferences: ['curfew'], rivals: [id(other)],
              legitimacyClaim: 0.5, riskTolerance: 0.6, momentum: 0.3, exhaustion,
            });
            const snapshot = {
              worldState: { tick: tick - 1, factionStates: { [id(name)]: state(name, rival), [id(rival)]: state(rival, name) }, proposals: [] },
              settlements: [{ id: 'ashford', name: 'Ashford', settlement: { name: 'Ashford', services: [{ id: 'granary', name: 'Public Granary' }], powerStructure: { factions: [{ faction: name, power: 76 }, { faction: rival, power: 62 }] } } }],
            };
            for (const c of evaluateFactionRules(snapshot, pressures(scores), { tick })) {
              if (c.factionId !== id(name)) continue;
              out.push(c.headline, c.appliedHeadline, c.summary, ...(c.reasons || []), ...(c.condition?.description ? [c.condition.description] : []));
            }
          }
        }
      }
    }
    return [...new Set(out.filter((s) => typeof s === 'string'))];
  }
  const ONE = /\b(is|has|was|means|stands|sees|presses|suppresses|captures|bolsters|pushes|wears|contests|acts)\b/;
  const MANY = /\b(are|have|were|mean|stand|see|press|suppress|capture|bolster|push|wear|contest|act)\b/;

  for (const [name, [inside, head, plural]] of Object.entries(BORN)) {
    test(`${name}: the article, the head, the verb and the pronoun`, () => {
      const said = sentencesOf(name);
      const kinds = ['manoeuvring', 'the weight now', 'feeding and tending', 'challenge to the government', 'institution', 'chance against', 'worn out'];
      for (const kind of kinds) expect(said.some((s) => s.includes(kind)), kind).toBe(true);
      expect(said).toContain(`${head} ${plural ? 'are' : 'is'} manoeuvring to change local power dynamics.`);
      expect(said).toContain(`${head} ${plural ? 'have' : 'has'} the weight now to push for curfew.`);
      for (const s of said) {
        if (inside === name) expect(s, s).not.toMatch(new RegExp(`\\b[Tt]he ${name}\\b`)); // anchored: the same sentences are found to hold the power's moves above
        else expect(s, s).not.toMatch(new RegExp(`(?<!\\b[Tt]he )\\b${name}\\b`)); // anchored: the same sentences are found to hold the power's moves above
        expect(s, s).not.toMatch(/^the /); // anchored: the same sentences are found to hold the power's moves above
        // the verb right after the power's name agrees with its number
        const after = new RegExp(`\\b${name}('s|')? (\\w+)`).exec(s)?.[2];
        if (after && new RegExp(`\\b${name} \\w`).test(s)) expect(after, s).not.toMatch(plural ? ONE : MANY); // anchored: the word is captured from this sentence on the line above, and the if holds only where it is there
        if (plural && s.startsWith(head)) expect(s, s).not.toMatch(/\b(its|itself)\b/); // anchored: the sentence is found to open with the power's head by the if on this line
        // a second verb of the same subject ("X has turned against them and is pressing") agrees too
        if (s.startsWith(`${head} `)) expect(s, s).not.toMatch(plural ? /\band (is|has)\b/ : /\band (are|have)\b/); // anchored: the sentence is found to open with the power's head by the if on this line
      }
    });
  }

  // the relative clause after the name ("from {name}, who want {pref}") takes the name's number
  test.each([
    ['Religion', 'Religion, who wants'],
    ['Military', 'the Military, who wants'],
    ['Merchants', 'the Merchants, who want'],
    ['Arcane', 'the Arcane, who wants'],
    ['Merchant Guilds', 'the Merchant Guilds, who want'],
    ['Military/Guard', 'the Guard, who wants'],
  ])('the challenge line: %s', (name, words) => {
    const said = sentencesOf(name, name === 'Nobility' ? 'Merchants' : 'Nobility');
    expect(said).toContain(`Ashford's rulers face a challenge from ${words} merchant charter.`);
  });

  test('a town stored before: the old names take their article and their number too (row 1450)', () => {
    const guilds = sentencesOf('Merchant Guilds', 'Noble Families');
    expect(guilds).toContain('The Merchant Guilds are manoeuvring to change local power dynamics.');
    expect(guilds).toContain('The Merchant Guilds have the weight now to push for curfew.');
    expect(guilds).toContain('The Merchant Guilds are pressing a challenge to the government');
    expect(guilds).toContain('The Merchant Guilds are feeding and tending people through the hard times, and they will remember who helped.');
    expect(guilds).toContain("The Merchant Guilds' people are worn out from campaigning and handing out aid.");
    expect(guilds.filter((s) => /(?<!\b[Tt]he )\bMerchant Guilds\b/.test(s))).toEqual([]);
    const guard = sentencesOf('Military/Guard', 'Noble Families');
    expect(guard).toContain('The Guard is manoeuvring to change local power dynamics.');
    expect(guard).toContain('The Guard has the weight now to push for curfew.');
    expect(guard.some((s) => /\bMilitary\b/.test(s))).toBe(false);
  });
});
