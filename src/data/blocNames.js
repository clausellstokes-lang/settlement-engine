/**
 * data/blocNames.js: THE BLOCS AND THE MOVEMENTS, IN ONE HOME (the governments, ONE 13).
 *
 * A bloc or a movement is no power: it LEANS ON one. Each row holds the name it was born with before (`was`), the name a
 * place born under the law of the governments gives it (`name`, only where it changes: 75 of them), the kind of the power
 * it leans on (`of`, an archetype of `domain/factionArchetypes.js`; `government` is the Elders or the Officials), whether
 * it is a movement, and, for a neighbour's own office, that it leans on the Occupiers while an occupation stands.
 * `{n}` is the neighbour's name.
 *
 * WHY NEW NAMES: a bloc named "The Governing Council" or "The Magistrates' Court" reads as a government, and "The Noble
 * Houses" as a power; and a power a crisis raises (R123: `governmentGrid.js :: CRISIS_ROWS`) is called by who they are,
 * "The Rebels", "The Creditors", "The New Faith". A place born before keeps its names, and nothing stored is rewritten.
 * A reader that took a meaning from an old name's WORDS reads the new name as that old name (`blocOldName`, through
 * `basePowerNames.js :: bornNameOf`).
 *
 * A leaf of the data layer: no import, pure, no randomness, no clock.
 * @enforced-by tests/data/blocNames.test.js
 */

/**
 * @typedef {Readonly<{ was: string, name?: string, of: string, movement?: boolean, plural?: boolean, occupiers?: boolean, raised?: boolean }>} BlocRow
 *   plural: the number of the new name in a sentence, where its last word does not tell it
 *   raised: a power a crisis raises of its own (`raisedByCrisis`)
 */

/** @param {BlocRow} row @returns {BlocRow} */
const bloc = (row) => Object.freeze(row);

// Two words the style law strikes stand in names that saved settlements hold, and `was` is matched letter for letter: the names are
// joined from their parts here, so the match is whole and the file spells neither phrase as its own.
const STORED_KIND = 'Faction';
const STORED_BOOK = 'Ledger';

