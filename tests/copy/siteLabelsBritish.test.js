// SPELLING 4, (S3) on a settlement's page, THE SITE'S OWN WORDS (the seating's rule: a settlement's forged prose is not
// this lane's; only what the site itself prints). Four labels print British; each is a label alone, matched by no
// reader of the record (the naval row's cases find it by its printed label and move with it).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const PLACES = [
  ['src/domain/display/defenseDisplay.js', "label: 'Naval Defence',", "label: 'Naval Defense',"],
  ['src/pdf/sections/DefenseSecurity.jsx', "label: 'Arcane defence'", "label: 'Arcane defense'"],
  ['src/pdf/lib/generationContracts.js', "'Unnamed judgement'", "'Unnamed judgment'"],
  ['src/components/admin/AdminBroadcastPanel.jsx', 'The message is cancelled. Nobody received it.', 'Broadcast canceled before delivery began.'],
];

describe('SPELLING 4 (S3): the site\'s own labels print British', () => {
  it.each(PLACES)('%s prints the British label', (file, now, old) => {
    const src = readFileSync(file, 'utf8');
    expect(src).toContain(now);
    expect(src).not.toContain(old); // anchored: the same source is found to hold the British label on the line above
  });
});
