/**
 * askNow.js: THE SIX SEARCHES OF THE SITE, each asked as its page asks it, for the proof of SEARCH IDEAS (tests/lib/searchIdeasProof.test.js;
 * docs/chair/2026-12-25/search-ideas/proof.mjs). An answer is the list of names in the order the page stands them, `r` where it is only
 * related. `site` names a page or a part by its address and an entry of the Compendium by its name; `services` names the institution
 * whose menu it is. The Gallery is asked by the rule of migration 269 (galleryAsDatabase.js; held to the database itself by
 * tests/security/gallerySearchIdeas.pglite.test.js).
 */
import { makeSite, searchSite } from '../../../src/lib/siteSearch/siteIndex.js';
import { askCompendium } from '../../../src/components/compendium/compendiumSearchList.js';
import { houseNamePrinted } from '../../../src/components/generate/formNames.js';
import { housesFound } from '../../../src/components/generate/searchWords.js';
import { instServiceMapOf, servicesMatching, servicesRelated } from '../../../src/components/ServicesTogglePanel.jsx';
import { goodsMatching, goodsOfTier, goodsRelated } from '../../../src/components/TradeDynamicsPanel.jsx';
import { getInstitutionalCatalog } from '../../../src/generators/lookups.js';
import { goodNamePrinted } from '../../../src/domain/display/goodNamesPrinted.js';
import { importChoices } from '../../../src/domain/townEdit/houseGoods.js';
import { findAddingRows, goodThing, institutionThing, isHeldRow } from '../../../src/components/townPages/addingSearch.js';
import { applyLibraryFilters } from '../../../src/components/library/LibraryToolbar.jsx';
import { loadThemes } from '../../../src/domain/search/searchIdeas.js';
import { galleryWordsFor } from '../../../src/domain/search/searchGalleryWords.js';
import { galleryAsDatabase } from './galleryAsDatabase.js';

/** @param {{ shelf: any[], gallery: any[] }} fixtures @returns {Promise<(q: string) => Record<string, { n: string, r?: 1 }[]>>} */
export async function searchesNow({ shelf, gallery }) {
  await loadThemes();
  const site = makeSite({});
  const catalog = getInstitutionalCatalog('all');
  const menus = instServiceMapOf(catalog);
  const goods = goodsOfTier('all');
  const houses = [...new Set(Object.values(catalog).flatMap((rows) => Object.keys(rows)))];
  const everyGood = [...new Set([...goods.map((g) => g.name), ...importChoices()])];
  const direct = (/** @type {string[]} */ names) => names.map((n) => ({ n }));
  const related = (/** @type {string[]} */ names) => names.map((n) => ({ n, r: /** @type {1} */ (1) }));
  const inOrder = (/** @type {Map<string, number>} */ places) => [...places].sort((a, b) => a[1] - b[1]).map(([n]) => houseNamePrinted(n));
  const menuNames = (/** @type {any} */ of, /** @type {string} */ q) => Object.entries(of(menus, q)).map(([k, m]) => houseNamePrinted(/** @type {any} */ (m).catalogNames[0] || k));
  const adding = (/** @type {string[]} */ rows, /** @type {string} */ q, /** @type {(n: string) => any} */ thingOf, /** @type {(n: string) => string} */ print, /** @type {any} */ held = undefined) => {
    const found = findAddingRows(rows, q, thingOf, held) || { rows: [], related: [] };
    return [...direct(found.rows.map(print)), ...related(found.related.map(print))];
  };
  return (q) => {
    const groups = searchSite(site, q);
    const nameOf = (/** @type {string} */ id, /** @type {any} */ h) => (id === 'compendium' ? h.place.name : h.place.href);
    const compendium = askCompendium(q);
    const found = housesFound(catalog, q);
    const onShelf = (/** @type {boolean} */ only) => applyLibraryFilters(shelf, { query: q, related: only }).map((s) => s.name);
    return {
      // as the page prints them: each group as far as its "Show all", then its related ones; what waits behind "Show all" last
      site: [...groups.flatMap((g) => [...direct(g.hits.slice(0, g.first).map((h) => nameOf(g.id, h))), ...related(g.related.map((h) => nameOf(g.id, h)))]),
        ...groups.flatMap((g) => direct(g.hits.slice(g.first).map((h) => nameOf(g.id, h))))],
      compendium: [...direct(compendium.direct.map((e) => e.term)), ...related(compendium.related.map((e) => e.term))],
      houses: [...direct(inOrder(found.matches)), ...related(inOrder(found.related))],
      services: [...direct(menuNames(servicesMatching, q)), ...related(menuNames(servicesRelated, q))],
      goods: [...direct(goodsMatching(goods, q).map((g) => goodNamePrinted(g.name))), ...related(goodsRelated(goods, q).map((g) => goodNamePrinted(g.name)))],
      addHouses: adding(houses, q, (n) => institutionThing(n, { names: [houseNamePrinted(n)] }), houseNamePrinted, isHeldRow),
      addGoods: adding(everyGood, q, (n) => goodThing(n), goodNamePrinted),
      library: [...direct(onShelf(false)), ...related(onShelf(true))],
      gallery: galleryAsDatabase(gallery, q, galleryWordsFor(q)),
    };
  };
}
