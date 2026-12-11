import { SampleSheet, SampleNote, IndexTabs, Verb, ClerksWord } from './LookPrimitives.jsx';
import { entriesOf, LIST_MIN, JUMP_LABEL, SECTION_LIST_SCRIPT } from './LookSectionList.jsx';
import { TOWNS } from './townWords.js';
import { Surface } from '../../Manuscript.jsx';
import { emblem } from '../../../../design/organic/ornament/compose.js';

import { t } from '../../../../copy/index.js';
import { getAiCost } from '../../../../config/pricing.js';
import { AVAILABLE_AT_LAUNCH } from '../../../primitives/AvailableAtLaunchPill.jsx';

/**
 * samples/look/LookRail.jsx: THE FRAME'S SAMPLE PAGES (LOOK FRAME 2 drew them on E-48 points 6 and 7; LOOK FRAME 3 amended
 * them to what is ruled: E-52 point 2, E-54 points 1 and 2, the eighteenth chair, 2026-12-11). A SAMPLE: nothing live
 * imports it (organicFixtureLeak), no live part is edited, nothing is stored. Every word is a live part's or a shown
 * page's, but the ribbon's three spoken names, which are the chair's (E-54 point 2 (d)):
 *  - THE RAIL OPEN (a desk, 60rem and wider): ONE column on the left, pinned under the site's header, never running past
 *    the window: a head line ("Jump to" and at its right the control "Hide"; on a tab with no list "Actions" and "Hide");
 *    the section list as the F3 pages draw it, which scrolls inside itself where the list and the actions do not both fit;
 *    one hairline; "Actions" in the form of "Jump to"; then EVERY action the live panel offers, in its order, as one
 *    line each and no box: the main one the heaviest thing in the rail with its hint under it; a verb that costs
 *    credits with its cost beside it; a verb that waits for launch with "Available at launch" in words; every other
 *    hint the verb's description, shown on hover and on keyboard focus. Nothing of the frame stands on the right.
 *  - THE RAIL SHUT (the owner's ribbon, E-54 point 2): nothing is left of it but one drawn bookmark ribbon hung in the
 *    sheet's own left margin, pinned as the rail is pinned. It is the same control (the head line is a native
 *    disclosure, announced open or shut): its name is spoken and never drawn. The sheet takes the rail's width.
 *  - NARROWER THAN 60rem: one docked row, "Jump to" at its left as the F3 pages draw it, the actions at its right. Nothing
 *    is shut there, so there is no ribbon.
 *  - THE BAR ON THE OWNER'S FACE says which town it is: the seal, the name (the rename: the live bar's own control,
 *    "Edit settlement name"), the particulars, the threat and the stress as clerk's words; of his verbs only the way
 *    back ("‹ Library", the live frame's) stays with it.
 */

/** A hint's cost, in the words the hint itself uses (`ai.inlineHint`: "{cost} credits · …"): its first part. */
const costOf = (hint) => hint.split(' · ')[0];
const POLISH_HINT = t('ai.inlineHint', { cost: getAiCost('narrative') });

/**
 * THE LIVE PANEL'S OFFER on the samples' page state: a Cartographer owner's saved draft, never narrated, before launch
 * (src/components/settlement/NextActionRail.jsx :: computeItems, its ladder, its order and each rung's hint). Measured in
 * the app on both towns (LOOK FRAME 2's STATE, B1's table): the same six, in this order, the first the main one, Export
 * the launch teaser (no hint; described by "Available at launch").
 */
export const OWNER_ACTIONS = Object.freeze([
  { id: 'canonize', words: t('detail.canonizeCta'), main: true, hint: t('detail.canonizeHint') },
  { id: 'session', words: 'Session Mode', hint: 'A distraction-free run-of-play view for the table.' },
  { id: 'edit', words: 'Edit Dossier', hint: 'Edit dossier prose. Edited NPCs survive a reroll.' },
  { id: 'polish', words: t('ai.polishCta'), hint: POLISH_HINT, cost: costOf(POLISH_HINT) },
  { id: 'export', words: t('export.primaryCta'), launch: true },
  { id: 'share', words: 'Share to Gallery', hint: 'Publish this dossier to the public gallery, or manage its listing.' },
]);
/**
 * THE DRAFT'S VERBS (the wizard's draft, `GenerateWizard.jsx`): its one primary under the dossier
 * (`SaveToLibraryButton.jsx`), then the toolbar's three, in their order (`WizardOutputToolbar.jsx`). None carries a hint
 * line today.
 */
