/**
 * domain/worldPulse/realmEvents.js — realm-scope arc synthesis.
 *
 * Most pulse outcomes are settlement- or relationship-scoped. This recognizes
 * when the SAME stressor grips several settlements at once and promotes it to a
 * named, realm-scope Wizard News arc ("The Great Hunger", "The War") — the
 * payoff a DM wants from a *regional* engine. Deterministic + explainable; it
 * reads the post-tick world state and emits Wizard-News-shaped entries.
 */

import { settlementCaptureState } from './factionCapture.js';
import { deityDisplayNameFromRef } from '../display/deityNames.js';
// STYLE-2 C2 (SW-12): the realm and pantheon lines carry variants by vantage, chosen by the house
// idiom — the zero-import selection kernel keyed on the entry's own stable id.
import { pickLine } from './proseSelection.js';
import { stressorReaderNounIndefinite } from './stressorsCore.js';
import { listWords } from '../nounNumber.js';
/** The slots a prose line fills (STYLE-2 SW-12). @typedef {Record<string, string>} RealmLineSlots */
const COUNT_WORDS = Object.freeze(['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']);
/** @param {number} n */
const countWord = (n) => COUNT_WORDS[n] || String(n);
// The realm crisis summary: how many places share it (the places are held only as ids here).
const REALM_STRESSOR_SUMMARY = Object.freeze([
  (/** @type {RealmLineSlots} */ x) => `${x.Label} has taken hold in ${x.n} places at once.`,
  (/** @type {RealmLineSlots} */ x) => `${x.Label} now reaches ${x.n} places across the realm.`,
  (/** @type {RealmLineSlots} */ x) => `In ${x.n} places at once, people are living through ${x.label}.`,
  (/** @type {RealmLineSlots} */ x) => `${x.Label} is no longer one place's trouble: ${x.n} places share it.`,
]);
const ASCENDANCY_REASON = Object.freeze([
  (/** @type {RealmLineSlots} */ x) => `More places keep ${x.name}'s rite than any other god's.`,
  (/** @type {RealmLineSlots} */ x) => `No other god is kept in as many places as ${x.name}.`,
  (/** @type {RealmLineSlots} */ x) => `${x.name}'s rite is kept in more places than any rival's, and has been for some time.`,
]);
const TWILIGHT_REASON = Object.freeze([
  (/** @type {RealmLineSlots} */ x) => `Few places still keep ${x.name}'s rite.`,
  (/** @type {RealmLineSlots} */ x) => `${x.name}'s rite is kept in only a few places now.`,
  (/** @type {RealmLineSlots} */ x) => `The places that kept ${x.name}'s rite have mostly turned to other gods.`,
]);

const REALM_STRESSOR_THRESHOLD = 3;

// ── Compound signatures ───────────────────────────────────────────────────
// Named CROSS-TYPE combos: when one settlement is gripped by all the listed
// stressor types at once, the combination is a story of its own, not two
// independent headlines. Longest match wins per settlement — a town under
// God's Abandonment is not ALSO separately under The Wasting.
// `requiresCapture` additionally gates on the settlement's criminal capture
// ladder (corrupted or worse): the guild has to actually hold something
// before the combination reads as a shadow government.

const COMPOUND_SIGNATURES = Object.freeze([
  {
    key: 'gods_abandonment',
    label: "God's Abandonment",
    types: ['famine', 'disease_outbreak', 'religious_conversion_fracture'],
    summary: 'Hunger, plague, and a fracturing faith feed one another. Flagellants walk the streets, scapegoats are named from pulpits, and prophets nobody ordained gather the desperate.',
    hooks: [
      'A flagellant movement marches between the afflicted settlements.',
      'A minority is being blamed from the pulpits.',
      'A false prophet is gathering the desperate.',
    ],
  },
  {
    key: 'the_wasting',
    label: 'The Wasting',
    types: ['famine', 'disease_outbreak'],
    summary: 'The hungry sicken faster and the sick cannot work the fields. Each crisis lengthens the other.',
    hooks: [
      'Healers are rationing care by who can still work.',
      'Grain wagons need armed escorts past the quarantine lines.',
    ],
  },
  {
    key: 'starving_city',
    label: 'The Starving City',
    types: ['siege', 'famine'],
    summary: 'The blockade holds and the granaries empty. Surrender pressure mounts with every meal that does not come.',
    hooks: [
      'Those who want to surrender are counting the remaining stores aloud.',
      'Smugglers name their price for a way through the lines.',
    ],
  },
  {
    key: 'calling_of_debts',
    label: 'The Calling of Debts',
    types: ['market_shock', 'indebtedness'],
    summary: 'The crash makes every debt unpayable, and the creditors are calling them anyway.',
    hooks: [
      'Creditors are seizing pledged property ahead of rivals.',
      'A debtors’ league is forming with nothing left to lose.',
    ],
  },
  {
    key: 'shadow_court',
    label: 'The Shadow Court',
    types: ['criminal_corridor', 'infiltration'],
    requiresCapture: true,
    summary: 'The corridor moves the goods, the agents hold the offices, and the captured powers sign whatever is put in front of them.',
    hooks: [
      'Petitions to the council are answered faster through the guild.',
      'An honest clerk has a ledger that maps the whole arrangement.',
    ],
  },
]);

