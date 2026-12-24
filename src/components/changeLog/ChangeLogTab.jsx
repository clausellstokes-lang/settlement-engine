/**
 * changeLog/ChangeLogTab.jsx: THE CHRONICLE ON THE NOTES TAB (CHRONICLE 1 and 2; the owner's words of 2026-12-24: "Chronicles should be very detailed on
 * what was changed added or removed. It is the complete documentation of everything that was changed."). Every change to a saved settlement, newest
 * first: its sentence, what the maker set beneath it, what came with it in a line each, and behind "Show" everything the pages printed otherwise.
 *
 * THE MAKER'S ALONE: OutputContainer.jsx stands it where Versions stands, a live saved row and never the player view. Nothing here writes.
 *
 * A NAME LINKS ONLY WHILE THAT THING STANDS: EntityLink prints the plain word where the settlement's own index no longer knows the id. What is told
 * beneath a sentence is text as the pages printed it that day, so it is drawn as plain words.
 *
 * THE OLD LIST OF PLAY, where an older settlement still holds such events, is handed drawn and printed beneath as it always was (new/tabs/ChronicleTab.jsx).
 */
import { Fragment, useId, useRef, useState } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicChangeLog.css';
import { KINDS } from '../../domain/changeLog/changeLog.js';
import { LOOK_LINK_STYLE } from '../../design/organic/lookLink.js';
import { kindLines } from '../../copy/townPages.js';
import { isSentence } from '../../domain/changeLog/compareReadings.js';
import { usedTool } from '../../lib/usage.js';
import { chronicleKindCode } from '../../lib/usageReasons.js';
import { formatDate } from '../gallery/galleryUtils.js';
import { Surface } from '../organic/Manuscript.jsx';
import { labelWords, Verb } from '../organic/Devices.jsx';
import FilterChoice from '../organic/FilterChoice.jsx';
import EntityLink from '../primitives/EntityLink.jsx';
import { CHRONICLE_WORDS as W, alsoOn, KIND_WORDS, missedLine, sentenceOf } from './changeLogWords.js';
import { chosen, createdAt, dayOf, daysOf, pagesOf, timeOf, toldLine, underOneLabel } from './changeLogView.js';
import { pageLabel } from './dossierPages.js';
import { useChronicle } from './useChronicle.js';

/** @typedef {import('../../domain/changeLog/changeLog.js').Head} Head */
/** @typedef {import('../../domain/changeLog/changeLog.js').Line} Line */
/** @typedef {import('../../domain/changeLog/changeLog.js').Thing} Thing */

/** A label and its words, to read and copy. @param {{ label?: string, under?: boolean, children?: import('react').ReactNode }} props `under`: a side of what the label above names */
const Labelled = ({ label, under = false, children }) => <p className={under ? 'lk-entry__line lk-changes-under' : 'lk-entry__line'}>{label && <><span className="lk-entry__label">{labelWords(label)}</span>{children && ' '}</>}{children}</p>;

/** The other pages that print it, in the quiet ink: run on after a value or a name, by themselves after a sentence or alone. @param {{ pages?: ReadonlyArray<string>, after: string }} props */
function Also({ pages, after }) {
  if (!pages?.length) return null;
  const said = alsoOn(pages.map(pageLabel));
  return <span className="lk-changes-also">{after && !isSentence(after) ? `, ${said}` : `${after ? ' ' : ''}${said.charAt(0).toUpperCase()}${said.slice(1)}`}</span>;
}

/** One line of what changed. @param {{ line: Pick<Line, 'label' | 'was' | 'now' | 'said' | 'op' | 'also'>, whole?: boolean, over?: boolean, under?: boolean }} props `over`, `under`: of several lines of one label (changeLogView.js) */
function Told({ line, whole = false, over = false, under = false }) {
  const told = toldLine(line, whole);
  if (under && 'words' in told) return <>{over && <Labelled label={told.label} />}<Labelled under>{told.words}<Also pages={line.also} after={told.words} /></Labelled></>;
  if ('words' in told) return <Labelled label={told.label}>{told.words}<Also pages={line.also} after={told.words} /></Labelled>;
  return (
    <>
      {told.label && <p className="lk-entry__line"><span className="lk-entry__label">{labelWords(told.label)}</span></p>}
      <Labelled label={W.was} under={!!told.label}>{told.was}</Labelled>
      <Labelled label={W.now} under={!!told.label}>{told.now}<Also pages={line.also} after={told.now} /></Labelled>
    </>
  );
}

