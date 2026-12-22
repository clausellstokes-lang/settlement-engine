// SPELLING 4, group (L) of the count of print steps (rule (c)): the allied contact sentence reads "mutual defence",
// written the same in both of its places (the domain's writer and SettlementDetail.jsx's), and the print-only
// re-composition (contactDescriptionAsHeld) still meets the sentence its writer stores.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildInterSettlementNPCs, contactDescriptionAsHeld } from '../../src/domain/relationships/neighbourBackLink.js';

const npc = (id, name, role) => ({ id, name, role, category: 'military' });
const A = { name: 'Brindle', npcs: [npc('a1', 'Oda', 'captain')] };
const B = { name: 'Marrow', npcs: [npc('b1', 'Tamsin', 'marshal')] };

describe('SPELLING 4 (L): the allied contact sentence prints British', () => {
  it('the writer stores "mutual defence", and the re-composition meets it', () => {
    const { forA } = buildInterSettlementNPCs(A, B, 'allied', 'l1');
    expect(forA[0].description).toBe('Oda (captain) coordinates with Tamsin (marshal) of Marrow on matters of mutual defence and policy.');
    expect(contactDescriptionAsHeld(forA[0], 'Captain', 'Marshal')).toBe('Oda (Captain) coordinates with Tamsin (Marshal) of Marrow on matters of mutual defence and policy.');
  });
  it('both places write the sentence alike, and neither keeps the American form', () => {
    for (const f of ['src/domain/relationships/neighbourBackLink.js', 'src/components/SettlementDetail.jsx']) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).toContain('on matters of mutual defence and policy.');
      expect(src, f).not.toContain('on matters of mutual defense and policy.'); // anchored: the same source is found to hold the British sentence on the line above
    }
  });
});
