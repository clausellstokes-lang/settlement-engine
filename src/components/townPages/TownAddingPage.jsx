import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Button from '../primitives/Button.jsx';
import { ConfirmDialog } from '../primitives/Dialog.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { beginTownEdit, applyTownEditChange, stepBackTownEdit, saveTownEdit, cancelTownEdit, selectTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { loadGenerationLawPayloads } from '../../domain/density/densityCreateBoundary.js';
import { institutionChoices } from '../../domain/townEdit/institutionChoices.js';
import { holdsCustomContent } from '../../domain/townEdit/houseWorking.js';
import { institutionFacts } from '../../domain/compendium/institutionFacts.js';
import { institutionDisplayNameShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { institutionDescShown } from '../../domain/display/institutionDescShown.js';
import { slugify } from '../../kernel/slugify.js';
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { sizeSpan, PEOPLE_LABEL, peopleValue, ALL_SIZES, reasonSentence, sizeNote, takesInSentence, ADD_ANYWAY, forceWarning } from '../../copy/townFit.js';
import { TOWN_PAGE_WORDS as W, partPage, exportLine, importLine, leftLine, refusalLine } from '../../copy/townPages.js';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import './townPages.css';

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
const instName = (name, town) => institutionDisplayNameShownIn(String(name || ''), town) || String(name || '');
/** The store's own reader and writer, as the working copy takes them (immer drafts). */
const get = () => useStore.getState();
const set = (fn) => useStore.setState(fn);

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
    ['Priority slider', f.priority ? cap(f.priority) : ''],
    ['Backing', f.backing ? f.backing.map((b) => cap(b.archetype)).join(', ') : ''],
    ['Services', f.services ? f.services.join(', ') : ''],
    ['Flows into', f.flowsInto ? f.flowsInto.join(', ') : ''],
  ].filter(([, value]) => value));
}

/**
 * The door's delta and left, as the page prints them: what is added, changed and removed, by the name the dossier prints,
 * and what is left as it was. A part of the record is named by the dossier page that shows it.
 * @param {{ delta: any[], left: any[] }} step @param {any} before the town before @param {any} after the town after
 */
function summary(step, before, after) {
  const personName = (id) => {
    const find = (town) => (Array.isArray(town?.npcs) ? town.npcs : []).find((p) => p && String(p.id) === String(id));
    return (find(after) || find(before))?.name || null;
  };
  const named = (thing) => {
    switch (thing?.kind) {
      case 'institution': return instName(thing.name, after || before);
      case 'power': return thing.name;
      case 'person': return personName(thing.id);
      case 'export': return exportLine(thing.label);
      case 'import': return importLine(thing.label);
      case 'part': return partPage(thing.name);
      case 'tie': return null;
      default: return thing?.name || thing?.label || null;
    }
  };
  const lists = { add: [], change: [], remove: [] };
  let ties = false;
  for (const line of step.delta) {
    if (line.thing?.kind === 'tie') { ties = true; continue; }
    const words = named(line.thing);
    const list = lists[line.thing?.kind === 'part' ? 'change' : line.op];
    if (words && list && !list.includes(words)) list.push(words);
  }
  if (ties) lists.change.push('Ties between people');
  const town = after?.name || before?.name || '';
  const left = [];
  for (const line of step.left) {
    const words = leftLine(line.cause, named(line.thing) || '', town);
    if (words && !left.includes(words)) left.push(words);
  }
  return { added: lists.add, changed: lists.change.filter((w) => !lists.add.includes(w) && !lists.remove.includes(w)), removed: lists.remove, left };
}

/**
 * @param {{ kind: string, saveId: string | number, onClose: () => void }} props
 */
