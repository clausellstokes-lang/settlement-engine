/**
 * chosenLineWriters.walker.test.js: EVERY PLACE THAT WRITES A LINE ON A CARD KNOWS WHOSE LINE IT IS. A line of a person's card that its maker chose or typed
 * stands (src/domain/people/chosenLines.js, the one mark). So every place in src that writes a want, a secret, a hook, a limit or a way of coming
 * across is listed here with the question it asks, or with the reason why it needs none; and so is every reader that prints a stored line
 * otherwise. A new one reds until it asks, or says why it need not.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const LINE = '(?:goal|secret|presentation|plotHooks|activeConstraint)';
/** A line set on an object, a copy of an object with a line of it anew, a line taken off. */
const WRITES = [new RegExp(String.raw`\.${LINE}(?:\.\w+|\[[^\]]+\])?\s=\s(?!=)`), new RegExp(String.raw`\{\s*\.\.\.[^{}]*,\s*(?:\.\.\.\([^)]*\?\s*\{\s*)?${LINE}(?::|,|\s*\})`), new RegExp(String.raw`delete\s+[\w.]+\.${LINE}\b`)];
/** What a file that asks calls (`mayDealAgain`: the question of the wants, wantWriters.walker.test.js). */
const ASKS = /\b(?:isChosen|secretIsChosen|wayIsChosen|withChosenKept|markChosen|unchosen|unmark|mayDealAgain)\(/;

/** The files that ask, by the number of their writes. */
const ASKING = Object.freeze({
  'src/domain/display/npcInteriorityRead.js': 4,
  'src/domain/display/printRecord.js': 2,
  'src/domain/people/linesThatFit.js': 15,
  'src/domain/people/wantsThatFit.js': 1,
  'src/domain/people/chosenLines.js': 1,
  'src/domain/townEdit/houseRemove.js': 2,
  'src/domain/townEdit/linesToday.js': 3,
  'src/domain/townEdit/personAttribute.js': 18,
  'src/domain/townEdit/setQuarrel.js': 1,
  'src/domain/townEdit/wordsAnew.js': 1,
  'src/generators/people/crisisWants.js': 1,
  'src/generators/settlePriceLines.js': 1,
});
const BIRTH = 'writes a card as it is made; no maker has touched it';
const KEPT = 'every card but those handed to it is kept (`keep`), and whoever hands one asks first';
const NOT_A_CARD = 'no person\'s card';
/** The files that need not ask, by the number of their writes and why. @type {Readonly<Record<string, readonly [number, string]>>} */
const NEEDS_NONE = Object.freeze({
  'src/components/townPages/TownPersonPage.jsx': [4, 'a trial copy for the lister, never stored; the last lays the maker\'s own older words'],
  'src/components/townPages/saidOnPages.js': [1, 'a copy of what the pages print, read for the names in it and never stored'],
  'src/components/editKit/printedWords.js': [1, 'a trial copy for the reader of the limit, which asks'],
  'src/domain/coherence/hookTruthRecord.js': [3, 'hooks of events, of the outlook and of the order of the place'],
  'src/domain/display/historyShown.js': [1, 'a hook of an event of the past'],
  'src/domain/display/publicSafe.js': [1, 'the stored secret of a card its owner reveals, carried whole'],
  'src/domain/personRename.js': [1, 'a copy read for the names left in it, never stored'],
  'src/domain/seat/readerFace.js': [2, 'the copy for readers, which holds no mark; what a reader may see is that file\'s own rule'],
  'src/domain/summary/tonightSheet.js': [1, 'a copy to test how a want reads aloud'],
  'src/domain/townEdit/addPerson.js': [3, 'the card of the person being added'],
  'src/domain/townEdit/houseKept.js': [1, 'a want given back as it stood, its mark with it'],
  'src/domain/worldPulse/npcLadderContest.js': [7, NOT_A_CARD],
  'src/domain/worldPulse/npcLadderKernel.js': [4, NOT_A_CARD],
  'src/domain/worldPulse/npcLadderState.js': [1, NOT_A_CARD],
  'src/generators/generateSettlementPipeline.js': [1, 'the people of a new roster, whose names were just drawn'],
  'src/generators/history/troubleHooksOf.js': [1, 'a hook of a trouble of the place'],
  'src/generators/historyGenerator.js': [1, 'a hook of an event of the past'],
  'src/generators/narrativeGenerator.js': [2, BIRTH],
  'src/generators/npc/factionLeaderSecret.js': [1, BIRTH],
  'src/generators/npcGenerator.js': [2, BIRTH],
  'src/generators/npcStructure.js': [1, BIRTH],
  'src/generators/people/castPowers.js': [1, BIRTH],
  'src/generators/people/crisisPeople.js': [1, BIRTH],
  'src/generators/people/dealingLinesOfTown.js': [1, KEPT],
  'src/generators/people/goals.js': [2, KEPT],
  'src/generators/people/personHooks.js': [2, BIRTH],
  'src/generators/people/poolMap.js': [4, BIRTH],
  'src/generators/people/rareSecrets.js': [2, 'a very rare secret is never on a maker\'s list, and typed words are no row of it'],
  'src/generators/people/representatives.js': [1, BIRTH],
});
/** The readers that print a stored line of a card otherwise, each by the name of what asks in it. */
const SAY_OTHERWISE = Object.freeze({
  'src/domain/people/linesThatFit.js': ['hooksThatFit', 'secretsThatFit', 'dealingsThatFit', 'waysStillBorne', 'looksInTurn', 'wordsSaidAnew', 'withTheRiteOfThePlace'],
  'src/domain/people/wantsThatFit.js': ['wantsThatFit'],
  'src/domain/display/churchLinesElsewhere.js': ['constraintShown'],
  'src/domain/display/dealingShown.js': ['dealingShown'],
  'src/domain/display/npcInteriorityRead.js': ['npcGoalShownOf', 'npcOnImportsOf'],
  'src/domain/people/cardPlaceShown.js': ['written'],
  'src/domain/display/printRecord.js': ['printRecordOf'],
  'src/domain/dossier/plotHooks.js': ['collectPlotHooks'],
});

/** @param {string} dir @returns {string[]} */
const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.jsx?$/.test(f) ? [p] : []; });
const isCode = (/** @type {string} */ line) => !/^(?:\*|\/\/|\/\*)/.test(line.trim());
/** @returns {Record<string, number>} */
const found = () => Object.fromEntries(files('src').filter((f) => !f.startsWith(join('src', 'data'))).map((f) => [f, readFileSync(f, 'utf8').split('\n').filter((l) => isCode(l) && WRITES.some((re) => re.test(l))).length]).filter(([, n]) => n));

