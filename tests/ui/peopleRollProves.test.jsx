/**
 * @vitest-environment jsdom
 *
 * peopleRollProves.test.jsx: THE PROVING PEOPLE TAB AGAINST ITS LIVE TWIN (LOOK PEOPLE 1, 2026-12-12, born on the pattern's
 * module, tests/ui/lookPatternGuard.js, as the eighteenth chair's E-34 and E-40 point 4 rule it, with People in Services'
 * place). The roll (src/components/organic/proving/PeopleRoll.jsx) is built beside the live People tab
 * (src/components/new/tabs/NPCsTab.jsx, its cards from npcComponents.jsx), unrouted, drawn as the chair ruled each form
 * (E-70 point 7, as E-71 point 2, E-73 point 2 and E-83 amend it); these guards hold it to the live tab before any switch.
 * Towns: the two fixture towns (seeds look-city, look-thorp), the corpus (ten seeds on each of six sizes; THE TABLE'S
 * BIRTHS three a size in every run, the whole corpus the long run), and HAND-BUILT CASES (P2) for each kind the live tab
 * treats apart that no town holds.
 *
 * THE STATES: every state of the module's table (FACE_STATES), each distinct input mounted once a side through the
 * module's tracked reads, with the app's own providers and the app's own store in these states beside it (E-83): on the
 * owner's face the store holds the page's own record; on every players' face the store is EMPTY, and again holds THE
 * OWNER'S RECORD of the same town. On every page, both sides, first paint, every fold open and the search typed (a hit
 * and a miss):
 * (a) THE WORDS: the multiset of the characters other than white space, in text and in the five reader attributes, EQUAL
 *     to the live page's after the PENDING list (E-70 point 7 (g), each line with its ruling); on a page that is not the
 *     owner's the roll prints no character more than the live page; the same count of digits.
 * (b) THE ORDER: the groups A to Z by label, the two catch-alls last, the cards A to Z by the printed name inside a group,
 *     both by the look's one helper (src/design/organic/lookOrder.js), read from the live groups and cards, each card
 *     matched by its address; the search's hits in that order; inside a card, the ties the person holds by the kind's word
 *     A to Z (the fallback "Tie" last), then by the other's name, and the power tail by rank with equal ranks A to Z by name
 *     (E-83 ruling 3); every other list inside a card in the live order; every figure in the page's order.
 * (c) EVERY ATTRIBUTE on every page that is not the owner's, at rest with every fold open and with the search typed, less
 *     the roll's constants, each named below.
 * (d) THE TRACKED READS: the roll reads no field of the page's record that the live tab does not read in the same state.
 * (e) A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE; A CARD'S TIES ARE READ FROM THE PAGE'S OWN TOWN AND
 *     PRINTED ON THE OWNER'S PAGE ALONE; ON A PLAYERS' PAGE A CARD PRINTS NO TIES (E-70 point 7 (f); E-83 ruling 2): the
 *     roll reads no field of the store's town in any state; on the owner's face a card that prints a tie read the page's
 *     own ties; on every players' face the roll's page with the owner's record in the store equals its page with the store
 *     empty, word for word, and both equal the live page with the store empty.
 * Beside it: (f) THE CARDS AND THE PIN (every card shut at first paint; the pin a word, its hint the live title of each
 * state, a press pins or unpins and neither opens nor shuts the card, absent on every page that is not the owner's; the
 * tally's title); (g) THE COUNTER and THE TELLS (tests/design/dossierDeviceCeilings.test.jsx's definitions); (h) A LINK TO
 * A PERSON OPENS THAT PERSON'S CARD, its address held once; (i) THE LINK'S FORM (E-28 point 6).
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { act } from 'react';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { useStore } from '../../src/store/index.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { entityAnchor, entityIdFor } from '../../src/domain/dossier/entityLinks.js';
import { TEMPERS, quoteFor, temperOf, voicePlanOf } from '../../src/domain/voices/voicePlan.js';
import { personCardId } from '../../src/domain/voices/cardIds.js';
import { LOOK_LINK_STYLE } from '../../src/design/organic/lookLink.js';
import { headIn } from '../../src/design/organic/deviceChoices.js';
import { orderByGroup, orderByName } from '../../src/design/organic/lookOrder.js';
import { NO_POWER_GROUP, UNRANKED_GROUP, RANK_WORD, UNRANKED_WORD } from '../../src/domain/people/cardPowers.js';
import { graduateNpc } from '../../src/domain/worldPulse/npcLedger.js';
import NPCsTab from '../../src/components/new/tabs/NPCsTab.jsx';
import PeopleRoll, { groupAddressOf } from '../../src/components/organic/proving/PeopleRoll.jsx';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { useDossierEntityNav } from '../../src/components/dossier/useNavigateToEntity.js';
import {
  FACE_STATES, pagesOf, inputOf, figuresOf, figureOrderFaults, rowOrderFaults, carriedBy, attributesOf, attributeFaults, trackReads, readFaults,
} from './lookPatternGuard.js';
// the module's stand-in for the backend's reader (its head comment): the table's roads read their rows through it
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const FIXTURE_TOWNS = [{ settType: 'city', seed: 'look-city' }, { settType: 'thorp', seed: 'look-thorp' }];
const CORPUS_SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CORPUS_PER_SIZE = 10;
/**
 * THE TABLE'S BIRTHS (E-40 point 4 (ii), as Services' guard: the whole corpus through the whole table passes five minutes
 * on this lane's container, its figures in the people's BUILD-STATE): every state on both fixture towns and on the
 * hand-built cases, and on the first three births of each size, in every run; the whole corpus is the LONG RUN, the same
 * arm over all ten births a size, started by `LOOK_PATTERN_LONG=1 npx vitest run tests/ui/peopleRollProves.test.jsx`, in
 * no gate.
 */
const TABLE_BIRTHS = process.env.LOOK_PATTERN_LONG === '1' ? CORPUS_PER_SIZE : 3;
const READER_ATTRS = ['title', 'aria-label', 'aria-description', 'alt', 'placeholder'];
/** The search typed on every page: a query every town with a person answers, and one none answers. */
const TYPED = ['a', 'zzqx'];
const SEARCH = 'input[aria-label="Filter by name, role, or power"]';
const born = (settType, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });

/**
 * WHAT THE HOST HANDS THE TAB (OutputContainer.jsx :: case 'npcs', its pin props and `npcAuthoringAllowed`), by its own
 * expressions over the page's two props: the owner's own saved dossier may author and pin; a shared page is read-only.
 * `mount` adds a hand-built case's own mount (pins held, edit mode, the realm's ledger in the store).
 */
const SAVE_ID = 'look-people-save';
function hostOf(props, mount = {}) {
  const readOnly = !!(props.publicDossier || props.playerView);
  const npcAuthoringAllowed = !props.publicDossier && !props.playerView;
  const saveId = readOnly ? null : SAVE_ID;
  const pins = [];
  return {
    pins,
    host: {
      onRerollNPCs: npcAuthoringAllowed ? () => {} : null,
      pinnedIds: new Set(mount.pinned || []),
      onTogglePin: (!readOnly && !props.playerView && saveId) ? (key) => { pins.push(key); } : null,
      canAuthorNpc: npcAuthoringAllowed,
      saveId,
    },
  };
}
/** The live tab's mount, the roll mounted the same way. */
const page = (El, rec, props, host) => <El npcs={rec.npcs} settlement={rec} narrativeNote={null} {...host} playerView={props.playerView} publicDossier={props.publicDossier} />;
/** The app's own providers, as the houses' guards mount them: the dossier's entity index and the voices' audience. */
const TABS = [{ id: 'institutions' }, { id: 'services' }, { id: 'npcs' }, { id: 'power' }, { id: 'overview' }];
function AsTheApp({ settlement, viewer, children }) {
  const value = useDossierEntityNav(settlement, () => {}, TABS, viewer);
  return <DossierEntityContext.Provider value={value}>{children}</DossierEntityContext.Provider>;
}

/** The page's window. A phone's width is not run here: useIsMobile keeps one width a breakpoint for the whole run (NAMED in
 * the people's BUILD-STATE). */
