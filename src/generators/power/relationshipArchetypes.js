/**
 * power/relationshipArchetypes.js — select the relationship archetype (a
 * STRESS_ECONOMIC_EFFECTS entry) between two factions from their category
 * pair, power gap, personalities and active stress flags.
 */
import { random as _rng } from '../../kernel/rngContext.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { HANDLER_TIE_ARCHETYPES, REVERSED_TIE, STRESS_ECONOMIC_EFFECTS, TIE_TEMPER } from '../../data/npcData.js';
import { drawDeclared } from '../../domain/facts/drawDeclared.js';
import { notePresumption, withPresumptionLedger } from '../../domain/facts/presumptionLedger.js';

export const computeRelTension = (factionA, factionB, stressFlags, instFlags) => {
  const categoryPair = [factionA.category, factionB.category].sort().join('_'),
    powerDiff = factionA.power - factionB.power;
  if (stressFlags.merchantCriminalBlur && categoryPair.includes('economy') && categoryPair.includes('criminal'))
    return _rng() < 0.6 ? STRESS_ECONOMIC_EFFECTS.econ_crim_blur : STRESS_ECONOMIC_EFFECTS.econ_crim_exploitation;
  if (stressFlags.stateCrime && categoryPair.includes('military') && categoryPair.includes('criminal'))
    return STRESS_ECONOMIC_EFFECTS.mil_crim_corruption;
  if (!stressFlags.stateCrime && categoryPair.includes('military') && categoryPair.includes('criminal'))
    return instFlags.militaryEffective > instFlags.criminalEffective
      ? STRESS_ECONOMIC_EFFECTS.mil_crim_suppression
      : STRESS_ECONOMIC_EFFECTS.mil_crim_corruption;
  if (stressFlags.merchantArmy && categoryPair.includes('economy') && categoryPair.includes('military'))
    return STRESS_ECONOMIC_EFFECTS.econ_mil_contract;
  if (stressFlags.crusaderSynthesis && categoryPair.includes('religious') && categoryPair.includes('military'))
    return STRESS_ECONOMIC_EFFECTS.rel_mil_crusader;
  if (stressFlags.religiousFraud && categoryPair.includes('religious') && categoryPair.includes('criminal'))
    return STRESS_ECONOMIC_EFFECTS.rel_crim_fraud;
  if (stressFlags.arcaneBlackMarket && categoryPair.includes('magic') && categoryPair.includes('criminal'))
    return STRESS_ECONOMIC_EFFECTS.mag_crim_market;
  if (categoryPair.includes('government') && categoryPair.includes('economy') && instFlags.economyOutput > 65)
    return STRESS_ECONOMIC_EFFECTS.gov_econ_dependence;
  if (categoryPair.includes('government') && categoryPair.includes('military')) {
    const roll = _rng();
    return roll < 0.35
      ? STRESS_ECONOMIC_EFFECTS.gov_mil_friction
      : roll < 0.6
        ? STRESS_ECONOMIC_EFFECTS.wary_alliance
        : roll < 0.8
          ? STRESS_ECONOMIC_EFFECTS.genuine_respect
          : STRESS_ECONOMIC_EFFECTS.peer_rivalry;
  }
  // TIES 2 (the chair's ruling of 06:13 UTC on 2026-12-21): THE GAP LEANS. A pair four or more apart in power takes its
  // one number, as before, on the weighted table with mentor and debt leaned; it is no longer always one of the two.
  if (Math.abs(powerDiff) >= 4) return rollWeighted(instFlags, GAP_LEANS);
  const getPersonality = (faction) => {
      const personality = faction.personality;
      return personality
        ? Array.isArray(personality)
          ? personality.join(' ')
          : [personality.dominant, personality.flaw, personality.modifier].filter(Boolean).join(' ')
        : '';
    },
    personalityA = getPersonality(factionA),
    personalityB = getPersonality(factionB),
    bothArrogant = personalityA.includes('arrogant') && personalityB.includes('arrogant'),
    bothGreedy = personalityA.includes('greedy') && personalityB.includes('greedy'),
    eitherPragmatic = personalityA.includes('pragmatic') || personalityB.includes('pragmatic');
  if (bothArrogant || bothGreedy || (factionA.category === factionB.category && _rng() < 0.2))
    return STRESS_ECONOMIC_EFFECTS.peer_rivalry;
  // TIES 2 (the same ruling): A PRAGMATIC CARD LEANS the table to leverage; it no longer forces it.
  return rollWeighted(instFlags, eitherPragmatic ? PRAGMATIC_LEANS : NO_LEANS);
};