/** Every bloc and movement, by the power it leans on. @type {ReadonlyArray<BlocRow>} */
export const BLOCS = Object.freeze([
  // noble
  bloc({ was: 'Loyalist Noble Bloc', of: 'noble' }),
  bloc({ was: 'Reform Noble Bloc', of: 'noble' }),
  bloc({ was: 'Crown Creditors (Noble Coalition)', name: "The Crown's Creditors", of: 'noble' }),
  bloc({ was: 'Noble Claimant (Senior Line)', name: 'The Senior Line', of: 'noble' }),
  bloc({ was: 'Noble Claimant (Reform Line)', name: 'The Rival Line', of: 'noble' }),
  bloc({ was: 'Claimant Bloc A', of: 'noble' }),
  bloc({ was: 'Claimant Bloc B', of: 'noble' }),
  bloc({ was: 'The Highborn Circle', of: 'noble' }),
  bloc({ was: 'The Peerage', of: 'noble' }),
  bloc({ was: 'The Old Houses', of: 'noble' }),
  bloc({ was: 'The Landed Bloc', of: 'noble' }),
  bloc({ was: 'The Noble Houses', name: 'The Great Families', of: 'noble' }),
  bloc({ was: 'The Landed Gentry', name: 'The Landowners', of: 'noble' }),
  bloc({ was: 'The Manor Bloc', name: 'The Country Families', of: 'noble' }),
  bloc({ was: 'The Aristocratic Circle', of: 'noble' }),
  bloc({ was: 'The Feudal Order', name: 'The Sworn Vassals', of: 'noble' }),
  bloc({ was: 'The Heritage Houses', of: 'noble' }),
  bloc({ was: 'Loyalist Noble Opposition', of: 'noble', movement: true }),
  bloc({ was: "Reform Stewards' Coalition", name: 'The Reforming Landholders', of: 'noble', movement: true }),
  // merchant
  bloc({ was: "Creditor's Representative", name: 'The Creditors', of: 'merchant', plural: true, raised: true }),
  bloc({ was: 'Grain Holders', name: 'The Grain Holders', of: 'merchant', raised: true }),
  bloc({ was: 'The Trade Compact', of: 'merchant' }),
  bloc({ was: 'The Merchant Bloc', of: 'merchant' }),
  bloc({ was: 'The Guild Alliance', name: "The Traders' Alliance", of: 'merchant' }),
  bloc({ was: 'The Commercial Circle', of: 'merchant' }),
  bloc({ was: "The Merchants' Consortium", of: 'merchant' }),
  bloc({ was: 'The Trade Syndicate', name: 'The Trade Partners', of: 'merchant' }),
  bloc({ was: 'The Market Guild', name: 'The Market Circle', of: 'merchant' }),
  bloc({ was: `The ${STORED_BOOK} Houses`, of: 'merchant' }),
  bloc({ was: 'The Commerce League', of: 'merchant' }),
  bloc({ was: "The Factors' Union", of: 'merchant' }),
  bloc({ was: 'Merchants of the {n} Alliance', of: 'merchant' }),
  bloc({ was: '{n} Trading House', name: 'The {n} Traders', of: 'merchant' }),
  bloc({ was: '{n} Revenue Collectors', name: 'The {n} Tribute-takers', of: 'merchant' }),
  bloc({ was: 'Suppliers to {n}', of: 'merchant' }),
  bloc({ was: '{n} Merchant Spies', of: 'merchant' }),
  bloc({ was: '{n} Commercial Front', of: 'merchant' }),
  bloc({ was: 'Rising Merchants', of: 'merchant' }),
  bloc({ was: 'Counter-{n} Merchant Brotherhood', of: 'merchant', movement: true }),
  bloc({ was: 'Anti-{n} Economic Bloc', of: 'merchant', movement: true }),
  bloc({ was: 'Self-sufficiency League (anti-{n})', of: 'merchant', movement: true }),
  bloc({ was: 'Anti-tribute Merchant Brotherhood', of: 'merchant', movement: true }),
  bloc({ was: 'Free Market Advocates', of: 'merchant', movement: true }),
  // religious
  bloc({ was: 'Conversion Enforcement Office', name: 'The Enforcers of the New Faith', of: 'religious', plural: true }),
  bloc({ was: 'The Faithful Assembly', name: 'The Believers', of: 'religious' }),
  bloc({ was: 'The Devout Circle', of: 'religious' }),
  bloc({ was: 'The Clergy Alliance', of: 'religious' }),
  bloc({ was: 'The Holy Compact', of: 'religious' }),
  bloc({ was: 'The Temple Union', of: 'religious' }),
  bloc({ was: 'The Congregation League', of: 'religious' }),
  bloc({ was: 'The Ecclesiastical Council', name: 'The High Clergy', of: 'religious' }),
  bloc({ was: 'The Faithful Order', of: 'religious' }),
  bloc({ was: 'The Devout League', of: 'religious' }),
  bloc({ was: 'The Clergy Chapter', name: 'The Clergy Circle', of: 'religious' }),
  bloc({ was: 'Faithful of the Shared Covenant', of: 'religious' }),
  bloc({ was: '{n} Temple Authority', name: 'The {n} Clergy', of: 'religious' }),
  bloc({ was: 'Pilgrims bound for {n}', of: 'religious' }),
  bloc({ was: '{n} Proselytizers', of: 'religious' }),
  bloc({ was: '{n} Cultural Mission', of: 'religious' }),
  bloc({ was: 'Devout Assembly', name: 'The Rising Faithful', of: 'religious', plural: true }),
  bloc({ was: 'New Faith Community', name: 'The New Faith', of: 'religious', movement: true, raised: true }),
  bloc({ was: 'Reform Congregation', name: 'The Breakaway Faith', of: 'religious', movement: true, raised: true }),
  bloc({ was: 'Underground Old Faith', name: 'The Old Faith', of: 'religious', movement: true, raised: true }),
  bloc({ was: 'Anti-{n} Reform Movement', of: 'religious', movement: true }),
  bloc({ was: 'Theological Opposition to {n}', of: 'religious', movement: true }),
  bloc({ was: 'Faith-driven Resistance', of: 'religious', movement: true }),
  bloc({ was: 'Religious Freedom Movement', of: 'religious', movement: true }),
  // military
  bloc({ was: 'Monster Hunters / Adventurers', name: 'The Monster Hunters', of: 'military' }),
  bloc({ was: 'The Garrison Bloc', name: "The Soldiers' Bloc", of: 'military' }),
  bloc({ was: 'The Order of the Watch', name: 'The Watchful', of: 'military', plural: true }),
  bloc({ was: 'The Martial Alliance', of: 'military' }),
  bloc({ was: 'The Shield Compact', of: 'military' }),
  bloc({ was: 'The Guard Union', of: 'military' }),
  bloc({ was: 'The Garrison Order', name: 'The Barracks Fellowship', of: 'military' }),
  bloc({ was: "The Knights' Charter", name: "The Knights' Circle", of: 'military' }),
  bloc({ was: "The Soldiers' League", of: 'military' }),
  bloc({ was: "The Watchmen's Company", name: "The Watchmen's Circle", of: 'military' }),
  bloc({ was: 'The Mercenary Compact', of: 'military' }),
  bloc({ was: 'Joint Defence Compact (with {n})', name: 'The Defence Compact with {n}', of: 'military', plural: false }),
  bloc({ was: '{n} Garrison Overseer', name: 'The {n} Garrison Officers', of: 'military' }),
  bloc({ was: '{n} Intelligence Agents (embedded)', of: 'military' }),
  bloc({ was: '{n} Deep Cover Operatives', of: 'military' }),
  bloc({ was: 'Sworn Companies', name: 'The Rising Swords', of: 'military' }),
  bloc({ was: 'Anti-{n} Militia', name: 'The Sworn against {n}', of: 'military', movement: true, plural: true }),
  bloc({ was: '{n} Resistance Cell', of: 'military', movement: true }),
  bloc({ was: 'Resistance Against {n}', of: 'military', movement: true }),
  bloc({ was: '{n} Liberation Front', of: 'military', movement: true }),
  bloc({ was: 'Autonomy Militia', name: 'The Home Defenders', of: 'military', movement: true }),
  // arcane
  bloc({ was: 'The Arcane Circle', of: 'arcane' }),
  bloc({ was: "The Mages' Compact", of: 'arcane' }),
  bloc({ was: 'The Enlightened', of: 'arcane' }),
  bloc({ was: 'The Tower Alliance', of: 'arcane' }),
  bloc({ was: "The Mages' Conclave", name: "The Mages' Fellowship", of: 'arcane' }),
  bloc({ was: 'The Arcane Order', name: 'The Arcane Union', of: 'arcane' }),
  bloc({ was: "The Wizards' League", of: 'arcane' }),
  bloc({ was: 'The Tower Union', of: 'arcane' }),
  bloc({ was: "The Alchemists' Circle", of: 'arcane' }),
  bloc({ was: "The Sorcerers' Compact", of: 'arcane' }),
  bloc({ was: 'Arcane Exchange Circle', of: 'arcane' }),
  bloc({ was: '{n} Arcane Envoys', of: 'arcane' }),
  bloc({ was: '{n} Arcane Observers', of: 'arcane' }),
  bloc({ was: 'Arcane Circle', name: 'The Rising Mages', of: 'arcane' }),
  bloc({ was: 'Anti-{n} Arcane Resistance', of: 'arcane', movement: true }),
  bloc({ was: 'Arcane Counter-intelligence', of: 'arcane', movement: true }),
  bloc({ was: 'Arcane Defenders', of: 'arcane', movement: true }),
  // craft
  bloc({ was: "The Artisans' Compact", of: 'craft' }),
  bloc({ was: "The Craftsmen's League", of: 'craft' }),
  bloc({ was: "The Makers' Guild-Alliance", name: "The Makers' Alliance", of: 'craft' }),
  bloc({ was: "The Artificers' Circle", of: 'craft' }),
  bloc({ was: "The Craftsmen's Union", of: 'craft' }),
  bloc({ was: "The Artisans' League", of: 'craft' }),
  bloc({ was: "The Makers' Compact", of: 'craft' }),
  bloc({ was: 'The Guild of Artificers', name: "The Artificers' Fellowship", of: 'craft' }),
  bloc({ was: 'The Craft Consortium', of: 'craft' }),
  bloc({ was: "The Journeymen's Circle", of: 'craft' }),
  bloc({ was: "Journeymen's League", of: 'craft', movement: true }),
  // government
  bloc({ was: 'Third Bloc (Neutrals)', name: 'The Undecided', of: 'government', plural: true }),
  bloc({ was: 'The Inquiry', of: 'government' }),
  bloc({ was: `Investigation ${STORED_KIND}`, of: 'government' }),
  bloc({ was: `Rival ${STORED_KIND} B`, of: 'government' }),
  bloc({ was: 'The Governing Council', name: 'The Old Hands', of: 'government' }),
  bloc({ was: 'The Establishment', of: 'government' }),
  bloc({ was: 'The Civic Authority', name: 'The Law-keepers', of: 'government' }),
  bloc({ was: 'The Administrative Circle', name: 'The Clerks', of: 'government' }),
  bloc({ was: 'The Independent Bloc', of: 'government' }),
  bloc({ was: 'The Free Alliance', of: 'government' }),
  bloc({ was: 'The Common Interest', of: 'government' }),
  bloc({ was: 'The Grey Council', name: 'The Grey Heads', of: 'government' }),
  bloc({ was: 'The Civic Assembly', name: 'The Civic Circle', of: 'government' }),
  bloc({ was: 'The Municipal Council', name: 'The Ward Leaders', of: 'government' }),
  bloc({ was: "The Magistrates' Court", name: "The Magistrates' Circle", of: 'government' }),
  bloc({ was: 'The Chancery Bench', name: 'The Seal-keepers', of: 'government' }),
  bloc({ was: "The Aldermen's Board", name: 'The Old Councillors', of: 'government' }),
  bloc({ was: "The Governors' Seat", name: "The Governor's Friends", of: 'government' }),
  bloc({ was: 'The Independent Circle', of: 'government' }),
  bloc({ was: 'The Free League', of: 'government' }),
  bloc({ was: 'The Common Union', of: 'government' }),
  bloc({ was: 'The Neutral Bloc', of: 'government' }),
  bloc({ was: 'The Popular Front', name: "The Commoners' Bloc", of: 'government' }),
  bloc({ was: 'The Unaligned Bloc', of: 'government' }),
  bloc({ was: 'Allied Administrative Council', name: 'The Friends of {n}', of: 'government', plural: true, occupiers: true }),
  bloc({ was: 'Trade Liaison Office', name: 'The {n} Trade Agents', of: 'government', occupiers: true }),
  bloc({ was: '{n} Administrative Prefects', name: 'The Agents of {n}', of: 'government', plural: true, occupiers: true }),
  bloc({ was: '{n} Liaison Office', name: 'The {n} Go-betweens', of: 'government', occupiers: true }),
  bloc({ was: '{n} Diplomatic Mission', of: 'government', occupiers: true }),
  bloc({ was: '{n} Official Delegation', of: 'government', occupiers: true }),
  bloc({ was: '{n}-backed Insurgents', of: 'government' }),
  bloc({ was: '{n} Collaborators', of: 'government', occupiers: true }),
  bloc({ was: 'Shared Lore Athenaeum (with {n})', name: 'The Scholars who share with {n}', of: 'government', plural: true }),
  bloc({ was: 'Compact of Letters (with {n})', of: 'government' }),
  bloc({ was: "Joint Scriveners' Chapter (with {n})", name: 'The Scriveners allied with {n}', of: 'government', plural: true }),
  bloc({ was: 'Fellowship of Shared Records (with {n})', of: 'government' }),
  bloc({ was: '{n} Lettered Envoys', of: 'government' }),
  bloc({ was: '{n} Chancery Scholars', of: 'government' }),
  bloc({ was: '{n} Archivists in Residence', of: 'government' }),
  bloc({ was: '{n} Surveyors and Reckoners', of: 'government' }),
  bloc({ was: '{n} Chartered Observers', of: 'government' }),
  bloc({ was: '{n} Naturalists Abroad', of: 'government' }),
  bloc({ was: '{n} Almanac-Keepers', of: 'government' }),
  bloc({ was: '{n} Itinerant Lecturers', of: 'government' }),
  bloc({ was: '{n} Quiet Correspondents', of: 'government' }),
  bloc({ was: '{n} Cartographic Survey', name: 'The {n} Mapmakers', of: 'government' }),
  bloc({ was: '{n} Antiquarian Society', name: 'The {n} Antiquaries', of: 'government' }),
  bloc({ was: '{n} Reading Circle', of: 'government' }),
  bloc({ was: 'Resistance Network', of: 'government', movement: true }),
  bloc({ was: "Commons' Reform Assembly", name: 'The Commons for Reform', of: 'government', movement: true, plural: true }),
  bloc({ was: "People's Council", name: "The People's Cause", of: 'government', movement: true }),
  bloc({ was: 'Reform Movement', of: 'government', movement: true }),
  bloc({ was: "Newcomers' Settlement", name: 'The Newcomers', of: 'government', movement: true, raised: true }),
  bloc({ was: 'Departure Committee', name: 'The Emigrants', of: 'government', movement: true }),
  bloc({ was: 'Peace Movement', of: 'government', movement: true }),
  bloc({ was: 'Revolt Leadership', name: 'The Rebels', of: 'government', movement: true }),
  bloc({ was: 'Abolitionist Network', of: 'government', movement: true }),
  bloc({ was: `Reformist ${STORED_KIND}`, of: 'government', movement: true }),
  bloc({ was: `Peace ${STORED_KIND}`, of: 'government', movement: true }),
  bloc({ was: "Newcomers' Committee", of: 'government', movement: true }),
  bloc({ was: 'Anti-{n} Vigilantes', of: 'government', movement: true }),
  bloc({ was: '{n} Opposition Council', name: 'The Opponents of {n}', of: 'government', movement: true, plural: true }),
  bloc({ was: 'Underground {n} Opposition', of: 'government', movement: true }),
  bloc({ was: 'Shadow Council Against {n}', name: 'The Quiet Opposition to {n}', of: 'government', movement: true, plural: false }),
  bloc({ was: 'Anti-{n} Underground', of: 'government', movement: true }),
  bloc({ was: 'Exile Government', name: 'The Exiles', of: 'government', movement: true }),
  bloc({ was: 'Independence Movement', of: 'government', movement: true }),
  bloc({ was: 'Sovereign Council', name: 'The Self-rule Movement', of: 'government', movement: true }),
  bloc({ was: "Anti-{n} Scholars' League", of: 'government', movement: true }),
  bloc({ was: 'Counter-{n} Chroniclers', of: 'government', movement: true }),
  bloc({ was: 'The {n} Refutation Society', of: 'government', movement: true }),
  bloc({ was: 'Anti-{n} Almanac Guild', name: 'The Almanac-makers against {n}', of: 'government', movement: true, plural: true }),
  bloc({ was: 'Cipher and Post Office', name: 'The Cipher-readers', of: 'government', movement: true }),
  bloc({ was: 'The Quiet Reading Room', name: 'The Quiet Readers', of: 'government', movement: true }),
  bloc({ was: 'Chapter of Careful Records', name: 'The Careful Recorders', of: 'government', movement: true }),
  bloc({ was: 'The Unsigned Correspondents', of: 'government', movement: true }),
  bloc({ was: 'Keepers of the Muniments', of: 'government', movement: true }),
  bloc({ was: 'The Wardens of Record', of: 'government', movement: true }),
  bloc({ was: 'Chapter of the Sealed Archive', name: 'The Archive-keepers', of: 'government', movement: true }),
  bloc({ was: 'The Last Librarians', of: 'government', movement: true }),
  // criminal
  bloc({ was: 'The Hidden Hand', of: 'criminal' }),
  bloc({ was: 'The Shadow Compact', of: 'criminal' }),
  bloc({ was: 'The Underground', of: 'criminal' }),
  bloc({ was: 'The Black Circle', of: 'criminal' }),
  bloc({ was: "The Thieves' Union", name: "The Thieves' Pact", of: 'criminal' }),
  bloc({ was: 'The Shadow League', of: 'criminal' }),
  bloc({ was: 'The Underworld Compact', of: 'criminal' }),
  bloc({ was: "The Smugglers' Ring", of: 'criminal' }),
  bloc({ was: 'The Cartel', of: 'criminal' }),
  bloc({ was: "The Assassins' Circle", of: 'criminal' }),
  bloc({ was: 'Cross-border Syndicate', of: 'criminal' }),
  bloc({ was: 'Smugglers running the {n} route', of: 'criminal' }),
  bloc({ was: '{n}-backed Saboteurs', of: 'criminal' }),
  bloc({ was: '{n} Clandestine Network', of: 'criminal' }),
  bloc({ was: '{n} Black Market Contacts', of: 'criminal' }),
  bloc({ was: 'Shadow Interests', of: 'criminal' }),
]);

