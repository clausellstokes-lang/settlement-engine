/** @vitest-environment jsdom */
/**
 * verySafeLineFloor.test.jsx — SURVEY S-D-Y1 (the chair's ruling of 15:50 UTC, 2026-11-28; the words for the owner's veto).
 * The Very Safe sentence (`safetyProfile.js`: "Visitors can walk anywhere at any hour, and there is little crime; the {force}
 * sees to that.") printed beside a live crime wave and an organised criminal house. On the OWNER's page it now says:
 *   (i) a crime wave in force: "The {force} keeps order in the streets, but crime is rising all the same."
 *       (no force named: "Order holds in the streets, but crime is rising all the same.")
 *   (ii) an organised criminal house only: "Visitors can walk anywhere at any hour, though what crime there is keeps to the
 *       back rooms; the {force} sees to the streets." (no force named: "…keeps to the back rooms.")
 * THE FLOOR (binding both): a criminal house is hideable by class and a tension is hideable card by card, so a READER's line
 * reads both facts through the veil-invariant floor (`traditions/traditionFloor.js`: the record less every hideable house;
 * the tensions likewise): the reader's line is byte-identical whatever the DM shows or hides, and the owner's still names it.
 *   V:dp-city-26 (a crime wave), V:dp-city-8 (an organised criminal house, no wave), V:dp-town-6 (neither: the control).
 * RE-KEYED 2026-12-23 (d2c40b09df, safe or dangerous: which places are Very Safe and which hold a crime wave), each to the lowest of its
 *   family that shows the case: the wave towns dp-city-8, -104, -143, dp-metropolis-8, -89 to dp-city-26, -82, -90, dp-metropolis-88, -98;
 *   the house town dp-city-26 to dp-city-8. The first wave town stands wherever dp-city-104 stood.
 * S-D-Y1-b (the chair's ruling of 18:55 UTC; the words the chair's, for the owner's veto): a line that cannot vary with the
 * veil makes no claim a shown card can contradict. On a READER's page every stored Very Safe sentence reads "The {force}
 * keeps order in the streets." (no force named: "Order holds in the streets."), the first half of the owner's (i), in every
 * case: the five V towns whose crime wave a reader's page shows (dp-city-26, dp-city-82, dp-city-90, dp-metropolis-88,
 * dp-metropolis-98) no longer read "there is little crime" beside the wave's card.
 * S-D-Y1-d (the chair's ruling of 20:06 UTC, amending Y1-b; READER SURVEY-1B's note, CONFIRMED by its execution): a tension's
 * EXISTENCE IS NEVER HIDDEN (X-21b: a card is never hidden whole, its identity fields stay; only a criminal or clandestine HOUSE
 * hides whole, X-21e), so a reader's line may read the wave: on a READER's page a Very Safe town WITH A CRIME WAVE reads the
 * owner's (i) ("The {force} keeps order in the streets, but crime is rising all the same.", its twin below a village); every
 * other Very Safe town keeps Y1-b's claim-free sentence (an organised house can be hidden whole, so it is not read). The
 * reader's wave is read over the tensions' identity fields alone. The shown-against-hidden arm hides through the VEIL: every
 * History address at once (the old "tensions hidden" plant emptied `currentTensions`, a state no veil can reach, X-21b).
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { galleryPayloadFor, curateModelFor, projectShareVeil, writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { TENSION_IDENTITY } from '../../src/domain/display/verySafeLineShown.js';
import { isHideableHouse } from '../../src/domain/people/cardVeil.js';
import { crimeWaveStands } from '../../src/domain/facts/lawBand.js';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { deriveSafetyLine } from '../../src/domain/display/defenseDisplay.js';

const STORED = /Visitors can walk anywhere at any hour, and there is little crime(?:; the ([^.;]+) sees to that)?\./;
const WAVE = (force) => `The ${force} keeps order in the streets, but crime is rising all the same.`;
const READER = (force) => `The ${force} keeps order in the streets.`;
const HOUSE = (force) => `Visitors can walk anywhere at any hour, though what crime there is keeps to the back rooms; the ${force} sees to the streets.`;

afterEach(() => cleanup());

const born = (seed) => {
  // a seed outside the fixture is born on its family's one config
  const row = TOWNS.find((t) => t.plan === 'V' && t.seed === seed) || { ...TOWNS.find((t) => t.plan === 'V' && t.seed.startsWith(seed.replace(/\d+$/, ''))), seed };
  const b = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
  return withPublicProse(b, composePublicProse(b));
};
/** The Very Safe paragraph's first sentence as printed (the stored one, or a Y1 sentence). */
const verySafeSentence = (text) => (text.match(/(Visitors can walk anywhere at any hour[^.]*\.|The [^.]+ keeps order in the streets(?:, but crime is rising all the same)?\.|Order holds in the streets(?:, but crime is rising all the same)?\.)/) || [null])[0];
const defenseText = (record, owner) => {
  const { container, unmount } = render(owner
    ? <DefenseTab settlement={record} narrativeNote={null} publicDossier={false} playerView={false} />
    : <DefenseTab settlement={record} narrativeNote={null} publicDossier playerView />);
  // the public-order paragraph sits in the collapsed "Criminal Architecture & Public Order" section: open it, as a reader does
  // (opened by default where the town holds crime; a click only where the paragraph is not yet shown)
  if (!verySafeSentence(container.textContent || '')) {
    const heads = [...container.querySelectorAll('button, [role="button"], summary, div, span')].filter((el) => /^Crime and public order/.test(el.textContent || '') && (el.textContent || '').length < 60);
    if (heads.length) fireEvent.click(heads[heads.length - 1]);
  }
  const text = container.textContent || '';
  unmount();
  return text;
};
/**
 * S-D-Y1-d: a share with EVERY History address hidden through the veil itself (the section's class switches, and every event
 * and tension card's card-level hide and each of its field eyes): the page READER SURVEY-1B served on all 122 V wave towns.
 */
