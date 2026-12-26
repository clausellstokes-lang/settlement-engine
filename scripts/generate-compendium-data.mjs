/**
 * generate-compendium-data.mjs — THE REGISTRY-RENDER LAW (the Compendium's headline).
 *
 * WHAT
 *   Emits src/domain/compendium/generated/compendiumData.generated.js — a pure,
 *   frozen data module that renders every enumerable and every count the public
 *   Compendium shows DIRECTLY from the engine's own registries. The Compendium UI,
 *   the global-search index, the A–Z index, and the About page's engine facts all
 *   read this one artifact, so a number on a reference/marketing surface can never
 *   be hand-typed and can never silently drift from the engine.
 *
 * WHY a generated artifact (not a live import)
 *   Two reasons. (1) The freshness test (tests/docs/compendiumDataFreshness.test.js)
 *   asserts the committed module is byte-identical to a fresh build AND checks
 *   per-registry parity — so a registry that gains or loses an entry FAILS CI until
 *   the artifact and the page are regenerated together. That is the drift contract.
 *   (2) The committed artifact is pure frozen data with zero engine imports, so the
 *   lazy Compendium chunk never drags heavy domain/kernel modules into its bundle.
 *
 *   This machinery exists because hand-typed counts rot. Proven in this very tree:
 *   SYSTEM_VARIABLES carries a stale "14 canonical system variables" doc comment
 *   while the array holds 16; the old Compendium hand-typed tier population bands
 *   (Thorp 20-80) that diverge from the engine's POPULATION_RANGES (then Thorp 8-60;
 *   the owner's historical table since X-46 car 1, Thorp 5-30).
 *   Rendering from this artifact makes both classes of drift impossible.
 *
 * WHAT IS DERIVED vs AUTHORED
 *   Derived-from-engine (the drift contract's teeth): causal variables, pressures,
 *   tier bands, prosperity tiers, the operation registry, the deity pool, the
 *   calamity vocabulary, the simulation presets + their lit flags, the institution
 *   counts. (The map lenses + style schema, the district bands and the interior/facet
 *   vocabulary were removed from the Compendium by owner order 2026-09-16; neither
 *   feature ships. See docs/FIRST_CONTACT_BACKLOG.md.)
 *   Authored taxonomy (no engine source exists — verified): the 30 settlement
 *   ARCHETYPES and the 10 neighbour RELATIONSHIP types live in catalogData.js. They
 *   are routed THROUGH this generator so there is ONE render source with a freshness
 *   pin, but they are honestly labelled authored, not pretend-derived.
 *
 * HOW to regenerate
 *   npm run gen:compendium-data
 *
 * Deterministic: no timestamps; key order fixed by construction; array order follows
 * the source registries' own declaration order.
 */

import { GOVERNMENT_BOXES, WAYS } from '../src/data/governmentGrid.js';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { SYSTEM_VARIABLES, CAUSAL_BANDS, VARIABLE_LABEL } from '../src/domain/causalState.js';
import { PRESSURE_KINDS } from '../src/domain/autonomy/signalRegistry.js';
import { DEITY_AXIS_EFFECTS } from '../src/domain/display/deityEffects.js';
import { RULING_POWER_CAUSES } from '../src/domain/rulingPower.js';
import { POPULATION_RANGES, TIER_ORDER, PROSPERITY_TIERS } from '../src/data/constants.js';
import { OPERATIONS, EXEMPT_OPERATIONS } from '../src/store/operationRegistry.js';
import {
  DISASTER_FLAVOR_TITLE, DISASTER_TYPE_BY_TERRAIN, CALAMITY_SEVERITY_BANDS,
} from '../src/domain/spatial/calamity.js';
import {
  SIMULATION_RULE_PRESETS, DEFAULT_SIMULATION_PRESET_ID, DEFAULT_SIMULATION_RULES, infoModeOf,
} from '../src/domain/worldPulse/simulationRules.js';
import { ARCHETYPES, ARCHETYPES_LINE, PRIORITY_TURNS, PRIORITY_TURNS_LINE, REL_TYPES } from '../src/domain/compendium/catalogData.js';
import { buildBandLadders } from '../src/domain/compendium/bandLadders.js';
import { tieRows } from '../src/domain/compendium/tiesOfPeople.js';
import { crisisPriceRows, landYieldText } from '../src/domain/supply/crisisPrices.js';
import { STRESS_TYPE_MAP } from '../src/data/stressTypes.js';
import { APPROVED_CORPUS, corpusCompendiumBlock } from '../src/domain/compendium/corpusStaging.js';
import { institutionalCatalog } from '../src/data/institutionalCatalog.js';
import { CULTURE_PROFILES, CULTURE_PROFILE_KEYS } from '../src/data/cultureProfiles.js';
import { fixture } from '../src/components/home/landingFixture.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_PATH = join(
  ROOT, 'src', 'domain', 'compendium', 'generated', 'compendiumData.generated.js',
);

