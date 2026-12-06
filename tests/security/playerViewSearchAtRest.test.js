/**
 * tests/security/playerViewSearchAtRest.test.js — THE OWNER'S PLAYER VIEW SEARCHES AND LINKS WHAT A PLAYER WOULD.
 *
 * The dossier search (`dossier/dossierSearch.js`) and the mention index (`dossier/linkMentions.js :: mentionScopeFor`), in the
 * owner's player view, are handed the owner's record. They read the players' record at rest: the record the players' page at
 * rest prints (`lib/gallery.js :: atRestDossier`, read here by its own door), so the results rank by the figures the page
 * prints and the mentions open what the page holds. A players' page is handed the record it serves and keeps its projection;
 * the owner's own search (the player view off) reads the owner's record. The records: births of this file's own, and one with
 * two powers whose born figures differ and whose printed figures tie. Every loop collects its cases and asserts once.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { enumerateDossierObjects, searchDossier } from '../../src/domain/dossier/dossierSearch.js';
import { mentionScopeFor } from '../../src/domain/dossier/linkMentions.js';

const BIRTHS = Object.freeze([
  { seed: 'feedcure3-birth-2', tier: 'city' },
  { seed: 'feedcure3-birth-7', tier: 'metropolis' },
  { seed: 'feedcure3-birth-11', tier: 'metropolis' },
]);
const saved = (s) => withPublicProse(s, composePublicProse(s));
const pageAtRest = (sv) => atRestDossier({ name: sv.name, tier: sv.tier, data: sv }).settlement;
const PLAYER = Object.freeze({ playerView: true });
const PAGE = Object.freeze({ publicDossier: true, playerView: true });

/** @type {Array<{ label: string, sv: any, page: any }>} */
let RECORDS = [];
/** The record whose two wardens' born figures differ (24 over 23) and whose printed figures tie. */
let TIED = null;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const born = BIRTHS.map(({ seed, tier }) => ({
    label: seed,
    sv: saved(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal: 80, selectedStresses: ['infiltrated'], selectedStressesRandom: false }), null, { seed })),
  }));
  const tied = structuredClone(born[0].sv);
  tied.powerStructure.factions = [
    { faction: 'Birch Wardens', power: 23, desc: 'keepers of the north road' },
    { faction: 'Alder Wardens', power: 24, desc: 'keepers of the south road' },
    ...born[0].sv.powerStructure.factions.slice(0, 3),
    { faction: 'The Ninefold Veil', hidden: true, power: 5, desc: 'the harbour\'s silence' },
  ];
  RECORDS = [...born, { label: `${BIRTHS[0].seed} with two wardens and a hidden power`, sv: tied }].map((r) => ({ ...r, page: pageAtRest(r.sv) }));
  TIED = RECORDS[RECORDS.length - 1];
}, 600000);

const order = (r) => r.groups.flatMap((g) => g.objects.map((o) => `${o.type}:${o.names[0] ?? ''}`));

describe('the owner\'s player view searches and links what a player would', () => {
  test('the tied record is not vacuous: its born figures differ, its printed figures tie', () => {
    const born = TIED.sv.powerStructure.factions.filter((f) => /Wardens/.test(f.faction)).map((f) => f.power);
    const printed = TIED.page.powerStructure.factions.filter((f) => /Wardens/.test(f.faction)).map((f) => f.power);
    expect(born[0]).not.toBe(born[1]);
    expect(printed[0]).toBe(printed[1]);
  });

  test('the search\'s results and their order are those made from the page\'s record at rest', () => {
    const apart = [];
    // The order: the owner's player view (handed the owner's print copy, as its bar hands it) against the players' page.
    const tiedView = order(searchDossier(printRecordOf(TIED.sv, { audience: 'owner' }), 'wardens', PLAYER, { tabs: ['power'] }));
    const tiedPage = order(searchDossier(TIED.page, 'wardens', PAGE, { tabs: ['power'] }));
    if (JSON.stringify(tiedView) !== JSON.stringify(tiedPage)) apart.push(`the order of the powers: ${TIED.label}`);
    // The record the search reads: the page's record at rest, byte for byte.
    for (const r of RECORDS) {
      if (JSON.stringify(enumerateDossierObjects(r.sv, PLAYER).settlement) !== JSON.stringify(r.page)) apart.push(`the record searched: ${r.label}`);
      for (const q of ['wardens', 'guild', 'the']) {
        const view = order(searchDossier(r.sv, q, PLAYER, { tabs: ['power', 'npcs', 'institutions', 'services', 'relationships', 'history'] }));
        const page = order(searchDossier(r.page, q, PAGE, { tabs: ['power', 'npcs', 'institutions', 'services', 'relationships', 'history'] }));
        if (JSON.stringify(view) !== JSON.stringify(page)) apart.push(`the results for "${q}": ${r.label}`);
      }
    }
    expect(apart).toEqual([]);
  });

  test('the mention index opens what the page holds, and no other', () => {
    const apart = [];
    for (const r of RECORDS) {
      const view = [...(mentionScopeFor(r.sv, PLAYER).allow || [])].sort();
      const page = [...(mentionScopeFor(r.page, PAGE).allow || [])].sort();
      if (view.length === 0 || JSON.stringify(view) !== JSON.stringify(page)) apart.push(r.label);
    }
    expect(apart).toEqual([]);
  });

  test('the players\' page keeps its projection, and the owner\'s own search reads the owner\'s record', () => {
    const apart = [];
    for (const r of RECORDS) {
      if (JSON.stringify(enumerateDossierObjects(r.page, PAGE).settlement) !== JSON.stringify(toPublicSafe(r.page))) apart.push(`the page: ${r.label}`);
      if (enumerateDossierObjects(r.sv, {}).settlement !== r.sv) apart.push(`the owner's search: ${r.label}`);
      if (mentionScopeFor(r.sv, {}).allow !== null) apart.push(`the owner's mentions: ${r.label}`);
    }
    expect(apart).toEqual([]);
  });
});
