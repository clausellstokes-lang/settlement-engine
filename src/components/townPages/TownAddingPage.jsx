import { useCallback, useEffect, useMemo, useRef, useState } from 'react'; import { townPageCode } from '../../lib/usageReasons.js'; import { usedTool } from '../../lib/usage.js';
import Button from '../primitives/Button.jsx';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { beginTownEdit, saveTownEdit, cancelTownEdit, selectTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { tellBroken } from '../../lib/brokenDossier.js';
import { institutionChoices } from '../../domain/townEdit/institutionChoices.js';
import { crisisChoices } from '../../domain/townEdit/crisisChoices.js';
import { goodChoices } from '../../domain/townEdit/goodFit.js';
import { importChoices } from '../../domain/townEdit/houseGoods.js';
import { importFit } from '../../domain/townEdit/importFit.js';
import { holdsCustomContent } from '../../domain/townEdit/houseWorking.js';
import { institutionFacts, backingNames } from '../../domain/compendium/institutionFacts.js';
import { institutionDisplayName, institutionDisplayNameShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { houseDesc } from './houseDesc.js';
import { slugify } from '../../kernel/slugify.js';
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { sizeSpan, PEOPLE_LABEL, peopleValue, ALL_SIZES, reasonSentence, takesInSentence, goodImportedSentence, crisisReasonSentence, goodReasonSentence, goodFactSentence, importReasonSentence, importFactSentence } from '../../copy/townFit.js';
import { TOWN_PAGE_WORDS as W, goodTells, refusalLine, mayStopLine, goneAlready } from '../../copy/townPages.js';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import './townPages.css';
import SaveLine, { RowLines } from './SaveLine.jsx';
import TownPersonPage from './TownPersonPage.jsx';
import TownBacksPage from './TownBacksPage.jsx';
import TownPowersPage from './TownPowersPage.jsx';
import TownRumoursPage from './TownRumoursPage.jsx'; // RUMOURS EDIT 1
import TownPlacePage from './TownPlacePage.jsx';
import TownResourcesPage from './TownResourcesPage.jsx';
import { institutionGroups, goodGroups, oneRun, saidOnce } from './addingGroups.js';
import { Names, Told, RedKey } from './AddingNames.jsx';
import { useTeller } from './useTeller.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js'; import { tradeMarkOf } from '../../domain/display/tradeListDisplay.js';
import { goodListed, heldGoods } from '../../domain/townEdit/goodsListed.js';
import { reconcileTradeLists } from '../../domain/region/goodsCatalog.js';
import { useChosenSteps, tellTogether } from './useChosenSteps.js';
import { findAddingRows, goodThing, institutionThing, isHeldRow } from './addingSearch.js';
import { RELATED_WORD } from '../../copy/searchPage.js';
import { useSearchIdeas } from '../../hooks/useSearchIdeas.js';
import { printedGroupingOf } from '../../data/categoryVocabulary.js';
import { institutionFit } from '../../domain/townEdit/institutionFit.js';
import { heldEntries, heldTold } from './heldNames.js'; import { countPicked, measureSaved } from './pickedNames.js'; // REMOVING 1
import WhatChanges from './WhatChanges.jsx';
import { toldWhole } from './toldWhole.js';
import { aToZ, crisisName, forItsSize, instName, summary } from './changeSummary.js';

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
 * THE PAGE CHANGES ITS KIND: IT ADDS AND IT TAKES OUT (REMOVING 1; the owner's words of about 07:56 UTC on 2026-12-22, "the same pages can
 * both add and remove institutions and see the net changes on the side ... It removes anything selected"). The settlement's own names
 * (heldNames.js) stand in the same list and are chosen when the page opens. A press on a name the settlement has takes it out, a press on any
 * other puts it in, a second press takes that press back: each press one step of the working copy. What is taken out keeps a grey blot (the
 * owner's words of about 05:05 UTC on 2026-12-24); "What changes" tells of both together.
 */

/** The group of what only belongs to the words of the search; it names no action, so it is none of the bookmark's lines. */
const RELATED_GROUP = 'related';
const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const sizeWord = (id) => SIZE_LABEL[/** @type {keyof typeof SIZE_LABEL} */ (id)] || id;
const cap = (w) => String(w || '').charAt(0).toUpperCase() + String(w || '').slice(1);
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

/** The most names of a run printed here; the Compendium prints the whole run. */
const NAMES_SHOWN = 8;
/** @param {string[]} names */
const firstNames = (names) => (names.length > NAMES_SHOWN ? `${names.slice(0, NAMES_SHOWN).join(', ')} and ${names.length - NAMES_SHOWN} more` : names.join(', '));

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
    ['Backs', f.backing ? backingNames(f.backing).join(', ') : ''],
    ['Services', f.services ? aToZ(f.services.map((s) => institutionDisplayName(s))).join(', ') : ''],
    ['Needs', f.needs ?? ''],
    ['Makes', f.makes ?? ''],
    ['Flows into', f.flowsInto ? firstNames(f.flowsInto.map((t) => t.printed)) : ''],
  ].filter(([, value]) => value));
}

export { summary };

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

/** The import that stands in an export's way, as a sentence names it. @param {string} label */
const importNamed = (label) => { const said = String(goodNamePrinted(tradeMarkOf(label).label)); return `${said.charAt(0).toLowerCase()}${said.slice(1)}`; };

/**
 * THE PAGE FOR A KIND: a person's one page (TOWN PAGES 4) for `person` (a new person, from the plus on the NPCs page) and
 * `person:<key>` (from the quill on a person's card); else the adding page.
 * @param {{ kind: string, saveId: string | number, onClose: () => void }} props
 */
export default function TownAddingPage(props) {
  // each page belongs to its settlement: handed another, it begins anew, and what was still being worked for the first lands nowhere
  return <PageOfKind key={`${props.kind} ${props.saveId}`} {...props} />;
}

/** @param {{ kind: string, saveId: string | number, onClose: () => void }} props */
function PageOfKind(props) {
  const kind = String(props.kind || '');
  if (kind === 'rumours:add' || kind.startsWith('rumour:')) return <TownRumoursPage {...props} />; // RUMOURS EDIT 1, REMOVING 1: a new rumour, and one rumour from its quill
  if (kind === 'powers') return <TownPowersPage {...props} />; // TOWN SECOND 7, unit 6: the town's powers by name, from the quill on the Power tab
  if (kind === 'place') return <TownPlacePage {...props} />; // the owner's orders 98 and 99 of 2026-12-24: the settlement itself, from its Overview
  if (kind === 'resources') return <TownResourcesPage {...props} />; // the same orders: its resources
  if (kind.startsWith('backs:')) return <TownBacksPage {...props} />; // TOWN SECOND 4, STEP 6: who a house backs, from the quill on its Backs line
  return kind === 'person' || kind.startsWith('person:') ? <TownPersonPage {...props} summarize={summary} /> : <AddingPage {...props} />;
}

/** A page's heading, the bookmark's own words for it (REMOVING 1). */
const HEADINGS = Object.freeze({ institution: W.changeInstitutions, crisis: W.changeCrises, trade: W.changeTrade });

/**
 * @param {{ kind: string, saveId: string | number, onClose: () => void }} props
 */
function AddingPage({ kind, saveId, onClose }) {
  const row = useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || null);
  const held = useStore((s) => s[TOWN_EDIT_KEY] || null);
  const [openFault, setOpenFault] = useState(/** @type {null | string} */ (null));
  // THE SIZE SHOWN (NO FOLDS, F1): the town's own until a maker presses another; null is all sizes
  const [sizePressed, setSize] = useState(/** @type {string | null | undefined} */ (undefined));
  const [shown, setShown] = useState(/** @type {null | ReturnType<typeof toldWhole>} */ (null));
  const [saveFault, setSaveFault] = useState(/** @type {null | string} */ (null));
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const [query, setQuery] = useState('');
  // THE SIDE OF TRADE SHOWN: exports until a maker presses imports
  const [side, setSide] = useState(/** @type {'export' | 'import'} */ ('export'));
  const teller = useTeller();
  const closedRef = useRef(false);

  const base = useTelling(row && row.settlement && typeof row.settlement === 'object' ? row.settlement : null); // SAMPLE WORDS: a held name is told in the words its own page prints
  const town = base?.name || '';
  const custom = useMemo(() => (base ? holdsCustomContent(base) : false), [base]);
  const size = sizePressed !== undefined ? sizePressed : SIZES.includes(String(base?.tier)) ? String(base?.tier) : null;
  // EVERY NAME THE PAGE CAN SHOW, the settlement's own first, each with its fit, its change and what the column tells of it; read once: the
  // size and the side narrow what is listed (never the settlement's own), and a search looks through every size
  const entries = useMemo(() => {
    if (!base || custom) return [];
    const held = heldEntries(kind, base).map((e) => (kind === 'institution' ? { ...e, name: instName(e.row.name, base) } : e));
    // a name that prints as one the settlement has is not offered beside it: one word stands once in its list; another size of an
    // institution it has, which prints alike but for the catalogue's figures, is offered (row 391)
    const wordOf = (e) => `${e.side || ''}:${(kind === 'institution' ? institutionDisplayNameShownIn(String(e.row.name), base) || e.name : e.name).toLowerCase()}`;
    const printed = new Set(held.map(wordOf));
    const other = (rows) => rows.filter((e) => !printed.has(wordOf(e)));
    if (kind === 'institution') {
      const absorbed = (fit) => !fit.fits && fit.reasons.some((r) => r.code === 'absorbed-by');
      const change = (name, fit) => ({ kind: 'add-institution', name, ...(absorbed(fit) ? { keepApart: true } : null) });
      // the catalogue's names first, so that a group keeps the catalogue's word for its address
      const all = [...other(institutionChoices(base).groups.flatMap((g) => g.rows.map((c) => ({ key: c.name, name: instName(c.name, base), fits: c.fit.fits, category: g.category, sizes: c.sizes?.sizes || [], row: c, change: change(c.name, c.fit),
        // kept apart from its larger form only while that form stands: read again as the choice is laid, for it may just have been taken out
        ...(absorbed(c.fit) ? { anew: (now) => change(c.name, now ? institutionFit(now, c.name) : c.fit) } : null) })))), ...held];
      const times = new Map();
      for (const e of all) times.set(e.name, (times.get(e.name) || 0) + 1);
      return all.map((e) => (times.get(e.name) > 1 ? { ...e, name: forItsSize(e.name, e.row.name) } : e));
    }
    if (kind === 'crisis') return [...held, ...crisisChoices(base).rows.map((c) => ({ key: c.type, name: crisisName(c.type), fits: c.fit.fits, row: c, change: { kind: 'add-crisis', type: c.type } }))];
    // THE LISTS (rows 408, 414 and 422): what can be carried, each good once
    const has = heldGoods(base);
    // AN EXPORT OF WHAT THE SETTLEMENT IMPORTS never enters the exports (row 416): the column says so of its name, which stands in red
    const barred = (of, r) => (of === 'export' ? has.imports.find((held) => !reconcileTradeLists([r.label], [held]).length) || '' : '');
    const good = (of, r) => ({ key: `${of}:${r.label}`, name: String(goodNamePrinted(r.label)), fits: r.fit.fits && !barred(of, r), barred: barred(of, r), side: of, label: r.label, row: r, change: { kind: `add-${of}`, label: r.label } });
    return [...held, ...other([...goodChoices(base).groups.flatMap((g) => g.rows).filter((r) => goodListed(r.label, 'export', has.exports)).map((r) => good('export', r)),
      ...importChoices().filter((label) => goodListed(label, 'import', has.imports)).map((label) => ({ label, fit: importFit(base, label) })).filter((r) => !r.fit.reasons.some((x) => x.code === 'already-held')).map((r) => good('import', r))])];
  }, [base, custom, kind]);
  const entryOf = useMemo(() => new Map(entries.map((e) => [e.key, e])), [entries]);
  const heading = HEADINGS[/** @type {keyof typeof HEADINGS} */ (kind)] || HEADINGS.institution;
  // THE SEARCH FIELD (TOWN SECOND 2, STEP 2, R5): what is listed, the best match first, black and red alike; never what may be added
  const listable = useMemo(() => (kind === 'trade' ? entries.filter((e) => e.side === side) : entries), [entries, kind, side]);
  const ideas = useSearchIdeas(!!query);
  // `ideas`: asked anew once the table of themes is there
  const found = useMemo(() => (kind === 'institution' ? findAddingRows(listable, query, (e) => institutionThing(e.row.name, { names: [e.name], kinds: [e.category].filter(Boolean).map(printedGroupingOf) }), (e) => isHeldRow(e.row.name))
    : kind === 'trade' ? findAddingRows(listable, query, (e) => goodThing(e.label || e.name, { names: [e.name] })) : null), [kind, listable, query, ideas]);
  /** THE GROUPS AS DRAWN (addingGroups.js): a search's one run has no word over it (what only belongs to the words typed stands after it under the site's one word for that), nor have the crises. */
  const groups = useMemo(() => (found ? [{ id: '', word: '', entries: found.rows }, ...(found.related.length ? [{ id: RELATED_GROUP, word: RELATED_WORD, entries: found.related }] : [])]
    : kind === 'trade' ? goodGroups(listable)
      : kind === 'crisis' ? [{ id: '', word: '', entries: oneRun(entries) }]
        : institutionGroups(size ? entries.filter((e) => e.held || e.sizes.includes(size)) : entries)), [found, kind, listable, entries, size]);
  const nothing = !!found && !found.rows.length && !found.related.length;
  const searchField = kind === 'institution' || kind === 'trade' ? (
    <div className="tp-find">
      <label className="tp-find__field" htmlFor={`tp-find-${kind}`}>
        <span className="tp-find__label sr-only" id={`tp-find-${kind}-label`}>{kind === 'trade' ? W.findTrade : W.findInstitution}</span>
        <input id={`tp-find-${kind}`} aria-labelledby={`tp-find-${kind}-label`} className="lk-search tp-find__input" type="text" role="searchbox" autoComplete="off" spellCheck={false} value={query}
          placeholder={kind === 'trade' ? W.searchTrade : W.searchInstitutions} onChange={(e) => setQuery(e.target.value)} />
      </label>
      {nothing && <p className="tp-line" role="status" data-town-found="none">{kind === 'trade' ? W.noTradeGoodFound : W.noInstitutionFound}</p>}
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
    setShown(laid.length ? toldWhole(tellTogether(laid), (line) => laid.some((c) => line.op === (String(c.change.kind).startsWith('remove') ? 'remove' : 'add') && isChoice(line.thing, c.change)),
      base, selectTownEdit(get())?.town?.settlement,
      (told, before, after) => summary(told, before, after, { withRole: true, beside: laid.filter((c) => String(c.change.kind).endsWith('-institution')).map((c) => String(c.change.name)) }), { things: true }) : null);
  });
  const count = chosen.length;
  // BLACK IS WHAT THE SETTLEMENT WILL HAVE: its own names but those pressed out, and those pressed in
  const chosenKeys = useMemo(() => {
    const pressed = new Set(chosen.map((c) => c.key));
    return new Set(entries.filter((e) => !!e.held !== pressed.has(e.key)).map((e) => e.key));
  }, [chosen, entries]);
  const hadKeys = useMemo(() => new Set(entries.filter((e) => e.held).map((e) => e.key)), [entries]);
  const redChosen = chosen.some((c) => entryOf.get(c.key)?.fits === false);
  const refusalOf = (key) => {
    const r = refused[key];
    if (entryOf.get(key)?.held && /^(?:unknown_|(?:good|crisis)_not_held)/.test(r.code)) return goneAlready(town); // it left with an earlier choice
    // a smaller form beside its larger, chosen before it: the fit's own sentence for it
    return r.code === 'larger_form_held' ? reasonSentence({ code: 'absorbed-by', larger: Array.isArray(r.detail) ? r.detail : [] }, fitContext(entryOf.get(key)?.row || { name: r.name })) : refusalLine(r.code, town, r.code === 'server_version' ? count > 0 : r.detail);
  };
  const onPress = useCallback((entry, black) => press({ key: entry.key, name: entry.name, change: entry.change, anew: entry.anew }, entry.held ? !black : black), [press]);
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
    try {
      const result = await saveTownEdit(get, set);
      if (!result.ok) { setSaveFault(result.code); return; }
      clearGuard.current();
      closedRef.current = true;
      onClose();
      usedTool('town_page', 'save', { part: townPageCode(kind) }); countPicked(base, chosen.map((c) => c.change)); measureSaved(get(), saveId);
    } catch (error) {
      setSaveFault('save_failed'); tellBroken('edit.page', error, base?._seed);
    } finally { setSaving(false); }
  };
  const onCancel = () => { usedTool('town_page', 'cancel', { part: townPageCode(kind) }); if (count) setAsking(() => close); else close(); };

  /** A catalogue institution's description, through the one reader of a house's description, for the maker. */
  const descOf = (choice) => houseDesc(choice, base);
  const townFacts = { townName: town, townSize: String(base?.tier || ''), population: typeof base?.population === 'number' ? base.population : null };
  const fitContext = (choice) => ({ ...townFacts,
    institution: choice.name, needs: choice.sizes?.population ?? null, record: base });

  /** WHAT THE COLUMN TELLS OF ONE NAME. @param {string} key */
  const explain = (key) => {
    const entry = entryOf.get(key);
    if (!entry) return null;
    if (entry.held) return heldTold(kind, entry, base, descOf);
    const { name, row: r } = entry;
    if (kind === 'crisis') return { name, desc: r.note, needs: saidOnce(r.fit.reasons.map((x) => crisisReasonSentence(x, { ...townFacts, crisis: r.type }))), notes: r.hook ? [`${W.atTable} ${r.hook}`] : [], facts: [] };
    if (kind === 'trade') {
      const [reason, fact] = entry.side === 'import' ? [importReasonSentence, importFactSentence] : [goodReasonSentence, goodFactSentence];
      return { name, desc: entry.fits ? goodTells(town, entry.side, false) : null, needs: saidOnce([...r.fit.reasons.map((x) => reason(x, townFacts)), entry.barred ? goodImportedSentence(town, importNamed(entry.barred)) : null]), notes: saidOnce((r.fit.facts || []).map((f) => fact(f, townFacts))), facts: [] };
    }
    return { name, desc: descOf(r), needs: saidOnce(oneLinePerFact(r.fit.reasons, fitContext(r)).map((x) => reasonSentence(x, fitContext(r)))),
      notes: saidOnce([r.required ? W.coreTitle : null, takesInSentence(r.absorbs.takesIn.filter((n) => !n.protected).map((n) => n.name), base, r.name)]), facts: factRows(r) };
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
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={heading} data-town-page={kind}>
      <div className="ek-page__top">
        <h2 className="ek-page__heading">{heading}</h2><RowLines />
        <SaveLine inRail={inRail} acts={acts} lead={W.savePlaceNames} />
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, town)}</p>}
      </div>
      {blocked ? <p className="tp-line" role="status">{refusalLine(blocked, town)}</p> : (
        <div className="tp-body tp-body--names">
          <div className="tp-list">
            {searchField}
            <RedKey town={town} />
            {kind === 'trade' && (
              <div className="tp-sizes" role="group" aria-label={W.sides} data-blot-set="">
                {[['export', W.exports], ['import', W.imports]].map(([id, words]) => <Button key={id} size="sm" variant={side === id ? 'primary' : 'ghost'} aria-pressed={side === id} onClick={() => setSide(id)}>{words}</Button>)}
              </div>
            )}
            {kind === 'institution' && (
              <div className="tp-sizes" role="group" aria-label={W.sizes} data-blot-set="">
                {[null, ...SIZES].map((id) => (
                  <Button key={id || 'all'} size="sm" variant={size === id ? 'primary' : 'ghost'} aria-pressed={size === id} onClick={() => setSize(id)}>{id ? sizeWord(id) : ALL_SIZES}</Button>
                ))}
              </div>
            )}
            {/* DOZENS STAND CHOSEN: under the mouse a name not chosen is black and a chosen one grey, and no other name turns (styles/blot.css, (b)) */}
            <div data-blot-each="">
              {groups.map((g) => (
                <section key={g.id || 'one-run'} id={g.word ? `tp-class-${slugify(g.id)}` : 'tp-one-run'} data-lk-mark={g.word || heading} className="tp-class">
                  {g.word && <h3 className="tp-class__head">{g.word}</h3>}
                  <Names entries={g.entries} chosen={chosenKeys} had={hadKeys} onPress={onPress} says={teller.says} />
                </section>
              ))}
            </div>
          </div>
          <aside className="tp-pick">
            <Told teller={teller} explain={explain} />
            <div className="tp-follows" aria-live="polite">
              <p className="tp-changes__head">{W.changes}</p>
              {Object.keys(refused).map((key) => <p key={key} className="tp-line" role="status" data-town-refusal={key}>{refused[key].name}: {refusalOf(key)}</p>)}
              {working && <p className="tp-changes__run" role="status" data-town-working="">{W.working}</p>}
              {!count && <p className="tp-changes__run" data-town-nothing-chosen="">{W.nothingChosen}</p>}
              {redChosen && <p className="tp-warning" data-town-may-stop="">{mayStopLine(town)}</p>}
              {count > 0 && shown && <WhatChanges told={shown} alone={!working && !redChosen && !Object.keys(refused).length} />}
            </div>
          </aside>
        </div>
      )}
      {ask && !inRail && (() => { const { key, ...q } = ask; return <InPlaceQuestion key={key} {...q} />; })()}
    </Surface>
  );
}
import { useTelling } from '../dossier/useSampleWords.js';
export { withSayings } from './saidOnPages.js'; // what the cards and the powers say, which this page waits for as it opens
