#!/usr/bin/env node
/**
 * cn-inventory.mjs (CULTURE NAMES MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/culture-names-measure/tools/cn-inventory.mjs <out.json>
 *
 * Question (1), THE INVENTORY: every name a reader can see for a house. The catalogue's rows by shelf and tier (each
 * family's name at each tier, its face, its fabric mark), each beside the label seam's label (`institutionDisplayName`)
 * and the house label (`institutionHouseLabel`); the ladder pairs (`familyLadderPairs` and `UPGRADE_CHAINS`); the
 * services table's keys and service names that are, or name, a house; every face title with its honorific pool, its
 * culture overlay entries and its pool-map role. Writes one JSON file; prints the counts.
 */
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const src = (p) => import(resolve(ROOT, 'src', p));
const [out] = process.argv.slice(2);
if (!out) throw new Error('usage: cn-inventory.mjs <out.json>');

const cat = await src('data/institutionalCatalog.js');
const seam = await src('domain/display/institutionDisplayName.js');
const { INSTITUTION_SERVICES } = await src('data/institutionServices.js');
const hon = await src('data/faceHonorifics.js');
const pool = await src('generators/people/poolMap.js');
const ladders = await src('data/institutionLadders.js');

const { INSTITUTION_FAMILIES, INSTITUTION_TIERS, SHELF_ORDER } = cat;
/** name -> record */
const houses = new Map();
INSTITUTION_FAMILIES.forEach((fam, famIndex) => {
  const rungs = cat.familyNamesByTier(fam);
  rungs.forEach(({ tier, name }, rung) => {
    const h = houses.get(name) || {
      name, shelf: fam.shelf, family: famIndex, familyHead: rungs[0].name, tiers: [], rungOf: [], faces: new Set(), fabricAt: [],
      label: seam.institutionDisplayName(name), houseLabel: seam.institutionHouseLabel(name),
      seamMaps: Object.prototype.hasOwnProperty.call(seam.INSTITUTION_DISPLAY_NAMES, name),
    };
    h.tiers.push(tier);
    h.rungOf.push(`${rung + 1}/${rungs.length}`);
    h.faces.add(cat.faceOfRow(tier, name));
    if (cat.isFabricRow(tier, name)) h.fabricAt.push(tier);
    if (h.shelf !== fam.shelf) h.shelfClash = fam.shelf;
    houses.set(name, h);
  });
});
const houseRows = [...houses.values()].map((h) => ({ ...h, faces: [...h.faces] }));

// The catalogue's own blocks (the shape every reader takes): count names per tier and shelf.
const perTierShelf = {};
for (const tier of INSTITUTION_TIERS) for (const shelf of SHELF_ORDER) {
  const n = Object.keys(cat.institutionalCatalog[tier]?.[shelf] || {}).length;
  if (n) perTierShelf[`${tier}|${shelf}`] = n;
}
const byShelf = {};
for (const h of houseRows) byShelf[h.shelf] = (byShelf[h.shelf] || 0) + 1;

// Ladders: the derived family pairs and the union the engine reads.
const familyPairs = cat.familyLadderPairs().map(([a, b]) => [a, b]);
const upgradeChains = (ladders.UPGRADE_CHAINS || []).map((p) => (Array.isArray(p) ? [...p] : p));

// Services: the table's keys and service names; which are catalogue houses, which name a house.
const catalogueNames = new Set(houses.keys());
const lower = new Map([...catalogueNames].map((n) => [n.toLowerCase(), n]));
const serviceKeys = Object.keys(INSTITUTION_SERVICES);
const keysNotInCatalogue = serviceKeys.filter((k) => !catalogueNames.has(k));
const serviceNames = new Map();
for (const [house, svc] of Object.entries(INSTITUTION_SERVICES)) for (const s of Object.keys(svc || {})) {
  if (!serviceNames.has(s)) serviceNames.set(s, []);
  serviceNames.get(s).push(house);
}
const serviceNameIsHouse = [...serviceNames.keys()].filter((s) => lower.has(s.toLowerCase()) || [...houses.values()].some((h) => h.label.toLowerCase() === s.toLowerCase() || h.houseLabel.toLowerCase() === s.toLowerCase()));

// Faces: every title the catalogue declares, its honorific pool, the culture overlay, the pool map's role.
const faceTitles = new Map();
for (const h of houseRows) for (const f of h.faces) {
  if (!f) continue;
  if (!faceTitles.has(f)) faceTitles.set(f, []);
  faceTitles.get(f).push(h.name);
}
const overlay = hon.FACE_HONORIFICS_BY_CULTURE;
const faceRows = [...faceTitles.entries()].map(([title, of]) => ({
  title, houses: of,
  pool: (hon.FACE_HONORIFICS[title] || null),
  inland: (hon.FACE_HONORIFICS_INLAND[title] || null),
  byCulture: Object.fromEntries(Object.entries(overlay).filter(([, t]) => Object.hasOwn(t, title)).map(([c, t]) => [c, t[title]])),
  poolRole: pool.POOL_BY_TITLE[title] || null,
}));
const overlayTitlesNotFaces = [...new Set(Object.values(overlay).flatMap((t) => Object.keys(t)))].filter((t) => !faceTitles.has(t));

const result = {
  counts: {
    families: INSTITUTION_FAMILIES.length, names: houseRows.length, byShelf, seamRows: Object.keys(seam.INSTITUTION_DISPLAY_NAMES).length,
    seamRowsInCatalogue: Object.keys(seam.INSTITUTION_DISPLAY_NAMES).filter((k) => catalogueNames.has(k)).length,
    labelDiffers: houseRows.filter((h) => h.label !== h.name).length, houseLabelDiffers: houseRows.filter((h) => h.houseLabel !== h.name).length,
    familyPairs: familyPairs.length, upgradeChains: upgradeChains.length,
    serviceKeys: serviceKeys.length, serviceKeysNotInCatalogue: keysNotInCatalogue.length, serviceNames: serviceNames.size,
    serviceNamesThatAreHouses: serviceNameIsHouse.length, faceTitles: faceRows.length, faceless: houseRows.filter((h) => h.faces.every((f) => f == null)).length,
    overlayCultures: Object.keys(overlay).length, overlayTitlesNotFaces: overlayTitlesNotFaces.length,
  },
  perTierShelf, houses: houseRows, familyPairs, upgradeChains, keysNotInCatalogue,
  serviceNameIsHouse: serviceNameIsHouse.map((s) => ({ service: s, under: serviceNames.get(s) })),
  faces: faceRows, overlayTitlesNotFaces, seamRows: seam.INSTITUTION_DISPLAY_NAMES,
};
writeFileSync(out, JSON.stringify(result, null, 1));
console.log(`cn-inventory: ${JSON.stringify(result.counts)} -> ${out}`);