// ── The endgame Living-World systems (authored index → drift-checked flags) ────
// The NAME→FLAG mapping is a curated human index (the engine has no self-describing
// system registry). But each flag string is validated against the real rule-key
// universe below, and preset membership is DERIVED — so a renamed flag fails CI.
// Each system carries a `blurb`: a plain description of what it does in the
// simulation, grounded in its kernel/module (never an effect the code lacks). A
// system with no default preset is honestly noted as off-by-default in its blurb.
const ENDGAME_SYSTEMS = [
  { id: 'doctrine',           label: 'Supply-line war',   flag: 'supplyWebWarfareEnabled', needs: 'war',
    blurb: 'A settlement can strike at the villages that feed an enemy or a rival, by raid, occupation, embargo or toll, and never meet its army. Hunger can force an early peace. Harm done to innocents costs the attacker its good name. It needs the realm’s geography mapped.' },
  { id: 'momentum',           label: 'Momentum',                        flag: 'momentumEnabled', needs: 'news',
    blurb: 'The more openly a settlement commits to a course, by a siege or a blockade, the harder it is to turn back without losing face. It needs the realm’s geography mapped.' },
  { id: 'upswing',            label: 'Recovery and boom',                    flag: 'upswingArcsEnabled',
    blurb: 'A settlement can rebuild after a siege or a calamity, and pass through a golden age that ends. In “Full simulation” and “Realistic regional” it can also boom and bust with its trade, once the realm’s geography is mapped.' },
  { id: 'resources',          label: 'Resource discovery',               flag: 'resourceDynamicsEnabled',
    blurb: 'Now and then a settlement finds a new resource that its land can hold, or loses for good one that was worked out long ago.' },
  { id: 'generosity',         label: 'Aid and generosity', flag: 'constructiveFlowsEnabled',
    blurb: 'When a settlement goes hungry, its allies, trade partners and patrons may send grain, lend it, or take its people in. Each weighs the bond against its own stores, and never gives what it needs to live on. Help, or a refusal, is remembered on both sides.' },
  { id: 'peace',              label: 'Causes of war and peace',                flag: 'peaceEngineEnabled', needs: 'war',
    blurb: 'Wars begin and end for stated reasons. When a war ends in a suit for peace, the victor sets the terms, such as tribute, a forced alliance or a limit on the loser’s army. Terms can be broken in secret, and a broken treaty can cause the next war.' },
  { id: 'navy',               label: 'Sea lanes',                 flag: 'navalEnabled',
    blurb: 'In a war, ships carry armies between ports. Hostile fleets fight where they share a sea lane, and a blockade can put a port under siege. It needs the realm’s geography mapped.' },
  { id: 'convergence',        label: 'Intervention',            flag: 'interventionEnabled', needs: 'war',
    blurb: 'When a coup is brewing, a settlement with a reason and an army to spare may march in and tip it either way.' },
  { id: 'lifecycle',          label: 'New and lost steadings',          flag: 'settlementLifecycleEnabled',
    blurb: 'A crowded, prosperous town, city or metropolis can found a steading, a small settlement of its own, when its trade booms or it finds a new resource. A settlement that fails for long enough dies, and leaves a ruin that can be settled again.' },
  { id: 'distancePricedNews', label: 'News and distance',           flag: 'distancePricedNewsEnabled', needs: 'news',
    blurb: 'News from far away arrives late, and later still from a place under siege. It needs the realm’s geography mapped.' },
  { id: 'reframe',            label: 'Gifts and debts remembered',       flag: 'reframeEnabled',
    blurb: 'As two settlements grow closer or fall out, an old gift, a tribute or a dependence comes to mean something else to them, though the record of it stays the same.' },
  { id: 'spatialConsequence', label: 'Where harm falls',            flag: 'spatialConsequenceEnabled',
    blurb: 'Decides which quarters of a settlement bear a calamity, a breach in the walls or creeping corruption. The harm as a whole stays the same. It needs the realm’s geography mapped.' },
  { id: 'provenance',         label: 'Causes on record',           flag: 'provenanceLedgerEnabled',
    blurb: 'When one event grows out of another, the realm keeps the link, so the chronicle can say what led to it.' },
  { id: 'urbanFabric',        label: 'Quarters with a past',                    flag: 'urbanFabricEnabled',
    blurb: 'A quarter that was rich or powerful stays so for years after its fortunes change, and the scars of a siege or a fire fade slowly.' },
  { id: 'npcGrowth',          label: 'People who change',                      flag: 'npcGrowthEnabled',
    blurb: 'What a person lives through, such as a calamity or a betrayal, can now and then leave a new trait. It may fade, and the character they began with never changes.' },
  { id: 'npcLadder',          label: 'Rivals for rank',              flag: 'npcLadderEnabled',
    blurb: 'The people of a power stand in an order of rank. Each rises by pushing a named rival aside, and falls the same way.' },
  { id: 'traditions',         label: 'Feasts and customs',                flag: 'traditionsEnabled',
    blurb: 'Every settlement keeps its feasts and customs, each with an origin and a keeper. They flourish or fail with the local economy, travel with people, or are forced on them, and their history goes with them.' },
  { id: 'roads',              label: 'Travellers on the roads',     flag: 'roadsEnabled',
    blurb: 'People of note travel the realm for diplomacy, trade, rule or worship. A journey takes time, and can end in capture, ransom, rescue or a safe return. The road alone never kills them. It needs the realm’s geography mapped.' },
  // NOTE: the live gate for the calamity system is the real rules key
  // `disastersEnabled` (set true in dramatic_campaign + full_simulation). The
  // curated label `calamityEnabled` was NOT a real key, so the preset-membership
  // scan wrongly reported The Great Calamity as dormant. Corrected to the real key.
  { id: 'calamity',           label: 'The Great Calamity',              flag: 'disastersEnabled',
    blurb: 'A rare disaster strikes a settlement. It ruins a few of its lesser institutions and kills some of its people. Broken supply chains, flight and unrest can follow.' },
];

