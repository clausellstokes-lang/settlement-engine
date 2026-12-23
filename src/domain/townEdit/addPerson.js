/**
 * domain/townEdit/addPerson.js: ADD A PERSON to a saved town (TOWN PEOPLE 1, unit P1), a kind of the one door.
 *
 * THE CHANGE: `{ kind: 'add-person', role, institution, name? }`.
 *   - `role`: a face the simulator knows (a key of people/poolMap.js :: POOL_BY_TITLE, "the miller"), or the face of
 *     the chosen institution. `addablePersonRoles()` lists them.
 *   - `institution`: the name of an institution of this town, or null for none.
 *   - `name`: the maker's typed name, or absent for one the simulator draws from the town's culture. A typed name
 *     passes the site's civility guard (src/lib/civility.js :: checkCivility) here, before anything is stored.
 *
 * THE DOOR'S ADD IS BLANK (the twenty-third chair's ruling of 17:05 UTC on 2026-12-19, (PB), passed at 17:25 UTC): a person
 * the maker adds by hand starts with only what the maker gives. `apply` draws no trait of its own: no looks, no gender, no
 * temperament, flaw, goal, secret, presentation, hook, tie or allegiance. It writes the name (typed, or drawn from the town's
 * names when none is typed), the role and the title (the role), the role's category, the institution, and the memberships
 * and the rank with its importance band, all free of draws but the name. An institution's own face (houseAdd.js) is still
 * drawn whole, by `addDrawnPerson`, the birth below; the one speaker of a power a crisis raises is the forge's own mint of
 * its face (R123, houseCrisis.js), and joins the town as the drawn birth does (`joinsTheTown`).
 *
 * THE DRAWN BIRTH (`addDrawnPerson`), each step as the forge does it for a born face, on streams of the newcomer's own:
 *   1. THE ID (D2): `npc_added_<n>` from the counter the town's record keeps (`townEditCounters.person`), never used
 *      twice in that town; a person's id is never made again from a house's name.
 *   2. THE BODY: people/representatives.js's birth of one face (`generateSingleNPC`, the title's lines settled, the one
 *      hook, the holder's form of the title), reading the lines the town's people already hold (their tells, speech,
 *      hooks, goals and secrets) so that none is used twice. A drawn name another person carries is drawn again.
 *      2a. THE POLITICAL OVERLAY (narrativeGenerator.js :: buildPoliticalNarrative), the forge's first step of the
 *      cast's enrichment: a secret and, on a roll, a presentation, the rest of the town's held.
 *   3. THE MEMBERSHIPS: the institution's backing, as the forge lands a face's (people/castPowers.js); the ranks the
 *      town's people hold are not dealt again. A3: the newcomer takes the rank after the last where the forge ranks
 *      every member of a power (fewer than three, all ranked), and the importance band of its best rank.
 *   4. THE STANDING: the structural pass (npcStructure.js) over the town's people with the newcomer; only the
 *      newcomer's card is kept.
 *   5. THE TIE: people/ties.js :: drawTies with the newcomer alone as its source, every other person a target.
 *   6. THE GOAL: people/goals.js :: dealGoals with every other person kept, so only the newcomer is dealt.
 * THE STREAMS: the town's seed, forked `town-edit`, `person`, then the new id, then one label per step. None of the
 * town's own streams is drawn from.
 *
 * THE DELTA: the person added, the tie added, and the counter's change. No other person's card changes: the tie is
 * stored in the town's list of ties, not on the card at its other end.
 *
 * WHAT IT LEAVES (`left`): the newcomer, under `dealing_repeated`, where every one of the eight births repeated a "How
 * they deal" line another person prints (choice 14's bound (b), the chair, 23:58 UTC on 2026-12-18): the add stands;
 * and under `secret_repeated` where every birth's secret, once the merge rewrote it, is one another person holds.
 * A re-birth never draws again what the maker gave: the typed name, the role, the institution (bound (a)).
 *
 * THE MAKER'S ROLE ((PT)): `roleTyped: true` takes a role the simulator does not know as the maker's own words, under the
 * guard a typed name passes (`typedWords`, bound TYPED_BOUNDS.role); it draws nothing and the card has no category.
 *
 * REFUSALS: `unknown_role`, `unknown_institution`, `bad_words`, `words_too_long`, `words_refused` (a typed role), `name_refused` (the civility guard), `name_taken` (a typed name
 * another person of the town carries), `name_too_long` (detail: TYPED_NAME_MAX), `bad_name` (a line break, a control
 * character or one that does not show), `no_seed`.
 */
