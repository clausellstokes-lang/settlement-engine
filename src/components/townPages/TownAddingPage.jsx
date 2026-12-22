import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Button from '../primitives/Button.jsx';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { beginTownEdit, saveTownEdit, cancelTownEdit, selectTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { institutionChoices } from '../../domain/townEdit/institutionChoices.js';
import { crisisChoices } from '../../domain/townEdit/crisisChoices.js';
import { goodChoices } from '../../domain/townEdit/goodFit.js';
import { importChoices } from '../../domain/townEdit/houseGoods.js';
import { importFit } from '../../domain/townEdit/importFit.js';
import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import { holdsCustomContent } from '../../domain/townEdit/houseWorking.js';
import { institutionFacts } from '../../domain/compendium/institutionFacts.js';
import { institutionDisplayNameShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { institutionDescShown } from '../../domain/display/institutionDescShown.js';
import { slugify } from '../../kernel/slugify.js';
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { sizeSpan, PEOPLE_LABEL, peopleValue, ALL_SIZES, reasonSentence, takesInSentence, crisisReasonSentence, goodReasonSentence, goodFactSentence, importReasonSentence, importFactSentence } from '../../copy/townFit.js';
import { TOWN_PAGE_WORDS as W, partPage, exportLine, importLine, leftPlace, refusalLine, mayStopLine, searchThisList, goneAlready } from '../../copy/townPages.js';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import './townPages.css';
import TownPersonPage from './TownPersonPage.jsx';
import TownBacksPage from './TownBacksPage.jsx';
import TownPowersPage from './TownPowersPage.jsx';
import TownRumoursPage from './TownRumoursPage.jsx'; // RUMOURS EDIT 1
import { institutionGroups, goodGroups, oneRun, saidOnce } from './addingGroups.js';
import { Names, Told, RedKey } from './AddingNames.jsx';
import { useTeller } from './useTeller.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { useChosenSteps, tellTogether } from './useChosenSteps.js';
import { rankAddingRows, servicesOfInstitution, isHeldRow } from './addingSearch.js';
import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { removingEntries, removingTold, rulersTold, namesTold } from './removingNames.js'; // REMOVING 1

/**
 * townPages/TownAddingPage.jsx: AN ADDING PAGE OF EDIT MODE (TOWN PAGES 1; the town chair's seating message of 2026-12-19).
 * Drawn by the dossier (OutputContainer.jsx) in the tab's place, inside the dossier's bookmark, when the maker presses a plus
 * mark; a state of the page, never a route. Its chunk is loaded only when it opens, and with it the working copy
 * (`store/townEditSession.js`), which loads the door at the first change.
 *
 * THE GUARANTEE (the seating message, point 1; NO FOLDS, unit G): what this page writes is the names that are chosen, in one
 * change to the maker's own save, through the one door. It writes nothing itself: it begins the working copy, takes each choice
 * through it (useChosenSteps.js, which asks `applyTownChange` and nothing else), takes one out again at a second press, and ends by
 * the working copy's Save or Cancel. No name is chosen when the page opens. Nothing is excluded: a name that would not normally be
 * forged here stands in red, in its place in the alphabet, and can be chosen as any other. Codes are never printed.
 *
 * NAMES TO PRESS, AND ONE COLUMN THAT EXPLAINS (LISTS 1; the owner's words of 02:47 to 03:38 UTC on 2026-12-22): the names stand in
 * columns, each a press (AddingNames.jsx). The column at the side begins with the explanation of the one name the mouse or the
 * keyboard is on, while it is there; under it "What changes": what the choices change beyond themselves (the door's delta), a refused press's reason.
 *
 * THE REMOVING PAGE IS THE SAME PAGE THE OTHER WAY (REMOVING 1; the owner's words of 2026-12-18 and 2026-12-22): kind `remove:<kind>`. It
 * lists the settlement's OWN names (removingNames.js), none in red and none by size; each choice is one of the door's removals; the
 * column also tells who rules now and what stays as it was.
 */

const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const sizeWord = (id) => SIZE_LABEL[/** @type {keyof typeof SIZE_LABEL} */ (id)] || id;
/** A run of printed words A to Z. @param {string[]} words */
const aToZ = (words) => orderByName(words, (w) => w);
const cap = (w) => String(w || '').charAt(0).toUpperCase() + String(w || '').slice(1);
/** An institution's name as the dossier prints it for this town (the label seam read through the door). */
const instName = (name, town) => institutionDisplayNameShownIn(String(name || ''), town) || String(name || '');
/** A crisis's name as the Compendium prints it (TOWN PAGES 3). @param {string} type */
// (T6, STEP 5) a crisis's name in sentence case, as the page's other labels; the stored label is not changed
const crisisName = (type) => crisisNamePrinted(String(STRESS_TYPE_MAP[/** @type {keyof typeof STRESS_TYPE_MAP} */ (type)]?.label || type || ''));
/** The store's own reader and writer, as the working copy takes them (immer drafts). */
const get = () => useStore.getState();
const set = (fn) => useStore.setState(fn);

/**
 * ONE LINE A FACT (TOWN PAGES 2; the twenty-third chair's eye on a forced pick; A DRAFT): where two reasons state the same fact,
 * the first is drawn. The size's line already names the people the institution needs ("...: 10,000 people or more. {town} is a
 * town of 1,133."), so the population's line that states the same number ("... needs 10,000 people. {town} has 1,133.") is not
 * drawn after it.
 * @param {Array<{ code: string } & Record<string, any>>} reasons @param {{ needs: number | null }} ctx
 */
export function oneLinePerFact(reasons, ctx) {
  const sizeSaysPeople = reasons.some((r) => r.code === 'size-above') && typeof ctx.needs === 'number';
  return reasons.filter((r) => !(sizeSaysPeople && r.code === 'population' && r.needs === ctx.needs
    && reasons.findIndex((x) => x.code === 'size-above') < reasons.indexOf(r)));
}

/**
 * One institution's facts, its size first, then as the Compendium's fold prints them (its order and its labels), each with a value.
 * @param {any} choice a row of `institutionChoices`
 * @returns {Array<[string, string]>}
 */
function factRows(choice) {
  const f = institutionFacts(/** @type {any} */ ({ name: choice.name }));
  const people = choice.sizes?.population;
  return /** @type {Array<[string, string]>} */ ([
    [W.size, choice.sizes ? sizeSpan(choice.sizes) : ''],
    [PEOPLE_LABEL, typeof people === 'number' ? peopleValue(people) : ''],
    ['Priority', f.priority ? cap(f.priority) : ''],
    // no share and no rank is printed beside these, so each run stands A to Z by the word printed
    ['Backing', f.backing ? aToZ(f.backing.map((b) => cap(b.archetype))).join(', ') : ''],
    ['Services', f.services ? aToZ(f.services).join(', ') : ''],
    ['Flows into', f.flowsInto ? aToZ(f.flowsInto.map((good) => String(goodNamePrinted(good)))).join(', ') : ''],
  ].filter(([, value]) => value));
}

/**
 * The door's delta and left, as the page prints them: what is added, changed and removed, by the name the dossier prints,
 * and what is left as it was; each list A to Z as printed. A part of the record is named by the dossier page that shows it.
 * @param {{ delta: any[], left: any[] }} step @param {any} before the town before @param {any} after the town after
 */
export function summary(step, before, after) {
  const personName = (id) => {
    const find = (town) => (Array.isArray(town?.npcs) ? town.npcs : []).find((p) => p && String(p.id) === String(id));
    return (find(after) || find(before))?.name || null;
  };
  const named = (thing) => {
    switch (thing?.kind) {
      case 'institution': return instName(thing.name, after || before);
      case 'power': return thing.name;
      case 'person': return personName(thing.id);
      case 'export': return exportLine(String(goodNamePrinted(thing.label)));
      case 'import': return importLine(String(goodNamePrinted(thing.label)));
      case 'crisis': return crisisName(thing.type);
      case 'part': return partPage(thing.name);
      case 'tie': return null;
      default: return thing?.name || thing?.label || null;
    }
  };
  // "CHANGED" NAMES PAGES (the twenty-third chair, 09:22 UTC): a changed person, institution, power, good or crisis is named by
  // the label of the page that shows it, never by its own name; an added or removed one keeps its own name.
  const pageOf = (thing) => {
    switch (thing?.kind) {
      case 'person': return 'NPCs';
      case 'institution': return partPage('institutions');
      case 'power': return partPage('powerStructure');
      case 'export': case 'import': return partPage('economicState');
      case 'crisis': return partPage('stress');
      default: return named(thing);
    }
  };
  const lists = { add: [], change: [], remove: [] };
  let ties = false;
  for (const line of step.delta) {
    if (line.thing?.kind === 'tie') { ties = true; continue; }
    const changed = line.thing?.kind === 'part' || line.op === 'change';
    const words = changed ? pageOf(line.thing) : named(line.thing);
    const list = lists[changed ? 'change' : line.op];
    if (words && list && !list.includes(words)) list.push(words);
  }
  if (ties && !lists.change.includes('NPCs')) lists.change.push('NPCs');
  const town = after?.name || before?.name || '';
  const left = [];
  /** @type {string[]} */
  const warn = [];
  for (const line of step.left) {
    const place = leftPlace(line.cause, named(line.thing) || '', town, typeof line.where === 'string' ? line.where : '');
    if (!place) continue;
    if ('warn' in place) { if (!warn.includes(place.warn)) warn.push(place.warn); continue; }
    if ('changed' in place) { if (!lists.change.includes(place.changed)) lists.change.push(place.changed); continue; }
    if (!left.includes(place.left)) left.push(place.left);
  }
  return { added: aToZ(lists.add), changed: aToZ(lists.change.filter((w) => !lists.add.includes(w) && !lists.remove.includes(w))), removed: aToZ(lists.remove), left: aToZ(left), warn };
}

/** Is this added or removed thing the choice itself? The column tells what follows from a choice, never the names the page already shows chosen. */
const isChoice = (thing, change) => {
  if (change.kind === 'remove-institution') return thing?.kind === 'institution' && thing.name === change.name;
  if (change.kind === 'remove-person') return thing?.kind === 'person' && String(thing.id) === String(change.id);
  if (change.kind === 'remove-crisis') return thing?.kind === 'crisis' && thing.type === change.type;
  if (change.kind === 'remove-export' || change.kind === 'remove-import') return `remove-${thing?.kind}` === change.kind && String(thing.label).toLowerCase() === String(change.label).toLowerCase();
  if (change.kind === 'add-institution') return thing?.kind === 'institution' && thing.name === change.name;
  if (change.kind === 'add-crisis') return thing?.kind === 'crisis' && thing.type === change.type;
  return `add-${thing?.kind}` === change.kind && String(thing.label).toLowerCase() === String(change.label).toLowerCase();
};

/**
 * THE PAGE FOR A KIND: a person's one page (TOWN PAGES 4) for `person` (a new person, from the plus on the NPCs page) and
 * `person:<key>` (from the quill on a person's card); else the adding page.
 * @param {{ kind: string, saveId: string | number, onClose: () => void }} props
 */
export default function TownAddingPage(props) {
  const kind = String(props.kind || '');
  if (kind === 'rumours' || kind === 'rumours:add') return <TownRumoursPage {...props} />; // RUMOURS EDIT 1: the town's rumours, from the quill on the Rumours tab
  if (kind === 'powers') return <TownPowersPage {...props} />; // TOWN SECOND 7, unit 6: the town's powers by name, from the quill on the Power tab
  if (kind.startsWith('backs:')) return <TownBacksPage {...props} />; // TOWN SECOND 4, STEP 6: who a house backs, from the quill on its Backs line
  return kind === 'person' || kind.startsWith('person:') ? <TownPersonPage {...props} summarize={summary} /> : <AddingPage {...props} />;
}

/** A page's heading, and its search field's spoken label where it has one: adding, then removing. */
const HEADINGS = Object.freeze({
  institution: [W.addInstitution, W.removeInstitution], person: [W.addPerson, W.removePerson], crisis: [W.addCrisis, W.removeCrisis], trade: [W.addTrade, W.removeTrade],
});
const FIND = Object.freeze({ institution: W.findInstitution, trade: W.findTrade, person: W.findPerson });

/**
 * @param {{ kind: string, saveId: string | number, onClose: () => void }} props
 */
function AddingPage({ kind: asked, saveId, onClose }) {
  const removing = asked.startsWith('remove:');
  const kind = removing ? asked.slice('remove:'.length) : asked;
  const row = useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || null);
  const held = useStore((s) => s[TOWN_EDIT_KEY] || null);
  const [openFault, setOpenFault] = useState(/** @type {null | string} */ (null));
  // THE SIZE SHOWN (NO FOLDS, F1): the town's own until a maker presses another; null is all sizes
  const [sizePressed, setSize] = useState(/** @type {string | null | undefined} */ (undefined));
  const [shown, setShown] = useState(/** @type {null | (ReturnType<typeof summary> & { rulers?: Array<[string, string]> })} */ (null));
  const [saveFault, setSaveFault] = useState(/** @type {null | string} */ (null));
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const [query, setQuery] = useState('');
  // THE SIDE OF TRADE SHOWN: exports until a maker presses imports (below: where a removing page has no export, imports)
  const [sidePressed, setSide] = useState(/** @type {'export' | 'import' | null} */ (null));
  const teller = useTeller();
  const closedRef = useRef(false);

  const base = row && row.settlement && typeof row.settlement === 'object' ? row.settlement : null;
  const town = base?.name || '';
  // a person leaves a settlement of custom content as any other; no other act works on one
  const custom = useMemo(() => (base && !(removing && kind === 'person') ? holdsCustomContent(base) : false), [base, removing, kind]);
  const size = sizePressed !== undefined ? sizePressed : SIZES.includes(String(base?.tier)) ? String(base?.tier) : null;
  // EVERY NAME THE PAGE CAN SHOW, each with its fit, its change and what the column tells of it; read once: the size and the side
  // narrow what is listed, and a search looks through every size. An import the town already has is not listed, as a held export is not.
  const entries = useMemo(() => {
    if (!base || custom) return { groups: [], rows: [] };
    if (removing) { const own = removingEntries(kind, base); return { groups: [], rows: own.rows, grouped: own.groups }; }
    if (kind === 'institution') {
      const groups = institutionChoices(base).groups.map((g) => ({ category: g.category, entries: g.rows.map((c) => ({ key: c.name, name: instName(c.name, base), fits: c.fit.fits, sizes: c.sizes?.sizes || [], row: c,
        change: { kind: 'add-institution', name: c.name, ...(!c.fit.fits && c.fit.reasons.some((r) => r.code === 'absorbed-by') ? { keepApart: true } : null) } })) }));
      return { groups, rows: groups.flatMap((g) => g.entries) };
    }
    if (kind === 'crisis') return { groups: [], rows: oneRun(crisisChoices(base).rows.map((c) => ({ key: c.type, name: crisisName(c.type), fits: c.fit.fits, row: c, change: { kind: 'add-crisis', type: c.type } }))) };
    const good = (of, r) => ({ key: `${of}:${r.label}`, name: String(goodNamePrinted(r.label)), fits: r.fit.fits, side: of, label: r.label, row: r, change: { kind: `add-${of}`, label: r.label } });
    return { groups: [], rows: [...goodChoices(base).groups.flatMap((g) => g.rows).map((r) => good('export', r)),
      ...importChoices().map((label) => ({ label, fit: importFit(base, label) })).filter((r) => !r.fit.reasons.some((x) => x.code === 'already-held')).map((r) => good('import', r))] };
  }, [base, custom, kind, removing]);
  const side = sidePressed ?? (removing && kind === 'trade' && !entries.rows.some((e) => e.side === 'export') ? 'import' : 'export');
  const entryOf = useMemo(() => new Map(entries.rows.map((e) => [e.key, e])), [entries]);
  const heading = (HEADINGS[/** @type {keyof typeof HEADINGS} */ (kind)] || HEADINGS.institution)[removing ? 1 : 0];
  // THE SEARCH FIELD (TOWN SECOND 2, STEP 2, R5): what is listed, the best match first, black and red alike; never what may be added
  const listable = useMemo(() => (kind === 'trade' ? entries.rows.filter((e) => e.side === side) : entries.rows), [entries, kind, side]);
  const found = useMemo(() => (kind === 'institution' ? rankAddingRows(listable, query, (e) => [e.name, e.row.name], (e) => servicesOfInstitution(e.row.name), (e) => isHeldRow(e.row.name))
    : kind === 'trade' ? rankAddingRows(listable, query, (e) => [e.name, e.label])
      : kind === 'person' ? rankAddingRows(listable, query, (e) => [e.name], (e) => [e.row.title, e.row.role, e.row.institution?.key].filter(Boolean).map(String)) : null), [kind, listable, query]);
  /** THE GROUPS AS DRAWN (addingGroups.js): a search's one run has no word over it, nor have the crises. */
  const groups = useMemo(() => (found ? [{ id: '', word: '', entries: found }]
    : entries.grouped ? entries.grouped(listable)
    : kind === 'trade' ? goodGroups(listable)
      : kind === 'crisis' ? [{ id: '', word: '', entries: entries.rows }]
        : institutionGroups(entries.groups.map((g) => ({ ...g, entries: size ? g.entries.filter((e) => e.sizes.includes(size)) : g.entries })))), [found, kind, listable, entries, size]);
  const nothing = !!found && !found.length;
  const example = removing ? groups[0]?.entries[0]?.name || listable[0]?.name || '' : '';
  const searchField = Object.hasOwn(FIND, kind) ? (
    <div className="tp-find">
      <label className="tp-find__field" htmlFor={`tp-find-${kind}`}>
        <span className="tp-find__label sr-only" id={`tp-find-${kind}-label`}>{FIND[/** @type {keyof typeof FIND} */ (kind)]}</span>
        <input id={`tp-find-${kind}`} aria-labelledby={`tp-find-${kind}-label`} className="lk-search tp-find__input" type="text" role="searchbox" autoComplete="off" spellCheck={false} value={query}
          placeholder={removing ? searchThisList(example) : kind === 'trade' ? W.searchTrade : W.searchInstitutions} onChange={(e) => setQuery(e.target.value)} />
      </label>
      {nothing && <p className="tp-line" role="status" data-town-found="none">{W.nothingFound}</p>}
    </div>
  ) : null;

  // THE WORKING COPY: begun when the page opens, thrown away when it closes unless Save wrote it
  useEffect(() => {
    const begun = beginTownEdit(get, set, saveId);
    if (!begun.ok) Promise.resolve().then(() => setOpenFault(begun.code));
    return () => { if (!closedRef.current) cancelTownEdit(get, set); };
  }, [saveId]);

  // WHAT IS CHOSEN (NO FOLDS, G3): several at once, each a step of the working copy (useChosenSteps.js). What follows from them
  // together is told when every press is worked.
  const { chosen, refused, working, press } = useChosenSteps(get, set, (laid) => {
    const told = tellTogether(laid);
    const own = removing ? 'remove' : 'add';
    const beyond = { delta: told.delta.filter((line) => line.op !== own || !laid.some((c) => isChoice(line.thing, c.change))),
      left: removing ? told.left.filter((line) => line.cause !== 'name_still_stands') : told.left }; // where a name still stands is told below, with its page
    const after = selectTownEdit(get())?.town?.settlement;
    const all = laid.length ? summary(beyond, base, after) : null;
    setShown(all && removing ? { ...all, left: [...namesTold(base, after), ...all.left], rulers: rulersTold(base, after) } : all);
  });
  const count = chosen.length;
  const chosenKeys = useMemo(() => new Set(chosen.map((c) => c.key)), [chosen]);
  const redChosen = chosen.some((c) => entryOf.get(c.key)?.fits === false);
  const refusalOf = (key) => {
    const r = refused[key];
    if (removing && /^(?:unknown_|(?:good|crisis)_not_held)/.test(r.code)) return goneAlready(town);
    // a smaller form beside its larger, chosen before it: the fit's own sentence for it
    return r.code === 'larger_form_held' ? reasonSentence({ code: 'absorbed-by', larger: Array.isArray(r.detail) ? r.detail : [] }, fitContext(entryOf.get(key)?.row || { name: r.name })) : refusalLine(r.code, town, r.detail);
  };
  const onPress = useCallback((entry, yes) => press({ key: entry.key, name: entry.name, change: entry.change }, yes), [press]);
  const close = useCallback(() => { closedRef.current = true; cancelTownEdit(get, set); onClose(); }, [onClose]);

  // THE LEAVE GUARD: while a change is taken and not saved, the site's own navigation asks once
  const clearGuard = useRef(() => {});
  useEffect(() => {
    if (!count || saving) return undefined;
    const clear = setLeaveGuard((go) => { setAsking(() => () => { closedRef.current = true; cancelTownEdit(get, set); go(); }); return false; });
    clearGuard.current = clear;
    return clear;
  }, [count, saving]);

  const onSave = async () => {
    if (working || saving || !count) return;
    setSaving(true);
    setSaveFault(null);
    const result = await saveTownEdit(get, set);
    setSaving(false);
    if (!result.ok) { setSaveFault(result.code); return; }
    clearGuard.current();
    closedRef.current = true;
    onClose();
  };
  const onCancel = () => { if (count) setAsking(() => close); else close(); };

  /** A catalogue institution's description, through the one reader of a house's description, for the maker. */
  const descOf = (choice) => institutionDescShown(choice, base, { audience: 'owner' });
  const townFacts = { townName: town, townSize: String(base?.tier || ''), population: typeof base?.population === 'number' ? base.population : null };
  const fitContext = (choice) => ({ ...townFacts,
    institution: choice.name, needs: choice.sizes?.population ?? null, record: base });

  /** WHAT THE COLUMN TELLS OF ONE NAME. @param {string} key */
  const explain = (key) => {
    const entry = entryOf.get(key);
    if (!entry) return null;
    if (removing) return removingTold(kind, entry, base, descOf);
    const { name, row: r } = entry;
    if (kind === 'crisis') return { name, desc: r.note, needs: saidOnce(r.fit.reasons.map((x) => crisisReasonSentence(x, { ...townFacts, crisis: r.type }))), notes: r.hook ? [`${W.atTable} ${r.hook}`] : [], facts: [] };
    if (kind === 'trade') {
      const [reason, fact] = entry.side === 'import' ? [importReasonSentence, importFactSentence] : [goodReasonSentence, goodFactSentence];
      return { name, needs: saidOnce(r.fit.reasons.map((x) => reason(x, townFacts))), notes: saidOnce((r.fit.facts || []).map((f) => fact(f, townFacts))), facts: [] };
    }
    return { name, desc: descOf(r), needs: saidOnce(oneLinePerFact(r.fit.reasons, fitContext(r)).map((x) => reasonSentence(x, fitContext(r)))),
      notes: saidOnce([r.required ? W.coreTitle : null, takesInSentence(r.absorbs.takesIn.filter((n) => !n.protected).map((n) => n.name), base)]), facts: factRows(r) };
  };

  const blocked = openFault || (custom ? 'custom_content_held' : null);
  // THE PAGE'S ACTIONS ARE THE BOOKMARK'S (TOWN PAGES 2, (B1) to (B3)): "Save", then "Cancel", each a line like every other action;
  // their words, states and handlers as they stood on the page's own row, which is gone.
  const saveOff = working || saving || !count || !!blocked;
  // a page the door refuses lists Cancel alone: the bookmark lists only what works on its page (the twenty-third chair, 12:41 UTC)
  // "LEAVE THIS EDIT?" ASKED IN PLACE (POP-UPS 9, unit (d); as the editing page asks it, Q15): the bookmark's Cancel line becomes
  // the question, its words and both answers letter for letter; where no bookmark stands, the page asks it at its foot.
  const ask = asking ? {
    key: 'town-leave', tone: 'warning', title: W.leaveTitle, body: W.leaveBody, cancelLabel: W.keep, confirmLabel: W.discard,
    onCancel: () => setAsking(null),
    onConfirm: () => { const go = asking; setAsking(null); clearGuard.current(); go?.(); },
  } : null;
  const acts = useMemo(() => [
    ...(blocked ? [] : [{ id: 'town-page-save', words: saving ? W.saving : W.save, onAction: onSave, disabled: saveOff }]),
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: working || saving, ask },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [asking, saving, saveOff, working, count, held, blocked]);
  const inRail = useHandRailActions(acts);
  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={heading} data-town-page={asked}>
      <div className="ek-page__top">
        <h2 className="ek-page__heading">{heading}</h2>
        {!blocked && <p className="tp-lead" data-town-stays="">{removing ? W.removeStays : W.addStays}</p>}
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, town)}</p>}
      </div>
      {blocked ? <p className="tp-line" role="status">{removing && blocked === 'custom_content_held' ? W.removeCustomContent : refusalLine(blocked, town)}</p> : (
        <div className="tp-body tp-body--names">
          <div className="tp-list">
            {searchField}
            {!removing && <RedKey town={town} />}
            {kind === 'trade' && (
              <div className="tp-sizes" role="group" aria-label={W.sides}>
                {[['export', W.exports], ['import', W.imports]].map(([id, words]) => <Button key={id} size="sm" variant={side === id ? 'primary' : 'ghost'} aria-pressed={side === id} onClick={() => setSide(id)}>{words}</Button>)}
              </div>
            )}
            {kind === 'institution' && !removing && (
              <div className="tp-sizes" role="group" aria-label={W.sizes}>
                {[null, ...SIZES].map((id) => (
                  <Button key={id || 'all'} size="sm" variant={size === id ? 'primary' : 'ghost'} aria-pressed={size === id} onClick={() => setSize(id)}>{id ? sizeWord(id) : ALL_SIZES}</Button>
                ))}
              </div>
            )}
            {/* ONE SET, the page's whole list: one name is black under the mouse, and what is chosen turns grey meanwhile, in whatever group */}
            <div data-blot-set="">
              {groups.map((g) => (
                <section key={g.id || 'one-run'} id={g.word ? `tp-class-${slugify(g.id)}` : 'tp-one-run'} data-lk-mark={g.word || undefined} className="tp-class">
                  {g.word && <h3 className="tp-class__head">{g.word}</h3>}
                  <Names entries={g.entries} chosen={chosenKeys} onPress={onPress} says={teller.says} />
                </section>
              ))}
            </div>
          </div>
          <aside className="tp-pick">
            <Told teller={teller} explain={explain} />
            <div className="tp-follows" aria-live="polite">
              <p className="tp-changes__head">{W.changes}</p>
              {Object.keys(refused).map((key) => <p key={key} className="tp-line" role="status" data-town-refusal={key}>{refused[key].name}: {refusalOf(key)}</p>)}
              {removing && working && <p className="tp-changes__run" role="status" data-town-working="">{W.working}</p>}
              {!count && <p className="tp-changes__run" data-town-nothing-chosen="">{W.nothingChosen}</p>}
              {redChosen && <p className="tp-warning" data-town-may-stop="">{mayStopLine(town)}</p>}
              {count > 0 && shown && (
                <div className="tp-changes">
                  {shown.warn.length > 0 && <div className="tp-warn" role="note" data-town-warn="">{shown.warn.map((w) => <p key={w} className="tp-warning">{w}</p>)}</div>}
                  {(shown.rulers || []).map(([label, line]) => (
                    <div key={`ruler:${label}`} className="tp-changes__part" data-town-ruler-now={label}>
                      <p className="tp-changes__label">{label}</p>
                      <p className="tp-changes__run">{line}</p>
                    </div>
                  ))}
                  {(removing ? [[W.alsoRemoved, shown.removed], [W.alsoAdded, shown.added], [W.changed, shown.changed]] : [[W.alsoAdded, shown.added], [W.removed, shown.removed], [W.changed, shown.changed]]).filter(([, list]) => list.length).map(([label, list]) => (
                    <div key={label} className="tp-changes__part">
                      <p className="tp-changes__label">{label}</p>
                      <p className="tp-changes__run">{list.join(', ')}</p>
                    </div>
                  ))}
                  {removing && shown.left.length > 0 && (
                    <div className="tp-changes__part" data-town-left="">
                      <p className="tp-changes__label">{W.leftAsItWas}</p>
                      {shown.left.map((line) => <p key={line} className="tp-changes__run">{line}</p>)}
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
      {ask && !inRail && (() => { const { key, ...q } = ask; return <InPlaceQuestion key={key} {...q} />; })()}
    </Surface>
  );
}
