/** One name or many: every crisis, resource, institution and moving trouble through its headings. */
import { describe, it, expect } from 'vitest';
import { isPluralNoun, nounVerb, withIndefinite, listWords } from '../../src/domain/nounNumber.js';
import { IMPACT_LABELS } from '../../src/domain/region/wizardNews.js';
import { RESOURCE_DATA } from '../../src/data/goods/identity.js';
import { resourceSentenceNoun } from '../../src/domain/display/resourceDisplayName.js';
import { institutionSentenceNoun } from '../../src/domain/display/institutionSentenceNoun.js';
import { stressorAftermathHeadline, stressorHistoryHeadline, stressorReaderNounIndefinite, residualOutcome, STRESSOR_READER_TYPES } from '../../src/domain/worldPulse/stressorsCore.js';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import { FOUNDING_INSTITUTIONS } from '../../src/domain/worldPulse/foundingCatalog.js';

describe('nounNumber: one or many', () => {
  it('reads the head of the name, not its last word', () => {
    const many = Object.values(IMPACT_LABELS).filter(isPluralNoun);
    expect(many).toEqual([
      'lost markets', 'the roads gone bad', 'coffers running short', 'defences grown thin',
      'services faltering', 'the drums of war', 'people on the move',
    ]);
    expect(nounVerb('the drums of war', 'has', 'have')).toBe('have');
    expect(nounVerb('unsettling news', 'has', 'have')).toBe('has');
    expect(listWords(['a', 'b', 'c'])).toBe('a, b and c');
  });

  it('every crisis is one thing in the headings of its end', () => {
    expect(STRESSOR_READER_TYPES.length).toBeGreaterThan(15);
    for (const type of STRESSOR_READER_TYPES) {
      for (let i = 0; i < 12; i++) {
        for (const line of [stressorAftermathHeadline({ id: `s${i}`, type }), stressorHistoryHeadline({ id: `s${i}`, type })]) {
          const subject = line.match(/^(.+?) (?:is|has|passes|belongs) /)?.[1];
          if (subject) expect(isPluralNoun(subject), line).toBe(false);
        }
      }
      expect(stressorReaderNounIndefinite(type)).toMatch(/\S/);
      expect(stressorReaderNounIndefinite(type)).not.toMatch(/^the /); // anchored: the same phrase is found to hold words on the line above
    }
  });

  it('a crisis that left something behind names itself as one thing, whatever it left', () => {
    const heads = new Set();
    for (let tick = 0; tick < 40; tick++) {
      const [out] = residualOutcome({ id: 's', type: 'siege', label: 'Siege pressure', severity: 0.6, affectedSettlementIds: ['a'], residualEffects: ['damaged_walls'] }, tick);
      expect(`${out.headline} ${out.summary}`).not.toMatch(/undefined|walls (?:remains|is)/); // anchored: the same headlines are found to hold the siege's two heads below
      heads.add(out.headline);
    }
    expect(heads).toContain('The siege has passed, and left damaged walls');
    expect(heads).toContain('The siege is over, and has left damaged walls');
  });

  it('every resource and institution takes an article only where it is one', () => {
    const names = [
      ...Object.keys(RESOURCE_DATA).map(resourceSentenceNoun),
      ...Object.values(institutionalCatalog).flatMap((tier) => Object.values(tier).flatMap((group) => Object.keys(group))).map((n) => institutionSentenceNoun(n)),
      ...FOUNDING_INSTITUTIONS.map((e) => institutionSentenceNoun(e.name)),
    ];
    expect(names.length).toBeGreaterThan(100);
    for (const name of names) {
      const said = withIndefinite(name);
      expect(said.toLowerCase()).toContain(name.toLowerCase());
      expect(said).not.toMatch(/[()/_]|^a [aeio]|^an [^aeiou]/); // anchored: the same words are found to hold the name on the line above
      if (isPluralNoun(name)) expect(said).toBe(name);
    }
    expect(withIndefinite('apothecary')).toBe('an apothecary');
    expect(withIndefinite('university')).toBe('a university');
    expect(withIndefinite('town walls')).toBe('town walls');
  });
});
