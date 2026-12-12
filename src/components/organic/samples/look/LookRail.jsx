import { SampleSheet, SampleNote, IndexTabs, Verb, ClerksWord } from './LookPrimitives.jsx';
import { entriesOf, LIST_MIN, JUMP_LABEL, SECTION_LIST_SCRIPT } from './LookSectionList.jsx';
import { TOWNS } from './townWords.js';
import { Surface } from '../../Manuscript.jsx';
import { emblem } from '../../../../design/organic/ornament/compose.js';

import { t } from '../../../../copy/index.js';
import { getAiCost } from '../../../../config/pricing.js';
import { AVAILABLE_AT_LAUNCH } from '../../../primitives/AvailableAtLaunchPill.jsx';
import RIBBON_BODY from './ribbon-body.png?inline';
import RIBBON_SHADOW from './ribbon-shadow.png?inline';
import DossierBar from '../../DossierBar.jsx';

/**
 * samples/look/LookRail.jsx: THE FRAME'S SAMPLE PAGES (LOOK FRAME 2 drew them on E-48 points 6 and 7; LOOK FRAME 3 amended
 * them to what is ruled: E-52 point 2, E-54 points 1 and 2, the eighteenth chair, 2026-12-11). A SAMPLE: nothing live
 * imports it (organicFixtureLeak), no live part is edited, nothing is stored. Every word is a live part's or a shown
 * page's, but the shut control's three spoken names, which are the chair's (E-54 point 2 (d)):
 *  - THE RAIL OPEN (a desk, 60rem and wider): ONE column on the left, pinned under the site's header, never running past
 *    the window: a head line ("Jump to" and at its right the control "Hide"; on a tab with no list "Actions" and "Hide");
 *    the section list as the F3 pages draw it, which scrolls inside itself where the list and the actions do not both fit;
 *    one hairline; "Actions" in the form of "Jump to"; then EVERY action the live panel offers, in its order, as one
 *    line each and no box: the main one the heaviest thing in the rail with its hint under it; a verb that costs
 *    credits with its cost beside it; a verb that waits for launch with "Available at launch" in words; every other
 *    hint the verb's description, shown on hover and on keyboard focus. Nothing of the frame stands on the right.
 *  - THE RAIL SHUT (E-57, E-65): nothing is left of it but the owner's ribbon, his own picture taken whole, lying across
 *    the sheet's left edge, pinned as the rail is pinned. It is the same control (the head line is a native disclosure,
 *    announced open or shut): its name is spoken and never drawn. The sheet takes the rail's width.
 *  - NARROWER THAN 60rem: one docked row, "Jump to" at its left as the F3 pages draw it, and at its right one control,
 *    "Actions", that opens every verb. Nothing is shut there, so there is no ribbon.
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
 * THE SAME PANEL ON A NARRATED TOWN (R4 (i)'s page): the first-narrate rung gives way to "Regenerate narrative" with its own
 * hint and cost (`computeItems`: `narrated && onRegenerateAi`); the rest as above.
 */
const REGENERATE_HINT = t('ai.regenerateHint', { cost: getAiCost('narrative') });
export const NARRATED_ACTIONS = Object.freeze(OWNER_ACTIONS.map((a) => (a.id === 'polish'
  ? { id: 'regenerate', words: t('ai.regenerateCta'), hint: REGENERATE_HINT, cost: costOf(REGENERATE_HINT) } : a)));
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
 * THE RIBBON (E-65: the owner's own picture, in place of the chair's drawing, which is withdrawn): two layers taken whole
 * from the record's two files (`ribbon/ribbon-body.png`, `ribbon/ribbon-shadow.png`, kept byte for byte beside this file),
 * each 216 by 96 px with a see-through ground, drawn in the box of 54 by 24 css px: the shadow under the body, each filling
 * the box. The page carries each file as a data address of its own exact bytes, so a minted page shows it opened alone and
 * the site's policy for pictures (`img-src 'self' data:`) is not widened. Its red is the picture's own: no token colours it.
 * Hidden from a screen reader; drawn only while the rail is shut; it lies across the sheet's left edge (look-rail.css). THE
 * LIFT: a second copy of the shadow's layer, at no strength at rest and at half under a pointer or the focus.
 */
function Ribbon() {
  return (
    <span className="lk-ribbon" aria-hidden="true">
      <img className="lk-ribbon__shadow" src={RIBBON_SHADOW} alt="" width="54" height="24" />
      <img className="lk-ribbon__shadow lk-ribbon__lift" src={RIBBON_SHADOW} alt="" width="54" height="24" />
      <img className="lk-ribbon__body" src={RIBBON_BODY} alt="" width="54" height="24" />
    </span>
  );
}

