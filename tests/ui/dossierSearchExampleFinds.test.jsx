/** @vitest-environment jsdom */
/**
 * THE SEARCH FIELD'S EXAMPLE FINDS SOMETHING ON THE PAGE IT IS SHOWN ON (the owner's order of 2026-12-20, "Fix the spell
 * breakers"; the twenty-fifth chair's order of 2026-12-21 to WORDS 3, unit 3). The example under "Search this dossier"
 * is a common word that THIS search finds on THIS page for THIS reader: typed, it finds at least one result there. It is
 * never a word of a person's name, it is the same for the same town, and where no word is found the field says "Search
 * this dossier" alone. Read on born towns, on the maker's page, a shared page and the player view.
 */
import React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import DossierSearchBar from '../../src/components/dossier/DossierSearchBar.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { searchDossier, foldSearchText } from '../../src/domain/dossier/dossierSearch.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

const born = (settType, culture, seed) => generateSettlementPipeline(
  { settType, culture, terrainOverride: 'auto', tradeRouteAccess: 'random_trade', monsterThreat: 'civilized' },
  null, { seed, customContent: {} },
);
const TOWNS = [
  ['hamlet', 'norse', 'example-hamlet-1'], ['village', 'latin', 'search-scribe-latin-4'],
  ['town', 'norse', 'trad-a-town-norse'], ['city', 'celtic', 'trad-e-city-celtic'],
].map(([tier, culture, seed]) => born(tier, culture, seed));
const TABS = ['plot_hooks', 'institutions', 'services', 'resources', 'power', 'npcs', 'relationships', 'traditions', 'history'];
const PREFIX = 'Search this dossier: ';

/** The three pages, as OutputContainer mounts the bar for each reader. */
const pagesOf = (t) => [
  ['the maker', t, { publicDossier: false, playerView: false }],
  ['a shared page', projectShareVeil(toPublicSafe(t), writeShareVeil({}, [])), { publicDossier: true, playerView: false }],
  ['the player view', t, { publicDossier: false, playerView: true }],
];

const placeholderFor = (settlement, viewer) => {
  const { container } = render(<DossierSearchBar query="" onQueryChange={() => {}} settlement={settlement} tabs={TABS.map((id) => ({ id }))}
    publicDossier={viewer.publicDossier} playerView={viewer.playerView} onOpenTab={() => {}} />);
  const p = container.querySelector('input[role="searchbox"]').getAttribute('placeholder');
  cleanup();
  return p;
};

afterEach(cleanup);

describe("the search field's example finds something where it is shown", () => {
  for (const [ti, town] of TOWNS.entries()) {
    for (const [page, settlement, viewer] of pagesOf(town)) {
      test(`town ${ti + 1} (${town.tier || town.settType || ''}), ${page}: the example finds at least one result, and names no person`, () => {
        const placeholder = placeholderFor(settlement, viewer);
        if (placeholder === 'Search this dossier') return; // the field alone: nothing to find
        expect(placeholder.startsWith(PREFIX), placeholder).toBe(true);
        const word = placeholder.slice(PREFIX.length);
        const record = viewer.publicDossier ? settlement : printRecordOf(settlement, { audience: 'owner' });
        const { total } = searchDossier(record, word, viewer, { tabs: TABS });
        expect(total, `"${word}" finds nothing on ${page} of town ${ti + 1}`).toBeGreaterThan(0);
        const nameWords = new Set((town.npcs || []).flatMap((n) => foldSearchText(n?.name).split(/[^a-z0-9']+/)).filter(Boolean));
        expect(nameWords.has(foldSearchText(word)), `"${word}" is a word of a person's name`).toBe(false);
        // The same for the same town: drawn again, the same example.
        expect(placeholderFor(settlement, viewer)).toBe(placeholder);
      });
    }
  }
});
