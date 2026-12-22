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
import { asWords, onReadyStream } from './six.js';

/** How often each kind is asked. */
const TRIES = 8;

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, address, field }) {
  const timeline = settlement.history?.historicalEvents;
  const event = cardAt(timeline, 'event', address);
  const kinds = event && /** @type {Record<string, ReadonlyArray<string>>} */ (TIMELINE_CATEGORY_TYPES)[event.type];
  if (!kinds || !event.templateType) return [];
  const { worldLaw, age, context, config, facts } = pastOf(settlement, 'events');
  // an event the government's own reason names stays the event it is; so does one asked for a hook or an effect
  const own = field[0] === 'plotHooks' || field[0] === 'lastingEffects' || eventsTheSeatNames(settlement).some((/** @type {any} */ e) => e.name === event.name);
  const told = new Set(timeline.filter((/** @type {any} */ e) => e !== event).flatMap((/** @type {any} */ e) => [e.templateType, e.name]));
  const templates = HISTORICAL_EVENTS_DATA.filter((/** @type {any} */ t) => (own ? t.type === event.templateType : kinds.includes(t.type) && !told.has(t.type))
    && [t.severity || 'major'].flat().includes(event.severity) && worldLaw.allowsHistoryEvent(t) && trueToRecordAt(t, facts, false));
  /** @type {import('./six.js').Ready[]} */
  const out = [];
  for (const template of templates) {
    for (let i = 0; i < TRIES; i += 1) {
      const key = `${config._seed}::ready::${address}::${template.type}::${i}`;
      const drawn = onReadyStream(key, () => collapseAtFounding(generateEventNarrative({ ...template, severity: [event.severity] }, event.yearsAgo,
        generateTradeNarrative2(event.type, context) || {}, /** @type {any} */ (key), /** @type {any} */ (facts)), template.type, age));
      const [told1] = withSiegeEndings([{ ...drawn, templateType: template.type }], config, settlement.institutions || []);
      if (told.has(told1.name)) continue;
      if (own && (field[0] === 'plotHooks' || field[0] === 'lastingEffects')) {
        out.push(...asWords(field, /** @type {any} */ (told1)[field[0]]));
        continue;
      }
      out.push({
        lay: [{ field: ['name'], words: told1.name, stands: told1.name === event.name }, { field: ['description'], words: told1.description },
          ...inPlaces('lastingEffects', event.lastingEffects, told1.lastingEffects).map((l) => ({ ...l, stands: true })),
          ...inPlaces('plotHooks', event.plotHooks, told1.plotHooks).map((l) => ({ ...l, stands: true }))],
        words: `${told1.name}: ${told1.description}`,
      });
    }
  }
  return out;
}
