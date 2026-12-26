/**
 * THE SWEEP OF AN IMPORT TAKEN OFF, OVER EVERY PAGE (docs/chair/2026-12-25/round-2/after.md, class 10). One import that houses live on is taken off with
 * no substitute, and every page of the dossier is read as its maker sees it: where a house stands still for want of the good, no page says that its work
 * goes on. The files tests/ui/importTakenOffPages1 to 5 share it, a fifth of the settlements each.
 *
 * The cures belong to several lanes (the list names each); this sweep holds them together, so a page that slips back is red here whoever writes it.
 */
import { beforeAll, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { storeFor, walkDossier } from '../components/pageCensusWalk.shared.mjs';
import OutputContainer from '../../src/components/OutputContainer.jsx';
import { institutionHouseLabelShownIn } from '../../src/domain/display/institutionDisplayNameShown.js';
import { tradeListsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { SIZES, changedBy, forged, loadForge } from './changedSettlements.js';
import { linesOf, refusedLines } from './linesOfAfter.js';
import { printedGroupingOf } from '../../src/data/categoryVocabulary.js';
import { stillNamedApart } from './stillNamedBothWays.js';
import { withSayings } from '../../src/components/townPages/saidOnPages.js';
import { namesOnPages } from '../../src/components/townPages/heldNames.js';

/** The goods taken off, each in turn. */
const GOODS = Object.freeze([/\biron\b/i, /\bgrain\b/i, /\btimber\b/i, /\bwool\b/i, /\b(?:hides?|leather)\b/i, /\bsalt\b/i]);

/** The first settlement from a seed on that brings in one of the goods and loses something without it. @param {number} i */
function withoutItsImport(i) {
  for (let k = 0; k < 40; k += 1) {
    const before = forged(`round2-import-${i}-${k}`, SIZES[1 + ((i + k) % 5)]);
    for (let g = 0; g < GOODS.length; g += 1) {
      const label = (before.economicState?.primaryImports ?? []).find((/** @type {string} */ x) => GOODS[(i + g) % GOODS.length].test(x));
      const after = label && changedBy(before, { kind: 'remove-import', label });
      const [had, has] = [before, after || before].map((s) => (s.economicState.supplyMarks ?? []).filter((/** @type {any} */ m) => ['stopped', 'short'].includes(m.state)).length);
      if (after && has > had) return { before, after, label };
    }
  }
  throw new Error('no settlement brings in any of the goods');
}

/** What the pages say against a house that stands still. @param {any} town @param {string} label the good @param {Record<string, string[]>} views @returns {string[]} */
function goesOn(town, label, views) {
  /** @type {string[]} */ const out = [];
  const page = (/** @type {string} */ name) => Object.entries(views).find(([key]) => key.endsWith(`/${name}`))?.[1] ?? [];
  const labels = new Map(town.institutions.map((/** @type {any} */ h) => [h.name, institutionHouseLabelShownIn(h.name, town)]));
  const institutions = page('Institutions');
  for (const mark of (town.economicState.supplyMarks ?? []).filter((/** @type {any} */ m) => m.state === 'stopped' && labels.has(m.house))) {
    const house = labels.get(mark.house);
    // the entry on Institutions: its own words begin with what it lacks, and each service in it bears its mark
    const at = institutions.findIndex((line) => line.startsWith(house) && line.length < house.length + 20);
    const entry = at < 0 ? [] : institutions.slice(at + 1, at + 1 + [...institutions.slice(at + 1), 'Services: '].findIndex((line) => line.startsWith('Services: ')) + 1);
    if (entry.length && !entry.some((line) => /^Stopped for lack of /.test(line)) && ![...labels.values()].some((other) => other !== house && entry.includes(other))) out.push(`Institutions, ${house}: ${entry[0]}`);
    const services = entry.find((line) => line.startsWith('Services: '));
    if (services && entry.some((line) => /^Stopped for lack of /.test(line)) && !/\((?:stopped|short|curtailed)\)/.test(services)) out.push(`Institutions, ${house}: ${services}`);
  }
  // the cards of whoever keeps such a house (the walk keeps a line that two cards share once a page)
  const keepers = town.npcs.filter((/** @type {any} */ c) => (town.economicState.supplyMarks ?? []).some((/** @type {any} */ m) => m.state === 'stopped' && m.house === c.institution?.key));
  if (keepers.length && !page('NPCs').some((line) => /^Stopped for lack of /.test(line))) out.push(`NPCs: nothing on the card of ${keepers[0].name}`);
  // whoever keeps order has their arms, or the page says that they lack them
  const unarmed = (town.economicState.supplyMarks ?? []).some((/** @type {any} */ m) => ['short', 'stopped'].includes(m.state) && /watch|garrison|militia|guard|barracks/i.test(m.house) && m.wares.some((/** @type {string} */ w) => /arms|weapon|iron/.test(w)));
  if (unarmed) for (const [view, lines] of Object.entries(views)) for (const line of lines) if (/well paid, well equipped|defences are in good order/.test(line)) out.push(`${view}: ${line}`);
  // an income whose trade stands still brings in nothing today
  for (const line of page('Economics')) if (/Stopped for lack of [^.]*\./.test(line) && /[1-9]\d*%?$/.test(line)) out.push(`Economics: ${line}`);
  const stopped = (town.economicState.supplyMarks ?? []).filter((/** @type {any} */ m) => m.state === 'stopped');
  const word = GOODS.find((g) => g.test(label));
  const lacked = stopped.some((/** @type {any} */ m) => word?.test(m.wares.join(' ').replace(/_/g, ' ')));
  // a trade that keeps everybody in work, beside a house that stands still
  if (stopped.length) for (const line of page('Economics')) if (/keeps everyone at .* in work/.test(line)) out.push(`Economics: ${line}`);
  // the good itself is neither dear nor late while none of it comes, and Economics names it as wanted
  if (lacked) {
    const name = `(?:${String(word).slice(1, -2).replace(/\\b/g, '')})`;
    const dearOrLate = new RegExp(`\\b${name}\\b[^.]{0,40}\\bcosts? (?:more|at least|twice|double|three)|\\b${name} (?:carts|rafts|boats) [^.]*\\blate\\b|\\bprice of ${name}\\b`, 'i');
    for (const [view, lines] of Object.entries(views)) for (const line of lines) if (dearOrLate.test(line)) out.push(`${view}: ${line}`);
    const needed = page('Economics').find((line) => line.startsWith('Needed, and not brought in'));
    if (!needed || !word?.test(needed)) out.push(`Economics, needed: ${needed ?? 'no line'}`);
  }
  return out;
}

/** @param {number} from @param {number} to @param {{ store: any }} mocks the store the pages read, mocked in the file */
export function sweepOfImports(from, to, mocks) {
  beforeAll(async () => { await loadForge(); await withSayings(null); });
  for (let i = from; i < to; i += 1) test(`settlement ${i}, an import taken off`, async () => {
    const { before, after, label } = withoutItsImport(i);
    const lists = tradeListsAsPrinted(after, { audience: 'owner' });
    expect(lists.arriving, 'the good comes in no more').not.toContain(label);
    // what the good does not touch: the past, and whoever is tied to whom
    const tied = (/** @type {any} */ s) => s.relationships.map((/** @type {any} */ t) => [t.id, t.from, t.to, t.type]);
    expect(tied(after)).toEqual(tied(before));
    expect(after.history.historicalEvents.map((/** @type {any} */ e) => e.description)).toEqual(before.history.historicalEvents.map((/** @type {any} */ e) => e.description));
    // whoever's lines the settlement still gives says what they said
    expect(refusedLines(after)).toEqual([]);
    mocks.store = storeFor(after, vi.fn);
    const { container } = render(<OutputContainer settlement={after} />);
    const views = await walkDossier(container, { fireEvent, waitFor, expect });
    cleanup();
    expect(Object.keys(views).length).toBeGreaterThan(18);
    expect(goesOn(after, label, views).join('\n')).toBe('');
    // "Still named" names the pages that say the good, those among them that say it for a mark alone, and no other
    const printed = new Map(Object.entries(views).map(([view, lines]) => [printedGroupingOf(view.slice(view.indexOf('/') + 1)), lines.join('\n').replace(/(?<=[\p{Ll})])(?=\p{Lu})/gu, ' ')])); // the comma between two names is the page's sheet's own, and the walk reads none
    expect(stillNamedApart(namesOnPages(before, after), after, printed)).toEqual([]);
    // put back, everybody says again what they said before
    const back = changedBy(after, { kind: 'add-import', label });
    if (back) expect(linesOf(back)).toEqual(linesOf(before));
  }, 120000);
}
