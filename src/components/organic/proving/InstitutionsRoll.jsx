import React, { useMemo, useState } from 'react';
import Button from '../../primitives/Button.jsx';
import '../../../styles/organicDevices.css';
import '../../../styles/organicInstitutionsRoll.css';
import { Surface } from '../Manuscript.jsx';
import { Entry, GroupLabel, InfoPill } from '../Devices.jsx';
import { SECTION_HELP } from '../../../copy/sectionHelp.js';
import { tokenCase } from '../../new/labelLadder.js';
import { useStore } from '../../../store/index.js';
import { GOLD_DEEP } from '../../theme.js';
import CardVoice from '../../primitives/CardVoice.jsx';
import EntityLink from '../../primitives/EntityLink.jsx';
import { linkMentions } from '../../../domain/dossier/linkMentions.js';
import { useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import EconomyFreshnessNote from '../../new/EconomyFreshnessNote.jsx';
import { useEntityFocus } from '../../dossier/useEntityFocus.js';
import { institutionCardId } from '../../../domain/voices/cardIds.js';
import { entityAnchor, entityIdFor, serviceEntityOf } from '../../../domain/dossier/entityLinks.js';
import { formatBacksValue } from '../../../domain/dossier/powerSupport.js';
import { powerSentenceName } from '../../../domain/display/powerSentenceName.js';
import { institutionHouseLabelShownIn } from '../../../domain/display/institutionDisplayNameShown.js';
import { factionIdFromName } from '../../../lib/entities.js';
import { slugify } from '../../../kernel/slugify.js';
import { housesAndFabricOf, setsOf, rosterOf, marksOf, houseCardOf, serviceMarkWords, shownPowersOf } from './institutionsView.js';

/**
 * proving/InstitutionsRoll.jsx: THE PROVING INSTITUTIONS TAB (LOOK HOUSES 1, 2026-12-11): the live Institutions tab
 * (src/components/new/tabs/InstitutionsTab.jsx) set in the organic kit's devices, built BESIDE it and UNROUTED, on the
 * pattern of the proving Economics tab (the fifteenth chair's rulings on F2, Institutions in Economics' place). The switch
 * is one later line in the lazy-tab table, on the owner's word; until then nothing but the look samples' registry imports
 * this file (the mount walker's PROVING TWIN arm). It takes the live tab's props, reads what the live tab reads through
 * the same helpers (its inline derivations mirrored, unchanged, in institutionsView.js) and prints its words
 * (tests/ui/institutionsRollProves.test.jsx). Its twin spells no mount id, so neither does it.
 *
 * Every house an entry (the kit's Entry): its label the lead-in, the provenance mark and the one status word beside it,
 * its category placed by the accent (DEVICE_CHOICES.accent through the device; this file forks on no choice), then the
 * description, the card's one quote and the contact row, and the run-in lines Backs, Services. THE LOOK'S RULED FORMS (each named
 * in the guard's PENDING list): UNIT 2, a run prints its category once (a later house of the same run passes an empty
 * category). EVERY NAME A LINK (E-5 point 5): every house keeps its own address (`entityAnchor`) on its own entry and
 * the link's landing (useEntityFocus) on its own element; a run's address (`institutions-run-<category>`) is on the run's
 * category word, an element of its own. The contact row keeps the live card's label as printed today (E-5 point 6).
 */

/** The live twin this roll proves against (the mount walker's PROVING TWIN arm reads it). */
export const PROVING_TWIN = Object.freeze(['src/components/new/tabs/InstitutionsTab.jsx']);

/** A run's own address: the category word its first house prints. @param {string} category */
export const runAddressOf = (category) => `institutions-run-${slugify(category)}`;

/** The editor's buttons as plain words (the proving Economics tab's AS_WORDS): a box round a word is a pill. */
const AS_WORDS = Object.freeze({ border: undefined, padding: undefined, minHeight: undefined, fontSize: undefined,
  fontWeight: undefined, fontFamily: undefined, color: undefined, transition: undefined });

/**
 * ProseParagraph.jsx :: MentionText, mirrored with the look's link form (E-28 point 6): the live component hands its links
 * no style, so the roll segments the words as it does (the same `linkMentions`) and draws each link in the look's form.
 */
function RollMentions({ text, selfId = null }) {
  const { index, scope } = useDossierEntities();
  if (typeof text !== 'string' || !text) return text ?? null;
  const segments = linkMentions(text, index, scope, { selfId, structural: false });
  if (segments.length === 1 && segments[0].type === 'text') return text;
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : seg.value))}</>;
}

