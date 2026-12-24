import { useCallback, useMemo, useRef, useState } from 'react';
import Button from '../primitives/Button.jsx';
import { crInkChip } from '../generate/crChip.js';
import { RESOURCE_DATA } from '../../data/goods/identity.js';
import { getCompatibleResources } from '../../domain/resourceTerrainCompatibility.js';
import { PLACE_ROUTES, placeOf, resourcesOfLand, resourceStateOf } from '../../domain/townEdit/placeFit.js';
import { selectTownEdit } from '../../store/townEditSession.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { resourceDisplayName } from '../../domain/display/resourceDisplayName.js';
import { orderByGroup } from '../../design/organic/lookOrder.js';
import { mayStopLine, notInLandLine, notOnRouteLine, personPartLine, refusalLine, TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';
import { Names, RedKey, Told } from './AddingNames.jsx';
import ChangeFrame from './ChangeFrame.jsx';
import { aToZ, summary } from './changeSummary.js';
import { ownPlaceWords } from './ownPlaceWords.js';
import { countPlace, savePlace } from './placeSave.js';
import { get, set, useChangeActs, useOpenTown } from './useChangePage.js';
import { tellTogether, useChosenSteps } from './useChosenSteps.js';
import { useTeller } from './useTeller.js';
import WhatChanges, { ToldPart, toldOf } from './WhatChanges.jsx';

/**
 * townPages/TownResourcesPage.jsx: "CHANGE RESOURCES" (the owner's orders 98 and 99 of 2026-12-24: "the resources tab should have a change resources
 * and allow to change the status if the resources as well"). From the Resources page's Actions, as "Change institutions" stands: every resource of
 * the catalogue in Create's groups and words, the settlement's own chosen, in red what its land and route do not normally give.
 *
 * THE GUARANTEE: each name is at most one change through the one door, from what the saved settlement holds to what the page shows; back at what
 * it holds, it is none. Beside a chosen name stand "Abundant" and "Depleted", one of them at most chosen. What the Resources page prints as there
 * for the sake of an institution alone is no resource of the settlement's own: it is not chosen here, and goes with its institution.
 */

/** @typedef {'none' | 'there' | 'abundant' | 'depleted'} State */
/** The two states a chosen name may be set to, as printed. */
const STATES = Object.freeze([/** @type {const} */ (['abundant', W.abundant]), /** @type {const} */ (['depleted', W.depleted])]);
const cap = (/** @type {string} */ w) => w.charAt(0).toUpperCase() + w.slice(1);
/** A small press beside a name: the Forge form's chip, less room about it. @param {boolean} on */
const smallFace = (on) => { const { style, ...rest } = crInkChip(on); return { ...rest, style: { ...style, padding: '4px 10px' } }; };

/** @param {{ saveId: string | number, onClose: () => void }} props */
export default function TownResourcesPage({ saveId, onClose }) {
  const open = useOpenTown(saveId);
  const { base, town } = open;
  const [shown, setShown] = useState(/** @type {null | ReturnType<typeof toldOf>} */ (null));
  const teller = useTeller();
  /** The state each pressed name is taken to, read at once by the next press. @type {React.MutableRefObject<Record<string, State>>} */
  const picks = useRef({});
  const { chosen, refused, working, press } = useChosenSteps(get, set, (laid) => {
    picks.current = Object.fromEntries(laid.map((c) => [c.key, /** @type {State} */ (c.change.state)]));
    const after = selectTownEdit(get())?.town?.settlement;
    if (!laid.length || !after) { setShown(null); return; }
    const told = toldOf(tellTogether(laid), () => false, base, after, (steps, a, b) => summary(steps, a, b, { withRole: true }));
    setShown({ ...told, left: [...ownPlaceWords(base, after, open.row?.dossier_edits), ...told.left] });
  });

  const { terrain, route } = useMemo(() => placeOf(base ?? {}), [base]);
  const groups = useMemo(() => {
    const given = resourcesOfLand(terrain, route);
    const entries = Object.keys(RESOURCE_DATA).map((key) => ({ key, name: resourceDisplayName(key), fits: given.has(key), group: String(/** @type {any} */ (RESOURCE_DATA)[key].category) }));
    return orderByGroup(entries, { nameOf: (e) => e.name, groupOf: (e) => e.group, catchAll: ['special'] });
  }, [terrain, route]);
  const entryOf = useMemo(() => new Map(groups.flatMap((g) => g.members).map((e) => [e.key, e])), [groups]);
  const stood = useCallback((/** @type {string} */ key) => /** @type {State} */ (resourceStateOf(base?.config, key)), [base]);
  const stateOf = (/** @type {string} */ key) => /** @type {State} */ (chosen.find((c) => c.key === key)?.change.state ?? stood(key));
  const stand = useMemo(() => new Set([...entryOf.keys()].filter((key) => (chosen.find((c) => c.key === key)?.change.state ?? stood(key)) !== 'none')), [entryOf, chosen, stood]);

  const lay = useCallback((/** @type {{ key: string, name: string }} */ entry, /** @type {State} */ state) => {
    picks.current = { ...picks.current, [entry.key]: state };
    press({ key: entry.key, name: entry.name, change: { kind: 'change-resource', key: entry.key, state } }, state !== stood(entry.key));
  }, [press, stood]);
  // a second press takes the first one back: a name the settlement has returns in the state it had
  const onPress = useCallback((/** @type {{ key: string, name: string }} */ entry, /** @type {boolean} */ yes) => lay(entry, !yes ? 'none' : stood(entry.key) === 'none' ? 'there' : stood(entry.key)), [lay, stood]);
  const onState = (/** @type {{ key: string, name: string }} */ entry, /** @type {State} */ state) => lay(entry, (picks.current[entry.key] ?? stood(entry.key)) === state ? 'there' : state);

  const count = chosen.length;
  const save = async () => {
    const result = await savePlace(get, set, String(saveId), null);
    if (result.ok) countPlace(base, chosen.map((c) => c.change));
    return result;
  };
  const page = useChangeActs({ kind: 'resources', open, moved: count > 0, working, ready: count > 0, save, onClose, at: chosen });

  /** What the column tells of one name: what it is good for, and why it stands in red. @param {string} key */
  const explain = (key) => {
    const entry = entryOf.get(key);
    if (!entry) return null;
    const { desc, tradeGoods } = /** @type {any} */ (RESOURCE_DATA)[key];
    // where some other route on this land gives it, the route is the reason, else the land
    const byRoute = !entry.fits && PLACE_ROUTES.some((r) => getCompatibleResources(r, terrain).some((c) => c.key === key && c.offered));
    return { name: entry.name, desc, needs: entry.fits ? [] : [byRoute ? notOnRouteLine(route) : notInLandLine(terrain)], notes: [],
      facts: /** @type {Array<[string, string]>} */ (tradeGoods?.length ? [[W.tradeGoods, aToZ(tradeGoods.map((/** @type {string} */ good) => String(goodNamePrinted(good)))).join(', ')]] : []) };
  };
  const beside = (/** @type {{ key: string, name: string }} */ entry) => {
    const now = stateOf(entry.key);
    return (
      <span className="tp-states" role="group" aria-label={entry.name} data-town-states={entry.key}>
        {STATES.map(([state, words]) => <Button key={state} size="sm" {...smallFace(now === state)} aria-pressed={now === state} aria-label={`${words}: ${entry.name}`} data-town-state={state} disabled={page.saving} onClick={() => onState(entry, state)}>{words}</Button>)}
      </span>
    );
  };
  const named = (/** @type {(was: State, now: State) => boolean} */ of) => chosen.filter((c) => of(stood(c.key), /** @type {State} */ (c.change.state)));
  const stateWord = (/** @type {State} */ state) => STATES.find(([id]) => id === state)?.[1];
  /** A name with the state it is set to, or alone where a state is taken off. @param {{ key: string, name: string, change: Record<string, unknown> }} c */
  const withState = (c) => { const word = stateWord(/** @type {State} */ (c.change.state)); return word ? personPartLine(c.name, word) : c.name; };
  const redChosen = chosen.some((c) => c.change.state !== 'none' && entryOf.get(c.key)?.fits === false);
  return (
    <ChangeFrame kind="resources" heading={W.changeResources} lead={W.savePlaceNames} open={open} page={page}>
      <div className="tp-body tp-body--names">
        <div className="tp-list">
          <RedKey town={town} />
          <div data-blot-each="">
            {groups.map((g) => (
              <section key={g.label} id={`tp-resources-${g.label}`} data-lk-mark={cap(g.label)} className="tp-class">
                <h3 className="tp-class__head">{cap(g.label)}</h3>
                <Names entries={g.members} chosen={stand} onPress={onPress} says={teller.says} disabled={page.saving} beside={beside} />
              </section>
            ))}
          </div>
        </div>
        <aside className="tp-pick">
          <Told teller={teller} explain={explain} />
          <div className="tp-follows" aria-live="polite">
            <ToldPart label={W.add} run={aToZ(named((was, now) => was === 'none' && now !== 'none').map(withState))} data-town-pressed="add" />
            <ToldPart label={W.remove} run={aToZ(named((was, now) => was !== 'none' && now === 'none').map((c) => c.name))} data-town-pressed="remove" />
            <ToldPart label={W.changed} run={aToZ(named((was, now) => was !== 'none' && now !== 'none').map(withState))} data-town-pressed="change" />
            <p className="tp-changes__head">{W.changes}</p>
            {Object.entries(refused).map(([key, { name, code, detail }]) => <p key={key} className="tp-line" role="status" data-town-refusal={key}>{name}: {refusalLine(code, town, code === 'server_version' ? count > 0 : detail)}</p>)}
            {working && <p className="tp-changes__run" role="status" data-town-working="">{W.working}</p>}
            {!count && !working && <p className="tp-changes__run" data-town-nothing-chosen="">{W.nothingChosen}</p>}
            {redChosen && <p className="tp-warning" data-town-may-stop="">{mayStopLine(town)}</p>}
            {count > 0 && shown && <WhatChanges told={shown} />}
          </div>
        </aside>
      </div>
    </ChangeFrame>
  );
}
