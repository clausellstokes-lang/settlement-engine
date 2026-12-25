/**
 * lazyAgain.js - React.lazy whose file may be asked for again.
 *
 * React keeps a lazy component's rejected load for as long as its type stands, and a type made at a file's head
 * stands for the whole visit: "Try again" would then draw the same rejection for ever. Here the type is changed for
 * a new one when a boundary lets its error go (FeatureErrorBoundary: "Try again", or another page), and only
 * after a load that failed: a part that did arrive keeps its type, so it draws at once wherever it is drawn again.
 *
 *   import { lazyAgain as lazy } from '../../lib/lazyAgain.js';
 *   const PowerTab = lazy(() => import('../new/tabs/PowerTab'));
 */
import { createElement, lazy } from 'react';

/** @type {Set<() => void>} the loads that failed since a boundary last let its error go */
const failed = new Set();

/**
 * @template {import('react').ComponentType<any>} C
 * @param {() => Promise<{ default: C }>} importer
 * @returns {(props: import('react').ComponentProps<C>) => import('react').ReactElement}
 */
export function lazyAgain(importer) {
  const load = () => importer().catch((error) => { failed.add(again); throw error; });
  let View = lazy(load);
  const again = () => { View = lazy(load); };
  return function LatePart(props) { return createElement(/** @type {any} */ (View), props); };
}

/** The parts whose file did not come are asked for again at their next drawing. */
export function askAgain() {
  for (const again of failed) again();
  failed.clear();
}