/** The lines the maker set, each card's name before its own where there are several. @param {{ own: ReadonlyArray<Line> }} props */
const Own = ({ own }) => own.length > 0 && (
  <div className="lk-changes-own">
    {underOneLabel(own).map(({ line, over, under }, i) => <Fragment key={i}>{line.name && line.name !== own[i - 1]?.name && <p className="lk-changes-name">{line.name}</p>}<Told line={line} over={over} under={under} /></Fragment>)}
  </div>
);

/** One thing a page printed otherwise, under the page's name, which is not said a second time. @param {{ thing: Thing, page: string }} props */
function OneThing({ thing, page }) {
  const word = thing.op === 'add' ? W.added : thing.op === 'remove' ? W.removed : '';
  const said = thing.name || (thing.head === page && !word ? '' : thing.head) || '';
  // a sentence that is the card's name, or a heading: what it says now is the line above; a short one says both there
  const [first, ...rest] = thing.lines;
  const renamed = !!said && !!first?.was && !first.label && first.now === said;
  const told = renamed ? toldLine(first) : null;
  const name = told && 'words' in told ? told.words : said;
  return (
    <div className="lk-changes-thing">
      {(said || word || thing.also) && (
        <p className="lk-changes-name">
          {thing.over && <span className="lk-changes-over">{labelWords(thing.over)} </span>}{name}{said && word ? ' ' : ''}{word && <span className="lk-changes-op">{word}</span>}
          <Also pages={thing.also || (renamed ? first.also : undefined)} after={word || name} />
        </p>
      )}
      {told && 'was' in told && <Labelled label={W.was}>{first.was}</Labelled>}
      {underOneLabel(renamed ? rest : thing.lines).map(({ line, over, under }, i) => <Told key={i} line={line} whole={thing.op !== 'change'} over={over} under={under} />)}
    </div>
  );
}

/** What came with a change, one short line each. @param {{ entry: Head, children?: import('react').ReactNode }} props */
function Beside({ entry, children }) {
  const more = entry.more || {};
  /** @type {Array<[string, string]>} */
  const lines = [];
  if (more.added) lines.push([W.alsoAdded, kindLines(more.added).join('; ')]);
  if (more.removed) lines.push([W.alsoRemoved, kindLines(more.removed).join('; ')]);
  if (more.changed) lines.push([W.alsoChanged, more.changed.map((c) => `${pageLabel(c.page)} (${c.n})`).join(', ')]);
  if (!lines.length && !entry.missed && !entry.open) return null;
  return (
    <div className="lk-changes-beside">
      {lines.map(([label, words]) => <p key={label} className="lk-changes-short">{`${label}: ${words}.`}</p>)}
      {(entry.missed || []).map((page) => <p key={page} className="lk-changes-short">{missedLine(pageLabel(page))}</p>)}
      {entry.open && <p className="lk-changes-short" role="status">{W.notYet}</p>}
      {lines.length > 0 && children}
    </div>
  );
}

/** One change. @param {{ entry: Head, onOpen: (id: string) => Promise<import('../../domain/changeLog/changeLog.js').Entry | null> }} props */
function Change({ entry, onOpen }) {
  const [state, setState] = useState(/** @type {{ open: boolean, things: Thing[] | null, failed: boolean }} */ ({ open: false, things: null, failed: false }));
  const id = useId();
  const ask = () => { onOpen(entry.id).then((found) => setState((s) => ({ ...s, things: found?.things ?? null, failed: !found?.things })), () => setState((s) => ({ ...s, failed: true }))); };
  const turn = () => { usedTool('chronicle', state.open ? 'close' : 'open'); if (!state.open && !state.things) ask(); setState((s) => ({ ...s, open: !s.open, failed: false })); };
  const words = sentenceOf(entry).map((p, i) => (typeof p === 'string' ? p : p.id ? <EntityLink key={i} id={p.id} fallback={p.name} verbatim style={LOOK_LINK_STYLE} onGo={() => usedTool('chronicle', 'go')} /> : <span key={i}>{p.name}</span>));
  return (
    <li className="lk-changes-line">
      <p className="lk-changes-said"><time className="lk-changes-time" dateTime={entry.at}>{timeOf(entry.at)}</time><span className="lk-changes-words">{words}</span></p>
      <Own own={entry.own} />
      <Beside entry={entry}>{!entry.open && <p className="lk-changes-turn"><Verb onAction={turn} expanded={state.open} controls={id}>{state.open ? W.hide : W.show}</Verb></p>}</Beside>
      {state.open && (state.things || state.failed) && (
        <div id={id} className="lk-changes-more">
          {state.things ? pagesOf(state.things).map(({ page, things }) => (
            <section key={page}><h4 className="lk-changes-page-name">{pageLabel(page)}</h4>{things.map((t, i) => <OneThing key={i} thing={t} page={pageLabel(page)} />)}</section>
          )) : <Failed onAgain={ask} />}
        </div>
      )}
    </li>
  );
}

