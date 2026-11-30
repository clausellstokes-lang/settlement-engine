#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe c6-custom-facet-house: A HOUSE HIDDEN WHOLE ONLY BY A DECLARED FACET.
 *
 *   TOWNS=24 node c6-custom-facet-house.mjs <out.json>
 *
 * `galleryVeil.js :: applyVeil` decides which houses go whole BEFORE the card loop, removes
 * them AFTER it, and asks `isHideableHouse` again at the removal. The default set closes the
 * `function` eye of every hideable house, and that eye deletes `tags`, `facets` and
 * `serviceKeys`: the very fields two of the three tests read. A born house stays hideable by
 * its criminal category (c1: 467 of 467 gone). A CUSTOM house the DM declared clandestine by
 * a tag or a facet, in a category that is not criminal, has nothing else.
 *
 * The house is added to a born town in the shape `assembleInstitutions.js` materializes a
 * custom institution in (category, name, isCustom, source, tags, description, localUid), in
 * four declarations. For master and the cure: is its card in the default set; does the
 * curate screen show it closed; is it on the reader's page at rest; what of it is served.
 */
import { writeFileSync } from 'node:fs';
import { CURE, MASTER, TOWNS, tree, configSweep, birth, seedOf, json, leaves, overridesOf, now } from './lib.mjs';

const out = process.argv[2] || 'c6-custom-facet-house.json';
const C = await tree(CURE); const M = await tree(MASTER); const cfg = configSweep(MASTER);
const NAME = 'The Lamplighters Rest';
const DESC = 'A quiet lodging house; its cellar is the meeting room of the smuggling ring.';
const SHAPES = {
  'tag facet:clandestine:clandestine': { tags: ['facet:clandestine:clandestine'] },
  'tag facet:institutionFunction:clandestine': { tags: ['facet:institutionFunction:clandestine'] },
  'facets { clandestine }': { tags: [], facets: { clandestine: 'clandestine' } },
  'category Criminal (the control)': { category: 'Criminal', tags: [] },
};
const R = { probe: 'c6-custom-facet-house', at: now(), towns: TOWNS, shapes: {} };
for (const [label, extra] of Object.entries(SHAPES)) {
  const row = { master: { inDefaultSet: 0, screenShowsClosed: 0, onReaderPage: 0, nameServedAnywhere: 0, descServed: 0 }, cure: { inDefaultSet: 0, screenShowsClosed: 0, onReaderPage: 0, nameServedAnywhere: 0, descServed: 0 }, openedOnPage: { master: 0, cure: 0 } };
  for (let k = 0; k < TOWNS; k += 1) {
    const born = json(birth(M, cfg, k));
    born.institutions.push({ category: 'Economy', name: NAME, required: false, isCustom: true, source: 'custom', description: DESC, localUid: `custom-${k}`, customDefinitionCategory: 'institutions', ...extra });
    for (const [side, T] of [['master', M], ['cure', C]]) {
      const pub = T.V.galleryPayloadFor(born, {});
      const house = pub.institutions.find(i => i.name === NAME);
      const defaults = T.V.defaultVeilFor(pub).map(d => d.address);
      const cardAddr = defaults.find(a => a.startsWith('card:institution:') && house && a.endsWith(String(T.V.CARD_KINDS.institution.idOf(house))));
      if (cardAddr) row[side].inDefaultSet += 1;
      const model = T.V.curateModelFor(pub, []);
      const eyes = model.sections.flatMap(sec => sec.cards.map(c => c.whole).filter(Boolean));
      if (cardAddr && eyes.some(e => e.address === cardAddr && e.hidden)) row[side].screenShowsClosed += 1;
      const page = T.V.projectShareVeil(pub, overridesOf(T));
      if ((page.institutions || []).some(i => i.name === NAME)) row[side].onReaderPage += 1;
      const ls = leaves(page);
      if (ls.some(([, t]) => t.includes(NAME))) row[side].nameServedAnywhere += 1;
      if (ls.some(([, t]) => t.includes(DESC))) row[side].descServed += 1;
      if (cardAddr) {
        const opened = T.V.projectShareVeil(pub, overridesOf(T, [{ address: cardAddr, hidden: false }]));
        if ((opened.institutions || []).some(i => i.name === NAME)) row.openedOnPage[side] += 1;
      }
      if (k === 0) row[`${side}Example`] = (page.institutions || []).find(i => i.name === NAME) || null;
    }
  }
  R.shapes[label] = row;
  console.log(label.padEnd(44), JSON.stringify({ master: row.master, cure: row.cure, opened: row.openedOnPage }));
}
writeFileSync(out, JSON.stringify(R, null, 1));
console.log('example (cure, first shape, as served at rest):', JSON.stringify(R.shapes[Object.keys(SHAPES)[0]].cureExample));
