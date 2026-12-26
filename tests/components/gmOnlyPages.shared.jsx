/**
 * gmOnlyPages.shared.jsx: WHAT ONLY THE GM SEES STANDS ON NO READER'S PAGE, said once for its files (the owner's order of 2026-12-26; the rule:
 * src/domain/display/gmOnly.js). For each place: the private link and the Gallery with the secrets kept, untouched and with one of every kind of eye
 * closed and opened; the search inside the page; the record it is opened from; a copy taken into a Library, on its new maker's page; and, beside them, the pages
 * that keep everything: the Gallery with the secrets shown, a copy shared before the rules changed, and the maker's own.
 */
import { expect } from 'vitest';
import { cleanup } from '@testing-library/react';
import { forged } from '../helpers/forgedTown.js';
import { galleryOf, galleryPage, linkOf, linkPage, makersPage, pagesOf } from '../helpers/gmOnlyPages.jsx';
import { GM_LABELS, bare, gmSentences, stringsIn } from '../helpers/gmOnlyWords.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { orderByName } from '../../src/design/organic/lookOrder.js';
import { knownRosterOf } from '../../src/components/new/tabs/powerView.js';
import { derivePowerStrata } from '../../src/domain/dossier/powerStrata.js';
import { withHistoryShown } from '../../src/domain/display/historyShown.js';
import { enumerateDossierObjects } from '../../src/domain/dossier/dossierSearch.js';

const said = (/** @type {Record<string, string[]>} */ pages) => ` ${bare(Object.values(pages).map((texts) => texts.join('')).join(' | '))} `;
const reads = async (/** @type {any} */ opened, /** @type {any} */ page) => pagesOf(page(opened), opened.settlement);

/** The addresses of a kind's cards. @param {any} r @param {string} kind @returns {string[]} */
const cards = (r, kind) => CARD_KINDS[kind].lists.filter((path) => !path.includes('*')).flatMap((path) => { const v = path.reduce((/** @type {any} */ o, k) => o?.[k], r); return Array.isArray(v) ? v : v ? [v] : []; })
  .map((card) => CARD_KINDS[kind].idOf(card)).filter(Boolean).map((id) => `card:${kind}:${id}`);

/** @param {any} maker @param {any} opened @param {Record<string, string[]>} pages @param {string} road */
function holdsNothingOfTheGms(maker, opened, pages, road) {
  const page = said(pages); const record = ` ${stringsIn(opened.settlement).map(bare).join(' | ')} `;
  const search = ` ${enumerateDossierObjects(opened.settlement, { publicDossier: true, playerView: true }).objects.flatMap((o) => [...o.names, ...o.text]).map(bare).join(' | ')} `;
  for (const [kind, sentences] of Object.entries(gmSentences(maker))) for (const [where, words] of Object.entries({ page, record, search })) {
    expect(sentences.filter((s) => words.includes(` ${bare(s)} `)), `${road}: ${kind}, on the ${where}`).toEqual([]);
  }
  for (const [id, label] of GM_LABELS) expect((pages[id] || []).map((t) => t.trim()).filter((t) => label.test(t)), `${road}: ${id}`).toEqual([]);
  expect(Object.keys(pages)).not.toEqual(expect.arrayContaining(['substrate']));
  expect(Object.keys(pages)).not.toEqual(expect.arrayContaining(['viability']));
  const s = opened.settlement;
  expect(s.npcs.flatMap((/** @type {any} */ n) => [n.personality?.flaw, n.influence, n.power]).filter((v) => v !== undefined && v !== null)).toEqual([]);
  expect(s.powerStructure.factions.filter((/** @type {any} */ f) => 'power' in f || 'powerLabel' in f || 'modifiers' in f)).toEqual([]);
  expect([s.relationships, s.conflicts, s.economicViability, s.activeConditions, s.stressors, s.economicState.incomeSources, s.economicState.foodSecurity, s.economicState.activeChains, s.economicState.compound,
    s.defenseProfile?.scores, s.defenseProfile?.readiness, s.powerStructure.stability, s.powerStructure.publicLegitimacy, s.powerStructure.factionRelationships, s.history.legacyAnnotations].filter((v) => v !== undefined)).toEqual([]);
}

/** @param {any} stored the maker's record @param {Record<string, string[]>} pages what a stranger is told stands. */
function keepsWhatStays(stored, pages) {
  const maker = withHistoryShown(stored);
  const has = (/** @type {string} */ id, /** @type {unknown[]} */ words) => { const page = ` ${bare((pages[id] || []).join(''))} `; expect(words.filter((w) => typeof w === 'string' && w && !page.includes(bare(w))), id).toEqual([]); };
  has('overview', [maker.name, 'Prosperity:', 'Safety:', 'Governed by:', 'Arrival scene', 'Settlement origin', maker.history.historicalCharacter]);
  has('power', ['Government:', 'The seat:', ...maker.powerStructure.factions.filter((/** @type {any} */ f) => f.hidden !== true && f.category !== 'criminal').map((/** @type {any} */ f) => f.faction)]);
  has('economics', ['Trade route:', maker.economicState.prosperity]);
  has('resources', ['Terrain:']);
  has('npcs', maker.npcs.map((/** @type {any} */ n) => n.name));
  has('history', ['Founding', ...maker.history.historicalEvents.map((/** @type {any} */ e) => e.name)]);
  has('daily_life', ['Trade route:']);
  expect(pages.institutions.length).toBeGreaterThan(10); expect(pages.services.length).toBeGreaterThan(10); expect(pages.traditions.length).toBeGreaterThan(3);
  expect(!!pages.defense).toBe(['walls', 'garrison', 'militia', 'watch'].some((bucket) => maker.defenseProfile.institutions?.[bucket]?.length > 0));
}