// TIES 2 (the chair's ruling of 06:13 UTC on 2026-12-21, under the owner's order "Update and expand ties and quarrels"):
// the kinds each forced test leans, now that it gives way to the table. The lean itself is one figure, in `rollWeighted`.
const NO_LEANS = Object.freeze([]);
const GAP_LEANS = Object.freeze(['mentor_legacy', 'old_debt']);
const PRAGMATIC_LEANS = Object.freeze(['mutual_leverage']);
/**
 * The roll's weighted table: one number of the stream; the kinds named in `leans` weigh three times their own.
 * @param {any} instFlags @param {ReadonlyArray<string>} leans
 */
const rollWeighted = (instFlags, leans) => {
  const weightedArchetypes = [
      ['wary_alliance', 2],
      ['mutual_leverage', 1.8],
      ['genuine_respect', 1.5],
      ['peer_rivalry', 1.5],
      ['old_debt', 1.2],
      ['bitter_history', 0.8 * (instFlags.criminalEffective / 50)],
      ['family_complication', 0.7],
      ['mentor_legacy', 0.8],
    ].map(([key, weight]) => ({
      archetype: /** @type {Record<string, any>} */ (STRESS_ECONOMIC_EFFECTS)[/** @type {string} */ (key)],
      weight: /** @type {number} */ (weight) * (leans.includes(/** @type {string} */ (key)) ? 3.0 : 1),
    })),
    totalWeight = weightedArchetypes.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = _rng() * totalWeight;
  for (const { archetype, weight } of weightedArchetypes) {
    roll -= weight;
    if (roll <= 0) return archetype;
  }
  return STRESS_ECONOMIC_EFFECTS.wary_alliance;
};

/**
 * THE HANDLER TIE'S KIND (ALLEGIANCE-CAR1, the design §1.5): from the vector already on the agent's card, never
 * re-rolled — greed and hunger for status a SILENT PARTNERSHIP, forbidden patron THE PATRON NO ONE NAMES,
 * fanaticism SWORN TO THE CAUSE, fear HELD OVER THEM by one of four leverage sub-kinds (drawn by the caller on the
 * agent's own tie fork).
 */
export const HANDLER_LEVERAGE_KINDS = Object.freeze(['debt', 'secret', 'crime', 'loved']);
/**
 * @param {string} vector the allegiance's vector @param {string} [leverage] one of HANDLER_LEVERAGE_KINDS (fear only)
 * @returns {any} a HANDLER_TIE_ARCHETYPES entry
 */
export const handlerArchetypeFor = (vector, leverage = 'debt') => {
  if (vector === 'fear') return HANDLER_TIE_ARCHETYPES[`handler_leverage_${HANDLER_LEVERAGE_KINDS.includes(leverage) ? leverage : 'debt'}`];
  if (vector === 'forbidden_patron') return HANDLER_TIE_ARCHETYPES.handler_patron;
  if (vector === 'fanaticism') return HANDLER_TIE_ARCHETYPES.handler_cause;
  return HANDLER_TIE_ARCHETYPES.handler_partnership;
};

/** The archetype's key in either table (the stress table's first; the handler table's beside it). @param {unknown} archetype @returns {string | undefined} */
const archetypeKeyOf = (archetype) => Object.entries(STRESS_ECONOMIC_EFFECTS).find(([, value]) => value === archetype)?.[0]
  ?? Object.entries(HANDLER_TIE_ARCHETYPES).find(([, value]) => value === archetype)?.[0];

