/**
 * Rows 1450, 1451, 1453: every power a sentence names takes its article, and the verb and the "its" said of it take its
 * number, through the one reader (data/people/powerSentenceName.js).
 */
import { describe, expect, test } from 'vitest';
import { powerNameInSentence, withBornPowerLine } from '../../src/data/people/powerSentenceName.js';
import { boostWords } from '../../src/data/people/dmPowerLines.js';
import { andList, composeCrisisPage, CRISIS_PAGE_COPY, STAKE_REASONS_MANY, stakeReasonShown, stakeRowsOf, stakeWordOf } from '../../src/domain/crisis/crisisPage.js';
import { STAKE_REASONS } from '../../src/domain/crisis/crisisCast.js';
import { crisisHooksOf } from '../../src/domain/crisis/crisisHooks.js';

const stake = (factionId, stakeWord, reason) => ({ factionId, stake: stakeWord, reason });
const cast = (roles, stakes) => ({ nature: 'natural', rank: 1, roles, absent: [], stakes, levers: [{ institution: 'Granary', holderName: null }], playersSeeFirst: [] });

describe('row 1450: the article', () => {
  test('every name, plain or not, brings one, and only one', () => {
    expect(powerNameInSentence('Town Mayor')).toBe('the Town Mayor');
    expect(powerNameInSentence('Grain Holders')).toBe('the Grain Holders');
    expect(powerNameInSentence('The Independent Bloc')).toBe('the Independent Bloc');
    expect(powerNameInSentence('Grain Holders', true)).toBe('The Grain Holders');
    expect(powerNameInSentence('Merchants')).toBe('the Merchants');
    expect(powerNameInSentence('Religion')).toBe('Religion');
    expect(powerNameInSentence('')).toBe('');
  });
  test('a composed line gives the opening name its capital and a plural name its verb', () => {
    const line = { text: 'the Grain Holders and the Town Mayor are at odds. the Town Mayor waits.' };
    expect(withBornPowerLine(line, ['Grain Holders', 'Town Mayor']).text).toBe('The Grain Holders and the Town Mayor are at odds. The Town Mayor waits.');
    const seam = [[' is slow to pay its debts', ' are slow to pay their debts']];
    expect(withBornPowerLine({ text: 'the Grain Holders of Ford is slow to pay its debts.' }, ['Grain Holders'], seam).text).toBe('The Grain Holders of Ford are slow to pay their debts.');
    const same = { text: 'Nobody is named.' };
    expect(withBornPowerLine(same, ['Grain Holders'])).toBe(same);
  });
  test('the hooks: the person of a power, the power that loses, and a power that bears the brunt', () => {
    // R1 CRISIS, class 6 (2026-12-25): a loser is named only where the house stands behind it, so each time the granary is the loser's
    const s = { name: 'Ford', tier: 'town', npcs: [{ id: 'n1', name: 'Chunja Shen', memberships: [{ power: 'Town Mayor', rank: 1, share: 1 }] }], powerStructure: { factions: [{ faction: 'Town Mayor', power: 10 }, { faction: 'Grain Holders', power: 5 }] } };
    const said = (roles, stakes) => crisisHooksOf({ ...s, institutions: [{ name: 'Granary', factionSource: stakes[0].factionId }] }, { type: 'famine', cast: cast(roles, stakes) }).map((h) => h.text).join(' | ');
    const person = said([{ role: 'brunt', kind: 'npc', id: 'n1', name: 'Chunja Shen', reason: 'one of a power that loses by the crisis', temporary: false }], [stake('Town Mayor', 'loses', STAKE_REASONS.loses)]);
    expect(person).toContain('Chunja Shen of the Town Mayor takes the worst of it');
    expect(person).toContain('the Town Mayor loses most, because its own people');
    const power = said([{ role: 'brunt', kind: 'faction', id: 'Grain Holders', name: 'Grain Holders', reason: 'the hunger falls first on its people', temporary: false }], [stake('Grain Holders', 'loses', STAKE_REASONS.loses)]);
    expect(power).toContain('the Grain Holders take the worst of it: the hunger falls first on their people');
    expect(power).toContain('the Grain Holders lose most, because their own people');
  });
});

