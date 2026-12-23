// SPELLING 4, (S3) on a settlement's page, THE SITE'S OWN WORDS (the seating's rule: a settlement's forged prose is not
// this lane's; only what the site itself prints). Four labels print British; each is a label alone, matched by no
// reader of the record (the naval row's cases find it by its printed label and move with it).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { everyRow } from '../helpers/everyRow.js';

const PLACES = [
  ['src/domain/display/defenseDisplay.js', "label: 'Naval Defence',", "label: 'Naval Defense',"],
  ['src/pdf/sections/DefenseSecurity.jsx', "label: 'Arcane defence'", "label: 'Arcane defense'"],
  ['src/pdf/lib/generationContracts.js', "'Unnamed judgement'", "'Unnamed judgment'"],
  ['src/components/admin/AdminBroadcastPanel.jsx', 'Broadcast cancelled before delivery began.', 'Broadcast canceled before delivery began.'],
];

describe('SPELLING 4 (S3): the site\'s own labels print British', () => {
  it('%s prints the British label', () => everyRow(PLACES, (file, now, old) => {
    const src = readFileSync(file, 'utf8');
    expect(src).toContain(now);
    expect(src).not.toContain(old); // anchored: the same source is found to hold the British label on the line above
  }));
});
