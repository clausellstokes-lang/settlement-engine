/** @vitest-environment jsdom */
/**
 * TAIL-CRISIS-7 · K26 (the chair's ruling of 2026-11-15 04:08 UTC): A POWER NAMED IN A STAKE ROW TAKES ITS FORM FROM THE
 * ONE LEAF WHERE THE ROW IS A SENTENCE (`domain/display/powerSentenceName.js`). The row "<power> split · <reason>" is a
 * sentence on the Crisis tab, the PDF's Crisis sections and the journal's Crisis page, and the three printed the roster's
 * label raw: "Military/Guard split", "Third Bloc (Neutrals) split", "Crown Creditors (Noble Coalition) split". Measured on
 * the census's 720 at e4799144c: 125 such rows in 122 towns (Military/Guard 116: loses 45, at odds 26, split 24, gains 21;
 * Third Bloc (Neutrals) 4; Crown Creditors (Noble Coalition) 2; the two Noble Claimant lines 1 each; Monster Hunters /
 * Adventurers 1). Each surface now prints the leaf's prose form; the tab's door still opens the power; a power whose label
 * is already a name prints as before (the KEEP half, in the same rows of the same towns).
 *
 * THIS FILE REDS WHEN a surface prints a stake row under a label the leaf re-forms, or stops printing the re-formed row,
 * or re-forms a power whose label is already a name. The births are the census's own (r2s-<crisis>-<size>-<i>).
 *
 * THE OLD LABEL ON A TOWN STORED BEFORE (the chair's ruling of 2026-12-21, O labels): a birth now writes the simpler name
 * "Military", never the label "Military/Guard", so the four towns whose row is the label's are each read as the town stored
 * before the simpler names (`asStoredBefore`): the same seed born now, its simpler names written back as the old names,
 * and the birth's close run on it as it ran. The label stays readable for a town born before.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { andList, composeCrisisPage, CRISIS_PAGE_COPY, stakeRowsOf } from '../../src/domain/crisis/crisisPage.js';
import { stakeLines } from '../../src/pdf/lib/crisisPrint.js';
import { curlyMarks } from '../../src/domain/display/curlyMarks.js'; // row 1462: the journal's marks
import { PROSE_FORMS } from '../../src/domain/display/powerSentenceName.js';
import { powerNameInSentence } from '../../src/data/people/powerSentenceName.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { CrisisSections } from '../../src/pdf/sections/CrisisSections.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { BASE_POWER_RENAMES } from '../../src/data/basePowerNames.js';
import { resolveFactionLabelsAtClose } from '../../src/generators/power/factionLabelClose.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';

window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** @param {string} seed */
const cfgFor = (seed) => {
  const m = /^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/.exec(seed);
  if (!m) throw new Error(seed);
  // RE-AIMED 2026-12-22 (RUN 2, R89): since the law of the grid a crisis adds no power but occupiers and rebels, so the labels this leaf re-forms stand
  // only where the seat law before it stood; each town below is born under that law
  return { ...birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] }), _seatLawVersion: 2 };
};

/** The census towns, one per label and stake the leaf re-forms (each the first crisis town of its kind on the 720). */
const SEEDS = [
  'r2s-under_siege-village-3', // Military/Guard split
  // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2s-occupied-city-2 lit prints no stake row under a label the leaf re-forms; the lowest r2s-occupied-city
  // whose first such row is Military/Guard loses is city-33 (33 76 111 of 200)
  // RE-AIMED 2026-12-22 (RUN 2, the same predicate, a sample that moved): 33 holds no such row now; the lowest r2s-occupied-city is 111 (was 33)
  'r2s-occupied-city-111', // Military/Guard loses
  'r2s-famine-village-1', // Military/Guard gains
  // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): the lowest whose row is of the same label and
  // stake are r2s-politically_fractured-town-11 (was town-2) and, below, r2s-indebted-metropolis-8 (was metropolis-3)
  // RE-AIMED 2026-12-25 (the people of a conflict): was town-11, where that power is at odds with nobody now; the lowest whose row is of the same label and stake
  'r2s-politically_fractured-town-19', // Military/Guard is already at odds
  'r2s-politically_fractured-town-3', // Third Bloc (Neutrals) split
  'r2s-indebted-metropolis-8', // Crown Creditors (Noble Coalition) split
  'r2s-monster_pressure-metropolis-2', // Monster Hunters / Adventurers loses
];

