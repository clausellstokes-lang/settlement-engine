/**
 * tests/components/libraryPowerRenameCopy.test.js — POINT 124e, READER 124e's F5 (M12) and F3 (the thirteenth chair's ruling
 * 124e-7 (b), (d)). THE LIBRARY LANE's ROAD INTO THE AI COPY, which no test held: `SettlementsPanel.applyRename` passing no
 * power kind survived every file. Each save a rename moved is handed to `applyCosmeticRename` with the call
 * `settlements/helpers.js :: cosmeticRenameOf` builds: a power's names the POWER kind (the copy is a second target of the
 * record's own cascade) and, on a NEIGHBOUR save, the host (its copy takes only its keyed links); a person's names the person.
 *   (a) the call, for the host save, a neighbour save, and a person;
 *   (b) the panel hands `applyCosmeticRename` exactly that call, once, for every save it moved (its one call site, read).
 */
import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cosmeticRenameOf } from '../../src/components/settlements/helpers.js';

describe('(a) the call names the kind, and the host on a neighbour save', () => {
  test('a power on the host save: the power kind, no host', () => {
    expect(cosmeticRenameOf('faction', 'H', 'H', 'Aldergrove', 'Merchant Guild', 'Amber Concord'))
      .toEqual({ saveId: 'H', oldName: 'Merchant Guild', newName: 'Amber Concord', kind: 'power', power: {} });
  });
  test('a power on a neighbour save: the power kind and the host\'s name (ids compared as text)', () => {
    expect(cosmeticRenameOf('faction', 7, '3', 'Aldergrove', 'Merchant Guild', 'Amber Concord'))
      .toEqual({ saveId: 7, oldName: 'Merchant Guild', newName: 'Amber Concord', kind: 'power', power: { host: 'Aldergrove' } });
    expect(cosmeticRenameOf('faction', 3, '3', 'Aldergrove', 'Merchant Guild', 'Amber Concord').power).toEqual({});
  });
  test('a person: the person kind', () => {
    expect(cosmeticRenameOf('npc', 'H', 'H', 'Aldergrove', 'Ana Ford', 'Ana Reed'))
      .toEqual({ saveId: 'H', oldName: 'Ana Ford', newName: 'Ana Reed', kind: 'person' });
  });
});

describe('(b) the library lane makes that call', () => {
  test('SettlementsPanel.applyRename hands applyCosmeticRename the helper\'s call for every moved save, and makes no other', () => {
    const src = readFileSync(resolve(__dirname, '../../src/components/SettlementsPanel.jsx'), 'utf8');
    const body = src.slice(src.indexOf('const applyRename = ('), src.indexOf('const { deleteConfirmed, bulkDeleteConfirmed }'));
    expect(body.length, 'applyRename found').toBeGreaterThan(200);
    expect(body.match(/applyCosmeticRename\(/g), 'one call').toHaveLength(1);
    expect(body).toMatch(/for \(const mid of modifiedIds\) \{[^}]*applyCosmeticRename\(cosmeticRenameOf\(type, mid, saveId, detail\.settlement\.name, oldName, trimmed\)\);/s);
    // ruling 124e-10 (3): the host's refusal stops the whole rename before any save is moved
    // 124e-19 (1): the host save's AI copy is the town's text too
    expect(body.indexOf("if (type === 'faction' && powerNameHeldBy(detail?.settlement, oldName, trimmed, findSaveById(saves, saveId)?.aiData)) return;")).toBeGreaterThan(0);
    expect(body.indexOf("if (type === 'faction' && powerNameHeldBy(detail?.settlement, oldName, trimmed, findSaveById(saves, saveId)?.aiData)) return;")).toBeLessThan(body.indexOf('saves.map('));
  });
});