/** @param {{ onAgain: () => void }} props */
const Failed = ({ onAgain }) => <p className="lk-changes-none" role="status">{W.failed} <Verb onAction={onAgain}>{W.again}</Verb></p>;

/** @param {{ save: any, played?: import('react').ReactNode }} props `played`: the old list of play, drawn, where an older settlement still holds one */
export default function ChangeLogTab({ save, played = null }) {
  const ids = useId();
  const made = createdAt(save);
  const today = dayOf(new Date());
  // null: not chosen yet, so the range goes on from the settlement's first day to today, and nothing is left out by it
  const [range, setRange] = useState(/** @type {{ from: string | null, to: string | null }} */ ({ from: null, to: null }));
  const [kind, setKind] = useState(/** @type {import('../../domain/changeLog/changeLog.js').Kind | 'all'} */ ('all'));
  // a date typed is several changes of its field and one choice
  const dating = useRef(false);
  const pick = (/** @type {typeof kind} */ k) => {
    if (k !== kind) { if (k === 'all') usedTool('chronicle', 'clear'); else usedTool('chronicle', 'kind', { part: chronicleKindCode(k) }); }
    setKind(k);
  };
  const list = useChronicle(String(save?.id ?? ''), { from: range.from ?? '', to: range.to ?? '', kind });
  const first = list.whole && made && chosen({ at: made, kinds: ['settlement'] }, list.choice) ? made : null;
  const days = list.read ? daysOf(list.entries, first) : [];
  const field = (/** @type {'from' | 'to'} */ side, /** @type {string} */ value) => (
    <label htmlFor={`${ids}-${side}`} className="lk-changes-date">{W[side]} <input id={`${ids}-${side}`} type="date" className="lk-search lk-changes-field" value={value} aria-label={side === 'from' ? W.from : 'To'}
      onChange={(e) => { const picked = e.target.value; if (!dating.current) usedTool('chronicle', 'dates'); dating.current = true; setRange((r) => ({ ...r, [side]: picked })); }} onBlur={() => { dating.current = false; }} /></label>
  );
  return (
    <>
      <Surface as="article" className="lk-page lk-changes-page">
        <p className="lk-changes-lead">{W.lead}</p>
        <p className="lk-changes-range">{field('from', range.from ?? (made ? dayOf(made) : today))} {field('to', range.to ?? today)}</p>
        <p data-blot-set className="lk-ledger-filters">
          <FilterChoice chosen={kind === 'all'} onPick={() => pick('all')}>{W.all}</FilterChoice>
          {KINDS.map((k) => <FilterChoice key={k} chosen={kind === k} onPick={() => pick(k)}>{KIND_WORDS[k]}</FilterChoice>)}
        </p>
        <div className="lk-changes-days" aria-busy={list.busy}>
          {list.read && days.length === 0 && !list.failed && <p className="lk-changes-none">{W.none}</p>}
          {days.map((d) => (
            <Fragment key={`${d.day}${d.first ? '-first' : ''}`}>
              {d.first && <p className="lk-changes-none">{W.before}</p>}
              <section>
                <h3 className="lk-changes-day">{formatDate(d.first || d.entries[0].at)}</h3>
                <ul className="lk-changes-list">
                  {d.entries.map((entry) => <Change key={entry.id} entry={entry} onOpen={list.open} />)}
                  {d.first && <li className="lk-changes-line"><p className="lk-changes-said"><time className="lk-changes-time" dateTime={d.first}>{timeOf(d.first)}</time><span className="lk-changes-words">{W.created}</span></p></li>}
                </ul>
              </section>
            </Fragment>
          ))}
          {list.failed ? <Failed onAgain={list.go} /> : list.more && <p className="lk-changes-turn"><Verb onAction={() => { usedTool('chronicle', 'older'); list.go(); }} busy={list.busy}>{W.older}</Verb></p>}
        </div>
      </Surface>
      {played}
    </>
  );
}