const shim = () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  if (typeof Element !== 'undefined' && !Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = function scrollIntoView() {};
};
const ready = async () => { shim(); await loadGenerationLawPayloads(); await loadVoices(); };

async function openEverything(container) {
  const opened = new Set();
  for (let round = 0; round < 12; round++) {
    const closed = [...container.querySelectorAll('[aria-expanded="false"]')].filter((el) => !opened.has(el));
    if (closed.length === 0) break;
    for (const el of closed) { opened.add(el); await act(async () => { fireEvent.click(el); }); }
  }
  // the live tab's categories are buttons that are open on first paint; the roll's are <details>, open on first paint
  for (const d of container.querySelectorAll('details')) d.open = true;
}

/** (a1)'s rule (the Economics guard's): is this element seen on first paint? */
function seen(el, root) {
  for (let a = el; a && a !== root; a = a.parentElement) {
    if (a.getAttribute('role') === 'tooltip' || a.hasAttribute('hidden') || a.style?.display === 'none') return false;
    const d = a.parentElement;
    if (d && d.tagName === 'DETAILS' && !d.open && a.tagName !== 'SUMMARY') return false;
  }
  return true;
}
/** The character multiset: every text node and reader attribute, or only those seen on first paint. */
function chars(container, visibleOnly) {
  let text = '';
  const w = container.ownerDocument.createTreeWalker(container, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (!visibleOnly || seen(n.parentElement, container)) text += ` ${n.nodeValue}`;
  for (const el of container.querySelectorAll('*')) {
    if (visibleOnly && !seen(el, container)) continue;
    for (const a of READER_ATTRS) text += ` ${el.getAttribute(a) || ''}`;
  }
  const m = new Map();
  for (const ch of text.replace(/\s+/g, '')) m.set(ch, (m.get(ch) || 0) + 1);
  return m;
}
function differ(live, roll) {
  const out = [];
  for (const ch of new Set([...live.keys(), ...roll.keys()])) {
    const a = live.get(ch) || 0; const b = roll.get(ch) || 0;
    if (a !== b) out.push(`${JSON.stringify(ch)}: live ${a}, roll ${b}`);
  }
  return out.sort();
}
/** A character the roll prints more often than the live tab (a players' page may print nothing the live page does not). */
const more = (live, roll) => [...roll.entries()].filter(([ch, n]) => n > (live.get(ch) || 0)).map(([ch, n]) => `${JSON.stringify(ch)}: live ${live.get(ch) || 0}, roll ${n}`);


/** Mount one page as the app mounts it, with the store in the state named; the store's town behind a tracking proxy. */
async function mount(el, rec, props, voices, store) {
  shim();
  useStore.setState({ settlement: store.town, editMode: store.editMode === true, campaigns: store.campaigns || [], savedSettlements: store.saves || [] });
  let view;
  await act(async () => {
    view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>
      <AsTheApp settlement={rec} viewer={{ playerView: props.playerView, publicDossier: props.publicDossier }}>{el}</AsTheApp>
    </VoicesAudience>);
  });
  return view;
}
const unmount = () => { cleanup(); useStore.setState({ settlement: null, editMode: false, campaigns: [], savedSettlements: [] }); };

// ── THE LIVE PAGE AND THE ROLL, READ ─────────────────────────────────────────────────────────────────────────────────
const CARD = '[id^="dossier-npc-"]';
const GROUP_HEAD = /^(.*) \((\d+)\)$/;
const RANK = new Set([...Object.values(RANK_WORD), UNRANKED_WORD]);
/** The live card's power tail: the last text of its line, outside the door. */
function liveTailNode(card) {
  const line = card.querySelector('[data-testid="npc-card-line"]')?.firstElementChild;
  const last = line?.lastChild;
  // LOOK PEOPLE 2's correction (named in STATE): a tail is a line of standings, each part a rank of a power, as tailInRuledOrder
  // reads it; a card in no power whose role sentence holds an "of" ("the guildmaster of thieves") prints no tail
  const isTail = (t) => t.split(' · ').every((p) => { const m = /^(?:(.+), )?(\S+) of (.+)$/.exec(p); return !!m && RANK.has(m[2]); });
  return last && last.nodeType === 3 && /\bof\b/.test(last.nodeValue || '') && isTail(last.nodeValue) ? last : null;
}
/** The live page's groups, cards and the lists inside each card, in the page's order. */
function liveOf(c) {
  const groups = [];
  for (const card of c.querySelectorAll(CARD)) {
    const box = card.parentElement;
    let g = groups.find((x) => x.box === box);
    if (!g) {
      const m = GROUP_HEAD.exec(box.querySelector(':scope > button')?.textContent.replace(/[▲▼]/g, '').trim() || '');
      g = { box, label: m ? m[1] : '', count: m ? m[2] : '', cards: [] };
      groups.push(g);
    }
    g.cards.push({ el: card, id: card.id, name: card.querySelector('button span')?.textContent || '', ...cardListsOf(card, 'live') });
  }
  return groups;
}
/** The roll's groups and cards (its markup's contract: a group is `.lk-people-group` under the kit's group label, a card a
 * `section.lk-entry` carrying the live card's address, its power tail `.lk-people-standing`). */
function rollOf(c) {
  return [...c.querySelectorAll('.lk-people-group')].map((box) => ({
    box, label: box.querySelector('.lk-group__text')?.textContent || '', count: (box.querySelector('.lk-group__count')?.textContent || '').replace(/[()]/g, ''),
    cards: [...box.querySelectorAll(`section.lk-entry${CARD}`)].map((card) => ({ el: card, id: card.id, name: card.querySelector('.lk-entry__name')?.textContent || '', ...cardListsOf(card, 'roll') })),
  }));
}
/** A card's ties, in its order ([label, name] for one the person holds, the sentence for one another holds), and its tail. */
function cardListsOf(card, side) {
  const ties = [...card.querySelectorAll('[data-tie-direction]')].map((row) => {
    if (row.dataset.tieDirection !== 'own') return ['by', norm(row.textContent)];
    if (side === 'live') return ['own', norm(row.children[0]?.textContent), norm(row.children[1]?.textContent)];
    const label = norm(row.querySelector('.lk-entry__label')?.textContent);
    return ['own', label, norm(row.textContent).slice(label.length).trim()];
  });
  const tail = side === 'live' ? norm(liveTailNode(card)?.nodeValue || '') : norm(card.querySelector('.lk-people-standing')?.textContent || '');
  return { ties, tail };
}
const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const shape = (groups) => groups.map((g) => ({ label: g.label, count: g.count, cards: g.cards.map((k) => ({ id: k.id, name: k.name, ties: k.ties, tail: k.tail })) }));

/**
 * THE PENDING LIST (E-70 point 7 (g), pre-ruled; E-71 point 2 (h); E-83): every way the roll's page may differ from the
 * live page, by name, each applied to a COPY of the live page, which then stands for what the roll owes. Nothing else
 * may differ.
 */