import { createPRNG } from '../../kernel/prng.js';
import { checkCivility } from '../../lib/civility.js';
import { faceOfInstitution, familyOfInstitution, isNoPowerInstitution } from '../../data/institutionalCatalog.js';
import { titleForHolder } from '../../data/holderTitleForms.js';
import { FACES_127 } from '../../data/officeHolderForms.js';
import { themeOfText } from '../hookThemes.js';
import { isHideableHouse, isVeiledPower } from '../people/cardVeil.js';
import { stressPowerRowOf } from '../people/stressPowerFaces.js';
import { dealDoubledNiches, houseOwnBacksOf } from '../dossier/powerSupport.js';
import { birthFactsOf } from '../facts/factsOf.js';
import { resolveGenerationContentProfile } from '../generationContentProfile.js';
import { generateCrimeLevel, generateSingleNPC, getStressHistory, mergeNPCLists } from '../../generators/npcGenerator.js';
import { settleMisfitSecrets, withoutMarketWords } from '../../generators/npc/factionLeaderSecret.js';
import { hasMarketInstitution } from '../facts/market.js';
import { genSettSummary } from '../../generators/narrativeGenerator.js';
import { random01 } from '../../generators/helpers.js';
import { factsOf } from '../facts/factsOf.js';
import { deriveTradeCommodity } from '../../generators/tradeCommodity.js';
import { resolveGenerationWorldLaw } from '../../generators/generationContext.js';
import { drawCardHooks, onStream } from '../../generators/people/representatives.js';
import { nameTakenInTown, townNamesOf } from '../../generators/people/nameMaker.js';
import { hookPoolFor, POOL_BY_TITLE, poolFor, settleTitleLines } from '../../generators/people/poolMap.js';
import { RANKS } from '../../generators/people/castPowers.js';
import { assignHandlers, criminalHousesOf, dealAllegiances } from '../people/allegiance.js';
import { RUNG_KEYS, rungBandsForTier } from '../density/densityRungs.js';
import { boundReflexives, heldCardLine } from '../../data/people/personMention.js';
import { enrichNPCsWithStructure } from '../../generators/npcStructure.js';
import { drawTies } from '../../generators/people/ties.js';
import { dealGoals, refuseWantsBesideSecrets } from '../../generators/people/goals.js';
import { dealRareSecrets } from '../../generators/people/rareSecrets.js';
import { dealingLinesOfTown } from '../../generators/people/dealingLinesOfTown.js';
import { FORMAT_CLASS, TYPED_NAME_MAX, typedBound, typedWords, drawPoolName } from './typedWords.js';
// the shared names, under this module's name as before (the pages and the cases import them from here)
export { FORMAT_CLASS, TYPED_NAME_MAX, TYPED_BOUNDS, typedBound, typedWords } from './typedWords.js';

/** @typedef {Record<string, unknown>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */

export const ADD_PERSON = 'add-person';
/** The prefix of an added person's id; the number after it comes from the town's counter. */
export const ADDED_PERSON_PREFIX = 'npc_added_';
/** The record's key that keeps the town editor's counters. */
export const COUNTERS_KEY = 'townEditCounters';
/** How many times a drawn name another person carries is drawn again before the change is refused. */
const NAME_TRIES = 8;
/** How often a card with a secret takes a way of dealing that the secret gives (`narrativeGenerator.js :: buildPoliticalNarrative`, as it rolls). */
const SECRET_SHOWS = 0.4;

/** The root of an added person's own streams: the town's seed, forked 'town-edit', 'person' and the new id (or the name of the power it is made for). @param {unknown} seed @param {string} id */
export const personStream = (seed, id) => createPRNG(String(seed)).fork('town-edit').fork('person').fork(id);
/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.map(rec) : []);
/** @param {unknown} v @returns {string} */
const text = (v) => (typeof v === 'string' ? v.trim() : '');

/** The faces the simulator knows, for the list a maker picks a role from. @returns {string[]} */
export function addablePersonRoles() {
  return Object.keys(POOL_BY_TITLE);
}

