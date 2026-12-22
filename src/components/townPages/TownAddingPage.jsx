import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Button from '../primitives/Button.jsx';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { beginTownEdit, applyTownEditChange, stepBackTownEdit, saveTownEdit, cancelTownEdit, selectTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { institutionChoices } from '../../domain/townEdit/institutionChoices.js';
import { crisisChoices } from '../../domain/townEdit/crisisChoices.js';
import { goodChoices } from '../../domain/townEdit/goodFit.js';
import { importChoices } from '../../domain/townEdit/houseGoods.js';
import { importFit } from '../../domain/townEdit/importFit.js';
import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import { holdsCustomContent } from '../../domain/townEdit/houseWorking.js';
import { institutionFacts } from '../../domain/compendium/institutionFacts.js';
import { institutionDisplayName, institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { institutionDescShown } from '../../domain/display/institutionDescShown.js';
import { slugify } from '../../kernel/slugify.js';
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { sizeSpan, PEOPLE_LABEL, peopleValue, ALL_SIZES, reasonSentence, sizeNote, takesInSentence, ADD_ANYWAY, forceWarning, crisisReasonSentence, crisisForceWarning, goodReasonSentence, goodFactSentence, goodImportedSentence, goodForceWarning, importReasonSentence, importFactSentence, importForceWarning } from '../../copy/townFit.js';
import { TOWN_PAGE_WORDS as W, partPage, exportLine, importLine, leftPlace, refusalLine, alreadyHasLine, powerGoneLine, powerLine, newPersonLine } from '../../copy/townPages.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { printedGroupingOf } from '../../data/categoryVocabulary.js';
import { goodListed } from '../../domain/townEdit/goodsListed.js';
import { institutionSizes } from '../../domain/townEdit/institutionSizes.js';
import { reconcileTradeLists } from '../../domain/region/goodsCatalog.js';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import './townPages.css';
import TownPersonPage from './TownPersonPage.jsx';
import TownBacksPage from './TownBacksPage.jsx';
import TownPowersPage from './TownPowersPage.jsx';
import TownRumoursPage from './TownRumoursPage.jsx'; // RUMOURS EDIT 1
import { rankAddingRows, servicesOfInstitution, isHeldRow, heldNamed } from './addingSearch.js';
import { sentenceCase } from '../../design/organic/deviceChoices.js';

/**
 * townPages/TownAddingPage.jsx: AN ADDING PAGE OF EDIT MODE (TOWN PAGES 1; the town chair's seating message of 2026-12-19).
 * Drawn by the dossier (OutputContainer.jsx) in the tab's place, inside the dossier's bookmark, when the maker presses a plus
 * mark; a state of the page, never a route. Its chunk is loaded only when it opens, and with it the working copy
 * (`store/townEditSession.js`), which loads the door at the first change.
 *
 * THE GUARANTEE (the seating message, point 1): what this page writes is one change to the maker's own save through the one
 * door. It writes nothing itself: it begins the working copy, takes ONE change through it (`applyTownEditChange`, which asks
 * `applyTownChange` and nothing else), steps that change back before another pick, and ends by the working copy's Save or
 * Cancel. Nothing is excluded: a pick that does not fit shows the fit's reasons and warning, and "Add anyway" forces it.
 * What a pick changes (the door's delta) and what it leaves as it was (its `left`) are shown before Save. Codes are never
 * printed (copy/townPages.js).
 */

const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const sizeWord = (id) => SIZE_LABEL[/** @type {keyof typeof SIZE_LABEL} */ (id)] || id;
const cap = (w) => String(w || '').charAt(0).toUpperCase() + String(w || '').slice(1);
/** An institution's name as the dossier prints it for this town (the label seam read through the door). */
const instName = (name, town) => institutionHouseLabelShownIn(String(name || ''), town) || String(name || '');
/** A role as a maker reads it ("the miller" as "Miller"). */
const roleOf = (role) => cap(String(role || '').replace(/^the\s+/i, ''));
/** One thing of a delta by its own record, not by what it prints. */
const identityOf = (thing) => `${thing?.kind}\u0000${thing?.name ?? thing?.label ?? thing?.id ?? thing?.type ?? ''}`;
/** A crisis's name as the Compendium prints it (TOWN PAGES 3). @param {string} type */
// (T6, STEP 5) a crisis's name in sentence case, as the page's other labels; the stored label is not changed
const crisisName = (type) => sentenceCase(String(STRESS_TYPE_MAP[/** @type {keyof typeof STRESS_TYPE_MAP} */ (type)]?.label || type || ''));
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
  const said = (/** @type {string} */ code) => reasons.some((r) => r.code === code);
  const larger = reasons.filter((r) => r.code === 'absorbed-by').flatMap((r) => r.larger || []);
  return reasons.filter((r) => !(sizeSaysPeople && r.code === 'population' && r.needs === ctx.needs
    && reasons.findIndex((x) => x.code === 'size-above') < reasons.indexOf(r))
    // AND WHERE ONE LINE ALREADY SAYS WHAT ANOTHER WOULD (row 387)
    && !(r.code === 'group-seat-held' && larger.includes(r.holder))
    && !(r.code === 'never-offered' && r.cause === 'route' && said('route-needed'))
    && !(r.code === 'route-forbidden' && said('sea-needed'))
    && !(r.code === 'land-withholds' && said('terrain-needed')));
}

/**
 * One institution's facts, as the Compendium's fold prints them (its order and its labels), each with a value.
 * @param {any} choice a row of `institutionChoices`
 * @returns {Array<[string, string]>}
 */
function factRows(choice) {
  const f = institutionFacts(/** @type {any} */ ({ name: choice.name }));
  const people = choice.sizes?.population;
  return /** @type {Array<[string, string]>} */ ([
    [PEOPLE_LABEL, typeof people === 'number' ? peopleValue(people) : ''],
    ['Priority', f.priority ? cap(f.priority) : ''],
    ['Backing', f.backing ? f.backing.map((b) => cap(b.archetype)).join(', ') : ''],
    ['Services', f.services ? f.services.map((s) => institutionDisplayName(s)).join(', ') : ''],
    ['Flows into', f.flowsInto ? f.flowsInto.join(', ') : ''],
  ].filter(([, value]) => value));
}

/**
 * The door's delta and left, as the page prints them: what is added, changed and removed, by the name the dossier prints,
 * and what is left as it was. A part of the record is named by the dossier page that shows it.
 * @param {{ delta: any[], left: any[] }} step @param {any} before the town before @param {any} after the town after
 * @param {{ withRole?: boolean }} [options] `withRole`: a person who comes is named with their role (row 396)
 */
export function summary(step, before, after, options = {}) {
  const personOfId = (id) => {
    const find = (town) => (Array.isArray(town?.npcs) ? town.npcs : []).find((p) => p && String(p.id) === String(id));
    return find(after) || find(before) || null;
  };
  const personName = (id) => personOfId(id)?.name || null;
  const named = (thing) => {
    switch (thing?.kind) {
      case 'institution': return instName(thing.name, after || before);
      case 'power': return thing.name;
      case 'person': return personName(thing.id);
      case 'export': return exportLine(goodNamePrinted(thing.label));
      case 'import': return importLine(goodNamePrinted(thing.label));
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
  // an added or a removed power says that it is one (row 395); a person who comes, their role (row 396)
  const comes = (thing) => {
    const words = named(thing);
    if (!words) return words;
    if (thing.kind === 'power') return powerLine(words);
    const role = options.withRole && thing.kind === 'person' ? roleOf(personOfId(thing.id)?.role) : '';
    return role ? newPersonLine(words, role) : words;
  };
  const lists = { add: [], change: [], remove: [] };
  let ties = false;
  // WHAT STANDS THE SAME BEFORE AND AFTER is neither added nor removed (row 378)
  const ids = (op) => new Set(step.delta.filter((l) => l.op === op && l.thing?.kind !== 'part').map((l) => identityOf(l.thing)));
  const [came, went] = [ids('add'), ids('remove')];
  /** @type {Array<{ op: string, words: string, name: string }>} */
  const houses = [];
  for (const line of step.delta) {
    if (line.thing?.kind === 'tie') { ties = true; continue; }
    const changed = line.thing?.kind === 'part' || line.op === 'change';
    if (!changed && came.has(identityOf(line.thing)) && went.has(identityOf(line.thing))) continue;
    const words = changed ? pageOf(line.thing) : line.op === 'add' || line.op === 'remove' ? comes(line.thing) : null;
    const list = lists[changed ? 'change' : line.op];
    if (words && !changed && line.thing.kind === 'institution') houses.push({ op: line.op, words, name: line.thing.name });
    if (words && list && !list.includes(words)) list.push(words);
  }
  // TWO SIZES OF ONE INSTITUTION PRINT ALIKE (row 399): each then says which settlement it is for
  for (const one of houses) {
    if (!houses.some((o) => o.op !== one.op && o.words === one.words)) continue;
    const at = institutionSizes(one.name)?.smallest;
    if (at) lists[one.op] = lists[one.op].map((w) => (w === one.words ? `${w}, for a ${sizeWord(at).toLowerCase()}` : w));
  }
  if (ties && !lists.change.includes('NPCs')) lists.change.push('NPCs');
  const town = after?.name || before?.name || '';
  const left = [];
  /** @type {string[]} */
  const warn = [];
  /** @type {Map<string, Set<string>>} */
  const gone = new Map();
  for (const line of step.left) {
    const place = leftPlace(line.cause, named(line.thing) || '', town, typeof line.where === 'string' ? line.where : '');
    if (!place) continue;
    if ('warn' in place) { if (!warn.includes(place.warn)) warn.push(place.warn); continue; }
    if ('changed' in place) { if (!lists.change.includes(place.changed)) lists.change.push(place.changed); continue; }
    if ('gone' in place) { gone.set(place.gone, (gone.get(place.gone) || new Set()).add(String(line.thing?.id))); continue; }
    if (!left.includes(place.left)) left.push(place.left);
  }
  for (const [power, people] of gone) left.push(powerGoneLine(power, people.size));
  const changedPages = lists.change.filter((w) => !lists.add.includes(w) && !lists.remove.includes(w));
  return { added: lists.add, changed: changedPages, removed: lists.remove, left: left.filter((w) => !changedPages.includes(w)), warn };
}

/**
 * ONE TRADE GOOD'S ROW (TOWN PAGES 3): its name; opened, the fit's facts, then "Add", or every reason, the warning and
 * "Add anyway".
 * @param {{ row: { label: string, fit: { fits: boolean, reasons: any[], facts?: any[] } }, side: 'export' | 'import', town: string,
 *   ctx: any, imports: string[], picked: string | null, working: boolean, onTake: (choice: any, forced: boolean) => void }} props
 */
function GoodRow({ row, side, town, ctx, imports, picked, working, onTake }) {
  const reason = side === 'import' ? importReasonSentence : goodReasonSentence;
  const fact = side === 'import' ? importFactSentence : goodFactSentence;
  const warning = side === 'import' ? importForceWarning : goodForceWarning;
  const key = `${side}:${row.label}`;
  const choice = { side, label: row.label };
  const name = String(goodNamePrinted(row.label));
  // AN EXPORT OF WHAT THE SETTLEMENT IMPORTS never enters the exports (row 416)
  const imported = side === 'export' && !reconcileTradeLists([row.label], imports).length;
  const lines = (list) => [...new Set(list.filter(Boolean))];
  return (
    <li className={picked === key ? 'tp-item tp-item--picked' : 'tp-item'} data-town-choice={key}>
      <details className="tp-fold">
        <summary aria-label={name}><span className="tp-row"><span className="tp-name">{name}</span></span></summary>
        <div className="tp-detail">
          {lines((row.fit.facts || []).map((f) => fact(f, ctx))).map((line) => <p key={line} className="tp-note">{line}</p>)}
          {imported ? (
            <div className="tp-warn" role="note">
              {lines(row.fit.reasons.map((r) => reason(r, ctx))).map((line) => <p key={line} className="tp-reason">{line}</p>)}
              <p className="tp-warning">{goodImportedSentence(town, name)}</p>
            </div>
          ) : row.fit.fits ? (
            <p className="tp-act"><Button variant="secondary" size="sm" disabled={working} onClick={() => onTake(choice, false)}>{W.add}</Button></p>
          ) : (
            <div className="tp-warn" role="note">
              {lines(row.fit.reasons.map((r) => reason(r, ctx))).map((line) => <p key={line} className="tp-reason">{line}</p>)}
              <p className="tp-warning">{warning(town)}</p>
              <p className="tp-act"><Button variant="secondary" size="sm" disabled={working} onClick={() => onTake(choice, true)}>{ADD_ANYWAY}</Button></p>
            </div>
          )}
        </div>
      </details>
    </li>
  );
}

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

/**
 * @param {{ kind: string, saveId: string | number, onClose: () => void }} props
 */
function AddingPage({ kind, saveId, onClose }) {
  const row = useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || null);
  const held = useStore((s) => s[TOWN_EDIT_KEY] || null);
  const [openFault, setOpenFault] = useState(/** @type {null | string} */ (null));
  const [size, setSize] = useState(/** @type {string | null} */ (null));
  const [picked, setPicked] = useState(/** @type {null | string} */ (null));
  const [shown, setShown] = useState(/** @type {null | ReturnType<typeof summary>} */ (null));
  const [refused, setRefused] = useState(/** @type {null | string} */ (null));
  const [saveFault, setSaveFault] = useState(/** @type {null | string} */ (null));
  const [working, setWorking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const [query, setQuery] = useState('');
  const panelRef = useRef(/** @type {HTMLElement | null} */ (null));
  const closedRef = useRef(false);

  const base = row && row.settlement && typeof row.settlement === 'object' ? row.settlement : null;
  const town = base?.name || '';
  const custom = useMemo(() => (base ? holdsCustomContent(base) : false), [base]);
  const choices = useMemo(() => (base && !custom && kind === 'institution' ? institutionChoices(base, { size }) : { count: 0, groups: [] }), [base, custom, kind, size]);
  const crises = useMemo(() => (base && !custom && kind === 'crisis' ? crisisChoices(base).rows : []), [base, custom, kind]);
  // THE TRADE GOODS (TOWN PAGES 3): the exports a maker picks from, by the chain's need, and the imports, each with its fit;
  // an import the town already has is not listed (as a held export is not)
  const goods = useMemo(() => {
    if (!base || custom || kind !== 'trade') return null;
    // THE LISTS (rows 408, 414 and 422): what can be carried, each good once
    const held = (key) => (Array.isArray(base.economicState?.[key]) ? base.economicState[key] : []);
    const imports = importChoices().filter((label) => goodListed(label, 'import', held('primaryImports')))
      .map((label) => ({ label, fit: importFit(base, label) })).filter((r) => !r.fit.reasons.some((x) => x.code === 'already-held'));
    const exports = goodChoices(base).groups
      .map((g) => ({ ...g, rows: g.rows.filter((r) => goodListed(r.label, 'export', held('primaryExports'))) })).filter((g) => g.rows.length);
    return { exports, imports };
  }, [base, custom, kind]);
  const heading = kind === 'crisis' ? W.addCrisis : kind === 'trade' ? W.addTrade : W.addInstitution;
  // THE SEARCH FIELD (TOWN SECOND 2, STEP 2, R5): what is listed, in the search's own order of relevance; never what may be added
  const foundInstitutions = useMemo(() => (kind === 'institution' ? rankAddingRows(choices.groups.flatMap((g) => g.rows), query,
    (c) => [instName(c.name, base), institutionDisplayName(c.name), c.name], (c) => servicesOfInstitution(c.name), (c) => isHeldRow(c.name)) : null), [kind, choices, query, base]);
  const foundGoods = useMemo(() => (kind === 'trade' && goods ? {
    exports: rankAddingRows(goods.exports.flatMap((g) => g.rows), query, (r) => [String(goodNamePrinted(r.label)), r.label]),
    imports: rankAddingRows(goods.imports, query, (r) => [String(goodNamePrinted(r.label)), r.label]),
  } : null), [kind, goods, query]);
  const nothing = (foundInstitutions && !foundInstitutions.length) || (foundGoods?.exports && !foundGoods.exports.length && !foundGoods.imports?.length);
  // WHAT THE SETTLEMENT ALREADY HAS, when the words typed name it (row 380): the lists leave it out
  const heldName = useMemo(() => {
    if (!base || (kind !== 'institution' && kind !== 'trade')) return null;
    const names = kind === 'institution'
      ? (Array.isArray(base.institutions) ? base.institutions : []).map((i) => instName(i?.name, base))
      : [...(base.economicState?.primaryExports || []), ...(base.economicState?.primaryImports || [])].map((g) => String(goodNamePrinted(g)));
    return heldNamed(query, names);
  }, [base, kind, query]);
  const searchField = kind === 'institution' || kind === 'trade' ? (
    <div className="tp-find">
      <label className="tp-find__field" htmlFor={`tp-find-${kind}`}>
        <span className="tp-find__label sr-only" id={`tp-find-${kind}-label`}>{kind === 'trade' ? W.findTrade : W.findInstitution}</span>
        <input id={`tp-find-${kind}`} aria-labelledby={`tp-find-${kind}-label`} className="lk-search tp-find__input" type="text" role="searchbox" autoComplete="off" spellCheck={false} value={query}
          placeholder={kind === 'trade' ? W.searchTrade : W.searchInstitutions} onChange={(e) => setQuery(e.target.value)} />
      </label>
      {heldName && <p className="tp-line" role="status" data-town-found="held">{alreadyHasLine(town, heldName)}</p>}
      {nothing && !heldName && <p className="tp-line" role="status" data-town-found="none">{kind === 'trade' ? W.noTradeGoodFound : W.noInstitutionFound}</p>}
    </div>
  ) : null;

  // THE WORKING COPY: begun when the page opens, thrown away when it closes unless Save wrote it
  useEffect(() => {
    const begun = beginTownEdit(get, set, saveId);
    if (!begun.ok) Promise.resolve().then(() => setOpenFault(begun.code));
    return () => { if (!closedRef.current) cancelTownEdit(get, set); };
  }, [saveId]);

  const count = held && Array.isArray(held.steps) ? held.steps.length : 0;
  const close = useCallback(() => { closedRef.current = true; cancelTownEdit(get, set); onClose(); }, [onClose]);

  // THE LEAVE GUARD: while a change is taken and not saved, the site's own navigation asks once
  const clearGuard = useRef(() => {});
  useEffect(() => {
    if (!count || working) return undefined;
    const clear = setLeaveGuard((go) => { setAsking(() => () => { closedRef.current = true; cancelTownEdit(get, set); go(); }); return false; });
    clearGuard.current = clear;
    return clear;
  }, [count, working]);

  /** ONE CHANGE through the working copy: the change before it stepped back first, so one change stands. */
  const take = async (choice, forced) => {
    if (working) return;
    setWorking(true);
    setRefused(null);
    setShown(null);
    setPicked(kind === 'crisis' ? choice.type : kind === 'trade' ? `${choice.side}:${choice.label}` : choice.name);
    if ((selectTownEdit(get())?.count || 0) > 0) stepBackTownEdit(get, set);
    const keepApart = kind === 'institution' && forced && choice.fit.reasons.some((r) => r.code === 'absorbed-by');
    const change = kind === 'crisis' ? { kind: 'add-crisis', type: choice.type }
      : kind === 'trade' ? { kind: choice.side === 'import' ? 'add-import' : 'add-export', label: choice.label }
      : keepApart ? { kind: 'add-institution', name: choice.name, keepApart: true } : { kind: 'add-institution', name: choice.name };
    const result = await applyTownEditChange(get, set, change);
    setWorking(false);
    if (!result.ok) { setRefused(result.code); return; }
    const now = selectTownEdit(get());
    setShown(summary({ delta: result.delta, left: result.left }, base, now?.town?.settlement, { withRole: true }));
    setTimeout(() => panelRef.current?.scrollIntoView?.({ block: 'nearest' }), 0);
  };

  const onSave = async () => {
    if (working || !count) return;
    setWorking(true);
    setSaving(true);
    setSaveFault(null);
    const result = await saveTownEdit(get, set);
    setWorking(false);
    setSaving(false);
    if (!result.ok) { setSaveFault(result.code); return; }
    clearGuard.current();
    closedRef.current = true;
    onClose();
  };
  const onCancel = () => { if (count) setAsking(() => close); else close(); };

  /** A catalogue institution's description, through the one reader of a house's description, for the maker. */
  const descOf = (choice) => institutionDescShown(choice, base, { audience: 'owner' });
  const fitContext = (choice) => ({ townName: town, townSize: String(base?.tier || ''), population: typeof base?.population === 'number' ? base.population : null,
    institution: choice.name, needs: choice.sizes?.population ?? null, record: base });

  const blocked = openFault || (custom ? 'custom_content_held' : null);
  // THE PAGE'S ACTIONS ARE THE BOOKMARK'S (TOWN PAGES 2, (B1) to (B3)): "Save", then "Cancel", each a line like every other action;
  // their words, states and handlers as they stood on the page's own row, which is gone.
  const saveOff = working || !count || !!blocked;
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
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: working, ask },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [asking, saving, saveOff, working, count, held, blocked]);
  const inRail = useHandRailActions(acts);
  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={heading} data-town-page={kind}>
      <div className="ek-page__top">
        <h2 className="ek-page__heading">{heading}</h2>
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, town)}</p>}
      </div>
      {blocked ? <p className="tp-line" role="status">{refusalLine(blocked, town)}</p> : (
        <div className="tp-body">
          {kind === 'trade' ? (
            <div className="tp-list">
              {searchField}
              {[['export', W.exports, 'tp-exports'], ['import', W.imports, 'tp-imports']].map(([side, words, id]) => {
                const ctx = { townName: town, townSize: String(base?.tier || ''), population: typeof base?.population === 'number' ? base.population : null };
                const rowOf = (row) => <GoodRow key={row.label} row={row} side={/** @type {'export' | 'import'} */ (side)} town={town} ctx={ctx} imports={base?.economicState?.primaryImports || []} picked={picked} working={working} onTake={take} />;
                const found = foundGoods ? foundGoods[side === 'export' ? 'exports' : 'imports'] : null;
                if (found && !found.length) return null;
                return (
                  <section key={side} id={id} data-lk-mark={words} className="tp-class">
                    <h3 className="tp-class__head">{words}</h3>
                    {found ? <ul className="tp-roll">{found.map(rowOf)}</ul> : side === 'export' ? (goods?.exports || []).map((g) => (
                      <div key={g.group}>
                        <p className="tp-changes__label">{printedGroupingOf(g.groupLabel)}</p>
                        <ul className="tp-roll">{g.rows.map(rowOf)}</ul>
                      </div>
                    )) : <ul className="tp-roll">{(goods?.imports || []).map(rowOf)}</ul>}
                  </section>
                );
              })}
            </div>
          ) : kind === 'crisis' ? (
            <div className="tp-list">
              <ul className="tp-roll">
                {crises.map((choice) => {
                  const ctx = { townName: town, townSize: String(base?.tier || ''), population: typeof base?.population === 'number' ? base.population : null, crisis: choice.type };
                  return (
                    <li key={choice.type} className={picked === choice.type ? 'tp-item tp-item--picked' : 'tp-item'} data-town-choice={choice.type}>
                      <details className="tp-fold">
                        <summary aria-label={sentenceCase(choice.label)}><span className="tp-row"><span className="tp-name">{sentenceCase(choice.label)}</span></span></summary>
                        <div className="tp-detail">
                          {choice.note && <p>{choice.note}</p>}
                          {choice.hook && <p>{W.atTable} {choice.hook}</p>}
                          {choice.fit.fits ? (
                            <p className="tp-act"><Button variant="secondary" size="sm" disabled={working} onClick={() => take(choice, false)}>{W.add}</Button></p>
                          ) : (
                            <div className="tp-warn" role="note">
                              {choice.fit.reasons.map((r) => crisisReasonSentence(r, ctx)).filter(Boolean).map((line) => <p key={line} className="tp-reason">{line}</p>)}
                              <p className="tp-warning">{crisisForceWarning(town)}</p>
                              <p className="tp-act"><Button variant="secondary" size="sm" disabled={working} onClick={() => take(choice, true)}>{ADD_ANYWAY}</Button></p>
                            </div>
                          )}
                        </div>
                      </details>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
          <div className="tp-list">
            {searchField}
            <div className="tp-sizes" role="group" aria-label={W.sizes}>
              {[null, ...SIZES].map((id) => (
                <Button key={id || 'all'} size="sm" variant={size === id ? 'primary' : 'ghost'} aria-pressed={size === id} onClick={() => setSize(id)}>{id ? sizeWord(id) : ALL_SIZES}</Button>
              ))}
            </div>
            {(foundInstitutions ? (foundInstitutions.length ? [{ category: '', rows: foundInstitutions }] : []) : choices.groups).map((g) => (
              <section key={g.category || 'found'} id={g.category ? `tp-class-${slugify(g.category)}` : 'tp-found'} data-lk-mark={g.category ? printedGroupingOf(g.category) : undefined} className="tp-class">
                {g.category && <h3 className="tp-class__head">{printedGroupingOf(g.category)}</h3>}
                <ul className="tp-roll">
                  <li className="tp-rollhead" aria-hidden="true">{W.size}</li>
                  {g.rows.map((choice) => {
                    const facts = factRows(choice);
                    const note = sizeNote(choice.fit.sizeSteps);
                    const takesIn = takesInSentence(choice.absorbs.takesIn.filter((n) => !n.protected).map((n) => n.name), base, choice.name);
                    // the row's spoken name, its parts apart (row 394)
                    const spoken = [`${instName(choice.name, base)}${choice.required ? `, ${W.core.toLowerCase()}` : ''}.`, note, choice.sizes ? `${W.size}: ${sizeSpan(choice.sizes)}` : ''].filter(Boolean).join(' ');
                    const isPicked = picked === choice.name;
                    return (
                      <li key={choice.name} className={isPicked ? 'tp-item tp-item--picked' : 'tp-item'} data-town-choice={choice.name}>
                        <details className="tp-fold">
                          <summary aria-label={spoken}>
                            <span className="tp-row">
                              <span><span className="tp-name">{instName(choice.name, base)}</span>{choice.required && <span className="tp-core" title={W.coreTitle}>{W.core}</span>}
                                {note && <span className="tp-note tp-note--row">{note}</span>}</span>
                              {choice.sizes && <span className="tp-fact"><span className="sr-only">{`${W.size}: `}</span>{sizeSpan(choice.sizes)}</span>}
                            </span>
                          </summary>
                          <div className="tp-detail">
                            {descOf(choice) && <p>{descOf(choice)}</p>}
                            {choice.required && <p className="tp-note">{W.coreTitle}</p>}
                            {facts.length > 0 && <dl className="tp-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
                            {takesIn && <p className="tp-note">{takesIn}</p>}
                            {choice.fit.fits ? (
                              <p className="tp-act"><Button variant="secondary" size="sm" disabled={working} onClick={() => take(choice, false)}>{W.add}</Button></p>
                            ) : (
                              <div className="tp-warn" role="note">
                                {oneLinePerFact(choice.fit.reasons, fitContext(choice)).map((r) => reasonSentence(r, fitContext(choice))).filter(Boolean).map((line) => <p key={line} className="tp-reason">{line}</p>)}
                                <p className="tp-warning">{forceWarning(town, choice.fit.reasons.some((r) => r.forgeRefuses))}</p>
                                <p className="tp-act"><Button variant="secondary" size="sm" disabled={working} onClick={() => take(choice, true)}>{ADD_ANYWAY}</Button></p>
                              </div>
                            )}
                          </div>
                        </details>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
          )}
          <aside className="tp-pick" ref={panelRef} aria-live="polite">
            {picked && (refused || shown) && (
              <>
                <h3 className="tp-pick__head">{kind === 'crisis' ? crisisName(picked) : kind === 'trade' ? String(goodNamePrinted(String(picked).replace(/^(export|import):/, ''))) : instName(picked, base)}</h3>
                {refused && <p className="tp-line" role="status" data-town-refusal={refused}>{refusalLine(refused, town)}</p>}
                {shown && (
                  <div className="tp-changes">
                    {shown.warn.length > 0 && <div className="tp-warn" role="note" data-town-warn="">{shown.warn.map((w) => <p key={w} className="tp-warning">{w}</p>)}</div>}
                    <p className="tp-changes__head">{W.changes}</p>
                    <p className="tp-note">{W.oneAtATime}</p>
                    {[[W.added, shown.added], [W.changed, shown.changed], [W.removed, shown.removed], [W.leftAsItWas, shown.left]].filter(([, list]) => list.length).map(([label, list]) => (
                      <div key={label} className="tp-changes__part">
                        <p className="tp-changes__label">{label}</p>
                        <ul className="tp-changes__list">{list.map((w) => <li key={w}>{w}</li>)}</ul>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </aside>
        </div>
      )}
      {ask && !inRail && (() => { const { key, ...q } = ask; return <InPlaceQuestion key={key} {...q} />; })()}
    </Surface>
  );
}
