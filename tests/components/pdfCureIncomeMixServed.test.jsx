/** @vitest-environment jsdom */
/**
 * pdfCureIncomeMixServed.test.jsx — PDF-CURE D-13b (the fifteenth chair's ruling, 2026-12-05; VETOABLE by the owner).
 *
 * THE PLAYERS' PAGE COUNTS ITS INCOME MIX FROM THE ROWS IT SHOWS. The public economy stamp's income-mix lens (DS-ECO-12:
 * "one source carries the town" / "two or three between them" / "a broad spread") was drawn on the owner's income rows,
 * while the players' page (the party link at its resting share veil) prints the rows of the SERVED record, which leave out
 * a hidden house's row: the stamp described a living the page's own rows contradict. The composer now hands the economy
 * sites the served record's rows (`incomeFrom: ctx.servedRecord`); the lens keys on the leader's share as each row prints
 * it (the veil filters rows, it never re-weighs them), and no wording of the lens states a remainder. Measured: 104 of 600
 * births at the criminal dial, 31 of 600 at the defaults, each the one unit `economy:economics :: incomeMix`; the owner's
 * desk 0 moved. A share whose veil the owner moves after the save prints by its own veil until the next save.
 *
 * Beside it, held here: the shadow-economy line prints nothing at rest; and the NAMED LIMIT (the chair's ruling): on the
 * players' page three defence sentences (how the town would meet a raid, how its law answers offenders, the state of public
 * order) are worded from the town's full record; in about 1 town in 100 they read harsher or calmer than the houses the page
 * shows would suggest; they name nothing the page hides. A change to that is a decision, so it reds here.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { economyDeskRead } from '../../src/components/new/economyDeskRead.js';
import { incomeMixPoolKey } from '../../src/domain/display/stateProse/economyStateProse.js';
import { speakTierNoun } from '../../src/domain/display/stateProse/stateProseKernel.js';
import { tierNounFor } from '../../src/domain/display/stateProse/weaveBlock.js';
import { defenseDeskRead } from '../../src/components/new/defenseDeskRead.js';
import { guardLineToShip, withGuardLineShipped } from '../../src/domain/display/defenseDisplay.js';
import { courtHoldersOf } from '../../src/domain/facts/defence.js';
import { criminalStructureOf } from '../../src/components/new/deskHostArgs.js';
import { publicVeiledRecordOf } from '../../src/domain/display/publicSafe.js';
import { shippedProseOf } from '../../src/domain/display/publicProse.js';
import { variantByVid } from '../helpers/drawnProse.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse, publicProseOf } from '../../src/domain/display/publicProse.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {} };
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** A birth at the criminal dial (the measure's corpus), by its index. @param {number} i */
const crim = (i) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...RIDERS, priorityCriminal: 90, settType: TIERS[i % TIERS.length] }), null, { seed: `rc-d13-${i}`, customContent: {} });
/** A birth at the defaults. @param {string} seed @param {string} size @param {object} [law] an older law, handed on purpose */
const create = (seed, size, law = {}) => generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, ...RIDERS, _randomizePriorities: true, settType: size }), ...law }, null, { seed, customContent: {} });
/** The players' page as the party link builds it. @param {any} owner */
const pageOf = (owner) => projectShareVeil(toPublicSafe(withPublicProse(owner, composePublicProse(owner))), writeShareVeil({}, []));
/** The served record the composer counts from. @param {any} owner */
const servedOf = (owner) => projectShareVeil(toPublicSafe(owner), writeShareVeil({}, []));
/** @param {any} page */
const stampedMix = (page) => /** @type {any} */ (publicProseOf(page, 'economy:economics'))?.incomeMix?.sentence ?? null;

/** The birth the court is laid in by hand (THE NAMED LIMIT): the first of the corpus with no court and a house its page does not list. */
const LAID = 12;
const TWO = 'INCOME MIX: two or three sources between them';
const ONE = 'INCOME MIX: one source carries the town';
const BROAD = 'INCOME MIX: a broad spread, no leader';
/** One income-mix variant as the desk prints it (the annex row by its stable id; the tier noun spoken). @param {string} poolKey @param {number} vid @param {any} town */
const mixLine = (poolKey, vid, town) => speakTierNoun(variantByVid({ leaf: 'economy', blockId: 'DS-ECO-12', poolKey, vid, slots: { settlement: town.name } }), tierNounFor(town.tier));
// RE-AIMED 2026-12-22 (RUN 2, the players' figures, aacdaf11cc: every share a players' page prints is a share of the rows that page prints, and they sum to 100):
// the rows are weighed anew over what the page shows, so the three towns named before (5, 16, 35) count alike on both sides; the three below are the
// first of rc-d13-0..1500 whose count the page's rows change: Midthage, Kulubtzin, Hosapattana.
// RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): Kulubtzin's (207) two counts agree now; rc-d13-131, Saetersti, is the lowest whose count
// the page's rows change today, and takes its place.
// [index, the owner's line (pool, vid), the stamp's line (pool, vid)]
const MOVED = /** @type {Array<[number, [string, number], [string, number]]>} */ ([
  [131, [ONE, 2], [TWO, 1]],
  [135, [TWO, 3], [BROAD, 3]],
  [710, [TWO, 1], [ONE, 6]],
]);

