/**
 * THE SEARCH FIELD'S EXAMPLE NEVER SHOWS A READER WHAT THE READER IS NOT SERVED (the twenty-fifth chair's order of
 * 2026-12-21, WORDS 3 unit 3, THE SECURITY CLASS). The example is read from the reader's own enumeration of the page,
 * so a word that only withheld rows hold is never the reader's example; and it is never a word of a person's name,
 * of any person of the record, shown to the reader or not.
 *
 * Two planted cases on a born town:
 *  (1) a word held ONLY in a field the maker's page searches and the player view does not (a person's active
 *      constraint): the maker's example may be it; the player view's example is never it, nor is a shared page's.
 *  (2) a person whose name is a common word of the table, a word the search finds on every page through that very
 *      name: no page's example is ever that word.
 */
import { describe, it, expect } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { searchExampleFor } from '../../src/domain/dossier/dossierSearchExample.js';
import { rankDossierObjects, enumerateDossierObjects } from '../../src/domain/dossier/dossierSearch.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

const TABS = ['plot_hooks', 'institutions', 'services', 'resources', 'power', 'npcs', 'relationships', 'traditions', 'history'];
const born = () => generateSettlementPipeline(
  { settType: 'town', culture: 'norse', terrainOverride: 'auto', tradeRouteAccess: 'random_trade', monsterThreat: 'civilized' },
  null, { seed: 'example-withheld-1', customContent: {} },
);
const clone = (v) => JSON.parse(JSON.stringify(v));
const shared = (t) => projectShareVeil(toPublicSafe(t), writeShareVeil({}, []));

describe('the example never carries a withheld word to a reader', () => {
  it('(1) a word only a withheld field holds is the maker\'s example at most, never a reader\'s', () => {
    const t = clone(born());
    const WITHHELD = 'xylographer';
    t.npcs[0].activeConstraint = `Owes the ${WITHHELD} a debt no one knows of.`;
    const opts = { tabs: TABS, candidates: [WITHHELD], nameSource: t };
    // anchored: the planted word IS found on the maker's page, so its absence below is the gate's, not an empty case.
    expect(rankDossierObjects(enumerateDossierObjects(t, {}), WITHHELD, { tabs: TABS }).total).toBeGreaterThan(0);
    expect(searchExampleFor(t, {}, opts)).toBe(WITHHELD);
    expect(searchExampleFor(t, { playerView: true }, opts), 'the player view shows a withheld word').toBeNull();
    expect(searchExampleFor(shared(t), { publicDossier: true }, { ...opts, nameSource: shared(t) }), 'a shared page shows a withheld word').toBeNull();
  });

  it('(2) a person whose name is a common word: that word is no page\'s example', () => {
    const t = clone(born());
    t.npcs[0].name = 'Forger Halvard';
    const opts = { tabs: TABS, candidates: ['forger'] };
    // anchored: the word IS found on each page, through the person's own name.
    for (const [rec, viewer] of [[t, {}], [t, { playerView: true }], [shared(t), { publicDossier: true }]]) {
      expect(rankDossierObjects(enumerateDossierObjects(rec, viewer), 'forger', { tabs: TABS }).total, JSON.stringify(viewer)).toBeGreaterThan(0);
      expect(searchExampleFor(rec, viewer, { ...opts, nameSource: rec }), `${JSON.stringify(viewer)}: a person's name is the example`).toBeNull();
    }
    // The player view is handed the maker's record: the names of every person of it are never the example.
    expect(searchExampleFor(t, { playerView: true }, { ...opts, nameSource: t })).toBeNull();
  });

  it('the table\'s own example, on the maker\'s page, the players\' and a shared one, is held by a row that page serves', () => {
    const t = born();
    for (const [rec, viewer] of [[t, {}], [t, { playerView: true }], [shared(t), { publicDossier: true }]]) {
      const word = searchExampleFor(rec, viewer, { tabs: TABS, nameSource: t });
      if (word === null) continue;
      expect(rankDossierObjects(enumerateDossierObjects(rec, viewer), word, { tabs: TABS }).total, `${JSON.stringify(viewer)}: ${word}`).toBeGreaterThan(0);
    }
  });
});
