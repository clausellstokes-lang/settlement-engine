import { useMemo } from 'react';
import { Names } from './AddingNames.jsx';
import NameField from './NameField.jsx';
import { QUIET } from './NameChoice.jsx';
import WhatChanges, { anyTold } from './WhatChanges.jsx';
import { orderByName } from '../../design/organic/lookOrder.js';
import { tieKindShown } from '../../domain/relationships/cardTies.js';
import { curly } from '../../domain/display/townText.js';
import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';

/**
 * townPages/TieChoices.jsx: THE TWO PARTS A TIE'S PAGE HAS OVER ITS WORDS (R115; the chair's answer of about 16:04 UTC on 2026-12-22, on the owner's
 * word: "The page gets both NPCs and the kind of tie above the words, and you can change each of them."). The two NPCs, each found by typing
 * (NameField.jsx); the kinds of tie, names to press, A to Z, those not normally forged between these two in red; and what else changes with
 * the choice, under the kinds. It draws what `useTieChoice` hands it and writes nothing.
 * @param {{ tie: NonNullable<ReturnType<typeof import('./useTieChoice.js').useTieChoice>>, record: any, hash: any, disabled: boolean, quiet: boolean }} props
 *   `quiet`: a deletion stands chosen, which tells of its own changes
 */
export default function TieChoices({ tie, record, hash, disabled, quiet }) {
  const { choices, choose } = tie;
  const people = useMemo(() => new Map((Array.isArray(record?.npcs) ? record.npcs : []).filter((p) => p?.id != null)
    .map((p) => [String(p.id), { name: String(p.name || ''), group: W.rumourPeople, key: String(p.id) }])), [record]);
  const among = (/** @type {string[]} */ ids) => ids.flatMap((id) => people.get(id) ?? []);
  const kinds = useMemo(() => orderByName(choices.kinds.map(({ key, label, fits }) => ({ key, name: curly(tieKindShown(label)), fits })), (k) => k.name), [choices]);
  const black = useMemo(() => new Set(choices.tie ? [choices.tie] : []), [choices]);
  const kind = (/** @type {{ key: string }} */ entry, /** @type {boolean} */ yes) => { if (yes) choose({ tie: entry.key }); };
  return (
    <>
      <section id="ek-people" data-lk-mark={W.rumourPeople} aria-labelledby="ek-people-head">
        <h3 className="ek-page__sub" id="ek-people-head">{W.rumourPeople}</h3>
        <NameField id="ek-tie-first" label={W.tieFirst} value={people.get(choices.from)?.name || ''} names={among(choices.first)} hash={hash} disabled={disabled} onChoose={(from) => choose({ from })} />
        <NameField id="ek-tie-second" label={W.tieSecond} value={people.get(choices.to)?.name || ''} names={among(choices.second)} hash={hash} disabled={disabled} onChoose={(to) => choose({ to })} />
        <p className="ek-page__note ek-hint">{W.typePerson}</p>
      </section>
      <section id="ek-kind" data-lk-mark={W.tieKind} aria-labelledby="ek-kind-head">
        <h3 className="ek-page__sub" id="ek-kind-head">{W.tieKind}</h3>
        <p className="tp-key" data-town-red-key="">{W.kindKeyBefore}<span className="tp-key__red">{W.redKeyRed}</span>{W.kindKeyAfter}</p>
        <div data-blot-set=""><Names entries={kinds} chosen={black} onPress={kind} says={QUIET} disabled={disabled} /></div>
        {!quiet && tie.told && anyTold(tie.told) && <div className="ek-told"><h4 className="tp-changes__head">{W.changes}</h4><WhatChanges told={tie.told} /></div>}
      </section>
    </>
  );
}