describe('D-13b: the players\' page counts its income mix from the rows it shows', () => {
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    window.matchMedia = window.matchMedia || (() => /** @type {any} */ ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  });

  test('Saetersti, Midthage, Hosapattana: the stamp reads the page\'s rows; the owner\'s own view is as before', () => {
    const failures = collectSeedFailures(MOVED, ([i, was, now]) => {
      const owner = crim(i);
      const before = mixLine(was[0], was[1], owner), after = mixLine(now[0], now[1], owner);
      const page = pageOf(owner);
      expect(incomeMixPoolKey(owner.economicState.incomeSources), `${owner.name}: the owner's rows (non-vacuity)`).not.toBe(incomeMixPoolKey(page.economicState.incomeSources));
      expect(stampedMix(page), owner.name).toBe(after);
      expect(/** @type {any} */ (economyDeskRead(owner, { playerView: true, tier: owner.tier })).incomeMix?.sentence, `${owner.name}: the owner's player view`).toBe(before);
    });
    expectNoSeedFailures(failures, 'the stamp counts the page\'s rows');
  }, 180000);

  test('THE STANDING ARM: over the corpus, every stamp is the draw on the page\'s rows, its pool the rows\' own', () => {
    const ids = Array.from({ length: 30 }, (_, k) => k).concat([131, 135, 710]);
    let moved = 0;
    const failures = collectSeedFailures(ids, (i) => {
      const owner = crim(i);
      const page = pageOf(owner);
      const served = servedOf(owner);
      const drawn = /** @type {any} */ (economyDeskRead(owner, { playerView: true, tier: owner.tier, exportsFrom: served, incomeFrom: served })).incomeMix;
      expect(stampedMix(page), owner.name).toBe(drawn?.sentence ?? null);
      expect(drawn?.provenance?.poolKey ?? null, owner.name).toBe(incomeMixPoolKey(page.economicState?.incomeSources));
      if (incomeMixPoolKey(owner.economicState?.incomeSources) !== incomeMixPoolKey(page.economicState?.incomeSources)) moved += 1;
    });
    expectNoSeedFailures(failures, 'the stamp and the page\'s rows are one count');
    expect(moved, 'towns whose rows the veil changes (non-vacuity)').toBeGreaterThan(2);
  }, 600000);

  test('the stamp carries no record: sentences only', () => {
    const stamp = JSON.stringify(composePublicProse(crim(5)));
    for (const key of ['"incomeSources"', '"economicState"', '"incomeFrom"', '"exportsFrom"', '"institutions"']) expectAbsentWithAnchor(stamp, key, '"incomeMix"', 'the stamp');
  }, 60000);

  test('the shadow-economy line prints nothing on the players\' page at rest (Tlacatlaxco; the owner\'s page prints it)', () => {
    // RE-AIMED 2026-12-22 (RUN 2, a sample that moved): crim(4) is the first of the corpus whose owner's page prints the line (was crim(0), Damen)
    const owner = crim(4);
    const page = pageOf(owner);
    const shadowLine = (/** @type {any} */ s, /** @type {boolean} */ pub) => {
      const { container } = render(<EconomicsTab economicState={s.economicState} settlement={s} narrativeNote={null} publicDossier={pub} playerView={pub} />);
      const node = container.querySelector('[data-testid="economics-shadow-economy-line"]');
      const text = container.textContent || '';
      cleanup();
      return { line: node ? node.textContent : null, text };
    };
    expect(shadowLine(owner, false).line, 'the owner\'s page prints it (non-vacuity)').toBeTruthy();
    const players = shadowLine(page, true);
    expect(players.text.length, 'the players\' tab renders').toBeGreaterThan(100);
    expect(players.line).toBeNull();
  }, 120000);

  test('THE NAMED LIMIT: three defence sentences are worded from the full record, and name nothing the page hides', () => {
    // RE-AIMED 2026-12-22 (RUN 2, the chair's word of 21:55 UTC): no birth of today meets the second sentence's own condition (a court whose holder
    // the page does not list; 1,500 read), so it is asked of a record laid by hand: a birth with no court, one of its houses given the court's service.
    const courtLaidByHand = () => {
      const owner = structuredClone(crim(LAID));
      expect(courtHoldersOf(owner), 'anchored: the birth holds no court').toEqual([]);
      const listed = new Set((servedOf(owner).institutions || []).map((/** @type {any} */ x) => x?.name));
      const house = (owner.institutions || []).find((/** @type {any} */ x) => !listed.has(x?.name));
      owner.availableServices = { ...owner.availableServices, legal: [...(owner.availableServices?.legal || []), { name: 'Dispute arbitration', institution: house.name, desc: 'Quarrels are heard and settled.' }] };
      expect(courtHoldersOf(owner), 'anchored: the court is laid').toEqual([house.name]);
      return owner;
    };
    // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): on both sides the page words Karak al-Hawa's (rc-d13-686) posture and Fionnbeag's
    // (pdfcure-city-66) public order alike now; the lowest where the two part are rc-d13-219 and, under law 2 still, pdfcure-city-282
    // [the birth, the lens, the unit] (Ruba Selam's posture, the laid record's law, Ile-pupa's public order: each reads harsher or calmer
    // than the houses the page shows would suggest)
    const cases = /** @type {Array<[() => any, string, string]>} */ ([
      // RE-KEYED 2026-12-25 (slips-defence words the posture anew): rc-d13-219's (Devasandra) two agree now; 649, Ruba Selam, is the lowest whose rows would word it otherwise
      [() => crim(649), 'posture', 'posture'],
      [courtLaidByHand, 'threat', 'internal'],
      // RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126: every major power for every settlement): on both sides the page words Ardwick's public order alike now, as it
      // does for each of pdfcure-city-0..134 and rc-d13-0..112; the same seed is born under law 2, where the two still part (its name there is Fionnbeag)
      [() => create('pdfcure-city-282', 'city', { _seatLawVersion: 2 }), 'state', 'publicOrder'],
    ]);
    /** The defence desk's draw of one unit on a record, as the composer's site draws it. @param {any} s @param {string} lens @param {string} unit */
    const defenceDraw = (s, lens, unit) => {
      const csd = criminalStructureOf(publicVeiledRecordOf(s));
      const drawn = defenseDeskRead(s, { playerView: true, tier: s?.tier, crimStructure: csd?.key ?? null, veiledRecord: publicVeiledRecordOf(s) })[lens];
      // 2026-12-26: the guard's line beside the posture ships finished (publicProseCompose.js, the posture's site), so it is finished here as well
      return JSON.stringify(/** @type {any} */ (shippedProseOf(lens === 'posture' ? withGuardLineShipped(drawn, guardLineToShip(s, servedOf(s))) : drawn))?.[unit] ?? null);
    };
    const failures = collectSeedFailures(cases, ([born, lens, unit]) => {
      const owner = born();
      const page = pageOf(owner);
      const shipped = /** @type {any} */ (publicProseOf(page, `defense:${lens}`))?.[unit];
      const served = { ...servedOf(owner), _seed: owner._seed, seed: owner.seed, id: owner.id };
      expect(JSON.stringify(shipped ?? null), `${owner.name} ${unit}: the owner's draw`).toBe(defenceDraw(owner, lens, unit));
      expect(defenceDraw(served, lens, unit), `${owner.name} ${unit}: the page's rows would word it otherwise (non-vacuity)`).not.toBe(JSON.stringify(shipped ?? null));
      // no withheld name: a house, a power or a person the owner's record holds and the page does not
      const shown = new Set([...(page.institutions || []).map((/** @type {any} */ x) => x?.name), ...(page.powerStructure?.factions || []).map((/** @type {any} */ x) => x?.faction), ...(page.npcs || []).map((/** @type {any} */ x) => x?.name)]);
      const withheld = [...(owner.institutions || []).map((/** @type {any} */ x) => x?.name), ...(owner.powerStructure?.factions || []).map((/** @type {any} */ x) => x?.faction), ...(owner.npcs || []).map((/** @type {any} */ x) => x?.name)]
        .filter((n) => typeof n === 'string' && n.length >= 3 && !shown.has(n));
      expect(withheld.length, `${owner.name}: something is withheld (non-vacuity)`).toBeGreaterThan(0);
      const text = JSON.stringify(shipped).toLowerCase();
      expect(withheld.filter((n) => text.includes(n.toLowerCase())), owner.name).toEqual([]);
    });
    expectNoSeedFailures(failures, 'the named limit holds');
  }, 240000);
});
