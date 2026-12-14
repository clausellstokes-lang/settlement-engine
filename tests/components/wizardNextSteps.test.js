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
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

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
    const g = buildNextSteps({ settlement: { tier: 'Town' }, canExportNow: true, canRefineNow: true });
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

  it('every step the card names has an action its reader can take now: the export step only where the reader can export now (N-136 point 2 (a))', () => {
    for (const who of [{ canSave: false, signedIn: false }, { canSave: true, signedIn: true }]) {
      expectAbsentWithAnchor(ids(buildNextSteps({ ...who, canExportNow: false })), 'export', 'save', 'a reader whose export is shut');
      expectAbsentWithAnchor(ids(buildNextSteps({ ...who })), 'export', 'save', 'a caller that says nothing names no export');
      expect(ids(buildNextSteps({ ...who, canExportNow: true })), 'a reader who can export now').toContain('export');
    }
  });

  it('every step the card names has an action its reader can take now: the refine step only where the reader holds a control that changes the details now (N-136 point 2 (a))', () => {
    for (const who of [{ canSave: false, signedIn: false }, { canSave: true, signedIn: true }]) {
      expectAbsentWithAnchor(ids(buildNextSteps({ ...who, canRefineNow: false })), 'refine', 'save', 'a reader who holds no such control');
      expectAbsentWithAnchor(ids(buildNextSteps({ ...who })), 'refine', 'save', 'a caller that says nothing names no refine step');
      expect(ids(buildNextSteps({ ...who, canRefineNow: true })), 'a reader who holds one').toContain('refine');
    }
  });

  it('the step "Share with your players" only where the reader can share now, right after the save step (the owner\'s order, N-145 point 6)', () => {
    const who = { canSave: true, signedIn: true };
    expectAbsentWithAnchor(ids(buildNextSteps({ ...who, canShareNow: false })), 'share', 'save', 'a reader who cannot share now');
    expectAbsentWithAnchor(ids(buildNextSteps({ ...who })), 'share', 'save', 'a caller that says nothing names no share step');
    const g = buildNextSteps({ ...who, canShareNow: true });
    expect(ids(g).slice(0, 2)).toEqual(['save', 'share']);
    expect(stepById(g, 'share').label).toBe('Share with your players');
    expect(stepById(g, 'share').hint, 'no sentence stands beside it').toBeUndefined();
  });

  it('defends against missing args', () => {
    const g = buildNextSteps();
    // Save and map: the export and refine steps fail closed when the caller says nothing (N-136 point 2 (a)).
    expect(g.steps).toHaveLength(2);
    expect(g.footer.id).toBe('another');
    // Default (no auth info) → anonymous framing.
    expect(stepById(g, 'save').label).toMatch(/free account/i);
  });
});
