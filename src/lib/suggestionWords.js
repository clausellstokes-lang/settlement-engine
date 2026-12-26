/**
 * suggestionWords.js - the words behind the codes of the suggested lines, made in the browser from the site's own
 * tables of ready lines. A line the forge composed at the moment has no entry. Loaded late, by the developer page alone.
 *
 * A line's code is suggestionTally.js :: suggestionCode; its field is spelt as the pages send it. A table's own slot (`{a}`) stands for a
 * name, as a settlement's names do.
 * @enforced-by tests/lib/suggestionWords.test.js
 */
import { suggestionCode } from './suggestionTally.js';
import { withStop } from '../domain/display/townText.js';

/** What stands beside a line in its row and is no line. */
const NO_LINE = new Set(['needs', 'excludes', 'type', 'id', 'marks', 'severity', 'factions', 'driven_by', 'disposition', 'trust', 'key', 'house', 'crisis', 'byMemory']);

/** Every line under a table, whatever its shape: a string, or a row that holds some. @param {any} table @returns {string[]} */
function linesUnder(table) {
  if (typeof table === 'string') return [table];
  if (!table || typeof table !== 'object') return [];
  return Array.isArray(table) ? table.flatMap(linesUnder) : Object.entries(table).flatMap(([key, v]) => (NO_LINE.has(key) ? [] : linesUnder(v)));
}
/** One part of every row under a table. @param {any} table @param {string} part @returns {any[]} */
const partOf = (table, part) => (!table || typeof table !== 'object' ? [] : [...(!Array.isArray(table) && part in table ? [table[part]] : []), ...Object.entries(table).flatMap(([key, v]) => (key === part ? [] : partOf(v, part)))]);
/** A line whose verbs follow its names' number (`{a|has|have}`), in every form: each name is one or many by itself. @param {string} line @returns {string[]} */
function everyForm(line) {
  const slot = /\{(\w+)\|/.exec(line)?.[1];
  return slot ? ['$1', '$2'].flatMap((form) => everyForm(line.replace(new RegExp(`\\{${slot}\\|([^{}|]*)\\|([^{}|]*)\\}`, 'g'), form))) : [line];
}

/** A tie's two lines with its people as slots, from the kinds whose lines are written by a function. @param {any} kind @param {ReadonlyArray<any>} rows @param {number} turn @param {any} force the words for who bears arms there */
const tieLines = (kind, rows, turn, force) => rows.map((row) => ['desc', 'tension'].map((part) => String(kind[part]({ name: '{a}' }, { name: '{b}' }, turn + row.id, force))));

/** Each field's tables. @type {ReadonlyArray<() => Promise<Record<string, any>>>} */
const TABLES = Object.freeze([
  async () => {
    const [{ HISTORICAL_EVENTS_DATA: rows, EVENT_TYPE_NAMES }, { HISTORY_DESC_VARIANTS }, { EVENT_TELLING_LINES }, { EVENT_EFFECT_LINES }, { EVENT_HOOK_LINES }, { TENSION_LINES, TENSION_HOOK_LINES }, { TROUBLE_HOOKS }, scarcity, { TERRAIN_DATA }, { RESOURCE_CHAINS }, { STANDING_EFFECTS }, { eventAsPrinted }] = await Promise.all([
      import('../data/historyData.js'), import('../data/historyDescVariants.js'), import('../data/readyLines/eventTellings.js'), import('../data/readyLines/eventEffects.js'), import('../data/readyLines/eventHooks.js'), import('../data/readyLines/tensions.js'), import('../data/troubleHooks.js'),
      import('../domain/display/tensionDescriptionShown.js'), import('../data/geographyData.js'), import('../data/goods/chains.js'), import('../data/historySaidOfToday.js'), import('../domain/display/historyShown.js')]);
    /** An event is shown with its name before its telling. @param {any} table by kind */
    const told = (table) => Object.entries(table).flatMap(([type, lines]) => rows.filter((r) => r.type === type).flatMap((r) => linesUnder(lines).map((line) => `${/** @type {any} */ (r).name || /** @type {any} */ (EVENT_TYPE_NAMES)[type]}: ${withStop(line)}`)));
    /** What the editing page offers of an event is told as the pages print it (`editKit/ready/event.js`): an old one, and one of these years. */
    const printed = [90, 5].flatMap((yearsAgo) => rows.map((/** @type {any} */ r) => eventAsPrinted({ yearsAgo, description: '', lastingEffects: [], plotHooks: linesUnder(r.plotHooks || []) }, null).plotHooks));
    const printedTold = [90, 5].flatMap((yearsAgo) => rows.flatMap((/** @type {any} */ r) => [r.description, ...(/** @type {any} */ (HISTORY_DESC_VARIANTS)[r.type] || [])].map((description) => ({ [r.type]: [eventAsPrinted({ yearsAgo, description, lastingEffects: [], plotHooks: [] }, null).description] }))));
    /** The shortage told with the good the place is short of: each good a place can be short of, as the page's own reader writes it. */
    const goods = [...new Set([...Object.values(TERRAIN_DATA).flatMap((/** @type {any} */ t) => t.mustImport || []), ...Object.values(RESOURCE_CHAINS).map((/** @type {any} */ c) => c.rawResource)])];
    const shortOf = goods.flatMap((good) => [scarcity.shortageTalkedOf(good), ...[scarcity.SCARCITY_STORED_PAST, scarcity.SCARCITY_STORED_LIVE].map((description) => String(scarcity.tensionDescriptionShown(
      { resourceAnalysis: { imports: { critical: [good], reasons: { [good]: 'This terrain cannot produce this locally' } } } }, { description })))]);
    return {
      event_name: [partOf(rows, 'name'), EVENT_TYPE_NAMES], event_description: [told(EVENT_TELLING_LINES), told(Object.fromEntries(rows.map((r) => [r.type, r.description]))), told(HISTORY_DESC_VARIANTS), printedTold.map(told)],
      event_lasting_effects: [EVENT_EFFECT_LINES, partOf(rows, 'lastingEffects'), STANDING_EFFECTS.map((r) => r.habit)], event_plot_hooks: [EVENT_HOOK_LINES, partOf(rows, 'plotHooks'), printed],
      tension_description: [TENSION_LINES, partOf(rows, 'description'), HISTORY_DESC_VARIANTS, shortOf], tension_plot_hooks: [TENSION_HOOK_LINES, TROUBLE_HOOKS],
    };
  },
  async () => {
    const [f, { TERRAIN_NARRATIVE_HOOKS, STRESS_NOTES, ARRIVAL_SCENES }, { CHARACTER_LINES }, o, { GROUND_PHRASE, GROUND_TOKEN, ORIGIN_POOLS }, { SMALL_PLACE_TIER_LINES }, { PRESSURE_LINES }, { SMALL_PLACE_PRESSURES }, { FOUNDER_PURPOSE }] = await Promise.all([
      import('../data/readyLines/founding.js'), import('../data/narrativeData.js'), import('../data/readyLines/character.js'), import('../data/readyLines/origin.js'), import('../generators/narrative/settlementOriginProse.js'),
      import('../generators/narrativeGenerator.js'), import('../data/readyLines/pressure.js'), import('../data/smallPlacePressures.js'), import('../generators/narrative/foundingRowAdmits.js')]);
    const onGround = (/** @type {any} */ table) => linesUnder(table).flatMap((line) => (line.includes(GROUND_TOKEN) ? linesUnder(GROUND_PHRASE).map((ground) => line.replaceAll(GROUND_TOKEN, ground)) : [line]));
    return {
      founding_reason: [f.FOUNDING_REASON_LINES, TERRAIN_NARRATIVE_HOOKS], founding_founded_by: [f.FOUNDED_BY_LINES, Object.keys(FOUNDER_PURPOSE)], founding_initial_challenge: f.INITIAL_CHALLENGE_LINES, founding_overcoming: f.OVERCOMING_LINES,
      founding_stress_note: [f.FOUNDING_NOTE_LINES, STRESS_NOTES], character_historical_character: CHARACTER_LINES, arrival_arrival_scene: ARRIVAL_SCENES,
      origin_settlement_reason: [onGround({ ...o }), onGround(ORIGIN_POOLS), SMALL_PLACE_TIER_LINES], pressure_pressure_sentence: [PRESSURE_LINES, SMALL_PLACE_PRESSURES],
    };
  },
  async () => {
    const [{ POWER_DESCRIPTION_LINES }, { OTHER_POWER_LINES }, { POWER_TIE_LINES }, { SEAT_HOLDER_LINES }, { RECENT_CONFLICT_LINES, RECENT_CONFLICT_LINES_BY_POWER }, { CRISIS_BODY_SIBLINGS }, { QUARREL_KINDS }, { QUARREL_HOOK_LINES }, { BASE_ISSUES, STRESS_ISSUES }] = await Promise.all([
      import('../data/powerDescriptionLines.js'), import('../data/readyLines/powerOthers.js'), import('../data/readyLines/powerTies.js'), import('../data/seatHolderLines.js'), import('../data/readyLines/recentConflicts.js'),
      import('../data/powerSiblings.js'), import('../data/readyLines/quarrels.js'), import('../data/readyLines/quarrelHooks.js'), import('../generators/power/conflictIssues.js')]);
    const rows = [QUARREL_KINDS, BASE_ISSUES, STRESS_ISSUES].flatMap(function rowsOf(/** @type {any} */ v) { return !v || typeof v !== 'object' ? [] : v.issue ? [v] : Object.values(v).flatMap(rowsOf); });
    return {
      power_desc: [POWER_DESCRIPTION_LINES, OTHER_POWER_LINES], power_tie_narrative: [POWER_TIE_LINES, SEAT_HOLDER_LINES], recent_conflict_recent_conflict: [RECENT_CONFLICT_LINES, RECENT_CONFLICT_LINES_BY_POWER, CRISIS_BODY_SIBLINGS],
      quarrel_issue: rows.map((r) => `${r.issue}: ${r.stakes}`), quarrel_plot_hooks: [QUARREL_HOOK_LINES, rows.map((r) => r.hooks)],
    };
  },
  async () => {
    const [{ TIE_LINES }, { HANDLER_TIE_ARCHETYPES, STRESS_ECONOMIC_EFFECTS, REVERSED_TIE }, { tiePairPool }, { forceWordsOf }] = await Promise.all([
      import('../data/readyLines/ties.js'), import('../data/npcData.js'), import('../generators/power/relationshipArchetypes.js'), import('../domain/defense/defenseFacts.js')]);
    const forces = ['hasGarrison', 'hasMercenary', 'hasWatch', 'hasMilitia', 'none'].map((held) => forceWordsOf(/** @type {any} */ ({ [held]: true })));
    const pairs = [...Object.values(TIE_LINES).flat().map((r) => [r.desc, r.tension]), ...Object.values({ ...HANDLER_TIE_ARCHETYPES, ...STRESS_ECONOMIC_EFFECTS }).flatMap((kind) => [0, REVERSED_TIE].flatMap((turn) => forces.flatMap((force) => tieLines(kind, tiePairPool(kind), turn, force))))];
    return { tie_description: [pairs.map((p) => p.join(' ')), pairs.map(([desc]) => desc)], tie_tension: pairs.map(([, tension]) => tension) };
  },
  async () => {
    const [{ ORDER_LINES, ORDER_CRISIS_LINES }, { GUARD_LINES }, { DEFENSE_HOOK_LINES }, { CRIME_PATTERN_LINES }, income, siblings, { OUTLOOK_HOOK_LINES }, { SAFETY_LINE_SIBLINGS, NO_WATCH_SMALL }, { TINY_MODERATE }] = await Promise.all([
      import('../data/readyLines/publicOrder.js'), import('../data/readyLines/guard.js'), import('../data/readyLines/defenseHooks.js'), import('../data/readyLines/crimePatterns.js'), import('../data/readyLines/income.js'),
      import('../generators/economy/incomeLineSiblings.js'), import('../data/readyLines/outlookHooks.js'), import('../generators/safetyProfile.js'), import('../data/safetyDescLines.js')]);
    return {
      order_safety_desc: [ORDER_LINES, ORDER_CRISIS_LINES, TINY_MODERATE], guard_guard_effectiveness_desc: [GUARD_LINES, NO_WATCH_SMALL, SAFETY_LINE_SIBLINGS], defense_hook_line: DEFENSE_HOOK_LINES, crime_pattern_desc: CRIME_PATTERN_LINES,
      income_desc: [income.INCOME_READY_LINES, income.INCOME_READY_LINES_OF_OTHERS, linesUnder({ ...siblings }).filter((line) => line.endsWith('.'))], outlook_hook_hook: OUTLOOK_HOOK_LINES,
    };
  },
  async () => {
    const [n, t, { NPC_DEALING_LINES }, { PERSON_HOOKS_BY_TITLE }, { CONSTRAINT_VARIANTS }, { GOAL_FAMILY_LINES, GOAL_RESERVE_LINES }, { RARE_SECRET_ROWS }, { POOL_BY_TITLE }, g, { houseFill }, { institutionalCatalog }] = await Promise.all([
      import('../data/npcData.js'), import('../data/people/titleSecretsPresentations.js'), import('../data/people/dealingLines.js'), import('../data/personHooksByTitle.js'), import('../data/npcStructureVariants.js'),
      import('../data/people/goalFamilies.js'), import('../data/rareSecrets.js'), import('../generators/people/poolMap.js'), import('../generators/npcGenerator.js'), import('../generators/people/goals.js'), import('../data/institutionalCatalog.js')]);
    const houses = [...new Set(Object.values(institutionalCatalog).flatMap((tier) => Object.values(tier)).flatMap((group) => Object.keys(group)).map(houseFill))];
    /** A line of one house, in every house's words. @param {any} table */
    const inHouses = (table) => linesUnder(table).flatMap((line) => (line.includes('{house}') && !line.includes('{otherHouse}') ? houses.map((house) => line.replaceAll('{house}', house)) : [line]));
    const goals = [GOAL_FAMILY_LINES, GOAL_RESERVE_LINES, n.NPC_FACTION_GOALS, n.NPC_SECRETS, g.STRESS_GOAL_OVERRIDES, g.NPC_GOAL_SIBLINGS];
    const secrets = [t.TITLE_SECRETS, RARE_SECRET_ROWS, n.NPC_CRIMINAL_SECRETS_BY_HOLDER];
    return {
      npc_temperament: partOf(n.NPC_PERSONALITY_TRAITS, 'positive'), npc_flaw: n.NPC_PERSONALITY_TRAITS, npc_goal_short: inHouses(partOf(goals, 'short')), npc_goal_long: inHouses(partOf(goals, 'long')),
      npc_secret: [partOf(secrets, 'what'), partOf(secrets, 'secret'), Object.keys(t.TITLE_LINE_TWINS.secret)],
      npc_presentation: [t.TITLE_PRESENTATIONS, NPC_DEALING_LINES, n.NPC_DEALING_BY_TRAIT, n.NPC_PLOT_HOOKS_DATA, n.NPC_PLOT_HOOKS, n.NPC_PRESENTATION_MODES],
      npc_hook: [PERSON_HOOKS_BY_TITLE, n.NPC_FACTION_LOYALTY, n.NPC_HOOK_SIBLINGS], npc_constraint: inHouses(CONSTRAINT_VARIANTS), npc_role: Object.keys(POOL_BY_TITLE).map((role) => role.replace(/^the\s+/i, '')),
    };
  },
  async () => {
    const { RUMOR_LINES } = await import('../data/rumors/rumorLines.js');
    return { rumour_words: Object.entries(RUMOR_LINES).filter(([pool]) => /^(?:tell|true|half|false)\./.test(pool)).map(([, lines]) => lines) };
  },
]);

/**
 * @returns {Promise<Map<string, { words: string, field: string }>>} the code of a line, its words and its field
 */
export async function suggestionWords() {
  const { speltSo } = await import('../domain/editKit/ready/handful.js');
  /** @type {Map<string, { words: string, field: string }>} */
  const words = new Map();
  for (const tables of await Promise.all(TABLES.map((read) => read()))) {
    for (const [field, table] of Object.entries(tables)) {
      for (const line of linesUnder(table).flatMap(everyForm)) {
        const code = suggestionCode(speltSo(line));
        if (!words.has(code)) words.set(code, { words: line, field });
      }
    }
  }
  return words;
}