/**
 * THE BACKS EDITOR (InstitutionsTab :: BacksEditor, X-45), its words and acts, set as words. Its powers stand A to Z on the
 * page (the owner's order); Done writes the choice in the roster's order, as the live editor writes it.
 */
function RollBacksEditor({ label, powers, selected, authored, onDone, onRevert, onClose }) {
  const [chosen, setChosen] = useState(() => new Set(selected));
  const toggle = (name) => setChosen((prev) => { const next = new Set(prev); if (next.has(name)) next.delete(name); else next.add(name); return next; });
  return (
    <p className="lk-entry__line lk-houses-editor" data-testid="institution-backs-editor">
      {shownPowersOf(powers).map((name) => (
        <Button key={name} type="button" variant="ghost" className="lk-houses-verb" style={AS_WORDS} aria-pressed={chosen.has(name)} onClick={() => toggle(name)}>{name}</Button>
      ))}
      <Button type="button" variant="ghost" className="lk-houses-verb" style={AS_WORDS} onClick={() => onDone(powers.filter((name) => chosen.has(name)))} aria-label={`Done editing who ${label} backs`}>Done</Button>
      {authored && <Button type="button" variant="ghost" className="lk-houses-verb" style={AS_WORDS} onClick={onRevert}>As recorded</Button>}
      <Button type="button" variant="ghost" className="lk-houses-verb" style={AS_WORDS} onClick={onClose} aria-label={`Stop editing who ${label} backs`}>Cancel</Button>
      <span className="lk-houses-hint">Who this institution stands behind. Your choice replaces the original.</span>
    </p>
  );
}

/** One house (InstitutionsTab :: InstitutionCard) as an entry. */
function House({ entry, ctx, kind, runAddress }) {
  const { inst, label, services, backs = [], authored = false, face = null, fabric = false } = entry;
  const { settlement, sets, marks, audience, canAuthor, powers, roster } = ctx;
  const card = houseCardOf(entry, { settlement, sets, crisisMark: marks.markOf(inst), audience });
  const selfId = entityIdFor('institution', inst);
  const { ref: focusRef } = useEntityFocus(selfId);
  const editMode = useStore((s) => s.editMode);
  const applyUserEditAction = useStore((s) => s.applyUserEditAction);
  const revertUserEditAction = useStore((s) => s.revertUserEditAction);
  const [editingBacks, setEditingBacks] = useState(false);
  const index = fabric ? -1 : roster.indexOf(inst);
  const mayEditBacks = !fabric && canAuthor && editMode && index >= 0 && powers.length > 0;
  const title = card.isCustom ? 'Your custom content' : card.badge.title;
  // THE CONTACT ROW (E-5 point 6): its label as the live card prints it today, "Connection:" in the row's own words, not
  // a capitals label; it keeps its one colon, as the owner ruled (E-124 point 4 (b) names "Connection", his own word of
  // 2026-11-09, among the labels that end in one colon); so it closes the entry's body.
  const contact = face && face.name ? (
    <p className="lk-houses-contact" data-testid="institution-face"><span data-testid="institution-face-label">Connection:</span>{' '}
      <EntityLink id={entityIdFor('npc', face, String(face.name))} type="npc" fallback={card.connection.name} verbatim style={LOOK_LINK_STYLE} />{card.connection.tail}</p>
  ) : null;
  const lines = [];
  if (!fabric && (backs.length > 0 || authored || mayEditBacks)) {
    lines.push({ label: 'Backs', value: (
      <span className="lk-houses-links" data-testid="institution-backs">
        {backs.map((back, i) => <React.Fragment key={back.faction}>{i > 0 && ' '}<span className="lk-houses-name"><EntityLink id={factionIdFromName(back.faction) || back.faction} type="faction" fallback={powerSentenceName(back.faction)} verbatim={powerSentenceName(back.faction) !== back.faction} style={LOOK_LINK_STYLE} /></span></React.Fragment>)}
        {backs.length === 0 && <em>nobody</em>}
        {authored && <span className="lk-houses-mark" title="Named by you">✎ YOU</span>}
        {mayEditBacks && !editingBacks && <Button type="button" variant="ghost" className="lk-houses-verb" style={AS_WORDS} onClick={() => setEditingBacks(true)} aria-label={`Edit who ${label} backs`}>✎ Edit</Button>}
      </span>
    ) });
  }
  if (services.length > 0) {
    lines.push({ label: 'Services', value: (
      <span className="lk-houses-links" data-testid="institution-services">
        {services.map((svc, j) => {
          const entity = serviceEntityOf(svc);
          const after = serviceMarkWords(svc, marks.serviceStoppedBy, marks.serviceShortBy);
          return <React.Fragment key={`${entity.id}-${j}`}>{j > 0 && ' '}<span className="lk-houses-name"><EntityLink id={entityIdFor('service', entity)} type="service" fallback={institutionHouseLabelShownIn(svc.name, settlement)} style={LOOK_LINK_STYLE} />{after && <em>{after}</em>}</span></React.Fragment>;
        })}
      </span>
    ) });
  }
  return (
    <div ref={focusRef} className="lk-houses-at">
      <Entry id={entityAnchor('institution', inst)} className="lk-houses-entry"
        name={<><span title={title}>{label}</span>{card.isCustom
          ? <span className="lk-houses-mark">✦</span>
          : (card.badge.label && <span className="lk-houses-mark" title={card.badge.title}>{card.badge.label}</span>)}</>}
        kind={runAddress ? <span id={runAddress}>{kind}</span> : kind}
        todayStripe={card.isCustom ? GOLD_DEEP : card.badge.color}
        word={card.status ? card.status.label : null} lines={lines}>
        {card.description && <p data-testid="institution-desc"><RollMentions text={card.description} selfId={selfId} /></p>}
        <CardVoice kind="institution" id={institutionCardId(inst)} />
        {contact}
      </Entry>
      {mayEditBacks && editingBacks && (
        <RollBacksEditor label={label} powers={powers} selected={backs.map((b) => b.faction)} authored={authored}
          onDone={(names) => { applyUserEditAction?.('institution', index, 'backs', formatBacksValue(names)); setEditingBacks(false); }}
          onRevert={() => { revertUserEditAction?.('institution', index, 'backs'); setEditingBacks(false); }}
          onClose={() => setEditingBacks(false)} />
      )}
    </div>
  );
}