// ── Living-World vocabulary copy (authored here, drift-checked below) ──────────
// The compendium's Living-World tab renders three identifier-shaped vocabularies:
// the causal substrate variables, the pressures, and the endgame systems. Each
// gets an authored, human label and a plain description of what it captures in the
// simulation (no runtime splitter). Labels for the variables come from the engine's
// own VARIABLE_LABEL (one source); the descriptions are authored here (compendium-
// only, so they stay off the eager first-paint bundles). The validation in
// buildCompendiumDataObject throws if any variable / pressure / system lacks copy,
// so a new entry cannot ship unlabelled.

/** description per substrate variable (what the 0..100 score captures). */
const CAUSAL_VARIABLE_DESC = {
  food_security:            'How reliably the settlement can feed its people: by what it grows and brings in, and by the months of food it has in store.',
  labor_capacity:           'Whether there are hands enough for the work. War, sickness or flight can take them away.',
  public_legitimacy:        'How far the people accept whoever rules as rightful. When it is low, they defy the rulers, and rival powers challenge them.',
  ruling_authority:         'How well the governing power can enforce its decisions, welcome or not.',
  faction_power:            'Whether the power that rules clearly leads and is obeyed. The mark is low where none leads, or where a strong power no longer takes its orders.',
  trade_connectivity:       'How well the settlement is tied to trade routes, and how freely goods come and go.',
  healing_capacity:         'How well its healers and temples can treat wounds and sickness.',
  defense_readiness:        'How well the settlement could withstand an attack, with the walls, garrison and militia it has.',
  criminal_opportunity:     'How much room the settlement leaves for crime. Its marks, from least to most, are negligible, contained, elevated, acute and rampant.',
  religious_authority:      'How much say religion has in how the settlement is ruled and how its people live.',
  housing_pressure:         'Whether there are homes enough for its people. Many newcomers at once crowd them.',
  infrastructure_condition: 'The state of its roads, bridges, walls and public works.',
  magical_stability:        'How steady its magic is. Much practice, and a power that oversees it, keep it so. In a world without magic, a settlement’s page leaves this one out.',
  social_trust:             'How far people trust one another and those who lead them. It falls with hardship, quarrels and betrayal.',
  economic_capacity:        'How strong its economy is, and on how many trades it rests.',
  law_order:                'How firmly the law holds from day to day. A court and a watch raise it, and crime lowers it.',
};

/** The names row 1352 gives three measures on this page; every other measure prints the engine's own label. */
const MEASURE_NAMES = { labor_capacity: 'Labour capacity', defense_readiness: 'Defence readiness', housing_pressure: 'Housing' };

/** label + description per pressure (the 0..1 directional strain on a settlement). */
const PRESSURE_GLOSSARY = {
  food:       { label: 'Food',       description: 'Too little is grown, stored or brought in for the people here. Famine and debt follow, and people leave.' },
  disease:    { label: 'Disease',    description: 'Sickness outruns the healers, the more so where homes are crowded. It leads to outbreaks.' },
  conflict:   { label: 'Conflict',   description: 'The settlement is too weakly held. War, raiders or a hostile neighbour make it worse. It can be raided, besieged or occupied.' },
  hostility:  { label: 'Hostility',  description: 'Fear and anger grow between the settlement and a rival or an enemy. It feeds conflict.' },
  trade:      { label: 'Trade',      description: 'A route, a partner or an export has failed. It leads to debt and to shocks in the market.' },
  economy:    { label: 'Economy',    description: 'Trade, work, roads and food fall short together, and institutions close.' },
  legitimacy: { label: 'Legitimacy', description: 'The people stop accepting whoever rules. The government divides, and there may be a coup or a revolt.' },
  defense:    { label: 'Defence',    description: 'The walls, the garrison and the hands to man them fall short of what is needed.' },
  crime:      { label: 'Crime',      description: 'There is more crime than the settlement can contain. It leads to smuggling, infiltration and betrayal.' },
};

// ── World-input vocabularies (Wave D): terrain + culture ──────────────────────
// Terrain readings: what each of the seven terrains steers. The terrain LIST is read
// from DISASTER_TYPE_BY_TERRAIN keys (the Calamity page pairs each land with its calamity); the build guard reds if a terrain lacks a reading.
const TERRAIN_READINGS = {
  plains:    'Open, fertile land, the best for farming.',
  hills:     'Sites easy to defend, with less land to farm.',
  forest:    'Timber, and little open land to farm.',
  riverside: 'Mills, ferries, and cheap transport of heavy goods.',
  coastal:   'Fishing, ports, and trade by ship.',
  mountain:  'Timber, high pasture, and sites easy to defend. Farmland is short, so food is brought in.',
  desert:    'Dry land, with little farming and hard travel.',
};

// The cultural traditions: every profile the Forge offers (src/data/cultureProfiles.js), so that none can be missing,
// and 'mixed', which draws on several of them.
const CULTURE_VALUES = [
  ...CULTURE_PROFILE_KEYS.map((id) => ({ id, label: CULTURE_PROFILES[id].label })),
  { id: 'mixed', label: 'Mixed' },
];
const CULTURE_NOTE = 'It gives a settlement its names and titles, its food and customs, and the goods it wants, and makes some institutions likelier. Mixed joins two of them, and makes no institution likelier.';

