/**
 * @vitest-environment jsdom
 *
 * tests/store/chronicleEveryDoor.town.test.jsx: EVERY DOOR OF THE CHRONICLE OVER A TOWN UNDER SIEGE (CHRONICLE 2, the order's proof). The cases, and what they hold:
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

import { everyDoorOver } from '../helpers/everyDoorCases.jsx';
import { forged } from '../helpers/forgedTown.js';

everyDoorOver('a town under siege', await forged('town', 'every-door-town', ['under_siege']), server);