const REALM_LABELS = Object.freeze({
  famine: 'The Great Hunger',
  siege: 'The War',
  wartime: 'The War',
  occupation: 'The Occupation',
  insurgency: 'The Uprising',
  slave_revolt: 'The Uprising',
  disease_outbreak: 'The Plague',
  mass_migration: 'The Great Migration',
  political_fracture: 'The Succession Crisis',
  succession_void: 'The Succession Crisis',
  market_shock: 'The Great Depression',
  indebtedness: 'The Debt Crisis',
  monster_raider_pressure: 'The Raiding',
  criminal_corridor: 'The Crime Wave',
  religious_conversion_fracture: 'The Schism',
  magical_instability: 'The Arcane Turmoil',
  magic_deadzone: 'The Great Silence',
});

const ACTIVE_STAGES = new Set(['active', 'emerging', 'peaking', 'easing']);

// War-shaped stressor types whose realm membership must count the BELLIGERENTS
// (instigators + supporters + the besieged), not just the besieged victim. A
// 4-attacker-vs-1 coalition siege touches ONE victim — so the old victim-only
// `affectedSettlementIds` count never crossed the realm threshold. The coalition
// (the besiegers) comes from the regional graph's confirmed war_front channels
// INTO each affected victim; the union of besiegers + victims is the war's true
// participant set.
const WAR_SHAPED_TYPES = new Set(['siege', 'wartime', 'occupation']);

/**
 * The confirmed war_front SOURCES (besiegers) pointing INTO any of the given
 * victim ids, from a regional graph. Codepoint-sorted, deduped. Tolerates an
 * absent graph / channels (returns []).
 * @param {any} regionalGraph
 * @param {Set<string>} victimIds
 * @returns {string[]}
 */