// Preset copy (Wave E): the four quiet presets read identically ("lights no endgame
// systems") with no basis to choose among them. A per-preset one-liner + the humanized
// autonomy axis distinguish them. Summaries are authored per preset id (build-guarded);
// intensity + autonomy are READ from SIMULATION_RULE_PRESETS. Keyed by preset id.
const PRESET_SUMMARIES = {
  quiet_local:        'Time passes, but the wider region stays still.',
  realistic_regional: 'The region changes at a measured pace. A new campaign starts under this name, but none of its systems run until you choose the preset.',
  dramatic_campaign:  'Events land hard, wars break out, and the realm acts on its own.',
  static_campaign:    'Little moves unless you move it. Corruption can still come to light and cost an NPC their post, powers can rise or fall, and food stores change.',
  narrative_campaign: 'The realm proposes its larger events, and you decide. Populations, institutions and corruption still change by themselves.',
  living_realm:       'Routine life runs itself. The major changes still ask you first.',
  full_simulation:    'War, faith, trade and politics all act on their own.',
};
// The two axes under the names the Realm's rules give them (SimulationRulesAxes.jsx, SimulationRulesDialog.jsx).
const INTENSITY_LABELS = { conservative: 'Quiet', normal: 'Normal', dramatic: 'Dramatic' };
// Humanized reading of the politicalAutonomy axis (how much the world acts on its own).
const AUTONOMY_LABELS = {
  dm_only:         'Your word only',
  recommendations: 'Proposes to you',
  routine:         'Routine autonomy',
  full:            'Full autonomy',
};

// The Power family: the nine powers that can hold the seat, each with its line, and the sixteen words a settlement's Power page
// prints after "Stability:" (`generators/power/governanceNarrative.js`).
const THE_POWERS = [
  { label: 'Arcane', reading: 'The settlement’s wizards and their towers.' },
  { label: 'Artisans', reading: 'The workshops and their guilds.' },
  { label: 'Elders and Officials', reading: 'Elders, in a village or smaller: the heads of the old households. Officials, in a town or larger: those who keep its books, laws and streets. Either holds the seat where no other power does.' },
  { label: 'Merchants', reading: 'Those who own the trade.' },
  { label: 'Military', reading: 'The garrison, the guard, or another armed force.' },
  { label: 'Nobility', reading: 'The families who own the land: the Manor in a village or smaller, the Gentry in a town.' },
  { label: 'The Occupiers', reading: 'A force from outside that holds the settlement, for as long as it does.' },
  { label: 'Organized Crime', reading: 'The gangs and the criminal houses.' },
  { label: 'Religion', reading: 'The temples and their clergy.' },
];
const POWERS_NOTE = 'Nine powers can hold the seat. The strongest often does, but not always. Whoever held it before may keep it even when another has grown stronger, because people are used to them or still trust them. A crisis can raise a power of its own while it lasts, such as the Grain Holders in a famine. Such a power can press for the seat but never holds it, unless it is the Occupiers. If it wins, the power it leans on takes the seat, such as the Merchants for the Grain Holders.';
const GOVERNANCE_LABELS = [
  { label: 'Anxious', reading: 'People fear the sickness more than they heed orders.' },
  { label: 'Critical', reading: 'Under siege.' },
  { label: 'Desperate', reading: 'Famine wears order away.' },
  { label: 'Enforced order', reading: 'The garrison keeps it by force.' },
  { label: 'Fractured', reading: 'No power holds a settled authority.' },
  { label: 'Fragile', reading: 'Held by private security more than by the public law.' },
  { label: 'Ordered', reading: 'Stable under a strong military presence.' },
  { label: 'Rigid', reading: 'A militant theocracy.' },
  { label: 'Shaken', reading: 'After a betrayal, nobody trusts those in charge.' },
  { label: 'Stable', reading: 'Settled, with nothing pressing on it.' },
  { label: 'Strained', reading: 'In debt, or with many people arriving or leaving.' },
  { label: 'Suppressed', reading: 'Under occupation.' },
  { label: 'Tense', reading: 'It holds, but something presses on it, such as monsters, a war, a hostile neighbour, a quarrel over the creed, or doubt about who has the right to rule.' },
  { label: 'Unstable', reading: 'Crime is everywhere or in power, or an uprising is under way.' },
  { label: 'Volatile', reading: 'The succession is open.' },
  { label: 'Vulnerable', reading: 'Rich and poorly defended, or with its decisions shaped from outside.' },
];
const GOVERNANCE_NOTE = 'How firmly a settlement is governed. A crisis sets its own word.';

