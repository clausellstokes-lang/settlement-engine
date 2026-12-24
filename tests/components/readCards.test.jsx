/**
 * @vitest-environment jsdom
 *
 * tests/components/readCards.test.jsx: A CARD THE CHRONICLE READS IS THE CARD ITS OWN PAGE PRINTS (CHRONICLE 1, F 4, and CHRONICLE 2; the owner's words of
 * 2026-12-23, "if you delete a whole card then maybe the whole card gets into chronicles"). Every person, institution, power, crisis, event and tension of
 * a village, a town and a city, with the maker's own words on some: the page is drawn by its own tab, the state is read by the Chronicle's own reader
 * (readPages.jsx), and the two hold the same characters in the same order, the name first, but for the room between them and the dot that stands for it.
 */
import { flushSync } from 'react-dom';
import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

vi.unmock('../../src/domain/display/townPrinted.js'); // the letters as the site prints them, on both

vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const useStore = create(() => ({ savedSettlements: [], campaigns: [], auth: { user: { id: 'u' }, tier: 'premium' }, focusedEntity: null, customContent: {} }));
  return { useStore };
});

import { readDossier } from '../../src/components/changeLog/readPages.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { loadVoices, VoicesAudience } from '../../src/components/primitives/CardVoice.jsx';
import { MentionText } from '../../src/components/ProseParagraph.jsx';
import { NPCsTab } from '../../src/components/new/tabs/NPCsTab.jsx';
import { InstitutionsTab } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import CrisisTab from '../../src/components/new/tabs/CrisisTab.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { readEdits, sameField } from '../../src/domain/editKit/editEntry.js';
import { cardPartAddress, partAt } from '../../src/domain/editKit/partFields.js';
import { withOwnWords } from '../../src/domain/editKit/ownWords.js';
import { withHistoryShown } from '../../src/domain/display/historyShown.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { servicesShownOf } from '../../src/domain/display/townOffers.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { mentionScopeFor } from '../../src/domain/dossier/linkMentions.js';
import { composeCrisisPage } from '../../src/domain/crisis/crisisPage.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const forge = (/** @type {string} */ settType, /** @type {string} */ seed) => JSON.parse(JSON.stringify(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: ['under_siege'] }), _seatLawVersion: 3 }, null, { seed, customContent: {} })));
/** @type {any[]} */ const TOWNS = [];
beforeAll(async () => { await loadGenerationLawPayloads(); await loadVoices(); TOWNS.push(forge('village', 'kept-1'), forge('town', 'kept-2'), forge('city', 'kept-3')); }, 60_000);
afterEach(cleanup);

/** The page as the maker's own dossier draws it: their words laid, the names linked, the townspeople's lines on the cards. */
function page(/** @type {any} */ s, /** @type {any} */ edits, /** @type {any} */ tab) {
  const shown = { ...s, availableServices: servicesShownOf(s, { audience: 'owner' }) };
  const entities = { index: buildDossierEntityIndex(shown), navigateToEntity: () => {}, scope: mentionScopeFor(shown, { playerView: false, publicDossier: false, tabs: [] }), focusHeld: { target: null }, Mention: MentionText };
  const kit = { ...INERT_KIT, owner: true, marksHidden: true, record: s, laid: withOwnWords(s, edits), hasPart: (/** @type {string} */ part) => !!partAt(s, part), isEdited: (/** @type {string} */ part) => edits.some((/** @type {any} */ e) => e.part === part),
    editOf: (/** @type {string} */ part, /** @type {any} */ field) => edits.find((/** @type {any} */ e) => e.part === part && sameField(e.field, field)) || null };
  let drawn = /** @type {any} */ (null);
  flushSync(() => { drawn = render(<DossierEntityContext.Provider value={entities}><EditKitContext.Provider value={kit}><VoicesAudience value={{ audience: 'owner', settlement: s, customTraditions: [] }}>{tab}</VoicesAudience></EditKitContext.Provider></DossierEntityContext.Provider>); });
  return /** @type {HTMLElement} */ (drawn.container);
}
const squeeze = (/** @type {string} */ words) => words.replace(/[\s·:]/g, '');
/** What a reader of the page sees of an element: its words, without pictures, marks, a button's help and what is said to a screen reader alone. */
function seen(/** @type {Element} */ el) {
  const copy = /** @type {Element} */ (el.cloneNode(true));
  const name = copy.querySelector(NAME);
  name?.remove();
  copy.querySelectorAll('svg, img, style, .ek-marks, .sr-only, .lk-verb, .lk-verb__hint').forEach((x) => x.remove());
  return squeeze((name?.textContent || '') + copy.textContent);
}
const NAME = '.lk-entry__name, .lk-crisis-event';
/** A label over several lines is printed once and carried by each of them. */
const wordsOf = (/** @type {any} */ card) => squeeze(card.name + card.lines.map((/** @type {any} */ l, /** @type {number} */ i) => `${l.label && l.label !== card.lines[i - 1]?.label ? l.label : ''}${l.words}`).join(''));
const words = (/** @type {string} */ part, /** @type {any[]} */ field, /** @type {string} */ html) => ({ part, field, html, font: 'body', size: 'm', ink: 'ink' });

