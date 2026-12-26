/**
 * successorNpc — §corruption Phase 1b-ii-c. When a corrupt NPC is OUSTED (organic
 * out-&-replace at the bottom rung, or the DM expose-corruption event), a fresh
 * NPC is installed in their place — inheriting their seat (role, faction,
 * institution, importance) but a clean identity, a non-corruptible disposition
 * (so the seat gets a genuine respite), and a "newly installed after a scandal"
 * goal. Records replacedNpc for the dossier narrative.
 *
 * Pure + deterministic: identity/personality are drawn from the passed rng, so
 * the same seed yields the same successor. No Date, no store.
 */

const FIRST_NAMES = Object.freeze([
  'Aldric', 'Bryn', 'Cora', 'Doran', 'Elsa', 'Fenn', 'Gita', 'Halden', 'Isolde',
  'Joren', 'Kara', 'Lasse', 'Mira', 'Norit', 'Osric', 'Petra', 'Rolf', 'Sable',
  'Tova', 'Ulric', 'Vesna', 'Wendel', 'Yara', 'Corvin', 'Maela', 'Theron', 'Liesel',
]);
// Dispositions that are NOT in CORRUPTIBLE_FLAWS — a successor won't instantly relapse.
const HONEST_DOMINANT = Object.freeze(['diligent', 'earnest', 'principled', 'vigilant', 'dutiful', 'steadfast', 'plain-spoken']);
const HONEST_FLAW = Object.freeze(['stubborn', 'proud', 'aloof', 'blunt', 'rigid', 'severe']);
const SUCCESSOR_GOAL = 'Newly installed after a corruption scandal. Determined to stay above suspicion.';
/** What that want is, as the forge says of each it deals (`generators/people/goals.js`): of nobody, and in no list, so nothing says it otherwise. */
const SUCCESSOR_INTENT = Object.freeze({ family: 'SUCCESSION', kind: 'after_scandal', key: 'win_public_legitimacy', target: null });

/** The wants that only one of the ring has, or one who minds a house for it (`data/people/goalFamilies.js`, ALLEGIANCE); the law's, a warrant or a suspicion, are not among them. */
const OF_THE_RING = /^(?:serve|escape|keep|front)_/;
/**
 * The want in life that passes to whoever takes the seat. A line its maker picked or typed passes word for word, and its mark with it (`people/chosenLines.js`),
 * so the steps after it read it as theirs; words of an older save, with neither a mark nor a want of the forge's beside them, are typed ones and are marked
 * here (the successor's own `replacedNpc` would hide that). One of the forge's that only a crook has goes with the crook.
 * @param {Record<string, unknown>} ousted @returns {{ words: string, intent: object | null, mark: ReturnType<typeof getEditRecord> }}
 */
function wantInLifeOf(ousted) {
  const goal = /** @type {{ long?: string, intent?: { long?: { family?: string, kind?: string } | null } | null } | undefined} */ (ousted.goal);
  const intent = goal?.intent?.long ?? null;
  const typedBefore = !!goal?.long && !intent?.family && !ousted.replacedNpc;
  const mark = isChosen(ousted, 'goal.long') || typedBefore ? getEditRecord(ousted, 'goal.long') ?? { value: goal?.long, originalValue: goal?.long, editedAt: '', picked: false } : null;
  if (!mark && intent?.family === 'ALLEGIANCE' && OF_THE_RING.test(String(intent.kind))) return { words: '', intent: null, mark: null };
  return { words: mark ? goal?.long || '' : heldCardLine(goal?.long || ''), intent, mark };
}

/**
 * Build a fresh successor for an ousted NPC, inheriting their seat.
 * @param {import('../settlement.schema.js').SimNpc} ousted
 * @param {any} [rng]
 */
