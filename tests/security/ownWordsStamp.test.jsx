/** @vitest-environment jsdom */
/**
 * ownWordsStamp.test.jsx — SURVEY S-D-Y1-e (the chair's ruling, as the ruling reader amended it, 2026-11-29 00:03 UTC):
 * A DM's OWN WORDS ARE NEVER RE-ANSWERED ON A READER's PAGE.
 *
 * THE FAULT (READER SURVEY-1B, 22:53 UTC; SURVEY-FINAL's measure, 22:59 UTC): the view-time rewrites of the safety line and
 * the guard line ask the record THE PAGE IS HANDED whether the DM edited the field (`isEdited(settlement, path)`). A reader's
 * page is handed the projection, which never carries the settlement's own ledger, so a DM's typed words were re-answered:
 * on 34 edited fixture towns 17 safety lines and 2 guard lines (V dp-city-8: the first sentence the DM kept replaced by
 * "The garrison and city watch keeps order in the streets, …"). And `safetyLineSaidOnce` (the Defense tab's third telling)
 * asked no ledger at all: C dp-thorp-13's typed "No stable governing authority; whoever holds sway …" printed trimmed on the
 * owner's page and the reader's.
 *
 * THE CURE (`display/ownWords.js`): the owner's stamp (`publicProse`, drawn at every save) carries `ownWords`, FIXED KEYS
 * set `true` for the edited fields of a CLOSED list of two (`safetyDesc`, `guardEffectivenessDesc`): never a path string
 * (strings under the stamp are masked text), never an original, a value or a date. ONE helper, `isOwnWords(record, path,
 * audience)`: an OWNER's page asks the ledger alone, a READER's page the stamp alone; a stamp with no `ownWords` key fails
 * closed for the reader only (both fields AS STORED, no re-answer, until stamped again). Every view-time rewrite of the two
 * fields stands behind it: `deriveSafetyLine`, `guardLineAsPrinted` (`deriveGuardAssessment`), `safetyLineSaidOnce`.
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { galleryPayloadFor, projectShareVeil, writeShareVeil, curateModelFor } from '../../src/domain/display/galleryVeil.js';
import { applyUserEdit } from '../../src/domain/userEdits.js';
import { deriveSafetyLine, deriveGuardAssessment } from '../../src/domain/display/defenseDisplay.js';
import { safetyLineSaidOnce } from '../../src/domain/display/guardLineUnderTheLaw.js';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { OWN_WORDS, isOwnWords, ownWordsStampOf } from '../../src/domain/display/ownWords.js';
import { crimeWaveStands } from '../../src/domain/facts/lawBand.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

afterEach(() => cleanup());

const SAFETY = 'economicState.safetyProfile.safetyDesc';
const GUARD = 'economicState.safetyProfile.guardEffectivenessDesc';
const AT = { editedAt: '2026-11-29T00:00:00Z' };
const bornOf = (plan, seed) => {
  const row = TOWNS.find((t) => t.plan === plan && t.seed === seed) || { seed, config: { settType: 'hamlet' } }; // the guard line's hamlet stands outside the fixture
  return generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
};
/** The owner's record after a DM's edit, stamped as the save stamps it. */
const editedAndStamped = (born, path, typed) => {
  const town = structuredClone(born);
  applyUserEdit(town, path, typed, AT);
  return withPublicProse(town, composePublicProse(town));
};
/** The three reader pages of a stamped owner record: a fresh share, the party link, the gallery payload. */
const readerPages = (owner) => ({
  'fresh share': toPublicSafe(owner),
  'party link': projectShareVeil(toPublicSafe(owner), writeShareVeil(null, [])),
  'gallery payload': galleryPayloadFor(owner),
});
/** The Defense tab's text, the public-order section opened (as `verySafeLineFloor.test.jsx` reads it). */
const defenseText = (record, owner) => {
  const { container, unmount } = render(owner
    ? <DefenseTab settlement={record} narrativeNote={null} publicDossier={false} playerView={false} />
    : <DefenseTab settlement={record} narrativeNote={null} publicDossier playerView />);
  // the section may open by default (a town with crime) or not: read the page before and after one click, keep the fuller
  const before = container.textContent || '';
  const heads = [...container.querySelectorAll('button, [role="button"], summary, div, span')].filter((el) => /^Crime and public order/.test(el.textContent || '') && (el.textContent || '').length < 60);
  if (heads.length) fireEvent.click(heads[heads.length - 1]);
  const after = container.textContent || '';
  unmount();
  return after.length >= before.length ? after : before;
};