const textNodes = (root) => { const out = []; const w = root.ownerDocument.createTreeWalker(root, 4); for (let n = w.nextNode(); n; n = w.nextNode()) out.push(n); return out; };
const PENDING = [
  { what: 'the folds\' own mark in place of the live arrows "▲" and "▼"', why: 'E-70 point 7 (g): a fold\'s mark is drawn by the sheet, never printed', waits: 'nothing: pre-ruled by the chair',
    apply: (root) => { for (const n of textNodes(root)) if (/[▲▼]/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/[▲▼]/g, ''); } },
  { what: 'a card says a thing once: Standing says what the lead has not said, and is dropped when nothing is left', why: 'E-70 point 7 (d) and (g); E-83 ruling 3 (more than one, A to Z by name)', waits: 'nothing: pre-ruled by the chair',
    apply: (root) => {
      for (const card of root.querySelectorAll(CARD)) {
        const row = [...card.querySelectorAll('div > span:first-child')].find((s) => s.textContent === 'Standing ')?.parentElement;
        if (!row) continue;
        const lead = norm(card.querySelector('[data-testid="npc-card-line"]')?.textContent || '');
        const parts = norm(row.textContent.slice('Standing '.length)).split('; ').map((p) => /^first of (.+?)(?:, (.+))?$/.exec(p)).filter(Boolean)
          .map((m) => ({ power: m[1], weight: m[2] || '', said: lead.includes(`first of ${m[1]}`) }));
        const left = orderByName(parts, (p) => p.power).map((p) => (p.said ? p.weight : p.weight ? `first of ${p.power}, ${p.weight}` : `first of ${p.power}`)).filter(Boolean);
        if (left.length === 0) row.remove(); else row.lastChild.nodeValue = left.join('; ');
      }
    } },
  { what: 'a card says a thing once: Disposition is dropped where it equals Temperament', why: 'E-70 point 7 (d) and (g)', waits: 'nothing: pre-ruled by the chair',
    apply: (root) => {
      for (const card of root.querySelectorAll(CARD)) {
        const temper = [...card.querySelectorAll('span[title]')].find((s) => s.textContent.startsWith('Temperament'))?.getAttribute('title');
        const row = [...card.querySelectorAll('div > span:first-child')].find((s) => s.textContent === 'Disposition ')?.parentElement;
        if (row && temper != null && norm(row.textContent.slice('Disposition '.length)) === norm(temper)) row.remove();
      }
    } },
  { what: 'no byline under a person\'s own quote', why: 'E-70 point 7 (c) and (g); E-83 ruling 1: a person\'s card is spoken by that person by construction (cardsOf.js, voicePlan.js :: chooseSpeaker)', waits: 'nothing: pre-ruled by the chair',
    apply: (root) => { for (const by of root.querySelectorAll(`${CARD} [data-testid="card-voice-by"]`)) by.remove(); } },
  { what: '"Reroll" without its arrow', why: 'E-70 point 7 (a) and (g)', waits: 'nothing: pre-ruled by the chair',
    apply: (root) => { for (const b of root.querySelectorAll('button')) if (norm(b.textContent) === '↺ Regenerate') b.textContent = 'Reroll'; } },
  { what: 'the pin as a word ("Pin", "Pinned"), its hint the live title of each state', why: 'E-70 point 7 (c) and (g)', waits: 'nothing: pre-ruled by the chair',
    // LOOK PEOPLE 2's correction (named in STATE): the live pin is the one inside the card's own toggle; the secret's editor in edit
    // mode is also a span with a role of button and a title, and is not a pin
    apply: (root) => { for (const p of root.querySelectorAll(`${CARD} > button span[role="button"][title]`)) p.append(p.getAttribute('title').startsWith('Pinned') ? 'Pinned' : 'Pin'); } },
  { what: 'on a players\' page a card prints no ties', why: 'E-70 point 7 (f) and (g)', waits: 'nothing: pre-ruled by the chair',
    apply: (root, ctx) => { if (ctx.players) for (const t of root.querySelectorAll('[data-testid="npc-card-ties"]')) t.remove(); } },
  { what: 'the head\'s count in the kit\'s head case ("63 key figures")', why: 'E-70 point 7 (a): a letter that changes case goes on the pending list', waits: 'nothing: pre-ruled by the chair',
    apply: (root) => { for (const s of root.querySelectorAll('span')) if (s.children.length === 0 && /^\d+ Key NPCs$/.test(s.textContent)) s.textContent = headIn(s.textContent); } },
  { what: 'by group, then A to Z (the owner\'s word of 2026-12-12): the groups A to Z by label, the two catch-alls last; the cards A to Z by name; inside a card the ties the person holds by kind A to Z ("Tie" last) then by name, the power tail\'s equal ranks A to Z', why: 'E-71 point 2; E-73 point 2; E-83 ruling 3; the look\'s one helper', waits: 'nothing: the owner\'s word',
    apply: (root) => {
      const groups = liveOf(root);
      const all = groups.flatMap((g) => g.cards.map((k) => ({ ...k, label: g.label, g })));
      const ruled = orderByGroup(all, { nameOf: (k) => k.name, groupOf: (k) => k.label, catchAll: [UNRANKED_GROUP, NO_POWER_GROUP] });
      const host = groups[0]?.box.parentElement;
      const after = groups.length ? groups[groups.length - 1].box.nextSibling : null;
      for (const { label, members } of ruled) {
        const g = groups.find((x) => x.label === label);
        for (const k of members) g.box.append(k.el);
        host.insertBefore(g.box, after);
      }
      for (const k of all) {
        const block = k.el.querySelector('[data-testid="npc-card-ties"]');
        if (block) {
          const own = [...block.querySelectorAll(':scope > [data-tie-direction="own"]')];
          const kinds = orderByGroup(own, { nameOf: (r) => norm(r.children[1]?.textContent), groupOf: (r) => norm(r.children[0]?.textContent), catchAll: ['Tie'] });
          const by = [...block.querySelectorAll(':scope > [data-tie-direction="calledBy"]')];
          for (const { members } of kinds) for (const r of members) block.append(r);
          for (const r of by) block.append(r);
        }
        const tail = liveTailNode(k.el);
        if (tail) tail.nodeValue = tailInRuledOrder(tail.nodeValue);
      }
    } },
  // LOOK PEOPLE 5: A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE, on a card's places (arm (j) holds it in every
  // state); the table's host hands the roll no place's name, so every place a whereabouts line cites reads the plain word.
  { what: 'a card\'s places: a place the page is handed no name for reads "another settlement" (the table\'s host hands none); the live card\'s own empty place, "the road", stays',
    why: 'A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE (E-83 point 9 (c)), on every part of a card, ruled for the people\'s builder (N-16 point 4 (e)): a place\'s name is the one the page\'s maker hands with the record, on the owner\'s page alone',
    waits: 'nothing: ruled by the chair; the live card is cured on a lane of its own (N-16 point 4 (d))',
    apply: (root) => {
      for (const card of root.querySelectorAll(CARD)) {
        for (const s of card.querySelectorAll('div > span:first-child + span')) {
          const m = /^(Held in |On the road home from |Away in |On the road to )(.+?)(\. The ransom is being raised\.|\.|, on .+\.)$/.exec(s.textContent);
          if (m && m[2] !== 'the road') s.textContent = `${m[1]}another settlement${m[3]}`;
        }
      }
    } },
  // LOOK PEOPLE 4: THE OWNER'S COLON takes the place of the line "labels with no colon" (E-70 point 7 (d)), which his word
  // reverses; applied last, after the order, which reads a tie's kind as its words.
  { what: 'the owner\'s colon: each label of a card that its value follows ends in one colon, where the live card sets "Wants", "Standing", "Disposition", "How they deal", a tie\'s kind, the allegiance\'s badge and the whereabouts\' badge bare; a trait\'s label, "Constraint:" and "Secret:" carry it on both sides',
    why: 'the owner\'s word of 2026-12-12, ruled by the chair (E-124 point 4 (b); E-129 point 4: no word is exempt): the roll prints it by the kit\'s labelWords; a label with nothing after it on its line takes none (E-124 point 4 (c))',
    waits: 'nothing: the owner\'s own word; the live tab keeps its labels until the switch',
    apply: (root) => {
      for (const card of root.querySelectorAll(CARD)) {
        for (const s of card.querySelectorAll('div > span:first-child')) {
          if (s.closest('button') || s.children.length || s.hasAttribute('title')) continue;
          const words = s.textContent;
          if (/^(Wants|Standing|Disposition|How they deal) $/.test(words)) s.textContent = `${words.trim()}: `;
          else if (words.trim() && !/:\s*$/.test(words) && s.nextElementSibling?.tagName === 'SPAN') s.textContent = `${words}:`;
        }
      }
    } },
];
/** The power tail with equal ranks A to Z by the power's name (E-83 ruling 3); an office leading the line stays first. */
function tailInRuledOrder(text) {
  const parts = text.split(' · ').map((p) => { const m = /^(?:(.+), )?(\S+) of (.+)$/.exec(p); return { p, office: m?.[1], rank: m?.[2], power: m?.[3] }; });
  if (parts.some((x) => !x.rank || !RANK.has(x.rank))) return text;
  const lead = parts[0].office ? [parts.shift()] : [];
  const runs = [];
  for (const x of parts) { const run = runs[runs.length - 1]; if (run && run[0].rank === x.rank) run.push(x); else runs.push([x]); }
  return [...lead, ...runs.flatMap((r) => orderByName(r, (x) => x.power))].map((x) => x.p).join(' · ');
}
/** What the roll owes: a copy of the live page with every pending line applied. */
function owed(liveContainer, ctx) {
  const copy = liveContainer.cloneNode(true);
  for (const p of PENDING) p.apply(copy, ctx);
  return copy;
}

