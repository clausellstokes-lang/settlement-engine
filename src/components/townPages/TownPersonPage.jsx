import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Button from '../primitives/Button.jsx';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { beginTownEdit, applyTownEditChange, cancelTownEdit, stepBackTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { holdsCustomContent } from '../../domain/townEdit/houseWorking.js';
import { galleryMemberKey } from '../../domain/display/publicSafe.js';
import { cardPartAddress } from '../../domain/editKit/partFields.js';
import { institutionDisplayNameShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { personOf } from '../new/tabs/peopleView.js';
import { cardFirstOfWeights } from '../../domain/display/cardStandingRead.js';
import { powerNameWithArticle } from '../../data/people/powerSentenceName.js';
import { orderByName, orderByGroup } from '../../design/organic/lookOrder.js';
import { printedGroupingOf } from '../../data/categoryVocabulary.js';
import { npcGoalShownOf } from '../../domain/display/npcInteriorityRead.js';
import { TOWN_PAGE_WORDS as W, refusalLine, personPartLine, newPersonLine, deleteQuestion, searchThisList } from '../../copy/townPages.js';
import { housesAndFabricOf } from '../new/tabs/institutionsView.js';
import { tokenCase } from '../../domain/display/labelCase.js';
import { isLiveInstitution } from '../../domain/institutions/institutionRoster.js';
import { faceOfInstitution } from '../../data/institutionalCatalog.js';
import DieMark from './DieMark.jsx';
import { takeSection } from './openAtSection.js';
import DeleteChoice from './DeleteChoice.jsx';
import NameChoice from './NameChoice.jsx';
import { dealAgain, handNow, keepHand } from './readyHand.js';
import { olderConstraintOf, saveOverOlderWords } from './olderWords.js';
import WhatChanges, { toldOf } from './WhatChanges.jsx';
import { tellTogether } from './useChosenSteps.js';
import { useLastPress } from './useLastPress.js';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import './townPages.css';

/**
 * townPages/TownPersonPage.jsx: A PERSON'S ONE PAGE (TOWN PAGES 4; the twenty-third chair's rulings of 10:56 and 11:03 UTC on
 * 2026-12-19, (B) and (C); the owner, 2026-12-18: "if they ar editing an NPC for example they have the options of choosing
 * temperament, goal, flaw, etc etc. that should all exist on that one page. But it would still be navigable if we add a
 * bookmark with sections to it."). Drawn by the adding pages' frame (TownAddingPage.jsx) in the tab's place: `person:<key>`
 * from the quill on a person's card, `person` from the plus on the NPCs page (a new person).
 *
 * ONE PAGE, SEVERAL STEPS, ONE SAVE: each pick or ask is its own step through the working copy's door (nothing is stepped back
 * before a pick here); "What changes" shows every step's change; Save writes them all; Cancel throws them all away. A NEW
 * PERSON is the same page, IN THE OWNER'S ORDER (TOWN SECOND 2, STEP 3; the owner's order of 03:18 UTC on 2026-12-20): the name,
 * typed or rolled by the die beside it; the affiliation, a pick alone, "Unaffiliated" first, then the town's standing houses
 * grouped as the Institutions page groups them; the role, filtered to the house picked (its own face; every role unaffiliated)
 * and further as one types, or typed; then the add, its first step, and the traits after it. A role a person already holds is
 * offered as any other: the door takes a second holder (measured: no refusal for it), and the page never refuses what the door
 * allows. The sections, by name only, are the bookmark's links: Name, Temperament, Goal, Secret, How they deal, Hook, Tie,
 * Standing, Title (the last two read-only: the engine's working; these three only where there is something to say under them, row 435); a new person's Affiliation and Role join them; where the
 * person holds a constraint, its section stands before the last, a part as the hook is (REMOVING 1, (z); the owner's word of 2026-12-18, all
 * of an NPC on the one page): the words written beside the record before are what its line opens with (olderWords.js). LAST, "Delete" (REMOVING 1, (l); the owner's words of about 07:56 UTC on 2026-12-22): at "Yes" the page's one step is the
 * person's removal, its other steps left out, and "No" brings them back; Save deletes. The looks, the tell and the speech are never offered. Codes are never printed (copy/townPages.js).
 */

const get = () => useStore.getState();
const set = (fn) => useStore.setState(fn);
const cap = (w) => String(w || '').charAt(0).toUpperCase() + String(w || '').slice(1);
/** A role of the simulator's ("the miller") as a maker reads it ("Miller"). @param {string} role */
const roleWords = (role) => cap(String(role || '').replace(/^the\s+/i, ''));

/** The button's own look cleared, so the page's sheet draws an option as a row (as the kit's marks clear it, AddMark.jsx). */
/** An option is the house's own pick (no class of its own, so the shared Button draws the chosen black blot and the grey of a
 * set under the pointer, styles/blot.css); its words wrap and stand at the left as a row's. */
const AS_ROW = Object.freeze({ whiteSpace: 'normal', textAlign: 'left', justifyContent: 'flex-start', height: 'auto', lineHeight: 1.4 });

/** "None" for a tie, as the door takes it (townEdit/personAttribute.js :: NO_TIE; that module loads lazily, with the listers). */
const NO_TIE = 'none';
/** The choice of none, first in its list: a tie to nobody, no house. */
const NOBODY = Object.freeze({ key: NO_TIE, name: W.none });
const UNAFFILIATED = Object.freeze({ key: '', name: W.unaffiliated });
/** The parts a page lists, each a key, the attribute, its part. */
const PARTS = Object.freeze([
  ['name', 'name', null], ['temperament', 'temperament', 'temperament'], ['flaw', 'temperament', 'flaw'],
  ['goal-short', 'goal', 'short'], ['goal-long', 'goal', 'long'], ['secret', 'secret', null],
  ['presentation', 'presentation', null], ['hook', 'hook', null], ['tie', 'tie', null], ['constraint', 'constraint', null],
]);
/** The parts whose ready options are sentences, dealt six at a time; and the single words, all seen at once (REMOVING 1, (w) and (x)). */
const DEALT = new Set(['goal-short', 'goal-long', 'secret', 'presentation', 'hook', 'constraint']);
const SINGLE_WORDS = new Set(['temperament', 'flaw']);
/** The person with one part empty; null for a part whose lister leaves nothing out, or that the page asks in another way. @param {any} card @param {string} key */
function emptied(card, key) {
  const without = (/** @type {any} */ from, /** @type {string} */ k) => { const { [k]: _gone, ...rest } = from || {}; return rest; };
  switch (key) {
    case 'temperament': return { ...card, personality: without(card.personality, 'dominant') };
    case 'flaw': return { ...card, personality: without(card.personality, 'flaw') };
    case 'goal-short': case 'goal-long': { const part = key.slice('goal-'.length); return { ...card, goal: { ...without(card.goal, part), intent: without(card.goal?.intent, part) } }; }
    case 'secret': return without(card, 'secret');
    case 'presentation': return { ...card, presentation: without(card.presentation, 'impression') };
    case 'hook': return { ...card, plotHooks: ['', ...(Array.isArray(card.plotHooks) ? card.plotHooks.slice(1) : [])] };
    case 'constraint': return without(card, 'activeConstraint');
    default: return null;
  }
}
/** Each part's heading as "What changes" names it (a part's words are never printed there). */
const PART_HEAD = Object.freeze({ name: W.name, 'temperament:temperament': W.temperament, 'temperament:flaw': W.flaw, 'goal:short': W.goalShortPart,
  'goal:long': W.goalLongPart, secret: W.secretHead, presentation: W.dealing, hook: W.hook, tie: W.tie, constraint: W.constraint });
/** The secret line: drawn on the maker's own editing page alone; no reader's page and no preview draws a word of it; read by the
 * chair by message.
 * @param {any} c @returns {string} */
const secretWordsOf = (c) => (typeof c?.secret === 'string' ? c.secret : String(c?.secret?.what || ''));
/** THE GOAL'S TWO LINES (THE CHAIR's yes of 17:47 UTC on 2026-12-19): the person's present goal, read through the one door every
 * goal print site reads (npcInteriorityRead.js :: npcGoalShownOf); a half the crossed pair's rule withholds starts empty. */
const GOAL_PART = Object.freeze({ 'goal-short': 'short', 'goal-long': 'long' });
/** THE MAKER'S OWN WORDS ((PT), the owner's word of about 17:39 UTC on 2026-12-19, the twenty-third chair's ruling): every part but
 * the tie is ONE LINE, on paper with no box; a pool option chosen is written into it and its words can be changed there. Each
 * part's key in the domain's bounds (addPerson.js :: TYPED_BOUNDS). */
const LINE_OF = Object.freeze({ temperament: 'temperament', flaw: 'flaw', 'goal-short': 'goal-short', 'goal-long': 'goal-long', secret: 'secret', presentation: 'presentation', hook: 'hook', constraint: 'constraint' });
/** The sections in the page's order: an id, the bookmark's words, the parts it holds and their sub-heads. */
const SECTIONS = Object.freeze([
  ['name', W.name, [['name', null]]],
  ['temperament', W.temperament, [['temperament', null], ['flaw', W.flaw]]],
  ['goal', W.goalHead, [['goal-short', W.goalShort], ['goal-long', W.goalLong]]],
  ['secret', W.secretHead, [['secret', null]]],
  ['presentation', W.dealing, [['presentation', null]]],
  ['hook', W.hook, [['hook', null]]],
  ['tie', W.tie, [['tie', null]]],
]);

/**
 * @param {{ kind: string, saveId: string | number, onClose: () => void,
 *   summarize: (step: { delta: any[], left: any[] }, before: any, after: any) => { added: string[], changed: string[], removed: string[], left: string[], warn: string[] } }} props
 */
export default function TownPersonPage({ kind, saveId, onClose, summarize }) {
  const row = useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || null);
  const held = useStore((s) => s[TOWN_EDIT_KEY] || null);
  const fresh = kind === 'person';
  const [personKey, setPersonKey] = useState(/** @type {string | null} */ (fresh ? null : String(kind).slice('person:'.length)));
  const [domain, setDomain] = useState(/** @type {null | { options: Function, roles: string[], nameMax: number, bound: (line: string, options?: unknown[]) => number, drawNew: (town: any, card: any, press: number, free: (name: string) => boolean) => string | null, drawName: (town: any, id: unknown, ask: number, shown: Set<string>) => string | null }} */ (null));
  const [openFault, setOpenFault] = useState(/** @type {null | string} */ (null));
  const [refused, setRefused] = useState(/** @type {null | { code: string, detail?: unknown }} */ (null));
  const [saveFault, setSaveFault] = useState(/** @type {null | string} */ (null));
  const [working, setWorking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const [asks, setAsks] = useState(/** @type {Record<string, number>} */ ({}));
  const [typed, setTyped] = useState('');
  const [role, setRole] = useState('');
  // each line's words while the maker changes them (absent: the line shows what stands)
  const [drafts, setDrafts] = useState(/** @type {Record<string, string>} */ ({}));
  // the six ready sentences that stand under a part's line, and what has been shown on this visit (readyHand.js)
  const [dealt, setDealt] = useState(/** @type {Record<string, import('./readyHand.js').Dealt>} */ ({}));
  const [institution, setInstitution] = useState('');
  const [nameAsks, setNameAsks] = useState(0);
  const closedRef = useRef(false);
  const shownNames = useRef(/** @type {Set<string>} */ (new Set()));

  const base = row && row.settlement && typeof row.settlement === 'object' ? row.settlement : null;
  const steps = useMemo(() => (held && Array.isArray(held.steps) ? held.steps : []), [held]);
  const count = steps.length;
  // THE TOWN AS THE STEPS LEAVE IT: the last step's, else the saved town
  const town = count ? steps[count - 1].town?.settlement || base : base;
  // "DELETE" AT "YES": the steps the page had before, and the town they made, which the page goes on showing; null at "No"
  const [aside, setAside] = useState(/** @type {null | { changes: Record<string, unknown>[], town: any }} */ (null));
  const shownTown = aside ? aside.town : town;
  const townName = town?.name || '';
  const custom = useMemo(() => (base ? holdsCustomContent(base) : false), [base]);
  const card = useMemo(() => (personKey == null ? null
    : (Array.isArray(shownTown?.npcs) ? shownTown.npcs : []).find((p) => p && galleryMemberKey(p) === personKey) || null), [shownTown, personKey]);

  // THE CONSTRAINT stands only where the saved person holds one. Until its line is changed here it shows what their card prints: the words the
  // maker wrote beside the record, where any stand
  const address = card ? cardPartAddress('npc', card) : null;
  const savedCard = useMemo(() => (personKey == null ? null : (Array.isArray(base?.npcs) ? base.npcs : []).find((p) => p && galleryMemberKey(p) === personKey) || null), [base, personKey]);
  const constrained = typeof savedCard?.activeConstraint === 'string' && !!savedCard.activeConstraint;
  const rewritten = (aside ? aside.changes : steps.map((s) => s.change)).some((/** @type {any} */ c) => c?.attribute === 'constraint');
  const older = useMemo(() => (constrained && !rewritten ? olderConstraintOf(row, address) : null), [constrained, rewritten, row, address]);

  // THE WORKING COPY: begun when the page opens, thrown away when it closes unless Save wrote it
  useEffect(() => {
    const begun = beginTownEdit(get, set, saveId);
    if (!begun.ok) Promise.resolve().then(() => setOpenFault(begun.code));
    return () => { if (!closedRef.current) cancelTownEdit(get, set); };
  }, [saveId]);
  // THE LISTERS, loaded with the page (the simulator's lazy payloads armed first, as the working copy arms them for the door)
  useEffect(() => {
    let live = true;
    import('../../domain/density/densityCreateBoundary.js')
      .then((boundary) => boundary.loadGenerationLawPayloads())
      .then(() => Promise.all([import('../../domain/townEdit/personAttribute.js'), import('../../domain/townEdit/addPerson.js'), import('../../domain/townEdit/typedWords.js')]))
      .then(([attributes, adding, words]) => { if (live) setDomain({ options: attributes.personAttributeOptions, roles: adding.addablePersonRoles(), nameMax: adding.TYPED_NAME_MAX, bound: adding.typedBound, drawNew: words.drawPoolName, drawName: attributes.drawNameOption }); })
      .catch(() => { if (live) setOpenFault('page_unavailable'); });
    return () => { live = false; };
  }, []);

  const lists = useMemo(() => {
    if (!domain || !card || card.id == null || !shownTown) return {};
    /** @type {Record<string, any>} */
    const out = {};
    for (const [key, attribute, part] of PARTS) {
      const listed = domain.options(shownTown, card.id, attribute, part ? { part } : {});
      if (!listed || !listed.ok) { out[key] = null; continue; }
      // THE ONE IN USE AMONG THE READY ONES: the lister leaves out what a person holds, so it is asked once more of the same person with this
      // one part empty; words it does not list then are the maker's own (or the engine's for this person alone) and stand on the line only
      const all = emptied(card, key) && listed.current ? domain.options({ ...shownTown, npcs: shownTown.npcs.map((p) => (p === card ? emptied(card, key) : p)) }, card.id, attribute, part ? { part } : {}) : listed;
      const mine = new Set([...listed.options, ...(all.ok && all.options.includes(listed.current) ? [listed.current] : [])]);
      const from = all.ok && mine.size > listed.options.length ? all : listed;
      const rowOf = new Map((from.rows || []).map((/** @type {any} */ r, /** @type {number} */ i) => [from.options[i], r]));
      let ready = from.options.filter((/** @type {string} */ o) => mine.has(o));
      let stands = key === 'constraint' && older !== null ? older : listed.current;
      if (key === 'presentation') {
        // HOW THEY DEAL (row 434): read by its line, pressed by its row's own key; one choice for one printed line, the one in use before the rest
        const lineOf = (/** @type {string} */ o) => String(rowOf.get(o)?.behaviour || '');
        const now = String(card.presentation?.behaviour || '');
        stands = lineOf(listed.current) === now ? listed.current : ready.find((/** @type {string} */ o) => lineOf(o) === now) ?? null;
        const all = ready;
        ready = all.filter((/** @type {string} */ o, /** @type {number} */ i) => lineOf(o) && (o === stands || (lineOf(o) !== now && all.findIndex((/** @type {string} */ x) => lineOf(x) === lineOf(o)) === i)));
      }
      out[key] = { ...listed, ready, inUse: ready.includes(stands) ? stands : null, rowOf };
    }
    return out;
  }, [domain, shownTown, card, older]);

  // OPENED AT A SECTION (QUILLS 1): the quill of a hook on Plot Hooks brings the page's Hook into view, once, when the page's parts stand
  const partsStand = Object.keys(lists).length > 0;
  useEffect(() => {
    const at = partsStand ? takeSection() : null;
    if (at) document.getElementById(`tp-person-${at}`)?.scrollIntoView?.({ block: 'start' });
  }, [partsStand]);

  const close = useCallback(() => { closedRef.current = true; cancelTownEdit(get, set); onClose(); }, [onClose]);
  // THE LEAVE GUARD: while a step is taken and not saved, the site's own navigation asks once
  const clearGuard = useRef(() => {});
  useEffect(() => {
    if (!count || working) return undefined;
    const clear = setLeaveGuard((go) => { setAsking(() => () => { closedRef.current = true; cancelTownEdit(get, set); go(); }); return false; });
    clearGuard.current = clear;
    return clear;
  }, [count, working]);

  // THE LAST PRESS HERE, NOT YET SAVED (UNDO 1): a line's words, a pick, a die, the add, "Delete"
  const { mark, settle, undo } = useLastPress({ get, set, working,
    now: useMemo(() => ({ personKey, typed, role, institution, dealt, asks, nameAsks, drafts, aside }), [personKey, typed, role, institution, dealt, asks, nameAsks, drafts, aside]),
    lay: (was) => { setPersonKey(was.personKey); setTyped(was.typed); setRole(was.role); setInstitution(was.institution); setDealt(was.dealt); setAsks(was.asks); setNameAsks(was.nameAsks); setDrafts(was.drafts); setAside(was.aside); setRefused(null); } });
  /** ONE STEP through the working copy; every step stands until Save or Cancel. `written` names the line whose words the step takes. */
  const step = async (change, written = undefined) => {
    if (working) return null;
    const letGo = mark(written);
    setWorking(true);
    setRefused(null);
    const result = await applyTownEditChange(get, set, change);
    setWorking(false);
    if (result.ok) settle(); else letGo();
    if (!result.ok) { setRefused({ code: result.code, detail: 'detail' in result ? result.detail : undefined }); return null; }
    return result;
  };
  /** "DELETE" CHOSEN OR LET GO: the page's steps give way to the one removal, and are laid again as they were. @param {boolean} yes */
  const onDelete = async (yes) => {
    if (working || yes === !!aside || !card) return;
    const letGo = mark();
    setWorking(true);
    setRefused(null);
    const back = aside ? aside.changes : steps.map((s) => s.change);
    const stand = aside ? aside.town : town;
    if (yes) setAside({ changes: back, town: stand });
    for (let n = 0; n < count; n += 1) stepBackTownEdit(get, set);
    const result = yes ? await applyTownEditChange(get, set, { kind: 'remove-person', id: String(card.id) }) : null;
    if (result && !result.ok) letGo();
    if (result && !result.ok) setRefused({ code: result.code, detail: 'detail' in result ? result.detail : undefined });
    if (!result?.ok) {
      for (const change of back) await applyTownEditChange(get, set, change);
      setAside(null);
    }
    setWorking(false);
  };
  const partOf = (key) => PARTS.find(([k]) => k === key);
  /** The six that stand go on standing when one of them, or the maker's own words, goes in. */
  const stay = (key) => { const l = lists[key]; if (l) setDealt((d) => ({ ...d, [key]: keepHand(handNow(l.ready, l.inUse, d[key]), d[key]) })); };
  /** A ready one goes in. The record's own line, under older words that stand over it, is no choice of the lister's: it goes in as it is written. */
  const choose = (key, attribute, part, value, written = undefined) => step({ kind: 'set-person-attribute', id: card.id, attribute, ...(part ? { part } : {}),
    ...(lists[key]?.current === value ? { typed: key === 'presentation' ? String(lists[key].rowOf.get(value)?.behaviour || '') : value } : { value }) }, written);
  const pick = (key, value, written = undefined) => {
    const [, attribute, part] = /** @type {any} */ (partOf(key));
    if (DEALT.has(key)) stay(key);
    return choose(key, attribute, part, value, written);
  };
  /** THE MAKER'S WORDS on a part's line: an option's own words are that option (the engine's), other words the maker's. */
  const write = (key, words) => {
    const [, attribute, part] = /** @type {any} */ (partOf(key));
    const listed = lists[key];
    const plain = String(words).trim().replace(/ {2,}/g, ' ');
    if (key === 'name') return step({ kind: 'set-person-attribute', id: card.id, attribute, value: words }, `line:${key}`);
    // how they deal is read by its line, and pressed by its row's own key (row 434)
    const asKey = key === 'presentation' ? listed?.rows?.find((/** @type {any} */ r) => r.behaviour === plain)?.impression : listed?.options.includes(plain) ? plain : undefined;
    if (plain && asKey !== undefined) return pick(key, asKey, `line:${key}`);
    if (DEALT.has(key)) stay(key);
    return step({ kind: 'set-person-attribute', id: card.id, attribute, ...(part ? { part } : {}), typed: words }, `line:${key}`);
  };
  const reroll = (key) => {
    const [, attribute, part] = /** @type {any} */ (partOf(key));
    if (DEALT.has(key)) {
      // a new one goes in, and five others stand with it: none that was shown, until all have been
      const next = lists[key] ? dealAgain(lists[key].ready, lists[key].inUse, dealt[key]) : null;
      if (!next) return null;
      setDealt((d) => ({ ...d, [key]: next.dealt }));
      setDrafts(({ [key]: _gone, ...rest }) => rest);
      return choose(key, attribute, part, next.value);
    }
    const n = asks[key] || 0;
    setAsks((a) => ({ ...a, [key]: n + 1 }));
    // THE NAME'S DIE draws one name and never one this opening has shown (the twenty-fifth chair, 23:04 UTC on 2026-12-21)
    if (key === 'name') {
      const name = domain?.drawName(town, card.id, n, shownNames.current) ?? null;
      if (!name) { setRefused({ code: 'no_option' }); return null; }
      shownNames.current.add(name);
      return step({ kind: 'set-person-attribute', id: card.id, attribute, value: name });
    }
    return step({ kind: 'set-person-attribute', id: card.id, attribute, ...(part ? { part } : {}), ask: n });
  };
  /** The role's line as the change carries it: a role of the simulator's (or the house's own face) by its words, else the maker's own words. */
  const roleChange = () => {
    const plain = role.trim().replace(/ {2,}/g, ' ');
    const known = [...(domain?.roles || []), ...(houseFace ? [houseFace] : [])].find((r) => r === plain || roleWords(r).toLowerCase() === plain.toLowerCase());
    return known ? { role: known } : { role, roleTyped: true };
  };
  /** THE NAME'S DIE (a new person): one name of the town's own maker, never one the town carries or this opening has shown. */
  const rollName = () => {
    if (!domain || !town) return;
    const carried = new Set((Array.isArray(town.npcs) ? town.npcs : []).map((p) => p && p.name).filter(Boolean));
    const name = domain.drawNew(town, {}, nameAsks, (n) => !carried.has(n) && !shownNames.current.has(n));
    setNameAsks(nameAsks + 1);
    if (!name) { setRefused({ code: 'no_option' }); return; }
    setRefused(null);
    shownNames.current.add(name);
    mark();
    setTyped(name);
  };
  const add = async () => {
    const name = typed.trim();
    const result = await step({ kind: 'add-person', ...roleChange(), institution: institution || null, ...(name ? { name } : {}) });
    if (!result) return;
    const added = result.delta.find((line) => line.op === 'add' && line.thing?.kind === 'person');
    const now = get()[TOWN_EDIT_KEY];
    const people = now?.steps?.length ? now.steps[now.steps.length - 1].town?.settlement?.npcs : null;
    const person = (Array.isArray(people) ? people : []).find((p) => p && added && String(p.id) === String(added.thing.id));
    if (person) { setPersonKey(galleryMemberKey(person)); setTyped(''); }
  };

  const onSave = async () => {
    if (working || !count) return;
    setWorking(true);
    setSaving(true);
    setSaveFault(null);
    const result = await saveOverOlderWords(get, set, rewritten ? address : null);
    setWorking(false);
    setSaving(false);
    if (!result.ok) { setSaveFault(result.code); return; }
    clearGuard.current();
    closedRef.current = true;
    onClose();
  };
  const onCancel = () => { if (count) setAsking(() => close); else close(); };

  const blocked = openFault || (custom ? 'custom_content_held' : null) || (!fresh && base && !card ? 'unknown_person' : null);
  // THE PAGE'S ACTIONS ARE THE BOOKMARK'S: "Save", then "Cancel", as on every adding page
  const saveOff = working || !count || !!blocked;
  // a page the door refuses lists Cancel alone: the bookmark lists only what works on its page (the twenty-third chair, 12:31 UTC)
  // "LEAVE THIS EDIT?" ASKED IN PLACE (POP-UPS 9, unit (d); as the editing page asks it, Q15): the bookmark's Cancel line becomes
  // the question, its words and both answers letter for letter; where no bookmark stands, the page asks it at its foot.
  const ask = asking ? {
    key: 'town-leave', tone: 'warning', title: W.leaveTitle, body: W.leaveBody, cancelLabel: W.keep, confirmLabel: W.discard,
    onCancel: () => setAsking(null),
    onConfirm: () => { const go = asking; setAsking(null); clearGuard.current(); go?.(); },
  } : null;
  const acts = useMemo(() => [
    ...(blocked ? [] : [{ id: 'town-page-save', words: saving ? W.saving : W.save, onAction: onSave, disabled: saveOff }]),
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: working, ask },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [asking, saving, saveOff, working, count, held, blocked]);
  const inRail = useHandRailActions(acts, blocked ? null : undo);

  // "WHAT CHANGES" (the twenty-third chair, 12:11 UTC, (4)): a new person by name and role, each step by the person's name and the
  // part's heading, never a part's words; the rest of the change (ties, what is left as it was) as every adding page prints it
  const shown = useMemo(() => {
    if (!count || aside) return null;
    const all = summarize({ delta: steps.flatMap((s) => s.delta || []), left: steps.flatMap((s) => s.left || []) }, base, town);
    const people = Array.isArray(town?.npcs) ? town.npcs : [];
    const named = (id) => people.find((p) => p && String(p.id) === String(id))?.name || '';
    const added = [];
    const changed = [];
    const newNames = new Set();
    for (const s of steps) {
      const c = s.change || {};
      if (c.kind === 'add-person') {
        const line = (s.delta || []).find((d) => d.op === 'add' && d.thing?.kind === 'person');
        const name = line ? named(line.thing.id) : '';
        if (name) { newNames.add(name); added.push(newPersonLine(name, c.roleTyped ? String(c.role || '').trim() : roleWords(String(c.role || '')))); }
      } else if (c.kind === 'set-person-attribute') {
        const head = PART_HEAD[c.part ? `${c.attribute}:${c.part}` : c.attribute] || PART_HEAD[c.attribute];
        const line = head ? personPartLine(named(c.id), head) : null;
        if (line && !changed.includes(line)) changed.push(line);
      }
    }
    const machinery = new Set(['NPCs', ...people.map((p) => p?.name).filter(Boolean)]);
    // each part A to Z as printed, the page's own lines among the rest (LISTS 1, row 8)
    return { ...all, added: orderByName([...added, ...all.added.filter((w) => !newNames.has(w) && !machinery.has(w))], (w) => w),
      changed: orderByName([...changed, ...all.changed.filter((w) => !machinery.has(w))], (w) => w) };
  }, [count, steps, base, town, summarize, aside]);
  const deleted = useMemo(() => (aside && count ? toldOf(tellTogether(/** @type {any} */ (steps)), (l) => l.op === 'remove' && l.thing?.kind === 'person' && String(l.thing.id) === String(card?.id), base, town, summarize) : null),
    [aside, count, steps, base, town, summarize, card]);
  const heading = fresh ? W.addPerson : (card?.name || '');
  const nameOf = (id) => (Array.isArray(shownTown?.npcs) ? shownTown.npcs : []).find((p) => p && String(p.id) === String(id))?.name || '';
  const instName = (name) => institutionDisplayNameShownIn(String(name || ''), town) || String(name || '');
  // ALONE ON THIS PAGE the line says whom the person leads (row 436); the title as the person's own card prints it: a ruler by the ruler's
  // title, anyone else by their role; each begins with a capital
  const engine = useMemo(() => {
    if (!card || !shownTown) return null;
    const own = personOf(card, { page: shownTown, town: shownTown, reader: false, placeNames: null, canAuthorNpc: false, editMode: false });
    const standing = orderByName(cardFirstOfWeights(card, shownTown), (p) => p.power)
      .map((p) => cap(`first of ${powerNameWithArticle(p.power)}${p.weightHere ? `, ${p.weightHere}` : ''}`)).join('; ');
    return { standing, title: cap(own.titled || own.nativeRole || (typeof card.title === 'string' ? card.title : '')) };
  }, [card, shownTown]);
  const off = working || !!aside; // while "Delete" stands at "Yes" the rest of the page rests

  /** A part's line: on paper, no box; named by its heading; Enter or leaving it writes its words. */
  const line = (key, labelId, standing, bound) => {
    const draft = drafts[key];
    const commit = async () => {
      if (draft === undefined) { settle(); return; }
      if (draft.trim().replace(/ {2,}/g, ' ') === standing) { setDrafts(({ [key]: _gone, ...rest }) => rest); return; }
      const result = await write(key, draft);
      if (result) setDrafts(({ [key]: _gone, ...rest }) => rest);
    };
    return (
      <textarea className="tp-line-edit" rows={1} value={draft ?? standing} maxLength={bound} aria-labelledby={labelId} disabled={off}
        onChange={(e) => { const v = e.target.value.replace(/[\r\n]+/g, ' '); mark(`line:${key}`); setDrafts((d) => ({ ...d, [key]: v })); }}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }}
        onBlur={commit} />
    );
  };
  /** One part: its line (the tie: who stands now) with its die in the same row, then each option to pick. */
  const roll = (key, sub, labelId) => {
    const listed = lists[key];
    const words = (option) => (key === 'tie' ? nameOf(option) : key === 'presentation' ? String(listed?.rowOf.get(option)?.behaviour || '') : option);
    // what stands now: the goal through the one door, the secret on the maker's page alone, the rest as the lister reads it
    const goalPart = GOAL_PART[/** @type {keyof typeof GOAL_PART} */ (key)];
    const shown = goalPart ? (listed && card ? String(npcGoalShownOf(shownTown, card).goal?.[goalPart] || '') || null : null)
      : key === 'secret' ? (listed && card ? secretWordsOf(card) || null : null)
      : key === 'constraint' && older !== null ? older || null
      : key === 'presentation' ? (listed && card ? String(card.presentation?.behaviour || '') || null : null)
      : listed ? listed.current : null;
    const standing = shown ? String(key === 'tie' ? words(shown) : shown) : '';
    // A TO Z BY THE LINE PRINTED (LISTS 1, rows 16 to 18), the chosen one in its place with its mark. The drawn copy alone is sorted: the
    // lister's own order is the die's, and the note under a line is found by its option, never by its place. The free names are the die's
    // alone and no list of them is drawn, so they are not sorted at each letter
    const options = !listed ? [] : key === 'name' ? listed.ready : orderByName(DEALT.has(key) ? handNow(listed.ready, listed.inUse, dealt[key]) : listed.ready, words);
    // whom a tie stands with now, whom the lister leaves out, stands among the rest
    const withWhom = key === 'tie' ? orderByName([...new Set([...(shown ? [String(shown)] : []), ...options])], words) : [];
    const ownId = sub ? `tp-part-${key}` : labelId;
    const bound = key === 'name' ? domain?.nameMax : domain?.bound(LINE_OF[key], key === 'presentation' ? (listed?.rows || []).map((/** @type {any} */ r) => r.behaviour) : listed ? listed.options : []);
    // the chosen blot: the option the line holds, its words unchanged
    const chosen = (option) => key === 'tie' ? !!shown && option === shown : drafts[key] === undefined && !!shown && words(option) === shown;
    return (
      <div key={key} className="tp-part" data-town-part={key}>
        {sub && <p className="tp-changes__label" id={ownId}>{sub}</p>}
        {/* THE DIE IN THE PART'S OWN ROW (TOWN SECOND 2, STEP 4; the owner's order of 03:29 UTC on 2026-12-20): in place of the button
            "Reroll" under the part; spoken "Regenerate" and the part's heading; a press asks the part again, as the button did */}
        <div className="tp-namerow">
          {key === 'tie' ? (standing && <p className="tp-name tp-current">{standing}</p>) : line(key, ownId, standing, bound)}
          {listed && (key === 'name' || options.length > 0) && (
            <DieMark label={`${W.regenerate} ${String(PART_HEAD[partOf(key)[2] ? `${partOf(key)[1]}:${partOf(key)[2]}` : partOf(key)[1]] || '').toLowerCase()}`}
              onPress={() => reroll(key)} disabled={off} />
          )}
        </div>
        {/* A TIE: the people's names to press, "None" first (REMOVING 1, (n) and (v)): the person's own tie goes and nothing takes its place. Whom
            it stands with now, whom the lister leaves out, stands among them on the black blot */}
        {key === 'tie' && (options.length > 0 || listed?.none) && (
          <NameChoice first={listed?.none ? NOBODY : null} groups={[{ names: withWhom.map((option) => ({ key: option, name: String(words(option)) })) }]} chosen={shown ? String(shown) : listed?.none ? NO_TIE : null}
            onChoose={(option) => pick('tie', option)} labelledBy={labelId} find={W.findPerson} example={searchThisList(String(words(withWhom[0] ?? '')))} disabled={off} />
        )}
        {/* SINGLE WORDS: names to press, the whole list seen at a glance, so with no search field (REMOVING 1, (w)) */}
        {SINGLE_WORDS.has(key) && options.length > 0 && (
          <NameChoice groups={[{ names: options.map((option) => ({ key: option, name: option })) }]} chosen={options.find(chosen) ?? null} onChoose={(option) => pick(key, option)} labelledBy={ownId} disabled={off} />
        )}
        {DEALT.has(key) && options.length > 0 && (
          <ul className="tp-roll" data-blot-set="">
            {options.map((option) => {
              const r = listed?.rowOf.get(option) ?? null;
              return (
                <li key={option} className="tp-item" data-town-choice={option}>
                  <Button variant="secondary" size="sm" style={AS_ROW} aria-pressed={chosen(option)} disabled={off} onClick={() => { if (words(option) !== shown) pick(key, option); else setDrafts(({ [key]: _gone, ...rest }) => rest); }}>{words(option)}</Button>
                  {key === 'secret' && r?.stakes && <p className="tp-note">{r.stakes}</p>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  };
  const section = (id, words, body) => (
    <section key={id} id={`tp-person-${id}`} data-lk-mark={words} className="tp-class">
      <h3 className="tp-class__head" id={`tp-person-${id}-head`}>{words}</h3>
      {body}
    </section>
  );
  // THE AFFILIATION'S PICK: the town's standing houses, grouped as the Institutions page groups them, each group once
  // though the fabric of the place holds it too, the groups and the houses A to Z (LISTS 1, row 14); "Unaffiliated" first
  const houseGroups = useMemo(() => {
    if (!base) return [];
    const { houses, fabric } = housesAndFabricOf(base, 'owner');
    const standing = [...houses, ...fabric].filter((entry) => entry?.inst?.name && isLiveInstitution(entry.inst));
    return orderByGroup(standing, {
      nameOf: (entry) => entry.label || institutionDisplayNameShownIn(String(entry.inst.name), base),
      groupOf: (entry) => (entry.category ? printedGroupingOf(tokenCase(entry.category)) : ''),
    }).map(({ label, members }) => ({ word: label, names: members.map((entry) => ({ key: String(entry.inst.name), name: String(entry.label || institutionDisplayNameShownIn(String(entry.inst.name), base)) })) }));
  }, [base]);
  // THE ROLE, FILTERED TO THE HOUSE PICKED: the house's own face where the catalogue gives it one; unaffiliated, every role
  const house = institution && base ? (Array.isArray(base.institutions) ? base.institutions : []).find((i) => i && i.name === institution) || null : null;
  const houseFace = house ? faceOfInstitution(house) : null;
  // A to Z as printed (row 15); the pool it is drawn from stays. The line over the names is the maker's own words, and hides none of them
  const roleOptions = useMemo(() => (houseFace ? [houseFace] : orderByName(domain?.roles || [], roleWords)), [houseFace, domain]);
  const roleGroups = useMemo(() => [{ names: roleOptions.map((r) => ({ key: r, name: roleWords(r) })) }], [roleOptions]);

  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={heading || W.addPerson} data-town-page={fresh ? 'new-person' : 'person'}>
      <div className="ek-page__top">
        <h2 className="ek-page__heading">{heading}</h2>
        {fresh && !blocked && <p className="tp-lead" data-town-stays="">{W.changeStays}</p>}
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, townName)}</p>}
      </div>
      {blocked ? (
        <p className="tp-line" role="status">{refusalLine(blocked, townName)}</p>
      ) : (
        <div className="tp-body">
          <div className="tp-list">
            {/* A NEW PERSON IN THE OWNER'S ORDER (TOWN SECOND 2, STEP 3): the name with its die, the affiliation, the role, then Add */}
            {fresh && !card && section('name', W.name, (
              <div className="tp-part tp-namerow" data-town-part="name">
                <textarea className="tp-line-edit" rows={1} value={typed} maxLength={domain?.nameMax} aria-labelledby="tp-person-name-head" disabled={working}
                  onBlur={settle} onChange={(e) => { mark('new-name'); setTyped(e.target.value.replace(/[\r\n]+/g, ' ')); }} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} />
                <DieMark label={W.regenerateName} onPress={rollName} disabled={working || !domain} />
              </div>
            ))}
            {card && SECTIONS.filter(([id]) => id === 'name').map(([id, words, parts]) => section(id, words, parts.map(([key, sub]) => roll(key, sub, `tp-person-${id}-head`))))}
            {fresh && section('affiliation', W.affiliation, card ? <p className="tp-name tp-current">{institution ? instName(institution) : W.unaffiliated}</p> : (
              <NameChoice first={UNAFFILIATED} groups={houseGroups} chosen={institution} onChoose={(name) => { mark(); setInstitution(name); setRole(''); }}
                labelledBy="tp-person-affiliation-head" find={W.findInstitution} example={W.searchInstitutions} disabled={working} />
            ))}
            {fresh && section('role', W.role, card ? <p className="tp-name tp-current">{[...(domain?.roles || []), ...(houseFace ? [houseFace] : [])].includes(String(card.role)) ? roleWords(String(card.role)) : String(card.role || '')}</p> : (
              <>
                <div className="tp-part" data-town-part="role">
                  <textarea className="tp-line-edit" rows={1} value={role} placeholder={W.choosePlaceholder} maxLength={domain?.bound('role', domain?.roles.map(roleWords))} aria-labelledby="tp-person-role-head" disabled={working || !domain}
                    onBlur={settle} onChange={(e) => { mark('new-role'); setRole(e.target.value.replace(/[\r\n]+/g, ' ')); }} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} />
                  <NameChoice key={institution} groups={roleGroups} chosen={roleOptions.find((r) => roleWords(r) === role) ?? null} onChoose={(r) => { mark(); setRole(roleWords(r)); }}
                    labelledBy="tp-person-role-head" find={W.findRole} example={W.searchRoles} disabled={working} />
                </div>
                <p className="tp-act"><Button variant="secondary" size="sm" disabled={working || !role.trim() || !domain} onClick={add}>{W.add}</Button></p>
              </>
            ))}
            {card && SECTIONS.filter(([id]) => id !== 'name' && (id !== 'tie' || lists.tie?.current || lists.tie?.options?.length)).map(([id, words, parts]) => section(id, words, parts.map(([key, sub]) => roll(key, sub, `tp-person-${id}-head`))))}
            {card && engine?.standing && section('standing', W.standing, <p className="tp-current">{engine.standing}</p>)}
            {card && engine?.title && section('title', W.title, <p className="tp-current">{engine.title}</p>)}
            {card && constrained && section('constraint', W.constraint, roll('constraint', null, 'tp-person-constraint-head'))}
            {card && !fresh && section('delete', W.deleteHead, <DeleteChoice question={deleteQuestion(String(card.name || ''))} yes={!!aside} disabled={working} onChoose={onDelete} />)}
          </div>
          <aside className="tp-pick" aria-live="polite">
            {refused && <p className="tp-line" role="status" data-town-refusal={refused.code}>{refusalLine(refused.code, townName, refused.detail)}</p>}
            {deleted && <><p className="tp-changes__head">{W.changes}</p><WhatChanges told={deleted} /></>}
            {shown && (
              <div className="tp-changes">
                {shown.warn.length > 0 && <div className="tp-warn" role="note" data-town-warn="">{shown.warn.map((w) => <p key={w} className="tp-warning">{w}</p>)}</div>}
                <p className="tp-changes__head">{W.changes}</p>
                {[[W.added, shown.added], [W.changed, shown.changed], [W.removed, shown.removed], [W.leftAsItWas, shown.left]].filter(([, list]) => list.length).map(([label, list]) => (
                  <div key={label} className="tp-changes__part">
                    <p className="tp-changes__label">{label}</p>
                    <ul className="tp-changes__list">{list.map((w) => <li key={w}>{w}</li>)}</ul>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}
      {ask && !inRail && (() => { const { key, ...q } = ask; return <InPlaceQuestion key={key} {...q} />; })()}
    </Surface>
  );
}
