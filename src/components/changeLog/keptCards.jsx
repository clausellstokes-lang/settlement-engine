import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { withOwnWords } from '../../domain/editKit/ownWords.js';
import { cardPartAddress, partAt } from '../../domain/editKit/partFields.js';
import { sameField } from '../../domain/editKit/editEntry.js';
import { withHistoryShown } from '../../domain/display/historyShown.js';
import { printRecordOf } from '../../domain/display/printRecord.js';
import { servicesShownOf } from '../../domain/display/townOffers.js';
import { CARD_KINDS } from '../../domain/display/galleryVeil.js';
import { buildDossierEntityIndex } from '../../domain/dossier/entityLinks.js';
import { mentionScopeFor } from '../../domain/dossier/linkMentions.js';
import { derivePowerStrata } from '../../domain/dossier/powerStrata.js';
import { composeCrisisPage } from '../../domain/crisis/crisisPage.js';
import { useStore } from '../../store/index.js';
import { shownCustomTraditions } from '../../lib/customContentDraw.js';
import { DossierEntityContext } from '../dossier/DossierEntityContext.jsx';
import { EditKitContext, INERT_KIT } from '../editKit/EditKitContext.jsx';
import { loadVoices, VoicesAudience } from '../primitives/CardVoice.jsx';
import { MentionText } from '../ProseParagraph.jsx';
import { Person, peoplePageOf } from '../new/tabs/NPCsTab.jsx';
import { House, housesPageOf, rollOf } from '../new/tabs/InstitutionsTab.jsx';
import { noShareOf, PowerRow, rosterRowsOf, seatPowersOf } from '../new/tabs/PowerTab.jsx';
import { seatListNamed } from '../new/tabs/powerView.js';
import { CrisisSection } from '../new/tabs/CrisisTab.jsx';
import { HistoryEventCard, TensionRow } from '../new/tabs/HistoryTab.jsx';

/**
 * changeLog/keptCards.jsx: A DELETED CARD, KEPT AS THE PAGE PRINTED IT (CHRONICLE 1; the owner's words of 2026-12-23, "if you delete a whole
 * card then maybe the whole card gets into chronicles").
 *
 * NO SECOND MAKER OF CARDS. Each card is drawn by its own tab's component, handed what the tab hands it, from the settlement as it stood before
 * the change and with the maker's own words in their places, on a piece of page nobody sees; then its lines are read off, label and text, never
 * markup, and the piece is taken away. Loaded with the first deletion; nothing here writes.
 *
 * @typedef {import('../../domain/changeLog/changeLog.js').KeptCard} KeptCard
 * @typedef {import('../../domain/changeLog/changeLog.js').CardLine} CardLine
 * @typedef {ReturnType<typeof import('../../domain/editKit/editEntry.js').readEdits>} Edits
 */

const BLOCKS = new Set(['P', 'DIV', 'SECTION', 'ARTICLE', 'UL', 'OL', 'LI', 'DL', 'DT', 'DD', 'H1', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'DETAILS', 'SUMMARY', 'TABLE', 'TBODY', 'TR', 'TD']);
/** No picture, no mark, no button's help, nothing said to a screen reader alone. */
const LEFT_OUT = 'svg, img, canvas, script, style, .ek-marks, .sr-only, .lk-verb__hint';
const NAMES = '.lk-entry__name, .lk-crisis-event';
const LABELS = '.lk-entry__label, [data-testid="institution-face-label"]';
const plain = (/** @type {string | null | undefined} */ words) => String(words || '').replace(/\s+/g, ' ').trim();

