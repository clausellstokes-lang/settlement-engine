/**
 * forgeRoads.test.js: WHOEVER NEEDS THE FORGE HAS A ROAD WHERE THE BROWSER HOLDS NONE (EDIT SERVICE, 2026-12-23).
 *
 * The site is released as a client that holds no forge: `vite.config.js :: engineAbsentWhenRemote` puts a module that refuses in its place.
 * A module that imports the forge and has no other road there fails in that build alone, and in no test that runs with the forge at hand.
 *
 * Held here: (1) every module of src that names the forge, the pipeline's entry, the generation core or a door of the local engine's seam,
 * stands below with its road in that build; a new one without a row is red, and so is a row nothing needs; (2) with the forge taken away,
 * every kind of change of the door's table that is not a working kind still works, and every working kind does not: a new kind has a
 * change here or is red, and one that comes to work the settlement over without being sent is red.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const forge = vi.hoisted(() => ({ absent: false }));
vi.mock('../../src/generators/generateSettlementPipeline.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  const absent = /** @type {any} */ (await import('../../src/lib/localEngine.absent.js'));
  return { ...real, generateSettlementPipeline: (/** @type {any[]} */ ...asked) => (forge.absent ? absent : real).generateSettlementPipeline(...asked) };
});

import * as KIND_TABLE from '../../src/domain/townEdit/kindTable.js';
import { applyTownChange, kindsByWord } from '../../src/domain/townEdit/door.js';
import { WORKING_KINDS } from '../../src/domain/townEdit/crimeRule.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { governmentChoicesOf } from '../../src/domain/townEdit/governmentChoose.js';
import { rulerChoicesOf } from '../../src/domain/townEdit/rulerChoose.js';
import { tieChoices } from '../../src/domain/townEdit/setTie.js';
import { quarrelChoices } from '../../src/domain/townEdit/setQuarrel.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { bornAs, everyKind, savedRow } from '../helpers/townChangeRuns.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

/** The module that names the forge, and its road where the browser holds none. @type {Record<string, string>} */
const ROADS = {
  'src/domain/townEdit/houseWorking.js': 'the kinds of change that work a settlement over are sent to the server by kind (store/townEditSession.js), the op townChange',
  'src/store/settlementGenerateAction.js': 'the forging goes by the remote transport (lib/generationClient.js); the seam is its road with the forge at hand',
  'src/lib/generationClient.js': 'runRemoteGeneration, the op generate',
  'src/store/settlementRegenAction.js': 'runRemoteRegenSection, the op regenSection',
  'src/store/settlementRederiveAction.js': 'runRemoteDerive and fetchRemoteStepMeta, the ops derive and stepMeta',
  'src/components/surveyor/ConstructionPanel.jsx': 'runRemoteDerive, the op derive; the realm preview says that it is not there',
  'src/store/campaignContentBindingSession.js': 'none: it answers the typed refusal, and its page says so (lib/engineAbsentPaths.js, (a))',
  'src/lib/instantWorld/composeInstantWorld.js': 'none: the entry is closed and says so (lib/engineAbsentPaths.js, (b))',
  'src/workers/customContentPreview.worker.js': 'none: the sample is closed and says so (lib/engineAbsentPaths.js, (c))',
  'src/workers/generationRequest.js': 'the generation core itself: reached through the seam alone, or on the server',
  'src/workers/generation.worker.js': 'the forging goes by the remote transport (lib/generationClient.js), which starts no worker there',
  'src/lib/localEngine.js': 'the seam: this module is the one left out',
  'src/lib/localPipeline.js': 'the seam: this module is the one left out',
  'src/engine/serviceEntry.js': 'the server\'s own entry: no module of the client imports it',
};