function besiegersInto(regionalGraph, victimIds) {
  const channels = Array.isArray(regionalGraph?.channels) ? regionalGraph.channels : [];
  /** @type {Set<string>} */
  const out = new Set();
  for (const channel of channels) {
    if (channel?.type !== 'war_front') continue;
    if (channel.status !== 'confirmed') continue;
    if (channel.from == null || channel.to == null) continue;
    if (!victimIds.has(String(channel.to))) continue;
    out.add(String(channel.from));
  }
  return [...out].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

/**
 * Detect named cross-type stressor combinations per settlement.
 * Pure + deterministic; reads worldState.stressors (+ factionStates for the
 * capture-gated signatures). Returns Wizard-News-shaped entries.
 *
 * @param {Object} [args]
 * @param {any} [args.worldState]
 * @param {number} [args.tick]
 * @param {(string|null)} [args.now]
 */
export function synthesizeCompoundSignatures({ worldState, tick = 0, now = null } = {}) {
  const stressors = worldState?.stressors || [];
  const typesBySettlement = new Map();
  const severityByKey = new Map();
  for (const s of stressors) {
    if (!ACTIVE_STAGES.has(s.lifecycleStage || 'active')) continue;
    for (const id of s.affectedSettlementIds || []) {
      const sid = String(id);
      const set = typesBySettlement.get(sid) || new Set();
      set.add(s.type);
      typesBySettlement.set(sid, set);
      const key = `${sid}:${s.type}`;
      severityByKey.set(key, Math.max(severityByKey.get(key) || 0, s.severity || 0));
    }
  }

  // Longest signature first; once a settlement matches, its member types are
  // consumed so subset signatures don't double-report the same crisis.
  const ordered = [...COMPOUND_SIGNATURES].sort((a, b) => b.types.length - a.types.length);
  const matchedBySignature = new Map();
  const consumed = new Map(); // settlementId -> Set of consumed types
  for (const signature of ordered) {
    for (const [sid, typeSet] of typesBySettlement) {
      const used = consumed.get(sid) || new Set();
      const allPresent = signature.types.every(t => typeSet.has(t) && !used.has(t));
      if (!allPresent) continue;
      if (signature.requiresCapture) {
        const capture = settlementCaptureState(worldState?.factionStates, sid);
        if (!['corrupted', 'capture'].includes(capture)) continue;
      }
      const list = matchedBySignature.get(signature.key) || [];
      list.push(sid);
      matchedBySignature.set(signature.key, list);
      const nextUsed = consumed.get(sid) || new Set();
      for (const t of signature.types) nextUsed.add(t);
      consumed.set(sid, nextUsed);
    }
  }

  const entries = [];
  for (const signature of ordered) {
    const settlementIds = matchedBySignature.get(signature.key);
    if (!settlementIds?.length) continue;
    const ids = [...settlementIds].sort();
    const severity = Math.min(1, ids.reduce((max, sid) => {
      const memberAvg = signature.types
        .reduce((sum, t) => sum + (severityByKey.get(`${sid}:${t}`) || 0), 0) / signature.types.length;
      return Math.max(max, memberAvg);
    }, 0) + 0.1); // the combination is worse than its average member
    entries.push({
      id: `wizard_news.${tick}.compound.${signature.key}`,
      tick,
      scope: ids.length >= REALM_STRESSOR_THRESHOLD ? 'realm' : 'regional',
      significance: 'major',
      score: 78 + ids.length * 2,
      headline: `${signature.label}: ${listWords(signature.types.map(stressorReaderNounIndefinite))} at once`,
      summary: signature.summary,
      kind: 'compound',
      impactKind: `compound_${signature.key}`,
      channelType: null,
      severity,
      settlementIds: ids,
      impactIds: [],
      channelIds: [],
      reasons: [
        ...signature.hooks,
      ],
      tags: ['world_pulse', 'compound', signature.key, ...signature.types],
      createdAt: now,
    });
  }
  return entries;
}

// ── Pantheon realm arcs ─────────────────────────────────────────────────────
// A deity crossing INTO 'major' is the campaign-epic payoff — "The Ascendancy of
// X". A deity falling TO 'cult' is "The Twilight of X". A minor↔minor drift is not
// realm news. These are synthesized from the per-tick CHANGES the pantheon ratchet
// emits, NOT re-derived from the ledger (so an Ascendancy fires ONCE, on the
// crossing tick, never re-emitted every tick the deity holds major). Gated by
// religion activity at the call site.
//
// ⛔ LOSING THE LAST SEAT IS A SEPARATE KIND, NOT THE TWILIGHT. The Twilight arm
// keys on a tier CROSSING and can never see a seat count, so a creed already at the
// cult floor leaves the realm entirely without moving a tier — measured, and it is
// the gap WF-1c's third arm below fills. That arm is flag-gated at the kernel and
// keys on the row's own last-seat flag; it never re-reads seats here.
//
// The Twilight's salience is named once below and read by BOTH the Twilight arm and
// the extinction arm. ⛔ NO THIRD VALUE IS AUTHORED: the extinction is the Twilight's
// terminal case and takes its salience class BY DERIVATION from these live constants,
// so the beat lands owing no owner value signature. Drift is falsifiable by pins that
// already exist — the sibling ascendancy score is asserted across three realmMult arms.
const TWILIGHT_SCORE = 84;
const TWILIGHT_SEVERITY = 0.78;

/**
 * A human display name for a deity ref, given the pre-tick snapshot to resolve it.
 * The authored name wins whenever a settlement still carries the creed; otherwise
 * the estate's shared floor renders the whole slug (e.g. 'custom:lu_vael' → 'Lu Vael').
 * @param {any} snapshot
 * @param {any} deityId
 * @returns {string}
 */
function deityNameForRef(snapshot, deityId) {
  const items = Array.isArray(snapshot?.settlements) ? snapshot.settlements : [];
  for (const item of items) {
    const deity = item?.settlement?.config?.primaryDeitySnapshot;
    if (!deity) continue;
    const ref = deity._deityRef || deity.primaryDeityRef || (deity.name ? `deity:${deity.name}` : null);
    if (String(ref) === String(deityId) && deity.name) return String(deity.name);
  }
  // ⭐ THE ESTATE'S ONE SHARED FLOOR, NOT A THIRD PRIVATE COPY (WF-1f, ODQ §326.4).
  // `realmArcSummary.js` and `worldSnapshotPublic.js` each paid the lossy tail-pop —
  // which kept only the ref's LAST token and printed "Father" for a war-father slug —
  // and both converged on `deityDisplayNameFromRef`. This was the third producer still
  // carrying the private copy; it now reads the same resolver, so the three cannot drift.
  return deityDisplayNameFromRef(deityId);
}

/**
 * Synthesize "The Ascendancy of X" / "The Twilight of X" realm arcs from this
 * tick's pantheon tier changes. An ascendancy fires when a deity reaches 'major';
 * a twilight when a deity falls TO 'cult'. Codepoint-sorted by deity id (stable).
 *
 * @param {Object} [args]
 * @param {Array<{deityId:string, from:string, to:string, lastSeat?:boolean}>} [args.changes]
 *   WF-1c widens this array by one OPTIONAL boolean and not at all in `from`/`to`. A
 *   last-seat row carries `from === to`, so the two tier predicates below — which each
 *   require `from !== to` — are provably blind to it.
 * @param {any} [args.snapshot]  the pre-tick snapshot, to resolve deity names.
 * @param {number} [args.tick]
 * @param {(string|null)} [args.now]
 * @param {number} [args.realmMult]  Phase 4 W-F7 amplified-site #10 (narrative
 *   salience): the realm-piety multiplier scales each arc's SIGNIFICANCE WEIGHT
 *   (score) — a pantheon crossing in a devout realm ranks higher, in a secular one
 *   lower. Exactly 1.0 when faith-spread is off / no realm (realmPietyMult is
 *   toggle-gated), so a deity-free or spread-off pulse is byte-identical. The E4
 *   feed-distribution caps (normalizeEntry round + sortEntries + MAX_ENTRIES slice)
 *   then apply UNCHANGED: significance stays 'major', so salience can REORDER the
 *   feed but never lets a news TYPE breach its share gate (it never floods).
 * @returns {Array<Object>} Wizard-News-shaped realm entries (may be empty)
 */
export function synthesizePantheonArcs({ changes = [], snapshot = null, tick = 0, now = null, realmMult = 1 } = {}) {
  if (!Array.isArray(changes) || !changes.length) return [];
  const g = Number.isFinite(realmMult) && realmMult > 0 ? realmMult : 1;
  const entries = [];
  const ordered = [...changes].sort((a, b) => (String(a.deityId) < String(b.deityId) ? -1 : String(a.deityId) > String(b.deityId) ? 1 : 0));
  for (const change of ordered) {
    const lastSeat = change.lastSeat === true;
    const ascendancy = change.to === 'major' && change.from !== 'major';
    const twilight = change.to === 'cult' && change.from !== 'cult';
    if (!ascendancy && !twilight && !lastSeat) continue;
    // ⭐ THE LEGIBILITY LIMIT WF-1c DECLARED IS NOW CURED (RAISED-B, taken as WF-1f). A
    // creed that lost its last seat is carried by NO settlement, so every extinction beat
    // reaches this helper's floor rather than its snapshot scan. The floor used to keep
    // only the ref's last token, printing one word for a `custom:<slug>` creed; it is now
    // the shared resolver, so the whole slug is rendered. What it still cannot recover is
    // the casing and punctuation the slug itself destroyed — only an authored name carried
    // on a live snapshot, or a display name persisted at mint, holds those.
    const name = deityNameForRef(snapshot, change.deityId);
    if (lastSeat) {
      entries.push({
        id: `wizard_news.${tick}.pantheon.extinction.${stablePantheonPart(change.deityId)}`,
        tick,
        scope: 'realm',
        significance: 'major',
        score: Math.round(TWILIGHT_SCORE * g),
        headline: `The Last Altar of ${name}`,
        summary: `No place in the realm still keeps ${name}'s rite. The last altar is cold, and its priests have gone to other temples.`,
        kind: 'pantheon',
        impactKind: 'pantheon_extinction',
        channelType: null,
        severity: TWILIGHT_SEVERITY,
        settlementIds: [],
        impactIds: [],
        channelIds: [],
        reasons: [
          `${name} holds no seat anywhere in the realm.`,
          'The last place that kept the rite has turned to another god.',
        ],
        tags: ['world_pulse', 'pantheon', 'extinction', String(change.deityId)],
        createdAt: now,
      });
    } else if (ascendancy) {
      entries.push({
        id: `wizard_news.${tick}.pantheon.ascendancy.${stablePantheonPart(change.deityId)}`,
        tick,
        scope: 'realm',
        significance: 'major',
        score: Math.round(86 * g),
        headline: `The Ascendancy of ${name}`,
        summary: `${name} has risen to a major power in the realm's pantheon. Temples multiply, rivals bend the knee, and the faithful walk the roads in numbers.`,
        kind: 'pantheon',
        impactKind: 'pantheon_ascendancy',
        channelType: null,
        severity: 0.8,
        settlementIds: [],
        impactIds: [],
        channelIds: [],
        reasons: [pickLine(ASCENDANCY_REASON, `wizard_news.${tick}.pantheon.ascendancy.${stablePantheonPart(change.deityId)}`, { name })],
        tags: ['world_pulse', 'pantheon', 'ascendancy', String(change.deityId)],
        createdAt: now,
      });
    } else {
      entries.push({
        id: `wizard_news.${tick}.pantheon.twilight.${stablePantheonPart(change.deityId)}`,
        tick,
        scope: 'realm',
        significance: 'major',
        score: Math.round(TWILIGHT_SCORE * g),
        headline: `The Twilight of ${name}`,
        summary: `${name} has fallen to a cult: abandoned altars, scattered clergy, and a faith remembered more than practised.`,
        kind: 'pantheon',
        impactKind: 'pantheon_twilight',
        channelType: null,
        severity: TWILIGHT_SEVERITY,
        settlementIds: [],
        impactIds: [],
        channelIds: [],
        reasons: [pickLine(TWILIGHT_REASON, `wizard_news.${tick}.pantheon.twilight.${stablePantheonPart(change.deityId)}`, { name })],
        tags: ['world_pulse', 'pantheon', 'twilight', String(change.deityId)],
        createdAt: now,
      });
    }
  }
  return entries;
}

/**
 * A filesystem-safe, codepoint-stable id part for a deity ref.
 * @param {any} deityId
 * @returns {string}
 */
function stablePantheonPart(deityId) {
  return String(deityId || 'deity')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60) || 'deity';
}