const PAGE_OF = { person: 'npcs', institution: 'institutions', power: 'power', crisis: 'crisis', event: 'history', tension: 'history' };
/** The heading its cards stand under, where the page has others. @type {Record<string, string>} */
const HEAD_OF = { power: 'The powers', event: 'Past events', tension: 'Current tensions' };
/** @type {Array<[string, (s: any) => any, (s: any) => Array<{ of: string, key: string }>]>} */
const PAGES = [
  ['person', (s) => <NPCsTab npcs={s.npcs} settlement={s} />, (s) => s.npcs.map((/** @type {any} */ n) => ({ of: 'person', key: String(n.id) }))],
  ['institution', (s) => <InstitutionsTab settlement={s} />, (s) => s.institutions.map((/** @type {any} */ i) => ({ of: 'institution', key: i.name }))],
  ['power', (s) => <PowerTab powerStructure={s.powerStructure} settlement={s} />, (s) => s.powerStructure.factions.map((/** @type {any} */ f) => ({ of: 'power', key: f.faction || f.name }))],
  ['crisis', (s) => <CrisisTab settlement={s} />, (s) => composeCrisisPage(s).map((/** @type {any} */ c) => ({ of: 'crisis', key: c.type }))],
  ['event', (s) => <HistoryTab settlement={s} />, (s) => (printRecordOf(s, { audience: 'owner' }).history?.historicalEvents || []).map((/** @type {any} */ e) => ({ of: 'event', key: CARD_KINDS.event.idOf(e) }))],
  ['tension', (s) => <HistoryTab settlement={s} />, (s) => (printRecordOf(s, { audience: 'owner' }).history?.currentTensions || []).map((/** @type {any} */ e) => ({ of: 'tension', key: CARD_KINDS.tension.idOf(e) }))],
];

/** A town's whole dossier, read once for every kind of card. @type {Map<any, ReturnType<typeof readDossier>>} */
const READ = new Map();
const readingOf = (/** @type {any} */ town, /** @type {any} */ edits) => {
  if (!READ.has(town)) READ.set(town, readDossier({ settlement: town, dossierEdits: edits, aiData: {} }));
  return /** @type {ReturnType<typeof readDossier>} */ (READ.get(town));
};

describe('the card read and the printed one hold the same words', () => {
  for (const [of, tab, cardsOf] of PAGES) {
    it(`every ${of}`, async () => {
      let met = 0;
      for (const town of TOWNS) {
        const s = withHistoryShown(town);
        const edits = readEdits(s.powerStructure.factions.map((/** @type {any} */ f) => words(String(cardPartAddress('faction', f)), ['desc'], 'Mine, <b>in my own hand</b>.')));
        const cards = cardsOf(s);
        const { pages } = await readingOf(town, edits);
        const read = /** @type {any} */ (pages.find((p) => p.id === PAGE_OF[/** @type {keyof typeof PAGE_OF} */ (of)]));
        expect(read?.failed ? 'failed' : 'read').toBe('read');
        const kept = read.blocks.filter((/** @type {any} */ b) => b.name && b.head === (HEAD_OF[of] ?? b.head));
        const root = page(s, edits, tab(s));
        root.querySelectorAll('details').forEach((d) => { d.open = true; });
        for (const card of kept) {
          const names = [...root.querySelectorAll(NAME)].filter((el) => squeeze(el.textContent || '') === squeeze(card.name));
          expect(names.length, `${card.name} stands on its page`).toBeGreaterThan(0);
          const same = names.some((el) => { for (let at = el.parentElement; at && at !== root; at = at.parentElement) if (seen(at) === wordsOf(card)) return true; return false; });
          expect(same ? '' : `${card.name}\nKEPT ${wordsOf(card)}\nPAGE ${names.map((el) => seen(/** @type {Element} */ (el.closest('details, li, article, .lk-entry') || el.parentElement))).join('\n     ')}`).toBe('');
          expect(card.lines.length).toBeGreaterThan(0);
          met += 1;
        }
        expect(kept.length, `${of}: every card of the page`).toBe(cards.length);
        if (of === 'power') for (const card of kept) expect(JSON.stringify(card), 'the maker\'s own words in their place').toContain('Mine, in my own hand.');
        cleanup();
      }
      expect(met).toBeGreaterThan(of === 'crisis' ? 2 : 3);
    }, 120_000);
  }
});
