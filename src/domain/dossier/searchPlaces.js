/**
 * searchPlaces.js - WHERE A FOUND THING STANDS ON ITS PAGE (the lane SEARCH WORDS of 2026-12-25, S4): the DOM address of each
 * kind of result that is no card of the entity index, said once for the page that draws it and for the search that opens the
 * page there (components/dossier/openPageAt.js). Pure; a leaf, so a page reads it without the search.
 *
 * @enforced-by tests/ui/dossierSearchNewKinds.test.jsx
 */
import { slugify } from '../../kernel/slugify.js';

/** The head of the Power page: who runs the settlement (PowerTab.jsx). */
export const SEAT_PLACE = 'power-rulers';
/** The trade lists of the Economics page (EconomicsTab.jsx, its section's own address). */
export const TRADE_PLACE = 'economics-trade';
/** The crisis on a reader's page: the Overview's block (OverviewTab.jsx); the maker's stands on its own page. */
export const READERS_CRISIS_PLACE = 'overview-crisis';

/** One of the five groups of arms on the Defence page, by its label (DefenseTab.jsx). @param {string} label @returns {string} */
export const forceAddressOf = (label) => `defense-force-${slugify(label)}`;

/** One rumour on the Rumours page: the maker's by its own id, a reader's by its words (RumorsTab.jsx). @param {{ id?: unknown, telling?: unknown }} row @returns {string} */
export const rumourAddressOf = (row) => `rumour-${slugify(typeof row?.id === 'string' && row.id ? row.id : String(row?.telling || ''), { max: 80 })}`;
