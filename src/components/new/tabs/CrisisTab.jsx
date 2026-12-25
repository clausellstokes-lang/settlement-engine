/**
 * CrisisTab — the Summary group's Crisis tab (docs/DESIGN_CRISIS_TAB.md; the owner, 2026-11-03:
 * "Do it", and later the same day: "the tab only appears when there is a crises and it should be
 * black background with red bold coloring (the tab) similar to criminal institutions and
 * services").
 *
 * A crisis is a singular event, and this is its one page: one section per active crisis, worst
 * first, each exactly the sections the design names — the event in one line; the cast by role
 * with the reason beside each name and a door to the person, the house or the institution; the
 * stakes, one line per faction; the levers; what the players see first; what happens if nothing
 * is done. Every line is composed once by `domain/crisis/crisisPage.js :: composeCrisisPage`; the
 * print chapter and the Foundry journal print the same sections from the same record.
 *
 * The tab is registered only when a crisis is active (OutputContainer, `hasActiveCrisis`), so it
 * renders nothing for a calm town. Its chrome is the criminal mark (tabPalette.js ::
 * TAB_CRISIS_MARK): the ink-black ground with the red worn bold.
 *
 * TRUST THE DM (X-45's Institutions-card idiom): a viewer who may author, in edit mode, reassigns
 * a role to another roster NPC, removes a role, or adds one from the vocabulary; Done writes the
 * cast as one line on the crisis entry (`applyUserEditAction('crisis', index, 'castRoles', …)`),
 * the ✎ YOU mark shows where the DM spoke, and "As the engine has it" reverts it. No free text.
 * This tab is the cast's only editor.
 *
 * THE CRISIS IN THE NEW LOOK (LOOK SUMMARY 3, 2026-12-15; the owner's order "get rid of the old look now in favor for the
 * new look on all surfaces", T-21 point 3). Rebuilt IN PLACE in the kit's devices (organic/Devices.jsx, its sheet
 * organicDevices.css, and this tab's own organicCrisis.css), in the forms the rebuilt tabs already have (no mock, T-32
 * point 4 (c); LOOK-ALL-COMMON paragraph D): the page is the kit's page, on the paper; each crisis is a block under the
 * kit's one rubric rule (the Overview's active crisis), its event line a section head the floating list reads (an
 * `h2.lk-sechead__text` with an address, T-34 point 3 (e)) in the rubric's hue; its parts stand under group labels; each
 * row is the entry's run-in line (a label with the owner's colon, then its value); the cast editor's buttons are words
 * (the rebuilt houses' backs editor). The ink-black ground and the left stripe leave (no filled box, no stripe); the
 * criminal mark stays on the tab itself in the index of tabs. Every read is the read the old tab made, through the same
 * helpers, in the same order, and every word is the old tab's; the old test ids are kept.
 */
import { MentionText } from '../../ProseParagraph.jsx';
import CardVoice from '../../primitives/CardVoice.jsx';
import { crisisCardId } from '../../../domain/voices/cardIds.js';
import { Fragment, useMemo, useState } from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicCrisis.css';
import { useStore } from '../../../store/index.js';
import Button from '../../primitives/Button.jsx';
import EntityLink from '../../primitives/EntityLink.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import { slugify } from '../../../kernel/slugify.js';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionHead, GroupLabel, DeviceRule, Verb, labelWords } from '../../organic/Devices.jsx';
import { useEntityFocus } from '../../dossier/useEntityFocus.js';
import { entityAnchor } from '../../../domain/dossier/entityLinks.js';
import { composeCrisisPage, CRISIS_PAGE_COPY, stakeRowsOf } from '../../../domain/crisis/crisisPage.js';
import { CAST_EDIT_PATH, CRISIS_ROLES, CRISIS_ROLE_LABEL, formatCastRoles } from '../../../domain/crisis/crisisCast.js';

/** The editor's buttons as plain words (the rebuilt houses' AS_WORDS): a box round a word is a pill. */
const AS_WORDS = Object.freeze({ border: undefined, padding: undefined, minHeight: undefined, fontSize: undefined,
  fontWeight: undefined, fontFamily: undefined, color: undefined, transition: undefined, borderRadius: undefined,
  boxShadow: undefined });

