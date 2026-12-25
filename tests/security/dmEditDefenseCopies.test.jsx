/** @vitest-environment jsdom */
/**
 * dmEditDefenseCopies.test.jsx — SURVEY S-A-5 (the chair's ruling on the survey's reader's landing-stopper): A HOUSE's COPY IS
 * THE SAME HOUSE. A DM's edited description is printed as typed on EVERY surface, whichever object holds the text: the house
 * on `institutions[]` and its copy on `defenseProfile.institutions.<kind>[]` (one object at birth, two after a save).
 *
 * RE-KEYED 2026-12-25: C:dp-town-10 -> V:dp-town-107, for dp-town-10 stands within town walls today and its line of the gates is
 * true there; of the fixture's towns with a Town watch, dp-town-107 alone has neither walls nor gates.
 * The reader's plant: V:dp-town-107 (no gates; C:dp-town-10, Yuguan, at first), the Town watch's description typed through `applyUserEdit` as the
 * table line the final record refuses, "Part-time guards who walk the night and hold the gates." (`needs: gate`), whose
 * twin the final record prints, "…keep the peace.". Eight surfaces (the owner's Institutions and Defense tabs, the same two
 * tabs on a reader's shared page, the PDF's Institutions and Defense chapters, Foundry's Institutions and "Defense &
 * Security" pages), each read BORN (edited in memory) and SAVED (the edited record through JSON, as a save and a reopen
 * hand it back): 16 readings. And the third case the copies hold under: edited AFTER the reopen (the copy keeps the
 * stored line, the house carries the DM's words).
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
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';

const TYPED = 'Part-time guards who walk the night and hold the gates.';
const REANSWERED = 'Part-time guards who walk the night and keep the peace.';
const HOUSE = 'Town watch';

afterEach(() => cleanup());

const partyLink = (record) => projectShareVeil(toPublicSafe(record), writeShareVeil(null, []));
const textOf = (el) => { const { container, unmount } = render(el); const t = container.textContent || ''; unmount(); return t; };
const pdfOf = (record) => buildViewModel({ settlement: printRecordOf(record, { audience: 'owner' }) });
const foundryOf = (record) => { const s = printRecordOf(record, { audience: 'owner' }); return buildJournalPages(buildViewModel({ settlement: s }), { settlement: s }); };
const pageText = (pages, name) => String(pages.find((p) => p.name === name)?.text?.content ?? JSON.stringify(pages.find((p) => p.name === name) ?? null));

/** The eight surfaces of one record: the text each prints for the house. */
const SURFACES = {
  'owner Institutions tab': (r) => textOf(<InstitutionsTab settlement={r} />),
  'owner Defense tab': (r) => textOf(<DefenseTab settlement={r} narrativeNote={null} />),
  'reader Institutions tab': (r) => textOf(<InstitutionsTab settlement={partyLink(r)} publicDossier />),
  'reader Defense tab': (r) => textOf(<DefenseTab settlement={partyLink(r)} narrativeNote={null} publicDossier playerView />),
  'PDF Institutions chapter': (r) => (pdfOf(r).services?.detailed || []).filter((d) => d.name === HOUSE).map((d) => d.description).join(' | '),
  'PDF Defense chapter': (r) => (pdfOf(r).defense?.institutions?.watch || []).filter((d) => d.name === HOUSE).map((d) => d.desc).join(' | '),
  'Foundry Institutions page': (r) => pageText(foundryOf(r), 'Institutions'),
  'Foundry Defense & Security page': (r) => pageText(foundryOf(r), 'Defence'),
};

describe('S-A-5: a house\'s copy is the same house: the DM\'s words print as typed on every surface', () => {
  /** @type {Record<string, any>} */ const cases = {};
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const row = TOWNS.find((t) => t.plan === 'V' && t.seed === 'dp-town-107');
    const fresh = () => { const b = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} }); return withPublicProse(b, composePublicProse(b)); };
    const born = fresh();
    applyUserEdit(born.institutions.find((i) => i.name === HOUSE), 'desc', TYPED, { editedAt: '2026-11-28T16:30:00Z' });
    cases.born = born;
    cases.saved = JSON.parse(JSON.stringify(born));
    const reopened = JSON.parse(JSON.stringify(fresh()));
    applyUserEdit(reopened.institutions.find((i) => i.name === HOUSE), 'desc', TYPED, { editedAt: '2026-11-28T16:30:00Z' });
    cases['edited after the reopen'] = reopened;
  }, 180000);

  it('NOT VACUOUS: the town holds no gate, the watch has a Defense copy, and the unedited town prints the twin', () => {
    const r = cases.saved;
    expect(r.institutions.some((i) => /gate/i.test(String(i.name)))).toBe(false);
    const copy = (r.defenseProfile?.institutions?.watch || []).find((w) => w.name === HOUSE);
    expect(copy, 'a Defense copy of the watch').toBeTruthy();
    expect(copy).not.toBe(r.institutions.find((i) => i.name === HOUSE)); // anchored: saved, the copy is a separate object
    expect(cases.born.defenseProfile.institutions.watch.find((w) => w.name === HOUSE)).toBe(cases.born.institutions.find((i) => i.name === HOUSE)); // born, one object
    // the control: an unmarked copy of the typed line is re-answered on the PDF's Defense chapter
    const unmarked = JSON.parse(JSON.stringify(r));
    for (const w of unmarked.defenseProfile.institutions.watch) if (w.name === HOUSE) delete w._userEdits;
    for (const i of unmarked.institutions) if (i.name === HOUSE) delete i._userEdits;
    expect(SURFACES['PDF Defense chapter'](unmarked)).toContain(REANSWERED);
  });

  for (const kase of ['born', 'saved', 'edited after the reopen']) {
    for (const [surface, read] of Object.entries(SURFACES)) {
      it(`${kase}: ${surface} prints the DM's words`, () => {
        const text = read(cases[kase]);
        expect(text, `${kase} / ${surface}`).toContain(TYPED);
        expect(text).not.toContain(REANSWERED); // anchored: the NOT VACUOUS control shows the unmarked line re-answers to this
      });
    }
  }
});