/**
 * THE ROLL'S CONSTANTS (c), each named: the kit's and the roll's own classes (`lk-`, the kit's surface `oc-surface`, and the
 * Button primitive's two marks `oc-m-press` and `sf-btn` with its `white-space: nowrap`, the same on every button of the
 * app); the "?" mark's `role="img"`; a group label's address, built from the label the page prints (groupAddressOf); a
 * fold's `open` (the kit's <details>); and each declaration of the look's link form (`LOOK_LINK_STYLE`).
 */
const LINK_DECLS = new Set(Object.entries(LOOK_LINK_STYLE).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}: ${v}`));
function rollConstant(name, value, tag) {
  if (name === 'class') return value.split(/\s+/).every((k) => !k || k.startsWith('lk-') || ['oc-surface', 'oc-m-press', 'sf-btn'].includes(k));
  if (name === 'role') return value === 'img';
  if (name === 'id') return /^people-group-/.test(value);
  if (name === 'open') return tag === 'DETAILS';
  if (name === 'style') return LINK_DECLS.has(value) || value === 'white-space: nowrap';
  return false;
}

/** Type into the search field of a mounted page (a page with no person prints no field, on either side). */
async function typeSearch(c, text) {
  const field = c.querySelector(SEARCH);
  if (field) await act(async () => { fireEvent.change(field, { target: { value: text } }); });
}

/** One side of one page in one store state, read at first paint, every fold open and the search typed. */
async function readSide(side, p, host, store, mountOf) {
  const El = side === 'live' ? NPCsTab : PeopleRoll;
  const tr = trackReads(p.record);
  const st = store.town ? trackReads(store.town) : null;
  const view = await mount(page(El, tr.record, p.props, host), tr.record, p.props, p.voices, { ...mountOf, town: st ? st.record : null });
  const c = view.container;
  const shut = side === 'live' ? [...c.querySelectorAll(`${CARD} > button[aria-expanded]`)].every((b) => b.getAttribute('aria-expanded') === 'false')
    : [...c.querySelectorAll(`section.lk-entry${CARD} details`)].every((d) => !d.open);
  const first = side === 'live' ? owed(c, { players: p.players }) : c;
  const out = { shut, first: { visible: chars(first, true), figures: figuresOf(first, true) }, states: {} };
  await openEverything(c);
  const read = () => {
    const o = side === 'live' ? owed(c, { players: p.players }) : c;
    return { all: chars(o, false), figures: figuresOf(o, false), shape: shape(side === 'live' ? liveOf(o) : rollOf(o)), carried: side === 'live' ? carriedBy(c) : null,
      ties: c.querySelectorAll('[data-tie-direction]').length, digits: (o.textContent.match(/\d/g) || []).length };
  };
  out.states['every fold open'] = read();
  if (side === 'roll') out.links = c.querySelectorAll('button[data-entity-type]').length;
  for (const q of TYPED) { await typeSearch(c, q); out.states[`the search "${q}"`] = read(); out.states[`the search "${q}"`].el = c.cloneNode(true); }
  await typeSearch(c, '');
  await openEverything(c);
  out.openEl = c.cloneNode(true);
  out.fields = tr.fields; out.storeFields = st ? st.fields : new Set();
  out.pins = host.pins;
  unmount();
  return out;
}

/** The store states of a page (E-83): the owner's face with the page's own record; a players' face empty and with the owner's. */
const storesOf = (p, T) => (p.players ? [{ name: 'the store empty', town: null }, { name: 'the owner\'s record in the store', town: T }]
  : [{ name: 'the page\'s own record in the store', town: structuredClone(p.record) }]);

/** One page of the table, both sides, every store state, every arm: its faults. */
async function tablePage(p, T, mountOf = {}) {
  const faults = [];
  const stores = storesOf(p, T);
  const live = {}; const roll = {};
  // the live page with the store empty on a players' face, with the page's own record on the owner's (E-83 ruling 2)
  live[stores[0].name] = await readSide('live', p, hostOf(p.props, mountOf).host, stores[0], mountOf);
  for (const store of stores) roll[store.name] = await readSide('roll', p, hostOf(p.props, mountOf).host, store, mountOf);
  // on a players' face the roll owes what the live page prints with the store empty, in both states (E-83 ruling 2 (b))
  const against = (s) => (p.players ? live['the store empty'] : live[s]);
  for (const s of stores.map((x) => x.name)) {
    const L = against(s); const R = roll[s];
    const at = p.players ? `${s}: ` : '';
    if (!R.shut) faults.push(`${at}a card stands open at first paint`);
    const pins = [['visible', L.first.visible, R.first.visible], ...Object.keys(L.states).map((k) => [k, L.states[k].all, R.states[k].all])];
    for (const [pin, a, b] of pins) {
      if (p.players) for (const d of more(a, b)) faults.push(`${at}${pin}: the players' roll prints more: ${d}`);
      for (const d of differ(a, b)) faults.push(`${at}${pin}: ${d}`);
    }
    for (const k of Object.keys(L.states)) if (L.states[k].digits !== R.states[k].digits) faults.push(`${at}${k}: figures: live ${L.states[k].digits} digit(s), roll ${R.states[k].digits}`);
    faults.push(...figureOrderFaults(L.first.figures, R.first.figures).map((f) => `${at}first paint: ${f}`));
    for (const k of Object.keys(L.states)) {
      faults.push(...figureOrderFaults(L.states[k].figures, R.states[k].figures).map((f) => `${at}${k}: ${f}`));
      faults.push(...rowOrderFaults(`${at}${k}: the groups, their cards and each card's lists`, [JSON.stringify(L.states[k].shape)], [JSON.stringify(R.states[k].shape)]));
      if (p.players) faults.push(...attributeFaults(L.states[k].carried, k === 'every fold open' ? R.openEl : R.states[k].el, rollConstant).map((f) => `${at}${k}: attribute: ${f}`));
      if (p.players && R.states[k].ties) faults.push(`${at}${k}: a tie on a players' page (${R.states[k].ties})`);
    }
    // (e) the store's town is read by no card of the roll
    if (R.storeFields.size) faults.push(`${at}the roll read the store's town: ${[...R.storeFields].slice(0, 4).join(', ')}`);
    // (d) the tracked reads: on the owner's face against what the live tab read of the page's record and of the store's
    // (the same town there); on a players' face against the live tab's reads with the store empty
    const liveFields = p.players ? L.fields : new Set([...L.fields, ...live[s].storeFields]);
    faults.push(...readFaults(liveFields, R.fields).map((f) => `${at}${f}`));
    // (e) on the owner's face a card that prints a tie read the page's own ties
    if (!p.players && L.states['every fold open'].ties > 0 && ![...R.fields].some((f) => f === '.relationships' || f.startsWith('.relationships['))) faults.push('the ties read from anywhere but the record the page is handed');
  }
  // (e) on a players' face the roll with the owner's record in the store equals the roll with the store empty
  if (p.players) {
    const a = roll['the store empty']; const b = roll['the owner\'s record in the store'];
    for (const k of Object.keys(a.states)) for (const d of differ(a.states[k].all, b.states[k].all)) faults.push(`the owner's record in the store moves the players' roll: ${k}: ${d}`);
  }
  const L0 = live[stores[0].name];
  return { faults, cards: L0.states['every fold open'].shape.reduce((n, g) => n + g.cards.length, 0), groups: L0.states['every fold open'].shape.length,
    ties: L0.states['every fold open'].ties, liveStoreFields: L0.storeFields.size, attributes: p.players ? attributesOf(roll[stores[0].name].openEl).length : 0 };
}
/** Every page of the table for one town, each distinct input once: { 'state / face': result }. */
async function tableOf(T, mountOf = {}) {
  const done = new Map(); const res = {};
  for (const p of await pagesOf(T, { vi })) {
    const key = `${inputOf(p)}|${p.players}`;
    if (!done.has(key)) done.set(key, await tablePage(p, T, mountOf));
    res[`${p.state} / ${p.face}`] = done.get(key);
  }
  return res;
}
const faultsOf = (res, at) => Object.entries(res).flatMap(([k, r]) => r.faults.slice(0, 4).map((f) => `${at} / ${k}: ${f}${r.faults.length > 4 ? ` (${r.faults.length} in all)` : ''}`));

