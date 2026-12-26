/**
 * tests/domain/coherence/round3CopiesDoors.test.js: ONE SETTLEMENT THROUGH EVERY DOOR (docs/chair/2026-12-26/round-3/copies.md). Settlements of every size as
 * the button sends them, each read as its maker's page prints it, as a reader's page does and as the export does. What one door says no other denies.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { flowFiltersOf } from '../../../src/components/new/tabs/economicsView.js';
import { groupsOf, personOf } from '../../../src/components/new/tabs/peopleView.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { defenseFactsOf } from '../../../src/domain/defense/defenseFacts.js';
import { houseNameShownIn } from '../../../src/domain/display/churchLinesElsewhere.js';
import { coherenceNotePrinted } from '../../../src/domain/display/coherenceNotePrinted.js';
import { deriveGuardAssessment, deriveSafetyLine } from '../../../src/domain/display/defenseDisplay.js';
import { lineSaidAnew } from '../../../src/domain/display/linesSaidAnew.js';
import { outlookItemShown } from '../../../src/domain/display/outlookShown.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { withPublicProse } from '../../../src/domain/display/publicProse.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { buildPrintProse } from '../../../src/domain/display/stateProse/printProse.js';
import { SUPPLY_WORDS } from '../../../src/domain/display/supplyShown.js';
import { leaderlessLineOf, NOBODY_SPEAKS_LINE } from '../../../src/domain/people/stressPowerFaces.js';
import { withPeopleShown } from '../../../src/domain/people/linesThatFit.js';
import { descriptionSetOf } from '../../../src/domain/traditions/shownTraditions.js';
import { describeTradition } from '../../../src/domain/traditions/traditionDescription.js';
import { buildJournalPages } from '../../../src/foundry/journalPages.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { button, SIZES } from '../../helpers/round2Trade.js';

const EACH = 11;
const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
const plain = (/** @type {unknown} */ v) => String(v ?? '').replaceAll('\\', '').replaceAll('\u2019', "'");
/** `reader` is a copy saved before the save's stamp, `stamped` one that carries it. @type {Array<{ at: string, s: any, reader: any, stamped: any, journal: string, houses: string }>} */
let TOWNS = [];

beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = SIZES.flatMap((size) => Array.from({ length: EACH }, (_, i) => {
    const settlement = generateSettlementPipeline(birthConfig(button(size, i === 0 ? 'under_siege' : null)), null, { seed: `r3copies-${size}-${i}`, customContent: {} });
    const s = withPeopleShown(JSON.parse(JSON.stringify({ ...settlement, id: 'save-1' })));
    const reader = withPeopleShown(toPublicSafe(s, { full: false, memberOverrides: null, pressed: true }));
    const stamped = withPeopleShown(toPublicSafe(withPublicProse(s, { ownWords: {} }), { full: false, memberOverrides: null, pressed: true }));
    const printed = printRecordOf(s, { audience: 'owner' }), pages = buildJournalPages(/** @type {any} */ (buildViewModel({ settlement: printed })), { settlement: printed }); // as the export is handed it
    const journal = plain(pages.map((p) => p.markdown).join('\n'));
    return { at: `${size} ${i}`, s, reader, stamped, journal, houses: plain(pages.find((p) => p.name === 'Institutions')?.markdown) };
  }));
}, 180000);

