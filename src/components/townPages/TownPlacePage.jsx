import { useCallback, useEffect, useMemo, useRef, useState } from 'react'; import { usedTool } from '../../lib/usage.js';
import { peopleOfSize, peopleSuitSize, PLACE_FIELDS, placeOf, PLACE_ROUTES, PLACE_SIZES, PLACE_TERRAINS, PLACE_THREATS, routeSuitsLand } from '../../domain/townEdit/placeFit.js';
import { PEOPLE_LABEL } from '../../copy/townFit.js';
import { formatCount } from '../../domain/formatNumber.js';
import { drawFormPeople } from '../../lib/formPeople.js';
import { TYPED_NAME_MAX } from '../../domain/townEdit/typedWords.js';
import { selectTownEdit } from '../../store/townEditSession.js';
import { resourceDisplayName } from '../../domain/display/resourceDisplayName.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { mayStopLine, notInLandLine, notOnRouteLine, nowReads, peopleOfSizeLine, refusalLine, TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';
import { Names, RedKey, Told } from './AddingNames.jsx';
import ChangeFrame from './ChangeFrame.jsx';
import DieMark from './DieMark.jsx';
import { countPlace, savePlace } from './placeSave.js'; import { measureSaved } from './pickedNames.js';
import { ownPlaceWords } from './ownPlaceWords.js';
import { resourcesPrinted } from '../../domain/display/resourcesSaid.js';
import { placeShown, routeName, sizeName, terrainName, threatName } from './placeShown.js';
import { aToZ, summary, withNames } from './changeSummary.js';
import { get, set, useChangeActs, useOpenTown } from './useChangePage.js';
import { tellTogether, useChosenSteps } from './useChosenSteps.js';
import { useTeller } from './useTeller.js';
import WhatChanges, { ToldPart } from './WhatChanges.jsx';
import { toldWhole } from './toldWhole.js';

/**
 * townPages/TownPlacePage.jsx: "CHANGE SETTLEMENT" (the owner's orders 98 and 99 of 2026-12-24: "user should be able to edit basic information
 * (name, terrain, population, trade route, etc.)", "consistent with other add change and edit pages for the dossier"). From the Overview's
 * Actions, a page of the family of TownAddingPage.jsx and TownPowersPage.jsx: its frame, its key line, its blots, its red, its column.
 *
 * THE GUARANTEE: the settlement's own number of people, land, route and threat stand chosen when the page opens. What differs from them is
 * ONE change through the one door, laid anew at every press, so that what is told is what Save writes; the new name goes with the same press by
 * its own road (placeSave.js). Everything may be chosen; what the forge does not put together stands in red (placeFit.js) and says why.
 *
 * THE SIZE AND ITS PEOPLE (the owner's order 126 of 2026-12-24: "the user should be able to click between city town village etc and then be able to
 * change the number of population drawn for it knowing the bounds of what they clicked"). A size pressed draws a number of people for it, by the
 * forge's own roll with a chance of the page's own (lib/formPeople.js), and the settlement becomes that size; the settlement's own size brings its own
 * number back. Under the field stand the bounds of the size chosen; a number outside them turns the line red and Save waits.
 */

/** How long after the last figure typed the number is worked, in milliseconds. */
const TYPED_WAIT = 700;
/** A choice's name on the page is its part and its stored word. @param {string} key */
const wordOf = (key) => key.slice(key.indexOf(':') + 1);
/** The resources as the Resources page prints them in this state, so that what changes names no other: a crossroads goes with its road, a river that a landing fishes stays. @param {any} s */
const landOf = (s) => resourcesPrinted(s).map(String);