export default function TownAddingPage({ kind, saveId, onClose }) {
  const row = useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || null);
  const held = useStore((s) => s[TOWN_EDIT_KEY] || null);
  const [openFault, setOpenFault] = useState(/** @type {null | string} */ (null));
  const [size, setSize] = useState(/** @type {string | null} */ (null));
  const [picked, setPicked] = useState(/** @type {null | string} */ (null));
  const [shown, setShown] = useState(/** @type {null | ReturnType<typeof summary>} */ (null));
  const [refused, setRefused] = useState(/** @type {null | string} */ (null));
  const [working, setWorking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const panelRef = useRef(/** @type {HTMLElement | null} */ (null));
  const closedRef = useRef(false);

  const base = row && row.settlement && typeof row.settlement === 'object' ? row.settlement : null;
  const town = base?.name || '';
  const custom = useMemo(() => (base ? holdsCustomContent(base) : false), [base]);
  const choices = useMemo(() => (base && !custom && kind === 'institution' ? institutionChoices(base, { size }) : { count: 0, groups: [] }), [base, custom, kind, size]);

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
    setPicked(choice.name);
    if ((selectTownEdit(get())?.count || 0) > 0) stepBackTownEdit(get, set);
    // the simulator's lazy payloads, as every module that can reach it awaits them first (densityCreateBoundary.js)
    try { await loadGenerationLawPayloads(); } catch { /* the door then refuses, and the page says so */ }
    const keepApart = forced && choice.fit.reasons.some((r) => r.code === 'absorbed-by');
    const change = keepApart ? { kind: 'add-institution', name: choice.name, keepApart: true } : { kind: 'add-institution', name: choice.name };
    const result = await applyTownEditChange(get, set, change);
    setWorking(false);
    if (!result.ok) { setRefused(result.code); return; }
    const now = selectTownEdit(get());
    setShown(summary({ delta: result.delta, left: result.left }, base, now?.town?.settlement));
    setTimeout(() => panelRef.current?.scrollIntoView?.({ block: 'nearest' }), 0);
  };

  const onSave = async () => {
    if (working || !count) return;
    setWorking(true);
    setSaving(true);
    setRefused(null);
    const result = await saveTownEdit(get, set);
    setWorking(false);
    setSaving(false);
    if (!result.ok) { setRefused(result.code); return; }
    clearGuard.current();
    closedRef.current = true;
    onClose();
  };
  const onCancel = () => { if (count) setAsking(() => close); else close(); };

  /** A catalogue institution's description, through the one reader of a house's description, for the maker. */
  const descOf = (choice) => institutionDescShown(choice, base, { audience: 'owner' });
  const fitContext = (choice) => ({ townName: town, townSize: String(base?.tier || ''), population: typeof base?.population === 'number' ? base.population : null,
    institution: choice.name, needs: choice.sizes?.population ?? null });

  const blocked = openFault || (custom ? 'custom_content_held' : null);
  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={W.addInstitution} data-town-page={kind}>
      <div className="ek-page__top">
        <div className="ek-page__row">
          <span className="ek-page__state">{W.adding}</span>
          <span className="ek-page__acts">
            <Button variant="ghost" onClick={onCancel} disabled={working}>{W.cancel}</Button>
            <Button variant="primary" onClick={onSave} disabled={working || !count || !!blocked}>{saving ? W.saving : W.save}</Button>
          </span>
        </div>
        <h2 className="ek-page__heading">{W.addInstitution}</h2>
      </div>
      {blocked ? <p className="tp-line" role="status">{refusalLine(blocked, town)}</p> : (
        <div className="tp-body">
          <div className="tp-list">
            <div className="tp-sizes" role="group" aria-label={W.sizes}>
              {[null, ...SIZES].map((id) => (
                <Button key={id || 'all'} size="sm" variant={size === id ? 'primary' : 'ghost'} aria-pressed={size === id} onClick={() => setSize(id)}>{id ? sizeWord(id) : ALL_SIZES}</Button>
              ))}
            </div>
            {choices.groups.map((g) => (
              <section key={g.category} id={`tp-class-${slugify(g.category)}`} data-lk-mark={g.category} className="tp-class">
                <h3 className="tp-class__head">{g.category}</h3>
                <ul className="tp-roll">
                  <li className="tp-rollhead" aria-hidden="true">{W.size}</li>
                  {g.rows.map((choice) => {
                    const facts = factRows(choice);
                    const note = sizeNote(choice.fit.sizeSteps, String(base?.tier || ''));
                    const takesIn = takesInSentence(choice.absorbs.takesIn.filter((n) => !n.protected).map((n) => n.name));
                    const isPicked = picked === choice.name;
                    return (
                      <li key={choice.name} className={isPicked ? 'tp-item tp-item--picked' : 'tp-item'} data-town-choice={choice.name}>
                        <details className="tp-fold">
                          <summary>
                            <span className="tp-row">
                              <span><span className="tp-name">{instName(choice.name, base)}</span>{choice.required && <span className="tp-core" title={W.coreTitle}>{W.core}</span>}
                                {note && <span className="tp-note tp-note--row">{note}</span>}</span>
                              {choice.sizes && <span className="tp-fact"><span className="sr-only">{`${W.size} `}</span>{sizeSpan(choice.sizes)}</span>}
                            </span>
                          </summary>
                          <div className="tp-detail">
                            {descOf(choice) && <p>{descOf(choice)}</p>}
                            {facts.length > 0 && <dl className="tp-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
                            {takesIn && <p className="tp-note">{takesIn}</p>}
                            {choice.fit.fits ? (
                              <p className="tp-act"><Button variant="secondary" size="sm" disabled={working} onClick={() => take(choice, false)}>{W.add}</Button></p>
                            ) : (
                              <div className="tp-warn" role="note">
                                {choice.fit.reasons.map((r) => reasonSentence(r, fitContext(choice))).filter(Boolean).map((line) => <p key={line} className="tp-reason">{line}</p>)}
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
          <aside className="tp-pick" ref={panelRef} aria-live="polite">
            {picked && (refused || shown) && (
              <>
                <h3 className="tp-pick__head">{instName(picked, base)}</h3>
                {refused && <p className="tp-line" role="status" data-town-refusal={refused}>{refusalLine(refused, town)}</p>}
                {shown && (
                  <div className="tp-changes">
                    <p className="tp-changes__head">{W.changes}</p>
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
      <ConfirmDialog open={!!asking} tone="warning" title={W.leaveTitle} body={W.leaveBody} cancelLabel={W.keep} confirmLabel={W.discard}
        onCancel={() => setAsking(null)}
        onConfirm={() => { const go = asking; setAsking(null); clearGuard.current(); go?.(); }} />
    </Surface>
  );
}