/**
 * GOALS-1 (GR3 for ties, the chair's ruling of 2026-11-20 10:28 UTC): an archetype's HEAD, the count of its variants
 * before any reserve (`npcData.js :: pairProse`). The head is frozen: the cycle, the lines that name both parties and
 * the pool today's resolution reads are the first `head` indices only, so a reserve moves no tie that today's code deals.
 * @param {any} archetype @returns {number}
 */
const headOf = (archetype) => archetype.tension.head ?? archetype.tension.size;

/** Two stand-in names no generated NPC carries, for reading which lines name both parties. */
const PARTY_A = { name: 'Party-A-of-the-tie' };
const PARTY_B = { name: 'Party-B-of-the-tie' };
/** @type {WeakMap<object, number[]>} */
const bothNamedCache = new WeakMap();
/** The indices of an archetype's HEAD tension lines that name BOTH parties (pure; cached per archetype). */
const bothNamedTensions = (archetype) => {
  let indices = bothNamedCache.get(archetype);
  if (!indices) {
    indices = [];
    for (let index = 0; index < headOf(archetype); index++) {
      const line = archetype.tension(PARTY_A, PARTY_B, index);
      if (line.includes(PARTY_A.name) && line.includes(PARTY_B.name)) indices.push(index);
    }
    bothNamedCache.set(archetype, indices);
  }
  return indices;
};

/** @type {WeakMap<object, ReadonlyArray<Readonly<{ id: number, needs: string[], excludes: string[], crisis: string[], trust?: 'none' | 'full' }>>>} BAR2-PEOPLE (PP4): a row's trust */
const pairPoolCache = new WeakMap();
/**
 * An archetype's tie indices as one declared pool: index i declares what its desc row
 * (`desc.lines[i % n]`) and its tension row (`tension.lines[i % m]`) declare, together (pure;
 * cached per archetype; frozen, so `drawDeclared` caches whether it declares at all). No tie row
 * declares a crisis (CENSUS-4c's ledger), so the union is a plain union.
 * @param {any} archetype
 */
/**
 * BAR2-PEOPLE (PP4, the chair's ruling of 2026-11-15, vetoable by the owner): ONE HOME FOR A PAIR'S TRUST. A line that
 * states the pair's trust declares it (`trust: 'none'` "neither trusts the other at all"; `trust: 'full'` "trust
 * completely", "trusts <B>'s word over any written contract"); a pair's later tie of another kind is admitted only where
 * its line agrees with what the pair's first trust line stated (Weihu: Tian Ma and Xiao Gao "cooperate efficiently and
 * neither trusts the other at all" and "disagree often and trust completely"). Draw-free: the refused index resolves
 * like a held one. @param {ReadonlyArray<any>} lines @param {number} i @returns {'none' | 'full' | undefined}
 */
const trustOfRow = (lines, i) => {
  const row = lines.length ? lines[i % lines.length] : null;
  return row && typeof row === 'object' && (row.trust === 'none' || row.trust === 'full') ? row.trust : undefined;
};
export const tiePairPool = (archetype) => {
  let pool = pairPoolCache.get(archetype);
  if (!pool) {
    const descLines = archetype.desc?.lines ?? [];
    const tensionLines = archetype.tension?.lines ?? [];
    /** @param {ReadonlyArray<any>} lines @param {number} i @param {'needs'|'excludes'|'crisis'} f @returns {string[]} */
    const field = (lines, i, f) => {
      const row = lines.length ? lines[i % lines.length] : null;
      return row && typeof row === 'object' && Array.isArray(row[f]) ? row[f] : [];
    };
    pool = Object.freeze(Array.from({ length: archetype.tension.size }, (_, id) => Object.freeze({
      id,
      needs: [...field(descLines, id, 'needs'), ...field(tensionLines, id, 'needs')],
      excludes: [...field(descLines, id, 'excludes'), ...field(tensionLines, id, 'excludes')],
      crisis: [...field(descLines, id, 'crisis'), ...field(tensionLines, id, 'crisis')],
      trust: trustOfRow(descLines, id) ?? trustOfRow(tensionLines, id),
    })));
    pairPoolCache.set(archetype, pool);
  }
  return pool;
};
/** @type {WeakMap<object, ReadonlyArray<any>>} */
const headPoolCache = new WeakMap();
/** GOALS-1 (GR3): the pool's first `head` rows (the pool itself where the reserve is empty; frozen, cached). @param {any} archetype */
const tieHeadPool = (archetype) => {
  const pool = tiePairPool(archetype);
  const head = headOf(archetype);
  if (head >= pool.length) return pool;
  let slice = headPoolCache.get(archetype);
  if (!slice) {
    slice = Object.freeze(pool.slice(0, head));
    headPoolCache.set(archetype, slice);
  }
  return slice;
};
/** A non-negative remainder. @param {number} n @param {number} m */
const mod = (n, m) => ((n % m) + m) % m;
/**
 * A resolution with its presumption notes KEPT ASIDE (`people/goals.js :: quiet`'s shape), so the ledger
 * (`cert:false-presumption`) records the line the tie prints, never a candidate passed over.
 * @template T @param {() => T} fn @returns {{ result: T, notes: any[] }}
 */