const FORGE = /(?:from|import)\s*\(?\s*(['"])(?:\.\.?\/)+(?:[\w-]+\/)*(generateSettlementPipeline|generationRequest|localEngine|localPipeline)(?:\.js)?\1/g;
/** @param {string} dir @param {string[]} [out] @returns {string[]} */
function filesOf(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) filesOf(join(dir, entry.name), out);
    else if (/\.(?:js|jsx|mjs|ts|tsx)$/.test(entry.name)) out.push(join(dir, entry.name));
  }
  return out;
}
const withoutComments = (/** @type {string} */ code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

describe('every module that names the forge has its road', () => {
  it('the modules of src that import it are the ones with a row, each with a road', () => {
    const files = filesOf(join(ROOT, 'src'));
    expect(files.length, 'the walk is not vacuous').toBeGreaterThan(1000);
    const found = files.filter((file) => [...withoutComments(readFileSync(file, 'utf8')).matchAll(FORGE)].length).map((file) => file.slice(ROOT.length + 1).replace(/\\/g, '/'));
    expect(found.sort(), 'a new importer of the forge needs its road in the build that holds none, and a row').toEqual(Object.keys(ROADS).sort());
    for (const road of Object.values(ROADS)) expect(road.length).toBeGreaterThan(20);
  });
  it('the reading sees each way a module is imported', () => {
    for (const line of ["import { a } from '../../generators/generateSettlementPipeline.js';", "const m = await import('../lib/localPipeline.js');", "export { b } from './workers/generationRequest.js';", "import('./localEngine.js')"]) {
      expect([...line.matchAll(FORGE)], line).toHaveLength(1);
    }
    expect([..."import { a } from './generationRequestLike.js';".matchAll(FORGE)]).toHaveLength(0);
  });
});

/** One change of each kind that is worked in the browser. @type {Record<string, (s: any) => Record<string, any>>} */
const WORKED_HERE = {
  'add-person': () => ({ role: 'the fishmonger', institution: null }),
  'remove-person': (s) => ({ id: String(s.npcs[1].id) }),
  'set-person-attribute': (s) => ({ id: String(s.npcs[0].id), attribute: 'name', value: 'Isolde Marsh' }),
  'set-backs': (s) => ({ house: s.institutions[0].name, powers: [s.powerStructure.factions[0].faction], at: '2026-12-23T00:00:00.000Z' }),
  'rename-powers': (s) => ({ renames: [[s.powerStructure.factions[0].faction, 'Qx Seat Bloc']] }),
  'rename-government': () => ({ to: 'The Iron Hall' }),
  'choose-ruler': (s) => ({ power: rulerChoicesOf(s).find((/** @type {any} */ c) => !c.on)?.id }),
  'choose-government': (s) => ({ name: governmentChoicesOf(s).find((/** @type {any} */ c) => !c.on)?.name }),
  'edit-rumours': () => ({ rumours: { edits: {}, added: [], removed: [] } }),
  'remove-event': (s) => ({ id: CARD_KINDS.event.idOf(s.history.historicalEvents[0]) }),
  'remove-tension': (s) => ({ id: CARD_KINDS.tension.idOf(s.history.currentTensions[0]) }),
  'remove-tie': (s) => ({ id: CARD_KINDS.relationship.idOf(s.relationships[0]) }),
  'remove-quarrel': (s) => ({ id: CARD_KINDS.conflict.idOf(s.powerStructure.conflicts[0]) }),
  'set-tie': (s) => pickOf(tieChoices, s, CARD_KINDS.relationship.idOf(s.relationships[0]), 'tie'),
  'set-quarrel': (s) => pickOf(quarrelChoices, s, CARD_KINDS.conflict.idOf(s.powerStructure.conflicts[0]), 'about'),
};
/** Another kind for the same two. @param {any} choices @param {any} s @param {string} id @param {string} key */
const pickOf = (choices, s, id, key) => {
  const may = choices(s, id);
  return { id, from: may.from, to: may.to, [key]: may.kinds.find((/** @type {any} */ k) => k.fits && k.key !== may[key])?.key ?? may.kinds.find((/** @type {any} */ k) => k.fits).key };
};

describe('with the forge taken away', () => {
  /** @type {any} */
  let town;
  beforeAll(async () => { await loadGenerationLawPayloads(); town = bornAs({ settType: 'town' }, 'sent-row'); }, 60_000);

  it('every kind of the table that is not sent still works, and no kind is without a change here', () => {
    const kinds = [...kindsByWord(/** @type {any} */ (KIND_TABLE)).keys()];
    expect(Object.keys(WORKED_HERE).sort(), 'a new kind needs a change here, or a place among the working kinds').toEqual(kinds.filter((k) => !WORKING_KINDS.has(k)).sort());
    /** @type {Record<string, unknown>} */
    const told = {};
    forge.absent = true;
    try {
      for (const [kind, change] of Object.entries(WORKED_HERE)) {
        const result = /** @type {any} */ (applyTownChange(savedRow(town), { kind, ...change(town) }));
        told[kind] = result.ok ? 'worked' : `${result.code} ${result.detail ?? ''}`;
      }
    } finally { forge.absent = false; }
    expect(told).toEqual(Object.fromEntries(Object.keys(WORKED_HERE).map((kind) => [kind, 'worked'])));
  }, 60_000);

  it('NOT VACUOUS: every working kind does not, so each must be sent', () => {
    const runs = everyKind(town);
    /** @type {string[]} */
    const refused = [];
    forge.absent = true;
    try {
      for (const [settlement, change] of runs) {
        const result = /** @type {any} */ (applyTownChange(savedRow(settlement), change));
        if (!result.ok && result.code === 'kind_failed' && /carries no local engine/.test(result.detail)) refused.push(change.kind);
      }
    } finally { forge.absent = false; }
    expect(refused.sort()).toEqual([...WORKING_KINDS].sort());
  }, 60_000);
});