// Living-World completions (Wave L). Settlement remnant grades + satellite fates
// (settlementLifecycleKernel), and the 10 NPC goal kinds the world pulse pursues
// (npcAgency GOALS, authored labels; drift-pinned by tests/ui/compendiumLivingCompletions).
const LIFECYCLE_REMNANTS = [
  { label: 'Relic ruin',     reading: 'What is left of a settlement that was once a city or larger.' },
  { label: 'Abandoned site', reading: 'What is left of a settlement that never reached the size of a city.' },
];
const LIFECYCLE_SATELLITES = 'A steading begins as a thorpe and can grow into a hamlet. When the settlement that founded it grows poor and its trade falters, a steading can fail, and its people go back. Two near each other can become one. When a settlement dies it leaves a ruin, which can be settled again after a year.';
const NPC_GOALS = [
  { id: 'secure_office',         label: 'Secure office',           reading: 'Win a seat of power, or keep one.' },
  { id: 'protect_followers',     label: 'Protect followers',       reading: 'Keep their own people from harm.' },
  { id: 'expand_influence',      label: 'Expand influence',        reading: 'Widen their reach and standing.' },
  { id: 'settle_rivalry',        label: 'Settle a rivalry',        reading: 'End a feud, by force or otherwise.' },
  { id: 'restore_order',         label: 'Restore order',           reading: 'Put down disorder.' },
  { id: 'profit_from_change',    label: 'Profit from change',      reading: 'Gain from the upheaval.' },
  { id: 'control_institution',   label: 'Control an institution',  reading: 'Have the say in how it is run.' },
  { id: 'win_public_legitimacy', label: 'Win public legitimacy',   reading: 'Earn the people’s acceptance.' },
  { id: 'bind_external_patron',  label: 'Find a foreign patron', reading: 'Win the backing of a power from outside.' },
  { id: 'survive_crisis',        label: 'Survive a crisis',        reading: 'Come through the danger of the moment.' },
];
const NPC_GOAL_NOTE = 'Each NPC works towards two goals, one near and one distant. Reaching the distant one raises their standing. These are the usual goals. A turn in the settlement’s fortunes can bring others.';

// Power-structure completions (Wave M): the ruling-power transfer causes (from
// RULING_POWER_CAUSES, authored readings; drift-pinned) and the corruption machinery
// vocabulary (covert vs revealed, the four vectors, exposure as the counter-force).
const TRANSFER_CAUSE_READINGS = {
  coup:        'Seized by force.',
  election:    'Chosen by a vote.',
  succession:  'Inherited or handed down.',
  conquest:    'Imposed by an outside conqueror.',
  appointment: 'Installed by a higher authority.',
};
const POWER_STRUCTURE_NOTE = 'The seat can pass from one power to another in one of these ways.';
// The governments (ONE 15): each power that can hold the seat, with its ways of ruling and their names by size, read from the
// grid (`src/data/governmentGrid.js`), never typed again. The rows are authored here only for the powers' printed names.
const GOVERNMENTS_NOTE = 'How a power rules from the seat. A crown passes down in one family. An office is one person’s, chosen or appointed. A council rules together, an assembly by open vote, and a steward for an owner elsewhere. Organized Crime rules under the names the Elders and Officials use. While no heir is agreed, a Regency governs in the crown’s place.';
const GOVERNING_POWERS = {
  nobility: 'Nobility', merchants: 'Merchants', religion: 'Religion', military: 'Military', mages: 'Arcane', artisans: 'Artisans',
  folk: 'Elders and Officials', occupiers: 'The Occupiers',
};
/** The two governments a crisis brings, each on the row of the one power it belongs to (R89), with when it stands. */
const CRISIS_LINES = {
  military: [{ name: 'War Council', when: 'During a siege or a war, unless it rules by a crown' }],
  religion: [{ name: 'Quarantine Council', when: 'During a disease outbreak, unless it rules by a crown' }],
};
/** Each power's ways, each with its names and the sizes they stand at. */
function governmentRows() {
  return Object.entries(GOVERNING_POWERS).map(([id, label]) => ({
    id,
    label,
    ...(CRISIS_LINES[id] ? { crisis: CRISIS_LINES[id] } : {}),
    ways: WAYS.map((way) => {
      const names = new Map();
      for (const box of GOVERNMENT_BOXES.filter((b) => b.power === id && b.way === way)) {
        const name = box.femaleName ? `${box.name} or ${box.femaleName}` : box.name;
        names.set(name, [...(names.get(name) || []), ...box.tiers]);
      }
      return { way: titleCase(way), names: [...names].map(([name, tiers]) => {
        const at = TIER_ORDER.filter((tier) => tiers.includes(tier));
        return { name, smallest: at[0], largest: at[at.length - 1] };
      }) };
    }).filter((w) => w.names.length),
  }));
}
const CORRUPTION_VECTORS = [
  { label: 'Greed',              reading: 'Bought with wealth.' },
  { label: 'Hunger for status',  reading: 'Lured with rank and honour.' },
  { label: 'Fear',               reading: 'Coerced by threat.' },
  { label: 'Forbidden patron',   reading: 'Owes their rise to a patron who is never named.' },
];
const CORRUPTION_NOTE = 'It takes a criminal institution and a person with a flaw it can use. The flaw decides how that person is won.';