/** Two words the page sets apart by room alone, with nothing between them, are set apart here by the house's own dot. @param {string} said @param {string} next */
const parted = (said, next) => (/[^\s(“‘"'-]$/.test(said) && /^[\p{L}\p{N}]/u.test(next) ? ' · ' : '');

/** The lines of a drawn card: each block of words one line, its label apart from its words. @param {Element} card @returns {CardLine[]} */
export function linesOf(card) {
  /** @type {CardLine[]} */
  const out = [];
  /** @type {{ label: string, text: string }} */
  let run = { label: '', text: '' };
  /** did one element follow another with nothing between them? */
  let apart = false;
  const end = () => {
    const [label, words] = [plain(run.label).replace(/\s*:$/, ''), plain(run.text)];
    if (label || words) out.push({ ...(label ? { label } : {}), words });
    run = { label: '', text: '' };
  };
  const walk = (/** @type {Node} */ node) => {
    if (node.nodeType === 3) {
      if (apart && node.textContent) { run.text += parted(run.text, node.textContent); apart = false; }
      run.text += node.textContent;
      return;
    }
    if (node.nodeType !== 1) return;
    const el = /** @type {Element} */ (node);
    if (el.matches(LEFT_OUT)) return;
    const block = BLOCKS.has(el.tagName);
    if (el.previousSibling?.nodeType === 1) apart = true;
    if (block) end();
    if (el.matches(LABELS) && !run.text.trim()) run.label += el.textContent;
    else el.childNodes.forEach(walk);
    if (block) end();
  };
  walk(card);
  end();
  return out;
}

/** A drawn card as it is kept: its name, and its lines without it. @param {KeptCard['of']} of @param {Element} drawn @returns {KeptCard | null} */
export function cardRead(of, drawn) {
  const card = /** @type {Element} */ (drawn.cloneNode(true));
  const named = card.querySelector(NAMES);
  const name = plain(named?.textContent);
  if (!named || !name) return null;
  named.remove();
  return { of, name, lines: linesOf(card) };
}

/** The dossier's own links, so that a name reads as its page prints it; nothing is pressed here. @param {any} record */
function entitiesOf(record) {
  const shown = { ...record, availableServices: servicesShownOf(record, { audience: 'owner' }) };
  return { index: buildDossierEntityIndex(shown), navigateToEntity: () => {}, scope: mentionScopeFor(shown, { playerView: false, publicDossier: false, tabs: [] }),
    focusHeld: { target: useStore.getState().focusedEntity ?? null }, Mention: MentionText };
}

/** The maker's own page with every mark put away: their words are drawn, no eye and no quill. @param {any} record @param {Edits} edits */
const kitOf = (record, edits) => ({ ...INERT_KIT, owner: true, marksHidden: true, record, laid: edits.length ? withOwnWords(record, edits) : null,
  hasPart: (/** @type {string} */ part) => !!partAt(record, part), isEdited: (/** @type {string} */ part) => edits.some((e) => e.part === part),
  editOf: (/** @type {string} */ part, /** @type {Array<string | number>} */ field) => edits.find((e) => e.part === part && sameField(e.field, field)) || null });

/** One card as its own tab draws it; null where the settlement holds none. @param {any} s @param {Edits} edits @param {{ of: string, key: string }} card */
function drawn(s, edits, { of, key }) {
  switch (of) {
    case 'person': {
      const { town, reader, names, groups } = peoplePageOf(s.npcs, s);
      const npc = groups.flatMap((g) => g.members).find((n) => String(n?.id) === key);
      return npc ? <Person npc={npc} settlement={s} town={town} reader={reader} placeNames={names} canAuthorNpc={false} /> : null;
    }
    case 'institution': {
      const page = housesPageOf(s);
      const found = [...rollOf(page.houses, true), ...rollOf(page.fabricRoll, false)].find(({ entry }) => entry.inst?.name === key);
      return found ? <House entry={found.entry} ctx={page.ctx} kind={found.kind} runAddress={null} /> : null;
    }
    case 'power': {
      const { powers, roster } = derivePowerStrata(s);
      const noShare = noShareOf(roster, false);
      const own = (/** @type {any} */ f) => edits.some((e) => e.part === cardPartAddress('faction', f) && sameField(e.field, ['desc']));
      const shown = rosterRowsOf(roster, s, own).find(({ row }) => (row.faction?.faction || row.faction?.name || row.name) === key);
      return shown ? <PowerRow settlement={s} row={shown.row} i={shown.at} shownAbove={shown.shownAbove} reader={false} rowRef={null} noShare={noShare}
        seatHead={seatListNamed(seatPowersOf(powers, noShare))} onJump={() => {}} /> : null;
    }
    case 'crisis': {
      const section = composeCrisisPage(s).find((c) => c.type === key);
      return section ? <CrisisSection section={section} settlement={s} /> : null;
    }
    case 'event': {
      const h = printRecordOf(s, { audience: 'owner' }).history;
      const evt = (h?.historicalEvents || []).find((/** @type {any} */ e) => CARD_KINDS.event.idOf(e) === key);
      return evt ? <HistoryEventCard evt={evt} h={h} /> : null;
    }
    case 'tension': {
      const t = (printRecordOf(s, { audience: 'owner' }).history?.currentTensions || []).find((/** @type {any} */ e) => CARD_KINDS.tension.idOf(e) === key);
      return t ? <TensionRow t={t} settlement={s} /> : null;
    }
    default: return null;
  }
}

/**
 * The cards, each as the maker's own page printed it.
 * @param {any} settlement the record as it stood @param {Edits} edits the maker's words as they stood @param {ReadonlyArray<{ of: any, key: string }>} cards
 * @returns {Promise<KeptCard[]>}
 */
export async function keptCardsOf(settlement, edits, cards) {
  if (!cards.length || typeof document === 'undefined') return [];
  await loadVoices(); // the townspeople's lines on a card come with their own module
  const s = withHistoryShown(settlement);
  const voices = { audience: 'owner', settlement: s, customTraditions: shownCustomTraditions(useStore.getState()) };
  const [entities, kit] = [entitiesOf(s), kitOf(settlement, edits)];
  return cards.flatMap((card) => {
    const place = document.createElement('div');
    const root = createRoot(place);
    try {
      const one = drawn(s, edits, card);
      if (!one) return [];
      flushSync(() => root.render(
        <DossierEntityContext.Provider value={entities}><EditKitContext.Provider value={kit}><VoicesAudience value={voices}>{one}</VoicesAudience></EditKitContext.Provider></DossierEntityContext.Provider>,
      ));
      const read = place.firstElementChild ? cardRead(card.of, place) : null;
      return read ? [read] : [];
    } catch { return []; } finally { root.unmount(); }
  });
}