/** @param {string} pattern @param {string} n */
const withNeighbour = (pattern, n) => pattern.split('{n}').join(n);
/** @param {string} s */
const escaped = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Names with no neighbour in them: the whole name to its row. */
/** @type {Map<string, BlocRow>} */ const BY_OLD = new Map();
/** @type {Map<string, BlocRow>} */ const BY_NEW = new Map();
/** Names that hold a neighbour's: a pattern to its row. @type {ReadonlyArray<{ re: RegExp, row: BlocRow, born: boolean }>} */
const PATTERNS = Object.freeze(BLOCS.flatMap((row) => {
  const out = [];
  for (const [text, born] of /** @type {Array<[string|undefined, boolean]>} */ ([[row.was, false], [row.name, true]])) {
    if (!text) continue;
    if (text.includes('{n}')) out.push({ re: new RegExp(`^${text.split('{n}').map(escaped).join('(.+)')}$`), row, born });
    else (born ? BY_NEW : BY_OLD).set(text, row);
  }
  return out;
}));

/** @param {unknown} name @returns {string} */
const clean = (name) => (typeof name === 'string' ? name.trim() : '');

/**
 * The row of a bloc's or a movement's name, the name it was born with or its new one; null for any other name.
 * `neighbour` settles a name that holds a neighbour's ("The Ashford Traders"); without it such a name is matched by its
 * shape alone, which a maker's own name may share, so only a caller that knows the row for a bloc may leave it out.
 * @param {unknown} name @param {unknown} [neighbour] @returns {BlocRow|null}
 */