/**
 * The town-wide lines already taken, as the forge's registry holds them (npcGenerator.js :: generateSingleNPC): in the HELD form
 * (personMention.js :: heldCardLine), as a drawn line reads, so one stored as "himself" is not dealt a second time.
 * @param {Rec[]} people
 */
export function heldLinesOf(people) {
  const reg = { titles: new Set(), themes: new Set(), tells: new Set(), speech: new Set(), features: new Set(), goals: new Set(), secrets: new Set() };
  for (const p of people) {
    const personality = rec(p.personality);
    if (text(personality.tell)) reg.tells.add(heldCardLine(text(personality.tell)));
    if (text(personality.speech)) reg.speech.add(text(personality.speech));
    if (text(rec(p.physical).feature)) reg.features.add(text(rec(p.physical).feature));
    const secret = heldCardLine(text(rec(p.secret).what));
    if (secret) reg.secrets.add(secret);
    const goal = rec(p.goal);
    for (const g of [goal.short, goal.long]) if (text(g)) reg.goals.add(heldCardLine(text(g)));
    for (const hook of Array.isArray(p.plotHooks) ? p.plotHooks : []) {
      if (!text(hook)) continue;
      reg.titles.add(text(hook));
      const theme = themeOfText(text(hook));
      if (theme) reg.themes.add(theme);
    }
  }
  return reg;
}

/**
 * The next added person's id and the counter after it.
 * @param {Rec} settlement @param {Rec[]} people
 * @returns {{ id: string, next: number }}
 */
export function nextAddedPersonId(settlement, people) {
  const taken = new Set(people.map((p) => String(p.id)));
  const counter = Number(rec(settlement[COUNTERS_KEY]).person);
  let n = Number.isInteger(counter) && counter > 0 ? counter : 1;
  while (taken.has(`${ADDED_PERSON_PREFIX}${n}`)) n += 1;
  return { id: `${ADDED_PERSON_PREFIX}${n}`, next: n + 1 };
}

/**
 * THE DRAWN BIRTH: a whole person, as the forge births a face (an institution's own face, houseAdd.js).
 * @param {Rec} settlement @param {Rec} change
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: import('./delta.js').LeftLine[] } | { ok: false, code: string, detail?: number }}
 */
