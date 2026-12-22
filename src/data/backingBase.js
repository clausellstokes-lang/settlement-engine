/**
 * data/backingBase.js: THE TABLES OF THE BASE OF AN INSTITUTION'S SUPPORT (POWER LAW, unit 4; the owner's words of
 * 2026-12-20: "In the case of town creation with a monarchy, all institutions are to give some form of support to the
 * ruling power it no matter how meager or variable, whereas a democracy institutions give to those who represent them
 * better", and "there will always be a base that changes with the situation").
 *
 * Read by `domain/institutions/backingBase.js` alone. The base is read fresh each time, in three layers: the house's
 * nature (the catalogue's row, `institutionBacking.js`), the form of rule, the crises standing now. Nothing here is
 * stored on a town. The figures were set by the balance ledger over the lane's corpus and stand by the chair's ruling of
 * 20:24 UTC on 2026-12-20.
 */

/**
 * THE FORM OF RULE, by the family the engine files each governing name under (`cultureOfficeTitles.js ::
 * GOVERNMENT_FAMILY`). `above`: every lawful house gives the seat a part. `one-kind`: a house of the ruling kind gives
 * the seat a large part, the others a meagre one. `representation`: nothing is owed.
 * @type {Readonly<Record<string, 'above' | 'one-kind' | 'representation'>>}
 */
export const RULE_BY_GOVERNMENT_FAMILY = Object.freeze({
  appointed: 'above', faith: 'above', military: 'above',
  merchant: 'one-kind', guild: 'one-kind', arcane: 'one-kind',
  council: 'representation', assembly: 'representation', elders: 'representation',
  // the captured seat (the chair's ruling of 20:24 UTC on 2026-12-20): filed by its outward form, a bought hall is a
  // council in what every house sees
  underboss: 'representation',
});

/** The headman family is split by name: one head set over the place, or one the place chooses. */
export const RULE_BY_NAME = Object.freeze({
  "Headman's Authority": 'above', 'Town Mayor': 'representation', 'Elected Reeve': 'representation',
});

/** The kind of power a rule by one kind is of, by the governing name's family. */
export const RULING_KIND_BY_GOVERNMENT_FAMILY = Object.freeze({ merchant: 'merchant', guild: 'craft', arcane: 'arcane' });

/**
 * THE PART OWED TO THE SEAT, a share of the whole house laid over its row (the row's own split kept in proportion on
 * the rest). Under rule from above a house NEAR the seat (its row already gives the government a share) owes the
 * larger part, a house far from it the meagre one; under rule by one kind a house OF the ruling kind (its row's largest
 * share) owes the large part, the others the meagre one.
 */
export const PART_OWED = Object.freeze({
  above: Object.freeze({ near: 0.2, far: 0.05 }),
  'one-kind': Object.freeze({ own: 0.3, other: 0.1 }),
});

/**
 * THE CRISIS LEANS, each only while its crisis stands: the kinds of power a house leans toward, with the weight of the
 * lean over the whole house. Read from what the making does to influence in each crisis
 * (`generators/power/stressFactions.js`), the rise of each kind's share among the open powers, made with the crisis
 * against the same seed made without it (POWER LAW 1's measure, M-LAW (f)). The government kind is never leaned to (its
 * share lands on the seat, which every crisis weakens), nor the criminal kind, nor a power the town keeps hidden (the
 * one an infiltration adds), so an infiltration leans nowhere.
 * @type {Readonly<Record<string, Readonly<Record<string, number>>>>}
 */
export const CRISIS_LEANS = Object.freeze({
  famine: Object.freeze({ merchant: 0.185, religious: 0.05 }),
  indebted: Object.freeze({ other: 0.223 }),
  infiltrated: Object.freeze({}),
  insurgency: Object.freeze({ other: 0.016, religious: 0.013 }),
  mass_migration: Object.freeze({ other: 0.179, religious: 0.036 }),
  monster_pressure: Object.freeze({ military: 0.211 }),
  occupied: Object.freeze({ military: 0.333, arcane: 0.01 }),
  plague_onset: Object.freeze({ religious: 0.114 }),
  politically_fractured: Object.freeze({ other: 0.412, noble: 0.012 }),
  recently_betrayed: Object.freeze({ other: 0.194, religious: 0.013 }),
  religious_conversion: Object.freeze({ religious: 0.2 }),
  slave_revolt: Object.freeze({ other: 0.152, military: 0.08, religious: 0.035 }),
  succession_void: Object.freeze({ noble: 0.373 }),
  under_siege: Object.freeze({ military: 0.306 }),
  wartime: Object.freeze({ military: 0.271, other: 0.093 }),
});

/**
 * THE SAME LEANS WHERE A CRISIS RAISES A POWER OF ITS OWN (R123: a place born under the law of the governments). What rose with the
 * merchant kind in a famine was the Grain Holders, and with the religious kind in a conversion the rival faith. There such a power is of
 * no standing power's kind (`blocNames.js :: raisedByCrisis`), as the rebels are of none, so the lean follows it and not the Merchants
 * or the established faith. A crisis with no row here keeps its row above.
 * @type {Readonly<Record<string, Readonly<Record<string, number>>>>}
 */
export const RAISED_LEANS = Object.freeze({
  famine: Object.freeze({ other: CRISIS_LEANS.famine.merchant, religious: CRISIS_LEANS.famine.religious }),
  religious_conversion: Object.freeze({ other: CRISIS_LEANS.religious_conversion.religious }),
});
