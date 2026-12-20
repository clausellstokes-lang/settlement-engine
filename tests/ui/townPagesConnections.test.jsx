/** @vitest-environment jsdom */
/**
 * THE CONNECTION ROW NAMES EVERY PERSON THE MAKER GIVES AN INSTITUTION ((PC), the twenty-third chair's ruling of 17:05 UTC on
 * 2026-12-19, opened at 17:25 UTC for src/components/new/tabs/institutionsHelpers.js and both rows of InstitutionsTab.jsx).
 * THE MAKER'S SIDE: on the maker's record, after the institution's own face, every person added to it through the door, each a
 * link, in the order added; "Connections:" from two; a forged town's rows exactly as today (one person a row, "Connection:").
 * The readers' side is held from the real answer of the readers' door and the preview
 * (tests/security/townPagesConnectionsReaders.pglite.test.jsx).
 */
import { act } from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { cardInstitutionVeilOf } from '../../src/domain/people/cardPowers.js';
import { entityAnchor } from '../../src/domain/dossier/entityLinks.js';
import { InstitutionsTab, InstitutionCard, institutionsWithServices } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { setsOf } from '../../src/components/new/tabs/institutionsView.js';
import { TOWN_SPECS } from '../domain/townEdit/townEditTowns.js';

let town;
afterEach(cleanup);
beforeAll(async () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = Element.prototype.scrollIntoView || (() => {});
  await preloadCampaignRuntimeForStore(useStore);
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'people-page-1', customContent: {} });
}, 600_000);

/** The town after the maker's adds: the people of `adds` ([house name, the person's name]) through the door, in order. */
function added(base, adds) {
  let s = base;
  for (const [house, name] of adds) {
    const face = s.npcs.find((n) => n.institution?.kind === 'house' && n.institution.key === house);
    const result = applyTownChange({ id: 's1', settlement: s }, { kind: 'add-person', role: face.institution.title, institution: house, name });
    expect(result.ok, result.code).toBe(true);
    s = result.town.settlement;
  }
  return s;
}
const facedPublic = (s) => s.institutions.filter((i) => { const f = s.npcs.find((n) => n.institution?.kind === 'house' && n.institution.key === i.name); return f && cardInstitutionVeilOf(f) === 'public'; });
/** The row of one institution on a drawn page: its label and the link words in order. */
function rowOf(container, inst) {
  const card = container.querySelector(`[id="${entityAnchor('institution', inst)}"]`)?.closest('[data-testid="institution-card"], .lk-houses-at') || container.querySelector(`[id="${entityAnchor('institution', inst)}"]`);
  const face = card?.querySelector('[data-testid="institution-face"]');
  if (!face) return null;
  return { label: face.querySelector('[data-testid="institution-face-label"]').textContent, links: [...face.querySelectorAll('[data-entity-type="npc"]')].map((a) => a.textContent), text: face.textContent };
}
async function draw(settlement, props = {}) {
  let view;
  await act(async () => { view = render(<InstitutionsTab settlement={settlement} {...props} />); });
  return view.container;
}

describe('(PC) the maker\'s side: the connection row', () => {
  test('a person added to an institution that has a face is on its row, after the face, in the order added; "Connections:" from two', async () => {
    const [p, q] = facedPublic(town);
    const s = added(town, [[p.name, 'Ada Connor'], [q.name, 'Quill Marsh'], [p.name, 'Bram Holt']]);
    const container = await draw(s);
    const rowP = rowOf(container, p);
    expect(rowP.label).toBe('Connections:');
    expect(rowP.links.slice(1)).toEqual([expect.stringMatching(/Ada Connor$/), expect.stringMatching(/Bram Holt$/)]); // each named as the face is (the title's honorific, the name)
    expect(rowP.links).toHaveLength(3);
    expect(rowP.text).toMatch(/, [^,]*Ada Connor, [^,]*Bram Holt$/);
    const rowQ = rowOf(container, q);
    expect(rowQ.label).toBe('Connections:');
    expect(rowQ.links.slice(1)).toEqual([expect.stringMatching(/Quill Marsh$/)]);
    // the old card the dossier search mounts reads the same row
    const entry = institutionsWithServices(s, { audience: 'owner' }).find((e) => e.inst === s.institutions.find((i) => i.name === p.name));
    let view;
    await act(async () => { view = render(<InstitutionCard {...entry} sets={setsOf(s)} settlement={s} />); });
    const old = view.container.querySelector('[data-testid="institution-face"]');
    expect(old.querySelector('[data-testid="institution-face-label"]').textContent).toBe('Connections:');
    expect([...old.querySelectorAll('[data-entity-type="npc"]')].map((a) => a.textContent).slice(1)).toEqual([expect.stringMatching(/Ada Connor$/), expect.stringMatching(/Bram Holt$/)]);
  }, 120_000);

  test('a forged town\'s rows stand exactly as today: one person a row, "Connection:"; on every town of the editor\'s fourteen, no row holds a second person', async () => {
    const container = await draw(town);
    const rows = [...container.querySelectorAll('[data-testid="institution-face"]')];
    expect(rows.length, 'positive control: rows are drawn').toBeGreaterThan(5);
    for (const row of rows) {
      expect(row.querySelector('[data-testid="institution-face-label"]').textContent).toBe('Connection:');
      expect(row.querySelectorAll('[data-entity-type="npc"]')).toHaveLength(1);
    }
    for (const spec of TOWN_SPECS) {
      const s = generateSettlementPipeline(spec.config, null, { seed: spec.seed, customContent: {} });
      expect(institutionsWithServices(s, { audience: 'owner' }).filter((e) => (e.connections || []).length), spec.label).toEqual([]);
    }
  }, 600_000);
});