describe('row 1451: the boost line, in all four wordings', () => {
  test('a plural name says "their", a singular one "its"', () => {
    expect([[10, 1], [10, 4], [10, 10], [10, 30]].map(([b, x]) => boostWords(b, x, 'Grain Holders'))).toEqual([
      'a little stronger than their own members make them', 'much stronger than their own members make them',
      'about twice as strong as their own members make them', 'far stronger than their own members could make them']);
    expect(boostWords(10, 1, 'Town Mayor')).toBe('a little stronger than its own members make it');
  });
});

describe('row 1453: a stake row', () => {
  test('the verb, the "its" and "split" follow the name', () => {
    const stakes = [stake('Merchants', 'loses', STAKE_REASONS.loses), stake('Grain Holders', 'loses', STAKE_REASONS.loses), stake('Military', 'split', STAKE_REASONS.split), stake('Mages', 'split', STAKE_REASONS.split)];
    const [page] = composeCrisisPage({ name: 'Ford', tier: 'town', stress: [{ type: 'famine', label: 'Famine', cast: cast([], stakes) }] });
    expect(page.stakes.map((k) => `${powerNameInSentence(k.factionId, true)} ${CRISIS_PAGE_COPY.stake[stakeWordOf(k.factionId, k.stake)]}: ${k.reason}`)).toEqual([
      'The Merchants lose: their own people feel the crisis first', 'The Grain Holders lose: their own people feel the crisis first',
      'The Military is split: it gains and loses by it at once', 'The Mages are split: they gain and lose by it at once']);
  });
  test('neighbours who lose for one reason share a row; others, and those the crisis has not touched, keep their own', () => {
    const lost = (/** @type {string[]} */ ...names) => names.map((n) => stake(n, 'loses', STAKE_REASONS.loses));
    const rows = (/** @type {any[]} */ stakes) => { const [page] = composeCrisisPage({ name: 'Ford', tier: 'town', stress: [{ type: 'famine', label: 'Famine', cast: cast([], stakes) }] });
      return stakeRowsOf(page.stakes).map((r) => `${andList(r.names)} ${CRISIS_PAGE_COPY.stake[r.stake]}: ${r.reason}`); };
    expect(rows(lost('Merchants', 'Military', 'Grain Holders'))).toEqual(['The Grain Holders, the Merchants and the Military lose: their own people feel the crisis first']);
    expect(rows(lost('Military'))).toEqual(['The Military loses: its own people feel the crisis first']);
    expect(rows([...lost('Mages', 'Merchants'), stake('Military', 'split', STAKE_REASONS.split)])).toEqual(['The Mages and the Merchants lose: their own people feel the crisis first', 'The Military is split: it gains and loses by it at once']);
    expect(rows([stake('Mages', 'neutral', STAKE_REASONS.untouched), stake('Merchants', 'neutral', STAKE_REASONS.untouched)]).length).not.toBe(1);
  });
  test('no reason said of a plural name keeps an "it" of the power, and the stored words stay', () => {
    const its = Object.entries(STAKE_REASONS).filter(([k, r]) => /\bits\b|^it\b|\b(?:of|made|courting|costing|press) it\b/.test(r) && k !== 'untouched').map(([, r]) => r);
    expect(its.length).toBeGreaterThan(15);
    for (const r of its) expect(Object.keys(STAKE_REASONS_MANY), r).toContain(r);
    for (const r of Object.values(STAKE_REASONS_MANY)) expect(/\bits\b|^it\b/.test(r), r).toBe(false);
    expect(stakeReasonShown('Military', STAKE_REASONS.loses)).toBe('its own people feel the crisis first');
    expect(STAKE_REASONS.split).toBe('gains and loses by it at once');
  });
});
