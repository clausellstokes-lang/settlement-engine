/**
 * tests/setup/dayColours.js: A CASE READS THE DAY'S COLOURS. Since the dark look (the owner's word of 2026-12-25) every flat colour of
 * components/theme.js is a name with its day's value in it, `var(--name, #HEX)` (design/tokens.js, `named`). By day a browser draws the
 * value, for no such name is set; the test browser knows no names at all, and a rule that holds one stays in one piece there: its
 * `borderStyle` and its `backgroundColor` read as nothing, and a case that looks for a box would find none and pass. So here a named
 * colour is written into an element's own style by its day's value, and every case reads what it read before the names came, as strictly.
 * Only the look's own names, only an element's plain properties: a custom property keeps the name it is handed.
 * The night's values are held by tests/design/nightLook.test.js. The one reading of a name: tests/helpers/dayColour.js.
 */
import { dayOf } from '../helpers/dayColour.js';

const LOOK = /var\(--(?:color|sem|flat|sw)-|var\(--gold-tint/;

if (typeof document !== 'undefined') {
  const day = (/** @type {unknown} */ v) => (typeof v === 'string' && LOOK.test(v) ? dayOf(v) : v);
  const done = Symbol.for('settlementforge.tests.dayColours');
  for (let proto = Object.getPrototypeOf(document.createElement('i').style); proto && proto !== Object.prototype; proto = Object.getPrototypeOf(proto)) {
    if (Object.hasOwn(proto, done)) break;
    Object.defineProperty(proto, done, { value: true });
    for (const key of Object.getOwnPropertyNames(proto)) {
      const own = Object.getOwnPropertyDescriptor(proto, key);
      if (own?.set && own.configurable) Object.defineProperty(proto, key, { ...own, set(v) { own.set.call(this, day(v)); } });
      else if (key === 'setProperty' && own?.configurable) {
        Object.defineProperty(proto, key, { ...own, value(name, v, ...rest) { return own.value.call(this, name, String(name).startsWith('--') ? v : day(v), ...rest); } });
      }
    }
  }
}
