import { SampleSheet, SampleNote, IndexTabs, Verb, GroupLabel, ClerksWord } from './LookPrimitives.jsx';
import { entriesOf, LIST_MIN, JUMP_LABEL, SECTION_LIST_SCRIPT } from './LookSectionList.jsx';
import { TOWNS } from './townWords.js';
import { Surface } from '../../Manuscript.jsx';
import { emblem } from '../../../../design/organic/ornament/compose.js';

/**
 * samples/look/LookRail.jsx: THE FRAME'S SAMPLE PAGES, B1, THE OWNER'S RAIL (LOOK FRAME 2, the eighteenth chair, E-48
 * points 6 and 7, 2026-12-11). A SAMPLE: nothing live imports it (organicFixtureLeak), no live part is edited, nothing is
 * stored. Every word is a live part's or a shown page's:
 *  - THE RAIL (a desk, 60rem and wider): ONE column on the left, pinned under the site's header, moving as one: a head
 *    line that never moves ("Jump to", the list's own words, and at its right the control "Hide"); the section list as
 *    the F3 pages draw it (places, the list's drawing, its mark on the entry in view); one hairline; then the live
 *    panel's title "Actions" as the kit's group label, and its verbs in the kit's verb drawing, the main one in the
 *    stronger tone, as many shown as the live panel shows and the rest behind its own "Show N more". Nothing of the frame
 *    stands on the right.
 *  - TWO PLACEMENTS: 'under' (the actions directly under the list; the owner's) and 'foot' (the actions at the rail's
 *    foot, the list taking the room between and scrolling inside itself; the chair's).
 *  - SHUT: the head line alone is left, a small slip pinned where the rail starts, carrying "Jump to" and "Show"
 *    (`shut: 'jump'`), or the name of the section in view with the list's mark in the place of "Jump to" (`shut:
 *    'name'`); the sheet takes the rail's width. The control is a button that says whether the rail is open
 *    (the head line is a native disclosure, its summary announced open or shut). Open on every arrival; nothing is stored.
 *  - NARROWER THAN 60rem: one docked row, "Jump to" at its left as the F3 pages draw it, the actions at its right: the
 *    main one as a verb and the rest behind one control (the live title "Actions" names it), as F1 draws its draft's
 *    actions on a phone. Nothing is shut there.
 *  - THE BAR ON THE OWNER'S FACE says which town it is: the seal, the name (the rename: the live bar's own control,
 *    "Edit settlement name"), the particulars, the threat and the stress as clerk's words; of his verbs only the way
 *    back ("‹ Library", the live frame's) stays with it.
 */

/**
 * THE LIVE PANEL'S OFFER on the samples' page state: a Cartographer owner's saved draft, never narrated, before launch
 * (src/components/settlement/NextActionRail.jsx :: computeItems, its ladder and its order; ActionRail.jsx's cap of five
 * and its "Show N more"). Measured in the app on both towns (LOOK FRAME 2's STATE, B1's table): the same six, in this
 * order, the first the main one, Export the launch teaser.
 */
export const OWNER_ACTIONS = Object.freeze([
  { id: 'canonize', words: 'Canonize for Campaign', main: true },
  { id: 'session', words: 'Session Mode' },
  { id: 'edit', words: 'Edit Dossier' },
  { id: 'polish', words: 'Polish with AI' },
  { id: 'export', words: 'Export Dossier', launch: true },
  { id: 'share', words: 'Share to Gallery' },
]);
/**
 * THE DRAFT'S VERBS (the wizard's draft, `GenerateWizard.jsx`): its one primary under the dossier
 * (`SaveToLibraryButton.jsx`), then the toolbar's three, in their order (`WizardOutputToolbar.jsx`). No more than five, so
 * nothing is behind "Show N more".
 */
export const DRAFT_ACTIONS = Object.freeze([
  { id: 'save', words: 'Save to Library', main: true },
  { id: 'simulated', words: 'How this was simulated' },
  { id: 'forge', words: 'Forge again' },
  { id: 'new', words: 'New Draft' },
]);
/** ActionRail.jsx :: VISIBLE_CAP. */
export const SHOWN = 5;
/** The live panel's title (NextActionRail.jsx: `<ActionRail title="Actions">`). */
export const ACTIONS_TITLE = 'Actions';
/** The control's two words (E-48 point 7: the chair's wording, under the owner's veto). */
export const HIDE = 'Hide';
export const SHOW = 'Show';
/** The live frame's way back on the owner's saved dossier (OutputContainer.jsx, the lifecycle band). */
export const WAY_BACK = '‹ Library';

