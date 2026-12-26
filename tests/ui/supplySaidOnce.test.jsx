/** @vitest-environment jsdom */
/**
 * tests/ui/supplySaidOnce.test.jsx: WHAT AN INSTITUTION LACKS IS SAID ONCE, AND THE SAME EVERYWHERE (the owner's order 124; the words are
 * `src/domain/display/supplyShown.js`'s). Settlements of every size, quiet and in each crisis, are forged and drawn as the app draws them:
 *   (1) an institution has one state, and Institutions, Services, the service economy of Economics, the PDF, the journal and the shared page
 *       all say that one;
 *   (2) none of the words that left stands on any of them, nor in the page text of `src`;
 *   (3) an institution a reader isn't shown has its lack named and counted nowhere on that reader's pages.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { InstitutionsTab } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import ViabilityTab from '../../src/components/new/tabs/ViabilityTab.jsx';
import ResourcesTab from '../../src/components/new/tabs/ResourcesTab.jsx';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { rowVentureMark, supplyOfHouse, supplyOfRow } from '../../src/domain/display/supplyShown.js';
import { entityAnchor } from '../../src/domain/dossier/entityLinks.js';
import { pricedHousesHere } from '../../src/domain/seat/pricedHousesHere.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { EconomicsTrade } from '../../src/pdf/sections/EconomicsTrade.jsx';
import { Institutions } from '../../src/pdf/sections/Institutions.jsx';
import { Services } from '../../src/pdf/sections/Services.jsx';
import { forgedTown } from '../helpers/forgedForPrices.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CRISES = [null, 'under_siege', 'plague_onset', 'famine', 'wartime', 'occupied', 'mass_migration', 'indebted'];

/** The words that have left: a line's or an institution's old states. "Strained" and "Reduced" are words of other things too, so only as a state of their own. */
const LEFT = /suppl(?:y|ies) disrupted|disrupted suppl(?:y|ies)|\d+ (?:disrupted|reduced)\b|Disrupted or at risk|Supplier in trouble|No supplier\b(?! has been)|On a substitute/i;
const LEFT_ALONE = /^(?:Reduced|Strained|Disrupted|Impaired)$/;

/** What a text says of a lack: its first sentence where that is one, else the pill's words. @param {string | null | undefined} text */
const lackIn = (text) => /^(Short of [^.]+\.|Stopped for lack of [^.]+\.)/.exec(String(text ?? '').trim())?.[1] ?? null;
const crisisIn = (text) => /^((?:Stopped|Curtailed) by [^.]+\.|Scarce in [^.]+\.)/.exec(String(text ?? '').trim())?.[1] ?? null;
/** The texts of a page, each on its own. @param {Element} root */
const textsOf = (root) => { const out = []; const walk = (n) => { if (n.nodeType === 3) { const t = n.textContent.trim(); if (t) out.push(t); } else n.childNodes.forEach(walk); }; walk(root); return out; };
/** The texts of a printed tree, each on its own, and the elements of one name. */
const printed = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node).trim()); return acc; }
  if (Array.isArray(node)) { for (const n of node) printed(n, acc); return acc; }
  return printed(typeof node.type === 'function' ? node.type(node.props) : node.props?.children, acc);
};
const elements = (node, name, acc = []) => {
  if (node == null || typeof node !== 'object') return acc;
  if (Array.isArray(node)) { for (const n of node) elements(n, name, acc); return acc; }
  if (node.type?.name === name) { acc.push(node); return acc; }
  return elements(typeof node.type === 'function' ? node.type(node.props) : node.props?.children, name, acc);
};

/** One page's text and its root, drawn as the app draws it for this face. */
const draw = (el) => { const { container } = render(el); const root = container.cloneNode(true); cleanup(); return root; };
/** @param {any} rec @param {'owner' | 'shared'} face */
function pagesOf(rec, face) {
  const at = face === 'shared' ? { publicDossier: true } : {};
  return {
    services: draw(<ServicesTab services={rec.availableServices} settlement={rec} narrativeNote={null} {...at} />),
    institutions: draw(<InstitutionsTab settlement={rec} narrativeNote={null} {...at} />),
    economics: draw(<EconomicsTab settlement={rec} economicState={rec.economicState} narrativeNote={null} {...at} />),
    outlook: draw(<ViabilityTab settlement={rec} viability={rec.economicViability} narrativeNote={null} {...at} />),
    resources: draw(<ResourcesTab settlement={rec} narrativeNote={null} {...at} />),
  };
}
const printsOf = (rec) => {
  const props = { settlement: rec, narrativeMode: false, vm: buildViewModel({ settlement: rec }), stateProse: null };
  return { institutions: Institutions(props), services: Services(props), economics: EconomicsTrade(props), journal: buildJournalPages(props.vm, { settlement: rec }) };
};