describe('S-D-Y1-e: a DM\'s own words on a reader\'s page', () => {
  /** @type {Record<string, any>} */ const t = {};
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    for (const [p, s] of [['V', 'dp-city-8'], ['V', 'dp-town-100'], ['V', 'dp-hamlet-41'], ['C', 'dp-thorp-13'], ['V', 'dp-city-104'], ['V', 'dp-city-26']]) t[`${p}:${s}`] = bornOf(p, s);
  }, 600000);

  it('THE CLOSED LIST: the stamp carries fixed keys set true for the two fields alone, both directions', () => {
    expect([...OWN_WORDS.keys()]).toEqual([SAFETY, GUARD]);
    const town = structuredClone(t['V:dp-city-8']);
    expect(ownWordsStampOf(town)).toEqual({}); // none edited
    applyUserEdit(town, 'arrivalScene', 'A DM\'s own arrival.', AT);
    applyUserEdit(town, 'pressureSentence', 'A DM\'s own pressure.', AT);
    expect(ownWordsStampOf(town), 'another edited path never enters').toEqual({});
    applyUserEdit(town, SAFETY, 'A DM\'s own safety line.', AT);
    expect(ownWordsStampOf(town)).toEqual({ safetyDesc: true });
    applyUserEdit(town, GUARD, 'A DM\'s own guard line.', AT);
    expect(ownWordsStampOf(town)).toEqual({ safetyDesc: true, guardEffectivenessDesc: true });
    const stamp = composePublicProse(town);
    expect(stamp.ownWords).toEqual({ safetyDesc: true, guardEffectivenessDesc: true });
    expect(JSON.stringify(stamp.ownWords)).not.toMatch(/economicState|A DM|2026/); // anchored: the line above shows the stamp holds both keys; no path, no value, no date
    expect(() => isOwnWords(town, 'arrivalScene', 'reader')).toThrow(); // a path off the list is a caller's fault
  });

  it('THE HELPER: the owner asks the ledger alone; the reader the stamp alone; a stamp without the key fails closed for the reader only', () => {
    const edited = editedAndStamped(t['V:dp-city-8'], SAFETY, 'Typed.');
    const page = toPublicSafe(edited);
    expect(isOwnWords(edited, SAFETY, 'owner')).toBe(true);
    expect(isOwnWords(page, SAFETY, 'reader')).toBe(true);
    expect(isOwnWords(page, GUARD, 'reader')).toBe(false); // stamped, not edited
    const plain = withPublicProse(t['V:dp-city-8'], composePublicProse(t['V:dp-city-8']));
    expect(isOwnWords(plain, SAFETY, 'owner')).toBe(false);
    expect(isOwnWords(toPublicSafe(plain), SAFETY, 'reader')).toBe(false); // an empty list is "none edited"
    const oldStamp = { ...plain, publicProse: { v: plain.publicProse.v, blocks: plain.publicProse.blocks } };
    expect(isOwnWords(toPublicSafe(oldStamp), SAFETY, 'reader'), 'no ownWords key: as stored').toBe(true);
    expect(isOwnWords(oldStamp, SAFETY, 'owner'), 'the owner never takes the fail-closed arm').toBe(false);
    const oldEdited = { ...edited, publicProse: { v: edited.publicProse.v, blocks: edited.publicProse.blocks } };
    expect(isOwnWords(oldEdited, SAFETY, 'owner')).toBe(true);
  });

  it('V:dp-city-8, the DM keeps the stored first sentence and adds their own: every reader page prints it as typed', () => {
    const stored = String(t['V:dp-city-8'].economicState.safetyProfile.safetyDesc);
    const typed = `${stored.split(/(?<=\.)\s/)[0]} The DM's own second sentence.`;
    const owner = editedAndStamped(t['V:dp-city-8'], SAFETY, typed);
    expect(deriveSafetyLine(owner, { audience: 'owner' })).toBe(typed);
    const failures = collectSeedFailures(Object.entries(readerPages(owner)), ([page, served]) => {
      expect(deriveSafetyLine(served, { audience: 'reader' }), page).toBe(typed);
      expect(defenseText(served, false), `${page}: the Defense tab`).toContain(typed);
    });
    expectNoSeedFailures(failures, 'the DM\'s words on every reader page');
  });

  it('V:dp-town-100 (BAR6\'s foothold clause, the line\'s own fault): the reader prints the DM\'s edit as typed', () => {
    const stored = String(t['V:dp-town-100'].economicState.safetyProfile.safetyDesc).trim();
    const typed = `${stored} The DM adds a sentence.`;
    const owner = editedAndStamped(t['V:dp-town-100'], SAFETY, typed);
    expect(deriveSafetyLine(toPublicSafe(withPublicProse(t['V:dp-town-100'], composePublicProse(t['V:dp-town-100']))), { audience: 'reader' })).not.toBe(stored); // NOT VACUOUS: unedited and stamped, the line is re-answered
    expectNoSeedFailures(collectSeedFailures(Object.entries(readerPages(owner)), ([page, served]) => {
      expect(deriveSafetyLine(served, { audience: 'reader' }), page).toBe(typed);
    }), 'as typed');
  });

  // RE-AIMED 2026-12-23 (ea521f2beb, R127): was V:dp-hamlet-77, whose line was re-answered in one letter alone (organised, organized) and is spelled so at
  // its source now. dp-hamlet-41 is the first hamlet whose guard line is truly re-answered: the heads of households no longer settle a quarrel.
  it('V:dp-hamlet-41, the guard line: the reader prints the DM\'s edit as typed', () => {
    const stored = String(t['V:dp-hamlet-41'].economicState.safetyProfile.guardEffectivenessDesc).trim();
    const typed = `${stored} The DM adds a sentence.`;
    const owner = editedAndStamped(t['V:dp-hamlet-41'], GUARD, typed);
    expect(deriveGuardAssessment(toPublicSafe(withPublicProse(t['V:dp-hamlet-41'], composePublicProse(t['V:dp-hamlet-41']))), { audience: 'reader' })).not.toBe(stored); // NOT VACUOUS: unedited and stamped, the line is re-answered
    expect(deriveGuardAssessment(owner, { audience: 'owner' })).toBe(typed);
    expectNoSeedFailures(collectSeedFailures(Object.entries(readerPages(owner)), ([page, served]) => {
      expect(deriveGuardAssessment(served, { audience: 'reader' }), page).toBe(typed);
      expect(defenseText(served, false), `${page}: the Defense tab`).toContain(typed);
    }), 'as typed');
  });

  it('C:dp-thorp-13, the DM types the engine\'s own "No stable governing authority; …": the Defense tab keeps it, owner and reader', () => {
    const town = t['C:dp-thorp-13'];
    expect(String(town.powerStructure?.stability)).toMatch(/no stable governing authority/i); // NOT VACUOUS: the trim's own condition
    const typed = 'No stable governing authority; whoever holds sway decides what rules apply, and that changes. The DM says the rest.';
    const owner = editedAndStamped(town, SAFETY, typed);
    expect(safetyLineSaidOnce(deriveSafetyLine(owner, { audience: 'owner' }), owner, { audience: 'owner' })).toBe(typed);
    expect(defenseText(owner, true), 'the owner\'s Defense tab').toContain(typed);
    const served = toPublicSafe(owner);
    expect(safetyLineSaidOnce(deriveSafetyLine(served, { audience: 'reader' }), served, { audience: 'reader' })).toBe(typed);
    expect(defenseText(served, false), 'the reader\'s Defense tab').toContain(typed);
  });

  it('SECURITY, V:dp-city-104 edited: the reader\'s line is the DM\'s words under every hide (the veil arm, extended)', () => {
    const stored = String(t['V:dp-city-104'].economicState.safetyProfile.safetyDesc);
    const typed = `${stored.split(/(?<=\.)\s/)[0]} The DM's own second sentence.`;
    const owner = editedAndStamped(t['V:dp-city-104'], SAFETY, typed);
    const shown = galleryPayloadFor(owner);
    const history = curateModelFor(shown, []).sections.find((sec) => sec.id === 'history');
    const deltas = [...history.switches.map((e) => e.address), ...history.cards.flatMap((c) => [`card:${c.kind}:${c.id}`, ...c.eyes.map((e) => e.address)])].map((address) => ({ address, hidden: true }));
    const pages = { 'everything shown': shown, 'the default veil': projectShareVeil(toPublicSafe(owner), writeShareVeil(null, [])), 'every History address hidden': projectShareVeil(shown, writeShareVeil({}, deltas)) };
    expectNoSeedFailures(collectSeedFailures(Object.entries(pages), ([page, served]) => {
      expect(deriveSafetyLine(served, { audience: 'reader' }), page).toBe(typed);
    }), 'one line, the DM\'s, under every hide');
  });

  it('THE DEFAULT FAILS CLOSED (the chair, 01:40 UTC): with NO audience stated a caller can never rewrite a DM\'s words', () => {
    const stored = String(t['V:dp-town-100'].economicState.safetyProfile.safetyDesc).trim();
    const plain = withPublicProse(t['V:dp-town-100'], composePublicProse(t['V:dp-town-100']));
    expect(deriveSafetyLine(plain, { audience: 'owner' })).not.toBe(stored); // NOT VACUOUS: the owner's page re-answers it
    expect(isOwnWords(plain, SAFETY)).toBe(true);
    expect(deriveSafetyLine(plain), 'unedited, no audience: as stored').toBe(stored);
    const edited = editedAndStamped(t['V:dp-town-100'], SAFETY, `${stored} The DM adds a sentence.`);
    expect(deriveSafetyLine(edited), 'edited, no audience: as typed').toBe(`${stored} The DM adds a sentence.`);
    const guard = String(t['V:dp-hamlet-41'].economicState.safetyProfile.guardEffectivenessDesc).trim();
    const thorp = withPublicProse(t['V:dp-hamlet-41'], composePublicProse(t['V:dp-hamlet-41']));
    expect(deriveGuardAssessment(thorp, { audience: 'owner' })).not.toBe(guard); // NOT VACUOUS
    expect(deriveGuardAssessment(thorp), 'the guard line, no audience: as stored').toBe(guard);
    const c13 = t['C:dp-thorp-13'];
    const trimmed = 'No stable governing authority; whoever holds sway decides what rules apply, and that changes.';
    expect(safetyLineSaidOnce(trimmed, c13, { audience: 'owner' })).not.toBe(trimmed); // NOT VACUOUS: the owner's page trims the engine's own clause
    expect(safetyLineSaidOnce(trimmed, c13), 'safetyLineSaidOnce, no audience: as handed').toBe(trimmed);
  });

  it('an unedited town moves nothing: its reader line is the stamped reading, as before', () => {
    // RE-KEYED 2026-12-23 from V:dp-city-104, which is no longer Very Safe with a crime wave (d2c40b09df, safe or dangerous): the lowest dp-city-# that is
    const plain = withPublicProse(t['V:dp-city-26'], composePublicProse(t['V:dp-city-26']));
    expect(crimeWaveStands(plain), 'premise: a crime wave stands').toBe(true);
    expect(String(plain.economicState.safetyProfile.safetyDesc), 'premise: the town is Very Safe').toMatch(/^Visitors can walk anywhere at any hour, and there is little crime/);
    expect(String(deriveSafetyLine(galleryPayloadFor(plain), { audience: 'reader' }))).toMatch(/keeps order in the streets, but crime is rising all the same\./); // Y1-d's (i), unmoved
  });
});
