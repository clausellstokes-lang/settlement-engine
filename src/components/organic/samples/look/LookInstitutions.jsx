import { LookPage, SampleSheet, SampleNote, InfoPill, GroupLabel, Entry, MarkKey, Voice } from './LookPrimitives.jsx';
import { slugify } from '../../../../kernel/slugify.js';
import { TOWNS, nodeOf, nodesOf, ownRuns, runsOf, wordsOf } from './townWords.js';

/**
 * S2 · INSTITUTIONS (the LOOK SAMPLES seat, 2026-12-05). Every house an entry: its name a bold lead-in and a link, its kind
 * run in, its one status word beside the name as a clerk's word, its description one size smaller, then the run-in lines
 * "Connection:", "Backs:", "Services:" (the owner's colon, printed by the kit's labelWords, E-124 point 4). The accents in three forms, one sample each (roadmap 6.2):
 *   A · today's left stripes (the colour the live card draws, read from the fixture);
 *   B · the kind as a word in the margin, no stripe (the one rubric rule is the active crisis's, which this tab does not
 *       print, so no coloured rule appears here);
 *   C · a stripe kept only where the tab prints its key: the houses with a status word, one colour, the key above the roll.
 */

const slug = (s) => slugify(s);

/** One live house card, read into its parts in the order it prints them. */
function houseOf(card) {
  const own = ownRuns(card).map((r) => r[0]);
  const status = nodeOf(card.c, 'institution-status');
  const about = nodeOf(card.c, 'institution-desc');
  const voice = nodeOf(card.c, 'card-voice');
  const face = nodeOf(card.c, 'institution-face');
  const backs = nodeOf(card.c, 'institution-backs');
  const services = nodeOf(card.c, 'institution-services');
  // "Connection" keeps the owner's word (2026-11-09); read as its words alone, its colon printed by the kit (E-124 point 4).
  const faceLabel = face ? wordsOf(nodeOf(face.c, 'institution-face-label')).replace(/\s*:\s*$/, '') : null;
  const faceRest = face ? ownRuns(face).map((r) => r[0]) : [];
  return {
    name: own[0], kind: own[1], stripe: card.bl || null,
    status: status ? wordsOf(status) : null,
    about: about ? wordsOf(about) : null,
    voice: voice ? {
      quote: ownRuns(voice).map((r) => r[0]).join(' '),
      by: wordsOf(nodeOf(voice.c, 'card-voice-by')),
      dm: nodeOf(voice.c, 'card-voice-dm') ? runsOf(nodeOf(voice.c, 'card-voice-dm')).map((r) => r[0]) : null,
    } : null,
    face: face ? { label: faceLabel, person: faceRest[0], rest: faceRest.slice(1).join(' ') } : null,
    backs: backs ? { label: ownRuns(backs)[0]?.[0], names: ownRuns(backs).slice(1).map((r) => r[0]) } : null,
    services: services ? { label: ownRuns(services)[0]?.[0], names: nodesOf(services.c, 'institution-service').map(wordsOf) } : null,
  };
}

export function institutionsOf(tree) {
  const header = nodeOf(tree, 'institutions-header');
  const stack = nodeOf(tree, 'institutions-stack');
  const fabric = nodeOf(tree, 'institutions-fabric');
  const cards = (n) => (n ? n.c.filter((x) => !Array.isArray(x) && x.k === 'institution-card').map(houseOf) : []);
  const fabricCards = fabric ? nodesOf(fabric.c, 'institution-card').map(houseOf) : [];
  return {
    pill: header ? wordsOf(nodeOf(header, 'info-pill-text')) : null,
    houses: cards(stack),
    fabric: fabric ? { head: wordsOf(nodeOf(fabric.c, 'institutions-fabric-heading')), houses: fabricCards } : null,
  };
}

const Links = ({ names }) => names.map((n, i) => <span key={i} className="lk-inst-link"><a href={`#${slug(n)}`}>{n}</a></span>);

/**
 * UNIT 7 (the sixteenth chair, ruled (a) on DOSSIER-LOOK 7's LOOK STOP 7, 2026-12-06): the houses run by category (the live
 * order: by category, then by name; the fabric's houses apart under their own label). Each run's FIRST CARD carries the
 * run's address, `institutions-run-<slug>` (the category word its cards print; for the fabric, its printed label), in the
 * place of its own house address (one element holds one id; no element is added). The section list reads these addresses.
 */
export function runIdsOf(houses, label = null) {
  return houses.map((h, i) => (label != null ? (i === 0 ? `institutions-run-${slug(label)}` : null)
    : (i === 0 || houses[i - 1].kind !== h.kind ? `institutions-run-${slug(h.kind)}` : null)));
}

/**
 * UNIT 2 of SECTION LIST 3 (the chair's, for the owner's veto, 2026-12-06): A RUN PRINTS ITS CATEGORY ONCE. Within one roll,
 * a house whose category is the house above's prints none: the element is absent, not hidden (the list, or the docked row,
 * already names the run). The fabric's roll follows the same rule (its label and houses otherwise as today). F3 alone asks
 * for it (`once`); S2's pages A, B and C stay as the owner saw them. A repeat's card keeps its body where it stands on a
 * desk: the kit's own run class (`lk-keyed-run`, organicDevices.css) pads it by the margin key's column and its gap.
 */
