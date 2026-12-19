import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Button from '../primitives/Button.jsx';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import { ConfirmDialog } from '../primitives/Dialog.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { useEditKit } from '../editKit/EditKitContext.jsx';
import { beginTownEdit, applyTownEditChange, saveTownEdit, cancelTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { holdsCustomContent } from '../../domain/townEdit/houseWorking.js';
import { galleryMemberKey } from '../../domain/display/publicSafe.js';
import { cardPartAddress, partFields } from '../../domain/editKit/partFields.js';
import { institutionDisplayNameShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { personOf } from '../new/tabs/peopleView.js';
import { TOWN_PAGE_WORDS as W, refusalLine, personPartLine, newPersonLine, editPartLine } from '../../copy/townPages.js';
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
 * PERSON is the same page: Role and Institution (and the name, typed or asked) first, the add its first step, the attributes
 * after. The sections, by name only, are the bookmark's links: Name, Temperament, Goal, Secret, Presentation, Hook, Tie,
 * Standing, Title (the last two read-only: the engine's working); a new person's Role and Institution join them; where the
 * person holds a constraint, its section links to the kit's editing page for that field, as the quill did, drawn only while no
 * step waits. The looks, the tell and the speech are never offered. Codes are never printed (copy/townPages.js).
 */

const get = () => useStore.getState();
const set = (fn) => useStore.setState(fn);
const cap = (w) => String(w || '').charAt(0).toUpperCase() + String(w || '').slice(1);
/** A role of the simulator's ("the miller") as a maker reads it ("Miller"). @param {string} role */
const roleWords = (role) => cap(String(role || '').replace(/^the\s+/i, ''));

/** The button's own look cleared, so the page's sheet draws an option as a row (as the kit's marks clear it, AddMark.jsx). */
const AS_ROW = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, borderRadius: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  boxShadow: undefined, transition: undefined, whiteSpace: undefined });

/** The parts a page lists, each a key, the attribute, its part. */
const PARTS = Object.freeze([
  ['name', 'name', null], ['temperament', 'temperament', 'temperament'], ['flaw', 'temperament', 'flaw'],
  ['goal-short', 'goal', 'short'], ['goal-long', 'goal', 'long'], ['secret', 'secret', null],
  ['presentation', 'presentation', null], ['hook', 'hook', null], ['tie', 'tie', null],
]);
/** The refusals of a whole town (the door takes no change to it), under which the constraint's link still stands. */
const REFUSED_TOWN = new Set(['canon_locked', 'custom_content_held']);
/** Each part's heading as "What changes" names it (a part's words are never printed there). */
const PART_HEAD = Object.freeze({ name: W.name, 'temperament:temperament': W.temperament, 'temperament:flaw': W.flaw, 'goal:short': W.goalShortPart,
  'goal:long': W.goalLongPart, secret: W.secretHead, presentation: W.presentation, hook: W.hook, tie: W.tie });
/** The parts whose present words this page does not print. */
const UNPRINTED = new Set(['goal-short', 'goal-long', 'secret']);
/** The sections in the page's order: an id, the bookmark's words, the parts it holds and their sub-heads. */
const SECTIONS = Object.freeze([
  ['name', W.name, [['name', null]]],
  ['temperament', W.temperament, [['temperament', null], ['flaw', W.flaw]]],
  ['goal', W.goalHead, [['goal-short', W.goalShort], ['goal-long', W.goalLong]]],
  ['secret', W.secretHead, [['secret', null]]],
  ['presentation', W.presentation, [['presentation', null]]],
  ['hook', W.hook, [['hook', null]]],
  ['tie', W.tie, [['tie', null]]],
]);

/**
 * @param {{ kind: string, saveId: string | number, onClose: () => void,
 *   summarize: (step: { delta: any[], left: any[] }, before: any, after: any) => { added: string[], changed: string[], removed: string[], left: string[], warn: string[] } }} props
 */
export default function TownPersonPage({ kind, saveId, onClose, summarize }) {
  const kit = useEditKit();
  const row = useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || null);
  const held = useStore((s) => s[TOWN_EDIT_KEY] || null);
  const fresh = kind === 'person';
  const [personKey, setPersonKey] = useState(/** @type {string | null} */ (fresh ? null : String(kind).slice('person:'.length)));
  const [domain, setDomain] = useState(/** @type {null | { options: Function, roles: string[], nameMax: number }} */ (null));
  const [openFault, setOpenFault] = useState(/** @type {null | string} */ (null));
  const [refused, setRefused] = useState(/** @type {null | { code: string, detail?: unknown }} */ (null));
  const [saveFault, setSaveFault] = useState(/** @type {null | string} */ (null));
  const [working, setWorking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const [asks, setAsks] = useState(/** @type {Record<string, number>} */ ({}));
  const [typed, setTyped] = useState('');
  const [role, setRole] = useState('');
  const [institution, setInstitution] = useState('');
  const closedRef = useRef(false);

  const base = row && row.settlement && typeof row.settlement === 'object' ? row.settlement : null;
  const steps = useMemo(() => (held && Array.isArray(held.steps) ? held.steps : []), [held]);
  const count = steps.length;
  // THE TOWN AS THE STEPS LEAVE IT: the last step's, else the saved town
  const town = count ? steps[count - 1].town?.settlement || base : base;
  const townName = town?.name || '';
  const custom = useMemo(() => (base ? holdsCustomContent(base) : false), [base]);
  const card = useMemo(() => (personKey == null ? null
    : (Array.isArray(town?.npcs) ? town.npcs : []).find((p) => p && galleryMemberKey(p) === personKey) || null), [town, personKey]);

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
      .then(() => Promise.all([import('../../domain/townEdit/personAttribute.js'), import('../../domain/townEdit/addPerson.js')]))
      .then(([attributes, adding]) => { if (live) setDomain({ options: attributes.personAttributeOptions, roles: adding.addablePersonRoles(), nameMax: adding.TYPED_NAME_MAX }); })
      .catch(() => { if (live) setOpenFault('door_unavailable'); });
    return () => { live = false; };
  }, []);

  const lists = useMemo(() => {
    if (!domain || !card || card.id == null || !town) return {};
    /** @type {Record<string, any>} */
    const out = {};
    for (const [key, attribute, part] of PARTS) {
      const listed = domain.options(town, card.id, attribute, part ? { part } : {});
      out[key] = listed && listed.ok ? listed : null;
    }
    return out;
  }, [domain, town, card]);

  const close = useCallback(() => { closedRef.current = true; cancelTownEdit(get, set); onClose(); }, [onClose]);
  // THE LEAVE GUARD: while a step is taken and not saved, the site's own navigation asks once
  const clearGuard = useRef(() => {});
  useEffect(() => {
    if (!count || working) return undefined;
    const clear = setLeaveGuard((go) => { setAsking(() => () => { closedRef.current = true; cancelTownEdit(get, set); go(); }); return false; });
    clearGuard.current = clear;
    return clear;
  }, [count, working]);

  /** ONE STEP through the working copy; every step stands until Save or Cancel. */
  const step = async (change) => {
    if (working) return null;
    setWorking(true);
    setRefused(null);
    const result = await applyTownEditChange(get, set, change);
    setWorking(false);
    if (!result.ok) { setRefused({ code: result.code, detail: 'detail' in result ? result.detail : undefined }); return null; }
    return result;
  };
  const partOf = (key) => PARTS.find(([k]) => k === key);
  const pick = (key, value) => {
    const [, attribute, part] = /** @type {any} */ (partOf(key));
    return step({ kind: 'set-person-attribute', id: card.id, attribute, ...(part ? { part } : {}), value });
  };
  const reroll = (key) => {
    const [, attribute, part] = /** @type {any} */ (partOf(key));
    const n = asks[key] || 0;
    setAsks((a) => ({ ...a, [key]: n + 1 }));
    return step({ kind: 'set-person-attribute', id: card.id, attribute, ...(part ? { part } : {}), ask: n });
  };
  const add = async () => {
    const name = typed.trim();
    const result = await step({ kind: 'add-person', role, institution: institution || null, ...(name ? { name } : {}) });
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
    const result = await saveTownEdit(get, set);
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
  const acts = useMemo(() => [
    ...(blocked ? [] : [{ id: 'town-page-save', words: saving ? W.saving : W.save, onAction: onSave, disabled: saveOff }]),
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: working },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [saving, saveOff, working, count, held, blocked]);
  useHandRailActions(acts);

  // "WHAT CHANGES" (the twenty-third chair, 12:11 UTC, (4)): a new person by name and role, each step by the person's name and the
  // part's heading, never a part's words; the rest of the change (ties, what is left as it was) as every adding page prints it
  const shown = useMemo(() => {
    if (!count) return null;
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
        if (name) { newNames.add(name); added.push(newPersonLine(name, roleWords(String(c.role || '')))); }
      } else if (c.kind === 'set-person-attribute') {
        const head = PART_HEAD[c.part ? `${c.attribute}:${c.part}` : c.attribute] || PART_HEAD[c.attribute];
        const line = head ? personPartLine(named(c.id), head) : null;
        if (line && !changed.includes(line)) changed.push(line);
      }
    }
    const machinery = new Set(['NPCs', ...people.map((p) => p?.name).filter(Boolean)]);
    return { ...all, added: [...added, ...all.added.filter((w) => !newNames.has(w) && !machinery.has(w))],
      changed: [...changed, ...all.changed.filter((w) => !machinery.has(w))] };
  }, [count, steps, base, town, summarize]);
  const heading = fresh ? W.addPerson : (card?.name || '');
  const nameOf = (id) => (Array.isArray(town?.npcs) ? town.npcs : []).find((p) => p && String(p.id) === String(id))?.name || '';
  const instName = (name) => institutionDisplayNameShownIn(String(name || ''), town) || String(name || '');
  const address = card ? cardPartAddress('npc', card) : null;
  // THE CARD'S ONE FIELD the quill opened (the kit's own list of the person's fields; its words printed only by the kit's page)
  const field = card && address && base ? partFields(base, address)[0] || null : null;
  const engine = useMemo(() => (card && town ? {
    standing: personOf(card, { page: town, town, reader: false, placeNames: null, canAuthorNpc: false, editMode: false }).standingWords || '',
    title: typeof card.title === 'string' ? card.title : '',
  } : null), [card, town]);

  /** One part's roll: what stands now, then each option to pick, then Reroll. */
  const roll = (key, sub) => {
    const listed = lists[key];
    // what stands now; a person's goal and secret are printed through their own doors elsewhere, not here (STATE, FOR STRIKING)
    const current = listed && !UNPRINTED.has(key) ? listed.current : null;
    const rows = listed && Array.isArray(listed.rows) ? listed.rows : null;
    const words = (option) => (key === 'tie' ? nameOf(option) : option);
    return (
      <div key={key} className="tp-part" data-town-part={key}>
        {sub && <p className="tp-changes__label">{sub}</p>}
        {current && <p className="tp-name tp-current">{words(current)}</p>}
        {key === 'name' ? (
          <p className="tp-act tp-typed">
            <input className="lk-search" value={typed} maxLength={domain?.nameMax} aria-label={W.name} onChange={(e) => setTyped(e.target.value)} />
            <Button variant="secondary" size="sm" disabled={working || !typed.trim()} onClick={() => pick('name', typed)}>{W.rename}</Button>
          </p>
        ) : listed && listed.options.length > 0 && (
          <ul className="tp-roll">
            {listed.options.map((option, i) => {
              const r = rows ? rows[i] : null;
              return (
                <li key={option} className="tp-item" data-town-choice={option}>
                  <Button variant="ghost" style={AS_ROW} className="tp-option" disabled={working} onClick={() => pick(key, option)}>{words(option)}</Button>
                  {key === 'presentation' && r?.disposition && <p className="tp-note">{`${W.disposition}: ${r.disposition}`}</p>}
                  {key === 'presentation' && r?.behaviour && <p className="tp-note">{`${W.dealing}: ${r.behaviour}`}</p>}
                  {key === 'secret' && r?.stakes && <p className="tp-note">{r.stakes}</p>}
                </li>
              );
            })}
          </ul>
        )}
        {listed && (key === 'name' || listed.options.length > 0) && (
          <p className="tp-act"><Button variant="secondary" size="sm" disabled={working} onClick={() => reroll(key)}>{W.reroll}</Button></p>
        )}
      </div>
    );
  };
  const section = (id, words, body) => (
    <section key={id} id={`tp-person-${id}`} data-lk-mark={words} className="tp-class">
      <h3 className="tp-class__head">{words}</h3>
      {body}
    </section>
  );
  // THE CONSTRAINT (the twenty-third chair, (A)): the field the quill opened, a link to the kit's editing page as before; only while
  // no step waits, so a step is never thrown away by leaving for that page
  const constraintSection = card && field && field.lead && !count && kit.owner && kit.hasPart(address) ? section('constraint', field.lead, (
    <p className="tp-act"><Button variant="secondary" size="sm" data-town-constraint="" onClick={() => kit.openPart(address)}>{editPartLine(field.lead)}</Button></p>
  )) : null;
  const institutions = Array.isArray(base?.institutions) ? base.institutions.filter((i) => i && i.name) : [];

  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={heading || W.addPerson} data-town-page={fresh ? 'new-person' : 'person'}>
      <div className="ek-page__top">
        <h2 className="ek-page__heading">{heading}</h2>
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, townName)}</p>}
      </div>
      {blocked ? (
        <>
          <p className="tp-line" role="status">{refusalLine(blocked, townName)}</p>
          {/* A TOWN THE DOOR REFUSES (the twenty-third chair, 12:11 UTC, (3)): the constraint is still reached, as the quill reached it */}
          {REFUSED_TOWN.has(blocked) && constraintSection && <div className="tp-list">{constraintSection}</div>}
        </>
      ) : (
        <div className="tp-body">
          <div className="tp-list">
            {fresh && section('role', W.role, card ? <p className="tp-name tp-current">{roleWords(role)}</p> : (
              <select className="lk-search" aria-label={W.role} value={role} disabled={working || !domain} onChange={(e) => setRole(e.target.value)}>
                <option value="" disabled>{W.chooseRole}</option>
                {(domain?.roles || []).map((r) => <option key={r} value={r}>{roleWords(r)}</option>)}
              </select>
            ))}
            {fresh && section('institution', W.institution, card ? <p className="tp-name tp-current">{institution ? instName(institution) : W.none}</p> : (
              <select className="lk-search" aria-label={W.institution} value={institution} disabled={working} onChange={(e) => setInstitution(e.target.value)}>
                <option value="">{W.none}</option>
                {institutions.map((i) => <option key={i.name} value={i.name}>{instName(i.name)}</option>)}
              </select>
            ))}
            {fresh && !card && section('name', W.name, (
              <>
                <p className="tp-act tp-typed"><input className="lk-search" value={typed} maxLength={domain?.nameMax} aria-label={W.name} onChange={(e) => setTyped(e.target.value)} /></p>
                <p className="tp-act"><Button variant="secondary" size="sm" disabled={working || !role || !domain} onClick={add}>{W.add}</Button></p>
              </>
            ))}
            {card && SECTIONS.map(([id, words, parts]) => section(id, words, parts.map(([key, sub]) => roll(key, sub))))}
            {card && engine && section('standing', W.standing, engine.standing ? <p className="tp-current">{engine.standing}</p> : null)}
            {card && engine && section('title', W.title, engine.title ? <p className="tp-current">{engine.title}</p> : null)}
            {constraintSection}
          </div>
          <aside className="tp-pick" aria-live="polite">
            {refused && <p className="tp-line" role="status" data-town-refusal={refused.code}>{refusalLine(refused.code, townName, refused.detail)}</p>}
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
      <ConfirmDialog open={!!asking} tone="warning" title={W.leaveTitle} body={W.leaveBody} cancelLabel={W.keep} confirmLabel={W.discard}
        onCancel={() => setAsking(null)}
        onConfirm={() => { const go = asking; setAsking(null); clearGuard.current(); go?.(); }} />
    </Surface>
  );
}
