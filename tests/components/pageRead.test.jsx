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
    { label: 'Exports', words: 'Iron, Salt', items: ['Iron', 'Salt'] }, { label: 'Backs', words: 'Merchants, Military', items: ['Merchants', 'Military'] }]);
});
it('a label in a line of its own belongs to the words under it; the words after a fold stand under the heading before it', () => {
  expect(read(<><SectionHead>History</SectionHead><SectionFold head="Founding"><p><span className="lk-fields__label">Origin:</span></p><p>A market.</p></SectionFold><p>And then.</p></>))
    .toEqual([{ head: 'History', lines: [{ words: 'And then.' }] }, { head: 'Founding', lines: [{ label: 'Origin', words: 'A market.' }] }]);
});
it('an amount with its unit, and a list with a name that holds a comma', () => {
  expect(read(<>
    <Account unit="%" rows={[{ name: 'Port duties', note: 'Tolls on ships.', figure: '36' }]} />
    <Roll label="Imports" items={['Incense, ritual oil, and vestment materials', 'Salt']} />
  </>)[0].lines).toEqual([{ label: 'Port duties', words: '36% \u00b7 Tolls on ships.' },
    { label: 'Imports', words: 'Incense, ritual oil, and vestment materials; Salt', items: ['Incense, ritual oil, and vestment materials', 'Salt'] }]);
});
it('a list that is a row of the field list (its label with the colon, 2026-12-25) is read as a list under its bare label', () => {
  expect(read(<Roll beside label="What the land offers" items={['Timber', 'Water']} />)[0].lines)
    .toEqual([{ label: 'What the land offers', words: 'Timber, Water', items: ['Timber', 'Water'] }]);
});
it('a mark on a name of a list says what the list\'s own key says of it, and the key itself is no line', () => {
  const page = document.createElement('div');
  page.innerHTML = `<div class="lk-roll"><p class="lk-roll__label">Imports</p><ul><li class="lk-roll__item">Glass sand<span class="lk-mark">*</span></li><li class="lk-roll__item"><span class="lk-ledger-necessity">Iron</span></li><li class="lk-roll__item">Salt</li></ul></div>
    <p class="lk-key"><span class="lk-key__item"><span class="lk-mark lk-mark--key">*</span> The land gives too little of it</span> <span class="lk-ledger-necessity">The settlement cannot do without it</span></p>`;
  const items = ['Glass sand (the land gives too little of it)', 'Iron (the settlement cannot do without it)', 'Salt'];
  expect(blocksRead(page)[0].lines).toEqual([{ label: 'Imports', words: items.join(', '), items }]);
});
it('the lines that explain a page to its reader are left out, and what stands beside them is read', () => {
  expect(read(<>
    <p className="lk-dailylife-caption">The clerk’s own inference, kept out of the record.</p><p>Bread is dear.</p>
    <div data-layer="dm"><p className="lk-power-caption">The clerk’s own inference, kept out of the record.</p></div>
    <section data-testid="war-beliefs"><p className="lk-war-note">The clerk’s own inference, kept out of the record.</p></section>
    <p className="lk-power-caption">No powers recorded.</p>
    <p data-testid="services-ordinary-times">The descriptions here are of ordinary times.</p>
    <p data-testid="substrate-conditions-note">This reading includes the current crisis: famine.</p>
  </>)[0].lines).toEqual([{ words: 'Bread is dear.' }, { words: 'No powers recorded.' }]);
});
it('a price is a label and its words; what stands behind a dot in a card\'s name is a line of the card; a tie\'s card is named by its two', () => {
  expect(read(<><p className="lk-services-price">Price: usual</p>
    <section className="lk-entry"><p><span className="lk-entry__name"><span className="lk-word">High tension</span> Manor against Artisans{' \u00b7 a marriage'}</span></p></section>
    <section className="lk-entry"><p><span className="lk-entry__name">Ada</span> <span className="lk-word">Rivals</span> <span className="lk-relationships-second">Bo</span></p></section></>)).toEqual([
    { head: '', lines: [{ label: 'Price', words: 'usual' }] },
    { head: '', name: 'Manor against Artisans', lines: [{ words: 'High tension' }, { words: 'a marriage' }] },
    { head: '', name: 'Ada and Bo', lines: [{ words: 'Rivals' }] }]);
});
it('a line is read with its place on the card only where it is asked for', () => {
  const page = document.createElement('div');
  page.innerHTML = '<p class="lk-prose ek-part">One.</p><p data-testid="institution-desc">Two.</p>';
  expect(blocksRead(page)[0].lines).toEqual([{ words: 'One.' }, { words: 'Two.' }]);
  expect(blocksRead(page, { spots: true })[0].lines.map((l) => l.spot)).toEqual(['P.lk-prose', '@institution-desc']);
});
it('a quotation and who says it are one line; the DM\'s word on it is another', () => {
  const page = document.createElement('div');
  page.innerHTML = `<section class="lk-entry"><p><span class="lk-entry__name">Elders</span></p><div data-testid="card-voice"><span>“People who cross them don’t get much help.”</span><div data-testid="card-voice-by"><span>Moritz Kern</span>, the priest</div><div data-testid="card-voice-dm">Off the record, he lies.</div></div></section>`;
  expect(blocksRead(page)[0].lines).toEqual([{ words: '“People who cross them don’t get much help.” Moritz Kern, the priest', of: '“' }, { words: 'Off the record, he lies.' }]);
});
it('every line of one sort under a heading of a card carries it, with whom it is about', () => {
  const page = document.createElement('div');
  page.innerHTML = `<section data-testid="crisis-section"><p class="lk-crisis-event">Famine</p><h3>Stakes</h3><p data-testid="crisis-stake"><span>The Artisans</span><span> gain</span></p><p data-testid="crisis-stake"><span>Religion</span><span> loses</span></p>
    <h3>What it turns on</h3><p data-testid="crisis-lever"><span>Mills</span></p><p data-testid="crisis-lever"><span>Granary</span><span> · held by Ada</span></p><p>People wait.</p></section>`;
  expect(blocksRead(page)[0].lines).toEqual([{ label: 'Stakes', words: 'The Artisans gain', of: 'The Artisans' }, { label: 'Stakes', words: 'Religion loses', of: 'Religion' },
    { label: 'What it turns on', words: 'Mills', of: 'Mills' }, { label: 'What it turns on', words: 'Granary · held by Ada', of: 'Granary' }, { words: 'People wait.' }]);
});
it('a row that begins with its own name has it for a label; how a trade stands and what it puts out are one place each', () => {
  const page = document.createElement('div');
  page.innerHTML = `<p class="lk-power-dm-row"><strong>Head</strong> · <span>Ada</span>, the reeve</p><p class="lk-power-dm-row"><strong>Living with the criminals</strong>. Nobody asks.</p>
    <section class="lk-entry lk-ledger-flow"><p class="lk-entry__lead"><span class="lk-entry__name">Legal services</span> <span class="lk-word">Short of paper</span><span class="lk-entry__parts"><span> Export stopped</span></span></p>
    <p class="lk-entry__line"><span class="lk-entry__label">Outputs:</span> Legal services</p></section><section class="lk-entry lk-ledger-flow"><p><span class="lk-entry__name">Inns</span></p><p data-testid="flow-crisis-mark">Stopped by the siege.</p></section>`;
  expect(blocksRead(page, { spots: true }).map((b) => b.lines)).toEqual([[{ label: 'Head', words: 'Ada, the reeve', spot: 'P.lk-power-dm-row' }, { words: 'Living with the criminals. Nobody asks.', spot: 'P.lk-power-dm-row' }],
    [{ words: 'Short of paper · Export stopped', spot: '@state' }, { label: 'Outputs', words: 'Legal services', items: ['Legal services'], spot: '@yields' }], [{ words: 'Stopped by the siege.', spot: '@state' }]]);
});
