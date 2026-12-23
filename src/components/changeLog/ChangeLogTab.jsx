/**
 * changeLog/ChangeLogTab.jsx: THE CHRONICLE ON THE NOTES TAB (CHRONICLE 1; the owner's words of 2026-12-23: "All it does is record any changes based on
 * date and time that the user did. At the top, there is a date range looker upper and filter of what kind of changes"). The maker's own changes to a
 * saved settlement, read from its row (campaignState.changeLog) and said by changeLogWords.js; nothing here writes.
 *
 * THE MAKER'S ALONE: OutputContainer.jsx stands it where Versions stands, a live saved row and never the player view.
 *
 * A NAME LINKS ONLY WHILE THAT THING STANDS: EntityLink prints the plain word where the settlement's own index no longer knows the id. Nothing else here
 * links, so the kept card is drawn as plain words, not through the kit's linking devices.
 *
 * THE OLD LIST OF PLAY, where an older settlement still holds such events, is printed beneath as it always was (new/tabs/ChronicleTab.jsx).
 */
import { Suspense, useId, useMemo, useState } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicChangeLog.css';
import { KINDS, olderGone, readChangeLog } from '../../domain/changeLog/changeLog.js';
import { townPrinted } from '../../domain/display/townPrinted.js';
import { LOOK_LINK_STYLE } from '../../design/organic/lookLink.js';
import { nowReads } from '../../copy/townPages.js';
import { formatDate } from '../gallery/galleryUtils.js';
import { Surface } from '../organic/Manuscript.jsx';
import { labelWords, Verb } from '../organic/Devices.jsx';
import FilterChoice from '../organic/FilterChoice.jsx';
import EntityLink from '../primitives/EntityLink.jsx';
import { ChronicleTab } from '../dossier/dossierLazyTabs.js';
import { ALONG_WORDS, CHRONICLE_WORDS as W, KIND_WORDS, sentenceOf } from './changeLogWords.js';
import { createdAt, dayOf, daysOf, linesOfLog, timeOf } from './changeLogView.js';

/** @typedef {import('../../domain/changeLog/changeLog.js').Entry} Entry */

/** A label and its words, to read and copy. @param {{ label?: string, children?: import('react').ReactNode }} props */
const Labelled = ({ label, children }) => (
  <p className="lk-entry__line">{label && <span className="lk-entry__label">{children ? labelWords(label) : label}</span>}{label && children ? ' ' : ''}{children}</p>
);

/** What a line has beneath it: each kept card, then what came with the change. @param {{ entry: Entry, id: string }} props */
function More({ entry, id }) {
  const along = entry.along || {};
  const told = /** @type {Array<keyof typeof ALONG_WORDS>} */ (Object.keys(ALONG_WORDS)).flatMap((k) => {
    const v = along[k];
    return v ? [{ k, words: townPrinted(Array.isArray(v) ? v.join(', ') : nowReads(v.was, v.now)) }] : [];
  });
  return (
    <div id={id} className="lk-changes-more">
      {(entry.cards || []).map((card, i) => (
        <div key={i} className="lk-changes-card">
          <p className="lk-changes-day">{`${W.asItWas} ${formatDate(entry.at)}`}</p>
          <p className="lk-changes-name">{card.name}</p>
          {card.lines.map((l, j) => <Labelled key={j} label={l.label}>{l.text}</Labelled>)}
        </div>
      ))}
      {told.length > 0 && <div className="lk-changes-along">{told.map(({ k, words }) => <Labelled key={k} label={ALONG_WORDS[k]}>{words}</Labelled>)}</div>}
    </div>
  );
}

/** One change: its time and its sentence, and what lies beneath where there is more. @param {{ line: import('./changeLogView.js').Line }} props */
function Change({ line }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const { entry } = line;
  const more = !!(entry?.cards || entry?.along);
  const turn = () => setOpen((o) => !o);
  const words = entry ? sentenceOf(entry).map((p, i) => (typeof p === 'string' ? townPrinted(p)
    : p.id ? <EntityLink key={i} id={p.id} fallback={p.name} verbatim style={LOOK_LINK_STYLE} /> : <span key={i}>{townPrinted(p.name)}</span>)) : W.created;
  return (
    <li className="lk-changes-line">
      {/* the button is the way in for a keyboard and a screen reader; a press on the line's own words does the same */}
      <p className={more ? 'lk-changes-said lk-changes-said--more' : 'lk-changes-said'} role="presentation"
        onClick={more ? (e) => { if (!(/** @type {Element} */ (e.target).closest('a, button, [role="link"]'))) turn(); } : undefined}>
        <time className="lk-changes-time" dateTime={line.at}>{timeOf(line.at)}</time>
        <span className="lk-changes-words">{words}{more && <> <Verb onAction={turn} expanded={open} controls={id}>{open ? W.hide : W.show}</Verb></>}</span>
      </p>
      {more && open && entry && <More entry={entry} id={id} />}
    </li>
  );
}

/** @param {{ save: any, played?: any[] }} props `played`: the events of play an older settlement still holds */
export default function ChangeLogTab({ save, played = [] }) {
  const stored = save?.campaignState?.changeLog;
  const log = useMemo(() => readChangeLog(stored), [stored]);
  const created = createdAt(save);
  const lines = useMemo(() => linesOfLog(log, created), [log, created]);
  const ids = useId();
  const today = dayOf(new Date());
  // null: not chosen yet, so the range goes on from the first line to today
  const [range, setRange] = useState(/** @type {{ from: string | null, to: string | null }} */ ({ from: null, to: null }));
  const [kind, setKind] = useState(/** @type {import('../../domain/changeLog/changeLog.js').Kind | 'all'} */ ('all'));
  const from = range.from ?? (lines.length ? dayOf(lines[lines.length - 1].at) : today);
  const to = range.to ?? today;
  const days = daysOf(lines, { from, to, kind });
  const field = (/** @type {'from' | 'to'} */ side, /** @type {string} */ value) => (
    <label htmlFor={`${ids}-${side}`} className="lk-changes-date">{W[side]} <input id={`${ids}-${side}`} type="date" className="lk-search lk-changes-field" value={value} aria-label={side === 'from' ? W.from : 'To'}
      onChange={(e) => { const picked = e.target.value; setRange((r) => ({ ...r, [side]: picked })); }} /></label>
  );
  return (
    <>
      <Surface as="article" className="lk-page lk-changes-page">
        <p className="lk-changes-lead">{W.lead}</p>
        <p className="lk-changes-range">{field('from', from)} {field('to', to)}</p>
        <p data-blot-set className="lk-ledger-filters">
          <FilterChoice chosen={kind === 'all'} onPick={() => setKind('all')}>{W.all}</FilterChoice>
          {KINDS.map((k) => <FilterChoice key={k} chosen={kind === k} onPick={() => setKind(k)}>{KIND_WORDS[k]}</FilterChoice>)}
        </p>
        {days.length === 0 && <p className="lk-changes-none">{W.none}</p>}
        {days.map((d) => (
          <section key={d.day}>
            <h3 className="lk-changes-day">{formatDate(d.lines[0].at)}</h3>
            <ul className="lk-changes-list">{d.lines.map((line) => <Change key={line.id} line={line} />)}</ul>
          </section>
        ))}
        {olderGone(log) && <p className="lk-changes-none">{W.older}</p>}
      </Surface>
      {played.length > 0 && <Suspense fallback={null}><ChronicleTab entries={played} /></Suspense>}
    </>
  );
}
