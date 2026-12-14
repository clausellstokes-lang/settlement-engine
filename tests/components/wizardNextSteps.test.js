/**
 * wizardNextSteps.test.js — P134 / W-4 contract over the pure next-step
 * builder. buildNextSteps() derives the ordered "what's next" checklist
 * from settlement + save/auth state; it is folded into the final step of
 * PostGenCoach. Tested here in isolation (no DOM).
 */

import { describe, it, expect, vi } from 'vitest';
// THE REALM DOOR (src/lib/underDevelopment.js) is opened for this file by the one helper
// (tests/helpers/openDoors.js): it pins what the open Realm offers, every assertion held.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['realm']));
import { buildNextSteps } from '../../src/components/generate/nextSteps.js';

const ids = (g) => g.steps.map(s => s.id);
const stepById = (g, id) => g.steps.find(s => s.id === id);

describe('buildNextSteps', () => {
  it('headlines with the settlement NAME when present; falls back to tier, then "settlement"', () => {
    // Peak/end binds to the artifact's identity, not a generic category label.
    expect(buildNextSteps({ settlement: { name: 'Hollowmere', tier: 'Village' } }).headline)
      .toBe('Hollowmere is ready.');
    // No name → tier headline.
    expect(buildNextSteps({ settlement: { tier: 'Village' } }).headline)
      .toBe('Your Village is ready.');
    expect(buildNextSteps().headline).toBe('Your settlement is ready.');
    expect(buildNextSteps({ settlement: {} }).headline).toBe('Your settlement is ready.');
  });

  it('returns the four forward-building steps in order; "Forge another" is a detached footer', () => {
    // "Forge another" discards the dossier rather than building on it, so it
    // is intentionally NOT the final recency slot of `steps` — it returns as a
    // separate quiet `footer`.
    const g = buildNextSteps({ settlement: { tier: 'Town' } });
    expect(ids(g)).toEqual(['save', 'export', 'refine', 'map']);
    expect(g.footer.id).toBe('another');
    for (const s of [...g.steps, g.footer]) {
      expect(typeof s.label).toBe('string');
      expect(s.label.length).toBeGreaterThan(0);
      // A step bears its label alone (the nineteenth chair's ruling (q)): no hint, but where the library is full.
      expect(s.hint).toBeUndefined();
    }
  });

  it('anonymous users get the free-account save framing', () => {
    const g = buildNextSteps({ canSave: false, signedIn: false });
    expect(stepById(g, 'save').label).toMatch(/free account/i);
  });

  it('signed-in users who can save get the library framing', () => {
    const g = buildNextSteps({ canSave: true, signedIn: true });
    expect(stepById(g, 'save').label).toMatch(/library/i);
  });

  // Reached by the count (the nineteenth chair's ruling of 2026-12-14, 01:13 UTC), not by `!canSave`.
  it('signed-in users whose library is full get the full library as an error with its remedy', () => {
    const g = buildNextSteps({ canSave: true, signedIn: true, libraryFull: true });
    expect(stepById(g, 'save').label).toMatch(/library/i);
    expect(stepById(g, 'save').hint).toBe('Your library is full. Free a slot or upgrade.');
  });

  it('a full library is not said to a visitor, nor to a signed-in person below the cap', () => {
    expect(stepById(buildNextSteps({ canSave: false, signedIn: false, libraryFull: true }), 'save').hint).toBeUndefined();
    expect(stepById(buildNextSteps({ canSave: true, signedIn: true, libraryFull: false }), 'save').hint).toBeUndefined();
  });

  it('save framing prefers canSave even if signedIn is unknown', () => {
    // canSave is the authoritative "you can save right now" signal.
    expect(stepById(buildNextSteps({ canSave: true }), 'save').label).toMatch(/library/i);
  });

  it('defends against missing args', () => {
    const g = buildNextSteps();
    expect(g.steps).toHaveLength(4);
    expect(g.footer.id).toBe('another');
    // Default (no auth info) → anonymous framing.
    expect(stepById(g, 'save').label).toMatch(/free account/i);
  });
});
