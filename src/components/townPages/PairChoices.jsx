import { useMemo } from 'react';
import { Names } from './AddingNames.jsx';
import NameField from './NameField.jsx';
import WhatChanges, { anyTold } from './WhatChanges.jsx';
import { orderByName } from '../../design/organic/lookOrder.js';
import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';

const nothing = () => {};
/** Nothing is told of these names beside them, so they say nothing (useTeller.js). */
const QUIET = Object.freeze({ enter: nothing, leave: nothing, focus: nothing, blur: nothing, press: nothing, gone: nothing });

/**
 * townPages/PairChoices.jsx: THE TWO PARTS A TIE'S PAGE HAS OVER ITS WORDS (R115; the chair's answer of about 16:04 UTC on 2026-12-22, on the owner's
 * word: "The page gets both NPCs and the kind of tie above the words, and you can change each of them."), and a conflict's page with its two
 * powers and what they fight over (R121). The two, each found by typing (NameField.jsx); the kinds, names to press, A to Z, those not normally
 * forged between these two in red; and what else changes with the choice, under the kinds. It draws what `usePairChoice` hands it and
 * writes nothing.
 * @param {{ tie: NonNullable<ReturnType<typeof import('./usePairChoice.js').usePairChoice>>, record: any, hash: any, disabled: boolean, quiet: boolean }} props
 *   `quiet`: a deletion stands chosen, which tells of its own changes
 */
export default function PairChoices({ tie, record, hash, disabled, quiet }) {
  const { choices, choose, pair, between, own } = tie;
  const { words } = pair;
  const ends = useMemo(() => pair.ends(record), [pair, record]);
  const among = (/** @type {string[]} */ ids) => ids.flatMap((id) => ends.get(id) ?? []);
  const stands = choices[pair.key];
  const kinds = useMemo(() => orderByName(choices.kinds.map(({ key, label, fits }) => ({ key, name: pair.kindShown(label), fits })), (k) => k.name), [choices, pair]);
  const black = useMemo(() => new Set(stands ? [stands] : []), [stands]);
  const had = useMemo(() => new Set(own ? [own] : []), [own]);
  const kind = (/** @type {{ key: string }} */ entry, /** @type {boolean} */ yes) => { if (yes) choose({ take: undefined, [pair.key]: entry.key }); };
  return (
    <>
      <section id="ek-people" data-lk-mark={words.two} aria-labelledby="ek-people-head">
        <h3 className="ek-page__sub" id="ek-people-head">{words.two}</h3>
        <NameField id="ek-tie-first" label={words.first} value={ends.get(choices.from)?.name || between?.ends[0].name || ''} names={among(choices.first)} hash={hash} disabled={disabled} onChoose={(from) => choose({ from })} />
        <NameField id="ek-tie-second" label={words.second} value={ends.get(choices.to)?.name || between?.ends[1].name || ''} names={among(choices.second)} hash={hash} disabled={disabled} onChoose={(to) => choose({ to })} />
        <p className="ek-page__note ek-hint">{words.hint}</p>
      </section>
      <section id="ek-kind" data-lk-mark={words.kind} aria-labelledby="ek-kind-head">
        <h3 className="ek-page__sub" id="ek-kind-head">{words.kind}</h3>
        <p className="tp-key" data-town-red-key="">{W.kindKeyBefore}<span className="tp-key__red">{W.redKeyRed}</span>{W.kindKeyAfter}</p>
        <div data-blot-set=""><Names entries={kinds} chosen={black} had={had} onPress={kind} says={QUIET} disabled={disabled} /></div>
        {!quiet && tie.told && (anyTold(tie.told) || !tie.working) && <div className="ek-told"><h4 className="tp-changes__head">{W.changes}</h4><WhatChanges told={tie.told} alone /></div>}
      </section>
    </>
  );
}