export const DRAFT_ACTIONS = Object.freeze([
  { id: 'save', words: 'Save to Library', main: true },
  { id: 'simulated', words: 'How this was simulated' },
  { id: 'forge', words: 'Forge again' },
  { id: 'new', words: 'New Draft' },
]);
/** The live panel's title (NextActionRail.jsx: `<ActionRail title="Actions">`). */
export const ACTIONS_TITLE = 'Actions';
/** The control's word while the rail is open (E-48 point 7: the chair's wording). */
export const HIDE = 'Hide';
/** THE RIBBON'S SPOKEN NAMES (E-54 point 2 (d): new words, the chair's, FOR THE OWNER). Spoken, never drawn. */
export const SHOW_SECTIONS_AND_ACTIONS = 'Show sections and actions';
export const SHOW_ACTIONS = 'Show actions';
export const SHOW_SECTIONS = 'Show sections';
/** The live frame's way back on the owner's saved dossier (OutputContainer.jsx, the lifecycle band). */
export const WAY_BACK = '‹ Library';

/**
 * THE RIBBON (E-54 point 2 (b), drawn by the chair, START-LOOK-FRAME-3): two paths in a box 20 by 58. The band in the
 * look's accent (`--_rubric`, the token that underlines the selected tab), the fold over it in the look's ink
 * (`--_ink`) at four tenths; both inks are set in look-rail.css. No literal colour, gradient, shadow or outline.
 */
export const RIBBON_BAND = 'M4 0 C6.93 9.33 6.93 18.67 4 28 C1.07 37.33 1.07 46.67 4 56 L10 49 L16 56 C13.07 46.67 13.07 37.33 16 28 C18.93 18.67 18.93 9.33 16 0 Z';
export const RIBBON_FOLD = 'M4 0 H16 L16.95 4 H4.95 Z';
function Ribbon() {
  return (
    <svg className="lk-ribbon" width="20" height="58" viewBox="0 0 20 58" aria-hidden="true" focusable="false">
      <path className="lk-ribbon__band" d={RIBBON_BAND} />
      <path className="lk-ribbon__fold" d={RIBBON_FOLD} />
    </svg>
  );
}

/**
 * One action in the rail: one line and no box. The verb is drawn as the kit's verb draws it (its classes); it is written
 * here and not through the kit's `Verb` because that device takes no description (the kit's unit K2 hands it one); like
 * the kit's verb in every sample, it is inert (`href` its own default, as the device's).
 */
function RailAct({ a, href = '#' }) {
  const hintId = a.hint ? `lk-rail-hint-${a.id}` : null;
  const launchId = a.launch ? `lk-rail-launch-${a.id}` : null;
  const described = [hintId, launchId].filter(Boolean).join(' ') || undefined;
  return (
    <li className={a.main ? 'lk-rail__act lk-rail__act--main' : 'lk-rail__act'}>
      <span className="lk-rail__line">
        <a className="lk-verb" href={href} aria-describedby={described}><span className="lk-verb__text">{a.words}</span></a>
        {a.cost && <span className="lk-rail__cost" aria-hidden="true">{a.cost}</span>}
        {a.launch && <span className="lk-rail__launch" id={launchId}>{AVAILABLE_AT_LAUNCH}</span>}
      </span>
      {a.hint && <span className={a.main ? 'lk-rail__hint lk-rail__hint--main' : 'lk-rail__hint'} id={hintId}>{a.hint}</span>}
    </li>
  );
}