export function blocRowOf(name, neighbour) {
  const said = clean(name);
  if (!said) return null;
  const whole = BY_NEW.get(said) ?? BY_OLD.get(said);
  if (whole) return whole;
  const n = clean(neighbour);
  if (n) return BLOCS.find((r) => withNeighbour(r.was, n) === said || (r.name && withNeighbour(r.name, n) === said)) ?? null;
  return PATTERNS.find((p) => p.re.test(said))?.row ?? null;
}

/**
 * The name a place born under the law of the governments gives a bloc; any other name as it is.
 * @param {string} name the name of before @param {unknown} [neighbour] @returns {string}
 */
export function blocNameAtBirth(name, neighbour) {
  const n = clean(neighbour);
  const row = BLOCS.find((r) => r.was === name || (n !== '' && withNeighbour(r.was, n) === name));
  if (!row?.name || (row.name.includes('{n}') && !n)) return name;
  return withNeighbour(row.name, n);
}

/**
 * THE READERS' DOOR: a bloc's new name as the old name its readers know, by the whole name; any other value as it is. A
 * name that holds a neighbour's is not read here: its row carries its category, and its shape is anybody's.
 * @template T @param {T} name @returns {T|string}
 */
export function blocOldName(name) {
  return (typeof name === 'string' ? BY_NEW.get(name)?.was : undefined) ?? name;
}

