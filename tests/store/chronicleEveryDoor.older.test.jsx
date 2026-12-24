/**
 * @vitest-environment jsdom
 *
 * tests/store/chronicleEveryDoor.older.test.jsx: EVERY DOOR OF THE CHRONICLE OVER A SETTLEMENT OF AN OLDER SHAPE (CHRONICLE 2, the order's proof). The cases, and what they hold:
 * tests/helpers/everyDoorCases.jsx and everyDoor.jsx.
 */
import { vi } from 'vitest';

const server = vi.hoisted(() => ({ row: /** @type {any} */ (null) }));
const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    isConfigured: false,
    update: vi.fn(async (_id, partial) => { server.row = { ...server.row, ...copy(partial) }; return 'save-1'; }),
    read: vi.fn(async (id) => (String(id) === 'save-1' && server.row ? copy(server.row) : null)),
  },
}));
vi.mock('../../src/lib/dossierEdits.js', () => ({
  saveDossierPart: vi.fn(async (_id, part, entries) => {
    server.row = { ...server.row, dossier_edits: [...(server.row.dossier_edits || []).filter((/** @type {any} */ e) => e.part !== part), ...entries.map((/** @type {any} */ e) => ({ part, ...e }))] };
    return copy(server.row.dossier_edits);
  }),
  setDossierEye: vi.fn(async () => null), writeSwitchToRow: vi.fn(),
}));

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { everyDoorOver } from '../helpers/everyDoorCases.jsx';
import { openSettlement } from '../../src/domain/openSettlement.js';

// a city as an account kept it before the government left the list of powers, opened by the one door every kept settlement comes in by
const kept = JSON.parse(readFileSync(join(process.cwd(), 'tests/fixtures/crimeOldTown.probe-city-0.json'), 'utf8'));
everyDoorOver('a settlement of an older shape', copy(openSettlement(kept)), server, { without: ['rename-government'] }); // its merchants rule, and a power is renamed as a power
