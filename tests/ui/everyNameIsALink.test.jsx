/** @vitest-environment jsdom */
/**
 * NAMES ARE LINKS THROUGHOUT (LINKS 1, point H; the owner's words of about 00:14 UTC on 2026-12-22): on two settlements, on the
 * maker's face and the players', no name of the page's own index stands on any tab as bare words where the reader may open it,
 * but for the short written list (tests/helpers/bareNamesWalk.jsx :: STAYS_BARE), which may only grow shorter; and the mark of a
 * link is one everywhere (src/design/organic/lookLink.js).
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import { linkMentions } from '../../src/domain/dossier/linkMentions.js';
import { STAYS_BARE, WALK_FACES, WALK_TOWNS, bareIn, walkFace, walkTown } from '../helpers/bareNamesWalk.jsx';

window.matchMedia = window.matchMedia || /** @type {any} */ ((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
/** @type {any} */ (Element.prototype).scrollIntoView = () => {};
afterEach(cleanup);

describe('every name on a settlement\'s page is a link', () => {
  for (const key of ['village', 'own']) test(`the settlement "${key}", both faces, every tab`, async () => {
    const town = await walkTown(WALK_TOWNS.find((t) => t.key === key));
    /** @type {string[]} */ const bare = []; /** @type {string[]} */ const offMark = [];
    let links = 0;
    for (const face of WALK_FACES) await walkFace(town, face, (tab, panel, forms) => {
      for (const b of bareIn(panel, forms)) if (!b.shared && !b.stays) bare.push(`${face} ${tab} [${b.block}] ${b.name} (${b.kind}): ${b.line}`);
      for (const a of panel.querySelectorAll('[role="link"][data-entity-type]')) {
        links += 1;
        const st = /** @type {HTMLElement} */ (a).style;
        if (st.color !== 'inherit' || st.fontWeight !== 'inherit' || !/underline/.test(st.textDecoration + st.textDecorationLine) || !/--_ink-secondary/.test(st.textDecorationColor)) offMark.push(`${face} ${tab} ${a.textContent}: ${st.cssText}`);
      }
    });
    expect(links, 'anti-vacuity: the pages hold links').toBeGreaterThan(100);
    expect(bare).toEqual([]);
    expect(offMark).toEqual([]);
  }, 300000);

  test('the list of what stays bare only grows shorter', () => { expect(STAYS_BARE.length).toBeLessThanOrEqual(9); });
});

describe('the linker\'s two added forms and its one-link-a-paragraph rule', () => {
  /** @param {string} name @param {string} type @param {string[]} [printedNames] */
  const e = (name, type, printedNames) => ({ id: `${type}.${name}`, type, tab: 'x', currentName: name, printedNames, identity: { interactive: true } });
  const index = /** @type {any} */ ({ institutions: [e('Town watch', 'institution'), e('Merchant guilds (15-40)', 'institution', ['Merchant guilds']), e('Mine', 'institution')], factions: [e('Merchants', 'faction')] });
  const links = (/** @type {string} */ text) => linkMentions(text, index).filter((s) => s.type === 'link').map((s) => s.value);
  test('a name is a link the first time it stands in a paragraph, in either form, and plain words after', () => {
    expect(links('The town watch sleeps. Town watch pay is late.')).toEqual(['town watch']);
    expect(linkMentions('The town watch sleeps. Town watch pay is late.', index).map((s) => s.value).join('')).toBe('The town watch sleeps. Town watch pay is late.');
  });
  test('the name as the page prints it', () => { expect(links('Ask the merchant guilds, or Merchant guilds (15-40).')).toEqual(['merchant guilds']); });
  test('a one-word name links in its capital form alone, and never as a piece of a title', () => {
    expect(links('The Merchants hold the Mine.')).toEqual(['Merchants', 'Mine']);
    expect(links('merchants and a mine; the Mine-Master; Old Mine; Mine & quarry')).toEqual([]);
    // the site's own titles of two parts, with "and" written out (2026-12-25); beside another name "and" parts two names
    const mark = /** @type {any} */ ({ institutions: [e('Taverns', 'institution')], factions: [e('Religion', 'faction')] });
    const marked = (/** @type {string} */ text) => linkMentions(text, mark).filter((s) => s.type === 'link').map((s) => s.value);
    expect(marked('Religion and civic')).toEqual([]);
    expect(marked('Taverns and social life')).toEqual([]);
    expect(marked('Religion and Artisans are at odds.')).toEqual(['Religion']);
  });
  test('a base power\'s plain word at a sentence\'s start speaks of ordinary people; with its article, beside another name or as a label it is the power', () => {
    expect(links('Merchants from abroad. Letters of credit are honoured.')).toEqual([]);
    expect(links('Letters of credit are honoured. Merchants from abroad.')).toEqual([]);
    for (const named of ['Merchants', 'Merchants (Strong)', 'Merchants, Mine', 'Merchants and Artisans are at odds.', 'It hires Merchants from abroad.', 'Nobody pays. The Merchants from abroad do.']) expect(links(named), named).toContain('Merchants');
    // a small word before it does not make it a piece of a longer name
    expect(links('Behind Merchants by too much to challenge.')).toEqual(['Merchants']);
    // a name a maker gave, and a house of one word, are no plain word of a power's
    expect(links('Mine from abroad.')).toEqual(['Mine']);
  });
});