// Title-case a snake/lower identifier for a human label (deterministic).
function titleCase(id) {
  return String(id).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Assemble the Compendium data straight from the engine registries. Every field
 * traces to a src/domain / src/data / src/store / src/design export — never a
 * literal count. Throws if an authored system flag is not a real rule key.
 * @returns {Record<string, unknown>}
 */
export function buildCompendiumDataObject() {
  // The universe of real simulation-rule keys — every wave flag must be one of these.
  const ruleKeyUniverse = new Set(Object.keys(DEFAULT_SIMULATION_RULES || {}));
  for (const p of Object.values(SIMULATION_RULE_PRESETS)) {
    for (const k of Object.keys(p.rules || {})) ruleKeyUniverse.add(k);
  }

  const presetIds = Object.keys(SIMULATION_RULE_PRESETS);
  const presetLabel = (id) => SIMULATION_RULE_PRESETS[id]?.label || titleCase(id);
  // A system runs under a preset when its flag is on AND the rules give it what it waits for: war (the three war
  // systems), or news that takes time (a realm that knows everything at once has no commitment and no late news).
  const NEEDS = {
    war: (rules) => rules.warLayerEnabled === true,
    news: (rules) => infoModeOf(rules) !== 'omniscient',
  };
  const presetsThatLight = (flag) => {
    const need = ENDGAME_SYSTEMS.find((s) => s.flag === flag)?.needs;
    return presetIds.filter((id) => {
      const rules = SIMULATION_RULE_PRESETS[id]?.rules || {};
      return rules[flag] === true && (!need || NEEDS[need](rules));
    });
  };

  // Drift guard for the Living-World copy: every rendered vocabulary entry must
  // carry its authored label + description, so a new variable / pressure / system
  // cannot ship to the compendium unlabelled (the build fails here; the walker
  // tests/store/operationRegistry.walker.test.js enforces the same at test time).
  for (const id of SYSTEM_VARIABLES) {
    if (!VARIABLE_LABEL[id]) throw new Error(`compendium: SYSTEM_VARIABLE "${id}" has no VARIABLE_LABEL`);
    if (!CAUSAL_VARIABLE_DESC[id]) throw new Error(`compendium: SYSTEM_VARIABLE "${id}" has no CAUSAL_VARIABLE_DESC entry`);
  }
  for (const id of PRESSURE_KINDS) {
    const g = PRESSURE_GLOSSARY[id];
    if (!g || !g.label || !g.description) throw new Error(`compendium: PRESSURE "${id}" has no PRESSURE_GLOSSARY label/description`);
  }
  for (const s of ENDGAME_SYSTEMS) {
    if (!s.blurb) throw new Error(`compendium: endgame system "${s.id}" has no blurb`);
  }
  for (const op of Object.values(OPERATIONS)) {
    if (!op.label) throw new Error(`compendium: operation "${op.opType}" has no label`);
    if (!op.description) throw new Error(`compendium: operation "${op.opType}" has no description`);
  }
  for (const axisId of ['alignment', 'law', 'temperament']) {
    const eff = DEITY_AXIS_EFFECTS[axisId];
    if (!eff || Object.keys(eff).length === 0) throw new Error(`compendium: deity axis "${axisId}" missing from DEITY_AXIS_EFFECTS`);
    for (const v of Object.values(eff)) {
      if (!v.effect || !v.effect.trim()) throw new Error(`compendium: deity axis "${axisId}" has a value with no effect string`);
    }
  }
  for (const id of Object.keys(DISASTER_TYPE_BY_TERRAIN)) {
    if (!TERRAIN_READINGS[id]) throw new Error(`compendium: terrain "${id}" has no TERRAIN_READINGS entry`);
  }
  for (const id of RULING_POWER_CAUSES) {
    if (!TRANSFER_CAUSE_READINGS[id]) throw new Error(`compendium: transfer cause "${id}" has no reading`);
  }

  // Systems: preset membership derived; wave flags validated against the universe.
  const systems = ENDGAME_SYSTEMS.map((s) => {
    const inUniverse = ruleKeyUniverse.has(s.flag);
    const presets = presetsThatLight(s.flag);
    // A wave flag (one that appears in the rule universe) must resolve to a real
    // key; a separately dormant flag (such as corruption) legitimately has no preset.
    return {
      id: s.id, label: s.label, flag: s.flag, blurb: s.blurb,
      presetGated: inUniverse,
      dormant: presets.length === 0,
      presets,
    };
  });

  // The presets, with the distinguishing axes (intensity + autonomy, READ from the
  // configs) + an authored summary + exactly which endgame flags each lights (derived).
  const systemFlags = ENDGAME_SYSTEMS.map((s) => s.flag);
  const presets = presetIds.map((id) => {
    const rules = SIMULATION_RULE_PRESETS[id]?.rules || {};
    if (!PRESET_SUMMARIES[id]) throw new Error(`compendium: preset "${id}" has no PRESET_SUMMARIES entry`);
    const intensity = rules.intensity || DEFAULT_SIMULATION_RULES.intensity;
    const autonomy = rules.politicalAutonomy || DEFAULT_SIMULATION_RULES.politicalAutonomy;
    return {
      id,
      label: presetLabel(id),
      isDefault: id === DEFAULT_SIMULATION_PRESET_ID,
      summary: PRESET_SUMMARIES[id],
      intensity,
      intensityLabel: INTENSITY_LABELS[intensity] || intensity,
      autonomy,
      autonomyLabel: AUTONOMY_LABELS[autonomy] || autonomy,
      lights: systemFlags.filter((f) => presetsThatLight(f).includes(id)),
    };
  });

  // Institution counts (the InstitutionsTab renders the live catalog itself; here
  // we only publish the counts so the dashboard number can't be hand-typed).
  const distinctInstitutions = new Set();
  let institutionTierNameEntries = 0;
  for (const tier of Object.keys(institutionalCatalog)) {
    for (const cat of Object.keys(institutionalCatalog[tier] || {})) {
      for (const name of Object.keys(institutionalCatalog[tier][cat] || {})) {
        institutionTierNameEntries += 1;
        distinctInstitutions.add(name);
      }
    }
  }

  return {
    meta: {
      // The public demo world = the frozen landing fixture's town (owner-sanctioned
      // seed lf-033), read from the committed fixture so it can't drift.
      demoWorld: {
        seed: fixture.seed,
        name: fixture.town.name,
        population: fixture.town.population,
      },
    },

    causal: {
      variables: [...SYSTEM_VARIABLES],
      variableCount: SYSTEM_VARIABLES.length,
      // Each variable with its authored label (the engine's own VARIABLE_LABEL) and
      // a plain description of what its 0..100 score captures. The Living-World tab
      // renders these instead of splitting the snake_case id at render time.
      variableEntries: SYSTEM_VARIABLES.map((id) => ({
        id,
        label: MEASURE_NAMES[id] || VARIABLE_LABEL[id],
        description: CAUSAL_VARIABLE_DESC[id],
      })),
      bands: [...CAUSAL_BANDS],
      bandCount: CAUSAL_BANDS.length,
    },

    pressures: {
      kinds: [...PRESSURE_KINDS],
      count: PRESSURE_KINDS.length,
      // Each pressure with its authored label + a description of the 0..1 strain.
      entries: PRESSURE_KINDS.map((id) => ({
        id,
        label: PRESSURE_GLOSSARY[id].label,
        description: PRESSURE_GLOSSARY[id].description,
      })),
    },

    tiers: TIER_ORDER.map((id) => ({
      id,
      label: titleCase(id),
      min: POPULATION_RANGES[id]?.min ?? null,
      max: POPULATION_RANGES[id]?.max ?? null,
    })),

    prosperity: {
      tiers: [...PROSPERITY_TIERS],
      count: PROSPERITY_TIERS.length,
    },

    // Banded concepts render their FULL ladder — every rung NAMED with a one-line
    // reading of how to interpret a settlement at that rung. Names read from the
    // typed tables (PROSPERITY_TIERS / glossary stability+strain+capture); prosperity
    // readings are authored (src/domain/compendium/bandLadders.js), the rest read
    // from the glossary derivation. A new band without a reading fails the walker.
    bandLadders: buildBandLadders(),

    operations: {
      count: Object.keys(OPERATIONS).length,
      exemptCount: Object.keys(EXEMPT_OPERATIONS).length,
      byKlass: Object.values(OPERATIONS).reduce((acc, op) => {
        acc[op.klass] = (acc[op.klass] || 0) + 1;
        return acc;
      }, /** @type {Record<string, number>} */ ({})),
      scopes: [...new Set(Object.values(OPERATIONS).map((op) => op.targetScope))].sort(),
      // Every registered op, in declaration order: its authored label + description
      // (so the Compendium renders a legible name and says what the op does, not just
      // the raw camelCase opType), its class, its scope, whether it leaves a receipt,
      // whether it can be undone. THE trust artifact for ruling 1.
      entries: Object.values(OPERATIONS).map((op) => ({
        opType: op.opType,
        label: op.label,
        description: op.description,
        klass: op.klass,
        slice: op.slice,
        targetScope: op.targetScope,
        receiptRef: op.receiptRef,
        undoToken: op.undoToken,
      })),
    },

    // The premade-deity roster is intentionally absent (owner ruling 2026-07-21: no
    // premade deities; deities enter a world only via custom-content authoring). What
    // the Compendium DOES publish is the doctrine-compliant vocabulary: the four axes a
    // custom deity is authored on, projected from the engine's DEITY_AXIS_EFFECTS single
    // source (never re-typed, so it can never disagree with the engine), each value's
    // effect string carrying its own name. Rank appends its authority lift (never re-typed).
    faith: {
      authorship: 'There are no ready-made gods: each is your own, made in Custom content. Its nature changes the settlements that worship it.',
      axes: [
        { id: 'alignment', label: 'Alignment', lines: [
          DEITY_AXIS_EFFECTS.alignment.good.effect,
          DEITY_AXIS_EFFECTS.alignment.evil.effect,
        ] },
        { id: 'law', label: 'Law', lines: [
          DEITY_AXIS_EFFECTS.law.lawful.effect,
          DEITY_AXIS_EFFECTS.law.chaotic.effect,
        ] },
        // Temperament is derived from the two above; a god's rank is told once, in the part below it.
        { id: 'temperament', label: 'Temperament', lines: [
          'It follows from alignment and law: evil and chaos make a god warlike, good and law make it peaceful.',
          DEITY_AXIS_EFFECTS.temperament.warlike.effect,
          DEITY_AXIS_EFFECTS.temperament.peacelike.effect,
        ] },
      ],
    },

    // World inputs the config picker offers whose HelpPopover deep-links landed on
    // pages that never defined them: the seven terrains (list from the calamity
    // terrain map; readings authored) and the culture vocabulary.
    terrain: Object.keys(DISASTER_TYPE_BY_TERRAIN).map((id) => ({ id, reading: TERRAIN_READINGS[id] })),
    cultures: { values: [...CULTURE_VALUES], note: CULTURE_NOTE },

    // Power family (Wave I): the 13 faction archetypes (from FACTION_ARCHETYPES + authored
    // readings) and the governance-stability base-label vocabulary. The legitimacy ladder
    // rides CD.bandLadders (tab:'power').
    powers: { rows: THE_POWERS.map((x) => ({ ...x })), note: POWERS_NOTE },
    governance: { labels: GOVERNANCE_LABELS.map((g) => ({ ...g })), note: GOVERNANCE_NOTE },

    // Living-World completions (Wave L): settlement birth/death + NPC goal vocabulary.
    lifecycle: { remnants: LIFECYCLE_REMNANTS.map((x) => ({ ...x })), satellites: LIFECYCLE_SATELLITES },
    npcGoals: { entries: NPC_GOALS.map((x) => ({ ...x })), note: NPC_GOAL_NOTE },

    // Power-structure completions (Wave M): transfer causes + corruption machinery.
    powerStructure: {
      transferCauses: RULING_POWER_CAUSES.map((id) => ({ id, label: titleCase(id), reading: TRANSFER_CAUSE_READINGS[id] })),
      note: POWER_STRUCTURE_NOTE,
    },
    governments: { rows: governmentRows(), note: GOVERNMENTS_NOTE },
    corruption: { vectors: CORRUPTION_VECTORS.map((x) => ({ ...x })), note: CORRUPTION_NOTE },

    // Calamity: by owner ruling the mechanics are ONE unified bucket ("The Great
    // Calamity"); the "types" are cosmetic DM flavour. Rendered honestly as such.
    calamity: {
      flavors: Object.entries(DISASTER_FLAVOR_TITLE).map(([key, title]) => ({ key, title })),
      severityBands: Object.entries(CALAMITY_SEVERITY_BANDS).map(([key, v]) => ({
        key, scale: v.scale, kFactor: v.kFactor,
      })),
      terrainMap: Object.entries(DISASTER_TYPE_BY_TERRAIN).map(([terrain, type]) => ({ terrain, type })),
    },

    systems,
    presets,

    // ── Authored taxonomy (no engine source — routed through for one render source) ─
    archetypes: {
      count: ARCHETYPES.length,
      authored: true,
      note: ARCHETYPES_LINE,
      entries: ARCHETYPES.map((a) => ({ name: a.name, desc: a.desc })),
    },
    priorityTurns: { note: PRIORITY_TURNS_LINE, entries: PRIORITY_TURNS.map((a) => ({ name: a.name, desc: a.desc, ...(a.address ? { address: a.address } : {}) })) },

    relationships: {
      count: REL_TYPES.length,
      authored: true,
      entries: REL_TYPES.map((r) => ({ id: r.id, label: r.label, color: r.color, effect: r.effect })),
    },

    // ── V-5 THE CORPUS FACTORY — the owner-approved corpus folded into canon (empty
    // until the owner commits approved candidates to corpusStaging.js). Staged/rejected
    // candidates live only in the runtime store and NEVER reach this artifact. ─────────
    corpus: corpusCompendiumBlock(APPROVED_CORPUS),

    // What each crisis does to prices, and what an abundant and a depleted resource give: baked, for their tables stay off the first page.
    crisisPrices: Object.fromEntries(Object.keys(STRESS_TYPE_MAP).sort().map((id) => [id, crisisPriceRows(id)])),
    landText: landYieldText(),
    // Every kind of tie between two people, under the engine's name for it.
    ties: tieRows(),

    institutions: {
      tierCount: Object.keys(institutionalCatalog).length,
      entryCount: institutionTierNameEntries,
      distinctNames: distinctInstitutions.size,
    },
  };
}

// ── Deterministic emit: objects pretty (one key/line), arrays-of-objects compact
// (one object/line) so the file stays diff-friendly AND well under the 800-line
// domain max-lines ceiling (164 ops → 164 lines, not ~1,300). ────────────────────
function emit(value, indent) {
  const pad = '  '.repeat(indent);
  const padIn = '  '.repeat(indent + 1);
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    // Arrays of primitives render inline; arrays of objects one-per-line compact.
    if (value.every((v) => v === null || typeof v !== 'object')) return JSON.stringify(value);
    return `[\n${value.map((v) => padIn + JSON.stringify(v)).join(',\n')}\n${pad}]`;
  }
  if (value && typeof value === 'object') {
    const keys = Object.keys(value);
    if (keys.length === 0) return '{}';
    const body = keys
      .map((k) => `${padIn}${JSON.stringify(k)}: ${emit(value[k], indent + 1)}`)
      .join(',\n');
    return `{\n${body}\n${pad}}`;
  }
  return JSON.stringify(value);
}

