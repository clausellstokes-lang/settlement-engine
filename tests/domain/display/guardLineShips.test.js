/**
 * guardLineShips.test.js: THE GUARD LINE SHIPS FINISHED (RUN 23, the twenty-sixth chair's ruling, 2026-12-23).
 *
 * The guard line gives way where a person under arms says the pay of those keeping order is cut. The save ships the finished
 * sentence beside the posture lens, so the players' page prints the line the owner's player view prints; an eye on the guard
 * assessment takes it out with the line, the game master's own words print as written, and a stamp of an older save, which
 * holds the line as stored, reads as it did.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { birth, ensureLaws } from '../../../scripts/audit/soak-review/corpus.mjs';
import { composePublicProse } from '../../../src/components/new/publicProseCompose.js';
import { withPublicProse } from '../../../src/domain/display/publicProse.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { deriveGuardAssessment } from '../../../src/domain/display/defenseDisplay.js';
import { wayInForReaders } from '../../../src/domain/display/hiddenHouseClauses.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';

const GUARD = 'economicState.safetyProfile.guardEffectivenessDesc';
/** The players' page: the whole public page, or the share's under its resting veil and the blocks the owner hides. */
const pageOf = (/** @type {any} */ owner, /** @type {string[] | null} */ hidden = null) => projectShareVeil(toPublicSafe(withPublicProse(owner, composePublicProse(owner))), hidden && writeShareVeil({}, hidden.map((address) => ({ address, hidden: true }))));
const PAY = 'the pay for keeping order is being cut';
const printed = (/** @type {any} */ page) => deriveGuardAssessment(page, { audience: 'reader', shipped: true });

describe('the guard line ships finished', () => {
  /** @type {any} */ let town;
  /** @type {string} */ let stored;
  beforeAll(async () => {
    await ensureLaws();
    // RE-KEYED 2026-12-25: 10 -> 173, the lowest of the corpus whose well-paid force has its pay cut; the forge was changed on purpose since and the towns moved
    town = birth(173).settlement;
    stored = String(town.economicState.safetyProfile.guardEffectivenessDesc).trim();
  }, 600000);

  it('the pay line the owner\'s player view prints is on the players\' page', () => {
    const owners = deriveGuardAssessment(town, { audience: 'owner' });
    expect(owners).toContain(PAY); // not vacuous: the pay of this town's force is told cut
    expect(stored).not.toContain(PAY);
    expect(printed(pageOf(town))).toBe(wayInForReaders(owners, 'reader')); // SET TO THE NEW TRUTH 2026-12-26 (round 3, copies, class 6): the reader's face says the gates in its own words, everywhere the same
    expect(printed(pageOf(town, []))).toContain(PAY); // the share at rest: its gate clause is the page's own to answer
  });

  it('an eye on the guard assessment takes the finished sentence with it', () => {
    expect(JSON.stringify(pageOf(town, []))).toContain(PAY); // not vacuous
    const closed = pageOf(town, ['block:defense.guard']);
    expect(printed(closed)).toBe(null);
    expect(JSON.stringify(closed)).not.toContain(PAY);
  });

  it('the game master\'s own words print as written', () => {
    const own = structuredClone(town);
    applyUserEdit(own, GUARD, `${stored} And a line of the table's own.`, { editedAt: '2026-12-23T00:00:00Z' });
    expect(printed(pageOf(own))).toBe(`${stored} And a line of the table's own.`);
  });

  it('a stamp that holds the line as stored reads as it did', () => {
    const page = structuredClone(pageOf(town));
    for (const rung of Object.values(page.publicProse.blocks['defense:posture'])) if (rung && typeof rung === 'object' && 'field' in rung) rung.field = stored;
    expect(printed(page)).toBe(deriveGuardAssessment(page, { audience: 'reader' }));
  });
});