/** @param {{ saveId: string | number, onClose: () => void }} props */
export default function TownPlacePage({ saveId, onClose }) {
  const open = useOpenTown(saveId);
  const { base, town, blocked } = open;
  const was = useMemo(() => placeOf(base ?? {}), [base]);
  const [name, setName] = useState(/** @type {null | string} */ (null));
  const [typed, setTyped] = useState(/** @type {null | string} */ (null));
  /** The figures typed have rested, or their field was left. */
  const [rested, setRested] = useState(false);
  /** What the Compendium says of each name, once it has come. @type {[null | typeof import('./placeReadings.js').placeReading, Function]} */
  const [reading, setReading] = useState(/** @type {any} */ (null));
  useEffect(() => {
    let open = true;
    import('./placeReadings.js').then((m) => { if (open) setReading(() => m.placeReading); }, () => {});
    return () => { open = false; };
  }, []);
  const [shown, setShown] = useState(/** @type {null | { rows: Array<[string, string, string]>, told: ReturnType<typeof toldWhole> }} */ (null));
  const teller = useTeller();
  /** What the maker has chosen that differs, read at once by the next press. @type {React.MutableRefObject<Record<string, any>>} */
  const picks = useRef({});

  const { chosen, refused, working, press } = useChosenSteps(get, set, (laid) => {
    const change = /** @type {Record<string, any>} */ (laid[0]?.change ?? {});
    // a press that no door answered is taken back whole, the figure typed with it
    if (picks.current.population !== change.population || picks.current.size !== change.size) setTyped(null);
    picks.current = change;
    const after = selectTownEdit(get())?.town?.settlement;
    if (!laid.length || !after) { setShown(null); return; }
    const [old, now] = [base, after].map(placeShown);
    const [had, has] = [base, after].map(landOf);
    const told = toldWhole(tellTogether(laid), () => false, base, after, (steps, a, b) => summary(steps, a, b, { withRole: true }), { altogether: true, things: true });
    const land = (/** @type {string[]} */ of, /** @type {string[]} */ less) => of.filter((key) => !less.includes(key)).map(resourceDisplayName);
    setShown({
      rows: /** @type {Array<[string, string, string]>} */ ([[W.size, old.size, now.size], [W.population, old.population, now.population], [W.terrain, old.terrain, now.terrain], [W.tradeRoute, old.route, now.route], [W.regionalThreat, old.threat, now.threat]]).filter(([, a, b]) => a !== b),
      told: { ...told, added: withNames(told.added, land(has, had)), removed: withNames(told.removed, land(had, has)), named: [...ownPlaceWords(base, after, open.row?.dossier_edits), ...(told.named ?? [])] },
    });
  });
  const place = /** @type {Record<string, any>} */ (chosen[0]?.change ?? {});
  const at = { ...was, ...Object.fromEntries(PLACE_FIELDS.filter((part) => place[part] !== undefined).map((part) => [part, place[part]])) };

  /** The one change, laid anew with this part of it. @type {(part: Record<string, any>) => void} */
  const lay = useCallback((part) => {
    const next = { ...was, ...picks.current, ...part };
    const moves = PLACE_FIELDS.filter((p) => next[p] !== was[p]);
    // the size and its people go together
    const people = moves.includes('size') || moves.includes('population');
    const differs = PLACE_FIELDS.filter((p) => (p === 'size' || p === 'population' ? people : moves.includes(p)));
    const change = /** @type {Record<string, any>} */ ({ kind: 'change-place', ...Object.fromEntries(differs.map((p) => [p, next[p]])), ...(differs.includes('terrain') ? { resources: next.resources === 'land' ? 'land' : 'keep' } : {}) });
    if (PLACE_FIELDS.every((p) => picks.current[p] === change[p]) && picks.current.resources === change.resources) return;
    picks.current = change;
    press({ key: 'place', name: W.changeSettlement, change }, differs.length > 0);
  }, [press, was]);
  const onPick = useCallback((/** @type {{ key: string }} */ entry) => lay({ [entry.key.split(':')[0]]: wordOf(entry.key) }), [lay]);
  /** A number of people laid for a size, in place of what was typed. @type {(size: string, population: number) => void} */
  const layPeople = useCallback((size, population) => { setTyped(null); setRested(false); lay({ size, population }); }, [lay]);
  const onSize = useCallback((/** @type {{ key: string }} */ entry) => {
    const size = wordOf(entry.key);
    if (size === was.size) layPeople(size, was.population);
    else if (size !== (picks.current.size ?? was.size)) layPeople(size, drawFormPeople(size));
  }, [layPeople, was]);

  // THE NUMBER OF PEOPLE, worked when its figures rest or its field is left
  const people = typed === null ? at.population : Number(typed);
  // the settlement's own number is sound at its own size, also where the Realm has carried it past the size's bounds
  const sound = typed === null || (typed.trim() !== '' && ((at.size === was.size && people === was.population) || peopleSuitSize(at.size, people)));
  useEffect(() => {
    if (typed === null) return undefined;
    const timer = setTimeout(() => { setRested(true); if (sound) lay({ population: people }); }, TYPED_WAIT);
    return () => clearTimeout(timer);
  }, [typed, sound, people, lay]);
  const waiting = typed !== null && people !== at.population;
  const rests = waiting && sound; // a number is typed and not worked yet: the column says so and nothing older

  const newName = name !== null && name.trim() && name.trim() !== town ? name.trim() : null;
  const roll = async () => {
    const { drawFormName } = await import('../../lib/formName.js');
    const drawn = drawFormName(base?.config?.culture, newName ?? town);
    setName(drawn.text); usedTool('town_page', 'name_rolled');
  };

  const moved = chosen.length > 0 || !!newName || waiting;
  const save = async () => {
    const result = await savePlace(get, set, String(saveId), newName);
    if (result.ok) { countPlace(base, chosen.map((c) => c.change), !!newName); measureSaved(get(), saveId); }
    return result;
  };
  const page = useChangeActs({ kind: 'place', open, moved, working, ready: sound && !waiting && (chosen.length > 0 || !!newName), save, onClose, at: newName });
  const off = page.saving;

  /** One part's names, the one that stands chosen. */
  const entries = useMemo(() => {
    const of = (/** @type {string} */ part, /** @type {readonly string[]} */ list, /** @type {(v: string) => string} */ say, /** @type {(v: string) => boolean} */ fits) => list.map((v) => ({ key: `${part}:${v}`, name: say(v), fits: fits(v) }));
    const routes = orderByName(of('route', PLACE_ROUTES, routeName, (v) => routeSuitsLand(at.terrain, v)), (e) => e.name);
    return {
      size: of('size', PLACE_SIZES, sizeName, () => true),
      terrain: orderByName(of('terrain', PLACE_TERRAINS, terrainName, (v) => routeSuitsLand(v, at.route)), (e) => e.name),
      // what means no route stands last, as on Create
      route: [...routes.filter((e) => wordOf(e.key) !== 'isolated'), ...routes.filter((e) => wordOf(e.key) === 'isolated')],
      threat: of('threat', PLACE_THREATS, threatName, () => true),
      resources: [{ key: 'resources:keep', name: W.keepResources, fits: true }, { key: 'resources:land', name: W.landResources, fits: true }],
    };
  }, [at.terrain, at.route]);
  const stand = useMemo(() => new Set([`size:${at.size}`, `terrain:${at.terrain}`, `route:${at.route}`, `threat:${at.threat}`, `resources:${place.resources === 'land' ? 'land' : 'keep'}`]), [at.size, at.terrain, at.route, at.threat, place.resources]);
  /** What the settlement had, one of each: grey while another stands in its place. */
  const had = useMemo(() => new Set(PLACE_FIELDS.map((part) => `${part}:${was[part]}`)), [was]);
  const bounds = peopleOfSize(at.size);
  const red = chosen.length > 0 && !routeSuitsLand(at.terrain, at.route);
  /** What the column tells of one name: what the Compendium says of it, and why it stands in red. @param {string} key */
  const explain = (key) => {
    const [part, value] = [key.split(':')[0], wordOf(key)];
    const told = (/** @type {string} */ of, /** @type {{ desc?: string | null, needs?: string[], facts?: Array<[string, string]> }} */ more = {}) => ({ name: of, desc: reading?.(part, value) ?? null, needs: [], notes: [], facts: [], ...more });
    switch (part) {
      case 'size': { const people = peopleOfSize(value); return told(sizeName(value), { facts: people ? [[PEOPLE_LABEL, `${formatCount(people.min)} to ${formatCount(people.max)}`]] : [] }); }
      case 'terrain': return told(terrainName(value), { needs: routeSuitsLand(value, at.route) ? [] : [notOnRouteLine(at.route)] });
      case 'route': return told(routeName(value), { needs: routeSuitsLand(at.terrain, value) ? [] : [notInLandLine(at.terrain)] });
      case 'threat': return told(threatName(value));
      default: return value === 'land' ? told(W.landResources, { desc: W.landResourcesTells }) : told(W.keepResources, { desc: W.keepResourcesTells });
    }
  };

  const part = (/** @type {string} */ id, /** @type {string} */ head, /** @type {React.ReactNode} */ body) => (
    <section id={`tp-place-${id}`} data-lk-mark={head} data-town-part={id} className="tp-class">
      <h3 className="tp-class__head" id={`tp-place-${id}-head`}>{head}</h3>
      {body}
    </section>
  );
  const names = (/** @type {'size' | 'terrain' | 'route' | 'threat' | 'resources'} */ id, /** @type {(entry: any, yes: boolean) => void} */ onPress = onPick) => <div data-blot-set="" role="group" aria-labelledby={`tp-place-${id}-head`}><Names entries={entries[id]} chosen={stand} had={had} onPress={onPress} says={teller.says} disabled={off} /></div>;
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
          {part('size', W.size, names('size', onSize))}
          {part('population', W.population, (
            <>
              <div className="tp-namerow">
                <input type="number" className="tp-line-edit tp-people" aria-labelledby="tp-place-population-head" aria-describedby="tp-place-bounds" min={bounds?.min} max={bounds?.max} step={1} inputMode="numeric" disabled={off}
                  value={typed ?? String(at.population)} onChange={(e) => { setRested(false); setTyped(e.target.value); }}
                  onBlur={() => { setRested(true); if (typed !== null && sound) lay({ population: people }); }} />
                <DieMark label={W.regeneratePopulation} onPress={() => { layPeople(at.size, drawFormPeople(at.size, at.population)); usedTool('town_page', 'people_rolled'); }} disabled={off} />
              </div>
              {bounds && <p id="tp-place-bounds" className={!sound && rested ? 'tp-warning' : 'tp-note'} role="status" data-town-bounds="" data-town-refusal={!sound && rested ? 'bad_population' : undefined}>{peopleOfSizeLine(sizeName(at.size), bounds)}</p>}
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
            {(working || rests) && <p className="tp-changes__run" role="status" data-town-working="">{W.working}</p>}
            {!moved && !working && <p className="tp-changes__run" data-town-nothing-chosen="">{W.nothingChosen}</p>}
            {red && <p className="tp-warning" data-town-may-stop="">{mayStopLine(town)}</p>}
            {!rests && rows.map(([label, old, now]) => <ToldPart key={label} label={label} run={[nowReads(old, now)]} data-town-now={label} />)}
            {!rests && chosen.length > 0 && shown && <WhatChanges told={shown.told} alone={!rows.length && !red && !working} />}
          </div>
        </aside>
      </div>
    </ChangeFrame>
  );
}