export function addDrawnPerson(settlement, change) {
  const seed = settlement._seed ?? settlement.id;
  if (seed == null || seed === '') return { ok: false, code: 'no_seed' };
  const people = list(settlement.npcs);
  const institutions = list(settlement.institutions);
  const tier = String(settlement.tier || 'town');
  const config = rec(settlement.config);
  const culture = String(config.culture || 'germanic');

  const houseName = change.institution == null ? null : String(change.institution);
  const house = houseName === null ? null : institutions.find((i) => String(i.name || '') === houseName) || null;
  if (houseName !== null && !house) return { ok: false, code: 'unknown_institution' };
  const role = text(change.role);
  const face = house ? faceOfInstitution(house) : null;
  if (!role || !(Object.hasOwn(POOL_BY_TITLE, role) || role === face)) return { ok: false, code: 'unknown_role' };

  const rawName = typeof change.name === 'string' ? change.name : '';
  // A4 (the chair, 21:32 UTC): a line break or a control character is refused; spaces trimmed and folded; 1 to 60
  // A4 held as worded (the chair, 21:56 UTC): 1 to 60 VISIBLE characters, so a character that does not show (the
  // format class: a zero width character, a direction mark) is refused too, alone or inside a name
  if ([...rawName].some((ch) => { const c = ch.codePointAt(0) ?? 0; return c < 0x20 || (c >= 0x7f && c <= 0x9f) || c === 0x2028 || c === 0x2029 || FORMAT_CLASS.test(ch); })) return { ok: false, code: 'bad_name' };
  const typed = rawName.trim().replace(/ {2,}/g, ' ');
  if ([...typed].length > TYPED_NAME_MAX) return { ok: false, code: 'name_too_long', detail: TYPED_NAME_MAX };
  if (typed && checkCivility(typed).blocked) return { ok: false, code: 'name_refused' };
  const names = new Set(people.map((p) => text(p.name)));
  if (typed && names.has(typed)) return { ok: false, code: 'name_taken' };

  const { id, next } = nextAddedPersonId(settlement, people);
  const stream = personStream(seed, id);

  // 2. THE BODY (representatives.js :: generateRepresentatives' `birth`, for one face)
  const family = house ? familyOfInstitution(house) : null;
  const pool = poolFor(role, family?.shelf ?? null);
  const powerStructure = rec(settlement.powerStructure);
  const economicState = rec(settlement.economicState);
  const worldLaw = resolveGenerationWorldLaw(null, config);
  const magicFunctions = typeof worldLaw?.magicFunctions === 'function' ? worldLaw.magicFunctions() : true;
  const category = pool.category === 'magic' && !magicFunctions ? 'other' : pool.category;
  const npcConfig = {
    ...config,
    _tradeCommodity: deriveTradeCommodity(economicState, { firstWordFallback: true }),
    _dominantFaction: rec(list(powerStructure.factions)[0]).faction || null,
    _government: powerStructure.government ?? null,
    _prosperity: economicState.prosperity || null,
  };
  // A2 (the chair, 21:02 UTC): the town's people's "How they deal" lines held, as the forge's reroll holds the kept
  // people's (regenerationPreservation.js :: keptDealingOf), so a titled face's line is none another person holds
  const dealingHeld = new Set(people.map((p) => heldCardLine(text(rec(p.presentation).behaviour))).filter(Boolean)); // the held form (personMention.js), as a drawn line reads
  // THE TOWN'S ONE RULE OF A TAKEN NAME (nameMaker.js :: nameTakenInTown): the whole name, or a one-word name beside the same
  // given name; the town's names are handed to the maker at the birth, as the forge hands them, and read again at the clash
  const town = townNamesOf(people);
  /** @returns {Rec} */
  const birth = (/** @type {number} */ attempt) => {
    const registry = heldLinesOf(people);
    const titleTown = { facts: birthFactsOf({ institutions, config, tier }, worldLaw), boundaries: resolveGenerationContentProfile(config).boundaries, held: registry.secrets };
    const card = rec(onStream(stream.fork(`face-${attempt}`), () => generateSingleNPC(
      pool.role, pool.titleKey, category, culture, tier, npcConfig, institutions, registry, worldLaw, { hook: false, title: role, heldDealing: new Set(dealingHeld), naming: { takenNames: town.takenNames, takenGivens: town.takenGivens, birth: settlement._seed } }, // the birth the forge hands (the record's seed): the newcomer is named by the town's own block
    )));
    settleTitleLines(card, role, /** @type {Parameters<typeof settleTitleLines>[2]} */ (/** @type {unknown} */ (titleTown)), dealingHeld); // 5c: the settle step holds the town's "How they deal" lines too
    card.id = id;
    card.title = role;
    card.role = role;
    card.institution = house
      ? { kind: 'house', key: houseName, family: family?.key ?? null, title: role, veiled: isHideableHouse(house) }
      : null;
    card.memberships = [];
    const hookPool = category !== pool.category ? hookPoolFor(role, null, { category }).pool : hookPoolFor(role, family?.shelf ?? null).pool;
    drawCardHooks([card], () => hookPool, stream.fork(`hooks-${attempt}`), npcConfig, registry, { worldLaw, institutions, tier });
    const held = titleForHolder(card.title, card.gender);
    if (held !== card.title) { card.title = held; if (!Object.hasOwn(FACES_127, role)) card.role = held; }
    return card;
  };
  // 2a. A1's REST, THE POLITICAL OVERLAY (narrativeGenerator.js :: buildPoliticalNarrative, the first step of the forge's
  // cast enrichment, before the memberships): a secret by generateCrimeLevel, the secrets of the rest of the town held,
  // then on a roll a presentation by getStressHistory, their "How they deal" lines held (a copy: the guard adds the line
  // it keeps); the newcomer's card alone written, on its own stream.
  // 2b. THE MERGE'S SECRET LINES (npcGenerator.js :: mergeNPCLists, the enrichment's next step): a secret naming a
  // thieves' guild the town lacks, or merchants where it holds no market, rewritten draw-free; the merge's one roll
  // writes nothing now, and is taken on the newcomer's own stream; the newcomer's secret alone is kept
  const heldSecrets = new Set(people.map((p) => heldCardLine(text(rec(p.secret).what))).filter(Boolean));
  const enrich = (/** @type {Rec} */ c, /** @type {number} */ attempt) => {
    const at = attempt ? `-${attempt}` : '';
    onStream(stream.fork(`overlay${at}`), () => {
      const summary = { ...genSettSummary(settlement), facts: () => factsOf(settlement) };
      const crimeLevel = generateCrimeLevel(c, people.length, summary, [...people, c], /** @type {null} */ (/** @type {unknown} */ (new Set(heldSecrets)))); // the writer's `held` is typed by its default (null); it reads a Set
      const secret = crimeLevel || c.secret;
      if (secret && random01(SECRET_SHOWS)) {
        const heldLines = new Set(people.map((p) => text(rec(p.presentation).behaviour)).filter(Boolean));
        const stressVariant = getStressHistory(secret, /** @type {null} */ (/** @type {unknown} */ (heldLines)));
        if (stressVariant) c.presentation = stressVariant;
      }
      if (crimeLevel) c.secret = crimeLevel;
    });
    const merged = rec(onStream(stream.fork(`merge${at}`), () => list(mergeNPCLists([{ ...c }], list(rec(settlement.powerStructure).factions), institutions, tier, config))[0]));
    if (merged.secret !== undefined) c.secret = merged.secret;
    return c;
  };
  // a drawn name another person carries, a "How they deal" line another person prints (a title row's twin words,
  // which the first draw's hold does not see), or a secret another person holds once the merge has rewritten it, is born
  // again on the next stream; a name still taken after the last try is refused, a line or a secret still held is kept
  // (its pool is spent, as the forge repeats a line only then)
  const drawnTaken = (/** @type {Rec} */ c) => names.has(text(c.name)) || nameTakenInTown(text(c.name), town.takenNames, town.takenGivens);
  const clash = (/** @type {Rec} */ c) => (!typed && drawnTaken(c)) || dealingHeld.has(heldCardLine(text(rec(c.presentation).behaviour))) || heldSecrets.has(text(rec(c.secret).what));
  let card = enrich(birth(0), 0);
  for (let attempt = 1; clash(card) && attempt < NAME_TRIES; attempt += 1) card = enrich(birth(attempt), attempt);
  if (!typed && drawnTaken(card)) return { ok: false, code: 'name_taken' };
  if (typed) card.name = typed;
  // choice 14's bound (b) (the chair, 23:58 UTC): a line still held after the last try stands, and is listed
  const repeated = dealingHeld.has(heldCardLine(text(rec(card.presentation).behaviour)));
  // the same bound for a secret the merge's rewrite makes one another person holds: it stands, and is listed
  const secretRepeated = heldSecrets.has(text(rec(card.secret).what));

  // 3. THE MEMBERSHIPS (castPowers.js :: landMemberships, one face, rank not dealt)
  if (house && !isNoPowerInstitution(house)) {
    const factions = list(powerStructure.factions);
    const powers = new Set(factions.map((f) => String(f.faction || '')));
    // the veil bit of each power, as the forge stamps it (castPowers.js :: landMemberships)
    const veiled = new Set(factions.filter((f) => isVeiledPower(f) || rec(stressPowerRowOf(settlement, f)).veiled === true).map((f) => String(f.faction || '')));
    const backs = list(dealDoubledNiches(settlement, houseOwnBacksOf(settlement)).get(String(houseName)) || []);
    card.memberships = backs
      .filter((b) => Number(b.share) > 0 && powers.has(String(b.faction)))
      .map((b) => ({ power: b.faction, rank: null, share: Math.round(Number(b.share) * 10000) / 10000, veiled: veiled.has(String(b.faction)) }));
  }

  const { ties, left } = joinsTheTown(settlement, card, stream);
  settlement[COUNTERS_KEY] = { ...rec(settlement[COUNTERS_KEY]), person: next };
  /** @type {DeltaLine[]} */
  const delta = [{ op: 'add', thing: { kind: 'person', id }, cause: 'added' }];
  for (const tie of ties) delta.push({ op: 'add', thing: { kind: 'tie', id: String(tie.id) }, cause: 'tie_of_added' });
  delta.push({ op: 'change', thing: { kind: 'part', name: COUNTERS_KEY }, cause: 'counter' });
  if (repeated) left.push({ thing: { kind: 'person', id }, cause: 'dealing_repeated' });
  if (secretRepeated) left.push({ thing: { kind: 'person', id }, cause: 'secret_repeated' });
  return { ok: true, settlement, delta, left };
}