/** The towns whose row is the label "Military/Guard"'s: each read as the town stored before the simpler names. */
const STORED_BEFORE = new Set(['r2s-under_siege-village-3', 'r2s-occupied-city-111', 'r2s-famine-village-1', 'r2s-politically_fractured-town-19']);
/**
 * A town as one stored before the simpler names: born now, then each simpler base name written back as the old name the
 * birth wrote for it (BASE_POWER_RENAMES read in reverse; "Nobility" by the town's size; "Military" as the declared label
 * "Military/Guard") through the converged rename cascade (`applyFactionRenameToSettlement`), so every copy of the name and
 * its sentence form reads as the birth wrote it ("the Guard"), and the birth's close run as it ran
 * (`resolveFactionLabelsAtClose`: the label kept where a guard stands, its twin "Military Party" where none does).
 * @param {any} rec @returns {any}
 */
const asStoredBefore = (rec) => {
  const back = Object.fromEntries(Object.entries(BASE_POWER_RENAMES)
    .filter(([old]) => old !== 'Military Party' && old !== (rec.tier === 'metropolis' ? 'Noble Families' : 'Noble Houses'))
    .map(([old, now]) => [now, old]));
  const stored = JSON.parse(JSON.stringify(rec));
  for (const now of (stored.powerStructure?.factions || []).map((/** @type {any} */ f) => String(f.faction))) {
    if (Object.hasOwn(back, now)) applyFactionRenameToSettlement(stored, now, back[now]);
  }
  resolveFactionLabelsAtClose(stored);
  return stored;
};

/** @type {Record<string, any>} */
const born = {};
/** @type {Record<string, string[]>} the tab's stake rows per town, rendered once */
const tabOf = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const { default: CrisisTab } = await import('../../src/components/new/tabs/CrisisTab.jsx');
  await Promise.all(SEEDS.map(async (seed) => {
    const rec = generateSettlementPipeline(cfgFor(seed), null, { seed, customContent: {} });
    born[seed] = STORED_BEFORE.has(seed) ? asStoredBefore(rec) : rec;
  }));
  // one render at a time (the DOM is shared): each town's tab, read and cleaned up before the next
  SEEDS.reduce((_, seed) => {
    cleanup();
    const { container } = render(<CrisisTab settlement={born[seed]} />);
    tabOf[seed] = [...container.querySelectorAll('[data-testid="crisis-stake"]')].map((p) => (p.textContent || '').replace(/\s+/g, ' ').trim());
    return null;
  }, null);
  cleanup();
}, 300_000);

