import { LookPage, SampleSheet, SampleNote, InfoPill, GroupLabel, Entry, MarkKey } from './LookPrimitives.jsx';
import { slugify } from '../../../../kernel/slugify.js';
import { TOWNS, nodeOf, nodesOf, ownRuns, runsOf, wordsOf } from './townWords.js';

/**
 * S2 · INSTITUTIONS (the LOOK SAMPLES seat, 2026-12-05). Every house an entry: its name a bold lead-in and a link, its kind
 * run in, its one status word beside the name as a clerk's word, its description one size smaller, then the run-in lines
 * "Connection:", "Backs", "Services". The accents in three forms, one sample each (roadmap 6.2):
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
  const faceLabel = face ? wordsOf(nodeOf(face.c, 'institution-face-label')) : null;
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

function House({ h, form }) {
  const lines = [];
  if (h.face) lines.push({ label: h.face.label, value: <><a href={`#${slug(h.face.person)}`}>{h.face.person}</a>{h.face.rest && ` ${h.face.rest}`}</> });
  if (h.backs) lines.push({ label: h.backs.label, value: <Links names={h.backs.names} /> });
  if (h.services) lines.push({ label: h.services.label, value: <Links names={h.services.names} /> });
  return (
    <Entry id={`dossier-institution-${slug(h.name)}`} name={h.name} href={`#dossier-institution-${slug(h.name)}`}
      kind={h.kind} accent={form} todayStripe={h.stripe} keyed="var(--lk-inst-keyed)" word={h.status} lines={lines}
      className={form === 'b' ? 'lk-inst--b' : undefined}>
      {h.about && <p>{h.about}</p>}
      {h.voice && (
        <>
          <p className="lk-i lk-inst-voice">{h.voice.quote} <span className="lk-inst-by">{h.voice.by}</span></p>
          {h.voice.dm && <p className="lk-inst-dm"><span className="lk-entry__label">{h.voice.dm[0]}</span> {h.voice.dm.slice(1).join(' ')}</p>}
        </>
      )}
    </Entry>
  );
}

const FORM_NOTE = {
  a: 'A · today’s accents: the coloured left stripe the live card draws on every house (its colour read from the fixture).',
  b: 'B · the kind as a word in the margin; no stripe. The one rubric rule belongs to the active crisis, which this tab does not print, so this page carries no colour but the rubric of its labels and status words.',
  c: 'C · a stripe kept only where the tab prints its key: on the houses with a status word, one colour, its key printed above the houses (the key repeats the status word; that repetition is the only word this form adds).',
};

export default function LookInstitutions({ townId, form = 'a', part }) {
  const town = TOWNS[townId];
  const t = institutionsOf(town.printed.institutions.ownerTree);
  const statuses = [...new Set([...t.houses, ...(t.fabric?.houses || [])].map((h) => h.status).filter(Boolean))];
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
      <LookPage main label={`${town.record.name}: Institutions`} className={`lk-inst lk-inst--${form}`}>
        <div className="lk-inst-head">
          {form === 'c' && statuses.length > 0 && (
            <div className="lk-inst-key">{statuses.map((s) => <MarkKey key={s} marks={[[<span className="lk-swatch" style={{ '--lk-stripe': 'var(--lk-inst-keyed)' }} />, s]]} />)}</div>
          )}
          {t.pill && <InfoPill text={t.pill} />}
        </div>
        <div className="lk-inst-roll">{t.houses.map((h, i) => <House key={i} h={h} form={form} />)}</div>
        {t.fabric && (
          <>
            <GroupLabel>{t.fabric.head}</GroupLabel>
            <div className="lk-inst-roll">{t.fabric.houses.map((h, i) => <House key={i} h={h} form={form} />)}</div>
          </>
        )}
      </LookPage>
    </SampleSheet>
  );
}