export function successorNpc(ousted = {}, rng) {
  /** @param {readonly any[]} arr */
  const pick = (arr) => (rng && rng.pick ? rng.pick(arr) : arr[0]);
  const inLife = wantInLifeOf(/** @type {Record<string, unknown>} */ (ousted));
  const num = rng && rng.randInt ? rng.randInt(100000, 999999) : 100000;
  const child = {
    id: `npc.successor_${num}`,
    name: pick(FIRST_NAMES),
    role: ousted.role || ousted.category || '',
    category: ousted.category,
    // GREEN-TIP (2026-11-10): the successor inherits the seat's powers and house AS WRITTEN on the ousted card (its
    // `memberships` and `institution`, the current vocabulary); it copied the retired `factionAffiliation`, so on a
    // current card the successor stood in no power and no house — the seat it was minted to fill was lost.
    memberships: Array.isArray(ousted.memberships) ? ousted.memberships.map((m) => ({ ...m })) : [],
    institution: /** @type {{ institution?: unknown }} */ (roleTitlesFollowed(ousted, ousted)).institution ?? null, // D-10c: the house title as the ousted card's page served it (a role rewrite followed), so the successor needs no ledger
    factionLink: ousted.factionLink,
    institutionId: ousted.institutionId,
    importance: ousted.importance,
    personality: {
      dominant: pick(HONEST_DOMINANT),
      flaw: pick(HONEST_FLAW),
      modifier: ousted.personality?.modifier,
      tell: ousted.personality?.tell == null ? ousted.personality?.tell : heldCardLine(ousted.personality.tell), // E8b (G30): the held form, byte-equal to the base's
      speech: ousted.personality?.speech,
    },
    // the want in life is the ousted's own, and what it speaks of comes with it, so a step that takes that out of the settlement finds it
    goal: { short: SUCCESSOR_GOAL, long: inLife.words, intent: { short: { ...SUCCESSOR_INTENT }, ...(inLife.intent ? { long: structuredClone(inLife.intent) } : {}) } }, // E8b (G30): the held form
    corrupt: false,
    timesExposed: 0,
    replacedNpc: ousted.name || null,
    power: ousted.power,
    influence: ousted.influence,
  };
  if (inLife.mark) markAgain(/** @type {Record<string, unknown>} */ (child), 'goal.long', inLife.mark);
  return child;
}

/**
 * Replace any NPC named in `oustedNames` with a fresh successor (same seat).
 * Pure; returns the same settlement reference when there's nothing to replace.
 *
 * ⛔ THE BASE THIS PERMANENT WRITE LANDS ON IS ITS CALLER'S, AND IT MUST BE THE RAW SAVE
 * ROSTER (EM-B1k2's written contract; §810.4 law 6 conservation).
 *
 * The map below RETURNS A WHOLE ROSTER, so whatever it was not handed is gone from the
 * settlement its caller goes on to write. This function receives no save and cannot read raw
 * itself: the roster it is handed is `npcVerdictPulse.js`'s `replacementSource`, which is the
 * settlement `applyOrganicNpcVerdicts` was given, which is `pulseKernel.js`'s `localSettlements`
 * entry, made RAW by EM-B1k. Handed the OFF-STAGE participation view instead
 * (worldSnapshot.js:124-133), the roster it returns is SHORT by every shelved person and every
 * roads hostage — MEASURED: roster out 2, the ousted person replaced, the shelved soul absent,
 * against 3 / replaced / present on the raw base.
 *
 * ⛔ NEVER RE-BASE THIS ON A PROJECTION. It is deliberately NOT covered by the via-snapshot
 * blanket in tests/domain/roadsParticipation.test.js, which now carries this disposition in
 * terms. The name join is a second, separate question: it matches on
 * `String(name).toLowerCase()`, which is safe today because no settlement in the 525-row
 * golden corpus carries a duplicate display name across its 5,171 NPCs.
 *
 * @param {import('../settlement.schema.js').SimSettlement} settlement
 * @param {any} oustedNames
 * @param {any} rng
 */
export function replaceOustedNpcs(settlement, oustedNames, rng) {
  const names = new Set((oustedNames || []).map((/** @type {any} */ n) => String(n).toLowerCase()).filter(Boolean));
  if (!names.size || !Array.isArray(settlement?.npcs)) return settlement;
  let changed = false;
  let i = 0;
  const npcs = settlement.npcs.map((/** @type {any} */ npc) => {
    if (names.has(String(npc.name).toLowerCase())) {
      changed = true;
      const child = rng && rng.fork ? rng.fork(`succ:${i++}`) : rng;
      return successorNpc(npc, child);
    }
    return npc;
  });
  return changed ? { ...settlement, npcs } : settlement;
}
import { heldCardLine } from '../../data/people/personMention.js'; // E8b (G30): the successor copies a bound line in its held form (here, below the cited lines)
import { roleTitlesFollowed } from '../people/roleTitlesFollowed.js'; // D-10c: the page's rule at the copy (here, below the cited lines)
import { isChosen, markAgain } from '../people/chosenLines.js'; import { getEditRecord } from '../userEdits.js'; // a maker's line keeps its mark (here, below the cited lines)
