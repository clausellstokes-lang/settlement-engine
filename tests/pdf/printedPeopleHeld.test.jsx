/** @vitest-environment node */
/**
 * printedPeopleHeld.test.jsx: WHAT THE BOOK SAYS OF ITS PEOPLE, AND TO WHOM (rows 1532 and 1543, HELD for the second reader).
 * The maker's book names who keeps each institution and gives every person's wants, dealings and secret, as the maker's page
 * does. A chapter reads the record it is handed and nothing else: from a players' record it prints only what the maker
 * shows, and no secret at all.
 */
import { describe, expect, test } from 'vitest';
import { cardHouseOf } from '../../src/domain/people/cardPowers.js';
import { galleryMemberKey, toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { houseConnectionLines } from '../../src/domain/dossier/houseConnections.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { houseNameShownIn } from '../../src/domain/display/churchLinesElsewhere.js';
import { secretSentences } from '../../src/domain/people/secretSentence.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { Institutions } from '../../src/pdf/sections/Institutions.jsx';
import { NotableNPCs } from '../../src/pdf/sections/NotableNPCs.jsx';
import { labelledLines, printedLines } from '../helpers/printedLines.js';
import { curlyMarks } from '../../src/domain/display/curlyMarks.js'; // row 1462: the book's marks

const town = generateSettlementPipeline({ settType: 'town', culture: 'germanic' }, null, { seed: 'printed-people-held', customContent: {} });
/** @param {Function} Chapter @param {any} settlement */
const lines = (Chapter, settlement) => labelledLines(printedLines(Chapter({ settlement, narrativeMode: false, vm: buildViewModel({ settlement }) })));

/** The players' copy with one part hidden by the maker. @param {string} address */
const hiding = (address) => projectShareVeil(toPublicSafe(town), writeShareVeil({}, [{ address, hidden: true }]));
/** A person who keeps a house, and whom the players' copy at rest still ties to it. */
const keeper = town.npcs.find((/** @type {any} */ n) => cardHouseOf(n) && houseConnectionLines(playersRecordAtRest(town))(cardHouseOf(n))?.includes(n.name));

describe('1532: who keeps each institution', () => {
  test('the maker’s book names them on the card of the house', () => {
    // 2026-12-26: who keeps the house and what it backs stand on one line, three spaces between; the house's name may carry its supply's word after it
    const printed = lines(Institutions, town).flatMap((l) => l.split('   '));
    const lineOf = houseConnectionLines(town);
    const kept = town.institutions.map((/** @type {any} */ i) => [i, lineOf(i.name)]).filter(([, line]) => line);
    expect(kept.length).toBeGreaterThan(5);
    for (const [house, line] of kept) {
      expect(printed.slice(printed.indexOf(houseNameShownIn(house, town))), String(house.name)).toContain(line);
    }
    expect(printed.filter((l) => /^Connections?: /.test(l))).toHaveLength(kept.length);
  });

  test('a person the maker hides keeps no house in the players’ copy', () => {
    expect(keeper, 'fixture premise: somebody the players’ copy names keeps a house').toBeTruthy();
    expect(lines(Institutions, playersRecordAtRest(town)).join('\n')).toContain(keeper.name);
    const hidden = hiding(`card:npc:${galleryMemberKey(keeper)}`);
    const printed = lines(Institutions, hidden).join('\n');
    expect(printed).toContain(houseNameShownIn(town.institutions[0], town));
    expect(printed).not.toContain(keeper.name); // anchored: the roster is on this render, and the name stood on the copy at rest
  });
});

describe('1543: each person’s wants, dealings and secret', () => {
  test('the maker’s book gives them for everybody, a line each', () => {
    const printed = lines(NotableNPCs, town);
    const withSecret = town.npcs.filter((/** @type {any} */ n) => n.secret?.what);
    expect(withSecret.length).toBeGreaterThan(8);
    for (const n of withSecret) expect(printed, n.name).toContain(curlyMarks(`Secret: ${secretSentences(n.secret.what, n.secret.stakes)}`));
    for (const n of town.npcs.filter((/** @type {any} */ p) => p.presentation?.behaviour)) expect(printed, n.name).toContain(curlyMarks(`How they deal: ${n.presentation.behaviour.trim()}`));
    expect(printed.filter((l) => l.startsWith('Wants: ')).length).toBeGreaterThan(8);
  });

  test('the players’ copy holds no secret at all, nor what anybody wants', () => {
    const record = playersRecordAtRest(town);
    const printed = lines(NotableNPCs, record);
    expect(printed.join('\n')).toContain(/** @type {any} */ (record).npcs[0].name);
    expect(printed.filter((l) => /^(Secret|Wants): /.test(l))).toEqual([]);
    for (const n of town.npcs) if (n.secret?.what) for (const words of [n.secret.what, curlyMarks(n.secret.what)]) expect(printed.join('\n')).not.toContain(words.slice(0, 40)); // anchored: the people are on this render
  });

  test('of a person the maker hides the players’ copy says nothing but the name', () => {
    const deals = curlyMarks(`How they deal: ${keeper.presentation.behaviour.trim()}`);
    expect(lines(NotableNPCs, town)).toContain(deals);
    const printed = lines(NotableNPCs, hiding(`card:npc:${galleryMemberKey(keeper)}`));
    // 2026-12-26: the people stand under their powers, each one's title on the line of the name
    expect(printed).toContain('NPCs');
    const at = printed.findIndex((l) => l === keeper.name || l.startsWith(`${keeper.name},`) || l.startsWith(`${keeper.name} ·`));
    expect(at).toBeGreaterThan(-1);
    expect(printed).not.toContain(deals); // anchored: the name is on this render, a line above
    expect(printed.slice(at, at + 4).join(' ')).not.toContain(keeper.title); // anchored: the same card
  });
});