/** Each class by its number in the list: the lines that cannot stand, or null where the settlement shows nothing the class is about. @type {Readonly<Record<string, (t: { s: any, reader: any, stamped: any, journal: string, houses: string }) => string[] | null>>} */
const CHECKS = Object.freeze({
  '6 a heading and a line on people': ({ reader }) => [
    ...groupsOf(list(reader.npcs), reader, { reader: true }).map((g) => g.label).filter((label) => /^(?:Outside the powers|Unranked members)$/i.test(label)),
    ...list(reader.powerStructure?.factions).map((f) => leaderlessLineOf(reader, f.faction, { reader: true })).filter((line) => line === NOBODY_SPEAKS_LINE)] /* a power whose kind has a line of its own keeps it */,
  '6 the ways in': ({ reader, stamped }) => {
    const said = [reader, stamped].flatMap((page) => [deriveGuardAssessment(page, { audience: 'reader' }), deriveSafetyLine(page, { audience: 'reader' })]).map(plain).filter((line) => /\bgates\b/.test(line));
    return said.length ? said.filter((line) => /Everyone comes (?:and goes by|in by) the gates/.test(line)) : null;
  },
  '6 the host of a feast': ({ s, reader }) => {
    const powers = list(s.powerStructure?.factions).map((f) => String(f.faction).replace(/^The /, ''));
    const told = descriptionSetOf(s, 'owner').map((rec) => [describeTradition(rec, s, { audience: 'owner' }), describeTradition(rec, reader, { audience: 'reader' })].map((d) => plain(typeof d === 'string' ? d : JSON.stringify(d))));
    return told.length ? told.flatMap(([own, theirs]) => powers.filter((p) => theirs.includes(`the ${p}`) && !own.includes(`the ${p}`))) : null;
  },
  '7 a post said once': ({ s, reader }) => [[s, false], [reader, true]].flatMap(([page, isReader]) => list(page.npcs).flatMap((npc) => {
    const c = /** @type {any} */ (personOf(npc, { page, town: page, reader: isReader, placeNames: new Map(), canAuthorNpc: false, editMode: false }));
    return !c.titled && !c.cardDoor && c.nativeRole && c.nativeRole.toLowerCase() === String(npc.title ?? '').toLowerCase() ? [c.nativeRole] : [];
  })),
  '8 one house, one name': ({ s, houses }) => {
    const names = new Set(list(s.institutions).map((i) => plain(houseNameShownIn(i, s))));
    return houses ? [...houses.matchAll(/^- \*\*(.+?)\*\*/gm)].map((m) => m[1]).filter((name) => !names.has(name)) : null;
  },
  '9 a strategic value the place bears': ({ s, journal }) => {
    const said = /\*\*Strategic value:\*\* (.*)/.exec(journal)?.[1];
    const boats = s.config.tradeRouteAccess === 'port' || list(s.institutions).some((i) => /\b(?:docks?|harbour|harbor|wharf|wharves|port)\b/i.test(i.name));
    return said ? [/ships of war/.test(said) && !boats, /difficult to besiege/.test(said) && !defenseFactsOf(s).hasWalls].filter(Boolean).map(() => said) : null;
  },
  '10 a sentence and its stop': ({ s, journal }) => {
    const lines = [...journal.matchAll(/^- \*\*.+?\*\* \*\(\d+ years ago\)\*: (.+)$/gm)].map((m) => m[1]);
    const character = plain(s.history?.historicalCharacter).trim();
    return [...lines, ...journal.split('\n').filter((line) => character && line.trim().startsWith(character.replace(/[.]$/, '')))].filter((line) => !/[.!?]["')\u201d]?$/.test(line.trim()));
  },
  '14 one income has no rest': ({ s }) => (list(s.economicState?.incomeSources).length === 1 ? [plain(JSON.stringify(buildPrintProse(s)))].flatMap((t) => t.match(/the rest are small beside it/g) ?? []) : null),
  '15 the head and the filter count alike': ({ s }) => {
    const eco = s.economicState, flows = flowFiltersOf({ chains: list(eco.activeChains), institutionalServices: list(eco.institutionalServices), incomeSources: list(eco.incomeSources), town: s });
    // what runs, what passes through and what magic keeps going are all at work
    const labels = flows.filters.map((f) => f.label), running = [SUPPLY_WORDS.running, SUPPLY_WORDS.entrepot, SUPPLY_WORDS.magically_sustained].reduce((n, word) => n + Number(labels.find((l) => l.startsWith(`${word} (`))?.match(/\d+/)?.[0] ?? 0), 0);
    const head = Number(/(\d+) active/.exec(flows.countWords)?.[1] ?? 0);
    return running || head ? (running === head ? [] : [`${head} of ${running}`]) : null;
  },
  '16 what a siege leaves of the trade': ({ s }) => {
    const notes = list(s.coherenceNotes).map((n) => String(coherenceNotePrinted(n?.note ?? n))).filter((n) => /under siege/.test(n));
    return notes.length ? notes.filter((n) => /dates from before/.test(n)) : null;
  },
  '17 little magic is not strong': ({ s }) => {
    const rows = [...list(s.economicViability?.warnings), ...list(s.economicViability?.issues)].filter((r) => /^Strong Magic/.test(String(r?.title))).map((r) => /** @type {any} */ (outlookItemShown(r)));
    return rows.length ? rows.filter((r) => /strong/i.test(`${r.title} ${r.description}`)).map((r) => r.description) : null;
  },
  '19 an empty leadership and a strong claimant': ({ s }) => {
    const said = list(s.history?.currentTensions).map((t) => String(lineSaidAnew(t?.description))).filter((line) => /firm grip on the leadership/.test(line));
    return said.length ? said.filter((line) => /too weak/.test(line)) : null;
  },
});

describe('what one door says no other denies', () => {
  test('at least sixty settlements, of every size', () => { expect(TOWNS.length).toBeGreaterThanOrEqual(60); });
  test.each(Object.keys(CHECKS))('class %s', (name) => {
    const read = TOWNS.map(({ at, ...t }) => ({ at, wrong: CHECKS[name](t) })).filter(({ wrong }) => wrong !== null);
    expect(read.length, 'some settlement is about it').toBeGreaterThan(0);
    expect(read.flatMap(({ at, wrong }) => (wrong?.length ? [`${at}: ${wrong.join('; ')}`] : []))).toEqual([]);
  });
});