// ── (P2) THE HAND-BUILT CASES ────────────────────────────────────────────────────────────────────────────────────────
/**
 * THE KINDS THE LIVE TAB TREATS APART THAT NO FIXTURE OR CORPUS TOWN CARRIES (the measure's row P(5)), each through every
 * state of the table: built on the thorp (one person, with a door) unless named. A town's change, or a MOUNT's (pins held,
 * edit mode, a realm whose wanderers' door is open: what the host and the store hand the page).
 */
const person = (T, extra) => ({ ...structuredClone(T.npcs[0]), ...extra });
function realmOf(T, withRow) {
  let worldState = { simulationRules: { npcConsequencesEnabled: true }, tick: 20 };
  if (withRow) {
    const g = graduateNpc({ worldState, settlementSeed: 'look-people', settlementId: SAVE_ID,
      rosterIdentity: { rosterId: 'npc_wanderer', name: 'Matrona Kamytzes', role: 'Elder Priest' }, tick: 4, verdictCause: 'none' });
    worldState = g.worldState;
    const ledger = JSON.parse(JSON.stringify(worldState.spatialLedgers.npcLedger));
    ledger.roamers[g.wnpcId].residency = { settlementId: SAVE_ID, sinceTick: 6, untilTick: 40 };
    worldState = { ...worldState, spatialLedgers: { ...worldState.spatialLedgers, npcLedger: ledger } };
  }
  return { campaigns: [{ id: 'camp-look', settlementIds: [SAVE_ID], worldState }], saves: [{ id: SAVE_ID, name: T.name, settlement: T }] };
}
const HAND_BUILT = {
  'no key figures': { town: (T) => { T.npcs = []; } },
  'a pinned person (the tally, the pin pressed)': { mount: (T) => ({ pinned: [String(T.npcs[0].id)] }) },
  'an edited person (a secret the maker rewrote)': { town: (T) => { T.npcs[0] = person(T, { secret: { what: 'Keeps a second ledger.' }, _userEdits: { 'secret.what': { originalValue: 'Owes the miller.' } } }); } },
  'edit mode (the secret\'s editor and the lifecycle panel)': { mount: () => ({ editMode: true }) },
  'a person the maker wrote (no house: the title beside the name, a role line, an archetype)': { town: (T) => {
    T.npcs = [...T.npcs, { id: 'npc_hand_wren', name: 'Wren Halloway', title: 'the lamplighter', role: 'lamplighter', category: 'merchant', secret: 'Lights one lamp too few.' }]; } },
  'a card with no id (a legacy card)': { town: (T) => { const n = person(T, { name: 'Odo Blackwater' }); delete n.id; T.npcs = [...T.npcs, n]; } },
  'a compromise stage, an exposed card, a newly installed card, held and away': { town: (T) => {
    const base = T.npcs[0];
    T.npcs = [...T.npcs,
      { ...structuredClone(base), id: 'npc_hand_a', name: 'Ilse Marrow', allegiance: { house: base.institution?.name || 'the mill', vector: 'debt', power: null }, compromiseLifecycle: { stage: 'historicized', causeClass: 'hunger' } },
      { ...structuredClone(base), id: 'npc_hand_b', name: 'Pell Arden', ousted: true },
      { ...structuredClone(base), id: 'npc_hand_c', name: 'Tam Ashby', replacedNpc: 'Gerrit Vole' },
      { ...structuredClone(base), id: 'npc_hand_d', name: 'Bryn Holt', whereabouts: { state: 'hostage', placeId: 'elsewhere' } },
      { ...structuredClone(base), id: 'npc_hand_e', name: 'Cora Fenn', whereabouts: { state: 'traveling', placeId: 'elsewhere', purposeKind: 'trade' } }]; } },
  // LOOK PEOPLE 2's correction (named in STATE): no fixture or corpus town gives one person two ties of their own, so the order of
  // a card's own ties (by kind, "Tie" last, then by name) was carried by no town; this case carries it, a tie held to them beside
  'a person who holds several ties (two kinds and a tie with no kind, handed out of order; one held to them)': { town: (T) => {
    const p0 = T.npcs[0];
    const mk = (id, name) => ({ ...structuredClone(p0), id, name });
    T.npcs = [...T.npcs, mk('npc_hand_zed', 'Zed Quill'), mk('npc_hand_bo', 'Bo Kett'), mk('npc_hand_mia', 'Mia Thorn'), mk('npc_hand_abe', 'Abe Lund')];
    const tie = (to, toName, type) => ({ from: p0.id, to, npc1Name: p0.name, npc2Name: toName, ...(type ? { type } : {}) });
    T.relationships = [tie('npc_hand_zed', 'Zed Quill', 'Rival'), tie('npc_hand_bo', 'Bo Kett', null), tie('npc_hand_mia', 'Mia Thorn', 'Ally'),
      tie('npc_hand_abe', 'Abe Lund', 'Rival'), { from: 'npc_hand_zed', to: p0.id, npc1Name: 'Zed Quill', npc2Name: p0.name, type: 'Debtor' }]; } },
  'a house\'s mark (the thorp laid under siege)': { town: (T) => { T.stress = [...(Array.isArray(T.stress) ? T.stress : T.stress ? [T.stress] : []), { type: 'under_siege', label: 'Under siege' }]; } },
  'the unaffiliated: a row of the realm\'s ledger': { mount: (T) => realmOf(T, true) },
  'the unaffiliated: the realm\'s door open, no row': { mount: (T) => realmOf(T, false) },
};

describe('THE PATTERN\'S GUARD on the two fixture towns and the hand-built cases: every state of the table, every store state, every arm', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) now[t.seed] = await tableOf(born(t.settType, t.seed));
    for (const [kind, { town, mount: m }] of Object.entries(HAND_BUILT)) {
      const T = born('thorp', 'look-thorp');
      if (town) town(T);
      now[`hand-built: ${kind}`] = await tableOf(T, m ? m(T) : {});
    }
  }, 3600000);
  test('every pending item names what, why and what it waits on', () => {
    for (const p of PENDING) for (const k of ['what', 'why', 'waits']) expect(String(p[k]).length, `${p.what}: ${k}`).toBeGreaterThan(5);
  });
  test('every state the module names is run on each town, and each page holds every arm', () => {
    for (const [at, res] of Object.entries(now)) {
      const states = new Set(Object.keys(res).map((k) => k.split(' / ')[0]));
      expect([...states], at).toEqual(FACE_STATES.map((s) => s.name));
    }
    // NON-VACUITY: the city's owner page prints its 63 people in its groups, ties among them; the live card reads the
    // store's town there; a players' page reads its attributes; the hand-built people print
    const owner = now['look-city']['the owner\'s page / the owner\'s own dossier'];
    expect(owner.cards).toBe(63);
    expect(owner.groups).toBeGreaterThan(3);
    expect(owner.ties).toBeGreaterThan(0);
    expect(owner.liveStoreFields, 'the live card reads the store\'s town').toBeGreaterThan(0);
    expect(now['look-city']['players at rest, stamped / link'].attributes).toBeGreaterThan(100);
    expect(now['hand-built: a person the maker wrote (no house: the title beside the name, a role line, an archetype)']['the owner\'s page / the owner\'s own dossier'].cards).toBe(2);
    expect(now['hand-built: a person who holds several ties (two kinds and a tie with no kind, handed out of order; one held to them)']['the owner\'s page / the owner\'s own dossier'].ties, 'NON-VACUITY: a card\'s own ties to order').toBeGreaterThan(4);
    expect(Object.entries(now).flatMap(([at, res]) => faultsOf(res, at))).toEqual([]);
  });
});