const historyHidden = (served) => {
  const history = curateModelFor(served, []).sections.find((sec) => sec.id === 'history');
  const deltas = [...history.switches.map((e) => e.address), ...history.cards.flatMap((c) => [`card:${c.kind}:${c.id}`, ...c.eyes.map((e) => e.address)])]
    .map((address) => ({ address, hidden: true }));
  return { page: projectShareVeil(served, writeShareVeil({}, deltas)), deltas: deltas.length };
};
/**
 * The reader's pages of one record, the rest of the veil held fixed: everything shown, the criminal houses hidden (planted on
 * the record), every History address hidden (through the veil, S-D-Y1-d), both hidden.
 */
const readerPages = (record) => {
  const houses = { ...record, institutions: record.institutions.filter((i) => !isHideableHouse(i)) };
  return {
    'everything shown': galleryPayloadFor(record),
    'criminal houses hidden': galleryPayloadFor(houses),
    'every History address hidden': historyHidden(galleryPayloadFor(record)).page,
    'both hidden': historyHidden(galleryPayloadFor(houses)).page,
  };
};

describe('S-D-Y1: the Very Safe sentence on the owner\'s page, and the reader\'s through the floor', () => {
  /** @type {Record<string, any>} */ const t = {};
  const WAVE_TOWNS = ['dp-city-26', 'dp-city-82', 'dp-city-90', 'dp-metropolis-88', 'dp-metropolis-98'];
  beforeAll(async () => { await loadGenerationLawPayloads(); for (const s of ['dp-city-8', 'dp-town-6', ...WAVE_TOWNS]) t[s] = born(s); }, 600000);

  it('NOT VACUOUS: all three store the Very Safe sentence; one holds a crime wave, one an organised criminal house, one neither', () => {
    for (const s of Object.keys(t)) expect(String(t[s].economicState?.safetyProfile?.safetyDesc)).toMatch(STORED);
    expect(crimeWaveStands(t['dp-city-26'])).toBe(true);
    expect(crimeWaveStands(t['dp-city-8'])).toBe(false);
    expect(t['dp-city-8'].institutions.some((i) => /thieves'? guild|multiple criminal|underground city|front business/i.test(String(i.name)))).toBe(true);
    expect(crimeWaveStands(t['dp-town-6'])).toBe(false);
  });

  it('(i) V:dp-city-26, a crime wave: the owner\'s page says crime is rising', () => {
    const force = t['dp-city-26'].economicState.safetyProfile.safetyDesc.match(STORED)[1];
    expect(verySafeSentence(defenseText(t['dp-city-26'], true))).toBe(WAVE(force));
  });

  it('(ii) V:dp-city-8, an organised criminal house: the owner\'s page says crime keeps to the back rooms', () => {
    const force = t['dp-city-8'].economicState.safetyProfile.safetyDesc.match(STORED)[1];
    expect(verySafeSentence(defenseText(t['dp-city-8'], true))).toBe(HOUSE(force));
  });

  it('the control, V:dp-town-6 (neither): the owner\'s page prints the sentence as stored', () => {
    const stored = t['dp-town-6'].economicState.safetyProfile.safetyDesc.match(STORED)[0];
    expect(verySafeSentence(defenseText(t['dp-town-6'], true))).toBe(stored);
  });

  // S-D-Y1-d re-points Y1-b's case (the ruling amends it; its meaning kept: the reader's line makes no claim the shown wave
  // contradicts): the five V wave towns' reader pages now say the wave, as the owner's (i) does.
  it('S-D-Y1-b/-d: the five V towns whose crime wave a reader\'s page shows: the reader reads the owner\'s (i)', () => {
    const failures = collectSeedFailures(WAVE_TOWNS, (seed) => {
      expect(crimeWaveStands(t[seed]), seed).toBe(true);
      const shown = galleryPayloadFor(t[seed]);
      expect(crimeWaveStands(shown), `${seed}: the wave's card shown`).toBe(true);
      const force = t[seed].economicState.safetyProfile.safetyDesc.match(STORED)[1];
      expect(verySafeSentence(defenseText(shown, false)), seed).toBe(WAVE(force));
    });
    expectNoSeedFailures(failures, 'the reader says the wave the page shows');
  });

  it('S-D-Y1-d: the five V wave towns, EVERY History address hidden through the veil: the wave still stands, the reader prints (i)', () => {
    const failures = collectSeedFailures(WAVE_TOWNS, (seed) => {
      const { page, deltas } = historyHidden(galleryPayloadFor(t[seed]));
      expect(deltas, `${seed}: the hide is not vacuous`).toBeGreaterThan(0);
      expect(crimeWaveStands(page), `${seed}: the wave's existence is never hidden (X-21b)`).toBe(true);
      const force = t[seed].economicState.safetyProfile.safetyDesc.match(STORED)[1];
      expect(verySafeSentence(defenseText(page, false)), seed).toBe(WAVE(force));
    });
    expectNoSeedFailures(failures, 'the reader reads the public wave');
  });

  it('S-D-Y1-d: the reader\'s tension floor is the veil\'s own identity floor of a tension card', () => {
    expect([...TENSION_IDENTITY]).toEqual([...CARD_KINDS.tension.floor]);
  });

  it('S-D-Y1-d: the reader reads the wave over the tensions\' identity fields alone (a tension stripped to them still reads it)', () => {
    const town = t['dp-city-26'];
    const bare = { ...town, history: { ...town.history, currentTensions: town.history.currentTensions.map((x) => ({ type: x.type })) } };
    const force = town.economicState.safetyProfile.safetyDesc.match(STORED)[1];
    expect(String(deriveSafetyLine(galleryPayloadFor(bare), { audience: 'reader' })).startsWith(WAVE(force))).toBe(true);
  });

  it('S-D-Y1-b: the control V:dp-town-6 (neither), on a reader\'s page, reads the same sentence', () => {
    const force = t['dp-town-6'].economicState.safetyProfile.safetyDesc.match(STORED)[1];
    expect(verySafeSentence(defenseText(galleryPayloadFor(t['dp-town-6']), false))).toBe(READER(force));
  });

  const SMALL = ['dp-thorp-41', 'dp-thorp-66', 'dp-thorp-138', 'dp-hamlet-77', 'dp-hamlet-109', 'dp-hamlet-120', 'dp-hamlet-124', 'dp-hamlet-148'];
  it('S-D-Y1-c: the eight small V Very Safe towns: the reader\'s sentence names no streets ("…keeps order here." / "Order holds here.")', async () => {
    for (const seed of SMALL) if (!t[seed]) t[seed] = born(seed);
    const failures = collectSeedFailures(SMALL, (seed) => {
      const m = String(t[seed].economicState.safetyProfile.safetyDesc).match(STORED);
      expect(m, `${seed} stores the Very Safe sentence`).toBeTruthy();
      const want = m[1] ? `The ${m[1]} keeps order here.` : 'Order holds here.';
      expect(String(deriveSafetyLine(galleryPayloadFor(t[seed]), { audience: 'reader' })).startsWith(want), seed).toBe(true);
    });
    expectNoSeedFailures(failures, 'no small place is told about its streets');
  }, 240000);

  it('S-D-Y1-c: a crime wave planted on a small Very Safe town: the owner\'s (i) is the twin without streets', () => {
    const town = t['dp-thorp-41'];
    const planted = { ...town, history: { ...town.history, currentTensions: [...(town.history?.currentTensions || []), { type: 'crime_wave', name: 'Crime Wave' }] } };
    expect(crimeWaveStands(planted)).toBe(true);
    const force = String(town.economicState.safetyProfile.safetyDesc).match(STORED)[1];
    expect(String(deriveSafetyLine(planted, { audience: 'owner' })).startsWith(`The ${force} keeps order, but crime is rising all the same.`)).toBe(true);
  });

  // S-D-Y1-d: the wave town's reader reads (i) under every hide, the house town Y1-b's claim-free sentence under every hide;
  // the house town's owner line still names the house the reader's never does.
  for (const [seed, want] of [['dp-city-26', WAVE], ['dp-city-8', READER]]) {
    it(`SECURITY, V:${seed}: the reader's line is byte-identical shown against hidden`, () => {
      const lines = Object.entries(readerPages(t[seed])).map(([page, served]) => [page, verySafeSentence(defenseText(served, false))]);
      const force = t[seed].economicState.safetyProfile.safetyDesc.match(STORED)[1];
      expectNoSeedFailures(collectSeedFailures(lines, ([page, line]) => { expect(line, page).toBe(want(force)); }), 'every reader page reads one sentence');
      if (seed === 'dp-city-8') expect(verySafeSentence(defenseText(t[seed], true))).not.toBe(lines[0][1]); // anchored: (ii) above is the owner's
    });
  }
});