/**
 * A DRAWN PERSON JOINS THE TOWN, its memberships landed and its rank not dealt: the misfit secret, the hidden allegiance, the rank
 * after the last, the standing, the tie, the goal and the forge's last passes. The town's people and ties are written with the
 * newcomer's in them; no other person's card changes.
 * @param {Rec} settlement @param {Rec} card the newcomer @param {ReturnType<typeof personStream>} stream the newcomer's own
 * @returns {{ ties: Rec[], left: import('./delta.js').LeftLine[] }}
 */
export function joinsTheTown(settlement, card, stream) {
  const seed = settlement._seed ?? settlement.id;
  const people = list(settlement.npcs);
  const institutions = list(settlement.institutions);
  const tier = String(settlement.tier || 'town');
  const config = rec(settlement.config);
  const powerStructure = rec(settlement.powerStructure);
  const worldLaw = resolveGenerationWorldLaw(null, config);
  const id = String(card.id);

  // 3-. THE MISFIT SECRET (npc/factionLeaderSecret.js :: settleMisfitSecrets, the enrichment's draw-free pass right after
  // the memberships land): a secret its holder is not admitted to takes the next admitted line no card of the town
  // holds, a town with no market carried; the others handed as copies, so only the newcomer's card can move
  settleMisfitSecrets([...people.map((p) => ({ ...p })), card], { carry: hasMarketInstitution(institutions) ? undefined : withoutMarketWords });

  // 3a. A1, THE HIDDEN ALLEGIANCE (allegiance.js :: dealAllegiances, the forge's A2, after the memberships and before the
  // ranks): the newcomer alone rolls, on its own stream; the town's criminal faces stand beside it, as the roll needs
  // them, and are never dealt (a criminal face is no agent)
  const crimHouseNames = new Set(criminalHousesOf(settlement).map((h) => String(rec(h).name || '')));
  const crimFaces = people.filter((p) => rec(p.institution).kind === 'house' && crimHouseNames.has(String(rec(p.institution).key || '')));
  dealAllegiances(settlement, [card, ...crimFaces], /** @type {import('../people/allegiance.js').DealStream} */ (/** @type {unknown} */ (stream.fork('allegiance'))));

  // 3b. A3 (the chair, 21:02 UTC on 2026-12-18): THE RANK AFTER THE LAST where the forge ranks every member of the power
  // (castPowers.js :: rankPowers ranks three a power: a power whose members all hold a rank and number fewer than three
  // takes the newcomer next; a power with no member left takes it first, so the seat is held again); every other power
  // leaves it unranked. Then the importance band of its best rank, by rankPowers' own rule (draw-free)
  for (const m of list(card.memberships)) {
    const ranks = people.flatMap((p) => list(p.memberships).filter((x) => x.power === m.power).map((x) => x.rank));
    if (ranks.length < RANKS && ranks.every((r) => Number.isInteger(r))) m.rank = ranks.length ? Math.max(...ranks.map(Number)) + 1 : 1;
  }
  const best = list(card.memberships).reduce((acc, m) => (Number.isInteger(m.rank) && (acc === null || Number(m.rank) < acc) ? Number(m.rank) : acc), /** @type {number|null} */ (null));
  card.importance = best === null ? 'minor' : rungBandsForTier(tier)[/** @type {'head' | 'middle' | 'lowest'} */ (RUNG_KEYS[best - 1])];

  // 3c. A1: the newcomer's handler by the allegiance's own rule (assignHandlers, the forge's A4, after the ranks), every
  // other person's allegiance put back as it was (the rule re-deals any allegiance whose handler is unset; copies, since
  // it writes in place)
  /** @type {import('./delta.js').LeftLine[]} */
  const left = [];
  if (card.allegiance) {
    const kept = new Map(people.map((p) => [String(p.id), p.allegiance === undefined ? undefined : structuredClone(p.allegiance)]));
    assignHandlers([...people, card], settlement);
    for (const p of people) {
      const was = kept.get(String(p.id));
      if (was === undefined) delete p.allegiance; else p.allegiance = was;
    }
    if (card.allegiance && !text(rec(card.allegiance).handler)) left.push({ thing: { kind: 'person', id }, cause: 'handler_none' });
  }

  // 4. THE STANDING (npcStructure.js), only the newcomer's card kept
  const standing = list(enrichNPCsWithStructure([...people, card], settlement)).find((c) => c.id === id) || card;
  card = standing;

  // 5. THE TIE, the newcomer its one source
  const cast = [...people, card];
  const ties = list(drawTies(cast, { config, institutions: liveInstitutions({ institutions }), tier, government: powerStructure.government ?? null, ruler: seatedRulerOf(powerStructure), seated: powerStructure }, stream.fork('ties'), { sources: new Set([id]) })); // T9: the standing houses alone
  const relationships = [...list(settlement.relationships), ...ties];

  // 6. THE GOAL, every other person kept
  const kept = new Set(people.map((p) => String(p.id)));
  const goaled = list(dealGoals(settlement, cast, relationships, stream.fork('goals'), { keep: kept }));
  const dealt = goaled.find((c) => c.id === id);
  if (dealt) card = dealt;

  // 7. A1, THE FORGE'S PASSES AFTER THE GOALS, every other person kept (generateSettlementPipeline.js, the regeneration's
  // tail): the very rare secret (people/rareSecrets.js :: dealRareSecrets, a family the town has not filled), a want its
  // secret refuses (goals.js :: refuseWantsBesideSecrets), the reflexives bound (personMention.js :: boundReflexives), and
  // the town's pass of the "How they deal" pairs (people/dealingLinesOfTown.js); keyed on the town's seed and the card's id
  const after = [...people, card];
  const rare = list(dealRareSecrets(settlement, after, relationships, { seed: String(seed), keep: kept, worldLaw }));
  const refused = list(refuseWantsBesideSecrets(settlement, rare, relationships, { keep: kept, receiptsOf: goaled }));
  const bound = refused.map((c) => (c.id === id ? rec(boundReflexives(c)) : c));
  const paired = list(dealingLinesOfTown(bound, String(seed), { keep: kept }));
  card = paired.find((c) => c.id === id) || card;

  settlement.npcs = [...people, card];
  settlement.relationships = relationships;
  return { ties, left };
}

