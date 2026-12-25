import { TOWN_PAGE_WORDS as W, kindLines, namesEnd } from '../../copy/townPages.js';
import { priceMovesOf } from '../../domain/display/priceMoves.js';
import { namesTold, rulersTold } from './heldNames.js';
import { townPrinted } from '../../domain/display/townPrinted.js';

/**
 * townPages/WhatChanges.jsx: "WHAT CHANGES" WHERE A PAGE ADDS AND TAKES OUT (REMOVING 1; the owner's words of about 07:56 UTC on
 * 2026-12-22, "see the net changes on the side"). One reading and one drawing for the pages that change a kind and for a person deleted:
 * who rules now, what else comes, what else goes, whose price moves, what stays as it was. It draws what it is handed and writes nothing.
 */

/**
 * @typedef {{ added: string[], changed: string[], removed: string[], left: string[], named?: string[], warn: string[], rulers: Array<[string, string]>, prices: Array<[string, string]>, follows?: import('./followsTold.js').Follows,
 *   things?: boolean, renamedOn?: string[] }} Told
 *   `named`: the names that some words still say, each with its pages (heldNames.js, ownPlaceWords.js); `left`: what else stays, which names nothing;
 *   `follows`: what moves on the people's cards, and the ties, places, powers and crises that move with them (followsTold.js); `things`: the page adds things, so that whoever
 *   comes with one stands under "Also added"; `renamedOn`: the pages whose words took a new name along (toldWhole.js)
 */

/**
 * What the steps change together, beyond the names the maker pressed.
 * @param {{ delta: any[], left: any[] }} steps the door's lines, laid together @param {(line: any) => boolean} isPressed is this line the press itself?
 * @param {any} before @param {any} after
 * @param {(step: { delta: any[], left: any[] }, before: any, after: any) => Omit<Told, 'rulers' | 'prices' | 'named'>} summarize the pages' one summary of the door's lines
 * @param {{ altogether?: boolean }} [how] `altogether`: only a good that is gone from the settlement altogether is one it left behind
 * @returns {Told}
 */
export function toldOf(steps, isPressed, before, after, summarize, { altogether = false } = {}) {
  // where a name still stands is told with its page, so the door's bare line of it is not; a crisis's council that comes or goes is told by "Government"
  const all = summarize({ delta: steps.delta.filter((line) => !isPressed(line) && line.thing?.kind !== 'government'), left: steps.left.filter((line) => line.cause !== 'name_still_stands') }, before, after);
  return { ...all, named: namesTold(before, after, altogether), rulers: rulersTold(before, after), prices: pricesTold(before, after) };
}

/** What costs more and what costs less after the change: a label and its names, each only where there are any. @param {any} before @param {any} after @returns {Array<[string, string]>} */
function pricesTold(before, after) {
  const { more, less } = priceMovesOf(before, after);
  /** @type {Array<[string, string[]]>} */
  const both = [[W.costsMore, more], [W.costsLess, less]];
  return both.filter(([, names]) => names.length > 0).map(([label, names]) => { const run = oneRun(names); return [label, run[0].toUpperCase() + run.slice(1)]; });
}

/** Whether the column has a part to draw. @param {Told} told */
export const anyDrawn = (told) => [told.added, told.removed, told.named ?? [], told.left, told.warn, told.rulers, told.prices, ...(told.follows ? [...Object.values(told.follows.cards), told.follows.parts] : []), told.renamedOn ?? []].some((l) => l.length > 0);
/** Whether anything changes at all; a page that changes is told by no list, for none could name every page. @param {Told} told */
export const anyTold = (told) => told.changed.length > 0 || anyDrawn(told);

/** The names in one run; a name that holds a comma of its own parts them by a semicolon. @param {string[]} run */
function oneRun(run) {
  if (run.some((name) => name.includes(','))) return run.join('; ');
  return run.join(', ');
}

/** One part of the column: its label, and its names in one run or its lines. @param {{ label: string, run?: string[], lines?: string[] } & Record<string, unknown>} props */
export function ToldPart({ label, run = [], lines = [], ...rest }) {
  if (!run.length && !lines.length) return null;
  return (
    <div className="tp-changes__part" {...rest}>
      <p className="tp-changes__label">{label}</p>
      {run.length > 0 && <p className="tp-changes__run">{townPrinted(oneRun(run))}</p>}
      {lines.map((line) => <p key={line} className="tp-changes__run">{townPrinted(line)}</p>)}
    </div>
  );
}

/** What comes, or what goes, PEOPLE FIRST (the owner's word of 2026-12-25): the names, what stands on those people's cards, then the powers and the goods. @param {string[]} words @param {string[]} cards */
const peopleFirst = (words, cards) => { const at = namesEnd(words); return [...kindLines(words.slice(0, at)), ...cards, ...kindLines(words.slice(at))]; };

/** @param {{ told: Told, alone?: boolean }} props `alone`: nothing else stands told of the choice, so that where nothing follows from it the column says so */
export default function WhatChanges({ told, alone = false }) {
  if (!anyDrawn(told) && told.changed.length) return <p className="tp-changes__run" data-town-nothing-else="">{W.nothingComesOrGoes}</p>;
  if (alone && !anyTold(told)) return <p className="tp-changes__run" data-town-nothing-else="">{W.nothingElse}</p>;
  const { things = false, follows } = told;
  const [comes, goes] = things && follows ? [follows.cards.added, follows.cards.removed] : [[], []];
  /** @type {Array<['added' | 'removed', string, string[], boolean]>} the last: whether it names anybody */
  const both = [['added', W.alsoAdded, peopleFirst(told.added, comes), namesEnd(told.added) + comes.length > 0], ['removed', W.alsoRemoved, peopleFirst(told.removed, goes), namesEnd(told.removed) + goes.length > 0]];
  if (both[1][3] && !both[0][3]) both.reverse(); // only goods come, and somebody goes: who goes is told first
  const parts = follows?.parts.map((part) => <ToldPart key={part.id} label={part.label} lines={part.lines} data-town-follows={part.id} />);
  return (
    <div className="tp-changes">
      {told.warn.length > 0 && <div className="tp-warn" role="note" data-town-warn="">{told.warn.map((w) => <p key={w} className="tp-warning">{townPrinted(w)}</p>)}</div>}
      {told.follows && !things && [['added', W.added], ['changed', W.changed], ['removed', W.removed]].map(([how, label]) => <ToldPart key={how} label={label} lines={told.follows?.cards[/** @type {'added'} */ (how)]} data-town-cards={how} />)}
      {told.rulers.map(([label, line]) => <ToldPart key={label} label={label} lines={[line]} data-town-ruler-now={label} />)}
      <ToldPart label={W.newNameOn} run={told.renamedOn} data-town-name-on="" />
      {!things && parts}
      {both.map(([how, label, lines]) => <ToldPart key={how} label={label} lines={lines} data-town-also={how} />)}
      {things && <ToldPart label={W.changed} lines={follows?.cards.changed} data-town-cards="changed" />}
      {things && parts}
      {told.prices.map(([label, line]) => <ToldPart key={label} label={label} lines={[line]} data-town-prices={label} />)}
      <ToldPart label={W.stillNamed} lines={told.named} data-town-named="" />
      <ToldPart label={W.leftAsItWas} lines={told.left} data-town-left="" />
    </div>
  );
}
