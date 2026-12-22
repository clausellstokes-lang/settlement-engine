/**
 * QUILLS 1, (f): THE EYES OF THE SINGLE TEXTS. Each holds back its own text whole and nothing else; the Sharing page lists each; none is
 * closed to start with; the kit reads each closed and open as a card's; an account shipped before the recent conflict left it goes with it.
 */
import { describe, it, expect } from 'vitest';
import { TEXT_EYES, textEyeStands } from '../../../src/domain/editKit/textEyes.js';
import { applyVeil, CURATE_SECTIONS, defaultVeilFor, GROUPING_REMOVERS, isHideable } from '../../../src/domain/display/galleryVeil.js';
import { closedCardAddresses, kitHiddenAddresses, overridesAfterEye } from '../../../src/components/editKit/editKitState.js';

const town = () => ({ id: 's1', name: 'Quillmere', tier: 'town', population: 900, arrivalScene: 'TEXT arrival', settlementReason: ['TEXT origin'], pressureSentence: 'TEXT pressure',
  history: { age: 90, historicalCharacter: 'TEXT character', founding: { reason: 'TEXT founding' }, historicalEvents: [{ name: 'The Flood', description: 'Water.' }] },
  powerStructure: { recentConflict: 'TEXT conflict', factions: [{ faction: 'Merchants', desc: 'They buy.' }], factionRelationships: [{ pair: ['Merchants', 'Military'], narrative: 'TEXT ties' }] },
  economicState: { safetyProfile: { guardEffectivenessDesc: 'TEXT guard', safetyDesc: 'TEXT order', safetyLabel: 'Moderate' } } });
const EYES = Object.keys(TEXT_EYES);
const texts = (r) => (JSON.stringify(r).match(/TEXT \w+/g) || []).sort();
const own = (eye) => eye.slice(eye.lastIndexOf('.') + 1);

describe('the eyes of the single texts', () => {
  it('each holds back its own text and no other thing', () => {
    expect(EYES).toHaveLength(9);
    for (const eye of EYES) {
      expect(isHideable(eye), eye).toBe(true);
      const out = applyVeil(town(), new Set([eye]));
      expect(texts(out), eye).toEqual(texts(town()).filter((t) => t !== `TEXT ${own(eye)}`));
      expect(out.history.historicalEvents).toEqual(town().history.historicalEvents);
      expect(out.powerStructure.factions).toEqual(town().powerStructure.factions);
      expect([textEyeStands(town(), eye), textEyeStands(out, eye)]).toEqual([true, false]);
    }
    for (const eye of EYES) expect(() => GROUPING_REMOVERS[eye]({})).not.toThrow();
  });

  it('the founding closed: its texts leave and its age, the settlement\'s own, stays', () => {
    const s = town(); s.history.founding = { age: 90, reason: 'TEXT founding', foundedBy: 'Ferry folk', stressNote: 'A hard year.' };
    const out = applyVeil(s, new Set(['block:history.founding']));
    expect(out.history.founding).toEqual({ age: 90 });
    expect(textEyeStands(out, 'block:history.founding')).toBe(false);
  });

  it('none is closed to start with, and the Sharing page lists each once', () => {
    const closed = defaultVeilFor(town()).map((d) => d.address);
    const listed = CURATE_SECTIONS.flatMap((s) => s.groupings.map(([a]) => a));
    for (const eye of EYES) {
      expect(closed.length).toBeGreaterThan(0);
      expect(closed).not.toContain(eye); // anchored: the same list is found to close other parts on the line above
      expect(listed.filter((a) => a === eye)).toHaveLength(1);
    }
  });

  it('the kit closes and opens each as a card\'s, and counts only those whose text stands', () => {
    for (const eye of EYES) {
      const shut = overridesAfterEye(null, eye);
      expect([...closedCardAddresses(shut)]).toEqual([eye]);
      expect(kitHiddenAddresses(shut, town()).has(eye)).toBe(true);
      expect(kitHiddenAddresses(shut, { name: 'Empty' }).size).toBe(0);
      expect(closedCardAddresses(overridesAfterEye(shut, eye)).size).toBe(0);
    }
  });

  it('the recent conflict closed: an account of an older save, which may hold it, goes whole; one shipped apart stays', () => {
    const shipped = (rung) => ({ ...town(), publicProse: { v: 'pp-1', blocks: { 'power:governance': rung } } });
    const closed = new Set(['block:power.conflict']);
    expect(applyVeil(shipped({ text: 'They rule. TEXT conflict' }), closed).publicProse.blocks['power:governance']).toBeUndefined();
    expect(applyVeil(shipped({ text: 'They rule.', conflict: true }), closed).publicProse.blocks['power:governance'].text).toBe('They rule.');
  });
});