const quiet = (fn) => {
  /** @type {any[]} */
  const notes = [];
  const { result } = withPresumptionLedger(fn, /** @type {any} */ (notes));
  return { result, notes };
};

/**
 * GS-1 (ODQ §934.101): THE TIE-PROSE DRAW, WITHOUT REPLACEMENT PER SETTLEMENT. One draw per
 * `drawTies` call (one town; people/ties.js — the retired `generateRelationships` drew here before). The first tie of an archetype opens at a draw-free
 * fnv offset keyed on its own directed pair; each further tie of that archetype in the town takes
 * the next variant, so no description or tension line repeats on the page until the archetype's
 * whole pool is spent. Past that point the draw cycles through the lines that name BOTH parties
 * (when the pool has any), so an overflow tie can share a template with an earlier one but never
 * print the same sentence. ZERO rng draws: the relationship roll stream is untouched. The
 * returned `proseVariant` is stored on the tie because the line now depends on the rest of the
 * town, so a re-render under new names
 * (generateSettlementPipeline.js :: refreshRelationshipProjections) reuses it instead of re-hashing.
 * F1 (rung 1B): `force` is the place's force words (`defenseFacts.js :: forceWordsOf`), so a tie line
 * names the watch or the militia where no garrison stands; omitted, the lines keep the garrison's words.
 * CENSUS-1f (Appendix B site 19, H): the drawn index is RESOLVED through `drawDeclared` against
 * CENSUS-4c's in-place declarations (`npcData.js :: pairProse`'s `lines`). One index picks the desc
 * AND the tension line, so the index's declaration is the union of both rows' (`tiePairPool`). The
 * draw above is unchanged; a refused index moves to the hash argmax over the admitted indices (keyed
 * on the directed pair, so two ties of one archetype do not collapse onto one line). `facts` is the
 * birth's facts at the draw (R-V / R-Z: the roster and the government only; CENSUS-4c measured all
 * 30 declared rows settled there, 0 of 585 births differ); absent, a declared index is refused
 * (fail-closed, R-N). R2-CODE-A-14 (the chair's ruling (s1)): the draw hands the PAIR as its context (`ctx.pair`,
 * `[npc, partner]`), so a line about the two of them (`shared power`: "share a council bloc") reads the pair.
 * @param {Readonly<{ body: string, members: string, member: string }>} [force]
 * @param {object | (() => object) | null} [facts]
 * @returns {(archetype: any, npc: {id?: string, name?: string}, partner: {id?: string, name?: string}) =>
 *   {archetypeKey: string | undefined, proseVariant: number, description: string, tension: string}}
 */
