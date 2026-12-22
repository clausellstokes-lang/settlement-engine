/** @vitest-environment jsdom */
/**
 * doorsCuresThreatCaption.test.jsx: WHILE THE REALM IS CLOSED, THE THREAT ASSESSMENT CAPTION
 * PROMISES NO RE-JUDGING, ON THE PAGE AND IN THE PDF ALIKE (src/lib/underDevelopment.js; the
 * nineteenth chair's ruling N-52 point 4 (a), row X3 of EXPORTS CHECK 1).
 *
 * DOORS 27's measure (STATE, unit X (a)): no event the open composer applies moves the
 * Disasters & Famine score; the pulse alone re-judges it. So while the Realm is closed the clause
 * leaves the caption where its words are made, the Defense tab and the document's Defense
 * chapter. Opened by the one helper, today's sentence returns on both.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { SettlementPDF } from '../../src/pdf/SettlementPDF.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';

const OPEN = 'How ready the settlement is for each threat, as judged at the first survey; Disasters & Famine is re-judged as your campaign goes on.'; // RE-AIMED (WORDS 2, group A row 115)
const CLOSED = 'How ready the settlement is for each threat, as judged at the first survey.';

/** The PDF tree walked to its text leaves (as tests/components/houseLabelEverySurface.test.jsx does). */
function pdfText(node, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) pdfText(n, out); return out; }
  if (typeof node === 'object') {
    if (typeof node.type === 'function') { out.push('\n'); pdfText(node.type(node.props), out); out.push('\n'); return out; }
    if (node.type && typeof node.type === 'object' && typeof node.type.type === 'function') return pdfText({ type: node.type.type, props: node.props }, out);
    out.push('\n'); pdfText(node.props?.children, out); out.push('\n');
  }
  return out;
}

/** The caption each face prints: the one line that opens with the caption's own first words. */
function captions(town) {
  const { container } = render(<DefenseTab settlement={town} />);
  const page = [...container.querySelectorAll('div')]
    .map((el) => el.textContent)
    .filter((t) => t.startsWith('How ready the settlement is for each threat'));
  const pdf = pdfText({ type: SettlementPDF, props: { settlement: town, phase: 'canon', variant: 'canon_dossier', faithUnlocked: true } })
    .join('').split('\n').map((l) => l.trim()).filter((l) => l.startsWith('How ready the settlement is for each threat'));
  return { page, pdf };
}

let TOWN;
beforeAll(() => {
  TOWN = generateSettlementPipeline({ tier: 'town' }, null, { seed: 'doors27-threat-caption', customContent: {} });
});
beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the Realm closed: the threat caption promises no re-judging', () => {
  test('the Defense tab and the Defense chapter print the caption without the clause', () => {
    const { page, pdf } = captions(TOWN);
    expect(page, 'anchor: the tab prints its caption').toEqual([CLOSED]);
    expect(pdf, 'anchor: the chapter prints its caption').toEqual([CLOSED]);
  });
});

describe('the Realm opened by the one helper: today\'s caption', () => {
  test('both faces print today\'s sentence', () => {
    H.open = [DOOR.REALM];
    const { page, pdf } = captions(TOWN);
    expect(page).toEqual([OPEN.replace('Disasters & Famine', 'Disasters and famine')]); // LISTS 2, W3: the page's words; the print's follow with its own part
    expect(pdf).toEqual([OPEN]);
  });
});