describe.each(CORPUS_SIZES)('THE PATTERN\'S GUARD on the corpus: the table\'s %s births, every state of the table', (size) => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (let i = 0; i < TABLE_BIRTHS; i++) { const T = born(size, `people-roll-${size}-${i}`); now[`people-roll-${size}-${i}`] = await tableOf(T); }
  }, 3600000);
  test('no fault on any page of the table', () => {
    expect(Object.keys(now)).toHaveLength(TABLE_BIRTHS);
    expect(Object.entries(now).flatMap(([at, res]) => faultsOf(res, at))).toEqual([]);
  });
});

// ── (f) THE CARDS AND THE PIN ────────────────────────────────────────────────────────────────────────────────────────
const LIVE_PINNED_TITLE = 'Pinned NPCs are protected from AI rewrites. Their goal and secret won\'t be rewritten.';
describe('(f) THE PIN: a word at the lead\'s end, its hint the live title, a press pins or unpins and neither opens nor shuts the card; the owner\'s page alone', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    const T = born('city', 'look-city');
    const first = String(T.npcs[0].id);
    for (const st of FACE_STATES.filter((s) => s.name === 'the owner\'s page' || s.name === 'players at rest, stamped')) {
      const props = st.props;
      const voices = !props.playerView && !props.publicDossier ? 'owner' : 'reader';
      const rec = st.players ? (await pagesOf(T, { vi, states: [st.name] }))[0].record : T;
      const store = { town: st.players ? null : structuredClone(T) };
      const live = await mount(page(NPCsTab, rec, props, hostOf(props, { pinned: [first] }).host), rec, props, voices, store);
      const liveTitles = [...live.container.querySelectorAll(`${CARD} span[role="button"][title]`)].map((s) => [s.closest(CARD).id, s.getAttribute('title')]);
      const liveTally = live.container.querySelector(`[title="${LIVE_PINNED_TITLE}"]`)?.textContent || null;
      unmount();
      const h = hostOf(props, { pinned: [first] });
      const view = await mount(page(PeopleRoll, rec, props, h.host), rec, props, voices, store);
      const c = view.container;
      const pins = [...c.querySelectorAll(`section.lk-entry${CARD} summary button`)].filter((b) => /^(Pin|Pinned)$/.test(norm(b.querySelector('.lk-verb__text')?.textContent)));
      const hints = pins.map((b) => [b.closest(CARD).id, norm(b.closest('.lk-verbline')?.querySelector('.lk-verb__hint')?.textContent)]);
      const words = pins.map((b) => norm(b.querySelector('.lk-verb__text').textContent));
      const tally = c.querySelector(`[title="${LIVE_PINNED_TITLE}"]`)?.textContent || null;
      const pressed = [];
      for (const b of pins.slice(0, 3)) {
        const d = b.closest('details');
        const was = d.open;
        await act(async () => { fireEvent.click(b); });
        pressed.push({ id: b.closest(CARD).id, stayed: d.open === was });
      }
      now[st.name] = { liveTitles, liveTally, hints, words, tally: norm(tally), pressed, keys: [...h.pins] };
      unmount();
    }
  }, 600000);
  test('on the owner\'s page each card\'s pin says its state in a word, hints the live title, and a press pins without opening or shutting the card', () => {
    const o = now['the owner\'s page'];
    expect(o.liveTitles.length, 'NON-VACUITY: the live owner\'s page pins').toBe(63);
    // LOOK PEOPLE 2's correction (named in STATE): each card's hint held to its own live title, matched by the card's address;
    // the cards stand in the ruled order, not the live order (E-71 point 2), so the lists are read by address
    const byId = (l) => [...l].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    expect(byId(o.hints)).toEqual(byId(o.liveTitles));
    expect(o.words.filter((w) => w === 'Pinned')).toHaveLength(1);
    expect(o.tally).toBe(norm(o.liveTally));
    expect(o.pressed).toHaveLength(3);
    expect(o.pressed.filter((x) => !x.stayed), 'a press of the pin opens or shuts the card').toEqual([]);
    expect(o.keys).toHaveLength(3);
  });
  test('on a players\' page no pin, and the tally as the live page prints it', () => {
    const p = now['players at rest, stamped'];
    expect(p.liveTitles).toEqual([]);
    expect(p.hints).toEqual([]);
    // LOOK PEOPLE 2's correction (named in STATE): the tally by the live expression (E-70 point 7 (a)), as the live page prints
    // it for the pins this host hands
    expect(p.tally).toBe(norm(p.liveTally));
  });
});

