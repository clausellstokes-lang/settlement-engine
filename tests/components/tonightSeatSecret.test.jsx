/**
 * Lane R11, unit 2 (R7, the chair's ruling): the seam "Wants to <a sentence>" cured at its SOURCE.
 *
 * Measured at the base (docs/READER_R11_TONIGHT_WANTS_2026-11-04.md §2): on the sixty, all twelve
 * seam lines are ONE mechanism — the seat-holder who also keeps the crisis's own secret is voiced
 * once, with the secret, but kept `why: 'seat'`, so every renderer printed the secret after
 * "Wants to". No `goal.short` held a sentence (0 of 597 NPCs). The sheet now says what the line
 * is (`says`), and the three renderers print a secret as a secret (`printsAsWant`).
 *
 * Seeds: the first twelve seam settlements of the composed corpus (MERGE-CAR-2 re-key, below), born the soak's way.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import { htmlToText } from '../../scripts/audit/soak-review/renderHarness.mjs';
import TonightSheet from '../../src/components/TonightSheet.jsx';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { composeTonightSheet, printsAsWant, secretLeadOf, TONIGHT_COPY } from '../../src/domain/summary/tonightSheet.js';
import { tonightWantsFindings } from '../../src/domain/coherence/readerBattery.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

// MERGE-CAR-2 (2026-11-08, re-keyed BY IDENTITY — the seam, never a seed number): the people car re-deals the
// seat card and the cast (373a2947b), so at the composed tip 8 of the base's twelve (10, 14, 18, 22, 37, 51, 53,
// 59) voice the crisis secret through a keeper who is not the seat-holder — no seam there. The seam itself stands:
// measured over soak1k-0..239, 33 seam settlements at the tip (50 at the integration parent 7b3ffb6ee). The set
// is the FIRST TWELVE seam settlements at the tip, still twelve cases; the Foundry arm reads the first of them.
// Was [2, 10, 14, 18, 22, 37, 38, 42, 45, 51, 53, 59] (the base sixty's seam).
// MERGE-TRAIN (2026-11-09, re-keyed BY IDENTITY at the ALLEGIANCE-CAR4 merge, 824a8ce2f — the MERGE-CAR-2 idiom): car 4's
// birth stream (A9's goals, 03ff59084; item 15, eabc93dfe) re-deals the cast's powers, so at the train's tip 6 of the twelve
// (16, 36, 39, 45, 69, 74) voice the crisis secret through a keeper who is not the seat-holder — no seam there (measured: a
// separate `secret` row). The six that still hold (2, 31, 38, 42, 43, 62) are kept; the next six seam settlements at the
// tip whose seat's own line is a voiceable want overridden by the crisis secret (80, 90, 97, 114, 127, 134) join them.
// Measured over soak1k-0..239: 25 seats voiced with the secret and no separate keeper row (19 of them with a want overridden).
// Was [2, 16, 31, 36, 38, 39, 42, 43, 45, 62, 69, 74].
// COHERENCE-POWERS-4 (2026-11-12, re-keyed BY IDENTITY, the same idiom): the COHERENCE-POWERS lane's dual hat (the leader is a
// house head who holds the office) re-deals who holds the seat, so 5 of the twelve are no longer seams, measured: 31 and 80
// (the new seat-holder keeps no crisis secret: the seat voices its want, and no keeper row), 62 (the crisis secret is kept by
// someone else: a separate `secret` row), 43 and 127 (the seat-holder is voiced from the crisis cast, so no seat row). The seven
// that still hold (2, 38, 42, 90, 97, 114, 134) are kept; the next five seam settlements at the tip whose seat's own line is a
// voiceable want overridden by the crisis secret (18, 27, 34, 36, 37) join them. Measured over soak1k-0..239: 30 seats voiced
// with the secret and no separate keeper row (23 of them with a want overridden). Was [2, 31, 38, 42, 43, 62, 80, 90, 97, 114, 127, 134].
// STYLE-2-MERGE point 47 (2026-11-13, re-keyed BY IDENTITY, the same idiom; ruling (e), the FIRST qualifying town in corpus
// order, every assertion unchanged): the COHERENCE-AGREE merge 22cc9ef7d re-deals the cast over the dual hat (green at the line
// f572d12b7 and at the lane's own tip 69b53decd; red only composed), so 1 of the twelve is no longer a seam, measured: 27 (the
// crisis secret is kept by someone else, the bath-keeper: a separate `secret` row; the seat voices its want). The eleven that still
// hold are kept (k of n = 11 of 12); the first seam settlement in corpus order not in the set whose seat's own line is a voiceable
// want overridden by the crisis secret, 28, joins them. Measured over soak1k-0..239: 33 seats voiced with the secret and no separate
// keeper row (26 of them with a want overridden). Was [2, 18, 27, 34, 36, 37, 38, 42, 90, 97, 114, 134].
// BAR8-PEOPLE-2 PART A (2026-11-18, re-keyed BY IDENTITY, the same idiom; rule R8; ruling BR27 (1)): K-PEOPLE's 14f holder deal
// (`src/data/stressInstitutionEffects.js`'s holder rows, read in `src/generators/npcGenerator.js`) refuses the crisis row
// "Authorised an illegal sortie…" to a card whose house and role hold no command, so at 0c135c83a 1 of the twelve is no longer
// a seam, measured: 28 (the sortie is now kept by the company captain, Ivor Ryan: a separate `secret` row; the seat-holder,
// the Master of the Guilds, voices their own want). The page is right there (the reader's mutation, BR27). The eleven that still
// hold are kept (11 of 12); the first seam settlement in corpus order not in the set whose seat's own line is a voiceable want
// overridden by the crisis secret, 0, joins them (checked, not taken on trust: its seat's own line is "manage the influx without
// the old residents concluding…", a voiceable want, overridden by "Knows the migration was triggered by something upstream…").
// Measured over soak1k-0..239: 36 seats voiced with the secret and no separate keeper row (34 of them with a want overridden).
// Was [2, 18, 28, 34, 36, 37, 38, 42, 90, 97, 114, 134].
// RE-AIMED 2026-12-22 (RUN 2, re-keyed BY IDENTITY, the same idiom): the law of the seat (AB-20 to AB-23) and the longer pools of names deal the cast anew, so 6
// of the twelve are no longer seams, measured: 2, 18, 34, 37, 38 and 134 (the seat voices its own want). The six that still hold (0, 36, 42, 90,
// 97, 114) are kept; the next six seam settlements in corpus order whose seat's own line is a voiceable want overridden by the crisis secret (14,
// 33, 43, 45, 67, 72) join them. Measured over soak1k-0..239: 31 seats voiced with the secret. The Foundry arm reads the first of the twelve still.
// Was [0, 2, 18, 34, 36, 37, 38, 42, 90, 97, 114, 134], the Foundry arm 2.
// RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126: every major power for every settlement): 14 is no longer a seam (its seat-holder is voiced from the crisis cast: no seat row). The eleven that still hold are
// kept; the first seam settlement in corpus order not in the set whose seat's own want is overridden by the crisis secret, 3, joins them.
// RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): 33, 43 and 45 are no longer seams (the seat voices its own want). The nine
// that still hold are kept; the next three seam settlements in corpus order whose
// seat's own line is a voiceable want overridden by the crisis secret, 31, 38 and 79, join them. Was [0, 3, 33, 36, 42, 43, 45, 67, 72, 90, 97, 114].
// RE-KEYED 2026-12-25 (the wording pass): the own want of 3's seat-holder is said as a want now ("Get the last word in the next big argument."), so the seat voices it and 3 is
// no longer a seam. The eleven that still hold are kept; the first seam settlement in corpus order not in the set, 45, joins them. Was [0, 3, 31, 36, 38, 42, 67, 72, 79, 90, 97, 114].
const SEAM_SEEDS = [0, 31, 36, 38, 42, 45, 67, 72, 79, 90, 97, 114];
const FOUNDRY_SEED = 0;
/** @type {Record<number, any>} */
const born = {};
beforeAll(async () => {
  await ensureLaws();
  for (const i of SEAM_SEEDS) born[i] = birth(i).settlement;
}, 300_000);