/**
 * Render the generated JS module string. Pure + deterministic — the freshness test
 * diffs the committed file against this exact output.
 * @returns {string}
 */
export function buildCompendiumData() {
  const data = buildCompendiumDataObject();
  const lines = [];
  lines.push('// GENERATED FILE — DO NOT EDIT BY HAND.');
  lines.push('// Source of truth: the engine registries (causalState, signalRegistry,');
  lines.push('// constants, operationRegistry, calamity, simulationRules) + the authored');
  lines.push('// catalogData taxonomy.');
  lines.push('// Regenerate: npm run gen:compendium-data');
  lines.push('// Pinned by tests/docs/compendiumDataFreshness.test.js (byte-identity + parity).');
  lines.push('//');
  lines.push('// THE REGISTRY-RENDER LAW: every enumerable and every count the public');
  lines.push('// Compendium shows renders from this artifact, so a divergent constant fails CI.');
  lines.push('');
  lines.push(`export const COMPENDIUM_DATA = Object.freeze(${emit(data, 0)});`);
  lines.push('');
  return lines.join('\n');
}

function main() {
  const js = buildCompendiumData();
  writeFileSync(DATA_PATH, js);
  const d = buildCompendiumDataObject();
  process.stdout.write(
    `[generate-compendium-data] wrote ${DATA_PATH} ` +
    `(${d.causal.variableCount} vars · ${d.pressures.count} pressures · ` +
    `${d.operations.count} ops)\n`,
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