/** The town's printed stake rows, as the composer and the print rule give them. @param {any} s */
const rowsOf = (s) => composeCrisisPage(s).flatMap((sec) => stakeLines(sec.stakes).rows);
/** Every string child of a React element tree (the PDF section renders no DOM). @param {any} node @returns {string[]} */
const strings = (node) => {
  if (node == null || typeof node === 'boolean') return [];
  if (typeof node === 'string' || typeof node === 'number') return [String(node)];
  if (Array.isArray(node)) return node.flatMap(strings);
  if (typeof node.type === 'function' && node.type.name !== 'Line' && node.type.name !== 'Label') return strings(node.type(node.props));
  return strings(node.props?.children);
};
/** The journal's Crisis page lines. @param {any} s */
const journalLines = (s) => {
  const page = buildJournalPages(buildViewModel({ settlement: s }), { settlement: s }).find((p) => p.name === CRISIS_PAGE_COPY.tab);
  const entity = { '&#39;': "'", '&quot;': '"', '&lt;': '<', '&gt;': '>', '&amp;': '&' };
  return String(page?.markdown || '').replace(/\\([\\`*_{}[\]()#+\-.!|>~<])/g, '$1').replace(/&#39;|&quot;|&lt;|&gt;|&amp;/g, (e) => entity[e]).split('\n');
};

describe('K26: a stake row names its power by the one leaf, on the tab, the PDF and the journal', () => {
  it('each census town: the re-formed label prints as the leaf says, never raw; a power already named prints its own name', () => {
    const failures = collectSeedFailures(SEEDS, (seed) => {
      const s = born[seed];
      const rows = rowsOf(s);
      const reformed = rows.find((k) => Object.hasOwn(PROSE_FORMS, k.factionId));
      const plain = rows.find((k) => !Object.hasOwn(PROSE_FORMS, k.factionId));
      const tab = tabOf[seed];
      expect(reformed, `${seed}: the town holds the stake row the table names`).toBeDefined();
      // RE-AIMED 2026-12-24: neighbours with one reason share a row (`crisisPage.js :: stakeRowsOf`), so a power is looked for in the row that names it
      const shared = composeCrisisPage(s).flatMap((sec) => stakeRowsOf(stakeLines(sec.stakes).rows));
      const rowWith = (/** @type {any} */ k) => shared.find((r) => r.powers.some((x) => x.factionId === k.factionId));
      const own = rowWith(reformed); const word = CRISIS_PAGE_COPY.stake[own.stake];
      const said = andList(own.names); // row 1450: with its article
      expect(said.toLowerCase(), `${seed}: by the leaf's name`).toContain(powerNameInSentence(reformed.factionId, false).toLowerCase());
      const raw = said.replace(new RegExp(powerNameInSentence(reformed.factionId, false), 'i'), reformed.factionId);
      // the tab: "<name> <word>: <reason>" (sort 4, N-105 point 5: the middle dot gives way where its halves are one sentence)
      expectAbsentWithAnchor(tab, `${raw} ${word}: ${own.reason}`, `${said} ${word}: ${own.reason}`, `${seed} tab`);
      // the PDF: one Line per row, "<name> <word> · <reason>"
      const pdf = strings(CrisisSections({ settlement: s }));
      expectAbsentWithAnchor(pdf, `${raw} ${word} · ${own.reason}`, `${said} ${word} · ${own.reason}`, `${seed} pdf`);
      // the journal: "- **<name>** <word>: <reason>."
      const journal = journalLines(s);
      expectAbsentWithAnchor(journal, curlyMarks(`- **${raw}** ${word}: ${own.reason}.`), curlyMarks(`- **${said}** ${word}: ${own.reason}.`), `${seed} journal`);
      // KEEP: where the same town prints a power already named, it prints under its own name on all three
      if (plain) {
        // BIRTHS d2: a simpler base name as the doors print it (its article at the head, its verb's number); any other name as before
        const keep = rowWith(plain); const keepName = andList(keep.names); const keepWord = CRISIS_PAGE_COPY.stake[keep.stake];
        expect(keepName.toLowerCase()).toContain(powerNameInSentence(plain.factionId, false).toLowerCase());
        expect(tab, `${seed} tab keeps ${plain.factionId}`).toContain(`${keepName} ${keepWord}: ${keep.reason}`);
        expect(pdf, `${seed} pdf keeps ${plain.factionId}`).toContain(`${keepName} ${keepWord} · ${keep.reason}`);
        expect(journal, `${seed} journal keeps ${plain.factionId}`).toContain(curlyMarks(`- **${keepName}** ${keepWord}: ${keep.reason}.`));
      }
    });
    expectNoSeedFailures(failures, 'each town prints its re-formed stake row by the leaf on every surface');
  }, 300_000);
});