/** What each surface says of one institution, against the leaf's one answer. @returns {string[]} the surfaces that say another thing */
function otherwise(rec, face, pages, prints) {
  const bad = [];
  const byId = (root, id) => root.querySelector(`[id="${id}"]`);
  const cards = prints ? elements(prints.institutions, 'InstitutionCard') : [];
  for (const inst of rec.institutions || []) {
    const lack = supplyOfHouse(rec, inst.name);
    const venture = rowVentureMark(rec, 'house', inst);
    const want = venture ? null : lack?.mark ?? lack?.pill ?? null;
    const say = (surface, got) => { if (got !== want) bad.push(`${face} ${surface} ${inst.name}: ${got} / ${want}`); };
    const card = byId(pages.institutions, entityAnchor('institution', inst));
    if (!card) continue; // a reader is not shown it
    const pill = textsOf(card).find((t) => t === 'Trade dependent') ?? null;
    const marks = textsOf(card).map((t) => lackIn(t) ?? crisisIn(t)).filter(Boolean);
    if (marks.length + (pill ? 1 : 0) > 1) bad.push(`${face} institutions ${inst.name}: two states ${[pill, ...marks]}`);
    if (!marks.some((m) => crisisIn(m))) say('institutions', marks[0] ?? pill);
    else if (lack) bad.push(`${face} institutions ${inst.name}: a lack beside a crisis's mark`);
    if (!prints) continue;
    const drawn = cards.find((c) => c.props.raw === inst);
    const lines = printed(drawn);
    const said = lines.map(lackIn).find(Boolean) ?? (lines.includes('Trade dependent') ? 'Trade dependent' : null);
    if (drawn) say('the PDF', said);
  }
  // a service: its institution's state, or none
  for (const svc of Object.values(rec.availableServices || {}).flat()) {
    if (!svc || typeof svc !== 'object' || !svc.institution) continue;
    const own = supplyOfRow(rec, 'service', svc);
    const house = supplyOfHouse(rec, svc.institution);
    if (own && house && own.words !== house.words) bad.push(`${face} ${svc.name}: ${own.words} / ${svc.institution}: ${house.words}`);
    const row = [...pages.services.querySelectorAll('[data-testid="service-row"]')].filter((r) => r.querySelector(`[id="${entityAnchor('service', svc)}"]`));
    for (const r of row) {
      const texts = textsOf(r);
      const got = texts.map(lackIn).find(Boolean) ?? (texts.includes('Trade dependent') ? 'Trade dependent' : null);
      const want = rowVentureMark(rec, 'service', svc) ? null : own?.mark ?? own?.pill ?? null;
      if (got !== want) bad.push(`${face} services ${svc.name} of ${svc.institution}: ${got} / ${want}`);
    }
  }
  return bad;
}
/** The town with one state stored for every institution. */
const laid = (town, state, wares) => ({ ...town, economicState: { ...town.economicState, supplyMarks: town.institutions.map((i) => ({ house: i.name, state, wares })) } });
/** Every text of a face's pages and prints. */
const allTexts = (pages, prints) => [...Object.values(pages).flatMap(textsOf),
  ...(prints ? [prints.institutions, prints.services, prints.economics].flatMap((n) => printed(n)).concat(prints.journal.flatMap((p) => p.markdown.split('\n'))) : [])];
const leftIn = (texts) => texts.filter((t) => LEFT.test(t) || LEFT_ALONE.test(t));

describe('(1) and (2): settlements of every size, quiet and in each crisis', () => {
  const met = { short: 0, stopped: 0, bought: 0 };
  for (const crisis of CRISES) {
    test(`${crisis ?? 'quiet'}: every surface says the one state, and none of the words that left`, async () => {
      const bad = [];
      for (const settType of SIZES) {
        const dials = crisis ? { selectedStresses: [crisis], stressType: crisis } : {};
        const town = await forgedTown(`said-once-${crisis ?? 'quiet'}-${settType}`, { settType, ...dials });
        for (const inst of town.institutions) { const lack = supplyOfHouse(town, inst.name); if (lack) met[lack.state]++; }
        for (const [face, rec] of [['owner', town], ['shared', toPublicSafe(town)]]) {
          const pages = pagesOf(rec, face);
          const prints = face === 'owner' ? printsOf(rec) : null;
          bad.push(...otherwise(rec, face, pages, prints).map((x) => `${settType} ${x}`), ...leftIn(allTexts(pages, prints)).map((t) => `${settType} ${face}: "${t.slice(0, 120)}"`));
        }
      }
      expect(bad).toEqual([]);
    }, 240000);
  }
  test('each state laid on a town in turn: every surface says it', async () => {
    const quiet = await forgedTown('said-once-quiet-town', { settType: 'town' });
    const bad = [];
    for (const state of ['stopped', 'short', 'bought']) {
      const town = laid(quiet, state, ['iron_ore', 'charcoal']);
      const said = town.institutions.filter((i) => supplyOfHouse(town, i.name)?.state === state);
      expect(said.length, `anchored: ${state} is told of institutions`).toBeGreaterThan(5);
      for (const [face, rec] of [['owner', town], ['shared', toPublicSafe(town)]]) {
        const pages = pagesOf(rec, face); const prints = face === 'owner' ? printsOf(rec) : null;
        bad.push(...otherwise(rec, face, pages, prints).map((x) => `${state} ${x}`), ...leftIn(allTexts(pages, prints)));
        expect(textsOf(pages.services).some((t) => t.includes(supplyOfHouse(rec, said[0].name).words)), `anchored: Services says ${state} (${face})`).toBe(true);
      }
    }
    expect(bad).toEqual([]);
  }, 120000);
  test('anchored: the forged ones hold institutions that are short, and some that are trade dependent', () => {
    expect([met.short > 0, met.bought > 0]).toEqual([true, true]);
  });
});

