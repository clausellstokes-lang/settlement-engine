/**
 * tests/helpers/savedBeforeSteppeV21.js: V dp-city-21 AS SAVED BEFORE THE STEPPE-INSPIRED ROW (2026-12-14, NAME FORMS C 5; N-137
 * point 3 (a); the form of `personRenameReachesSentences.test.js :: savedBeforeNorseM98`). The seat holder of V dp-city-21 was
 * "Senggum Chagatai (the senior guild master)", told apart by the bracket from the cobbler of the same name; the row draws no whole
 * name twice in a town, so no bracket stands on the tree. NO RE-PICK STANDS (measured by NAME FORMS C 4): over dp-city 0 to 119
 * at `V_CONFIG` on the tree one birth's seat holder bears a bracketed name, dp-city-78, already a saved record of its own, whose
 * headline does not name him.
 * A town saved before the row (the birth at 61df4752) holds what is below: the two namesake cards by id with their names, every
 * line that names them (three cards' lines; five ties by id, from and to, with their names and variant), and the names of those
 * ties' other ends, as that birth held them. One helper for the five cases that read the birth: `nameHoldsItsRole.test.js` (the
 * PDF's headline) and `personRenameReachesSentences.test.js` (four).
 */
const NAMES = Object.freeze({
  npc_merchant_guilds_15_40: 'Senggum Chagatai (the senior guild master)',
  npc_cobbler_s_guild: 'Senggum Chagatai (the cobbler)',
  npc_red_light_district: 'Chagatai Kipchak',
  npc_power_noble_families: 'Dolgorsüren Uzbek',
  npc_veiled_c253182cd2c83fa3: 'Zulzaga Taichiud',
  npc_weavers_textile_workers: 'Enkhjargal Qipchaq',
  npc_chandler: 'Walun Suldus',
});
/** each card: its fields that name the two, as the birth held them */
const CARD_LINES = Object.freeze({
  npc_post_relay_station: { 'secret.what': "Was present when Senggum Chagatai (the cobbler) did something they've never accounted for publicly. Neither has acknowledged the other was there" },
  npc_charcoal_burner: { 'secret.what': 'Owes Senggum Chagatai (the senior guild master) a debt from before either of them held their current position: one that Senggum Chagatai (the senior guild master) has never formally called in' },
  npc_chandler: { 'goal.long': 'Turn the debt to Senggum Chagatai into a friendship between equals.' },
});
/** each tie by id, from and to: its lines, its names and its variant, as the birth held them */
const TIES = Object.freeze([
  { id: 'tie_npc_merchant_guilds_15_40', from: 'npc_merchant_guilds_15_40', to: 'npc_red_light_district', lines: {
    description: 'Chagatai Kipchak nursed Senggum Chagatai (the senior guild master) through a winter fever when no one else would come. Senggum Chagatai (the senior guild master) still owes the debt and still knows it.',
    tension: 'Senggum Chagatai (the senior guild master) has refused Chagatai Kipchak a small favour for the first time in years.',
    npc1Name: 'Senggum Chagatai (the senior guild master)', npc2Name: 'Chagatai Kipchak', proseVariant: 6,
  } },
  { id: 'tie_npc_power_noble_families', from: 'npc_power_noble_families', to: 'npc_merchant_guilds_15_40', lines: {
    description: 'Dolgorsüren Uzbek owes Senggum Chagatai (the senior guild master) a great deal, and neither has ever said so aloud.',
    tension: 'Senggum Chagatai (the senior guild master) is about to call it in.',
    npc1Name: 'Dolgorsüren Uzbek', npc2Name: 'Senggum Chagatai (the senior guild master)', proseVariant: 0,
  } },
  { id: 'tie_npc_veiled_c253182cd2c83fa3', from: 'npc_veiled_c253182cd2c83fa3', to: 'npc_cobbler_s_guild', lines: {
    description: 'The quarrel between Zulzaga Taichiud and Senggum Chagatai (the cobbler) is old enough that no one else remembers the cause. They remember. They have simply stopped explaining.',
    tension: 'A newcomer keeps trying to reconcile Zulzaga Taichiud and Senggum Chagatai (the cobbler), and is about to learn why nobody else does.',
    npc1Name: 'Zulzaga Taichiud', npc2Name: 'Senggum Chagatai (the cobbler)', proseVariant: 2,
  } },
  { id: 'tie_npc_cobbler_s_guild', from: 'npc_cobbler_s_guild', to: 'npc_weavers_textile_workers', lines: {
    description: 'Senggum Chagatai (the cobbler) and Enkhjargal Qipchaq deal with each other slowly and politely, each knowing one slip could ruin them both.',
    tension: "Enkhjargal Qipchaq has recently secured something that makes Senggum Chagatai the cobbler's hold obsolete. The politeness continues, for now.",
    npc1Name: 'Senggum Chagatai (the cobbler)', npc2Name: 'Enkhjargal Qipchaq', proseVariant: 2,
  } },
  { id: 'tie_npc_chandler', from: 'npc_chandler', to: 'npc_merchant_guilds_15_40', lines: {
    description: "Senggum Chagatai (the senior guild master) paid Walun Suldus's bail eleven years ago and has never mentioned it. Walun Suldus mentions it to no one.",
    tension: 'Senggum Chagatai (the senior guild master) has asked Walun Suldus for a vote against her own interests. It is the first payment Senggum Chagatai (the senior guild master) has asked for.',
    npc1Name: 'Walun Suldus', npc2Name: 'Senggum Chagatai (the senior guild master)', proseVariant: 3,
  } },
]);

/** @param {any} t the birth of V dp-city-21 on the tree @returns {any} the same record as saved before the row */
export function savedBeforeSteppeV21(t) {
  const cards = new Map((t.npcs || []).map((/** @type {any} */ n) => [n.id, n]));
  for (const [id, name] of Object.entries(NAMES)) {
    const card = cards.get(id);
    if (!card) throw new Error(`savedBeforeSteppeV21: no card ${id}`);
    card.name = name;
  }
  for (const [id, fields] of Object.entries(CARD_LINES)) {
    const card = cards.get(id);
    if (!card) throw new Error(`savedBeforeSteppeV21: no card ${id}`);
    for (const [path, line] of Object.entries(fields)) {
      const [home, key] = path.split('.');
      if (typeof card[home]?.[key] !== 'string') throw new Error(`savedBeforeSteppeV21: no ${path} on ${id}`);
      card[home][key] = line;
    }
  }
  for (const { id, from, to, lines } of TIES) {
    const tie = (t.relationships || []).find((/** @type {any} */ r) => r.id === id && r.from === from && r.to === to);
    if (!tie) throw new Error(`savedBeforeSteppeV21: no tie ${id}`);
    Object.assign(tie, lines);
  }
  return t;
}
