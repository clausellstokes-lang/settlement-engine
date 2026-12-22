/**
 * @vitest-environment jsdom
 *
 * tests/ui/regenerationDeltaBrokenNames.test.jsx: THE NOTICE NAMES THINGS, NEVER PRINTS THEIR INTERNAL IDS.
 * RE-AIMED (row 461): "Broken dependencies" repeated what is gone, and left; "Gone" names each once.
 *
 * After a reroll the delta card's warning row printed `brokenDependencies`
 * raw — internal ids such as `hook.…` and `faction.…` — where a reader needs
 * the thing's name (VISIBLE-BUGS item 4, 2026-11-12; measured on 20 town
 * reroll pairs: 1,148 entries, every one an id). The row now prints the
 * catalog label this card prints for the same entry elsewhere, and where
 * there is none, the entry's kind in words.
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';

import { RegenerationDeltaCard } from '../../src/components/primitives/RegenerationDeltaCard.jsx';
import { deriveRegenerationDelta } from '../../src/domain/regenerationDelta.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

afterEach(cleanup);

/** A dotted internal id: a lower-case key, a dot, then an id body with no spaces. */
const DOTTED_ID = /(^|[\s·:])[a-z][A-Za-z_]*\.[A-Za-z0-9_][\w.-]*(?=$|[\s·])/;

describe('RegenerationDeltaCard: a real regeneration is told by names, never by ids', () => {
  test('a real regeneration: no inside id reaches the page, each thing that left is named once', () => {
    const cfg = { ...DEFAULT_CONFIG, settType: 'town' };
    const before = generateSettlementPipeline(cfg, null, { seed: 'vb4-guard', customContent: {} });
    const after = generateSettlementPipeline(cfg, null, { seed: 'vb4-guard-r', customContent: {} });
    const delta = deriveRegenerationDelta(before, after);
    expect(delta.brokenDependencies.length).toBeGreaterThan(0);
    const { container } = render(<RegenerationDeltaCard delta={delta} />);
    const text = container.textContent;
    expect(delta.brokenDependencies.filter((id) => id.includes('.') && text.includes(id))).toEqual([]);
    const lines = [...container.querySelectorAll('li')].map((li) => li.textContent);
    expect(lines.length).toBeGreaterThan(20);
    expect(lines.filter((l) => DOTTED_ID.test(l))).toEqual([]);
    const gone = delta.removedEntities.find((e) => e.type === 'npc')?.label;
    expect(lines.filter((l) => l === gone)).toHaveLength(1);
    const kept = delta.preservedCanon.find((e) => e.type === 'institution')?.label;
    expect(kept, 'NOT VACUOUS: something stayed the same').toBeTruthy();
    expect(lines).not.toContain(kept); // anchored: the same lines hold the one who left, above
  });

  test('a thing with no usable name is not printed by its id', () => {
    const delta = { removedEntities: [
      { type: 'hook', id: 'hook.h_17' }, { type: 'faction', id: 'faction.silver', label: 'faction.silver' }, { type: 'npc', id: 'npc.x', label: 'Aldis Vale' },
    ] };
    render(<RegenerationDeltaCard delta={delta} />);
    expect(screen.getByRole('region').textContent).toBe('What changedGone (1)Aldis Vale');
  });
});
