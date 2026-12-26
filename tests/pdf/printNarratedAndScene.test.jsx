// @vitest-environment node
/**
 * printNarratedAndScene.test.jsx: rows 1457, 1458, 1488, 1475 and 1477 of the second pass. A narrated
 * copy prints what the narration wrote for each page and each crisis; every copy opens on the
 * page's own scene; what a reader's record does not carry, its print does not carry; the
 * pages that are printed stand once in Contents and once on their tab's title sheet, in the order they are printed in.
 */
import { describe, test, expect } from 'vitest';
import { SettlementPDF } from '../../src/pdf/SettlementPDF.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { crisisContainer } from '../../src/domain/facts/crisisKind.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';

function leaves(node, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { node.forEach((n) => leaves(n, out)); return out; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), out);
  return leaves(node.props?.children, out);
}
const text = (props) => leaves(SettlementPDF(props)).join('\n');

const town = normalizeSettlement(generateSettlementPipeline(
  { settType: 'town', stressTypes: ['famine'], stressCount: 1 }, null, { seed: 'print-narrated', customContent: {} }));
const PAGES = ['economics', 'services', 'power', 'defense', 'npcs', 'history', 'resources', 'viability'];
const narrativeNotes = Object.fromEntries(PAGES.map((k) => [k, `The ⟦entity:x|${k} passage⟧ of the page.`]));
const stress = crisisContainer(town).map((x) => ({ ...x, summary: 'The narrated famine empties the lofts.' }));
const narrated = { ...town, narrativeNotes, stressors: stress };

describe('a narrated copy prints the narration', () => {
  const on = text({ settlement: town, aiSettlement: narrated, narrativeMode: true });
  const off = text({ settlement: town, aiSettlement: narrated, narrativeMode: false });

  test('each of the eight chapters opens on its page\'s passage, once, with no marks round a name', () => {
    for (const k of PAGES) expect(on.split(`The ${k} passage of the page.`).length - 1, k).toBe(1);
    // Row 1577 prints the same word at the head of every page of a narrated copy, so each passage's own head is read above it.
    // The word printed is "Enhanced" since the players' PDF (2026-12-26): it is what the product calls such a copy everywhere.
    const printed = on.split('\n');
    for (const k of PAGES) expect(printed[printed.indexOf(`The ${k} passage of the page.`) - 1], k).toBe('Enhanced');
    expect(on).not.toContain('⟦'); // anchored: the same text is found to hold each chapter's passage above
  });
  test('the crisis prints the paragraph written for it', () => {
    expect(on).toContain('The narrated famine empties the lofts.');
  });
  test('the copy without the narration prints none of it', () => {
    expect(off).toContain('Tonight');
    expect(off).not.toContain('passage of the page'); // anchored: the same text is found to hold "Tonight" on the line above
    expect(off).not.toContain('The narrated famine'); // anchored: the same text is found to hold "Tonight" above
  });
  test('a reader\'s record holds no narrated passage, so its print holds none', () => {
    const readers = toPublicSafe(narrated);
    const page = text({ settlement: readers, aiSettlement: readers, narrativeMode: true });
    expect(page).toContain('Economics');
    expect(page).not.toContain('passage of the page'); // anchored: the same page is found to hold "Economics" on the line above
  });
});

describe('the scene the page opens on', () => {
  test('every copy prints it, first in the Overview', () => {
    expect(town.arrivalScene, 'premise').toBeTruthy();
    const page = text({ settlement: { ...town, arrivalScene: 'You come down to the ford at dusk.' } });
    expect(page.indexOf('Arrival scene')).toBeGreaterThan(-1);
    expect(page.indexOf('You come down to the ford at dusk.')).toBeLessThan(page.indexOf('Systems health'));
  });
  test('a record whose scene is held back prints neither the scene nor its heading', () => {
    const page = text({ settlement: { ...town, arrivalScene: undefined } });
    expect(page).toContain('Systems health');
    expect(page).not.toContain('Arrival scene'); // anchored: the same page is found to hold "Systems health" on the line above
  });
});

// 2026-12-26: no chapter number is printed any more; the sheets' own numbers stand there. What the numbers held is held by the pages themselves:
// Contents and the title sheets name every printed page, none that is not, in the order of the document.
test('Contents and the title sheets name the pages that are printed, each once, in their order', () => {
  const tree = SettlementPDF({ settlement: town });
  const found = { links: [], pages: [] };
  const walk = (node) => {
    if (node == null || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach((n) => walk(n)); return; }
    const p = node.props || {};
    if (typeof p.src === 'string' && p.src.startsWith('#chapter-')) found.links.push(p.src.slice(9));
    if (typeof p.id === 'string' && p.id.startsWith('chapter-')) found.pages.push(p.id.slice(8));
    walk(typeof node.type === 'function' ? node.type(p) : p.children);
  };
  walk(tree);
  expect(found.pages.length).toBeGreaterThan(12);
  expect(new Set(found.pages).size, 'no page is printed twice').toBe(found.pages.length);
  expect(found.links.slice(0, found.pages.length), 'Contents').toEqual(found.pages);
  expect(found.links.slice(found.pages.length), 'the title sheets').toEqual(found.pages);
});
