/** @vitest-environment jsdom */
/**
 * dmEditDefenseCopyByName.test.jsx — SURVEY S-E-5 (the chair's ruling of 19:55 UTC, 2026-11-28, on READER SURVEY-1's finding
 * 8): S-A-5 matched a Defense copy to its house by catalogue id, which many copies lack (214 C | 265 V), so a house edited
 * after a reopen printed generated words on the Defense surfaces. A copy with NO catalogue id matches its house by NAME when
 * exactly one roster house holds that name; two answer neither (S-A-5's rule).
 *   C:dp-town-5, its Barracks edited after a reopen (RE-KEYED 2026-12-23 from C:dp-town-2, which has no Barracks since 3d53e4737e,
 *   what stands where: the lowest dp-town-# whose one Barracks has a Defense copy with no catalogue id).
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { applyUserEdit } from '../../src/domain/userEdits.js';
import { institutionDescShown } from '../../src/domain/display/institutionDescShown.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';

const TYPED = 'The barracks as our table plays it: a hall of drill and grumbling.';
const HOUSE = 'Barracks';
afterEach(() => cleanup());

/** Every Defense copy of the house, whatever its kind. */
const copiesOf = (r) => Object.values(r.defenseProfile?.institutions || {}).flatMap((rows) => (Array.isArray(rows) ? rows : [])).filter((c) => c?.name === HOUSE);

describe('S-E-5: a copy with no catalogue id matches its house by name', () => {
  /** @type {any} */ let reopened;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const row = TOWNS.find((t) => t.plan === 'C' && t.seed.startsWith('dp-town-')); // the family's one config: dp-town-5 stands outside the fixture
    const b = generateSettlementPipeline(birthConfig(row.config), null, { seed: 'dp-town-5', customContent: {} });
    expect(b.institutions.filter((i) => i.name === HOUSE).length, 'premise: the town holds one Barracks').toBe(1);
    reopened = JSON.parse(JSON.stringify(withPublicProse(b, composePublicProse(b))));
    applyUserEdit(reopened.institutions.find((i) => i.name === HOUSE), 'desc', TYPED, { editedAt: '2026-11-28T20:40:00Z' });
  }, 180000);

  it('NOT VACUOUS: one roster house holds the name; its Defense copy carries no catalogue id and the stored line', () => {
    expect(reopened.institutions.filter((i) => i.name === HOUSE).length).toBe(1);
    const copies = copiesOf(reopened);
    expect(copies.length).toBeGreaterThan(0);
    expect(copies.every((c) => !c.catalogId)).toBe(true);
    expect(copies.every((c) => c.desc !== TYPED)).toBe(true);
  });

  it('the copy prints the DM\'s words: the one reader, the owner\'s Defense tab, the PDF\'s Defense chapter, Foundry\'s page', () => {
    for (const c of copiesOf(reopened)) expect(institutionDescShown(c, reopened, { audience: 'owner' })).toBe(TYPED); // seed-loop: collected — the copies of one house, the NOT VACUOUS arm counts them
    const { container, unmount } = render(<DefenseTab settlement={reopened} narrativeNote={null} />);
    const tab = container.textContent || ''; unmount();
    expect(tab).toContain(TYPED);
    const s = printRecordOf(reopened, { audience: 'owner' });
    const vm = buildViewModel({ settlement: s });
    expect(JSON.stringify(vm.defense)).toContain(TYPED);
    const page = buildJournalPages(vm, { settlement: s }).find((p) => p.name === 'Defence');
    expect(JSON.stringify(page)).toContain(TYPED);
  });

  it('two roster houses holding the name answer neither (the copy keeps its own line)', () => {
    const twin = { ...reopened, institutions: [...reopened.institutions, { ...reopened.institutions.find((i) => i.name === HOUSE), _userEdits: undefined, desc: 'Another barracks.' }] };
    for (const c of copiesOf(twin)) expect(institutionDescShown(c, twin, { audience: 'owner' })).not.toBe(TYPED); // anchored: the arm above prints TYPED for the same copy with one house of the name; seed-loop: collected — the copies of one house
  });
});