describe('R11 · R7: a kept secret never prints after "Wants to"', () => {
  // LANDING-R2 seat E: one parameterless test over the twelve seeds, every seed run and every failure
  // collected (the lighting census credits it; seedLoopTotality's idiom), each assertion labelled by seed.
  it('the twelve seam seeds: the seat-holder who keeps the crisis secret is voiced with it, as a secret', () => {
    const failures = collectSeedFailures(SEAM_SEEDS, (i) => {
      const sheet = composeTonightSheet(born[i]);
      const seat = sheet.people.find((p) => p.why === 'seat');
      expect(seat, `soak1k-${i}: the seat-holder is voiced`).toBeDefined();
      expect(seat.says, `soak1k-${i}`).toBe('secret');
      expect(printsAsWant(seat), `soak1k-${i}`).toBe(false);
      expect(secretLeadOf(seat), `soak1k-${i}`).toBe(`${TONIGHT_COPY.secret}:`);
      const text = htmlToText(renderToStaticMarkup(React.createElement(TonightSheet, { sheet, palette: {} })));
      expect(tonightWantsFindings(born[i], { tonight: text }).filter((f) => f.detail.startsWith('[sentence-not-a-want]')), `soak1k-${i}`).toEqual([]);
      expect(text, `soak1k-${i}`).toContain(`${TONIGHT_COPY.secret}: ${seat.line}`);
    });
    expectNoSeedFailures(failures, 'every seam seat-holder is voiced with the crisis secret, as a secret');
  });

  it('the Foundry journal prints the kept secret as a secret too', () => {
    const s = born[FOUNDRY_SEED];
    const seat = composeTonightSheet(s).people.find((p) => p.why === 'seat');
    const page = JSON.stringify(buildJournalPages(buildViewModel({ settlement: s }))).replace(/\\'|&#39;|&#x27;/g, "'");
    expect(page).toContain(`${TONIGHT_COPY.secret}: ${seat.line.slice(0, 40)}`);
    expect(page).not.toContain(`${TONIGHT_COPY.wants} ${seat.line}`); // anchored: the secret line is matched in this same page on the line above
    expect(page).not.toMatch(/Wants to [A-Z]/); // anchored: this same page is proven to carry the seat's secret line two lines above
    expect(page).toContain(TONIGHT_COPY.title);
  });

  it('printsAsWant reads a hand-built person by its why', () => {
    expect(printsAsWant({ why: 'seat' })).toBe(true);
    expect(printsAsWant({ why: 'secret' })).toBe(false);
    expect(printsAsWant({ why: 'cleric', says: 'temperament' })).toBe(false);
  });
});
