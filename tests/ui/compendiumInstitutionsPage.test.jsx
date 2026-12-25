/**
 * @vitest-environment jsdom
 *
 * tests/ui/compendiumInstitutionsPage.test.jsx — the Institutions page shows ALL institutions
 * with their backing, services and flows, each line read from a registry (H7).
 *
 * The owner, 2026-11-10, verbatim: "Abd the institution page should show ALL institutions
 * with their native power backing and services and flows into other institutions. The
 * search bar simply ends up as a filter."
 *
 * Census (2026-12-25, over the 282): backing 267 (institutionBacking.js; fifteen have no weight and back nobody), services 277
 * (institutionServices.js, by the key the forge resolves: fourteen more than by the exact name; three tables are empty, Water source,
 * Multiple water sources and Sewage system, so no line), and from the recipes (domain/supply/institutionSupply.js): needs 148, makes 81,
 * flows into other institutions 55 (eight flowed only into one that shares no size with them). A field a registry does not
 * hold prints NO line, pinned on a named silent case.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { institutionFacts } from '../../src/domain/compendium/institutionFacts.js';
import { distinctInstitutions, institutionAnchor } from '../../src/components/compendium/institutionSearchEntries.js';
import { backingRowFor } from '../../src/data/institutionBacking.js';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';

vi.mock('../../src/store/index.js', () => {
  const state = { getCustomContentCount: () => 0 };
  function useStore(selector) { return selector(state); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => state;
  return { useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

afterEach(cleanup);

describe('H7 — the facts are read from the registries', () => {
  it('the census: backing 267, services 277, needs 148, makes 81, flows 55, a size for all', () => {
    const all = distinctInstitutions();
    expect(all).toHaveLength(CD.institutions.distinctNames);
    const facts = all.map((i) => institutionFacts(i));
    expect(facts.filter((f) => f.backing).length).toBe(267);
    expect(facts.filter((f) => f.services).length).toBe(277);
    expect(institutionFacts({ name: 'Water source' }).services).toBeNull(); // an empty table is a silent registry
    expect(facts.filter((f) => f.needs).length).toBe(148);
    expect(facts.filter((f) => f.makes).length).toBe(81);
    expect(facts.filter((f) => f.flowsInto).length).toBe(55);
    expect(facts.filter((f) => f.size).length).toBe(282);
  });

  it('each backing line is the registry row itself: shares sum to one, largest first; one of no weight has none', () => {
    for (const i of distinctInstitutions()) {
      const f = institutionFacts(i);
      const row = backingRowFor(i.name);
      if (row.weight === 0) { expect(f.backing, i.name).toBeNull(); continue; }
      expect(Object.fromEntries(f.backing.map((b) => [b.archetype, b.share]))).toEqual(row.shares);
      expect(f.backing.reduce((n, b) => n + b.share, 0)).toBeCloseTo(1, 9);
      for (let k = 1; k < f.backing.length; k++) expect(f.backing[k - 1].share).toBeGreaterThanOrEqual(f.backing[k].share);
    }
  });

  // RE-AIMED (COMPENDIUM TRUE, 2026-12-25): by the key the forge resolves, not the exact name: the Wayside inn has an inn's services in a dossier.
  it('services are the table’s own keys, by the key the forge resolves; a name that resolves to none has none', () => {
    expect(institutionFacts({ name: 'Mill' }).services).toEqual(Object.keys(INSTITUTION_SERVICES.Mill));
    expect(institutionFacts({ name: 'Wayside inn' }).services).toEqual(Object.keys(INSTITUTION_SERVICES['Inn/Tavern']));
    expect(institutionFacts({ name: 'Zzyzx' }).services).toBeNull();
  });

  it('the Mill needs grain and makes flour, and the Mills’ flour flows into the bakers; a house without a recipe\u2019s goods has none of the three', () => {
    const mill = institutionFacts({ name: 'Mill' });
    expect(mill.needs).toBe('Grain');
    expect(mill.makes).toBe('Flour');
    // RE-AIMED (COMPENDIUM TRUE, 2026-12-25): the bakers begin at a town, where the mills are Mills; a village's Mill stands beside none.
    expect(mill.flowsInto).toBeNull();
    expect(institutionFacts({ name: 'Mills (2-5)' }).flowsInto.map((t) => t.printed)).toEqual(['Bakers']);
    const market = institutionFacts({ name: 'Periodic market' });
    expect([market.needs, market.makes, market.flowsInto]).toEqual([null, null, null]);
  });
});

describe('H7 — the page', () => {
  it('shows ALL institutions, each card carrying exactly the lines its registries hold', async () => {
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    const { container } = render(<CompendiumPanel standalone routeSection="institutions" />);
    const cards = container.querySelectorAll('[id^="inst-"]');
    expect(cards).toHaveLength(282);
    expect(container.textContent).toMatch(/282 institutions/);
    expect(container.textContent.includes('Showing first')).toBe(false);
    const lines = (label) => container.querySelectorAll(`[data-inst-fact="${label}"]`).length;
    expect(lines('Backs')).toBe(267);
    expect(lines('Services')).toBe(277);
    expect(lines('Needs')).toBe(148);
    expect(lines('Makes')).toBe(81);
    expect(lines('Flows into')).toBe(55);
    expect(lines('Size')).toBe(282);
    // A silent registry prints no line: the Water source has no services, no goods, no weight and, being Core, no priority; the Periodic market no goods.
    expect([...container.querySelectorAll(`#${institutionAnchor('Water source')} [data-inst-fact]`)].map((e) => e.getAttribute('data-inst-fact'))).toEqual(['Size']);
    const inn = container.querySelector(`#${institutionAnchor('Periodic market')}`);
    // RE-AIMED to the ruled label (row 104 of the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19): "Priority slider" is now "Priority"
    expect([...inn.querySelectorAll('[data-inst-fact]')].map((e) => e.getAttribute('data-inst-fact')))
      .toEqual(['Size', 'Priority', 'Backs', 'Services']);
    // The Mills' card names the institution its flour goes to, a link to that row (a village's Mill stands beside no bakers).
    const mill = container.querySelector(`#${institutionAnchor('Mill')}`);
    // every institution named under "Flows into" is a link to a row of the page, but the one whose row it is
    for (const row of container.querySelectorAll('li[id^="inst-"]')) {
      const fact = row.querySelector('[data-inst-fact="Flows into"] dd');
      if (!fact) continue;
      const own = row.querySelector('.cx-name').textContent;
      const plain = [...fact.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').split(', ').map((w) => w.trim()).filter(Boolean);
      expect(plain.filter((w) => w !== own), own).toEqual([]);
      for (const a of fact.querySelectorAll('a')) expect(container.querySelector(`li[id="${a.getAttribute('href').slice(1)}"]`), `${own}: ${a.textContent}`).toBeTruthy();
    }
    const taker = container.querySelector(`#${institutionAnchor('Mills (2-5)')} [data-inst-fact="Flows into"] a`);
    expect(taker.textContent).toBe('Bakers');
    expect(container.querySelector(taker.getAttribute('href'))).not.toBeNull();
    // The size prints on the row, under the roll's one head "Size" (SITE-PAGE COMPENDIUM 4): the eye
    // reads the size word, and the row's spoken label carries "Size" and the size ("Mill. Size: Village").
    const size = mill.querySelector('[data-inst-fact="Size"]');
    const seen = [...size.childNodes]
      .filter((n) => !(n.nodeType === 1 && n.classList.contains('sr-only')))
      .map((n) => n.textContent).join('');
    expect(seen).toBe('Village');
    expect(size.textContent).toBe('. Size: Village');
    // COMPENDIUM-INSTITUTIONS-2 a2 (the chair: "a card's description is never smaller than its
    // fact lines"): the description's size is at least every fact line's, at every width. The
    // rebuilt fold carries no inline size; the sizes are the page's own stylesheet's (SITE-PAGE
    // COMPENDIUM 6, the chair's ruling): the fold's description `.cx-body p` against the fold's
    // fact line (`.cx-facts dd`) and the row's fact (`.cx-fact`), each read from the sheet.
    const descEl = mill.querySelector('.cx-body p');
    const foldFact = mill.querySelector('.cx-body [data-inst-fact]');
    expect(descEl.textContent.length).toBeGreaterThan(20);
    expect(descEl.matches(SHEET_DESC)).toBe(true);
    expect(foldFact.querySelector('dd').matches(SHEET_FOLD_FACT)).toBe(true);
    expect(size.matches(SHEET_ROW_FACT)).toBe(true);
    for (const at of sheetSizes()) {
      expect(at[SHEET_DESC], at.where).toBeGreaterThanOrEqual(at[SHEET_FOLD_FACT]);
      expect(at[SHEET_DESC], at.where).toBeGreaterThanOrEqual(at[SHEET_ROW_FACT]);
    }
  });
});

// The page's own stylesheet, read as rules: at rest, and under each media query that restates the
// size of one of the three selectors (a selector the query does not restate keeps its size at rest).
// A size written as a token is resolved from the sheet under src/styles that declares the token.
const SHEET_DESC = '.sg .cx-body p';
const SHEET_FOLD_FACT = '.sg .cx-facts dd';
const SHEET_ROW_FACT = '.sg .cx-fact';
function cssBlocks(text) {
  const out = []; let i = 0;
  while (i < text.length) {
    const open = text.indexOf('{', i); if (open < 0) break;
    const head = text.slice(i, open).trim();
    let depth = 1; let j = open + 1;
    while (j < text.length && depth) { if (text[j] === '{') depth++; else if (text[j] === '}') depth--; j++; }
    out.push({ head, body: text.slice(open + 1, j - 1) });
    i = j;
  }
  return out;
}
function sheetSizes() {
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '');
  const sheet = strip(readFileSync('src/styles/compendiumPage.css', 'utf8'));
  const tokenSheets = readdirSync('src/styles').filter((f) => f.endsWith('.css'))
    .map((f) => strip(readFileSync(`src/styles/${f}`, 'utf8')));
  const resolve = (value) => {
    const tok = /^var\((--[\w-]+)\)$/.exec(value);
    if (tok) {
      const found = tokenSheets.map((t) => new RegExp(`${tok[1]}\\s*:\\s*([^;]+);`).exec(t)).find(Boolean);
      if (!found) throw new Error(`STOP: the token ${tok[1]} is declared in no sheet under src/styles`);
      return resolve(found[1].trim());
    }
    if (value === '1em') return 16; // 2026-12-25: the page's running text, which grows with the paper from 16 px (siteGrammar.css, --sg-text)
    const n = /^(\d+(?:\.\d+)?)px$/.exec(value);
    if (!n) throw new Error(`STOP: a size the arm cannot read as pixels: "${value}"`);
    return Number(n[1]);
  };
  const want = [SHEET_DESC, SHEET_FOLD_FACT, SHEET_ROW_FACT];
  const sizesIn = (blocks) => {
    const got = {};
    for (const { head, body } of blocks) {
      const fs = /(?:^|;)\s*font-size\s*:\s*([^;]+)/.exec(body);
      if (!fs) continue;
      for (const sel of head.split(',').map((s) => s.trim())) if (want.includes(sel)) got[sel] = resolve(fs[1].trim());
    }
    return got;
  };
  const top = cssBlocks(sheet);
  const rest = sizesIn(top.filter((b) => !b.head.startsWith('@')));
  for (const sel of want) if (rest[sel] === undefined) throw new Error(`STOP: ${sel} declares no size at rest in compendiumPage.css`);
  const out = [{ where: 'at rest', ...rest }];
  for (const m of top.filter((b) => b.head.startsWith('@media'))) {
    const restated = sizesIn(cssBlocks(m.body));
    if (Object.keys(restated).length) out.push({ where: m.head, ...rest, ...restated });
  }
  return out;
}