describe('a line on a card', () => {
  test('is written only where the file asks whose it is, or is listed with the reason why it need not', () => {
    expect(found()).toEqual({ ...ASKING, ...Object.fromEntries(Object.entries(NEEDS_NONE).map(([f, [n]]) => [f, n])) });
    for (const f of Object.keys(ASKING)) expect(ASKS.test(readFileSync(f, 'utf8')), f).toBe(true);
    for (const [f, [, why]] of Object.entries(NEEDS_NONE)) expect(why.length, f).toBeGreaterThan(12);
  });
  test('is printed otherwise only where the reader asks first', () => {
    for (const [f, names] of Object.entries(SAY_OTHERWISE)) {
      const text = readFileSync(f, 'utf8');
      for (const name of names) {
        const from = text.search(new RegExp(String.raw`(?:function|const) ${name}\b`));
        expect(from, `${f} :: ${name}`).toBeGreaterThan(-1);
        const rest = text.slice(from + 1);
        const end = rest.search(/\n(?:export |function |const )/);
        expect(ASKS.test(end < 0 ? rest : rest.slice(0, end)), `${f} :: ${name} asks`).toBe(true);
      }
    }
  });
  test('and there is no second mark', () => {
    for (const f of files('src')) expect(/card\.handLines|townPlaces\??\.chosen/.test(readFileSync(f, 'utf8')), f).toBe(false);
  });
});
