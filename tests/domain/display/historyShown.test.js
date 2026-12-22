/**
 * historyShown.test.js: A SETTLEMENT'S HISTORY AS ITS PAGES PRINT IT (rows 665, 674, 675, 676 and 685 of the second pass). The
 * record keeps its forged words; the copy a page prints from says each event by one name, tells a past event as past and a
 * tension of today as of today, and spells as the site spells.
 */
import { describe, it, expect } from 'vitest';
import { withHistoryShown, FRICTION_TODAY, EVENT_TOLD_AS_PAST } from '../../../src/domain/display/historyShown.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { eventIdFor } from '../../../src/domain/dossier/entityLinks.js';
import { HISTORICAL_EVENTS_DATA } from '../../../src/data/historyData.js';
import { HISTORY_DESC_VARIANTS } from '../../../src/data/historyDescVariants.js';

const event = (over) => ({ name: 'The Migration', type: 'demographic', templateType: 'population_friction', yearsAgo: 92, severity: 'major',
  description: 'Newcomers and long-settled residents settled into a slow, grinding antagonism that never quite boiled over', lastingEffects: [], plotHooks: [], ...over });
const town = (history) => ({ id: 's1', name: 'Ford', tier: 'town', history: { age: 200, founding: null, historicalEvents: [], currentTensions: [], eventsTimeline: [], legacyAnnotations: [], ...history } });

describe('an old record, its names and sentences put right where they are printed', () => {
  const old = town({
    founding: { reason: 'grew as an agricultural market center', foundedBy: 'x', initialChallenge: 'y', overcoming: 'z', stressNote: null },
    historicalCharacter: "Older residents still distinguish. The Plague Years is where that line falls",
    historicalEvents: [
      event({ name: 'The Plague Years', templateType: 'plague_years', type: 'disaster', description: 'The pestilence lingered 2 seasons, thinning the families it reached' }),
      event({ name: 'The Heresy Trials', templateType: 'heresy_trial', type: 'religious', description: 'A charge of heresy' }),
      event({ name: 'The Economic Divide', templateType: 'economic_disparity', type: 'economic', description: 'The merchant class prospers while common laborers fall behind, and the bitterness spreads' }),
      event({}),
    ],
    eventsTimeline: [{ name: 'The Plague Years', type: 'disaster', yearsAgo: 92 }],
    legacyAnnotations: [{ eventName: 'The Heresy Trials', yearsAgo: 92, annotation: 'the Heresy Trials (92 years ago) set up ways of doing things' }],
    currentTensions: [
      { type: 'population_friction', description: 'Newcomers and long-settled residents settled into a slow, grinding antagonism that never quite boiled over', factions: ['a'], plotHooks: [] },
      { type: 'economic_disparity', description: 'The merchant class prospers while common laborers fall behind, and the bitterness spreads', factions: ['a'], plotHooks: [] },
    ],
  });
  const before = JSON.stringify(old);
  const h = withHistoryShown(old).history;

  it('the two plural names are one thing each, wherever the history says them', () => {
    expect(h.historicalEvents.slice(0, 2).map((e) => e.name)).toEqual(['The Plague', 'The Heresy Trial']);
    expect(h.eventsTimeline[0].name).toBe('The Plague');
    expect(h.historicalCharacter).toContain('The Plague is where that line falls');
    expect(h.legacyAnnotations[0]).toMatchObject({ eventName: 'The Heresy Trial', annotation: 'the Heresy Trial (92 years ago) set up ways of doing things' });
  });
  it('a renamed event keeps the address its stored name gave it, so what is hidden stays hidden and a link lands', () => {
    expect(h.historicalEvents.map(eventIdFor)).toEqual(old.history.historicalEvents.map(eventIdFor));
    expect(eventIdFor(h.eventsTimeline[0])).toBe(eventIdFor(old.history.eventsTimeline[0]));
  });
  it('a past event is told as past; a tension of today keeps, or takes, the present', () => {
    expect(h.historicalEvents[2].description).toBe('The merchant class prospered while common labourers fell behind, and the bitterness spread');
    expect(h.currentTensions[1].description).toBe('The merchant class prospers while common labourers fall behind, and the bitterness spreads');
    expect(h.currentTensions[0].description).toBe('Newcomers and long-settled residents have settled into a slow, grinding antagonism that has never quite boiled over');
    expect(h.historicalEvents[3].description).toBe(old.history.historicalEvents[3].description);
  });
  it('the spelling, and a small number in words', () => {
    expect(h.founding.reason).toBe('grew as an agricultural market centre');
    expect(h.historicalEvents[0].description).toBe('The pestilence lingered two seasons, thinning the families it reached');
  });
  it('the record itself is not written to; a second reading moves nothing more; the documents read the same copy', () => {
    expect(JSON.stringify(old)).toBe(before);
    expect(withHistoryShown(withHistoryShown(old))).toBe(withHistoryShown(old));
    expect(withHistoryShown(JSON.parse(JSON.stringify(withHistoryShown(old)))).history).toEqual(h);
    expect(printRecordOf(old, { audience: 'owner' }).history.historicalEvents[0].name).toBe('The Plague');
    const plain = town({ historicalEvents: [event({})] });
    expect(withHistoryShown(plain)).toBe(plain);
  });
  it('a line the maker wrote is never touched', () => {
    const mine = 'The merchant class prospers while common laborers fall behind, and the bitterness spreads';
    const edited = town({ historicalEvents: [event({ description: mine, _userEdits: { description: { original: 'x', value: mine } } })] });
    expect(withHistoryShown(edited)).toBe(edited);
  });
});

describe('the whole table, by kind', () => {
  const lines = (e) => [e.description, ...(HISTORY_DESC_VARIANTS[e.type] || [])].map((l) => l.replace(/\{\w+\}/g, 'grain'));
  const toldPast = (type, line) => withHistoryShown(town({ currentTensions: [{ type, description: line, factions: [], plotHooks: [] }] })).history.currentTensions[0].description;

  it('every kind with words for the present prints them in place of each of its past sentences, with no slot left open', () => {
    let seen = 0;
    for (const e of HISTORICAL_EVENTS_DATA) {
      const live = e.type === 'population_friction' ? FRICTION_TODAY : e.byMemory?.unanchored?.description;
      if (!live) continue;
      for (const line of lines(e)) { seen += 1; expect(toldPast(e.type, line), `${e.type}: ${line}`).toBe(live.replace(/\{\w+\}/g, 'grain')); }
    }
    expect(seen).toBeGreaterThan(60);
  });
  it('every sentence of the kinds written in the present is told as past beside its years, and each entry is a line of the table', () => {
    const present = new Set(HISTORICAL_EVENTS_DATA.filter((e) => ['economic_disparity', 'generational_divide', 'corruption_scandal', 'disputed_land'].includes(e.type)).flatMap(lines));
    for (const line of present) {
      const shown = withHistoryShown(town({ historicalEvents: [event({ description: line })] })).history.historicalEvents[0].description;
      expect(shown, line).not.toBe(line);
    }
    const all = JSON.stringify([HISTORICAL_EVENTS_DATA, HISTORY_DESC_VARIANTS]).replace(/common laborers/g, 'common labourers');
    for (const line of Object.keys(EVENT_TOLD_AS_PAST)) expect(all, line).toContain(line);
  });
});