/** One action in the phone's row (the row is R3's; drawn as LOOK FRAME 2 drew it until then). */
function Act({ a }) {
  return <span className={a.main ? 'lk-rail-row__act lk-rail-row__act--main' : 'lk-rail-row__act'}><Verb launch={!!a.launch}>{a.words}</Verb></span>;
}

/** The actions: "Actions" in the form of "Jump to" where the head line says "Jump to", then every verb, in order. */
function Actions({ actions, labelled }) {
  return (
    <div className="lk-rail__actions" role="group" aria-label={ACTIONS_TITLE}>
      {labelled && <span className="lk-rail__label" aria-hidden="true">{ACTIONS_TITLE}</span>}
      <ul className="lk-rail__verbs">{actions.map((a) => <RailAct key={a.id} a={a} />)}</ul>
    </div>
  );
}

/** The list in the rail: the F3 pages' list, one level, each entry a link to its head; the first current at arrival. */
function List({ heads, name }) {
  return (
    <nav className="lk-f3-list" aria-label={name}>
      <ol className="lk-f3-list__entries">
        {heads.map((h, i) => <li key={h.id}><a href={`#${h.id}`} aria-current={i === 0 ? 'location' : undefined}>{h.words}</a></li>)}
      </ol>
    </nav>
  );
}

/**
 * THE RAIL (a desk): the head line (the one control), then the body (the list, one hairline, the actions). Open, the
 * control reads "Hide"; shut, it is the ribbon and its spoken name, and the body is not shown (look-rail.css).
 */
function Rail({ heads, name, actions, shut, visitor }) {
  const listed = heads.length >= LIST_MIN;
  const spoken = visitor ? SHOW_SECTIONS : listed ? SHOW_SECTIONS_AND_ACTIONS : SHOW_ACTIONS;
  return (
    <aside className="lk-rail" aria-label={name}>
      <details className="lk-rail__fold" open={!shut}>
        <summary className="lk-rail__head">
          <span className="lk-rail__label" aria-hidden="true">{listed ? JUMP_LABEL : ACTIONS_TITLE}</span>
          <span className="lk-rail__hide">{HIDE}</span>
          <span className="lk-rail__spoken">{spoken}</span>
          <Ribbon />
        </summary>
      </details>
      <div className="lk-rail__body">
        {listed && <List heads={heads} name={name} />}
        {actions.length > 0 && <Actions actions={actions} labelled={listed} />}
      </div>
    </aside>
  );
}

/** NARROWER: the docked row: "Jump to" at its left (as the F3 pages draw it), the actions at its right. */
function Row({ heads, actions }) {
  const listed = heads.length >= LIST_MIN;
  const [main, ...rest] = actions[0]?.main ? actions : [null, ...actions];
  return (
    <div className={listed ? 'lk-f3-jump lk-rail-row' : 'lk-f3-jump lk-rail-row lk-rail-row--bare'}>
      {listed && (
        <label className="lk-f3-jump__row" htmlFor="lk-f3-jump">
          <span className="lk-f3-jump__label">{JUMP_LABEL}</span>
          <span className="lk-f3-jump__field">
            <select id="lk-f3-jump" className="lk-f3-select" defaultValue={`#${heads[0].id}`}>
              {heads.map((h) => <option key={h.id} value={`#${h.id}`}>{h.words}</option>)}
            </select>
          </span>
        </label>
      )}
      {actions.length > 0 && (
        <div className="lk-rail-row__acts">
          {main && <Act a={main} />}
          {rest.length > 0 && (
            <details className="lk-rail-row__more">
              <summary aria-label={ACTIONS_TITLE}><span aria-hidden="true">⋯</span></summary>
              <div className="lk-rail-row__menu" role="group" aria-label={ACTIONS_TITLE}>{rest.map((a) => <Act key={a.id} a={a} />)}</div>
            </details>
          )}
        </div>
      )}
    </div>
  );
}