// ── (g) THE COUNTER (tests/design/dossierDeviceCeilings.test.jsx's definitions, as the Institutions guard mirrors them) ───
const BLOCK = new Set(['DIV', 'P', 'UL', 'OL', 'LI', 'TABLE', 'TBODY', 'TR', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER', 'ASIDE',
  'NAV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'DL', 'DT', 'DD', 'BLOCKQUOTE', 'DETAILS', 'FIGURE', 'FORM', 'PRE', 'TEXTAREA']);
const FORM = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON']);
const KEYWORD_PX = { thin: 1, medium: 3, thick: 5 };
const LINE_STYLES = new Set(['none', 'hidden', 'solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'inset', 'outset']);
const lengthPx = (v) => (v in KEYWORD_PX ? KEYWORD_PX[v] : /^-?[\d.]+(px)?$/.test(v) ? parseFloat(v) : /^[\d.]+rem$/.test(v) ? parseFloat(v) * 16 : NaN);
const borderWords = (v) => (String(v || '').match(/[a-z-]+\([^)]*\)|[^\s()]+/gi) || []);
function side(st, which) {
  const w = st.getPropertyValue(`border-${which}-width`);
  const s = st.getPropertyValue(`border-${which}-style`);
  if (w || s) return [w ? lengthPx(w) : 3, s || 'none', st.getPropertyValue(`border-${which}-color`) || 'currentcolor'];
  const short = st.getPropertyValue(`border-${which}`) || st.getPropertyValue('border');
  if (!short) return [0, 'none', ''];
  let width = 3; let style = 'none'; let colour = 'currentcolor';
  for (const word of borderWords(short)) {
    if (LINE_STYLES.has(word)) style = word;
    else if (!Number.isNaN(lengthPx(word))) width = lengthPx(word);
    else colour = word;
  }
  return [width, style, colour];
}
const drawn = ([w, s]) => w > 0 && s !== 'none' && s !== 'hidden';
const framed = (st) => ['top', 'right', 'bottom', 'left'].filter((w) => drawn(side(st, w))).length >= 3;
function filled(st) {
  const c = st.getPropertyValue('background-color');
  const img = st.getPropertyValue('background-image');
  if (c || img) return !!((c && !/^(transparent|rgba\([^)]*,\s*0\))$/.test(c)) || (img && img !== 'none'));
  const bg = st.getPropertyValue('background');
  return !!bg && !/^(transparent|none|initial|inherit|unset)$/.test(bg.trim());
}
const offPage = (el) => el.hasAttribute('hidden') || el.style?.display === 'none' || el.getAttribute('role') === 'tooltip' || el.style?.position === 'fixed';
const textOf = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim();
function fontSizeOf(el, root) {
  for (let a = el; a && a !== root.parentElement; a = a.parentElement) {
    const v = a.style?.fontSize;
    if (!v || v === 'inherit') continue;
    const px = lengthPx(v);
    return Number.isNaN(px) ? v : Math.round(px * 10) / 10;
  }
  return 'base';
}
function devicesOf(root) {
  let boxes = 0; let stripes = 0; let pills = 0; let bars = 0;
  const colours = new Set(); const sizes = new Set();
  const visit = (el) => {
    if (offPage(el) || el.tagName === 'svg' || el.tagName === 'SVG') return;
    const st = el.style;
    const kids = [...el.children];
    if (st) {
      const f = framed(st); const b = filled(st);
      if (f || b) {
        const text = textOf(el);
        const blocks = kids.filter((k) => BLOCK.has(k.tagName)).length;
        if (el.tagName === 'TEXTAREA' || (text && (text.length >= 30 || blocks >= 2))) boxes++;
        else if (text.length >= 2 && blocks <= 1) pills++;
      }
      const left = side(st, 'left');
      if (left[0] >= 2 && drawn(left)) { stripes++; colours.add(left[2]); }
      const parent = el.parentElement;
      if (b && /%$/.test(st.width || '') && !FORM.has(el.tagName) && textOf(el).length < 8
        && parent?.style && (filled(parent.style) || framed(parent.style))) bars++;
    }
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) sizes.add(fontSizeOf(el, root));
    for (const k of kids) visit(k);
  };
  visit(root);
  return [boxes, stripes, colours.size, pills, bars, [...sizes]];
}
/**
 * THE TELLS (the chair's ruling TELLS, 2026-12-05): pictographs (the "✦" of custom content and the "✎" of an authored
 * line are the owner's legend-backed marks, counted apart), an inline shadow, a rounding drawn on an edge or a ground, and
 * the kit's feigned small capitals that the roll's sheet does not set back to the plain word. The Services tab prints no
 * voice, so no rule is carved out: `voiceRules` and every other rule at zero.
 * THE PROVIDER'S LINK, NAMED: a row's provider is the live InstitutionLink (its trigger, the house's card it opens in
 * place), drawn as the live row draws it; its roundings are carved out BY THE LIVE COMPONENT'S OWN ELEMENTS (the trigger,
 * `aria-haspopup="dialog"`, and the card's `role="dialog"` with its `role="presentation"` ground; never by a style's
 * value: the chair's E-21 point 3), counted apart as `linkRounded` and held to the live tab's own count for the same town.
 */
const ofTheLink = (el) => el.matches('[aria-haspopup="dialog"]') || !!el.closest('[role="dialog"], [role="presentation"]');
const FEIGNED_CAPS = [...readFileSync(join(ROOT, 'src/styles/organicDevices.css'), 'utf8').matchAll(/(\.lk-[a-z_-]+)\s*\{[^}]*text-transform:\s*uppercase/g)].map((m) => m[1].slice(1));
const PLAIN_HERE = []; // the roll's sheet sets no kit capitals back: the kit's labels are its labels
/** The kit's own label classes the roll prints as the kit prints them. */
const KIT_LABELS = ['lk-entry__key', 'lk-entry__label', 'lk-word', 'lk-group', 'lk-sechead__text'];
function tellsOf(root) {
  const text = root.textContent || '';
  const pictographs = [...text].filter((ch) => /\p{Extended_Pictographic}/u.test(ch) && ch !== '✦' && ch !== '✎').length;
  let rounded = 0; let linkRounded = 0; let shadowed = 0; let voiceRules = 0; let otherRules = 0;
  for (const el of root.querySelectorAll('*')) {
    if (el.closest('.lk-pill')) continue;
    const r = el.style?.borderRadius; const s = el.style?.boxShadow;
    if (r && !/^0(px)?$/.test(r) && (framed(el.style) || filled(el.style) || ['top', 'right', 'bottom', 'left'].some((w) => drawn(side(el.style, w))))) { if (ofTheLink(el)) linkRounded++; else rounded++; }
    if (s && s !== 'none') shadowed++;
    if (el.style && side(el.style, 'left')[0] >= 2 && drawn(side(el.style, 'left'))) { if (el.matches('[data-testid="card-voice-dm"]')) voiceRules++; else otherRules++; }
  }
  const feigned = FEIGNED_CAPS.filter((c) => root.querySelector(`.${c}`) && !PLAIN_HERE.includes(c) && !KIT_LABELS.includes(c));
  return { pictographs, rounded, linkRounded, shadowed, voiceRules, otherRules, feigned };
}



describe('(g) THE COUNTER: the roll\'s devices at or below the live People tab\'s record, per fixture town and state', () => {
  const now = {}; const tells = {};
  const record = JSON.parse(readFileSync(join(ROOT, 'tests', 'design', 'dossierDeviceCeilings.base.json'), 'utf8'));
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const st of FACE_STATES.filter((s) => s.name === 'the owner\'s page' || s.name === 'players at rest, stamped')) {
        const p = (await pagesOf(T, { vi, states: [st.name] }))[0];
        const view = await mount(page(PeopleRoll, p.record, p.props, hostOf(p.props).host), p.record, p.props, p.voices, { town: p.players ? null : structuredClone(T) });
        await openEverything(view.container);
        const key = `${t.seed} / ${p.players ? 'players stamped at rest' : 'owner'}`;
        now[key] = devicesOf(view.container);
        tells[key] = tellsOf(view.container);
        unmount();
      }
    }
  }, 600000);
  test('each count at or below the live tab\'s, and no more sizes of writing', () => {
    const rose = [];
    for (const [at, cell] of Object.entries(now)) {
      const [town, state] = at.split(' / ');
      const live = record[town][state].npcs;
      ['boxes', 'stripes', 'stripe colours', 'pills', 'bars'].forEach((name, i) => { if (cell[i] > live[i]) rose.push(`${at}: ${name} ${live[i]} -> ${cell[i]}`); });
      if (cell[5].length > live[5].length) rose.push(`${at}: sizes ${live[5].length} -> ${cell[5].length} [${cell[5]}]`);
    }
    expect(Object.keys(now)).toHaveLength(4);
    expect(rose).toEqual([]);
  });
  test('THE TELLS: no pictograph, shadow, rounding, rule or feigned capitals of the roll\'s own (the voice\'s DM mark is the live part\'s)', () => {
    const left = [];
    for (const [at, k] of Object.entries(tells)) if (k.pictographs || k.rounded || k.shadowed || k.otherRules || k.feigned.length) left.push(`${at}: ${JSON.stringify(k)}`);
    expect(left).toEqual([]);
  });
});

// ── (h) A LINK TO A PERSON OPENS THAT PERSON'S CARD ──────────────────────────────────────────────────────────────────
describe('(h) A LINK TO A PERSON OPENS THAT PERSON\'S CARD: its address held once, the link landing there and opening it', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const p of await pagesOf(T, { vi, states: ['the owner\'s page', 'players at rest, stamped'] })) {
        if (p.face !== 'the owner\'s own dossier' && p.face !== 'link') continue;
        const view = await mount(page(PeopleRoll, p.record, p.props, hostOf(p.props).host), p.record, p.props, p.voices, { town: p.players ? null : structuredClone(T) });
        const c = view.container;
        const misses = [];
        const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView');
        for (const npc of p.record.npcs || []) {
          const own = [...c.querySelectorAll(CARD)].filter((el) => el.querySelector('details') && el.querySelector('.lk-entry__name')?.textContent === npc.name);
          if (own.length !== 1) { misses.push(`${npc.name}: ${own.length} card(s)`); continue; }
          scrolled.mockClear();
          await act(async () => { useStore.getState().focusEntity(entityIdFor('npc', npc)); });
          if (!own[0].querySelector('details').open) misses.push(`${npc.name}: the link left the card shut`);
          if (scrolled.mock.calls.length < 1) misses.push(`${npc.name}: the link did not land`);
          await act(async () => { useStore.getState().clearFocusedEntity(); });
          own[0].querySelector('details').open = false;
        }
        scrolled.mockRestore();
        const ids = [...c.querySelectorAll('[id]')].map((el) => el.id);
        if (new Set(ids).size !== ids.length) misses.push('an address is held twice');
        now[`${t.seed} / ${p.state}`] = { misses, people: (p.record.npcs || []).length };
        unmount();
      }
    }
  }, 600000);
  test('each person\'s card opened by a link to them', () => {
    expect(now['look-city / the owner\'s page'].people).toBe(63);
    expect(Object.entries(now).flatMap(([at, r]) => r.misses.slice(0, 5).map((m) => `${at}: ${m}`))).toEqual([]);
  });
});

