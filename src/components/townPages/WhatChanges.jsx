import { TOWN_PAGE_WORDS as W, kindLines } from '../../copy/townPages.js';
import { namesTold, rulersTold } from './heldNames.js';

/**
 * townPages/WhatChanges.jsx: "WHAT CHANGES" WHERE A PAGE ADDS AND TAKES OUT (REMOVING 1; the owner's words of about 07:56 UTC on
 * 2026-12-22, "see the net changes on the side"). One reading and one drawing for the pages that change a kind and for a person deleted:
 * who rules now, what else comes, what else goes, which pages change, what stays as it was. It draws what it is handed and writes nothing.
 */

/**
 * @typedef {{ added: string[], changed: string[], removed: string[], left: string[], warn: string[], rulers: Array<[string, string]> }} Told
 */

/**
 * What the steps change together, beyond the names the maker pressed.
 * @param {{ delta: any[], left: any[] }} steps the door's lines, laid together @param {(line: any) => boolean} isPressed is this line the press itself?
 * @param {any} before @param {any} after
 * @param {(step: { delta: any[], left: any[] }, before: any, after: any) => Omit<Told, 'rulers'>} summarize the pages' one summary of the door's lines
 * @param {{ altogether?: boolean }} [how] `altogether`: only a good that is gone from the settlement altogether is one it left behind
 * @returns {Told}
 */
export function toldOf(steps, isPressed, before, after, summarize, { altogether = false } = {}) {
  // where a name still stands is told with its page, so the door's bare line of it is not; a crisis's council that comes or goes is told by "Government"
  const all = summarize({ delta: steps.delta.filter((line) => !isPressed(line) && line.thing?.kind !== 'government'), left: steps.left.filter((line) => line.cause !== 'name_still_stands') }, before, after);
  return { ...all, left: [...namesTold(before, after, altogether), ...all.left], rulers: rulersTold(before, after) };
}

/** Whether there is anything to tell. @param {Told} told */
export const anyTold = (told) => [told.added, told.changed, told.removed, told.left, told.warn, told.rulers].some((l) => l.length > 0);

/** One part of the column: its label, and its names in one run or its lines. @param {{ label: string, run?: string[], lines?: string[] } & Record<string, unknown>} props */
export function ToldPart({ label, run = [], lines = [], ...rest }) {
  if (!run.length && !lines.length) return null;
  return (
    <div className="tp-changes__part" {...rest}>
      <p className="tp-changes__label">{label}</p>
      {run.length > 0 && <p className="tp-changes__run">{run.join(', ')}</p>}
      {lines.map((line) => <p key={line} className="tp-changes__run">{line}</p>)}
    </div>
  );
}

/** @param {{ told: Told, alone?: boolean }} props `alone`: nothing else stands told of the choice, so that where nothing follows from it the column says so */
export default function WhatChanges({ told, alone = false }) {
  if (alone && !anyTold(told)) return <p className="tp-changes__run" data-town-nothing-else="">{W.nothingElse}</p>;
  return (
    <div className="tp-changes">
      {told.warn.length > 0 && <div className="tp-warn" role="note" data-town-warn="">{told.warn.map((w) => <p key={w} className="tp-warning">{w}</p>)}</div>}
      {told.rulers.map(([label, line]) => <ToldPart key={label} label={label} lines={[line]} data-town-ruler-now={label} />)}
      <ToldPart label={W.alsoAdded} lines={kindLines(told.added)} data-town-also="added" />
      <ToldPart label={W.alsoRemoved} lines={kindLines(told.removed)} data-town-also="removed" />
      <ToldPart label={W.pagesChange} run={told.changed} />
      <ToldPart label={W.leftAsItWas} lines={told.left} data-town-left="" />
    </div>
  );
}
