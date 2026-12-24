import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isPopulation, placeOf, PLACE_ROUTES, PLACE_TERRAINS, PLACE_THREATS, POPULATION_LEAST, POPULATION_MOST, routeSuitsLand } from '../../domain/townEdit/placeFit.js';
import { popToTier } from '../../data/constants.js';
import { TYPED_NAME_MAX } from '../../domain/townEdit/typedWords.js';
import { selectTownEdit } from '../../store/townEditSession.js';
import { resourceDisplayName } from '../../domain/display/resourceDisplayName.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { mayStopLine, notInLandLine, notOnRouteLine, nowReads, refusalLine, TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';
import { Names, RedKey, Told } from './AddingNames.jsx';
import ChangeFrame from './ChangeFrame.jsx';
import DieMark from './DieMark.jsx';
import { countPlace, savePlace } from './placeSave.js';
import { ownPlaceWords } from './ownPlaceWords.js';
import { placeShown, routeName, sizeName, terrainName, threatName } from './placeShown.js';
import { aToZ, summary } from './changeSummary.js';
import { get, set, useChangeActs, useOpenTown } from './useChangePage.js';
import { tellTogether, useChosenSteps } from './useChosenSteps.js';
import { useTeller } from './useTeller.js';
import WhatChanges, { ToldPart, toldOf } from './WhatChanges.jsx';

/**
 * townPages/TownPlacePage.jsx: "CHANGE SETTLEMENT" (the owner's orders 98 and 99 of 2026-12-24: "user should be able to edit basic information
 * (name, terrain, population, trade route, etc.)", "consistent with other add change and edit pages for the dossier"). From the Overview's
 * Actions, a page of the family of TownAddingPage.jsx and TownPowersPage.jsx: its frame, its key line, its blots, its red, its column.
 *
 * THE GUARANTEE: the settlement's own number of people, land, route and threat stand chosen when the page opens. What differs from them is
 * ONE change through the one door, laid anew at every press, so that what is told is what Save writes; the new name goes with the same press by
 * its own road (placeSave.js). Everything may be chosen; what the forge does not put together stands in red (placeFit.js) and says why.
 */

/** How long after the last figure typed the number is worked, in milliseconds. */
const TYPED_WAIT = 700;
const PARTS = /** @type {const} */ (['population', 'terrain', 'route', 'threat']);
/** A choice's name on the page is its part and its stored word. @param {string} key */
const wordOf = (key) => key.slice(key.indexOf(':') + 1);
/** @param {any} s */
const landOf = (s) => (Array.isArray(s?.config?.nearbyResources) ? s.config.nearbyResources.map(String) : []);