/** THE BAR ON THE OWNER'S FACE: which town this is, the way back and the rename. */
export function OwnerBar({ record }) {
  if (record.draft) {
    // THE DRAFT'S BAR: the wizard's toolbar less its verbs: "Back", the name, the tier and the population as it prints them.
    return (
      <div className="lk-bar lk-rail-bar">
        <Verb>Back</Verb>
        <div className="lk-bar__id"><span className="lk-bar__name">{record.name}</span><span className="lk-bar__sub">{record.particulars.join(' · ')}</span></div>
      </div>
    );
  }
  return (
    <div className="lk-bar lk-rail-bar">
      <Verb>{WAY_BACK}</Verb>
      <span className="lk-rail-bar__seal" aria-hidden="true" dangerouslySetInnerHTML={{ __html: emblem(record.name, { mode: 'field', size: 38 }) }} />
      <div className="lk-bar__id">
        <span className="lk-bar__name lk-rail-bar__rename" role="button" tabIndex={0} aria-label="Edit settlement name">{record.name}</span>
        <span className="lk-rail-bar__facts">
          {record.particulars.map((p, k) => <span key={k} className={k === 0 ? 'lk-rail-bar__tier' : undefined}>{p}</span>)}
          {record.threat && <ClerksWord>{record.threat}</ClerksWord>}
          {record.stress && <ClerksWord>{record.stress}</ClerksWord>}
        </span>
      </div>
    </div>
  );
}

/**
 * B2 · THE BAR'S READ-ONLY FORM (E-40 point 3): which town this is and no verb. THE NAME BY THE WORDS: printed unless the
 * host prints the same words as its title (`hostTitle`); where they differ both are printed, each once. The seal drawn
 * both ways (`seal`), the owner's to choose. The threat and the stress as clerk's words.
 */
export function VisitorBar({ record, hostTitle = null, seal = true }) {
  const named = hostTitle !== record.name;
  return (
    <div className="lk-bar lk-rail-bar lk-rail-bar--read">
      {seal && <span className="lk-rail-bar__seal" aria-hidden="true" dangerouslySetInnerHTML={{ __html: emblem(record.name, { mode: 'field', size: 38 }) }} />}
      <div className="lk-bar__id">
        {named && <span className="lk-bar__name">{record.name}</span>}
        <span className="lk-rail-bar__facts">
          {record.particulars.map((p, k) => <span key={k} className={k === 0 ? 'lk-rail-bar__tier' : undefined}>{p}</span>)}
          {record.threat && <ClerksWord>{record.threat}</ClerksWord>}
          {record.stress && <ClerksWord>{record.stress}</ClerksWord>}
        </span>
      </div>
    </div>
  );
}

/** B2 · THE HOST'S HEAD as the host prints it today (its own words, none added): the Gallery's or the players' link's. */
export function HostHead({ host }) {
  return (
    <header className="lk-rail-host">
      <h1 className="lk-rail-host__title">{host.title}</h1>
      {host.line && <p className="lk-rail-host__line">{host.line}</p>}
      {host.words && <p className="lk-rail-host__words">{host.words}</p>}
    </header>
  );
}

/**
 * A FRAME PAGE: the site's header band (kept empty), the bar (the owner's, or under a host's head a visitor's), the
 * search slip and the tab strip as the F3 pages draw them, and the sheet: the rail on the left (a desk) or the docked row
 * (narrower), and the tab's page exactly as rendered (`columnHtml`), so the list reads what it prints. The rail needs no
 * script: its control is the native disclosure; the list's mark is the F3 script's. Nothing is stored.
 */
