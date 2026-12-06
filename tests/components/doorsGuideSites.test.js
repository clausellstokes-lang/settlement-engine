/**
 * doorsGuideSites.test.js — DOORS 7's and DOORS 10's sites table
 * (tests/helpers/doorSites/guide.js) meets the first of the walker's two rules on its own:
 * every row names a file under src/ that asks the registry (`doorClosed(`) or mounts the
 * mark or the door, names only registry doors, and takes one of the four cures.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { DOOR_SITES } from '../helpers/doorSites/guide.js';
import { DOOR } from '../../src/lib/underDevelopment.js';

const NAMES = Object.values(DOOR);
const CURES = ['withheld', 'marked', 'door', 'draw'];
const asks = (src) => /doorClosed\(|<UnderDevelopmentMark\b|<UnderDevelopment\b/.test(src);

describe('the Guide lane sites table', () => {
  test('every row is a src file that asks the registry or mounts the mark, with registry doors and a known cure', () => {
    expect(DOOR_SITES.length).toBeGreaterThan(0);
    const bad = DOOR_SITES.filter((row) => !row.file.startsWith('src/')
      || !asks(readFileSync(row.file, 'utf8'))
      || row.doors.length === 0 || !row.doors.every((d) => NAMES.includes(d))
      || !CURES.includes(row.cure) || typeof row.what !== 'string' || row.what === '');
    expect(bad).toEqual([]);
  });
});
