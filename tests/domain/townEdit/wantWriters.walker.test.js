/**
 * wantWriters.walker.test.js: EVERY PLACE THAT WRITES A PERSON'S WANT (`goal.short`, `goal.long`), BY NAME, with how it asks whether the want is its
 * maker's. A step that deals one again asks the one question, `mayDealAgain` (townEdit/personAttribute.js), itself or through `partsGone` and `goalsAnew`.
 * A new writer is red here until it is listed with the words by which it asks.
 *
 * WHAT IT DOES NOT SEE: a write by a computed key (`card[field] = x`), a goal laid by what a function returns, and a write by a path
 * (`setAtPath(card, 'goal.short', x)`). Whoever writes a want so lists the file by hand.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..');
/** A writer by its call, a line set on a card's goal, or a card laid with another goal. */
const WRITES = /\b(?:dealGoals|dealGoalPart|goalsAnew|goalsBesideChosen|goalsFollow|quarrelGone|layCrisisWants|refuseWantsBesideSecrets|writeWant|partsGone)\(|\.goal\s*=[^=]|\bgoal\.(?:short|long)\s*=[^=]|\bgoal\[[^\]]+\]\s*=[^=]|\bgoal:\s*(?:\{|\w+\.goal\b|(?:next|shown|was)\b)/g;

/** How a writer asks: the words that must stand in its code, or why it has nobody's choice before it. */
const ASKS = Object.freeze({
  // the steps of a change
  'src/domain/townEdit/personAttribute.js': [/mayDealAgain\(card, 'long'\)/, /mayDealAgain\(card, gp\)/, /mayDealAgain\(holder, part\)/, /mayDealAgain\(card, part\)/],
  'src/domain/townEdit/wantsThatStand.js': [/mayDealAgain\(card, part, gone\)/],
  'src/domain/townEdit/wordsAnew.js': [/partsGone\(people, says, gone\)/],
  'src/domain/townEdit/setQuarrel.js': [/mayDealAgain\(card, part, \(\) => ofIt\)/, /if \(typed\) \{/],
  'src/domain/townEdit/peaceEnds.js': [/quarrelGone\(/], // setQuarrel.js asks
  'src/domain/townEdit/removeEntry.js': [/goalsFollow\(settlement, quarrel, NOWHERE,/],
  'src/domain/townEdit/houseRemove.js': [/partsGone\(next, aims,/, /partsGone\(list\(settlement\.npcs\),/],
  'src/domain/townEdit/placesAnew.js': [/goalsAnew\(s, stale,/],
  'src/domain/townEdit/crisisCastsAnew.js': [/goalsAnew\(s,/],
  'src/domain/townEdit/goneWords.js': [/goalsAnew\(settlement, goalSays,/],
  'src/domain/townEdit/removePerson.js': [/goalsAnew\(settlement, goalNames,/],
  'src/domain/townEdit/houseKept.js': [/goalsAnew\(s,/, /marksOf\(was, true\)/], // a want comes back with its marks, onto one nobody touched since
  'src/domain/townEdit/houseCrisis.js': [/layCrisisWants\(/, /goalsAnew\(settlement, says,/], // crisisWants.js asks
  'src/domain/townEdit/linesToday.js': [/isChosen\(card, PATH_OF\[part\]\)/, /goalsAnew\(scratch,/, /markAgain\(next,/], // each want alone; one that comes back has its mark again
  'src/domain/townEdit/gonePowers.js': [/layCrisisWants\(/],
  'src/domain/townEdit/addPerson.js': [/dealGoals\([^\n]*\{ keep: kept \}/, /refuseWantsBesideSecrets\([^\n]*\{ keep: kept,/], // the newcomer alone
  // the crisis's own wants, at a birth and after a change
  'src/generators/people/crisisWants.js': [/STAYS\.has\(family\) \|\| makersOwn\(card\)/],
  // the maker's own hand
  'src/domain/people/chosenLines.js': [/export function writeWant/],
  'src/store/settlementPendingEditWriters.js': [/writeWant\(npc, 'short'/],
  'src/domain/npc/npcOps.js': [/writeWant\(next, 'short'/], // and a new person's first wants
  // what a page prints, the record left as it is
  'src/domain/people/wantsThatFit.js': [/isChosen\(card, `goal\.\$\{v\}`\)/],
  'src/domain/people/linesThatFit.js': [/withChosenKept\(card,/, /isChosen\(card, field\)/],
  'src/domain/display/npcInteriorityRead.js': [/isChosen\([^\n]*`goal\.\$\{part\}`\)/, /isChosen\([^\n]*`goal\.\$\{k\}`\)/],
  // a birth, or a list of people dealt whole with the maker's own kept
  'src/generators/people/goals.js': [/keep\.has\(/],
  'src/generators/narrativeGenerator.js': [/asDrawn: true/],
  'src/generators/people/crisisPeople.js': [/\{ keep \}/],
  'src/generators/generateSettlementPipeline.js': [/keep: new Set\(preserved\.map/],
  'src/generators/people/wantsStand.js': [/refused\.get\(id\)/, /\{ keep \}/], // the refused want alone, which whoever hands it over has asked of
  'src/generators/settlePriceLines.js': [/export function settlePriceLines/],
});
/** Goals of another sort: what somebody of a power strives for in the world's own working, a facet's row, a head's or a successor's first wants, a line for tonight. */
const OF_ANOTHER_SORT = Object.freeze(['src/domain/worldPulse/npcLadderContest.js', 'src/domain/worldPulse/npcLadderState.js', 'src/domain/worldPulse/successorNpc.js',
  'src/domain/npc/npcFacets.js', 'src/domain/summary/tonightSheet.js', 'src/generators/npcStructure.js']);

const codeOf = (/** @type {string} */ file) => readFileSync(join(ROOT, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*/g, '$1');
const filesUnder = (/** @type {string} */ dir) => /** @type {string[]} */ (readdirSync(join(ROOT, dir), { recursive: true })).map((f) => relative(ROOT, join(ROOT, dir, String(f))).replaceAll('\\', '/')).filter((f) => /\.jsx?$/.test(f));

describe('who writes a want', () => {
  const writers = ['src/domain', 'src/store', 'src/generators'].flatMap(filesUnder).filter((f) => codeOf(f).match(WRITES)).sort();

  test('is on the list, and the list names nobody else', () => {
    expect(writers).toEqual([...Object.keys(ASKS), ...OF_ANOTHER_SORT].sort());
  });
  test.each(Object.entries(ASKS))('%s asks whose it is', (file, words) => {
    for (const re of words) expect(codeOf(file)).toMatch(re);
  });
  test('and one more is seen', () => {
    for (const line of ['card.goal = { short: x };', 'const next = { ...p, goal: { ...p.goal, short: x } };', "goal.short = 'x';", 'goal[part] = x;', 'dealGoalPart(s, card, part, rng);']) expect(line.match(WRITES), line).toBeTruthy();
    expect('if (card.goal === other.goal) return card;'.match(WRITES)).toBeNull();
  });
});