describe('(2) the page text of src', () => {
  /** Files whose old words are read, never printed, or are another thing's. */
  const READERS = new Map([
    ['src/domain/display/impairedListShown.js', 'reads the sentence a record stores'],
    ['src/generators/economy/viability.js', 'the sentence a record stores, printed through impairedListShown.js'],
    ['src/generators/computeActiveChains.js', 'the note a record stores, printed through chainFlowFacts'],
  ]);
  test('no string of src holds a word that left', () => {
    const OLD_STATE = /suppl(?:y|ies) disrupted|Supplier in trouble|No supplier\b(?! has been)|On a substitute|Disrupted or at risk/i;
    const bad = [];
    const walk = (dir) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = `${dir}/${e.name}`;
        if (e.isDirectory()) { walk(p); continue; }
        if (!/\.jsx?$/.test(e.name) || READERS.has(p)) continue;
        const code = readFileSync(join(process.cwd(), p), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '');
        for (const line of code.split('\n')) if (OLD_STATE.test(line)) bad.push(`${p}: ${line.trim().slice(0, 120)}`);
      }
    };
    walk('src');
    expect(bad).toEqual([]);
  });
});

describe('(3) an institution a reader is not shown', () => {
  test('no page, count, PDF, journal or shared page names or counts its lack', async () => {
    let read = 0;
    for (const settType of ['town', 'city']) {
      const town = laid(await forgedTown(`said-once-kept-${settType}`, { settType }), 'short', ['charcoal']); // set 2026-12-26: iron ore under a smithy is had, and nobody is told short of it (facts/plainlyHad.js)
      const lacking = town.institutions.filter((i) => supplyOfHouse(town, i.name)?.mark);
      expect(lacking.length, 'anchored: institutions that lack something').toBeGreaterThan(1);
      const kept = lacking[0].name;
      // the copy a reader is handed: the institution, its services and its stored rows are not in it
      const copy = toPublicSafe(pricedHousesHere({
        ...town,
        institutions: town.institutions.filter((i) => i.name !== kept),
        availableServices: Object.fromEntries(Object.entries(town.availableServices).map(([k, rows]) => [k, rows.filter((r) => r.institution !== kept)])),
        economicState: { ...town.economicState, activeChains: town.economicState.activeChains.map((c) => ({ ...c, processingInstitutions: (c.processingInstitutions || []).filter((n) => n !== kept) })) },
      }));
      const pages = pagesOf(copy, 'shared'); const prints = printsOf(copy);
      expect(otherwise(copy, 'shared', pages, prints)).toEqual([]);
      expect(supplyOfHouse(copy, kept)).toBeNull();
      const said = [...textsOf(pages.services), ...textsOf(pages.institutions), ...textsOf(pages.resources), ...textsOf(pages.outlook), ...printed(prints.institutions), ...printed(prints.services),
        ...prints.journal.flatMap((p) => p.markdown.split('\n'))];
      expect(said.filter((t) => t.includes(kept) && /Short of|Stopped for lack of|Trade dependent/.test(t))).toEqual([]);
      // the heads count what stands under them
      const rows = Object.values(copy.availableServices).flat();
      const counted = [...pages.services.querySelectorAll('.lk-services-cat')].reduce((n, cat) => n + Number(/(\d+) short/.exec(textsOf(cat).slice(0, 12).join(' '))?.[1] ?? 0), 0);
      expect(counted).toBe(rows.filter((r) => supplyOfRow(copy, 'service', r)?.state === 'short').length);
      read++;
    }
    expect(read).toBe(2);
  }, 120000);
});
