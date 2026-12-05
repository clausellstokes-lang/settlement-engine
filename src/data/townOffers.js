/**
 * data/townOffers.js — WHAT A TOWN OFFERS, BY FAMILY: THE ONE TABLE (BH, the owner's "what you can buy and
 * hire in this town", ruled by the chair 2026-12-05).
 *
 * A FAMILY is one kind of good or service a buyer asks for ("potions", "enchanting"). The table names, for
 * each family:
 *   label     — the family's plain word;
 *   services  — the Services-menu rows (`data/institutionServices.js :: INSTITUTION_SERVICES`, by their exact
 *               names) that sell it;
 *   labels    — the chain outputs, trade goods and export labels (`data/supplyChainData.js`,
 *               `data/resourceData.js`, `generators/computeActiveChains.js`'s export labels) that name it.
 *
 * ONE TABLE, EVERY READER: the Services rows and the chain cards and Exports lists read the same families
 * through `domain/display/townOffers.js`, so "the town sells it" and "the town makes it for export" are one
 * answer and cannot disagree. A label naming two families (an export label written as "(potions,
 * reagents)") carries both.
 *
 * NAMED BY EXACT NAME, NEVER BY A WORD MATCH: a row joins a family by being listed. The census
 * (`tests/domain/display/townOffers.test.js`) holds every menu row, chain output and export label that names
 * a magical good either in a family or in `NOT_A_GOOD`, so a new row cannot arrive unread.
 *
 * PURE DATA: no imports, no draw. Changing this table moves no birth.
 *
 * @enforced-by tests/domain/display/townOffers.test.js
 */

/**
 * @typedef {{ label: string, services: ReadonlyArray<string>, labels: ReadonlyArray<string> }} OfferFamily
 */

/** @type {Readonly<Record<string, OfferFamily>>} */
export const OFFER_FAMILIES = Object.freeze({
  scrolls: Object.freeze({
    label: 'spell scrolls',
    services: Object.freeze(['Arcane scribing']),
    labels: Object.freeze([]),
  }),
  spellcasting: Object.freeze({
    label: 'spellcasting',
    services: Object.freeze([
      'Spellcasting (minor)', 'Spellcasting (greater)', 'Spellcasting services (1st-6th)', 'Spell services',
      'Full spell services', 'Minor spells', 'Minor spells for hire', 'Divination and scrying', 'Scrying (limited)',
      'Nature magic services', 'High-level nature magic',
    ]),
    labels: Object.freeze(['Spellcasting (minor)', 'Spellcasting (greater)', 'Divination and scrying', 'Magical services']),
  }),
  identification: Object.freeze({
    label: 'identification of magic items',
    services: Object.freeze(['Arcane identification', 'Magical identification', 'Item identification', 'Magic item appraisal', 'Item appraisal']),
    labels: Object.freeze(['Magical identification', 'Arcane services (identification, enchanting)']),
  }),
  enchanting: Object.freeze({
    label: 'enchanting',
    services: Object.freeze([
      'Enchantment services', 'Enchanting services', 'Custom enchanting', 'Weapon enchantment', 'Armour warding',
      'Utility enchantments', 'Rune inscription', 'Magic item repair',
    ]),
    labels: Object.freeze([
      'Enchanting services', 'Weapon enchantment', 'Armour warding', 'Utility enchantments',
      'Arcane services (identification, enchanting)',
    ]),
  }),
  magic_items: Object.freeze({
    label: 'magic items',
    services: Object.freeze(['Magic item sales', 'Magical item market']),
    labels: Object.freeze(['Magical item market']),
  }),
  potions: Object.freeze({
    label: 'potions',
    services: Object.freeze(['Potions and elixirs', 'Potion brewing', 'Potion production', 'Alchemical products']),
    labels: Object.freeze(['Potions and elixirs', 'Alchemical products', 'Alchemical trade (potions, reagents)']),
  }),
  reagents: Object.freeze({
    label: 'reagents',
    services: Object.freeze([
      'Alchemical components', 'Alchemical reagents', 'Alchemical ingredients', 'Alchemical products',
      'Component sourcing', 'Exotic components', 'Monster components', 'Ingredient sourcing',
    ]),
    labels: Object.freeze(['Alchemical reagents', 'Arcane reagents', 'Alchemical products', 'Alchemical trade (potions, reagents)']),
  }),
  teleportation: Object.freeze({
    label: 'teleportation',
    services: Object.freeze(['Long-distance teleportation', 'Teleportation', 'Planar transit']),
    labels: Object.freeze(['Teleportation']),
  }),
  planar: Object.freeze({
    label: 'planar goods and passage',
    services: Object.freeze([
      'Exotic extraplanar goods', 'Extraplanar relations', 'Planar information', 'Planar trade brokerage',
      'Planar transit', 'Portal access',
    ]),
    labels: Object.freeze(['Extraplanar goods', 'Planar travel information', 'Planar trade access']),
  }),
  magical_entertainment: Object.freeze({
    label: 'magical entertainment',
    services: Object.freeze([]),
    labels: Object.freeze(['Magical entertainment']),
  }),
});

/** The families, in the table's order. */
export const OFFER_FAMILY_KEYS = Object.freeze(Object.keys(OFFER_FAMILIES));

/**
 * Menu rows whose names carry a magical word but sell no magical good: teaching, research, advice, a
 * courier, a ward of a hospital. Listed so the census reads every such row once, on purpose.
 */
export const NOT_A_GOOD = Object.freeze([
  'Arcane instruction', 'Arcane research', 'Arcane training', 'Spell research', 'Spell consultation',
  'Magical training', 'Magical research access', 'Magical consultation', 'Magical courier',
  'Component identification', 'Recovery wards', 'Parcel forwarding',
]);
