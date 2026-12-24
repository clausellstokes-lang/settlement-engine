/**
 * @vitest-environment jsdom
 *
 * hamperInstitutionWord.test.jsx: ROW 7 OF THE OWNER'S WORD W3 ON THE EVENT COMPOSER (LOOK LEDGER 11; the owner's word of
 * 2026-12-12 as the chair ruled it: E-130 point 3 (d), E-134 point 4, and the chair's ruling of 20:43 UTC on LOOK LEDGER 11's
 * stop). The composer's action reads "Hamper institution"; its descriptions and gate lines say "hamper" and "hampered"; no
 * printed form of the word family (impaired, impair, impairs, impairment) stands on any surface of the composer:
 *   (1) every action's printed name (the manifest's label, which prints through the one display function keyed by the action's
 *       key, `src/domain/events/actionLabel.js`), every fold note and gate line (on an empty town and on a town with a house), every description and prompt, every refusal line;
 *   (2) the batch cart, the destroy warning, the successor prompt, as they mount;
 *   (3) the pipeline's and the batch's own refusal lines for the action.
 * The registry's label is the engine's and the AI's vocabulary and stays as stored: the registry and the two edge bundles that
 * carry it are byte for byte as at the base (LOOK LEDGER 11's STATE names the base's shas). Each clause has a plant (STATE).
 */
import React from 'react';
import { act } from 'react';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { EVENT_REGISTRY, EVENT_TYPES } from '../../src/domain/events/registry.js';
import { EVENT_PROSE } from '../../src/domain/events/registryProse.js';
import { AFFORDANCE_MANIFEST, vetoProse } from '../../src/domain/events/affordanceManifest.js';
import { runEventPipeline } from '../../src/domain/events/eventPipeline.js';
import { validateBatch } from '../../src/domain/events/batch.js';
import { BatchCart } from '../../src/components/settlement/eventComposer/BatchCart.jsx';
import { ApplyControls } from '../../src/components/settlement/eventComposer/ApplyControls.jsx';
import SuccessorPrompt from '../../src/components/settlement/SuccessorPrompt.jsx';
import { useStore } from '../../src/store/index.js';

const OLD = /\bimpair/i;
afterEach(() => cleanup());

/** Every string under a value, walked (functions are called by the clauses that need them, not here). */
function stringsIn(value, out = [], seen = new Set()) {
  if (typeof value === 'string') out.push(value);
  else if (value && typeof value === 'object' && !seen.has(value)) {
    seen.add(value);
    for (const v of Object.values(value)) stringsIn(v, out, seen);
  }
  return out;
}

const EMPTY = { name: 'Thornwick', institutions: [], npcs: [], factions: [], resources: [] };
const HOUSED = { name: 'Thornwick', institutions: [{ id: 'mill', name: 'The Mill', status: 'operational' }], npcs: [], factions: [], resources: [] };