/** One action as a verb; the main one in the stronger tone. */
function Act({ a }) {
  return <span className={a.main ? 'lk-rail__act lk-rail__act--main' : 'lk-rail__act'}><Verb launch={!!a.launch}>{a.words}</Verb></span>;
}

/** The actions under their label: as many shown as the live panel shows, the rest behind its own "Show N more". */
function Actions({ actions }) {
  const shown = actions.slice(0, SHOWN);
  const more = actions.slice(SHOWN);
  return (
    <div className="lk-rail__actions">
      <GroupLabel>{ACTIONS_TITLE}</GroupLabel>
      <div className="lk-rail__verbs">{shown.map((a) => <Act key={a.id} a={a} />)}</div>
      {more.length > 0 && (
        <details className="lk-rail__more">
          <summary data-more={`Show ${more.length} more`} data-fewer="Show fewer">{`Show ${more.length} more`}</summary>
          <div className="lk-rail__verbs">{more.map((a) => <Act key={a.id} a={a} />)}</div>
        </details>
      )}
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

/** THE RAIL (a desk): the head line, then the body (the list, one hairline, the actions). */
function Rail({ heads, name, actions, placement, shut }) {
  const listed = heads.length >= LIST_MIN;
  const open = !shut;
  return (
    <aside className={`lk-rail lk-rail--${placement}`} aria-label={name}>
      {/* THE ONE CONTROL: the head line is the rail's disclosure (a native button that says whether the rail is open); the
          body is its neighbour, shown while it is open (look-rail.css), so the rail stays one column of its own layout. */}
      <details className="lk-rail__fold" open={open}>
        <summary className="lk-rail__head">
          {listed && <span className="lk-rail__jump" aria-hidden="true">{JUMP_LABEL}</span>}
          {listed && <span className="lk-rail__now" aria-hidden="true">{heads[0].words}</span>}
          <span className="lk-rail__toggle"><span className="lk-rail__hide">{HIDE}</span><span className="lk-rail__show">{SHOW}</span></span>
        </summary>
      </details>
      <div className="lk-rail__body">
        {listed && <List heads={heads} name={name} />}
        {actions.length > 0 && <Actions actions={actions} />}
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
 * THE RAIL'S SCRIPT (SAMPLE PAGES ONLY; it stores nothing; the control itself is the native disclosure and needs none):
 * the slip's second form carries the name of the entry the list marks; the "Show N more" of the actions reads "Show
 * fewer" while open, as the live panel's does.
 */
export const RAIL_SCRIPT = `(function () {
  var root = document.currentScript.closest('.lk-rail-page');
  var now = root.querySelector('.lk-rail__now');
  var list = root.querySelector('.lk-rail .lk-f3-list');
  function name() { var a = list.querySelector('a[aria-current]'); if (a) now.textContent = a.textContent; }
  if (list && now) { new MutationObserver(name).observe(list, { subtree: true, attributes: true, attributeFilter: ['aria-current'] }); name(); }
  [].forEach.call(root.querySelectorAll('.lk-rail__more'), function (d) {
    var s = d.querySelector('summary');
    d.addEventListener('toggle', function () { s.textContent = d.open ? s.getAttribute('data-fewer') : s.getAttribute('data-more'); });
  });
})();`;

/**
 * A B1 PAGE: the site's header band (kept empty), the owner's bar, the search slip and the tab strip as the F3 pages draw
 * them, and the sheet: the rail on the left (a desk) or the docked row (narrower), and the tab's page exactly as rendered
 * (`columnHtml`), so the list reads what it prints.
 */
export function RailPage({ townId, title, tab, group, columnHtml, names = null, record, actions = OWNER_ACTIONS, placement = 'under', shut = false,
  host = null, seal = true }) {
  const town = TOWNS[townId];
  const heads = entriesOf(columnHtml, names);
  const listed = heads.length >= LIST_MIN;
  const name = town.frame.labels[tab];
  const groups = Object.entries(town.frame.groups).map(([id, g]) => ({ id, label: g.label }));
  const subs = town.frame.groups[group].tabs.map((id) => ({ id, label: town.frame.labels[id] }));
  return (
    <SampleSheet title={title}>
      <div className={`lk-f3 lk-rail-page${shut === 'name' ? ' lk-rail-page--name' : ''}`}>
        <Surface className="lk-f3-site" aria-hidden="true" />
        <div className="lk-frame">
          {host && <HostHead host={host} />}
          {host ? <VisitorBar record={record} hostTitle={host.title} seal={seal} /> : <OwnerBar record={record} />}
          <div className="lk-page lk-page--frame oc-surface" data-look-page="">
            <input className="lk-search" placeholder="Search this dossier" aria-label="Search this dossier" readOnly />
            <IndexTabs groups={groups} active={group} tabs={subs} activeTab={tab} />
          </div>
          <Surface className="lk-f3-sheet lk-rail-sheet">
            {(listed || actions.length > 0) && <Rail heads={heads} name={name} actions={actions} placement={placement} shut={shut} />}
            {(listed || actions.length > 0) && <Row heads={heads} actions={actions} />}
            <div className="lk-f3-column" dangerouslySetInnerHTML={{ __html: columnHtml }} />
          </Surface>
        </div>
        {listed && <script dangerouslySetInnerHTML={{ __html: SECTION_LIST_SCRIPT }} />}
        {(listed || actions.length > 0) && <script dangerouslySetInnerHTML={{ __html: RAIL_SCRIPT }} />}
      </div>
    </SampleSheet>
  );
}

/** The B1 page's words for the owner: the samples' index entry (no note on the page). */
export function RailNote({ townId, name, tab, columnHtml, placement, shut, face = 'owner' }) {
  const heads = entriesOf(columnHtml).length;
  const where = placement === 'under' ? 'the actions directly under the list (your design)' : 'the actions at the rail’s foot, the list taking the room between and scrolling inside itself where the window is short (the chair’s: a list’s length changes from tab to tab, and the actions then never move)';
  const state = !shut ? 'The rail is open, as on every arrival; “Hide” shuts it.'
    : shut === 'jump' ? 'The rail is shut: its head line alone is left, a small slip pinned where the rail starts, carrying “Jump to” and “Show”; the sheet takes the rail’s width.'
      : 'The rail is shut, the slip drawn the second way: it carries the name of the section in view, with the list’s mark, in the place of “Jump to”, and “Show”; the sheet takes the rail’s width.';
  return (
    <SampleNote title={`B1 · ${face === 'draft' ? 'the rail on the wizard’s draft' : 'the owner’s rail'} · ${tab} · ${name} (${townId}) · ${face === 'draft' ? 'the draft' : 'the owner’s saved dossier'} · a sample, unrouted`}>
      <p>{heads >= LIST_MIN ? `One rail on the left at desk width: the section list (${heads} entries), then ${face === 'draft' ? 'the draft’s verbs (“Save to Library” from under the dossier, then the toolbar’s three) under the panel’s title “Actions”' : 'the panel titled “Actions” as it offers itself today for this town'}, ${where}.` : `This tab prints fewer than four heads, so there is no list: the rail holds the actions alone, ${where}.`} {state} Narrower than 60rem the rail is one docked row: “Jump to” at the left, the main action and one control holding the rest at the right. ${face === 'draft' ? 'The bar keeps the toolbar’s “Back”, the name and its line.' : 'The bar says which town this is; of your verbs only the way back and the rename stay with it.'} Nothing is stored.</p>
    </SampleNote>
  );
}

/** The B2 page's words for the owner: the samples' index entry (no note on the page). */
export function BarNote({ townId, name, tab, face, host, seal, shut }) {
  const same = host.title === name;
  return (
    <SampleNote title={`B2 · the bar's read-only form · ${face === 'gallery' ? 'the Gallery' : 'the players’ link'} · ${tab} · ${name} (${townId}) · a sample, unrouted`}>
      <p>{`Under the host's own head as it prints it today, the bar says which town this is and offers no verb: no way back, no rename. ${same ? 'The host prints the town’s name as its title, so the bar does not say it again.' : `The host's title (“${host.title}”) is not the town's name, so the bar prints the name; each is printed once.`} The seal is drawn ${seal ? 'as the live bar has it' : 'not at all (the other way; which stays is yours)'}. The threat and the stress are clerk's words. ${shut ? 'The rail is shut, its slip left.' : 'The rail holds the list alone: a visitor has none of your verbs.'} “How this was simulated” stays the band it is today and is not drawn here.`}</p>
    </SampleNote>
  );
}