export function RailPage({ townId, title, tab, group, columnHtml, names = null, record, actions = OWNER_ACTIONS, shut = false,
  host = null, seal = true }) {
  const town = TOWNS[townId];
  const heads = entriesOf(columnHtml, names);
  const listed = heads.length >= LIST_MIN;
  const name = town.frame.labels[tab];
  const groups = Object.entries(town.frame.groups).map(([id, g]) => ({ id, label: g.label }));
  const subs = town.frame.groups[group].tabs.map((id) => ({ id, label: town.frame.labels[id] }));
  return (
    <SampleSheet title={title}>
      <div className="lk-f3 lk-rail-page">
        <Surface className="lk-f3-site" aria-hidden="true" />
        <div className="lk-frame">
          {host && <HostHead host={host} />}
          {host ? <VisitorBar record={record} hostTitle={host.title} seal={seal} /> : <OwnerBar record={record} />}
          <div className="lk-page lk-page--frame oc-surface" data-look-page="">
            <input className="lk-search" placeholder="Search this dossier" aria-label="Search this dossier" readOnly />
            <IndexTabs groups={groups} active={group} tabs={subs} activeTab={tab} />
          </div>
          <Surface className="lk-f3-sheet lk-rail-sheet">
            {(listed || actions.length > 0) && <Rail heads={heads} name={name} actions={actions} shut={shut} visitor={!!host} />}
            {(listed || actions.length > 0) && <Row heads={heads} actions={actions} />}
            <div className="lk-f3-column" dangerouslySetInnerHTML={{ __html: columnHtml }} />
          </Surface>
        </div>
        {listed && <script dangerouslySetInnerHTML={{ __html: SECTION_LIST_SCRIPT }} />}
      </div>
    </SampleSheet>
  );
}

/** The rail page's words for the owner: the samples' index entry (no note on the page). */
export function RailNote({ townId, name, tab, columnHtml, shut, face = 'owner' }) {
  const heads = entriesOf(columnHtml).length;
  const draft = face === 'draft';
  const what = heads >= LIST_MIN
    ? `the section list (${heads} entries), then under it ${draft ? 'the draft’s verbs, its main one first, then the toolbar’s three' : 'every action the panel titled “Actions” offers today for this town, in its order'}`
    : `no list (this tab prints fewer than four heads): the head line reads “Actions” and “Hide”, then ${draft ? 'the draft’s verbs' : 'every action the panel offers today'}`;
  const state = !shut
    ? 'The rail is open, as on every arrival; “Hide” shuts it. Pinned, it never runs past the window: where the list and the actions do not both fit, the list scrolls inside itself and the actions stay whole.'
    : 'The rail is shut: nothing is left of it but your ribbon, hung in the sheet’s left margin and pinned as the rail is pinned; it is the same control, its name spoken and never drawn. The sheet takes the rail’s width.';
  return (
    <SampleNote title={`The frame · ${draft ? 'the rail on the wizard’s draft' : 'the owner’s rail'} · ${shut ? 'shut' : 'open'} · ${tab} · ${name} (${townId}) · a sample, unrouted`}>
      <p>{`One rail on the left at desk width: ${what}. No box: the main action is the heaviest thing in the rail${draft ? '' : ', with its hint under it; a verb that costs credits says its cost beside it; Export says “Available at launch” in words; every other hint shows on hover and on keyboard focus'}. ${state} Narrower than 60rem the rail is one docked row. ${draft ? 'The bar keeps the toolbar’s “Back”, the name and its line.' : 'The bar says which town this is; of your verbs only the way back and the rename stay with it.'} Nothing is stored.`}</p>
    </SampleNote>
  );
}

/** The B2 page's words for the owner: the samples' index entry (no note on the page). */
export function BarNote({ townId, name, tab, face, host, seal, shut }) {
  const same = host.title === name;
  return (
    <SampleNote title={`B2 · the bar's read-only form · ${face === 'gallery' ? 'the Gallery' : 'the players’ link'} · ${tab} · ${name} (${townId}) · a sample, unrouted`}>
      <p>{`Under the host's own head as it prints it today, the bar says which town this is and offers no verb: no way back, no rename. ${same ? 'The host prints the town’s name as its title, so the bar does not say it again.' : `The host's title (“${host.title}”) is not the town's name, so the bar prints the name; each is printed once.`} The seal is drawn ${seal ? 'as the live bar has it' : 'not at all (the other way; which stays is yours)'}. The threat and the stress are clerk's words. ${shut ? 'The rail is shut: your ribbon alone is left, its spoken name “Show sections”.' : 'The rail holds the list alone: a visitor has none of your verbs.'} “How this was simulated” stays the band it is today and is not drawn here.`}</p>
    </SampleNote>
  );
}