export const createTieProseDraw = (force, facts = null) => {
  /** @type {Map<unknown, {base: number, used: number, printed: Set<number>, cards: Map<number, string[][]>}>} GOALS-1 (GR3): `cards`, each printed index's ties as their two cards */
  const draws = new Map();
  /** TAIL-TIES-2 (T6): each pair's FIRST tie of a kind, as its directed key (`npcData.js :: REVERSED_TIE`). @type {Map<string, string>} */
  const firstOfPair = new Map();
  /** BAR2-PEOPLE (PP4): each pair's trust, as its first trust line stated it (the two ids, unordered). @type {Map<string, string>} */
  const trustOfPair = new Map();
  return (archetype, npc, partner) => {
    const archetypeKey = archetypeKeyOf(archetype);
    let draw = draws.get(archetype);
    if (!draw) {
      draw = { base: fnv1a32(`${tieKeyName(npc)}>${tieKeyName(partner)}::${archetypeKey ?? archetype?.label}`), used: 0, printed: new Set(), cards: new Map() }; // CULTURE-TRUE 127: the face key
      draws.set(archetype, draw);
    }
    // GOALS-1 (GR3): THE HEAD IS FROZEN. The cycle's modulus, the two-name lines and the pool today's resolution reads
    // are the first `head` indices (`headOf`); the reserve past them is reached only by a repeat, below.
    const size = headOf(archetype);
    const named = bothNamedTensions(archetype);
    const used = draw.used;
    const inHead = used < size || named.length === 0;
    const drawnVariant = inHead
      ? (draw.base + used) % size
      : named[(draw.base + used - size) % named.length];
    draw.used += 1;
    const whole = tiePairPool(archetype);
    const pool = tieHeadPool(archetype);
    /** @param {{ draw: (p: ReadonlyArray<any>) => any, held?: Set<string>, heldKey?: (l: any) => string }} how @param {ReadonlyArray<any>} [over] */
    const resolveAt = (how, over = pool) => drawDeclared(over, {
      ...how, facts, ctx: { pair: [npc, partner] }, key: `${tieKeyName(npc)}>${tieKeyName(partner)}::${archetypeKey ?? archetype?.label}`, // CULTURE-TRUE 127: the face key
      poolId: `npcData:${archetypeKey && Object.hasOwn(HANDLER_TIE_ARCHETYPES, archetypeKey) ? 'HANDLER_TIE_ARCHETYPES' : 'STRESS_ECONOMIC_EFFECTS'}.${archetypeKey ?? archetype?.label}`, surface: 'relationships', drawKind: 'H',
    });
    // R2-CODE-A-14: WITHOUT REPLACEMENT HOLDS THROUGH THE RESOLUTION. In the head of the cycle (the first `size` ties
    // of the archetype in the town) a refused index resolves to an admitted index NO EARLIER TIE OF THE ARCHETYPE
    // PRINTED (the indices printed are `held`, so drawDeclared's hash argmax passes over them; a drawn index an
    // earlier resolution already printed is refused as held and resolves the same way). Draw-free: the drawn index is
    // the cycle's as before, and a town whose draws are all admitted resolves exactly as before. Only where every
    // admitted index is printed does it resolve as it did (a repeat, never a false line).
    const trustKey = [String(npc?.id ?? npc?.name ?? ''), String(partner?.id ?? partner?.name ?? '')].sort().join('\u0000');
    const pairTrust = trustOfPair.get(trustKey);
    const contrary = pairTrust ? pool.filter((l) => l.trust && l.trust !== pairTrust).map((l) => String(l.id)) : [];
    const held = inHead && (draw.printed.size || contrary.length) ? new Set([...[...draw.printed].map(String), ...contrary]) : null;
    const { result: resolved, notes: todayNotes } = quiet(() => {
      const once = held ? resolveAt({ draw: () => pool[drawnVariant], held, heldKey: (l) => String(l.id) }) : null;
      // TAIL-TIES-2 (T6's vote lines refuse more indices under one ruler): PAST THE POOL'S END the cycle runs over the lines
      // that name BOTH cards (above), so a refused overflow index resolves among THOSE first (the held set's rule: never a
      // one-name line where an admitted two-name one stands); the whole pool only where none is admitted. Draw-free.
      const overflow = !inHead && !once ? resolveAt({ draw: () => pool[drawnVariant], held: new Set([...pool.filter((l) => !named.includes(l.id)).map((l) => String(l.id)), ...contrary]), heldKey: (l) => String(l.id) }) : null;
      const agreeing = contrary.length && !(once && once.line) && !(overflow && overflow.line) ? resolveAt({ draw: () => pool[drawnVariant], held: new Set(contrary), heldKey: (l) => String(l.id) }) : null;
      return once && once.line ? once : overflow && overflow.line ? overflow : agreeing && agreeing.line ? agreeing : resolveAt({ draw: (p) => p[drawnVariant] });
    });
    const from = String(npc?.id ?? npc?.name ?? '');
    const to = String(partner?.id ?? partner?.name ?? '');
    let index = resolved.line ? resolved.line.id : drawnVariant;
    let notes = todayNotes;
    // GOALS-1 (GR3 for ties, the chair's rulings of 2026-11-20 10:28 UTC): A REPEAT PAST THE HEAD. Only where today's
    // resolution prints an index the town already printed for this archetype, draw-free, (i) the first reserve index
    // (from the cycle's place past the head) not printed and admitted, the printed and contrary indices held; else (ii) an
    // index printed ONCE whose earlier tie shares no card with this one ("a template held twice is never held by two
    // people tied to each other"), in the order the overflow cycle visits; else (iii) today's stands. A replacement
    // declares the same trust as today's index, so the pair's trust, the tie's temper and every later tie are unchanged.
    if (draw.printed.has(index)) {
      const trust = whole[index]?.trust;
      const contraryWhole = pairTrust ? whole.filter((l) => l.trust && l.trust !== pairTrust).map((l) => String(l.id)) : [];
      /** @param {number} id @param {Set<string>} heldNow */
      const admits = (id, heldNow) => {
        const probe = quiet(() => resolveAt({ draw: () => whole[id], held: heldNow, heldKey: (l) => String(l.id) }, whole));
        return probe.result.line && probe.result.line.id === id ? probe.notes : null;
      };
      const reserve = whole.length - size;
      let found = null;
      for (let k = 0; k < reserve && !found; k++) {
        const id = size + mod(draw.base + used - size + k, reserve);
        if (draw.printed.has(id) || whole[id].trust !== trust) continue;
        const kept = admits(id, new Set([...[...draw.printed].map(String), ...contraryWhole]));
        if (kept) found = { id, kept };
      }
      const order = named.length
        ? Array.from({ length: named.length }, (_, k) => named[mod(draw.base + used - size + k, named.length)])
        : Array.from({ length: size }, (_, k) => mod(draw.base + used + k, size));
      for (const id of found ? [] : order) {
        const by = draw.cards.get(id);
        if (!by || by.length !== 1 || by[0].includes(from) || by[0].includes(to) || whole[id].trust !== trust) continue;
        if (id === index) break; // today's own index qualifies: it stands, as resolved
        const kept = admits(id, new Set(contraryWhole));
        if (kept) { found = { id, kept }; break; }
      }
      if (found) { index = found.id; notes = found.kept; }
    }
    for (const note of notes) notePresumption(note);
    draw.printed.add(index);
    draw.cards.set(index, [...(draw.cards.get(index) ?? []), [from, to]]);
    // a rival's or an enemy's tie states no trust, whatever its line says or leaves unsaid: no later line of the two tells of full trust
    const coldKind = /** @type {Record<string, Record<string, string>>} */ (TIE_TEMPER)[archetype?.type]?.['*'] === 'cold';
    const statedTrust = resolved.line?.trust ?? (coldKind ? 'none' : undefined);
    if (statedTrust && !trustOfPair.has(trustKey)) trustOfPair.set(trustKey, statedTrust);
    // TAIL-TIES-2, the chair's ruling (T6): a second tie of the same kind between the same two cards, drawn the other way
    // round, is written in the first tie's order (the pair's direction has one home); its index and draw are untouched.
    const pairKey = `${archetypeKey ?? archetype?.label}::${[from, to].sort().join('\u0000')}`;
    if (!firstOfPair.has(pairKey)) firstOfPair.set(pairKey, `${from}>${to}`);
    const pairReversed = from !== to && firstOfPair.get(pairKey) === `${to}>${from}`;
    // PDF-CURE AR-24 (the fifteenth chair's ruling (a′), 2026-12-04; ACCEPT A STOP-19; vetoable by the owner): A MENTOR TIE IS
    // WRITTEN ELDER FIRST. Every mentor line casts its first card as the teacher, and the age is never drawn on: a mentor
    // younger than the pupil they made (36% of mentor lines at 10+ years). Where the card the line would name first is
    // younger AT ALL than the other (each card's own age words in years, `data/rareSecrets.js :: RARE_SECRET_AGE_YEARS`),
    // the line is written the other way round by the product's own REVERSED_TIE: no draw, no index and no key moves, and
    // equal or unknown ages keep the drawn order.
    const [firstWritten, secondWritten] = pairReversed ? [partner, npc] : [npc, partner];
    const elderLast = archetype?.type === 'mentor_student' && ageYearsOf(firstWritten) < ageYearsOf(secondWritten);
    // TIES 2 (the new kinds, `npc/tieWiden.js`): a new kind's lines name first the card its fact names (the greater, the
    // elder, the higher rank); where that is the other card, the tie is written exchanged, as the mentor's is.
    const leadsLast = widenedLeadsLast(archetypeKey, firstWritten, secondWritten);
    const reversed = pairReversed !== (elderLast || leadsLast);
    const proseVariant = reversed ? REVERSED_TIE + index : index;
    return {
      archetypeKey,
      proseVariant,
      description: archetype.desc(npc, partner, proseVariant, force),
      tension: archetype.tension(npc, partner, proseVariant, force),
    };
  };
};

