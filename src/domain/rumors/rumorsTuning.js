/**
 * domain/rumors/rumorsTuning.js: THE TOWN'S OWN RUMORS' TUNING (the owner's word of 2026-12-14 on the Rumors tab, ruled
 * N-108 point 2; RUMORS 1).
 *
 * EVERY VALUE HERE IS A TUNING VALUE, THE OWNER'S TO SIGN. They are the chair's figures as ruled (about four in ten true,
 * the rest shared; two in a thorp to about ten in a metropolis), written here so the set runs; none is signed.
 *
 *   countByTier   how many rumors a town holds at most, by its tier (a tier not named reads `countDefault`); a town whose
 *                 record holds too little holds fewer: never a rumor made up to fill a count
 *   kindWeights   the odds of each kind on a rumor's place: true, half right, dead wrong
 *   sourceShare   the share of a town's rumors one source (secrets, ties, debts...) may hold at most, rounded up, at least
 *                 one: so a town where every person holds a secret is not all secrets
 *   whisperOdds   of the people who may whisper one of the town's rumors (a reason the record gives, not of the top), how
 *                 many hold the ground `whisper`: so that about one person card in twelve holds it
 *
 * Pure data.
 * @enforced-by tests/domain/rumors/townRumors.test.js
 */
export const RUMORS_TUNING = Object.freeze({
  countByTier: Object.freeze({ thorp: 2, hamlet: 3, village: 4, town: 6, city: 8, metropolis: 10 }),
  countDefault: 4,
  kindWeights: Object.freeze({ true: 0.4, half: 0.3, false: 0.3 }),
  sourceShare: 0.3,
  whisperOdds: 0.35,
});