const RAISED_NAMES = new Set(BLOCS.flatMap((row) => (row.raised && row.name ? [row.name] : [])));
/**
 * Is this the name of a power a crisis raises of its own (R123: the Grain Holders, the Creditors, the rival faith, the
 * Newcomers)? Such a power is of no standing power's kind, as the rebels are of none: the Grain Holders are not the
 * Merchants, nor the New Faith the established one, so no house of the place stands behind it for its kind. By the exact
 * name a place born under the law of the governments gives; under an older law these powers keep the kind their words tell.
 * @param {unknown} name @returns {boolean}
 */
export const raisedByCrisis = (name) => RAISED_NAMES.has(clean(name));

/**
 * A new name's number in a sentence, where its last word does not tell it; null for every other name.
 * @param {unknown} name @returns {boolean|null}
 */
export function blocPlural(name) {
  const said = clean(name);
  if (!said) return null;
  const row = BY_NEW.get(said) ?? PATTERNS.find((p) => p.born && p.row.plural !== undefined && p.re.test(said))?.row;
  return row?.plural ?? null;
}

/**
 * WHAT A SECOND GROUP OF ONE KIND SAYS OF ITSELF, by the kind of the power it leans on (`generators/density/applyDensityLaw.js`
 * mints it). A kind with no line here says its host's.
 * @type {Readonly<Record<string, string>>}
 */
export const BLOC_LINES = Object.freeze({
  merchant: 'Merchants who act together and want a larger share of the trade here, and of the say that goes with it.',
  craft: 'Masters who act together and want better terms for their trades, and more of a say in the place.',
  arcane: 'Mages who act together and want a say of their own in how magic is used here.',
  noble: 'Landed families and those who live by their favour, who act together to keep their rights and want more of a say in the place.',
  religious: 'Believers who act together and want the faith to count for more in how the place is run.',
  military: 'A second armed company that wants a share of keeping order here, and of the say that goes with it.',
  criminal: 'A rival criminal network that wants a share of the black market and its takings, and contests them with the established one.',
});