describe('row 7 of W3: the event composer says "hamper" where it said "impair"', () => {
  test('(1) every printed name, label, fold note, gate line, description, prompt and refusal line is free of the old words', () => {
    const lines = [];
    for (const e of Object.values(AFFORDANCE_MANIFEST)) {
      lines.push(e.label, e.foldedInto?.note || '', ...stringsIn(e.dials || []));
      for (const s of [EMPTY, HOUSED]) {
        let verdict;
        try { verdict = e.predicate?.(s, {}); } catch { verdict = null; }
        lines.push(...stringsIn(verdict || {}));
      }
      for (const code of e.coversVetoCodes || []) lines.push(vetoProse(code, 'The Mill'));
    }
    lines.push(vetoProse('faction_already_present', 'The Guild'));
    lines.push(...stringsIn(EVENT_PROSE));
    const hits = lines.filter((l) => OLD.test(l));
    expect(hits).toEqual([]);
    // anchored: the new words stand where the old ones stood, and the key keeps its name
    expect(EVENT_REGISTRY.IMPAIR_INSTITUTION).toBeTruthy();
    expect(AFFORDANCE_MANIFEST.IMPAIR_INSTITUTION.label).toBe('Hamper institution');
    expect(AFFORDANCE_MANIFEST.DAMAGE_INSTITUTION.foldedInto.note).toMatch(/^Damage is authored as Hamper institution /);
    expect(AFFORDANCE_MANIFEST.DAMAGE_INSTITUTION.predicate(EMPTY).reasons).toEqual(['Folded into Hamper institution.']);
    expect(AFFORDANCE_MANIFEST.IMPAIR_INSTITUTION.predicate(EMPTY).reasons).toEqual(['No institutions to hamper.']);
    expect(AFFORDANCE_MANIFEST.RESTORE_INSTITUTION.predicate(HOUSED).reasons).toEqual(['No institution is hampered.']);
    expect(vetoProse('faction_already_present', 'The Guild')).toBe('The Guild is already present; weaken or restore it instead of adding it again.');
    // an action the word never named prints its registry label unchanged
    expect(AFFORDANCE_MANIFEST.RESTORE_INSTITUTION.label).toBe(EVENT_REGISTRY.RESTORE_INSTITUTION.label);
    expect(EVENT_TYPES.filter((t) => AFFORDANCE_MANIFEST[t] && AFFORDANCE_MANIFEST[t].label !== EVENT_REGISTRY[t].label)).toEqual(['IMPAIR_INSTITUTION']);
  });

  test('(2) the batch cart, the destroy warning and the successor prompt print no old word', async () => {
    const noop = () => {};
    let view = render(<BatchCart staged={[{ id: 'e1', type: 'IMPAIR_INSTITUTION', targetId: 'mill' }]} settlement={HOUSED} phase="idle"
      pendingBatchPreview={null} onRemove={noop} onClear={noop} onPreview={noop} onApply={noop} />);
    expect(view.container.textContent).toMatch(/Hamper institution/);
    // anchored: the line above finds the new words in this same text, so the text is live
    expect(view.container.textContent).not.toMatch(OLD);
    cleanup();
    view = render(<ApplyControls type="DESTROY_SETTLEMENT" phase="idle" isLinkNeighbour={false} canSubmit settlement={HOUSED}
      destroyConfirm="" setDestroyConfirm={noop} pendingPreview={null} dismissPreview={noop} onPreview={noop} onApply={noop} onAddToBatch={noop} />);
    expect(view.container.textContent).toMatch(/institutions are hampered/);
    // anchored: the line above finds the new words in this same text, so the text is live
    expect(view.container.textContent).not.toMatch(OLD);
    cleanup();
    await act(async () => {
      useStore.setState({ settlement: HOUSED, pendingSuccession: { suggestedSuccessorIds: [], linkedInstitutionIds: ['mill'] } });
    });
    render(<SuccessorPrompt />);
    expect(document.body.textContent).toMatch(/The institution stays hampered until filled\./);
    // anchored: the line above finds the new words in this same text, so the text is live
    expect(document.body.textContent).not.toMatch(OLD);
    await act(async () => { useStore.setState({ pendingSuccession: null }); });
  });

  test('(3) the pipeline\'s and the batch\'s own lines for the action print its new name', () => {
    const run = runEventPipeline(EMPTY, { id: 'e1', type: 'IMPAIR_INSTITUTION' });
    const msgs = (run?.warnings || []).map((w) => w.message);
    expect(msgs).toContain('Hamper institution requires a target');
    const batch = validateBatch(EMPTY, [{ id: 'e2', type: 'IMPAIR_INSTITUTION', targetId: 'ghost' }]);
    const bmsgs = (batch?.warnings || batch || []).map((w) => w.message);
    expect(bmsgs.some((m) => m.startsWith('Hamper institution: '))).toBe(true);
    expect([...msgs, ...bmsgs].filter((m) => OLD.test(m))).toEqual([]);
  });

  // RE-AIMED 2026-12-22 (RUN 2, a6b46bd66f): the two bundles were made anew by their own door (npm run build:edge-shared) with every joined
  // lane in, so their sums are that make's; the registry stands byte for byte as it did, and its label in both bundles.
  // RE-AIMED 2026-12-23 (RUN 9, 97552ced9c, the bundles built again from the merged source): the two sums are that make's; the registry's stands.
  // RE-AIMED 2026-12-23 (RUN 25, dcd030c25c, the bundles built once from the joined copy): the two sums are that make's; the registry's stands.
  test('the registry and the two edge bundles that carry its label stay byte for byte as at the base', () => {
    for (const p of ['supabase/functions/_shared/aiCharterBundle.js', 'supabase/functions/_shared/aiOutputSchemaBundle.js']) expect(readFileSync(resolve(process.cwd(), p), 'utf8'), p).toContain('label: "Impair institution"');
    const sha = (p) => createHash('sha256').update(readFileSync(resolve(process.cwd(), p))).digest('hex');
    expect({
      registry: sha('src/domain/events/registry.js'),
      charter: sha('supabase/functions/_shared/aiCharterBundle.js'),
      schema: sha('supabase/functions/_shared/aiOutputSchemaBundle.js'),
    }).toEqual({ registry: 'a35b4128544a9f10e8376549a3eb0d5c5d2c66a30b061dbed9aad6fd38469b63', charter: '4134d3e6df8d233cf2d46db3f917cdd639fe10f3fdc3726fabe7c39d6388bd72', schema: 'b2ba30df25e31d8669006762bd58550fb68c6b3e0ae31865e66399c904032548' });
  });
});
