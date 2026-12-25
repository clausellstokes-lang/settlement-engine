/**
 * domain/editKit/ready/event.js: A PAST EVENT'S READY TEXTS (QUILLS 2, pools 1 and 3). The timeline's own writer
 * (historyGenerator.js :: generateEventNarrative) is asked again for the event that stands: its years and its weight kept, its kind any
 * of any category the record admits that the timeline does not tell already (the owner's words of 2026-12-22, about 13:58 UTC: "drawn
 * from all available pools"); the pages read the category's word from the name then (historyKindNames.js). A hook is one of its own kind's.
 * After the timeline's own hooks and effects stand the house's ready ones (data/readyLines/eventEffects.js, eventHooks.js): those of the
 * event's kind, then those of any event, which an event with no template (the compact, the great construction) has alone. Its name and
 * its sentence are chosen like any other event's. An event the government's own reason names stays what it is: its page offers the same
 * event told another way (data/readyLines/eventTellings.js).
 */
import { collapseAtFounding, generateEventNarrative, trueToRecordAt } from '../../../generators/historyGenerator.js';
import { generateTradeNarrative2 } from '../../../generators/history/historyEventStrands.js';
import { TIMELINE_CATEGORY_TYPES } from '../../../generators/history/historyPolicyData.js';
import { withSiegeEndings } from '../../../generators/history/siegeEnding.js';
import { HISTORICAL_EVENTS_DATA } from '../../../data/historyData.js';
import { eventAsPrinted } from '../../display/historyShown.js';
import { withStop } from '../../display/townText.js';
import { eventsTheSeatNames } from '../../seat/pastReasons.js';
import { cardAt, inPlaces, pastOf } from './past.js';
import { asWords, bare, linesHere, onReadyStream, spoken } from './handful.js';
import { EVENT_EFFECT_LINES } from '../../../data/readyLines/eventEffects.js';
import { EVENT_HOOK_LINES } from '../../../data/readyLines/eventHooks.js';
import { EVENT_TELLING_LINES } from '../../../data/readyLines/eventTellings.js';

/** How often each kind is asked. */
const TRIES = 8;
/** Each kind a timeline tells, and the first category that holds it. @type {ReadonlyMap<string, string>} */
const CATEGORY_OF = new Map(Object.entries(TIMELINE_CATEGORY_TYPES).flatMap(([category, kinds]) => kinds.map((kind) => /** @type {[string, string]} */ ([kind, category]))).reverse());
/** An old hook without the words that say who tells it ("The records of that time say: ..."): the same tale told by another is no other text. @param {unknown} line */
const tale = (line) => bare(String(line ?? '').replace(/^[A-Z][^:]{12,90}: (?=[a-z])/, ''));

/** The house's ready lines by the field they fill. @type {Readonly<Record<string, Readonly<Record<string, ReadonlyArray<string>>>>>} */
const HOUSE_LINES = Object.freeze({ lastingEffects: EVENT_EFFECT_LINES, plotHooks: EVENT_HOOK_LINES });
/**
 * The house's lines for one field of an event: its kind's, then any event's; none for a field that has no table. Any event's lines are
 * kin, so that a handful holds one of them as long as the kind has lines of its own.
 * @param {any} settlement @param {any} event @param {Array<string|number>} field @returns {import('./handful.js').Ready[]}
 */
function houseLines(settlement, event, field) {
  const key = String(field[0]);
  if (!Object.hasOwn(HOUSE_LINES, key)) return [];
  const table = HOUSE_LINES[key];
  const kind = String(event.templateType ?? '');
  const own = kind !== 'any' && Object.hasOwn(table, kind) ? linesHere(settlement, table[kind], `event:${key}:${kind}`) : [];
  return [...asWords(field, own), ...asWords(field, linesHere(settlement, table.any, `event:${key}:any`)).map((r) => ({ ...r, kin: 'any event' }))];
}

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, houses, address, field }) {
  const timeline = settlement.history?.historicalEvents;
  const event = cardAt(timeline, 'event', address);
  if (!event) return [];
  const house = houseLines(settlement, event, field);
  const itsOwn = field[0] === 'plotHooks' || field[0] === 'lastingEffects';
  if (itsOwn && !CATEGORY_OF.has(event.templateType)) return house;
  const { worldLaw, age, context, config, facts } = pastOf(settlement, houses, 'events');
  // an event the government's own reason names stays the event it is; so does one asked for a hook or an effect
  const named = eventsTheSeatNames(settlement).some((/** @type {any} */ e) => e.name === event.name);
  const own = itsOwn || named;
  const told = new Set(timeline.filter((/** @type {any} */ e) => e !== event).flatMap((/** @type {any} */ e) => [e.templateType, e.name]));
  const templates = HISTORICAL_EVENTS_DATA.filter((/** @type {any} */ t) => (own ? t.type === event.templateType : CATEGORY_OF.has(t.type) && !told.has(t.type))
    && [t.severity || 'major'].flat().includes(event.severity) && worldLaw.allowsHistoryEvent(t) && trueToRecordAt(t, facts, false));
  const heard = new Set(timeline.flatMap((/** @type {any} */ e) => e.plotHooks || []).map(tale));
  /** @type {import('./handful.js').Ready[]} */
  const out = [];
  for (const template of templates) {
    for (let i = 0; i < TRIES; i += 1) {
      const key = `${config._seed}::ready::${address}::${template.type}::${i}`;
      const drawn = onReadyStream(key, () => collapseAtFounding(generateEventNarrative({ ...template, severity: [event.severity] }, event.yearsAgo,
        generateTradeNarrative2(/** @type {any} */ (CATEGORY_OF.get(template.type)), context) || {}, /** @type {any} */ (key), /** @type {any} */ (facts)), template.type, age));
      const [written] = withSiegeEndings([{ ...drawn, templateType: template.type }], config, houses);
      const anew = eventAsPrinted(written, settlement); // what is offered is what the page would print: laid, it is the maker's own and prints as it stands
      if (told.has(anew.name)) continue;
      if (itsOwn) {
        for (const line of /** @type {string[]} */ (/** @type {any} */ (anew)[field[0]])) {
          const itsTale = tale(spoken(settlement, line));
          if (heard.has(itsTale)) continue;
          heard.add(itsTale);
          out.push(...asWords(field, [line]));
        }
        continue;
      }
      out.push({
        lay: [{ field: ['name'], words: anew.name, stands: anew.name === event.name }, { field: ['description'], words: withStop(anew.description) },
          ...inPlaces('lastingEffects', event.lastingEffects, anew.lastingEffects).map((l) => ({ ...l, stands: true })),
          ...inPlaces('plotHooks', event.plotHooks, anew.plotHooks).map((l) => ({ ...l, stands: true }))],
        words: `${anew.name}: ${withStop(anew.description)}`,
        lead: anew.name,
        kin: template.type,
      });
    }
  }
  if (named && !itsOwn) {
    for (const line of /** @type {Record<string, ReadonlyArray<string>>} */ (EVENT_TELLING_LINES)[event.templateType] || []) {
      out.push({ lay: [{ field: ['name'], words: event.name, stands: true }, { field: ['description'], words: line }], words: `${event.name}: ${line}`, lead: event.name });
    }
  }
  return [...out, ...house];
}