/**
 * THE DOOR'S ADD, BLANK ((PB), above): the name, the role and its title and category, the institution, the memberships and
 * the rank, and nothing drawn but a name the maker did not type.
 * @param {Rec} settlement @param {Rec} change
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: import('./delta.js').LeftLine[] } | { ok: false, code: string, detail?: number }}
 */
function apply(settlement, change) {
  const seed = settlement._seed ?? settlement.id;
  if (seed == null || seed === '') return { ok: false, code: 'no_seed' };
  const people = list(settlement.npcs);
  const institutions = list(settlement.institutions);
  const tier = String(settlement.tier || 'town');
  const config = rec(settlement.config);

  const houseName = change.institution == null ? null : String(change.institution);
  const house = houseName === null ? null : institutions.find((i) => String(i.name || '') === houseName) || null;
  if (houseName !== null && !house) return { ok: false, code: 'unknown_institution' };
  const face = house ? faceOfInstitution(house) : null;
  let role = text(change.role);
  // (PT): a role in the maker's own words (`roleTyped`) draws nothing; a role the simulator knows stays its own, typed or picked
  const known = !!role && (Object.hasOwn(POOL_BY_TITLE, role) || role === face);
  const roleTyped = change.roleTyped === true && !known;
  if (roleTyped) {
    const words = typedWords(change.role, typedBound('role', addablePersonRoles()));
    if ('code' in words) return 'detail' in words ? { ok: false, code: words.code, detail: words.detail } : { ok: false, code: words.code };
    if (!words.words) return { ok: false, code: 'unknown_role' };
    role = words.words;
  } else if (!known) return { ok: false, code: 'unknown_role' };

  const rawName = typeof change.name === 'string' ? change.name : '';
  if ([...rawName].some((ch) => { const c = ch.codePointAt(0) ?? 0; return c < 0x20 || (c >= 0x7f && c <= 0x9f) || c === 0x2028 || c === 0x2029 || FORMAT_CLASS.test(ch); })) return { ok: false, code: 'bad_name' };
  const typed = rawName.trim().replace(/ {2,}/g, ' ');
  if ([...typed].length > TYPED_NAME_MAX) return { ok: false, code: 'name_too_long', detail: TYPED_NAME_MAX };
  if (typed && checkCivility(typed).blocked) return { ok: false, code: 'name_refused' };
  const names = new Set(people.map((p) => text(p.name)));
  if (typed && names.has(typed)) return { ok: false, code: 'name_taken' };

  const { id, next } = nextAddedPersonId(settlement, people);
  const stream = personStream(seed, id);
  // THE NAME: typed, else one of the town's names (the culture's, both lists of given names: the person has no gender) that
  // no person of the town carries, on the newcomer's own stream
  let name = typed;
  if (!name) {
    const carried = new Set(people.map((p) => text(p.name).replace(/\s*\(.*\)$/, '').trim()));
    const town = townNamesOf(people); // the town's one rule of a taken name (nameMaker.js :: nameTakenInTown)
    const drawn = drawPoolName(settlement, {}, `${id}|${stream.fork('name').random()}`, (n) => !carried.has(n) && !nameTakenInTown(n, town.takenNames, town.takenGivens));
    if (!drawn) return { ok: false, code: 'name_taken' };
    name = drawn;
  }

  const family = house ? familyOfInstitution(house) : null;
  const pool = roleTyped ? { category: null } : poolFor(role, family?.shelf ?? null);
  const worldLaw = resolveGenerationWorldLaw(null, config);
  const magicFunctions = typeof worldLaw?.magicFunctions === 'function' ? worldLaw.magicFunctions() : true;
  /** @type {Rec} */
  const card = {
    id,
    name,
    role,
    title: role,
    // a typed role has no category: the options that need a known role are not offered under it (personAttribute.js)
    ...(roleTyped ? {} : { category: pool.category === 'magic' && !magicFunctions ? 'other' : pool.category }),
    institution: house ? { kind: 'house', key: houseName, family: family?.key ?? null, title: role, veiled: isHideableHouse(house) } : null,
    memberships: [],
  };
  landMemberships(settlement, card, house, houseName, people, tier);

  settlement.npcs = [...people, card];
  settlement[COUNTERS_KEY] = { ...rec(settlement[COUNTERS_KEY]), person: next };
  /** @type {DeltaLine[]} */
  const delta = [{ op: 'add', thing: { kind: 'person', id }, cause: 'added' }, { op: 'change', thing: { kind: 'part', name: COUNTERS_KEY }, cause: 'counter' }];
  return { ok: true, settlement, delta, left: [] };
}