/** @param {{ saveId: string | number, onClose: () => void }} props */
export default function TownPlacePage({ saveId, onClose }) {
  const open = useOpenTown(saveId);
  const { base, town, blocked } = open;
  const was = useMemo(() => placeOf(base ?? {}), [base]);
  const [name, setName] = useState(/** @type {null | string} */ (null));
  const [typed, setTyped] = useState(/** @type {null | string} */ (null));
  const [left, setLeft] = useState(false);
  const [shown, setShown] = useState(/** @type {null | { rows: Array<[string, string, string]>, told: ReturnType<typeof toldOf> }} */ (null));
  const teller = useTeller();
  /** What the maker has chosen that differs, read at once by the next press. @type {React.MutableRefObject<Record<string, any>>} */
  const picks = useRef({});

  const { chosen, refused, working, press } = useChosenSteps(get, set, (laid) => {
    const change = /** @type {Record<string, any>} */ (laid[0]?.change ?? {});
    // a press that no door answered is taken back whole, the figure typed with it
    if (picks.current.population !== change.population) setTyped(null);
    picks.current = change;
    const after = selectTownEdit(get())?.town?.settlement;
    if (!laid.length || !after) { setShown(null); return; }
    const [old, now] = [base, after].map(placeShown);
    const [had, has] = [base, after].map(landOf);
    const told = toldOf(tellTogether(laid), () => false, base, after, (steps, a, b) => summary(steps, a, b, { withRole: true }));
    const land = (/** @type {string[]} */ of, /** @type {string[]} */ less) => of.filter((key) => !less.includes(key)).map(resourceDisplayName);
    setShown({
      rows: /** @type {Array<[string, string, string]>} */ ([[W.population, old.population, now.population], [W.size, old.size, now.size], [W.terrain, old.terrain, now.terrain], [W.tradeRoute, old.route, now.route], [W.regionalThreat, old.threat, now.threat]]).filter(([, a, b]) => a !== b),
      told: { ...told, added: aToZ([...told.added, ...land(has, had)]), removed: aToZ([...told.removed, ...land(had, has)]), left: [...ownPlaceWords(base, after, open.row?.dossier_edits), ...told.left] },
    });
  });
  const place = /** @type {Record<string, any>} */ (chosen[0]?.change ?? {});
  const at = { ...was, ...Object.fromEntries(PARTS.filter((part) => place[part] !== undefined).map((part) => [part, place[part]])) };

  /** The one change, laid anew with this part of it. @type {(part: Record<string, any>) => void} */
  const lay = useCallback((part) => {
    const next = { ...picks.current, ...part };
    const differs = PARTS.filter((p) => next[p] !== undefined && next[p] !== was[p]);
    const change = /** @type {Record<string, any>} */ ({ kind: 'change-place', ...Object.fromEntries(differs.map((p) => [p, next[p]])), ...(differs.includes('terrain') ? { resources: next.resources === 'land' ? 'land' : 'keep' } : {}) });
    if (PARTS.every((p) => picks.current[p] === change[p]) && picks.current.resources === change.resources) return;
    picks.current = change;
    press({ key: 'place', name: W.changeSettlement, change }, differs.length > 0);
  }, [press, was]);
  const onPick = useCallback((/** @type {{ key: string }} */ entry) => lay({ [entry.key.split(':')[0]]: wordOf(entry.key) }), [lay]);

  // THE NUMBER OF PEOPLE, worked when its figures rest or its field is left
  const people = typed === null ? at.population : Number(typed);
  const sound = typed === null || people === was.population || (typed.trim() !== '' && isPopulation(people));
  useEffect(() => {
    if (typed === null || !sound) return undefined;
    const timer = setTimeout(() => lay({ population: people }), TYPED_WAIT);
    return () => clearTimeout(timer);
  }, [typed, sound, people, lay]);
  const waiting = typed !== null && people !== at.population;

  const newName = name !== null && name.trim() && name.trim() !== town ? name.trim() : null;
  const roll = async () => {
    const { drawFormName } = await import('../../lib/formName.js');
    setName(drawFormName(base?.config?.culture, newName ?? town).text);
  };

  const moved = chosen.length > 0 || !!newName || waiting;
  const save = async () => {
    const result = await savePlace(get, set, String(saveId), newName);
    if (result.ok) countPlace(base, chosen.map((c) => c.change), !!newName);
    return result;
  };
  const page = useChangeActs({ kind: 'place', open, moved, working, ready: sound && !waiting && (chosen.length > 0 || !!newName), save, onClose, at: newName });
  const off = page.saving;

  /** One part's names, the one that stands chosen. */
  const entries = useMemo(() => {
    const of = (/** @type {string} */ part, /** @type {readonly string[]} */ list, /** @type {(v: string) => string} */ say, /** @type {(v: string) => boolean} */ fits) => list.map((v) => ({ key: `${part}:${v}`, name: say(v), fits: fits(v) }));
    const routes = orderByName(of('route', PLACE_ROUTES, routeName, (v) => routeSuitsLand(at.terrain, v)), (e) => e.name);
    return {
      terrain: orderByName(of('terrain', PLACE_TERRAINS, terrainName, (v) => routeSuitsLand(v, at.route)), (e) => e.name),
      // what means no route stands last, as on Create
      route: [...routes.filter((e) => wordOf(e.key) !== 'isolated'), ...routes.filter((e) => wordOf(e.key) === 'isolated')],
      threat: of('threat', PLACE_THREATS, threatName, () => true),
      resources: [{ key: 'resources:keep', name: W.keepResources, fits: true }, { key: 'resources:land', name: W.landResources, fits: true }],
    };
  }, [at.terrain, at.route]);
  const stand = useMemo(() => new Set([`terrain:${at.terrain}`, `route:${at.route}`, `threat:${at.threat}`, `resources:${place.resources === 'land' ? 'land' : 'keep'}`]), [at.terrain, at.route, at.threat, place.resources]);
  const red = chosen.length > 0 && !routeSuitsLand(at.terrain, at.route);
  /** What the column tells of one name: why it stands in red. @param {string} key */
  const explain = (key) => {
    const [part, value] = [key.split(':')[0], wordOf(key)];
    if (part === 'route' && !routeSuitsLand(at.terrain, value)) return { name: routeName(value), needs: [notInLandLine(at.terrain)], notes: [], facts: [] };
    if (part === 'terrain' && !routeSuitsLand(value, at.route)) return { name: terrainName(value), needs: [notOnRouteLine(at.route)], notes: [], facts: [] };
    return null;
  };

  const part = (/** @type {string} */ id, /** @type {string} */ head, /** @type {React.ReactNode} */ body) => (
    <section id={`tp-place-${id}`} data-lk-mark={head} data-town-part={id} className="tp-class">
      <h3 className="tp-class__head" id={`tp-place-${id}-head`}>{head}</h3>
      {body}
    </section>
  );
  const names = (/** @type {'terrain' | 'route' | 'threat' | 'resources'} */ id) => <div data-blot-set="" role="group" aria-labelledby={`tp-place-${id}-head`}><Names entries={entries[id]} chosen={stand} onPress={onPick} says={teller.says} disabled={off} /></div>;
  const rows = [...(newName ? [/** @type {[string, string, string]} */ ([W.name, town, newName])] : []), ...(chosen.length && shown ? shown.rows : [])];
  return (
    <ChangeFrame kind="place" heading={W.changeSettlement} lead={W.savePlaceSettlement} open={open} page={page}>
      <div className="tp-body tp-body--names">
        <div className="tp-list">
          <RedKey town={town} />
          {part('name', W.name, (
            <div className="tp-namerow">
              <textarea className="tp-line-edit" rows={1} aria-labelledby="tp-place-name-head" maxLength={TYPED_NAME_MAX} disabled={off || !!blocked} value={name ?? town}
                onChange={(e) => setName(e.target.value.replace(/[\r\n]+/g, ' '))} onBlur={() => { if (!newName) setName(null); }} />
              <DieMark label={W.regenerateName} onPress={() => { void roll(); }} disabled={off} />
            </div>
          ))}
          {part('population', W.population, (
            <>
              <div className="tp-namerow">
                <input type="number" className="tp-line-edit tp-people" aria-labelledby="tp-place-population-head" min={POPULATION_LEAST} max={POPULATION_MOST} step={1} inputMode="numeric" disabled={off}
                  value={typed ?? String(at.population)} onChange={(e) => { setLeft(false); setTyped(e.target.value); }}
                  onBlur={() => { setLeft(true); if (typed !== null && sound) lay({ population: people }); }} />
                <p className="tp-own" data-town-size="" aria-live="polite">{sound ? sizeName(people === was.population ? was.tier : popToTier(people)) : ''}</p>
              </div>
              {!sound && left && <p className="tp-half" role="status" data-town-refusal="bad_population">{refusalLine('bad_population', town)}</p>}
            </>
          ))}
          {part('terrain', W.terrain, names('terrain'))}
          {part('route', W.tradeRoute, names('route'))}
          {part('threat', W.regionalThreat, names('threat'))}
          {at.terrain !== was.terrain && part('resources', W.resources, names('resources'))}
        </div>
        <aside className="tp-pick">
          <Told teller={teller} explain={explain} />
          <div className="tp-follows" aria-live="polite">
            <p className="tp-changes__head">{W.changes}</p>
            {Object.entries(refused).map(([key, { code, detail }]) => <p key={key} className="tp-line" role="status" data-town-refusal={code}>{refusalLine(code, town, code === 'server_version' ? moved : detail)}</p>)}
            {working && <p className="tp-changes__run" role="status" data-town-working="">{W.working}</p>}
            {!moved && !working && <p className="tp-changes__run" data-town-nothing-chosen="">{W.nothingChosen}</p>}
            {red && <p className="tp-warning" data-town-may-stop="">{mayStopLine(town)}</p>}
            {rows.map(([label, old, now]) => <ToldPart key={label} label={label} run={[nowReads(old, now)]} data-town-now={label} />)}
            {chosen.length > 0 && shown && <WhatChanges told={shown.told} />}
          </div>
        </aside>
      </div>
    </ChangeFrame>
  );
}