/**
 * CULTURE-TRUE 127 (U3 (ii), the thirteenth chair's 127-3/127-8): THE TIE DRAW'S KEY READS THE FACE, NEVER ITS PRINTED FORM.
 * At the draw a card whose name another card shares carries its title as a disambiguator ("Safiya al-Tusi (the dean)"),
 * and the cycle's base and the door's key hash that name; 127's forms ("(the senior priestess)") would move the hash, so
 * the cycle of every later tie of the archetype in the town (measured: 5 of 1,800 C+V towns). The key maps the bracketed
 * FORM of one of 127's six faces back to its face (`cultureTrueFaceOfRole`: 127's faces only, so every key today's older
 * forms make, "(the abbess)" and the rest, stands byte for byte). The printed name keeps the form.
 * @param {{ name?: unknown, role?: unknown } | null | undefined} card @returns {string}
 */
function tieKeyName(card) {
  const printed = String(card?.name ?? '');
  const name = /[ćčđšž]/i.test(printed) ? printed : plainLetters(printed); // R92: an accent laid on a name moves no draw; the South Slavs' letters stood in the key before
  const face = cultureTrueFaceOfRole(card);
  // 127-35: the name's qualifier is the role AS PRINTED (npcDisplayNames.js reads the door: "(the senior priestess)") beside a
  // stored face word ("the dean"); either word reads as the face, so the key is the line's
  for (const w of new Set([card?.role, officeAsHeld(card)])) {
    if (typeof w === 'string' && typeof face === 'string' && w !== face && name.endsWith(`(${w})`)) return `${name.slice(0, name.length - w.length - 2)}(${face})`;
  }
  return name;
}
import { cultureTrueFaceOfRole } from '../../data/holderTitleForms.js';
import { plainLetters } from '../../domain/display/plainLetters.js';
import { widenedLeadsLast } from '../npc/tieWiden.js'; // TIES 2: who a new kind's lines name first
import { officeAsHeld } from '../../data/officeHolderForms.js'; // CULTURE-TRUE 127 (U3 (ii)): the tie draw's key reads the face; 127-35: the qualifier as printed
import { RARE_SECRET_AGE_YEARS } from '../../data/rareSecrets.js'; // PDF-CURE AR-24: a card's age words in years
/** A card's age in years by its age words; NaN where it has none the table knows (the drawn order stands). @param {unknown} card */
const ageYearsOf = (card) => {
  const words = String(/** @type {{ physical?: { age?: unknown } } | null} */ (card)?.physical?.age ?? '').trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(RARE_SECRET_AGE_YEARS, words) ? RARE_SECRET_AGE_YEARS[/** @type {keyof typeof RARE_SECRET_AGE_YEARS} */ (words)] : Number.NaN;
};