/**
 * One action in the rail: one line and no box. The verb is drawn as the kit's verb draws it (its classes); it is written
 * here and not through the kit's `Verb` because that device takes no description (the kit's unit K2 hands it one); like
 * the kit's verb in every sample, it is inert (`href` its own default, as the device's).
 */
function RailAct({ a, place = 'rail', href = '#' }) {
  const hintId = a.hint ? `lk-${place}-hint-${a.id}` : null;
  const launchId = a.launch ? `lk-${place}-launch-${a.id}` : null;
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

/**
 * NARROWER THAN 60rem: THE DOCKED ROW (E-52 point 2 (i), R3). "Jump to" at its left as the F3 pages draw it, its select as
 * wide as the row allows; at its right ONE control that says "Actions" in a word and opens every verb, the main one first
 * in its heavier drawing, each as the rail draws it. No verb stands in the row and no three dots. With no list the row
 * holds "Actions" alone; with neither (a visitor's tab with no list) there is no row.
 */
function Row({ heads, actions }) {
  const listed = heads.length >= LIST_MIN;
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
        <details className="lk-rail-row__more">
          <summary className="lk-rail-row__ctl">{ACTIONS_TITLE}</summary>
          <div className="lk-rail-row__menu" role="group" aria-label={ACTIONS_TITLE}>
            <ul className="lk-rail__verbs">{actions.map((a) => <RailAct key={a.id} a={a} place="row" />)}</ul>
          </div>
        </details>
      )}
    </div>
  );
}

/** The name on the owner's bar: the rename, the live bar's own control ("Edit settlement name"). */
const nameOf = (record) => <span className="lk-bar__name lk-rail-bar__rename" role="button" tabIndex={0} aria-label="Edit settlement name">{record.name}</span>;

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
        {record.narrated
          ? <span className="lk-rail-bar__nameline">{nameOf(record)}<ViewChoice showing={record.showing || 'raw'} /></span>
          : nameOf(record)}
        <span className="lk-rail-bar__facts">
          {record.particulars.map((p, k) => <span key={k} className={k === 0 ? 'lk-rail-bar__tier' : undefined}>{p}</span>)}
          {record.threat && <ClerksWord>{record.threat}</ClerksWord>}
          {record.stress && <ClerksWord>{record.stress}</ClerksWord>}
        </span>
      </div>
      {record.stage && <Band stage={record.stage} />}
    </div>
  );
}

/**
 * R4 (ii) THE FIVE-STEP BAND, with the bar (E-51 point 3 (d) (ii)): the live spine's steps, words, numbers and hints
 * (`primitives/LifecycleSpine.jsx`, `lifecycle.labels` and `lifecycle.hints`), the current step announced as the live one
 * is (`aria-current="step"`). None acts today (measured: mounted with no `onStep`), so none acts here. The phase chip that
 * repeats it is not drawn.
 */
export const STAGES = Object.freeze(['draft', 'saved', 'canon', 'simulated', 'shared']);
function Band({ stage }) {
  return (
    <ol className="lk-rail-band" aria-label="Settlement lifecycle">
      {STAGES.map((id, i) => (
        <li key={id} className={id === stage ? 'lk-rail-band__step is-here' : 'lk-rail-band__step'} aria-current={id === stage ? 'step' : undefined}
          title={t(`lifecycle.hints.${id}`)}>
          <span className="lk-rail-band__n">{i + 1}</span> {t(`lifecycle.labels.${id}`)}
        </li>
      ))}
    </ol>
  );
}

/**
 * R4 (i) THE CHOICE BETWEEN THE NARRATIVE AND THE RAW SIMULATION, a SELECTION OF TWO drawn once in the bar (E-51 point 3
 * (d) (i)), on a narrated town only, AS E-59 POINT 3 (b) AMENDS IT: no box and no circles. Two words at the bar's right on
 * the name's line, the kit's verb in its action form (inert here, as every verb of a sample); the view shown is the
 * pressed one, printed in the bar's gold and not underlined, as the current step is; the other in the bar's ink with the
 * verb's own underline, because it acts. For a screen reader the pair is one group named by the view shown, and each word
 * says whether it is pressed. Both words are reached by the keyboard; the pressable height is the verb's own. Its two words
 * are the live chip's (`state.badges`: "Narrated", "Raw"); the chip and the one flipping button are not drawn.
 */
