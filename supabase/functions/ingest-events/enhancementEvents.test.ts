/** enhancementEvents.test.ts: the events of an enhancement are taken with exactly their fields, each from its closed list, and with nothing else. */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { ENHANCEMENT_EVENT_FIELDS, fieldsRefused } from './enhancementEvents.ts';
import { EVENT_CLASS, EVENTS } from '../_shared/analyticsEventsBundle.js';

/** A right value for every field. */
const right = (event: string): Record<string, unknown> => Object.fromEntries(Object.entries(ENHANCEMENT_EVENT_FIELDS[event]).map(([k, r]) =>
  [k, r === 'yes_no' ? true : Array.isArray(r) ? r[0] : 7]));

Deno.test('each stands with its own fields; one field more, one fewer, or a value that is on no list, and it is refused', () => {
  const names = Object.keys(ENHANCEMENT_EVENT_FIELDS);
  assertEquals(names.length, 14);
  for (const event of names) {
    const props = right(event);
    assertEquals(fieldsRefused(event, props), null, event);
    for (const more of ['name', 'text', 'field', 'note', '__proto__x']) assertEquals(fieldsRefused(event, { ...props, [more]: 'Ada Moor' }), 'unknown_field', event);
    for (const k of Object.keys(props)) {
      const { [k]: _gone, ...fewer } = props;
      assertEquals(fieldsRefused(event, fewer), 'unknown_value', `${event} without ${k}`);
      for (const v of ['Ada Moor', '', null, -1, 1.5, 1e9, ['quick'], { a: 1 }, 'true']) assertEquals(fieldsRefused(event, { ...props, [k]: v }), 'unknown_value', `${event} ${k} ${v}`);
    }
    for (const none of [undefined, null, 'x', []]) assertEquals(fieldsRefused(event, none), 'unknown_value');
  }
});
Deno.test('every one of them is an event the site knows, and needs no word on research', () => {
  const known = Object.entries(EVENTS) as Array<[string, string]>;
  for (const event of Object.keys(ENHANCEMENT_EVENT_FIELDS)) {
    const key = known.find(([, name]) => name === event)?.[0];
    assertEquals([event, (EVENT_CLASS as Record<string, string>)[key ?? '']], [event, 'essential']);
  }
  const mine = known.map(([, name]) => name).filter((n) => /^(enhancement|credits)_/.test(n));
  assertEquals(mine.sort(), Object.keys(ENHANCEMENT_EVENT_FIELDS).sort());
});
Deno.test('ai_generation_* say the choice, one of three, beside the fields they had; other events are not asked', () => {
  for (const event of ['ai_generation_started', 'ai_generation_completed', 'ai_generation_failed']) {
    assertEquals([fieldsRefused(event, { type: 'narrative', choice: 'fine' }), fieldsRefused(event, { type: 'progression' }), fieldsRefused(event, { choice: 'Ada Moor' })], [null, null, 'unknown_value']);
  }
  assertEquals(fieldsRefused('homepage_view', { anything: 1 }), null);
  assertEquals(fieldsRefused('toString', { anything: 1 }), null);
});