/**
 * One roll of houses in the owner's order (institutionsView.js): UNIT 2, a run's first house prints its category, and in the houses' roll carries
 * the run's address on that word. The fabric's roll is one run, addressed on its own printed label (the sixteenth chair's
 * ruling (a) on LOOK STOP 7), so its houses' words carry none (`addressed` false).
 */
function Roll({ entries, ctx, addressed = true }) {
  return entries.map((entry, i) => {
    const kind = entry.category ? tokenCase(entry.category) : '';
    const first = i === 0 || entries[i - 1].category !== entry.category;
    return <House key={i} entry={entry} ctx={ctx} kind={first ? kind : ''} runAddress={addressed && first && kind ? runAddressOf(kind) : null} />;
  });
}

/** The fabric's printed label (InstitutionsTab, X-46 car 3). */
const FABRIC_LABEL = 'The fabric of the settlement';

/**
 * The page. The live tab's props, and the live tab's reads in its order.
 * @param {{ settlement: any, canAuthor?: boolean, publicDossier?: boolean, playerView?: boolean }} props
 */
export function InstitutionsRoll({ settlement, canAuthor = false, publicDossier = false, playerView = false }) {
  const { entries, houses, fabric } = useMemo(() => housesAndFabricOf(settlement, publicDossier || playerView ? 'player' : 'owner'), [settlement, publicDossier, playerView]);
  const sets = useMemo(() => setsOf(settlement), [settlement]);
  const { powers, roster } = useMemo(() => rosterOf(settlement), [settlement]);
  const marks = useMemo(() => marksOf(settlement, entries), [settlement, entries]);
  if (!entries.length) return <Surface as="article" className="lk-page lk-houses-page"><p className="lk-houses-line">No institutions are recorded for this settlement.</p></Surface>;
  const ctx = { settlement, sets, marks, audience: publicDossier ? 'reader' : 'owner', canAuthor, powers, roster };
  return (
    <Surface as="article" className="lk-page lk-houses-page">
      <div className="lk-houses-head"><InfoPill text={SECTION_HELP.institutions} /></div>
      {marks.ordinaryLine && <p className="lk-houses-line lk-i">{marks.ordinaryLine}</p>}
      <Roll entries={houses} ctx={ctx} />
      {fabric.length > 0 && (
        <>
          <GroupLabel><span id={runAddressOf(FABRIC_LABEL)}>{FABRIC_LABEL}</span></GroupLabel>
          {/* E-27 point 3 (P1): a fabric card is handed what the live tab hands it (its house, category, label and
              services) and no contact, backing or authored mark, so a person's card naming a fabric row prints nothing. */}
          <Roll entries={fabric.map(({ inst, category, label, services }) => ({ inst, category, label, services, fabric: true }))} ctx={ctx} addressed={false} />
        </>
      )}
      <EconomyFreshnessNote settlement={settlement} variant="catalog" />
    </Surface>
  );
}

export default React.memo(InstitutionsRoll);