/**
 * THE MEMBERSHIPS AND THE RANK (castPowers.js :: landMemberships, one face; A3's rank after the last and its importance
 * band), free of draws; the card is written in place.
 * @param {Rec} settlement @param {Rec} card @param {Rec | null} house @param {string | null} houseName @param {Rec[]} people @param {string} tier
 */
function landMemberships(settlement, card, house, houseName, people, tier) {
  if (house && !isNoPowerInstitution(house)) {
    const powerStructure = rec(settlement.powerStructure);
    const factions = list(powerStructure.factions);
    const powers = new Set(factions.map((f) => String(f.faction || '')));
    const veiled = new Set(factions.filter((f) => isVeiledPower(f) || rec(stressPowerRowOf(settlement, f)).veiled === true).map((f) => String(f.faction || '')));
    const backs = list(dealDoubledNiches(settlement, houseOwnBacksOf(settlement)).get(String(houseName)) || []);
    card.memberships = backs
      .filter((b) => Number(b.share) > 0 && powers.has(String(b.faction)))
      .map((b) => ({ power: b.faction, rank: null, share: Math.round(Number(b.share) * 10000) / 10000, veiled: veiled.has(String(b.faction)) }));
  }
  for (const m of list(card.memberships)) {
    const ranks = people.flatMap((p) => list(p.memberships).filter((x) => x.power === m.power).map((x) => x.rank));
    if (ranks.length < RANKS && ranks.every((r) => Number.isInteger(r))) m.rank = ranks.length ? Math.max(...ranks.map(Number)) + 1 : 1;
  }
  const best = list(card.memberships).reduce((acc, m) => (Number.isInteger(m.rank) && (acc === null || Number(m.rank) < acc) ? Number(m.rank) : acc), /** @type {number|null} */ (null));
  card.importance = best === null ? 'minor' : rungBandsForTier(tier)[/** @type {'head' | 'middle' | 'lowest'} */ (RUNG_KEYS[best - 1])];
}

export default { kind: ADD_PERSON, apply };
import { liveInstitutions } from '../institutions/institutionRoster.js'; // TOWN SECOND 1, T9: a ruined house does not count for a new person (the chair's ruling of 05:25 UTC on 2026-12-20); at the end of the file, so no cited line moves
import { seatedRulerOf } from '../seat/seatOffice.js'; // GOVERNMENT ONE 7: whose first the seat's person is; at the end, so no cited line moves
