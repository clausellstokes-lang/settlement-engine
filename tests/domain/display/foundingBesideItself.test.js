/**
 * One founding, told once (round 1 of 2026-12-25, docs/chair/2026-12-25/round-1/place.md classes 7, 8 and 14).
 */
import { describe, expect, test } from 'vitest';
import { FOUNDER_ALONE, FOUNDERS_OF_ANY_PURPOSE, ORIGIN_OF_TODAY, founderBeside, originBeside } from '../../../src/domain/display/foundingBesideItself.js';
import { FOUNDER_KIND, FOUNDER_KIND_SAID_BEFORE } from '../../../src/domain/facts/founder.js';
import { ORIGIN_POOLS } from '../../../src/generators/narrative/settlementOriginProse.js';
import { TERRAIN_NARRATIVE_HOOKS } from '../../../src/data/narrativeData.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';

describe('the founders beside the founding', () => {
  test('every founder is in one table or the other, so a new one with a purpose of its own cannot come in unasked', () => {
    for (const line of Object.keys(FOUNDER_KIND)) expect(Object.hasOwn(FOUNDER_ALONE, line) !== FOUNDERS_OF_ANY_PURPOSE.includes(line), line).toBe(true);
    for (const line of Object.keys(FOUNDER_ALONE)) expect(Object.hasOwn(FOUNDER_KIND, line) || Object.hasOwn(FOUNDER_KIND_SAID_BEFORE, line), line).toBe(true);
  });
  test('a purpose stands beside a founding of its kind, and beside any other the founders stand alone', () => {
    const said = 'a merchant consortium that needed a stopping place of its own';
    expect(founderBeside(said, { reason: 'was established as a waystation for travellers' })).toBe(said);
    expect(founderBeside(said, { reason: 'was founded to work the rich mineral deposits here' })).toBe('a merchant consortium');
    expect(founderBeside(said, {})).toBe(said);
    expect(founderBeside('a dynasty that chose this crossroads as the centre of its realm', { reason: 'was founded as a coastal trading port' })).toBe('a dynasty that made this the centre of its realm');
    expect(founderBeside('my own aunt, who wanted a garden', { reason: 'began as a mining camp' })).toBe('my own aunt, who wanted a garden');
  });
  test('no founder is left with a purpose that every founding denies, but the two whose clause is no kind of founding', () => {
    const reasons = Object.values(TERRAIN_NARRATIVE_HOOKS).flat();
    for (const [line, { fits, alone }] of Object.entries(FOUNDER_ALONE)) {
      expect(alone).not.toMatch(/\bwanted|needed|so that\b/);
      if (fits.length) expect(reasons.some((reason) => founderBeside(line, { reason }) === line), line).toBe(true);
    }
  });
});

describe('the line under Settlement origin beside the founding', () => {
  test('every row that claims a beginning has a row of today, and no row of today claims one', () => {
    const CLAIMS = /\b(?:was here first|founded|first families|established|sited|before anyone built|ever since|from the start|has always|built to face)\b/i;
    for (const [pool, lines] of Object.entries(ORIGIN_POOLS)) for (const raw of lines) {
      const line = raw.replace('{ground}', 'on the shore');
      const today = originBeside(line, { reason: 'developed around a sacred grove where the faithful came to live' });
      expect(today, `${pool}: ${line}`).not.toMatch(CLAIMS);
      if (CLAIMS.test(line)) expect(today).not.toBe(line);
    }
    for (const [, , today] of ORIGIN_OF_TODAY) expect(today).not.toMatch(CLAIMS);
  });
  test('a founding of the same kind keeps the row', () => {
    const line = "The road was here first. The settlement grew along its verge, and its news has always come on somebody else's cart.";
    expect(originBeside(line, { reason: 'grew along a major overland trade route' })).toBe(line);
    expect(originBeside(line, { reason: 'was founded to work the rich mineral deposits here' })).toBe("The road runs past its doors, and its news comes on somebody else's cart.");
  });
  test('the pages read it, nothing stored moves, and a maker\'s own line stands', () => {
    const town = { name: 'Aldern', settlementReason: ['Sited on a route that was already worn deep before anyone built here.', 'A newcomer is noticed by the second day here, and asked what work they mean to do.'],
      history: { founding: { reason: 'was founded to work the rich mineral deposits here', foundedBy: 'three or four families who agreed to try wintering together and never stopped' } } };
    const kept = JSON.stringify(town);
    const shown = /** @type {any} */ (withHistoryShown(/** @type {any} */ (town)));
    expect(shown.settlementReason).toEqual(['It stands on a road worn deep by long use.', 'A newcomer is asked by the first evening what work they mean to do.']);
    expect(shown.history.founding.foundedBy).toBe('three or four families');
    expect(JSON.stringify(town)).toBe(kept);
    const mine = { ...town, _userEdits: { settlementReason: true, 'history.founding.foundedBy': true } };
    expect(/** @type {any} */ (withHistoryShown(/** @type {any} */ (mine))).settlementReason).toEqual(town.settlementReason);
  });
});
