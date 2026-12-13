/**
 * A FOLD'S INSIDES OUTLIVE ITS PANEL (SITE-PAGE CREATE Q, cure (a); the chair's E-39 point 7 (a)). The shared fold draws
 * its panel only while it is open, so a panel's own state (its open groups, its filter, Trade's two lists) went with the
 * panel whenever the fold shut, by the search's text or by a hand. Each fold of Create's "Institutions, services and
 * trade" section now holds those choices for its panel, in memory only (the section's own React state: nothing stored,
 * never part of a request), and a panel reads them through `useFoldState` in place of `useState`. With no fold around
 * it (a panel drawn alone) `useFoldState` is `useState`.
 * @enforced-by tests/components/sectionSearch.test.jsx
 */
import { createContext, useContext, useState } from 'react';

export const FoldState = createContext(null);

export function useFoldState(name, initial) {
  const held = useContext(FoldState);
  const own = useState(initial);
  if (!held) return own;
  const has = Object.prototype.hasOwnProperty.call(held.values, name);
  return [has ? held.values[name] : initial, (next) => held.set(name, next, initial)];
}

// The setter a fold hands its panel: one name of the fold's held map, given a value or an updater, as useState's is.
export function heldSetter(setHeld, id) {
  return (name, next, initial) => setHeld((h) => {
    const mine = h[id] || {};
    const cur = Object.prototype.hasOwnProperty.call(mine, name) ? mine[name] : initial;
    const value = typeof next === 'function' ? next(cur) : next;
    return Object.is(value, cur) && name in mine ? h : { ...h, [id]: { ...mine, [name]: value } };
  });
}