const INERT = () => {};
function ViewChoice({ showing }) {
  return (
    <span className="lk-rail-bar__choice" role="group" aria-label={t(`state.badges.${showing}`)}>
      {['narrated', 'raw'].map((v) => <Verb key={v} id={`lk-rail-view-${v}`} onAction={INERT} pressed={v === showing}>{t(`state.badges.${v}`)}</Verb>)}
    </span>
  );
}

/**
 * B2 · THE BAR'S READ-ONLY FORM (E-40 point 3; E-54 point 4), drawn BY THE LIVE PART AS THE APP WOULD MOUNT IT
 * (`organic/DossierBar.jsx`, LOOK FRAME 4's unit C; condition (9) of its guard): handed the record, the stress entry its
 * host takes from it (`OutputContainer.jsx :: stressObj`) and the title the host prints. The name by the words; the seal
 * on every face; the threat and the stress as clerk's words; no verb.
 */
const stressOf = (s) => (s?.stress ? (Array.isArray(s.stress) ? s.stress[0] : s.stress) : null);
export function VisitorBar({ settlement, hostTitle = null }) {
  return <DossierBar settlement={settlement} stressObj={stressOf(settlement)} hostTitle={hostTitle} />;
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
  host = null }) {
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
          {host ? <VisitorBar settlement={town.record} hostTitle={host.title} /> : <OwnerBar record={record} />}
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
  const narrated = face === 'narrated';
  const what = heads >= LIST_MIN
    ? `the section list (${heads} entries), then under it ${draft ? 'the draft’s verbs, its main one first, then the toolbar’s three' : 'every action the panel titled “Actions” offers today for this town, in its order'}`
    : `no list (this tab prints fewer than four heads): the head line reads “Actions” and “Hide”, then ${draft ? 'the draft’s verbs' : 'every action the panel offers today'}`;
  const state = !shut
    ? 'The rail is open, as on every arrival; “Hide” shuts it. Pinned, it never runs past the window: where the list and the actions do not both fit, the list scrolls inside itself and the actions stay whole.'
    : 'The rail is shut: nothing is left of it but your ribbon, lying across the sheet’s left edge, its roll outside the sheet, pinned as the rail is pinned; it is the same control, its name spoken and never drawn. The sheet takes the rail’s width.';
  return (
    <SampleNote title={`The frame · ${draft ? 'the rail on the wizard’s draft' : narrated ? 'the owner’s bar on a narrated town' : 'the owner’s rail'} · ${shut ? 'shut' : 'open'} · ${tab} · ${name} (${townId}) · a sample, unrouted`}>
      <p>{`One rail on the left at desk width: ${what}. No box: the main action is the heaviest thing in the rail${draft ? '' : ', with its hint under it; a verb that costs credits says its cost beside it; Export says “Available at launch” in words; every other hint shows on hover and on keyboard focus'}. ${state} Narrower than 60rem the rail is one docked row: “Jump to” at the left, and at the right one control, “Actions”, that opens every action, the main one first. ${draft ? 'The bar keeps the toolbar’s “Back”, the name and its line.' : 'The bar says which town this is; of your verbs only the rename and one way back stay with it (the page’s “Back to list” is not drawn). The five steps of the town’s standing stand in the bar, “Saved” the current one (none of them acts today); the “Draft” chip that repeats it is not drawn.'}${narrated ? ' This town carries a narrative: the choice between the narrative and the raw simulation is one selection of two in the bar, “Narrated” and “Raw”, the view shown selected; the chip and the one button that flips are not drawn.' : ''} Nothing is stored.`}</p>
    </SampleNote>
  );
}

/** The B2 page's words for the owner: the samples' index entry (no note on the page). */
export function BarNote({ townId, name, tab, face, host, shut }) {
  const same = host.title === name;
  return (
    <SampleNote title={`B2 · the bar's read-only form · ${face === 'gallery' ? 'the Gallery' : 'the players’ link'} · ${tab} · ${name} (${townId}) · a sample, unrouted`}>
      <p>{`Under the host's own head${face === 'gallery' ? ', whose line now keeps only what the bar does not say (the terrain and the day it was shared; the tier and the population are the bar’s)' : ' as it prints it today'}, the bar says which town this is and offers no verb: no way back, no rename. ${same ? 'The host prints the town’s name as its title, so the bar does not say it again.' : `The host's title (“${host.title}”) is not the town's name, so the bar prints the name; each is printed once.`} The seal is drawn as the live bar has it, on every face. The threat and the stress are clerk's words. ${shut ? 'The rail is shut: your ribbon alone is left, its spoken name “Show sections”.' : 'The rail holds the list alone: a visitor has none of your verbs.'} “How this was simulated” stays the band it is today and is not drawn here.`}</p>
    </SampleNote>
  );
}
