/**
 * tests/domain/editKit/namesExchanged.test.js: A NAME IN THE MAKER'S OWN WORDS EXCHANGED FOR ANOTHER (namesExchanged.js; the owner's words of
 * 2026-12-22, about 16:01 and 17:01 UTC). What a page prints as a link is what is exchanged, everywhere it stands, and nothing else is.
 */
import { describe, expect, test } from 'vitest';
import { buildDossierEntityIndex } from '../../../src/domain/dossier/entityLinks.js';
import { linkMentions } from '../../../src/domain/dossier/linkMentions.js';
import { withPrintedNames } from '../../../src/components/editKit/printedNames.js';
import { asItStood, namesExchanged, namesExchangedIn } from '../../../src/domain/editKit/namesExchanged.js';

const record = {
  name: 'Brandbruck', tier: 'town',
  npcs: [{ id: 'npc_1', name: 'Facca Gerbodos' }, { id: 'npc_2', name: 'Wielind Kastnerin' }, { id: 'npc_3', name: 'Oda Brandt' }, { id: 'npc_4', name: 'Oda Brandt' }],
  institutions: [{ id: 'inst_1', name: 'Town watch', category: 'Defense' }],
  powerStructure: { factions: [{ id: 'faction_1', faction: 'Merchants', isGoverning: true }] },
};
const index = withPrintedNames(buildDossierEntityIndex(record));
const to = (/** @type {Record<string, string>} */ names) => (/** @type {{ id: string }} */ found) => names[found.id];
const FACCA = to({ npc_1: 'Iva Roth' });

describe('a name exchanged in plain words', () => {
  test('wherever it stands, with what follows it left as it was', () => {
    expect(namesExchanged('Facca Gerbodos owes the mill. Nobody pays Facca Gerbodos\u2019s debts, not even Wielind Kastnerin.', index, FACCA))
      .toBe('Iva Roth owes the mill. Nobody pays Iva Roth\u2019s debts, not even Wielind Kastnerin.');
  });
  test('two that change places do so in one pass', () => {
    expect(namesExchanged('Facca Gerbodos fears Wielind Kastnerin.', index, to({ npc_1: 'Wielind Kastnerin', npc_2: 'Facca Gerbodos' })))
      .toBe('Wielind Kastnerin fears Facca Gerbodos.');
  });
  test('what is no link stays as it was typed: a surname alone, a name two people share, a name nobody exchanges', () => {
    const words = 'Gerbodos met Oda Brandt by the Town watch.';
    expect(namesExchanged(words, index, to({ npc_1: 'Iva Roth', npc_3: 'Ilse Brandt', npc_4: 'Ilse Brandt' }))).toBe(words);
  });
  test('a sentence draws a name as a link once; the exchange finds every place', () => {
    const words = 'Facca Gerbodos came, and Facca Gerbodos went.';
    const links = (/** @type {object} */ options) => linkMentions(words, index, null, options).filter((run) => run.type === 'link').length;
    expect(links({})).toBe(1);
    expect(links({ every: true })).toBe(2);
    expect(namesExchanged(words, index, FACCA)).toBe('Iva Roth came, and Iva Roth went.');
  });
  test('nothing to read, nothing exchanged', () => {
    expect(namesExchanged('', index, FACCA)).toBe('');
    expect(namesExchanged('Facca Gerbodos', null, FACCA)).toBe('Facca Gerbodos');
  });
});

describe('the same over the words a page keeps with their marks', () => {
  test('the marks stay, an address in one of them too', () => {
    expect(namesExchangedIn('<p><b>Facca Gerbodos</b> sells <i>ale &amp; bread</i> &lt;cheap&gt;.</p><p><a href="https://example.org/Facca Gerbodos">Facca Gerbodos</a></p>', index, FACCA))
      .toBe('<p><b>Iva Roth</b> sells <i>ale &amp; bread</i> &lt;cheap&gt;.</p><p><a href="https://example.org/Facca Gerbodos">Iva Roth</a></p>');
  });
  test('a new name that holds a letter markup uses is written as one', () => {
    expect(namesExchangedIn('<p>Facca Gerbodos</p>', index, to({ npc_1: 'Roth & Daughter' }))).toBe('<p>Roth &amp; Daughter</p>');
  });
  test('words with no name to exchange come back letter for letter', () => {
    const html = '<p>One &amp; two,&nbsp;three.</p><ul><li>Wielind Kastnerin</li></ul>';
    expect(namesExchangedIn(html, index, FACCA)).toBe(html);
  });
});

test('a thing written with a small first letter keeps it under its new name', () => {
  expect(asItStood('town watch', 'Town watch', 'Night guard')).toBe('night guard');
  expect(asItStood('Town watch', 'Town watch', 'Night guard')).toBe('Night guard');
  const said = namesExchanged('The town watch sleeps.', index, (found) => (found.id === 'inst_1' || found.entityType === 'institution' ? asItStood(found.value, 'Town watch', 'Night guard') : null));
  expect(said).toBe('The night guard sleeps.');
});
