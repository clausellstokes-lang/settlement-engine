/**
 * serviceLinesBritish.test.js: the names and lines of the catalogue's services and goods print in the one spelling (the
 * second pass, sheet 4, row 335), by the one spelling's own table; so do the lines an older settlement holds, as they stood before the tables
 * were put in the one spelling (2026-12-23).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import BEFORE from '../fixtures/poolLinesBeforeOneSpelling.json';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';
import { GOODS_MODIFIERS_BY_TIER } from '../../src/data/tradeGoodsData.js';
import { institutionDisplayName } from '../../src/domain/display/institutionDisplayName.js';
import { lineBritish } from '../../src/domain/display/servicesLineBritish.js';

const TABLE = JSON.parse(readFileSync(new URL('../lint/oneSpelling.table.json', import.meta.url), 'utf8')).forms;
const american = (line) => (line.match(/[A-Za-z]+/g) || []).filter((w) => Object.hasOwn(TABLE, w.toLowerCase())
  || /^(organis|neutralis|authoris|centralis|specialis|stabilis)(e|ed|es|ing|ation|ations)$/i.test(w)).concat(/\bdraft (animals|work)\b/i.test(line) ? ['draft'] : []);
const services = Object.values(INSTITUTION_SERVICES).flatMap((rows) => Object.entries(rows));

describe('row 335', () => {
  it('every service name and line, and every good\'s line', () => {
    const held = [...services.map(([, def]) => def.desc), ...Object.values(GOODS_MODIFIERS_BY_TIER).flatMap((rows) => Object.values(rows).map((g) => g.desc))].filter(Boolean);
    const older = new Map(BEFORE.lines.map(([was, is]) => [is, was]));
    const lines = [...held, ...held.filter((l) => older.has(l)).map((l) => /** @type {string} */ (older.get(l)))];
    expect(held.filter((l) => american(l).length), 'the tables hold the one spelling').toEqual([]);
    expect(lines.filter((l) => american(l).length).length, 'not vacuous: the older lines hold American forms').toBeGreaterThan(20);
    expect(lines.map(lineBritish).filter((l) => american(l).length)).toEqual([]);
    expect(services.map(([name]) => institutionDisplayName(name)).filter((n) => american(n).length)).toEqual([]);
  });
});