export const repeatsOf = (houses) => houses.map((h, i) => i > 0 && houses[i - 1].kind === h.kind);

function House({ h, form, runId = null, repeat = false }) {
  const id = runId || `dossier-institution-${slug(h.name)}`;
  const lines = [];
  if (h.face) lines.push({ label: h.face.label, value: <><a href={`#${slug(h.face.person)}`}>{h.face.person}</a>{h.face.rest && ` ${h.face.rest}`}</> });
  if (h.backs) lines.push({ label: h.backs.label, value: <Links names={h.backs.names} /> });
  if (h.services) lines.push({ label: h.services.label, value: <Links names={h.services.names} /> });
  return (
    <Entry id={id} name={h.name} href={`#${id}`}
      kind={repeat ? null : h.kind} accent={form} todayStripe={h.stripe} keyed="var(--lk-inst-keyed)" word={h.status} lines={lines}
      className={[form === 'b' && 'lk-inst--b', repeat && form === 'b' && 'lk-keyed-run'].filter(Boolean).join(' ') || undefined}>
      {h.about && <p>{h.about}</p>}
      {h.voice && (
        <Voice words={h.voice.quote} by={h.voice.by} dm={h.voice.dm} />
      )}
    </Entry>
  );
}

const FORM_NOTE = {
  a: 'A · today’s accents: the coloured left stripe the live card draws on every house (its colour read from the fixture).',
  b: 'B · the kind as a word in the margin; no stripe. The one rubric rule belongs to the active crisis, which this tab does not print, so this page carries no colour but the rubric of its labels and status words.',
  c: 'C · a stripe kept only where the tab prints its key: on the houses with a status word, one colour, its key printed above the houses (the key repeats the status word; that repetition is the only word this form adds).',
};

/** The Institutions page itself (the S2 composition's page; F3 draws form B, the device's default accent). */
export function InstitutionsPage({ town, t, form, statuses, once = false }) {
  const roll = runIdsOf(t.houses);
  const fabric = t.fabric ? runIdsOf(t.fabric.houses, t.fabric.head) : [];
  const rollRepeats = once ? repeatsOf(t.houses) : [];
  const fabricRepeats = once && t.fabric ? repeatsOf(t.fabric.houses) : [];
  return (
    <LookPage main label={`${town.record.name}: Institutions`} className={`lk-inst lk-inst--${form}`}>
      <div className="lk-inst-head">
        {form === 'c' && statuses.length > 0 && (
          <div className="lk-inst-key">{statuses.map((s) => <MarkKey key={s} marks={[[<span className="lk-swatch" style={{ '--lk-stripe': 'var(--lk-inst-keyed)' }} />, s]]} />)}</div>
        )}
        {t.pill && <InfoPill text={t.pill} />}
      </div>
      <div className="lk-inst-roll">{t.houses.map((h, i) => <House key={i} h={h} form={form} runId={roll[i]} repeat={!!rollRepeats[i]} />)}</div>
      {t.fabric && (
        <>
          <GroupLabel>{t.fabric.head}</GroupLabel>
          <div className="lk-inst-roll">{t.fabric.houses.map((h, i) => <House key={i} h={h} form={form} runId={fabric[i]} repeat={!!fabricRepeats[i]} />)}</div>
        </>
      )}
    </LookPage>
  );
}

/** The houses' status words, for form C's key. */
export const statusesOf = (t) => [...new Set([...t.houses, ...(t.fabric?.houses || [])].map((h) => h.status).filter(Boolean))];

export default function LookInstitutions({ townId, form = 'a', part }) {
  const town = TOWNS[townId];
  const t = institutionsOf(town.printed.institutions.ownerTree);
  const statuses = statusesOf(t);
  const n = t.houses.length + (t.fabric?.houses.length || 0);
  // ORDER 1 ("no note on the page", 2026-12-06): the note is the samples' index's entry (registry `note`), not the page's.
  const note = (
    <SampleNote title={`S2 · Institutions · ${town.record.name} (${townId}) · accent form ${form.toUpperCase()} of three · the owner's page`}>
      <p>{FORM_NOTE[form]}</p>
      <p>{n} houses, in the live order. The live tab prints one group label (“{t.fabric?.head || 'none'}”); the houses above it print none, so none is added. The forms: <a href={`./look-institutions-${townId}-a.html`}>A</a> · <a href={`./look-institutions-${townId}-b.html`}>B</a> · <a href={`./look-institutions-${townId}-c.html`}>C</a>.</p>
    </SampleNote>
  );
  if (part === 'note') return note;
  return (
    <SampleSheet title={`S2 ${townId} ${form}`}>
      <InstitutionsPage town={town} t={t} form={form} statuses={statuses} />
    </SampleSheet>
  );
}