/** The roster the editor offers: every named, present person, A to Z; the box to add one opens on the first. */
export function castRosterOf(settlement) {
  return orderByName((Array.isArray(settlement?.npcs) ? settlement.npcs : [])
    .filter((n) => n && typeof n === 'object' && typeof n.name === 'string' && n.name.trim() && !n.ousted)
    .map((n) => ({ id: String(n.id || n.name), name: n.name })), (n) => n.name);
}

/** A crisis's head's own address (the frame's door, T-34 point 3 (e)): its page id, set apart from its card's anchor. */
const headAddressOf = (section) => `crisis-${slugify(String(section.id || '').replace(/^crisis\./, ''))}`;

/**
 * THE CAST EDITOR: each role a select of the roster (an NPC row) or a fixed name (a house or an
 * institution), each removable; one more role added from the vocabulary. Selects and Buttons
 * only, never a text field.
 */
function CastEditor({ section, roster, onDone, onRevert, onClose }) {
  const [rows, setRows] = useState(() => section.cast.map((r) => ({ role: r.role, kind: r.kind, id: r.id, name: r.name })));
  const [addRole, setAddRole] = useState(CRISIS_ROLES[0]);
  const [addWho, setAddWho] = useState(roster[0]?.id || '');
  const setWho = (i, id) => setRows((prev) => prev.map((r, j) => (j === i ? { ...r, kind: 'npc', id } : r)));
  return (
    <div data-testid="crisis-cast-editor" className="lk-crisis-editor">
      {rows.map((r, i) => (
        <p key={`${r.role}-${i}`} className="lk-entry__line lk-crisis-editrow">
          <span className="lk-crisis-role">{CRISIS_ROLE_LABEL[r.role] || r.role}</span>
          {r.kind === 'npc' ? (
            <select className="lk-crisis-select" aria-label={`Who ${CRISIS_ROLE_LABEL[r.role] || r.role}`} value={r.id} onChange={(e) => setWho(i, e.target.value)}>
              {roster.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
            </select>
          ) : <span>{r.name}</span>}
          <Button type="button" variant="ghost" className="lk-crisis-verb" style={AS_WORDS} onClick={() => setRows((prev) => prev.filter((_, j) => j !== i))} aria-label={`${CRISIS_PAGE_COPY.remove} ${CRISIS_ROLE_LABEL[r.role] || r.role}`}>{CRISIS_PAGE_COPY.remove}</Button>
        </p>
      ))}
      {roster.length > 0 && (
        <p className="lk-entry__line lk-crisis-editrow">
          <select className="lk-crisis-select" aria-label="Role to add" value={addRole} onChange={(e) => setAddRole(e.target.value)}>
            {orderByName(CRISIS_ROLES, (role) => CRISIS_ROLE_LABEL[role]).map((role) => <option key={role} value={role}>{CRISIS_ROLE_LABEL[role]}</option>)}
          </select>
          <select className="lk-crisis-select" aria-label="Who takes the role" value={addWho} onChange={(e) => setAddWho(e.target.value)}>
            {roster.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
          </select>
          <Button type="button" variant="ghost" className="lk-crisis-verb" style={AS_WORDS} onClick={() => addWho && setRows((prev) => [...prev, { role: addRole, kind: 'npc', id: addWho, name: '' }])}>{CRISIS_PAGE_COPY.add}</Button>
        </p>
      )}
      <p className="lk-entry__line lk-crisis-editrow">
        <Button type="button" variant="ghost" className="lk-crisis-verb" style={AS_WORDS} onClick={() => onDone(formatCastRoles(rows))} aria-label={`${CRISIS_PAGE_COPY.done} editing who ${section.label} touches`}>{CRISIS_PAGE_COPY.done}</Button>
        {section.edited && <Button type="button" variant="ghost" className="lk-crisis-verb" style={AS_WORDS} onClick={onRevert}>{CRISIS_PAGE_COPY.revert}</Button>}
        <Button type="button" variant="ghost" className="lk-crisis-verb" style={AS_WORDS} onClick={onClose}>{CRISIS_PAGE_COPY.cancel}</Button>
      </p>
    </div>
  );
}

/** One crisis: the event, the cast, the stakes, the levers, what is seen first, the escalation. */
export function CrisisSection({ section, canAuthor = false, roster = [], settlement = null, onOpen = null }) { // `onOpen`: among the search's results its event line is the way to this page
  const { ref } = useEntityFocus(section.id);
  const editMode = useStore((s) => s.editMode);
  const applyUserEditAction = useStore((s) => s.applyUserEditAction);
  const revertUserEditAction = useStore((s) => s.revertUserEditAction);
  const [editing, setEditing] = useState(false);
  const mayEdit = canAuthor && editMode && roster.length > 0;
  return curlyNode(
    <section ref={ref} id={entityAnchor('crisis', { id: section.id })} data-testid="crisis-section" data-crisis={section.type}
      className="lk-block lk-crisis-section">
      <DeviceRule variant="rubric" />
      {onOpen ? <p className="lk-entry__lead"><span className="lk-entry__name lk-crisis-event"><Verb onAction={onOpen}>{section.line}</Verb></span></p>
        : <SectionHead id={headAddressOf(section)}><span data-testid="crisis-event" className="lk-crisis-event">{section.line}</span></SectionHead>}
      {section.summary && <p className="lk-crisis-prose">{section.summary}</p>}
      {/* THE CARD'S ONE QUOTE (S-G1; ruling 8: the crisis card is ranked first): under the summary */}
      <CardVoice kind="crisis" id={crisisCardId(section)} />

      <GroupLabel>{CRISIS_PAGE_COPY.cast}</GroupLabel>
      <div data-testid="crisis-cast">
        {orderByGroup(section.cast, { groupOf: (r) => r.roleLabel, nameOf: (r) => (r.kind === 'institution' ? institutionHouseLabelShownIn(r.name, /** @type {never} */ (settlement)) : r.name) }).flatMap((g) => g.members).map((r, i) => (
          <p key={`${r.role}-${r.id}-${i}`} data-testid="crisis-cast-row" data-role={r.role} className="lk-entry__line">
            <span className="lk-entry__label">{labelWords(capFirst(r.roleLabel))}</span>{' '}
            <EntityLink id={r.doorId} type={r.kind} fallback={r.name} style={LOOK_LINK_STYLE} record={settlement} />
            <span className="lk-secondary"> · {r.reason}</span>
          </p>
        ))}
        {section.cast.length === 0 && <p className="lk-entry__line lk-i">{CRISIS_PAGE_COPY.nobody}</p>}
        {!section.edited && orderByName(section.absent, (a) => a.roleLabel).map((a, i) => (
          <p key={`absent-${a.role}-${i}`} data-testid="crisis-cast-absent" className="lk-entry__line lk-secondary">
            <span className="lk-entry__label">{labelWords(capFirst(a.roleLabel))}</span>{' '}{a.reason}
          </p>
        ))}
        {(section.edited || mayEdit) && (
          <p className="lk-entry__line lk-crisis-marks">
            {section.edited && <span data-testid="crisis-cast-authored" title={CRISIS_PAGE_COPY.editedTitle} className="lk-crisis-mark">{CRISIS_PAGE_COPY.edited}</span>}
            {mayEdit && !editing && <Button type="button" variant="ghost" className="lk-crisis-verb" style={AS_WORDS} onClick={() => setEditing(true)} aria-label={`Edit who ${section.label} touches`}>{CRISIS_PAGE_COPY.edit}</Button>}
          </p>
        )}
        {mayEdit && editing && (
          <CastEditor section={section} roster={roster}
            onDone={(line) => { applyUserEditAction?.('crisis', section.index, CAST_EDIT_PATH, line); setEditing(false); }}
            onRevert={() => { revertUserEditAction?.('crisis', section.index, CAST_EDIT_PATH); setEditing(false); }}
            onClose={() => setEditing(false)} />
        )}
      </div>

      {section.stakes.length > 0 && <GroupLabel>{CRISIS_PAGE_COPY.stakes}</GroupLabel>}
      {/* TAIL-CRISIS-7 (K26): a stake row is a sentence, so a power whose roster label is no name a sentence holds
          ("Military/Guard", "Third Bloc (Neutrals)") prints the one leaf's prose form ("The Guard split"), the door still
          opening the power; every other power keeps the link's own live name. A simpler base name prints its sentence form
          and its verb its number ("The Merchants gain", the chair's ruling of 2026-12-21). */}
      {stakeRowsOf(section.stakes).map(({ powers, names, stake, reason }) => (
        <p key={powers[0].factionId} data-testid="crisis-stake" className="lk-entry__line">
          {powers.map((k, i) => (
            <Fragment key={k.factionId}>
              {i > 0 && i < powers.length - 1 && ', '}{i > 0 && i === powers.length - 1 && ' and '}
              <EntityLink id={k.doorId} type="faction" fallback={names[i]} verbatim={names[i] !== k.factionId} style={LOOK_LINK_STYLE} />
            </Fragment>
          ))}
          <span className="lk-strong"> {CRISIS_PAGE_COPY.stake[stake]}</span>
          <span className="lk-secondary">: {reason}</span>
        </p>
      ))}

      {section.castHeld && <GroupLabel>{CRISIS_PAGE_COPY.levers}</GroupLabel>}
      {orderByName(section.levers, (l) => institutionHouseLabelShownIn(l.institution, /** @type {never} */ (settlement))).map((l) => (
        <p key={l.institution} data-testid="crisis-lever" className="lk-entry__line">
          <EntityLink id={l.doorId} type="institution" fallback={l.institution} style={LOOK_LINK_STYLE} record={settlement} />
          {l.holderName && <><span className="lk-secondary"> · held by </span><EntityLink id={l.holderDoorId || ''} type="npc" fallback={l.holderName} style={LOOK_LINK_STYLE} /></>}
        </p>
      ))}
      {section.castHeld && section.levers.length === 0 && <p className="lk-entry__line lk-secondary">{CRISIS_PAGE_COPY.noLevers}</p>}

      {section.seeFirst.length > 0 && <GroupLabel>{CRISIS_PAGE_COPY.seeFirst}</GroupLabel>}
      {section.seeFirst.map((f) => (
        <p key={f.id} data-testid="crisis-see-first" className="lk-entry__line"><span className="lk-entry__label">{labelWords(f.label)}</span>{' '}<MentionText text={f.text} /></p>
      ))}

      {section.ifNothingIsDone && <GroupLabel>{CRISIS_PAGE_COPY.ifNothing}</GroupLabel>}
      {section.ifNothingIsDone && <p data-testid="crisis-if-nothing" className="lk-crisis-prose"><MentionText text={section.ifNothingIsDone} /></p>}

      {section.hook && <GroupLabel>{CRISIS_PAGE_COPY.hook}</GroupLabel>}
      {section.hook && <p data-testid="crisis-hook" className="lk-crisis-prose lk-i"><MentionText text={section.hook} /></p>}
    </section>,
  );
}

export default function CrisisTab({ settlement, canAuthor = false }) {
  const sections = useMemo(() => composeCrisisPage(settlement), [settlement]);
  const roster = useMemo(() => castRosterOf(settlement), [settlement]);
  const markShown = useAddMarkShown(useTownPagesOpen()); // TOWN PAGES 3: listed for the maker with no crisis, by the adding actions' one reading
  if (!sections.length && !markShown) return null;
  return (
    <Surface as="article" className="lk-page lk-crisis-page" data-testid="crisis-tab">
      {/* THE PAGE WITH NO CRISIS (TOWN SECOND 2, R2; the owner's words of about 05:37 UTC on 2026-12-20, "When there are no crises it
          should say that there are no crises in theme"): one line in the body's own type and ink. No plus: "Add crisis" stands in the
          bookmark's actions (R1). */}
      {!sections.length && <p className="lk-crisis-prose">{TOWN_PAGE_WORDS.noCrisis}</p>}
      {sections.map((section) => <CrisisSection key={section.id} section={section} canAuthor={canAuthor} roster={roster} settlement={settlement} />)}
    </Surface>
  );
}
// Sort 3 (N-105 point 5): a role row opens with a capital, as a label with its value; at the end of the file, so no cited line moves.
function capFirst(w) { return typeof w === 'string' && w ? w.charAt(0).toUpperCase() + w.slice(1) : w; }
// TOWN PAGES 3: the crises' reading (the twenty-third chair's ruling of 08:15 UTC on 2026-12-19); at the end of the file, so no cited line moves.
import { curlyNode } from '../../organic/curlyNode.js'; import { useAddMarkShown } from '../../townPages/AddMark.jsx'; import { useTownPagesOpen } from '../../townPages/townPagesOpen.js'; import { TOWN_PAGE_WORDS } from '../../../copy/townPages.js';
import { orderByGroup, orderByName } from '../../../design/organic/lookOrder.js'; import { institutionHouseLabelShownIn } from '../../../domain/display/institutionDisplayNameShown.js'; // LISTS 2, Part 13; at the end of the file, so no cited line moves