/** @param {any} t vitest's `describe` and `test` @param {ReadonlyArray<[string, string, string[]]>} places */
export function proveReadersPages({ describe, test }, places) {
  describe.each(places)('%s %s %s', (size, seed, crises) => {
    const settled = () => forged(size, seed, /** @type {any} */ (crises));
    test('the private link and the Gallery: nothing that is the GM\'s, and all that stays', async () => {
      const maker = await settled();
      const link = await linkOf(maker); const read = await reads(link, linkPage);
      holdsNothingOfTheGms(maker, link, read.pages, 'the link'); keepsWhatStays(maker, read.pages);
      const powers = read.pages.power.join('|');
      const named = link.settlement.powerStructure.factions.filter((/** @type {any} */ f) => !f.isGoverning).map((/** @type {any} */ f) => f.faction);
      const roster = knownRosterOf(derivePowerStrata(link.settlement).roster, link.settlement).map((/** @type {any} */ x) => x.row.name);
      expect(roster.filter((/** @type {string} */ n) => named.includes(n)), 'the powers by the alphabet').toEqual(orderByName(named, (/** @type {string} */ n) => n));
      expect(powers).toContain(`The powers (${roster.length})`);
      cleanup();
      const listed = await galleryOf(maker); const seen = await reads(listed, galleryPage);
      expect(seen.pages).toEqual(read.pages);
      expect(said(read.pages)).not.toMatch(/undefined|\bnan\b|\bnull\b/);
    }, 120_000);
    test('one of every kind of eye, closed and opened', async () => {
      const maker = await settled();
      const closed = ['npc', 'institution', 'faction', 'event', 'tension', 'relationship', 'conflict'].flatMap((kind) => cards(maker, kind).slice(-1)).concat(['block:overview.arrival', 'block:history.founding']);
      const opened = [...cards(maker, 'relationship'), ...cards(maker, 'conflict').slice(0, 1), 'class:event:lastingEffects', 'class:relationship:tension', 'block:power.ties', 'block:defense.guard', 'block:defense.order'];
      for (const deltas of [closed.map((address) => ({ address, hidden: true })), opened.map((address) => ({ address, hidden: false }))]) {
        const link = await linkOf(maker, { deltas }); const read = await reads(link, linkPage);
        holdsNothingOfTheGms(maker, link, read.pages, deltas[0].hidden ? 'closed' : 'opened'); cleanup();
      }
    }, 120_000);
    test('taken into a Library it opens without a fault, and says nothing of what it does not know', async () => {
      const copy = JSON.parse(JSON.stringify((await galleryOf(await settled())).settlement));
      const { pages } = await pagesOf(makersPage(copy), copy, { store: { settlement: copy } });
      const { magic: _control, ...told } = pages; // whether anybody controls the magic is a word of its own there
      expect(Object.values(told).flat().filter((t) => /^No .* recorded|\bNaN\b|undefined|^(0|0%|None)$|No one is named/.test(t.trim()))).toEqual([]);
      for (const [id, label] of GM_LABELS) if (id !== 'overview') expect((pages[id] || []).filter((t) => label.test(t.trim())), id).toEqual([]);
    }, 120_000);
    test('the Gallery with the secrets shown, a copy from before and the maker\'s own page keep everything', async () => {
      const maker = await settled();
      const open = await galleryOf(maker, { shareDm: true }); const old = await linkOf(maker, { pressed: false });
      for (const { pages } of [await reads(open, galleryPage), await reads(old, linkPage), await pagesOf(makersPage(maker), maker, { store: { settlement: maker } })]) {
        cleanup();
        expect(Object.keys(pages)).toEqual(expect.arrayContaining(['substrate', 'viability', 'defense', 'relationships']));
        for (const [id, words] of Object.entries({ overview: ['Systems health', 'Outlook:'], power: ['Public legitimacy:', 'Stability:', '%'], institutions: ['Backs:'], defense: ['Defensive posture:', 'Threat assessment'], daily_life: ['Food security:'], magic: ['Uses of magic'], history: maker.history.historicalEvents.some((/** @type {any} */ e) => e.lastingEffects?.length) ? ['Lasting effects:'] : [] })) {
          expect(words.filter((w) => !pages[id].map((t) => t.trim()).includes(w)), id).toEqual([]);
        }
      }
    }, 120_000);
  });
}
