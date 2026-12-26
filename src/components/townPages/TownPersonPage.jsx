import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'; import { townPageCode } from '../../lib/usageReasons.js'; import { usedTool } from '../../lib/usage.js';
import Button from '../primitives/Button.jsx';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { askTownEditChange, beginTownEdit, applyTownEditChange, cancelTownEdit, layBackTownEdit, stepBackTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { tellBroken } from '../../lib/brokenDossier.js';
import { holdsCustomContent } from '../../domain/townEdit/houseWorking.js';
import { galleryMemberKey } from '../../domain/display/publicSafe.js';
import { cardPartAddress } from '../../domain/editKit/partFields.js';
import { institutionDisplayNameShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { npcGoalShownOf } from '../../domain/display/npcInteriorityRead.js'; import { dealingShown } from '../../domain/display/dealingShown.js';
import { curly, withStop } from '../../domain/display/townText.js';
import { TOWN_PAGE_WORDS as W, refusalLine, deleteQuestion, deletedOnSaveLine } from '../../copy/townPages.js';
import { housesAndFabricOf } from '../new/tabs/institutionsView.js';
import { isLiveInstitution } from '../../domain/institutions/institutionRoster.js';
import { faceOfInstitution, FACE_SEAT } from '../../data/institutionalCatalog.js';
import DieMark from './DieMark.jsx';
import { takeSection } from './openAtSection.js';
import DeleteChoice from './DeleteChoice.jsx';
import SaveLine, { RowLines } from './SaveLine.jsx';
import NameField from './NameField.jsx';
import TraitField from './TraitField.jsx';
import ReadyTexts from '../editKit/ReadyTexts.jsx'; import { useSuggestionTally } from '../editKit/useSuggestionTally.js'; import { asCode } from '../../lib/suggestionTally.js';
import { useHashNames, HashHint } from '../editKit/useHashNames.jsx';
import { handNow, handOfWords, keepHand, listedAlike, otherHand, otherWords } from './readyHand.js';
import { olderConstraintOf, saveOverOlderWords } from './olderWords.js';
import WhatChanges, { anyDrawn } from './WhatChanges.jsx';
import { toldWhole } from './toldWhole.js';
import { nameTold, personLine, personSaid } from './nameTold.js';
import { Told } from './AddingNames.jsx';
import { useTeller } from './useTeller.js';
import { useForetold } from './useForetold.js';
import { tellTogether } from './useChosenSteps.js';
import { traitLine } from '../../data/people/traitWords.js';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import './townPages.css';
import { withPeopleShown } from '../../domain/people/linesThatFit.js'; // as every page prints the people and their ties

/**
 * townPages/TownPersonPage.jsx: A PERSON'S ONE PAGE (TOWN PAGES 4; the twenty-third chair's rulings of 10:56 and 11:03 UTC on
 * 2026-12-19, (B) and (C); the owner, 2026-12-18: "if they ar editing an NPC for example they have the options of choosing
 * temperament, goal, flaw, etc etc. that should all exist on that one page. But it would still be navigable if we add a
 * bookmark with sections to it."). Drawn by the adding pages' frame (TownAddingPage.jsx) in the tab's place: `person:<key>`
 * from the quill on a person's card, `person` from the plus on the NPCs page (a new person).
 *
 * ONE PAGE, SEVERAL STEPS, ONE SAVE: each pick and each line written is its own step through the working copy's door; "What changes" shows
 * every step's change; Save writes them all, a line still being written with them; Cancel throws them all away.
 *
 * ONE SHEET OF LINES (the owner's words of 2026-12-22, about 13:58, 14:20 and 16:00 UTC: "just five below drawn from all available pools", "to
 * replace all the long list ... in every edit mode", "one central ready text that changes when clicked into one of those fields"): each part is one
 * line, its name at the left. In a sentence "#" and a letter find a name (editKit/useHashNames.jsx); a temperament and a flaw, several of each
 * (TraitField.jsx), a role, an institution and whom a tie joins are found by typing (NameField.jsx), and no list of them stands on the page. Right under the line one is in stand
 * up to five READY TEXTS of it, the die beside them for five others (readyHand.js); the one list goes with the line, and the line one comes to keeps
 * its place on the screen while it does. The name alone keeps a die in its own row (the owner's order of 03:29 UTC on 2026-12-20). What the engine
 * works out (the title, whom the NPC leads) stands under the NPC's name at the head of the page, since nothing there is written by hand.
 *
 * A NEW PERSON is the same page, IN THE OWNER'S ORDER (TOWN SECOND 2, STEP 3; the owner's order of 03:18 UTC on 2026-12-20): the name,
 * typed or rolled; the affiliation, empty for none; the role, the house's own face where a house is picked, or the maker's own words; then the
 * add, its first step, and the sheet after it. A role a person already holds is offered as any other: the door takes a second holder (measured:
 * no refusal for it), and the page never refuses what the door allows. Standing and Title are read-only, the engine's working, and stand only
 * where there is something to say (row 435). A CONSTRAINT stands where the person holds one (REMOVING 1, (z)): the words written beside the
 * record before are what its line opens with (olderWords.js). LAST, "Delete" (REMOVING 1, (l); the owner's words of about 07:56 UTC on 2026-12-22):
 * at "Yes" the page's one step is the person's removal, its other steps left out, and "No" brings them back; Save deletes. The looks, the tell
 * and the speech are never offered. Codes are never printed (copy/townPages.js).
 */

const get = () => useStore.getState();
const set = (fn) => useStore.setState(fn);
const cap = (w) => String(w || '').charAt(0).toUpperCase() + String(w || '').slice(1);
/** A role of the simulator's ("the miller") as a maker reads it ("Miller"). @param {string} role */
const roleWords = (role) => cap(String(role || '').replace(/^the\s+/i, ''));

/** The title a house names its first person by, or null: a house with none, and the seat's own building, whose face is a marker and no title. @param {any} inst */
const titleOf = (inst) => { const face = faceOfInstitution(inst); return face && face !== FACE_SEAT ? face : null; };

/** "None" for a tie, as the door takes it (townEdit/personAttribute.js :: NO_TIE; that module loads lazily, with the listers). */
const NO_TIE = 'none';
/** The parts a page lists, each a key, the attribute, its part. */
const PARTS = Object.freeze([
  ['name', 'name', null], ['temperament', 'temperament', 'temperament'], ['flaw', 'temperament', 'flaw'],
  ['goal-short', 'goal', 'short'], ['goal-long', 'goal', 'long'], ['secret', 'secret', null],
  ['presentation', 'presentation', null], ['hook', 'hook', null], ['tie', 'tie', null], ['constraint', 'constraint', null],
]);
/** The parts made of single words, several on a line (TRAIT CHOICES; the owner's words of 2026-12-25), found by typing; and those that are sentences, where
 * "#" finds a name. Both have ready texts. */
const TRAITS = Object.freeze(/** @type {const} */ (['temperament', 'flaw']));
const SINGLE_WORDS = new Set(/** @type {readonly string[]} */ (TRAITS));
/** Where each stands in a person's personality. */
const TRAIT_AT = Object.freeze({ temperament: 'dominant', flaw: 'flaw' });
/** The words of such a line, each as it is written. @param {string} line */
const wordsIn = (line) => (line ? line.split(', ') : []);
const SENTENCES = new Set(['goal-short', 'goal-long', 'secret', 'presentation', 'hook', 'constraint']);
/** A line's words as they compare: one space between two, the marks as the page prints them. @param {unknown} words */
const plain = (words) => curly(String(words ?? '').trim().replace(/ {2,}/g, ' '));
/** The person with one part empty; null for a part whose lister leaves nothing out, or that the page asks in another way. @param {any} card @param {string} key */
function emptied(card, key) {
  const without = (/** @type {any} */ from, /** @type {string} */ k) => { const { [k]: _gone, ...rest } = from || {}; return rest; };
  switch (key) {
    case 'goal-short': case 'goal-long': { const part = key.slice('goal-'.length); return { ...card, goal: { ...without(card.goal, part), intent: without(card.goal?.intent, part) } }; }
    case 'secret': return without(card, 'secret');
    case 'presentation': return { ...card, presentation: without(card.presentation, 'impression') };
    case 'hook': return { ...card, plotHooks: ['', ...(Array.isArray(card.plotHooks) ? card.plotHooks.slice(1) : [])] };
    case 'constraint': return without(card, 'activeConstraint');
    default: return null;
  }
}
/** Each part's heading as "What changes" names it (a part's words are never printed there). */
const PART_HEAD = Object.freeze({ name: W.name, 'temperament:temperament': W.temperament, 'temperament:flaw': W.flaw, 'goal:short': W.wantsNow,
  'goal:long': W.wantsInLife, secret: W.secretHead, presentation: W.dealing, hook: W.hook, tie: W.tie, constraint: W.constraint });
/** The secret line: drawn on the maker's own editing page alone; no reader's page and no preview draws a word of it; read by the
 * chair by message.
 * @param {any} c @returns {string} */
const secretWordsOf = (c) => (typeof c?.secret === 'string' ? c.secret : String(writtenOrStored(c?.secret, 'what') || ''));
/** THE GOAL'S TWO LINES (THE CHAIR's yes of 17:47 UTC on 2026-12-19): the person's present goal, read through the one door every
 * goal print site reads (npcInteriorityRead.js :: npcGoalShownOf); a half the crossed pair's rule withholds starts empty. */
const GOAL_PART = Object.freeze({ 'goal-short': 'short', 'goal-long': 'long' });
/** THE MAKER'S OWN WORDS ((PT), the owner's word of about 17:39 UTC on 2026-12-19, the twenty-third chair's ruling): every part but
 * the tie is ONE LINE, on paper with no box; a pool option chosen is written into it and its words can be changed there. Each
 * part's key in the domain's bounds (addPerson.js :: TYPED_BOUNDS). */
const LINE_OF = Object.freeze({ temperament: 'temperament', flaw: 'flaw', 'goal-short': 'goal-short', 'goal-long': 'goal-long', secret: 'secret', presentation: 'presentation', hook: 'hook', constraint: 'constraint' });
/** The sheet's lines in order: the part, its section's id, and the bookmark's words where a link leads to it. */
const LINES = Object.freeze([
  ['name', 'name', W.name], ['temperament', 'temperament', W.temperament], ['flaw', 'flaw', null], ['goal-short', 'goal', W.wants], ['goal-long', 'goal-long', null],
  ['secret', 'secret', W.secretHead], ['presentation', 'presentation', W.dealing], ['hook', 'hook', W.hook], ['constraint', 'constraint', W.constraint], ['tie', 'tie', W.tie],
]);
/** A part's name, as its line and "What changes" say it. @param {string} key */
const headOf = (key) => { const [, attribute, part] = /** @type {any} */ (PARTS.find(([k]) => k === key)); return String(PART_HEAD[part ? `${attribute}:${part}` : attribute] || ''); };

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
  const [refused, setRefused] = useState(/** @type {null | { code: string, detail?: unknown, of?: string }} */ (null)); // `of`: the lines of a new NPC that were refused
  const [saveFault, setSaveFault] = useState(/** @type {null | string} */ (null));
  const [working, setWorking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const [asks, setAsks] = useState(0); // the presses of the name's die
  const [typed, setTyped] = useState('');
  const [role, setRole] = useState('');
  // each line's words while the maker changes them (absent: the line shows what stands); read from the ref where a press comes before the page is drawn anew
  const [drafts, setDrafts] = useState(/** @type {Record<string, string>} */ ({}));
  const written = useRef(drafts);
  const lay = (/** @type {(now: Record<string, string>) => Record<string, string>} */ fn) => { written.current = fn(written.current); setDrafts(written.current); };
  const drop = (/** @type {string} */ key) => lay(({ [key]: _gone, ...rest }) => rest);
  // the part the ready texts are for, and the five that stand of each part with what has been shown on this visit (readyHand.js)
  const [part, setPart] = useState(/** @type {string | null} */ (null));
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
  const laidAside = useRef(aside); // the same, for a press that waits its turn
  const putAside = (/** @type {typeof aside} */ now) => { laidAside.current = now; setAside(now); };
  const storedTown = aside ? aside.town : town;
  const shownTown = useTelling(withPeopleShown(storedTown)); // SAMPLE WORDS: the words that stand on their entry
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
      .catch((error) => { if (live) setOpenFault('page_unavailable'); tellBroken('edit.page', error); });
    return () => { live = false; };
  }, []);

  const lists = useMemo(() => {
    if (!domain || !card || card.id == null || !shownTown) return {};
    /** @type {Record<string, any>} */
    const out = {};
    for (const [key, attribute, part] of PARTS) {
      const listed = domain.options(shownTown, card.id, attribute, part ? { part } : {});
      if (!listed || !listed.ok) { out[key] = null; continue; }
      if (SINGLE_WORDS.has(key)) { out[key] = { ...listed, ready: [...listed.chosen, ...listed.options], inUse: null, rowOf: new Map() }; continue; } // `traits`, below
      // THE ONE IN USE AMONG THE READY ONES: the lister leaves out what a person holds, so it is asked once more of the same person with this
      // one part empty; words it does not list then are the maker's own (or the engine's for this person alone) and stand on the line only
      const all = emptied(card, key) && listed.current ? domain.options({ ...shownTown, npcs: shownTown.npcs.map((p) => (p === card ? emptied(card, key) : p)) }, card.id, attribute, part ? { part } : {}) : listed;
      const mine = new Set([...listed.options, ...(all.ok && all.options.includes(listed.current) ? [listed.current] : [])]);
      const from = all.ok && mine.size > listed.options.length ? all : listed;
      const rowOf = new Map((from.rows || []).map((/** @type {any} */ r, /** @type {number} */ i) => [from.options[i], r]));
      let ready = from.options.filter((/** @type {string} */ o) => mine.has(o));
      // OFFERED IS WHAT BOTH HOLD: the page reads the settlement as it is printed, the door writes on it as it is stored, so a line only one of the two lists is not offered
      const kept = shownTown === storedTown ? null : domain.options(storedTown, card.id, attribute, part ? { part } : {});
      if (kept) ready = ready.filter((/** @type {string} */ o) => o === listed.current || listedAlike(o, from, kept));
      let stands = key === 'constraint' && older !== null ? older : listed.current;
      if (key === 'presentation') {
        // HOW THEY DEAL (row 434): read by its line, pressed by its row's own key; one choice for one printed line, the one in use before the rest
        const lineOf = (/** @type {string} */ o) => String(rowOf.get(o)?.behaviour || '');
        const now = dealingShown(card, shownTown);
        stands = lineOf(listed.current) === now ? listed.current : ready.find((/** @type {string} */ o) => lineOf(o) === now) ?? null;
        const all = ready;
        ready = all.filter((/** @type {string} */ o, /** @type {number} */ i) => lineOf(o) && (o === stands || (lineOf(o) !== now && all.findIndex((/** @type {string} */ x) => lineOf(x) === lineOf(o)) === i)));
      }
      out[key] = { ...listed, ready, inUse: ready.includes(stands) ? stands : null, rowOf };
    }
    return out;
  }, [domain, shownTown, storedTown, card, older]);

  // OPENED AT A SECTION (QUILLS 1): the quill of a hook on Plot Hooks brings the page's Hook into view, and its ready texts, once, when the page's parts stand
  const partsStand = Object.keys(lists).length > 0;
  useEffect(() => {
    const at = partsStand ? takeSection() : null;
    if (!at) return;
    document.getElementById(`tp-person-${at}`)?.scrollIntoView?.({ block: 'start' });
    Promise.resolve().then(() => setPart(at));
  }, [partsStand]);

  const teller = useTeller();
  const hash = useHashNames(shownTown, teller);
  const explain = useCallback((/** @type {string} */ key) => nameTold(shownTown, key), [shownTown]);
  const close = useCallback(() => { closedRef.current = true; cancelTownEdit(get, set); onClose(); }, [onClose]);
  /** What stands in a part's line now, as the record holds it: the goal through the one door, the secret on the maker's page alone, the rest as
   * the lister reads it. @param {string} key @returns {string} */
  const standingOf = (key) => {
    const listed = lists[key];
    if (!listed || !card) return '';
    const goalPart = GOAL_PART[/** @type {keyof typeof GOAL_PART} */ (key)];
    const goal = goalPart && npcGoalShownOf(shownTown, card).goal?.[goalPart];
    if (goalPart) return String((goal && goal === card.goal?.[goalPart] && writtenFor(card.goal, goalPart)) || goal || '');
    if (key === 'secret') return withStop(secretWordsOf(card)); // stored without its full stop, printed with it, as on their entry
    if (key === 'constraint' && older !== null) return older;
    if (key === 'presentation') return dealingShown(card, shownTown);
    return String(listed.current || '');
  };
  // THE LEAVE GUARD: while a step is taken and not saved, or a line is being written, the site's own navigation asks once
  const unread = Object.keys(drafts).some((key) => (SINGLE_WORDS.has(key) ? traitLine(drafts[key]) !== traitLine(standingOf(key)) : plain(drafts[key]) !== plain(standingOf(key))));
  const dirty = count > 0 || unread;
  const clearGuard = useRef(() => {});
  useEffect(() => {
    if (!dirty) return undefined;
    const clear = setLeaveGuard((go) => { setAsking(() => () => { closedRef.current = true; cancelTownEdit(get, set); go(); }); return false; });
    clearGuard.current = clear;
    return clear;
  }, [dirty]);

  /** ONE THING AFTER ANOTHER: a line left at a press on "Save" is a step of its own, and the save waits for it. */
  const turn = useRef(/** @type {Promise<unknown>} */ (Promise.resolve()));
  /** @template T @param {() => Promise<T>} act @returns {Promise<T>} */
  const inTurn = (act) => { const run = turn.current.then(act); turn.current = run.catch(() => null); return run; };
  /** ONE STEP through the working copy; every step stands until Save or Cancel. */
  const step = (change, how = {}) => inTurn(async () => {
    setWorking(true);
    setRefused(null);
    try {
      const result = await applyTownEditChange(get, set, change, how);
      if (!result.ok) { setRefused({ code: result.code, detail: 'detail' in result ? result.detail : undefined, of: JSON.stringify(change) }); return null; }
      return result;
    } catch (error) {
      setRefused({ code: 'refused', of: JSON.stringify(change) }); tellBroken('edit.page', error, base?._seed);
      return null;
    } finally { setWorking(false); }
  });
  /** "DELETE" CHOSEN OR LET GO: the page's steps give way to the one removal, and are laid again as they were. In its turn: a press on "Yes" straight
   * from a line comes after that line's words. @param {boolean} yes */
  const onDelete = (yes) => inTurn(async () => {
    const kept = laidAside.current;
    if (yes === !!kept || !card) return;
    setWorking(true);
    setRefused(null);
    try {
      const now = get()[TOWN_EDIT_KEY]?.steps ?? [];
      const back = kept ? kept.changes : now.map((/** @type {any} */ s) => s.change);
      if (yes) putAside({ changes: back, town: now.length ? now[now.length - 1].town?.settlement || base : base });
      for (let n = 0; n < now.length; n += 1) stepBackTownEdit(get, set);
      const result = yes ? await applyTownEditChange(get, set, { kind: 'remove-person', id: String(card.id) }) : null;
      if (result && !result.ok) setRefused({ code: result.code, detail: 'detail' in result ? result.detail : undefined });
      if (!result?.ok) {
        for (const change of back) await applyTownEditChange(get, set, change);
        putAside(null);
      }
    } catch (error) {
      setRefused({ code: 'refused' }); tellBroken('edit.page', error, base?._seed);
    } finally { setWorking(false); }
  });
  const partOf = (key) => PARTS.find(([k]) => k === key);
  /** A ready one by its words: how they deal is read by its line, and pressed by its row's own key (row 434). @param {string} key @param {string} option */
  const wordsOf = (key, option) => (key === 'presentation' ? String(lists[key]?.rowOf.get(option)?.behaviour || '') : key === 'role' ? roleWords(option) : key === 'secret' ? withStop(option) : option);
  /** The five that stand go on standing when one of them, or the maker's own words, goes in. @param {string} key */
  const stay = (key) => { const l = lists[key]; if (l) setDealt((d) => ({ ...d, [key]: keepHand(handNow(l.ready, l.inUse, d[key]), d[key]) })); };
  /** A ready one goes in. The record's own line, under older words that stand over it, is no choice of the lister's: it goes in as it is written. */
  const pick = (key, value) => {
    const [, attribute, half] = /** @type {any} */ (partOf(key));
    drop(key);
    stay(key);
    return step({ kind: 'set-person-attribute', id: card.id, attribute, ...(half ? { part: half } : {}), ...(lists[key]?.current === value ? { typed: wordsOf(key, value) } : { value }) });
  };
  /** THE MAKER'S WORDS on a part's line: an option's own words are that option (the engine's), other words the maker's. */
  const write = (key, words) => {
    const [, attribute, half] = /** @type {any} */ (partOf(key));
    if (key === 'name') return step({ kind: 'set-person-attribute', id: card.id, attribute, value: words });
    const option = plain(words) ? lists[key]?.options.find((/** @type {string} */ o) => plain(wordsOf(key, o)) === plain(words)) : undefined;
    if (option !== undefined) return pick(key, option);
    stay(key);
    return step({ kind: 'set-person-attribute', id: card.id, attribute, ...(half ? { part: half } : {}), typed: words });
  };
  /** WHAT MAY BE CHOSEN FOR A TRAIT'S LINE beside the words the two lines hold as they are written now: the forge's own of the line (`chosen`), and every other
   * that is contrary to none of them (`offered`). @param {typeof TRAITS[number]} key @param {string} [line] the line's words, where they are not those on the page */
  const traitChoice = (key, line) => {
    if (!domain || !card || !lists[key]) return { offered: [], chosen: [] };
    const personality = { ...card.personality };
    for (const k of TRAITS) personality[TRAIT_AT[k]] = k === key && line !== undefined ? line : drafts[k] ?? standingOf(k);
    const listed = domain.options({ npcs: [{ ...card, personality }] }, card.id, 'temperament', { part: key });
    return { offered: /** @type {string[]} */ (listed.options), chosen: /** @type {string[]} */ (listed.chosen) };
  };
  const traits = { temperament: traitChoice('temperament'), flaw: traitChoice('flaw') };
  /** A trait's words as they are written, or, settled, as the page's next step. The five of both lines keep their places first, those that give way by it alone aside. */
  const writeTrait = (/** @type {typeof TRAITS[number]} */ key, /** @type {string} */ words, settled = false) => {
    setDealt((d) => ({ ...d, ...Object.fromEntries(TRAITS.map((k) => [k, keepHand(handOfWords(traits[k].offered, traits[k].chosen, d[k]), d[k])])) }));
    setRefused(null);
    lay((d) => ({ ...d, [key]: words }));
    if (settled) { hash.close(); take(key); } // the matches were found beside the words before
  };
  /** A suggestion pressed: put behind the words of the line, or, chosen already, taken out. One that ends the word being typed takes its place. */
  const pressTrait = (/** @type {typeof TRAITS[number]} */ key, /** @type {string} */ word) => {
    const stood = traitStands(key);
    const words = wordsIn(traitLine(written.current[key] ?? stood));
    const rest = words.filter((w) => w.toLowerCase() !== word);
    const last = words[words.length - 1];
    const half = !!last && word.startsWith(last.toLowerCase()) && !wordsIn(stood).includes(last);
    writeTrait(key, (rest.length < words.length ? rest : [...(half ? words.slice(0, -1) : words), word]).join(', '), true);
  };
  /** A trait's line as the working copy holds it now, which a press may ask before the page is drawn anew. @param {typeof TRAITS[number]} key @param {any} [of] the settlement asked */
  const traitStands = (key, of) => {
    const now = get()[TOWN_EDIT_KEY];
    const at = of ?? now?.steps?.[now.steps.length - 1]?.town?.settlement ?? base;
    return traitLine(String((Array.isArray(at?.npcs) ? at.npcs : []).find((/** @type {any} */ p) => p && String(p.id) === String(card?.id))?.personality?.[TRAIT_AT[key]] || ''));
  };
  /** A TRAIT'S LINE IS ONE STEP, HOWEVER OFTEN IT IS CHANGED: its words are laid where the line was first changed, and what was done since is done again after it. So a word
   * put in and taken out again is no change, and what follows from a line follows from its words alone. Where something done since cannot be done again (a want
   * offered for a word that is gone), nothing done is lost: the line is a step of its own at the end. */
  const takeTrait = (/** @type {typeof TRAITS[number]} */ key) => inTurn(async () => {
    const words = written.current[key];
    const edit = get()[TOWN_EDIT_KEY];
    if (words === undefined) return true;
    if (!edit) return false;
    const line = traitLine(words);
    const change = { kind: 'set-person-attribute', id: card.id, attribute: 'temperament', part: key, typed: line };
    const isIt = (/** @type {any} */ s) => s.change?.attribute === 'temperament' && s.change.part === key;
    const laySteps = (/** @type {any[]} */ steps) => layBackTownEdit(get, set, { ...edit, steps });
    /** The changes asked in order, from the town some steps leave. @param {any[]} from @param {Record<string, unknown>[]} changes */
    const worked = async (from, changes) => {
      const out = [...from];
      for (const one of changes) {
        const answer = await askTownEditChange(get, one, out.length ? out[out.length - 1].town : edit.base);
        if (!answer.ok) return { ok: false, code: answer.code, detail: 'detail' in answer ? answer.detail : undefined, one };
        out.push({ change: one, town: answer.town, delta: answer.delta, left: answer.left });
      }
      return { ok: true, steps: out };
    };
    if (line !== traitStands(key)) {
      setWorking(true);
      let result;
      try {
        const first = edit.steps.findIndex(isIt);
        const from = first < 0 ? edit.steps : edit.steps.slice(0, first);
        const since = first < 0 ? [] : edit.steps.slice(first).filter((/** @type {any} */ s) => !isIt(s)).map((/** @type {any} */ s) => s.change);
        const put = line === traitStands(key, from[from.length - 1]?.town?.settlement ?? base) ? [] : [change];
        result = await worked(from, [...put, ...since]);
        if (!result.ok && result.one !== change) result = await worked(edit.steps, [change]);
      } catch (error) {
        tellBroken('edit.page', error, base?._seed);
        result = { ok: false, code: 'refused', detail: undefined };
      } finally { setWorking(false); }
      if (!result.ok) { setRefused({ code: String(result.code), detail: result.detail, of: JSON.stringify(change) }); return false; }
      if (!laySteps(result.steps).ok) return false;
    }
    setRefused(null);
    if (written.current[key] === words) drop(key);
    return true;
  });
  /** A LINE LEFT, OR ENTER IN IT: its words are the page's next step, where they are not what stands. @param {string} key @returns {Promise<boolean>} whether nothing of it is left to take */
  const take = async (key) => {
    const words = written.current[key];
    if (words === undefined) return true;
    if (SINGLE_WORDS.has(key)) return takeTrait(/** @type {typeof TRAITS[number]} */ (key));
    if (plain(words) === plain(standingOf(key))) { drop(key); setRefused(null); return true; } // what was refused is written no more
    const result = await write(key, words);
    if (result && written.current[key] === words) drop(key);
    return !!result;
  };
  /** THE NAME'S DIE draws one name and never one this opening has shown (the twenty-fifth chair, 23:04 UTC on 2026-12-21). */
  const rollCardName = () => {
    const name = domain?.drawName(town, card.id, asks, shownNames.current) ?? null;
    setAsks(asks + 1);
    if (!name) { setRefused({ code: 'no_option' }); return; }
    shownNames.current.add(name);
    drop('name');
    step({ kind: 'set-person-attribute', id: card.id, attribute: 'name', value: name }); usedTool('town_page', 'name_rolled');
  };
  // a house stands once though the fabric of the place holds it too, by the name its own page prints; the seat's own building names no trade, so every role is open there
  const houses = useMemo(() => {
    if (!base) return [];
    const { houses: own, fabric } = housesAndFabricOf(base, 'owner');
    const names = [...own, ...fabric].filter((entry) => entry?.inst?.name && isLiveInstitution(entry.inst))
      .map((entry) => ({ key: String(entry.inst.name), name: String(entry.label || institutionDisplayNameShownIn(String(entry.inst.name), base)), group: 'Institutions', face: titleOf(entry.inst) }));
    return names.filter((n, i) => names.findIndex((m) => m.name === n.name) === i);
  }, [base]);
  // THE ROLE, FILTERED TO THE HOUSE PICKED: the house's own face where the catalogue gives it one; unaffiliated, every role
  const houseFace = houses.find((h) => h.key === institution)?.face ?? null;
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
    if (!name) { setRefused({ code: 'no_option', of: wish }); return; }
    setRefused(null);
    shownNames.current.add(name);
    setTyped(name); usedTool('town_page', 'name_rolled');
  };
  /** The add as the page's lines have it now. */
  const newcomer = () => { const name = typed.trim(); return { kind: 'add-person', ...roleChange(), institution: institution || null, ...(name ? { name } : {}) }; };
  // WHAT "ADD" WOULD CHANGE, TOLD BEFORE IT IS PRESSED: once the lines have rested, the one door is asked (useForetold.js), and "Add" takes the very answer that was
  // told. A line still being written asks nothing
  const { answer: foretold, waits: foretelling, refused: foretoldNo, asked: wish } = useForetold(get, held?.base ?? null, fresh && !card && !count && domain && role.trim() ? newcomer() : null, working);
  const add = async () => {
    if (hash.unfinished()) return;
    const change = newcomer();
    const same = foretold && JSON.stringify(change) === wish ? foretold : null;
    const result = await step(change, same ? { door: () => ({ ok: true, ...same }) } : {});
    if (!result) return;
    const added = result.delta.find((line) => line.op === 'add' && line.thing?.kind === 'person');
    const now = get()[TOWN_EDIT_KEY];
    const people = now?.steps?.length ? now.steps[now.steps.length - 1].town?.settlement?.npcs : null;
    const person = (Array.isArray(people) ? people : []).find((p) => p && added && String(p.id) === String(added.thing.id));
    if (person) { setPersonKey(galleryMemberKey(person)); setTyped(''); }
  };

  const onSave = async () => {
    if (saving || hash.unfinished()) return;
    setSaving(true);
    setSaveFault(null); const counted = tally.saving();
    try {
      // the line that is still being written, and the one the press itself left, go in first; one that is refused keeps the page open
      await turn.current;
      for (const key of aside ? [] : Object.keys(written.current)) if (!(await take(key))) return;
      const now = get()[TOWN_EDIT_KEY]?.steps ?? [];
      const changes = aside ? aside.changes : now.map((/** @type {any} */ s) => s.change);
      const result = now.length ? await saveOverOlderWords(get, set, changes.some((/** @type {any} */ c) => c?.attribute === 'constraint') ? address : null) : { ok: true, code: '' };
      if (!result.ok) { setSaveFault(result.code); return; }
      clearGuard.current();
      closedRef.current = true;
      if (!now.length) cancelTownEdit(get, set);
      onClose();
      usedTool('town_page', 'save', { part: townPageCode(kind) }); counted(!aside);
    } catch (error) {
      setSaveFault('save_failed'); tellBroken('edit.page', error, base?._seed);
    } finally { setSaving(false); }
  };
  const onCancel = () => { usedTool('town_page', 'cancel', { part: townPageCode(kind) }); if (dirty) setAsking(() => close); else close(); };

  const blocked = openFault || (custom ? 'custom_content_held' : null) || (!fresh && base && !card ? 'unknown_person' : null);
  // THE PAGE'S ACTIONS ARE THE BOOKMARK'S: "Save", then "Cancel", as on every adding page
  const saveOff = saving || !dirty || !!blocked;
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
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: saving, ask },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [asking, saving, saveOff, count, held, blocked, dirty, lists]);
  const inRail = useHandRailActions(acts);

  // "WHAT CHANGES" (the owner's words of 2026-12-25): the saved settlement held against the one the page's steps leave, or the one "Add" would leave: what moves on
  // the cards, by the person's name and the part's heading and never a part's words, and what follows from it (followsTold.js)
  const told = useMemo(() => {
    const [laid, before, after] = count ? [steps, base, town] : foretold ? [[foretold], base, foretold.town.settlement] : [];
    if (!laid || !before || !after) return null;
    // who comes and who is deleted here is told by the page itself
    const itself = (/** @type {any} */ l) => l.thing?.kind === 'person' && (l.op === 'add' || (l.op === 'remove' && String(l.thing.id) === String(card?.id)));
    // a constraint written anew takes the place of the older words that stand over it (olderWords.js), which are what the card prints today
    const over = rewritten && !aside ? olderConstraintOf(row, address) : null;
    const stood = over === null ? before : { ...before, npcs: before.npcs.map((/** @type {any} */ p) => (p === savedCard ? { ...p, activeConstraint: over } : p)) };
    const all = toldWhole(tellTogether(/** @type {any} */ (laid)), itself, before, after, summarize, { stood, called: aside && card ? new Map([[String(card.id), String(card.name)]]) : undefined });
    // who is deleted goes by the name the page has them by
    const [old, called] = [String(savedCard?.name ?? ''), String(card?.name ?? '')];
    if (aside && old && old !== called) all.rulers = all.rulers.map(([label, line]) => [label, label === W.rulerLabel && line.startsWith(old) ? `${called}${line.slice(old.length)}` : line]);
    return anyDrawn(all) ? all : null; // a change put back is no change
  }, [count, steps, base, town, foretold, summarize, card, aside, rewritten, row, address, savedCard]);
  // a refusal of a new NPC stands while the lines are those that were refused
  const no = (refused && (card || refused.of === wish) ? refused : null) ?? foretoldNo;
  // A LINE THAT IS WRITTEN AND NOT YET WORKED OUT: one steady line says so, from its first letter until the answer, and nothing told before it stands beside it
  const works = !no && (working || foretelling || (unread && !aside));
  const heading = fresh ? W.addPerson : (card?.name || '');
  const nameOf = (id) => (Array.isArray(shownTown?.npcs) ? shownTown.npcs : []).find((p) => p && String(p.id) === String(id))?.name || '';
  const instName = (name) => institutionDisplayNameShownIn(String(name || ''), town) || String(name || '');
  // ALONE ON THIS PAGE the line says whom the person leads (row 436); the title as the person's own card prints it: a ruler by the ruler's
  // title, anyone else by their role; each begins with a capital
  const engine = useMemo(() => {
    if (!card || !shownTown) return null;
    return personLine(personSaid(card, shownTown));
  }, [card, shownTown]);
  const off = !!aside; // while "Delete" stands at "Yes" the rest of the page rests

  // THE NAMES A LINE FINDS BY TYPING: whom a tie may join, the standing houses, the roles, a part's single words
  const withWhom = useMemo(() => {
    const may = new Set([...(lists.tie?.options ?? []), ...(lists.tie?.current ? [lists.tie.current] : [])].map(String));
    return (Array.isArray(shownTown?.npcs) ? shownTown.npcs : []).filter((p) => p && may.has(String(p.id))).map((p) => ({ key: String(p.id), name: String(p.name), group: W.rumourPeople }));
  }, [lists, shownTown]);
  const roles = houseFace ? [houseFace] : orderByName(domain?.roles || [], roleWords);
  const roleNames = roles.map((r) => ({ key: r, name: roleWords(r), group: W.role }));

  // THE READY TEXTS of the line one is in (one that has none draws none), at the opening of the first that has any; of the role, before a new NPC is added
  const asked = !card ? 'role' : part ?? LINES.map(([key]) => key).find((key) => (SINGLE_WORDS.has(key) || SENTENCES.has(key)) && lists[key]?.ready.length) ?? '';
  const pool = !card ? roles : lists[asked]?.ready ?? [];
  const inUse = !card ? roles.find((r) => roleWords(r) === role.trim()) ?? null : drafts[asked] === undefined ? lists[asked]?.inUse ?? null : null;
  const trait = card && SINGLE_WORDS.has(asked) ? /** @type {typeof TRAITS[number]} */ (asked) : null;
  const { offered, chosen } = trait ? traits[trait] : { offered: [], chosen: [] };
  const five = trait ? handOfWords(offered, chosen, dealt[trait]) : handNow(pool, inUse, dealt[asked]);
  const others = trait ? otherWords(offered, chosen, dealt[trait]) : otherHand(pool, inUse, dealt[asked]);
  const texts = five.map((option) => ({ words: curly(wordsOf(asked, option)), note: asked === 'secret' ? curly(String(lists.secret?.rowOf.get(option)?.stakes || '')) : '' }));
  /** A new NPC's role, pressed, found or written: the five that stand go on standing. @param {string} words */
  const writeRole = (words) => { setDealt((d) => ({ ...d, role: keepHand(five, d.role) })); setRole(words); };
  const use = (/** @type {number} */ at) => { if (trait) pressTrait(trait, five[at]); else if (card) pick(asked, five[at]); else writeRole(roleWords(five[at])); };
  const tally = useSuggestionTally(townPageCode(kind), (at) => ({ was: '', now: at === 'role' ? role : written.current[at] ?? standingOf(at), several: SINGLE_WORDS.has(at) }), shownTown);
  const readyTexts = (
    <ReadyTexts id="tp-person-ready" under short={!card || SINGLE_WORDS.has(asked)} texts={texts} inUse={five.indexOf(inUse ?? '')} chosen={trait ? five.map((w) => chosen.includes(w)) : null} disabled={off} onUse={use}
      onOthers={others ? () => setDealt((d) => ({ ...d, [asked]: others })) : null} tally={tally.of(asked, `npc_${asCode(asked)}`, card ? standingOf(asked) : '', { opened: card ? part === asked : !!role })} />
  );

  // the one list goes to the line one comes to: that line keeps its place on the screen, though the list left from above it
  const came = useRef(/** @type {null | { line: Element, top: number }} */ (null));
  const lookAt = (/** @type {string} */ key, /** @type {Element} */ at) => {
    if (key === part) return;
    came.current = { line: at, top: at.getBoundingClientRect().top };
    setPart(key);
  };
  useLayoutEffect(() => {
    const at = came.current;
    came.current = null;
    const moved = at ? Math.round(at.line.getBoundingClientRect().top - at.top) : 0;
    if (moved) window.scrollBy({ top: moved, behavior: 'instant' });
  }, [part]);

  /** One line of the sheet: the part's name at the left, what stands in it at the right, and under the one one is in its ready texts. */
  const line = (/** @type {string} */ id, /** @type {string} */ words, /** @type {string | null} */ link, /** @type {React.ReactNode} */ body, /** @type {string} */ key = id) => (
    <section key={key} id={`tp-person-${id}`} data-lk-mark={link || undefined} data-town-part={key} className="tp-class">
      <h3 className="tp-class__head" id={`tp-person-${id}-head`}>{words}</h3>
      <div className="tp-sheet__line">{body}{key === part && SENTENCES.has(key) && <HashHint />}{key === asked && readyTexts}</div>
    </section>
  );
  const boundOf = (/** @type {string} */ key) => (key === 'name' ? domain?.nameMax
    : domain?.bound(LINE_OF[key], key === 'presentation' ? (lists[key]?.rows || []).map((/** @type {any} */ r) => r.behaviour) : lists[key] ? lists[key].options : []));
  /** A part's own line: words on paper, no box; Enter or leaving it writes them. "#" finds a name in a sentence, never in the NPC's own name. */
  const writing = (/** @type {string} */ key, /** @type {string} */ id) => {
    const lineId = `tp-person-${id}-line`;
    const layLine = (/** @type {string} */ words) => { setRefused(null); lay((d) => ({ ...d, [key]: words })); };
    return (
      <textarea id={lineId} className="tp-line-edit" rows={1} value={drafts[key] ?? (key === 'name' ? standingOf(key) : curly(standingOf(key)))} maxLength={boundOf(key)} aria-labelledby={`tp-person-${id}-head`} disabled={off}
        {...(key === 'name' ? {} : hash.line(lineId, layLine))}
        onFocus={(e) => { if (SENTENCES.has(key)) lookAt(key, e.currentTarget); }}
        onChange={(e) => layLine(e.target.value.replace(/[\r\n]+/g, ' '))}
        onKeyDown={(e) => { if (hash.onKey(e)) return; if (e.key === 'Enter') { e.preventDefault(); take(key); } }}
        onBlur={() => { hash.close(); take(key); }} />
    );
  };
  /** @param {string} key @param {string} id @returns {React.ReactNode} */
  const bodyOf = (key, id) => {
    const labelledBy = `tp-person-${id}-head`;
    if (key === 'name') return (
      <div className="tp-namerow">
        {writing(key, id)}
        {lists.name && <DieMark label={W.regenerateName} onPress={rollCardName} disabled={off} />}
      </div>
    );
    if (key === 'tie') return (
      <>
        <NameField id="tp-person-tie-line" value={nameOf(lists.tie?.current)} names={withWhom} hash={hash} labelledBy={labelledBy} placeholder={W.nobody} disabled={off}
          onChoose={(to) => { if (to !== String(lists.tie?.current ?? '')) pick('tie', to); }} onNone={lists.tie?.none ? () => pick('tie', NO_TIE) : null} />
        <p className="ek-page__note ek-hint">{lists.tie?.none ? W.typePersonOrNone : W.typePerson}</p>
      </>
    );
    if (SINGLE_WORDS.has(key)) return (
      <TraitField id={`tp-person-${id}-line`} line={drafts[key] ?? standingOf(key)} hash={hash} labelledBy={labelledBy} maxLength={boundOf(key)} disabled={off} onLook={(at) => lookAt(key, at)}
        found={(rest) => traitChoice(/** @type {typeof TRAITS[number]} */ (key), rest).offered.map((o) => ({ key: o, name: o, group: headOf(key) }))}
        onWrite={(words) => writeTrait(/** @type {typeof TRAITS[number]} */ (key), words)} onLeave={(words) => { if (words !== undefined) writeTrait(/** @type {typeof TRAITS[number]} */ (key), words, true); else take(key); }} />
    );
    return writing(key, id);
  };
  const reading = (/** @type {string} */ words) => <p className="tp-current">{words}</p>;

  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={fresh ? heading : `${W.editing} ${heading}`.trim()} data-town-page={fresh ? 'new-person' : 'person'}>
      <div className="ek-page__top">
        {!fresh && !blocked && <div className="ek-page__row"><span className="ek-page__state">{W.editing}</span></div>}
        <h2 className="ek-page__heading">{heading}</h2><RowLines />
        {!fresh && !blocked && engine && <p className="tp-lead" data-town-standing="">{engine}</p>}
        <SaveLine inRail={inRail} acts={acts} lead={fresh && !card ? W.savePlaceAdd : null} />
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, townName)}</p>}
      </div>
      {blocked ? (
        <p className="tp-line" role="status">{refusalLine(blocked, townName)}</p>
      ) : (
        <div className="tp-body tp-body--names">
          <div className="tp-list">
            <div className="tp-sheet">
              {/* A NEW PERSON IN THE OWNER'S ORDER (TOWN SECOND 2, STEP 3): the name with its die, the affiliation, the role, then Add */}
              {fresh && !card && line('name', W.name, W.name, (
                <div className="tp-namerow">
                  <textarea className="tp-line-edit" rows={1} value={typed} maxLength={domain?.nameMax} aria-labelledby="tp-person-name-head"
                    onChange={(e) => setTyped(e.target.value.replace(/[\r\n]+/g, ' '))} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} />
                  <DieMark label={W.regenerateName} onPress={rollName} disabled={working || !domain} />
                </div>
              ))}
              {fresh && !card && line('affiliation', W.affiliation, W.affiliation, (
                <>
                  <NameField id="tp-person-affiliation-line" value={institution ? instName(institution) : ''} names={houses} hash={hash} labelledBy="tp-person-affiliation-head" placeholder={W.unaffiliated}
                    onChoose={(name) => { const face = houses.find((h) => h.key === name)?.face; setInstitution(name); setRole(face ? roleWords(face) : ''); }} onNone={() => { setInstitution(''); setRole(''); }} />
                  <p className="ek-page__note ek-hint">{W.typeInstitution}</p>
                </>
              ))}
              {fresh && !card && line('role', W.role, W.role, (
                <>
                  <NameField id="tp-person-role-line" value={role} names={roleNames} hash={hash} labelledBy="tp-person-role-head" maxLength={domain?.bound('role', domain?.roles.map(roleWords))} disabled={!domain}
                    onChoose={(r) => writeRole(roleWords(r))} onWrite={writeRole} />
                  <p className="ek-page__note ek-hint">{W.typeRole}</p>
                </>
              ))}
              {card && LINES.filter(([key]) => (key === 'constraint' ? constrained : key === 'tie' ? lists.tie?.current || lists.tie?.options?.length : true)).flatMap(([key, id, link]) => [
                line(id, key === 'tie' ? W.tieTo : headOf(key), link, bodyOf(key, id), key),
                ...(key === 'name' && fresh ? [
                  line('affiliation', W.affiliation, W.affiliation, reading(institution ? instName(institution) : W.unaffiliated)),
                  line('role', W.role, W.role, reading([...(domain?.roles || []), ...(houseFace ? [houseFace] : [])].includes(String(card.role)) ? roleWords(String(card.role)) : String(card.role || ''))),
                ] : []),
              ])}
            </div>
            {!card && <p className="tp-act"><Button variant="secondary" size="sm" disabled={working || !role.trim() || !domain} onClick={add}>{W.add}</Button></p>}
            {card && !fresh && (
              <section id="tp-person-delete" data-lk-mark={W.deleteHead} className="tp-class ek-delete">
                <h3 className="tp-class__head" id="tp-person-delete-head">{W.deleteHead}</h3>
                <DeleteChoice question={deleteQuestion(String(card.name || ''))} yes={!!aside} disabled={saving} onChoose={onDelete} />
                {!!aside && <p className="ek-page__note" role="status">{deletedOnSaveLine('', String(card.name || ''))}</p>}
              </section>
            )}
          </div>
          <aside className="tp-pick">
            {hash.list}
            <Told teller={teller} explain={explain} />
            <div className="tp-follows" aria-live="polite">
              <p className="tp-changes__head">{W.changes}</p>
              {no && <p className="tp-line" role="status" data-town-refusal={no.code}>{refusalLine(no.code, townName, no.detail)}</p>}
              {works && <p className="tp-changes__run" role="status" data-town-working="">{W.working}</p>}
              {!told && !no && !works && <p className="tp-changes__run" data-town-nothing-chosen="">{W.nothingChosen}</p>}
              {told && !works && <WhatChanges told={told} alone />}
            </div>
          </aside>
        </div>
      )}
      {ask && !inRail && (() => { const { key, ...q } = ask; return <InPlaceQuestion key={key} {...q} />; })()}
    </Surface>
  );
}
import { toldOf as writtenOrStored, writtenFor } from '../../domain/display/writtenWords.js'; import { useTelling } from '../dossier/useSampleWords.js';
