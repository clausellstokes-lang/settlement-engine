/**
 * domain/editKit/ready/event.js: A PAST EVENT'S READY TEXTS (QUILLS 2, pools 1 and 3). The timeline's own writer
 * (historyGenerator.js :: generateEventNarrative) is asked again for the event that stands: its years, its weight and its category
 * kept, its kind any the record admits that the timeline does not tell already. A hook is one of its own kind's.
 */
import { collapseAtFounding, generateEventNarrative, trueToRecordAt } from '../../../generators/historyGenerator.js';
import { generateTradeNarrative2 } from '../../../generators/history/historyEventStrands.js';
import { TIMELINE_CATEGORY_TYPES } from '../../../generators/history/historyPolicyData.js';
import { withSiegeEndings } from '../../../generators/history/siegeEnding.js';
import { HISTORICAL_EVENTS_DATA } from '../../../data/historyData.js';
import { eventsTheSeatNames } from '../../seat/pastReasons.js';
import { cardAt, inPlaces, pastOf } from './past.js';
import { asWords, bare, onReadyStream, spoken } from './six.js';

/** How often each kind is asked. */
const TRIES = 8;
/** An old hook without the words that say who tells it ("The records of that time say: ..."): the same tale told by another is no other text. @param {unknown} line */
const tale = (line) => bare(String(line ?? '').replace(/^[A-Z][^:]{12,90}: (?=[a-z])/, ''));

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, houses, address, field }) {
  const timeline = settlement.history?.historicalEvents;
  const event = cardAt(timeline, 'event', address);
  const kinds = event && /** @type {Record<string, ReadonlyArray<string>>} */ (TIMELINE_CATEGORY_TYPES)[event.type];
  if (!kinds || !event.templateType) return [];
  const { worldLaw, age, context, config, facts } = pastOf(settlement, houses, 'events');
  // an event the government's own reason names stays the event it is; so does one asked for a hook or an effect
  const own = field[0] === 'plotHooks' || field[0] === 'lastingEffects' || eventsTheSeatNames(settlement).some((/** @type {any} */ e) => e.name === event.name);
  const told = new Set(timeline.filter((/** @type {any} */ e) => e !== event).flatMap((/** @type {any} */ e) => [e.templateType, e.name]));
  const templates = HISTORICAL_EVENTS_DATA.filter((/** @type {any} */ t) => (own ? t.type === event.templateType : kinds.includes(t.type) && !told.has(t.type))
    && [t.severity || 'major'].flat().includes(event.severity) && worldLaw.allowsHistoryEvent(t) && trueToRecordAt(t, facts, false));
  const heard = new Set(timeline.flatMap((/** @type {any} */ e) => e.plotHooks || []).map(tale));
  /** @type {import('./six.js').Ready[]} */
  const out = [];
  for (const template of templates) {
    for (let i = 0; i < TRIES; i += 1) {
      const key = `${config._seed}::ready::${address}::${template.type}::${i}`;
      const drawn = onReadyStream(key, () => collapseAtFounding(generateEventNarrative({ ...template, severity: [event.severity] }, event.yearsAgo,
        generateTradeNarrative2(event.type, context) || {}, /** @type {any} */ (key), /** @type {any} */ (facts)), template.type, age));
      const [anew] = withSiegeEndings([{ ...drawn, templateType: template.type }], config, houses);
      if (told.has(anew.name)) continue;
      if (own && (field[0] === 'plotHooks' || field[0] === 'lastingEffects')) {
        for (const line of /** @type {string[]} */ (/** @type {any} */ (anew)[field[0]])) {
          const itsTale = tale(spoken(settlement, line));
          if (heard.has(itsTale)) continue;
          heard.add(itsTale);
          out.push(...asWords(field, [line]));
        }
        continue;
      }
      out.push({
        lay: [{ field: ['name'], words: anew.name, stands: anew.name === event.name }, { field: ['description'], words: anew.description },
          ...inPlaces('lastingEffects', event.lastingEffects, anew.lastingEffects).map((l) => ({ ...l, stands: true })),
          ...inPlaces('plotHooks', event.plotHooks, anew.plotHooks).map((l) => ({ ...l, stands: true }))],
        words: `${anew.name}: ${anew.description}`,
      });
    }
  }
  return out;
}