// ── (i) THE LINK'S FORM ──────────────────────────────────────────────────────────────────────────────────────────────
/**
 * THE LINK'S FORM (E-28 point 6): every link the roll draws (a house's door, a tie's name, a mention in a card's line)
 * reads the look's constant as its own style. NAMED: the author's tools are mounted live as they are (E-70 point 7 (e)),
 * so a link inside the unaffiliated section keeps its live form.
 */
const LIVE_TOOLS = '[data-testid="dossier-unaffiliates"]';
const offForm = (c) => {
  const links = [...c.querySelectorAll('button[data-entity-type], button[aria-haspopup="dialog"]')].filter((b) => !b.closest(LIVE_TOOLS));
  return { links: links.length, off: links.filter((b) => b.style.color !== 'inherit' || b.style.fontWeight !== 'inherit' || !/--_hairline/.test(b.style.textDecorationColor || '')).map((b) => `${b.textContent}: ${b.style.color} ${b.style.fontWeight}`) };
};
describe('(i) THE LINK\'S FORM: every link the roll draws reads the look\'s link form', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    for (const t of FIXTURE_TOWNS) {
      const T = born(t.settType, t.seed);
      for (const p of await pagesOf(T, { vi, states: ['the owner\'s page', 'players at rest, stamped'] })) {
        if (p.face !== 'the owner\'s own dossier' && p.face !== 'link') continue;
        const view = await mount(page(PeopleRoll, p.record, p.props, hostOf(p.props).host), p.record, p.props, p.voices, { town: p.players ? null : structuredClone(T) });
        await openEverything(view.container);
        const open = offForm(view.container);
        await typeSearch(view.container, 'a');
        const typed = offForm(view.container);
        now[`${t.seed} / ${p.state}`] = { links: open.links + typed.links, off: [...open.off, ...typed.off] };
        unmount();
      }
    }
  }, 600000);
  test('each link in the colour and weight of its words, with the hairline underline', () => {
    expect(now['look-city / the owner\'s page'].links, 'NON-VACUITY: the city\'s doors and ties draw links').toBeGreaterThan(100);
    expect(Object.entries(now).flatMap(([at, r]) => r.off.slice(0, 3).map((x) => `${at}: ${x} (${r.off.length} in all)`))).toEqual([]);
  });
});

// ── (j) A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE: A CARD'S PLACES ─────────────────────────────────
/**
 * (j) A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE (E-83 point 9 (c)), on a card's places, in every state of
 * the table: the app's own store moves no word of the roll; a place's name is the one the page's maker hands the roll with
 * the record, on the owner's page alone; a place no name is handed for reads "another settlement"; a place's id never
 * prints. Its town: the thorp with two people away at one place.
 */
const PLACE_ID = 'look-people-place';
const PLACE_UNNAMED = 'another settlement';
const PLACE_IN_STORE = 'Elder Ford';
const PLACE_HANDED = 'Wester Lea';
const awayTown = () => {
  const T = born('thorp', 'look-thorp');
  T.npcs = [...T.npcs,
    person(T, { id: 'npc_place_a', name: 'Bryn Holt', whereabouts: { state: 'hostage', placeId: PLACE_ID } }),
    person(T, { id: 'npc_place_b', name: 'Cora Fenn', whereabouts: { state: 'traveling', placeId: PLACE_ID, purposeKind: 'trade' } })];
  return T;
};
describe('(j) A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE: a card\'s places, in every state of the table', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    const T = awayTown();
    const inStore = [{ id: PLACE_ID, name: PLACE_IN_STORE, settlement: { name: PLACE_IN_STORE } }];
    const read = async (p, saves, placeNames) => {
      const view = await mount(page(PeopleRoll, p.record, p.props, { ...hostOf(p.props).host, ...(placeNames ? { placeNames } : {}) }),
        p.record, p.props, p.voices, { town: p.players ? null : structuredClone(T), saves });
      await openEverything(view.container);
      const out = { all: chars(view.container, false), text: view.container.textContent };
      unmount();
      return out;
    };
    for (const p of await pagesOf(T, { vi })) {
      const bare = await read(p, []);
      const stored = await read(p, inStore);
      const handed = await read(p, inStore, { [PLACE_ID]: PLACE_HANDED });
      now[`${p.state} / ${p.face}`] = { players: p.players, bare, stored, handed };
    }
  }, 3600000);
  test('the store moves no word; a place is named by the page\'s maker on the owner\'s page alone, else "another settlement"; no id prints', () => {
    const faults = [];
    for (const [at, r] of Object.entries(now)) {
      for (const d of differ(r.bare.all, r.stored.all)) faults.push(`${at}: the app's store moves the roll: ${d}`);
      for (const [k, side] of [['bare', r.bare], ['stored', r.stored], ['handed', r.handed]]) if (side.text.includes(PLACE_ID)) faults.push(`${at}: ${k}: a place's id prints`);
      if (r.players) for (const d of differ(r.stored.all, r.handed.all)) faults.push(`${at}: a name handed reaches a reader's page: ${d}`);
    }
    expect(faults).toEqual([]);
    // NON-VACUITY, and the control: the owner's page prints the plain word with no name handed and the maker's name when handed
    const owner = now['the owner\'s page / the owner\'s own dossier'];
    expect(owner.bare.text, 'NON-VACUITY: the owner\'s page prints a held person').toContain('Held in');
    expect(owner.bare.text).toContain(`Held in ${PLACE_UNNAMED}.`);
    expect(owner.handed.text, 'the control: the name the page\'s maker hands').toContain(`Held in ${PLACE_HANDED}.`);
    expect(owner.handed.text).toContain(`On the road to ${PLACE_HANDED}, on trade business.`);
    expect(Object.entries(now).filter(([, r]) => r.players && r.bare.text.includes('Held in')).length, 'NON-VACUITY: a reader\'s page prints a held person').toBeGreaterThan(0);
  });
});

// ── (k) A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE: A CARD'S QUOTE ──────────────────────────────────
/**
 * (k) A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE (E-83 point 9 (c)), on a card's quote: the page is handed a
 * record that is not the one the voices' provider holds (another key, other tempers); each card's quote is the one the
 * page's own record draws.
 */
describe('(k) A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE: a card\'s quote', () => {
  const now = {};
  beforeAll(async () => {
    await ready();
    const T = born('city', 'look-city');
    const P = structuredClone(T);
    P.id = 'look-people-page';
    P._seed = 'look-people-page';
    for (const npc of P.npcs) npc.presentation = { ...(npc.presentation || {}), disposition: TEMPERS[(TEMPERS.indexOf(temperOf(npc)) + 1) % TEMPERS.length] };
    const props = { playerView: false, publicDossier: false };
    shim();
    useStore.setState({ settlement: structuredClone(T), editMode: false, campaigns: [], savedSettlements: [] });
    let view;
    await act(async () => {
      view = render(<VoicesAudience value={{ audience: 'owner', settlement: T, customTraditions: [] }}>
        <AsTheApp settlement={P} viewer={props}>{page(PeopleRoll, P, props, hostOf(props).host)}</AsTheApp>
      </VoicesAudience>);
    });
    const printed = Object.fromEntries([...view.container.querySelectorAll(`section.lk-entry${CARD}`)]
      .map((card) => [card.id, card.querySelector('[data-testid="card-voice"]')?.getAttribute('data-voice-line') || null]));
    unmount();
    const lineOf = (rec) => { const plan = voicePlanOf(rec, { audience: 'owner', customTraditions: [] }); return Object.fromEntries(rec.npcs.map((n) => [entityAnchor('npc', n), quoteFor(plan, 'person', personCardId(n))?.lineId || null])); };
    Object.assign(now, { printed, page: lineOf(P), provider: lineOf(T) });
  }, 600000);
  test('each card\'s quote is the one the page\'s own record draws', () => {
    const quoted = Object.values(now.page).filter(Boolean).length;
    expect(quoted, 'NON-VACUITY: the page\'s record draws quotes').toBeGreaterThan(0);
    expect(Object.keys(now.page).filter((k) => now.page[k] !== now.provider[k]).length, 'NON-VACUITY: the two records draw other quotes').toBeGreaterThan(0);
    expect(now.printed).toEqual(now.page);
  });
});
