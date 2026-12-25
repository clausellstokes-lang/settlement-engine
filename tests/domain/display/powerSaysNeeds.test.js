/**
 * tests/domain/display/powerSaysNeeds.test.js: NO LINE NAMES WHAT THE PLACE DOES NOT HAVE (src/domain/display/powerSaysNeeds.js). Where no
 * house of worship stands, nobody speaks of the door, the step, the roof or the floor of the faithful, and every power still has
 * all its rows; where one stands those lines are drawn as before. Where no garrison, watch, militia or hired company stands nobody tells of one. Streets are named in no small place. No line at all names a hall, a gate, a wall or a market square.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { POWER_LINES } from '../../../src/data/powerSays/index.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { powerSaysOf } from '../../../src/domain/display/powerSays.js';
import { KEPT_FORCE_TOO, NO_KEPT_FORCE, OTHERS_DOORS, mayBeSaidIn, namesStreets, namesTheirHouse, speaksOfKeptForce } from '../../../src/domain/display/powerSaysNeeds.js';
import { faithReadingOf } from '../../../src/domain/dossier/faithReading.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const LINES = Object.entries(POWER_LINES).flatMap(([speaker, { pairs, rest }]) => [...Object.entries(pairs), [null, rest]]
  .flatMap(([of, cells]) => Object.entries(cells).flatMap(([cell, lines]) => lines.map((line) => ({ speaker, of, cell, line })))));
const THEIRS = LINES.filter(({ speaker, of, line }) => namesTheirHouse(speaker, of, line));
const HOUSE = { name: 'Parish church', category: 'Religious' };
beforeAll(loadGenerationLawPayloads);

describe('the house of the faithful', () => {
  test('the words are read, a door that is somebody else\'s is no house of theirs, and every such line still stands in the files', () => {
    expect(THEIRS.length).toBeGreaterThan(30);
    expect(namesTheirHouse('religion', 'merchants', "They'd sooner give us a whole new door than an hour of their time.")).toBe(true);
    expect(namesTheirHouse('religion', null, "Nobody's needed us for days, so we've mended the step.")).toBe(true);
    expect(namesTheirHouse('merchants', 'crime', 'We leave the door open.')).toBe(false);
    expect(OTHERS_DOORS.filter((door) => !LINES.some(({ line }) => line === door))).toEqual([]);
  });
  test('the record is asked: a house of worship lets them be said, none and a wayside shrine do not', () => {
    const { speaker, of, line } = THEIRS[0];
    expect(mayBeSaidIn({ tier: 'village', institutions: [HOUSE] }, true)(speaker, of, line)).toBe(true);
    for (const institutions of [[], [{ name: 'Wayside shrine', category: 'Religious' }]]) {
      expect(mayBeSaidIn({ tier: 'hamlet', institutions }, true)(speaker, of, line)).toBe(false);
      expect(mayBeSaidIn({ tier: 'hamlet', institutions }, true)('merchants', 'crime', 'We leave the door open.')).toBe(true);
    }
  });
  test('ninety small settlements: no such line where no house stands, no streets, every row there, nothing said twice', () => {
    let without = 0; let named = 0;
    const seeds = Array.from({ length: 90 }, (_, i) => [['thorp', 'hamlet', 'village'][i % 3], `needs-${i}`]);
    const failures = collectSeedFailures(seeds, ([settType, seed]) => {
      const s = generateSettlementPipeline(birthConfig({ settType }), null, { seed, customContent: {} });
      const stands = faithReadingOf(s).hasChurch; const says = powerSaysOf(s, POWER_LINES);
      if (!stands) without += 1;
      const rows = [...says.values()]; expect(rows.map((each) => each.length)).toEqual(rows.map(() => says.size + 1));
      const texts = rows.flat().map((r) => r.text); expect(new Set(texts).size).toBe(texts.length);
      expect(texts.filter(namesStreets), seed).toEqual([]);
      for (const r of rows.flat()) for (const { speaker, of } of r.from) for (const theirs of THEIRS) {
        if (theirs.speaker !== speaker || theirs.of !== of || !r.text.includes(theirs.line)) continue;
        named += 1; expect(stands, `${seed}: ${theirs.line}`).toBe(true);
      }
    });
    expectNoSeedFailures(failures, 'ninety small settlements');
    expect(without).toBeGreaterThan(30);
    expect(named, 'and where one stands they are said').toBeGreaterThan(5);
  }, 60_000);
});

test('no line names a hall, a gate, a town wall, a market square, a watch house, a guild, a bridge or a harbour', () => {
  const lacking = /\b(?:halls?|gates?|town walls?|city walls?|ramparts?|palisades?|market ?(?:place|square)s?|squares?|watch ?houses?|barracks|guilds?|guild ?halls?|jails?|gaols?|bridges?|harbours?|docks?|quays?|ships?|taverns?|inns?|mills?|schools?)\b/i;
  expect(lacking.test('We met in the hall.')).toBe(true);
  expect(LINES.filter(({ line }) => lacking.test(line))).toEqual([]);
});
test('streets ask the size: every line that names them is a larger place\'s, in whatever cell it stands', () => {
  const streets = LINES.filter(({ line }) => namesStreets(line));
  expect(streets.length).toBeGreaterThan(5);
  const [hamlet, town] = [[{ tier: 'hamlet', institutions: [HOUSE] }, true], [{ tier: 'town', institutions: [HOUSE] }, false]].map(([s, small]) => mayBeSaidIn(s, small));
  for (const { speaker, of, line } of streets) { expect(hamlet(speaker, of, line), line).toBe(false); expect(town(speaker, of, line), line).toBe(true); }
});

describe('a force that is kept and paid', () => {
  const OF_ARMS = LINES.filter(({ speaker, of }) => speaker === 'military' || of === 'military');
  /** The words of it, wider than the rule's own. */
  const WIDER = /\b(?:nights?|dark|pay|paid|rounds?|patrol\w*|guard\w*|posts?|duty|arrest\w*|search\w*|catch|caught|chas\w+|march\w*|drill\w*|rain\w*|wet|cold|pockets?|under the floor|follow\w*|run after|collars?|knock\w*|turn(?:ed)? up|come by|corner|in twos|in pairs|lists?|hours|reports?|out there|at the door|their door|our door|through our|get sent)\b/i;
  /** Read and let be: the word is there, and those who would take up arms may still say it, or have it said of them. */
  const LET_BE = [
    "Nobody else walks straight in without knocking. We've got used to it.",
    "They'll stand there in the rain till we've finished talking.",
    "You'd think people who run a {place} would learn to knock.",
    'Boots on our stairs at all hours, always urgent.',
    "When it's raining they come and unload for us, with the whole {place} to run.",
    "If somebody's bullying them, we happen to come by for our boots.",
    "When a family won't let them in, they come and fetch us to knock.",
    "We don't know what to say to them, so we say it's cold, and they say it is.",
    'We get sent to carry their boxes in, and they walk behind us saying careful.',
    "They only get sent for when hitting it won't help.",
    'We eat our bread across the road from their door, to spoil their evening.',
    "There's a lot of talk before we get sent anywhere, so we bring a stool.",
    'When they send us out, everything on the list is really there.',
    'They can put us on a list. Who are they going to send to fetch us?',
    "There's a paper for when one of us gets knocked down. He has to sign it himself.",
    "There's no door in this {place} we'd have to knock at.",
    'Mostly we get sent after loose dogs.',
    "They're sitting out there till we get hungry. Can you carry water?",
    "Whatever's out there has stopped being scared of the fire.",
    "They weren't on any list of ours before this.",
    'We asked for a list of their weapons, and they walked them past our window.',
  ];
  test('every line with a word of it is passed over, or was read and let be', () => {
    expect(OF_ARMS.length).toBeGreaterThan(650);
    const open = OF_ARMS.filter(({ speaker, of, line }) => WIDER.test(line) && !speaksOfKeptForce(speaker, of, line) && !NO_KEPT_FORCE.includes(line)).map(({ line }) => line);
    expect(open.sort()).toEqual([...LET_BE].sort());
    expect([...KEPT_FORCE_TOO, ...NO_KEPT_FORCE].filter((each) => !OF_ARMS.some(({ line }) => line === each))).toEqual([]);
    expect(speaksOfKeptForce('merchants', 'crime', 'They go out at night.')).toBe(false);
  });
  test('the roster is asked: any one of the four lets them be said, none does not, and a record that lists no house refuses nothing', () => {
    const { speaker, of, line } = OF_ARMS.find((l) => l.line.startsWith('They go the same way round every night')) || OF_ARMS[0];
    const may = (/** @type {any[]} */ institutions) => mayBeSaidIn({ tier: 'town', institutions }, false)(speaker, of, line);
    for (const name of ['Town watch', 'Garrison', 'Citizen militia', 'Mercenary company']) expect(may([HOUSE, { name, category: 'Defense' }]), name).toBe(true);
    expect(may([HOUSE])).toBe(false);
    expect(may([])).toBe(true);
  });
  test('the cells no other cell stands behind keep a line of their own', () => {
    const cells = Object.entries(POWER_LINES.military.rest).filter(([, lines]) => lines.every((line) => speaksOfKeptForce('military', null, line)));
    expect(cells.map(([cell]) => cell)).toEqual([]);
    for (const { speaker } of OF_ARMS) for (const cell of ['other.more', 'other.less']) expect(POWER_LINES[speaker].rest[cell].some((line) => !speaksOfKeptForce(speaker, null, line)), `${speaker} ${cell}`).toBe(true);
  });
});
