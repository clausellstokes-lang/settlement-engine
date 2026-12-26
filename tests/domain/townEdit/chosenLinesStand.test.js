/**
 * chosenLinesStand.test.js: A LINE THE MAKER CHOSE IS THE LINE THAT IS PRINTED (the second readers, 2026-12-25). Every hook, secret and first look
 * offered to a toll-keeper, a smith, an innkeeper and one who came not long ago is chosen through the one door; the NPCs page, the print and
 * "What changes" then say that line and no other. What is typed stands whatever it says, and a line the settlement deals again is its own once more.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { personAttributeOptions } from '../../../src/domain/townEdit/personAttribute.js';
import { isChosen, isPicked } from '../../../src/domain/people/chosenLines.js';
import { withPeopleShown } from '../../../src/domain/people/linesThatFit.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { rootsLineOf } from '../../../src/domain/voices/roots.js';
import { factsOf } from '../../../src/components/changeLog/changeFacts.js';
import { forgeAsTheButton } from '../../helpers/buttonBirths.js';

const WHO = Object.freeze({
  'a toll-keeper': (/** @type {any} */ _s, /** @type {any} */ c) => c.title === 'the toll-keeper',
  'a smith': (/** @type {any} */ _s, /** @type {any} */ c) => /smith$/.test(c.title),
  'an innkeeper': (/** @type {any} */ _s, /** @type {any} */ c) => /innkeeper|tavern keeper|alewife/.test(c.title),
  'one who came not long ago': (/** @type {any} */ s, /** @type {any} */ c) => /not long ago/.test(rootsLineOf(s, c) || ''),
});
/** @type {Map<string, { s: any, id: string }>} */
const found = new Map();
beforeAll(async () => {
  await loadGenerationLawPayloads();
  forgeAsTheButton('chosen-lines', 2, (_seed, s) => {
    for (const [who, is] of Object.entries(WHO)) { const c = found.has(who) ? null : s.npcs.find((/** @type {any} */ x) => is(s, x)); if (c) found.set(who, { s: { ...s, id: 'save-1' }, id: String(c.id) }); }
  });
}, 120000);

const READ = Object.freeze({
  hook: (/** @type {any} */ c) => c.plotHooks[0], secret: (/** @type {any} */ c) => c.secret.what, presentation: (/** @type {any} */ c) => c.presentation.impression,
});
const cardOf = (/** @type {any} */ s, /** @type {string} */ id) => s.npcs.find((/** @type {any} */ c) => String(c.id) === id);
const stateOf = (/** @type {any} */ settlement) => ({ settlement, dossierEdits: [], notes: null });

describe('a line the maker chose', () => {
  for (const who of Object.keys(WHO)) {
    test(`${who}: each line offered is the line printed`, () => {
      const { s, id } = /** @type {{ s: any, id: string }} */ (found.get(who));
      let read = 0;
      for (const [attribute, of] of Object.entries(READ)) {
        const listed = personAttributeOptions(s, id, attribute);
        /** @type {string[]} */ const other = [];
        listed.options.forEach((/** @type {string} */ value, /** @type {number} */ i) => {
          const change = { kind: 'set-person-attribute', id, attribute, value };
          const done = applyTownChange({ id: 'save-1', settlement: s }, change);
          expect(done.ok, `${attribute}: ${value}`).toBe(true);
          const town = done.town.settlement;
          const says = [cardOf(withPeopleShown(town), id), cardOf(printRecordOf(town, { audience: 'owner' }), id)].map(of);
          if (says.some((line) => line !== of(cardOf(town, id)))) other.push(`${value} -> ${says.join(' | ')}`);
          read += 1;
          if (i || attribute === 'presentation') return;
          const told = factsOf([{ road: 'record', before: s, after: town, steps: [{ change, town: done.town, delta: done.delta }] }], stateOf(s), stateOf(town));
          expect(JSON.stringify(told.own), `${attribute} in "What changes"`).toContain(JSON.stringify(value.replace(/'/g, '\u2019')).slice(1, 40));
        });
        expect(other, attribute).toEqual([]);
      }
      expect(read, 'NOT VACUOUS').toBeGreaterThan(5);
    }, 120000);
  }
  test('none is offered that the page would say otherwise, even had nobody chosen it', () => {
    const { s, id } = /** @type {{ s: any, id: string }} */ (found.get('an innkeeper'));
    for (const value of personAttributeOptions(s, id, 'hook').options) {
      const unmarked = { ...s, npcs: s.npcs.map((/** @type {any} */ c) => (String(c.id) === id ? { ...c, plotHooks: [value] } : c)) };
      expect(cardOf(withPeopleShown(unmarked), id).plotHooks[0]).toBe(value);
    }
  });
  test('what is typed stands, a line of a list among it; dealt again, it is the settlement\'s own once more', () => {
    const { s, id } = /** @type {{ s: any, id: string }} */ (found.get('a toll-keeper'));
    const set = (/** @type {any} */ town, /** @type {any} */ change) => applyTownChange({ id: 'save-1', settlement: town }, { kind: 'set-person-attribute', id, ...change }).town.settlement;
    const line = 'Two buyers are coming on the same morning to collect the same order.';
    const typed = set(s, { attribute: 'hook', typed: line });
    expect(cardOf(withPeopleShown(typed), id).plotHooks[0]).toBe(line);
    expect([isChosen(cardOf(typed, id), 'plotHooks.0'), isPicked(cardOf(typed, id), 'plotHooks.0')]).toEqual([true, false]);
    const emptied = set(typed, { attribute: 'hook', typed: '' });
    expect(isChosen(cardOf(emptied, id), 'plotHooks.0')).toBe(false);
  });
});
