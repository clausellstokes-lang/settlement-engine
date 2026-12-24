/**
 * @vitest-environment jsdom
 *
 * tests/components/pageRead.test.jsx: A DRAWN PAGE, READ OFF (CHRONICLE 2): by the shared devices the pages are made of, and no word passed over.
 */
import { flushSync } from 'react-dom';
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { blocksRead } from '../../src/components/changeLog/pageRead.js';
import { Account, CommaLine, Entry, FieldList, GroupLabel, Roll, Schedule, SectionFold, SectionHead } from '../../src/components/organic/Devices.jsx';

afterEach(cleanup);
const read = (/** @type {any} */ page) => { let c = /** @type {any} */ (null); flushSync(() => { c = render(page).container; }); return blocksRead(c); };

it('headings, cards with their address and name, labels and words', () => {
  expect(read(<>
    <p>Before any heading.</p>
    <SectionHead>Past events</SectionHead>
    <Entry id="dossier-npc-ada" name="Ada" kind="Smith" lines={[{ label: 'Flaw', value: 'greedy' }]}>Works the forge.</Entry>
    <p>After the card.</p>
    <GroupLabel count="(3)">Crafts</GroupLabel>
    <p><strong>Food:</strong> plenty</p>
  </>)).toEqual([
    { head: '', lines: [{ words: 'Before any heading.' }] },
    { head: 'Past events', lines: [{ words: 'After the card.' }] },
    { head: 'Past events', key: 'dossier-npc-ada', name: 'Ada', lines: [{ words: 'Smith' }, { words: 'Works the forge.' }, { label: 'Flaw', words: 'greedy' }] },
    { head: 'Crafts', lines: [{ label: 'Food', words: 'plenty' }] },
  ]);
});
it('tables, field lists, rolls and lists in a row', () => {
  expect(read(<>
    <FieldList rows={[{ label: 'Government', value: 'Council' }]} />
    <Account rows={[{ name: 'Guild fees', note: 'Yearly.', figure: '23' }]} />
    <Schedule columns={[{ key: 'a', label: 'Part' }, { key: 'b', label: 'Now' }]} rows={[{ a: 'Size', b: 'Town' }]} />
    <Roll label="Exports" items={['Iron', 'Salt']} />
    <CommaLine label="Backs" items={['Merchants', 'Military']} />
  </>)[0].lines).toEqual([{ label: 'Government', words: 'Council' }, { label: 'Guild fees', words: '23 · Yearly.' }, { label: 'Part', words: 'Now' }, { label: 'Size', words: 'Town' },
    { label: 'Exports', words: 'Iron' }, { label: 'Exports', words: 'Salt' }, { label: 'Backs', words: 'Merchants, Military' }]);
});
it('a label in a line of its own belongs to the words under it; the words after a fold stand under the heading before it', () => {
  expect(read(<><SectionHead>History</SectionHead><SectionFold head="Founding"><p><span className="lk-fields__label">Origin:</span></p><p>A market.</p></SectionFold><p>And then.</p></>))
    .toEqual([{ head: 'History', lines: [{ words: 'And then.' }] }, { head: 'Founding', lines: [{ label: 'Origin', words: 'A market.' }] }]);
});