/**
 * @param {Object} [args]
 * @param {any} [args.worldState]  post-tick world state (reads `stressors`)
 * @param {number} [args.tick]
 * @param {(string|null)} [args.now]
 * @param {any} [args.regionalGraph]  the live regional graph — its confirmed
 *   war_front channels name the besieging COALITION for war-shaped stressors, so
 *   "The War" counts instigators + supporters, not just the besieged victim.
 *   Absent ⇒ war-shaped stressors fall back to victim-count (legacy).
 * @returns {Array<Object>} Wizard-News-shaped realm entries (may be empty)
 */
export function synthesizeRealmEvents({ worldState, tick = 0, now = null, regionalGraph = null } = {}) {
  const compoundEntries = synthesizeCompoundSignatures({ worldState, tick, now });
  const stressors = worldState?.stressors || [];
  const byType = new Map();
  for (const s of stressors) {
    if (!ACTIVE_STAGES.has(s.lifecycleStage || 'active')) continue;
    const set = byType.get(s.type) || new Set();
    for (const id of s.affectedSettlementIds || []) set.add(String(id));
    byType.set(s.type, set);
  }
  // Count the COALITION for war-shaped types. The membership the realm
  // threshold tests is the union of the besieged victims AND the war_front
  // besiegers into them (instigators + supporters). This is what makes a
  // 4-vs-1 coalition siege promote to "The War" — the old victim-only count
  // saw a single besieged settlement and never crossed the threshold.
  for (const type of WAR_SHAPED_TYPES) {
    const victims = byType.get(type);
    if (!victims) continue;
    for (const besieger of besiegersInto(regionalGraph, victims)) victims.add(besieger);
  }

  const entries = [];
  for (const [type, settlements] of byType) {
    if (settlements.size < REALM_STRESSOR_THRESHOLD) continue;
    const human = String(type).replace(/_/g, ' ');
    // STYLE-2 C2 (SW-12): an unlabelled type spreads across the realm (never "Realm-wide X grips the realm").
    const named = /** @type {Record<string, string>} */ (REALM_LABELS)[type] || null;
    const Human = `${human.charAt(0).toUpperCase()}${human.slice(1)}`;
    const ids = [...settlements].sort();
    entries.push({
      id: `wizard_news.${tick}.realm.${type}`,
      tick,
      scope: 'realm',
      significance: 'major',
      score: 80 + settlements.size,
      headline: named ? `${named} grips the realm` : `${Human} spreads across the realm`,
      summary: pickLine(REALM_STRESSOR_SUMMARY, `wizard_news.${tick}.realm.${type}`, {
        Label: named || Human, label: named ? named.replace(/^The /, 'the ') : human, n: countWord(settlements.size),
      }),
      kind: 'realm',
      impactKind: `realm_${type}`,
      channelType: null,
      severity: Math.min(1, 0.6 + settlements.size * 0.08),
      settlementIds: ids,
      impactIds: [],
      channelIds: [],
      // The two receipts (the count, the scope promotion) restated the summary and the machinery: struck.
      reasons: [],
      tags: ['world_pulse', 'realm', type],
      createdAt: now,
    });
  }
  return [...compoundEntries, ...entries];
}
