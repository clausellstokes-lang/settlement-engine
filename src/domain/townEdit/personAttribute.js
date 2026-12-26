/**
 * domain/townEdit/personAttribute.js: A PERSON'S ATTRIBUTES, ANOTHER OPTION (TOWN PEOPLE 4, unit P3), a kind of the one
 * door, with the lister the person's page reads.
 *
 * THE ATTRIBUTES THE SITE PRINTS, in the simulator's order (AMEND 1's MEASURE.md (M5)): `PERSON_ATTRIBUTES`. For each,
 * `personAttributeOptions(settlement, id, attribute)` lists the options that fit what is above it, drawing nothing,
 * from the pool the simulator draws from, filtered as it filters; and the kind `set-person-attribute` sets the
 * attribute to a chosen option or asks the simulator for another. NEVER the looks, the tell or the speech (X-48): no
 * function here lists, sets or returns them (`never_offered`).
 *
 * THE CHANGE: `{ kind: 'set-person-attribute', id, attribute, value?, ask? }`.
 *   - `value`: one of the options the lister gives; absent, the simulator is asked for another.
 *   - `ask`: the count of asks the page has made for this person and attribute (0 when absent): the draw is on a stream
 *     keyed by the town's seed, the person, the attribute and that count, so the same ask gives the same option.
 *
 * BUILT SO FAR: `hook` (the person's one plot hook) and `goal` (TOWN PEOPLE 5: its two parts, the season's and the
 * life's, each chosen alone by the change's `part`, 'short' when absent; the lister takes `{ part }` as a fourth
 * argument) and `presentation` (the three lines of a first impression, chosen by the impression; the lister gives the
 * rows beside the options, `rows`, and the pool they come from, `pool`: 'title' or 'category') and `tie` (the person's
 * one outgoing tie, its other end chosen by id; its kind, strength and words the tie writer's) and `secret` (chosen by
 * its words; `rows` beside the options with the stakes, `pool`, and for the category's pool the holder's class) and
 * `temperament` (TOWN PEOPLE 6: its two printed parts, the temperament (`personality.dominant`) and the flaw, each chosen
 * alone by the change's `part`, 'temperament' when absent; the modifier is printed nowhere and is not offered) and
 * `name` (TOWN PEOPLE 6: a name of the culture's, `isPoolName`, or a typed name under A4 and the civility guard; every stored
 * line of the present naming the person follows, the history and the words not the simulator's held and listed). So
 * every attribute of `PERSON_ATTRIBUTES` is built. And `constraint` (REMOVING 1, (z)): the limit of the person's post
 * (`activeConstraint`), among the lines the birth chooses it from (`npcStructure.js :: constraintLinesOf`), for a person who has a
 * post; nothing else reads it, and no change of the town writes a standing person's anew. The standing and the title are the engine's working (`ENGINE_WORKED`),
 * answered `engine_worked` (TOWN PEOPLE 6, the town chair's ruling).
 *
 * REFUSALS (the maker's words, `typed`): `bad_words`, `words_too_long` (detail: the line's bound), `words_refused`, `not_an_option`
 * (an attribute with no line of words). REFUSALS: `unknown_person`, `unknown_attribute`, `never_offered`, `engine_worked`, `not_built`, `unknown_part` (a goal's part that is
 * neither 'short' nor 'long', or a temperament's that is neither 'temperament' nor 'flaw'), `not_an_option` (a value the lister does not give), `no_option` (no other option fits;
 * the maker is left with typed words), `no_seed`; for a typed name, the add's own: `bad_name`, `name_too_long` (detail:
 * TYPED_NAME_MAX), `name_refused` (the civility guard), `name_taken`.
 */
import { createPRNG } from '../../kernel/prng.js';
import { inOneOrder, sameJson } from '../../kernel/sameJson.js';
import { familyOfInstitution } from '../../data/institutionalCatalog.js';
import { hookPoolFor, poolFor, settleTitleLines, titleLinesFor } from '../../generators/people/poolMap.js';
import { faceOfRole } from '../../data/holderTitleForms.js';
import { NPC_PERSONALITY_TRAITS, NPC_PLOT_HOOKS, NPC_PRESENTATION_MODES, DEALING_TRAIT_FAMILY, criminalSecretsForHolder, dealingLineFor, temperamentYieldsToSecret } from '../../data/npcData.js';
import { admitsSecretRow, withoutMarketWords } from '../../generators/npc/factionLeaderSecret.js';
import { classOfRole } from '../roles/roleClass.js';
import { NPC_GOAL_SIBLINGS, SIEGE_GOALS, STRESS_GOAL_OVERRIDES, getStressHistory } from '../../generators/npcGenerator.js';
import { constraintLinesOf } from '../../generators/npcStructure.js';
import { lineSaidAnew } from '../display/linesSaidAnew.js';
import { hasMarketInstitution } from '../facts/market.js';
import { filterDeclared } from '../facts/drawDeclared.js';
import { birthFactsOf } from '../facts/factsOf.js';
import { resolveGenerationContentProfile } from '../generationContentProfile.js';
import { dealingLinesOfTown } from '../../generators/people/dealingLinesOfTown.js';
import { drawTies } from '../../generators/people/ties.js';
import { onStream } from '../../generators/people/representatives.js';
import { genRelNarrative } from '../../generators/powerGenerator.js';
import { generatePressureSentence } from '../../generators/narrativeGenerator.js';
import { allegianceOf } from '../people/allegiance.js';
import { PERSONALITY_CLUSTER_OF, TIE_TYPE_TO_GOAL_SUBKIND } from '../../data/people/goalFamilies.js'; import { debtorFirst } from '../../data/people/debtorOf.js'; import { isLineOfIntent, wantStandsOn } from '../people/wantsThatFit.js';
import { wholeNameTest } from './wholeName.js';
import { FORMAT_CLASS, TYPED_NAME_MAX, typedBound, typedWords, drawPoolName, isPoolName } from './typedWords.js';
// the name's pool, under this module's name as before
import { checkCivility } from '../../lib/civility.js';
import { applyPersonRename } from '../factionRename.js';
import { spareHookLine, titlePoolName } from '../../generators/people/representatives.js';
import { rareRowOf, rareRowsStandingFor } from '../../generators/people/rareSecrets.js';
import { resolveGenerationWorldLaw } from '../../generators/generationContext.js';
import { DRAWN_FAMILIES, familyCandidates, goalContextOf, intentKeyOf, isLawFace, pursuitTargetsOf, refuseWantsBesideSecrets } from '../../generators/people/goals.js';
import { GOAL_SECRET_REFUSED_CLUSTERS } from '../../data/people/goalSecretRefusals.js';
import { boundReflexives, heldCardLine, reflexiveOf } from '../../data/people/personMention.js';

/** @typedef {Record<string, unknown>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */

export const SET_PERSON_ATTRIBUTE = 'set-person-attribute';

/** The attributes the site prints, in the simulator's order (MEASURE.md (M5)). */
export const PERSON_ATTRIBUTES = Object.freeze(['name', 'temperament', 'secret', 'presentation', 'hook', 'tie', 'goal', 'constraint']);
/**
 * What the site prints of a person that THE ENGINE WORKS OUT, never set by the editor (the town chair, 03:55 and 04:12 UTC
 * on 2026-12-19, on the owner's word: no editing of "derived calculations of the engine such as power"): the standing
 * (the band the role and the office give, the card's row worked from the ranks) and the title (a house's one face, the
 * seat's from the governing power, the culture's one word for the role, the gender's form). The page shows them
 * read-only; the lister and the kind answer `engine_worked`, as `never_offered` answers the looks.
 */
export const ENGINE_WORKED = Object.freeze(['standing', 'title']);
/**
 * THE MAKER'S OWN WORDS ((PT), the twenty-third chair's ruling of 17:05 UTC, re-ruled on the owner's word of about 17:39 UTC
 * on 2026-12-19): `{ kind: 'set-person-attribute', id, attribute, part?, typed }` writes the maker's words on the line of one
 * of these attributes. Words equal to an option offered there are that option, the engine's own, with all that follows
 * from it; other words are printed as written and read by nothing downstream, under the guard a typed name passes
 * (addPerson.js :: typedWords, the line's bound never cutting an option); empty words empty the line.
 */
export const TYPED_ATTRIBUTES = Object.freeze(['temperament', 'secret', 'presentation', 'hook', 'goal', 'constraint']);
/** The options that need a known role (a typed role's card has no category): not offered under a typed role. */
const NEEDS_A_ROLE = Object.freeze(['hook', 'presentation', 'secret']);
/** What is never offered (X-48): how a person looks, talks or fidgets. */
export const NEVER_OFFERED = Object.freeze(['looks', 'physical', 'age', 'build', 'feature', 'clothes', 'tell', 'speech']);

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.map(rec) : []);
/** @param {unknown} v @returns {string} */
const text = (v) => (typeof v === 'string' ? v.trim() : '');

/**
 * THE HOOK'S OPTIONS: the lines of the person's hook pool (the pool their face draws from, `poolMap.js ::
 * hookPoolFor`, as the birth keys it) that the place admits (each row's declaration, read by the simulator's own walk,
 * `representatives.js :: spareHookLine`) and that no other person of the town holds, the person's own line left out.
 * @param {Rec} settlement @param {Rec} card @returns {string[]}
 */
function hookOptions(settlement, card) {
  const institutions = list(settlement.institutions);
  const config = rec(settlement.config);
  const inst = rec(card.institution);
  const house = inst.kind === 'house' ? institutions.find((i) => String(i.name || '') === String(inst.key || '')) || null : null;
  const family = house ? familyOfInstitution(house) : null;
  const { pool } = house ? hookPoolFor(text(inst.title) || text(card.role), family?.shelf ?? null) : hookPoolFor(null, null, { category: text(card.category) || 'other' });
  const own = Array.isArray(card.plotHooks) ? text(card.plotHooks[0]) : '';
  const held = new Set(list(settlement.npcs).filter((p) => p.id !== card.id).flatMap((p) => (Array.isArray(p.plotHooks) ? p.plotHooks : [])).map(text).filter(Boolean));
  if (own) held.add(own);
  const worldLaw = resolveGenerationWorldLaw(null, config);
  const stress = Array.isArray(config.stressTypes) ? config.stressTypes.map((/** @type {unknown} */ type) => ({ type })) : undefined;
  /** @type {string[]} */
  const out = [];
  // the walk is handed an accept that collects each admitted, unheld line and refuses it, so the walk reads every row
  spareHookLine([titlePoolName(text(card.title)), pool], held, '', { worldLaw, institutions, tier: String(settlement.tier || 'town'), stress }, (line) => { if (!out.includes(line)) out.push(line); return false; });
  const { hook } = linesOffered(settlement); // none that the page would then say otherwise
  return out.filter((line) => hook(line, card));
}

/** A goal's two parts, in the order a card holds them. */
const GOAL_PARTS = Object.freeze(/** @type {const} */ (['short', 'long']));
/** A want in the form the deal holds and compares (`goals.js :: heldText`). @param {unknown} t */
const heldGoal = (t) => String(t ?? '').replace(/\b(?:him|her)self\b/g, 'themselves').trim();

/**
 * The law face's long pursuit, draw-free, as the deal reads it (`goals.js :: lawLongPursuit`): the heaviest target of the
 * warrant pool, else of the suspicion pool. @param {Rec} card @param {Rec[]} cards @param {ReturnType<typeof goalContextOf>} ctx
 */
function longPursuitOf(card, cards, ctx) {
  if (!isLawFace(card, ctx)) return null;
  for (const kind of /** @type {const} */ (['warrant', 'suspicion'])) {
    const pool = pursuitTargetsOf(card, cards, ctx, kind);
    if (pool.length) return { kind, target: pool.reduce((best, t) => (t.weight > best.weight ? t : best)).card };
  }
  return null;
}

/**
 * THE GOAL'S CANDIDATES for one part: the lines the deal draws from (`goals.js :: familyCandidates`, the drawn families
 * alone, a refused line left out), filtered as the deal filters: no line any other person prints (either part, in the held
 * form) nor the person's own; the long never of the short's family (two goals, two families); a want of a refused cluster
 * only where the simulator's own post-pass (`refuseWantsBesideSecrets`, every other person kept) would not refuse it beside
 * the person's secret. Each candidate with its written text (the reflexive slot filled by the person's own form).
 * @param {Rec} settlement @param {Rec} card @param {'short' | 'long'} part @param {string | null} [shortFamily] the family
 * the long must not share (the short's, unless handed)
 * @returns {{ text: string, intent: Rec, crisisNote: string | null }[]}
 */
function goalCandidates(settlement, card, part, shortFamily) {
  const cards = list(settlement.npcs);
  const ties = list(settlement.relationships);
  const ctx = goalContextOf(settlement, cards, ties);
  const goal = rec(card.goal);
  const held = new Set(cards.filter((p) => p.id !== card.id).flatMap((p) => GOAL_PARTS.map((v) => heldGoal(rec(p.goal)[v]))).filter(Boolean));
  for (const v of GOAL_PARTS) if (goal[v]) held.add(heldGoal(goal[v]));
  const notFamily = part === 'long' ? (shortFamily === undefined ? text(rec(rec(goal.intent).short).family) : shortFamily || '') : '';
  const by = familyCandidates(card, cards, ctx, part, held, { pursuit: part === 'long' ? longPursuitOf(card, cards, ctx) : null });
  const keep = new Set(cards.filter((p) => p.id !== card.id).map((p) => String(p.id)));
  /** @type {{ text: string, intent: Rec, crisisNote: string | null }[]} */
  const out = [];
  const house = rec(card.institution).key;
  const standsOn = wantStandsOn(settlement, cards, /** @type {Parameters<typeof wantStandsOn>[2]} */ (ctx.facts)); // what the page would say otherwise is not offered
  for (const family of DRAWN_FAMILIES) {
    if (family === notFamily) continue;
    for (const c of by[family] || []) {
      if (c.refused) continue;
      const written = c.selfText ? c.selfText(reflexiveOf(card)) : c.text;
      if (!written || held.has(heldGoal(written)) || out.some((o) => o.text === written)) continue;
      const intent = { family: c.family, kind: c.kind, key: intentKeyOf(c.family, c.kind), target: c.target };
      if (!standsOn(card, part, written, intent) || wantOnPrices(written, settlement, house) !== written) continue;
      if (c.family === 'PERSONALITY' && GOAL_SECRET_REFUSED_CLUSTERS.includes(c.kind)) {
        const trial = cards.map((p) => (p.id === card.id ? { ...p, goal: { ...goal, [part]: written, intent: { ...rec(goal.intent), [part]: intent } } } : p));
        if (refuseWantsBesideSecrets(settlement, trial, ties, { keep }) !== trial) continue;
      }
      out.push({ text: written, intent, crisisNote: c.crisisNote ? String(c.crisisNote) : null });
    }
  }
  return out;
}

/** @param {Rec} settlement @param {Rec} card @param {Rec} [opts] */
const goalOptions = (settlement, card, opts = {}) => { const fits = linesOffered(settlement); return goalCandidates(settlement, card, /** @type {'short' | 'long'} */ (opts.part)).map((c) => c.text).filter((line) => fits.want(line, card)); };

/** @typedef {{ impression: string, disposition: string, behaviour: string }} PresentationRow */

/**
 * THE PRESENTATION'S ROWS: the rows the person's birth draws a presentation from (`npcGenerator.js :: generateSingleNPC`).
 * A face whose title holds rows of its own (`poolMap.js :: titleLinesFor`, keyed by the face's title as the birth keys it):
 * those the place admits, each as the simulator's settle step prints it (`settleTitleLines`, the twin's words where its
 * declaration refuses the row's own), and, as the birth's guard draws (`dealingGuard.js :: presentationOnce`), none whose
 * "How they deal" line another person prints unless every one is. Else the category's rows (`NPC_PLOT_HOOKS`) the place
 * admits (`filterDeclared`, the birth's facts), the "How they deal" line keyed to the person's traits (`dealingLineFor`)
 * and given out by the town's pass (`dealingLinesOfTown`, every other person kept). The person's own row left out.
 * @param {Rec} settlement @param {Rec} card @returns {{ pool: 'title' | 'category', rows: PresentationRow[] }}
 */
function presentationRows(settlement, card) {
  const config = rec(settlement.config);
  const institutions = list(settlement.institutions);
  const tier = String(settlement.tier || 'town');
  const facts = birthFactsOf({ institutions, config, tier }, resolveGenerationWorldLaw(null, config));
  const people = list(settlement.npcs);
  const others = people.filter((p) => p.id !== card.id);
  const own = text(rec(card.presentation).impression);
  const face = text(rec(card.institution).title) || text(faceOfRole(card));
  const lines = titleLinesFor(face);
  /** those nobody else has the look of; all of them where every one is somebody's @param {PresentationRow[]} all */
  const onesOwn = (all) => { const own = all.filter((r) => fits.look(r.impression, card)); return own.length ? own : all; };
  /** @type {PresentationRow[]} */
  const rows = [];
  const fits = linesOffered(settlement);
  // each row as the person prints it: a line that binds "themselves" to its holder in the person's own form
  // (`personMention.js :: boundReflexives`, run after the last draw as the forge runs it)
  const push = (/** @type {PresentationRow} */ r) => {
    const b = rec(rec(boundReflexives({ ...card, presentation: { ...r } })).presentation);
    const row = { impression: text(b.impression), disposition: text(b.disposition), behaviour: text(b.behaviour) };
    if (row.impression && row.impression !== own && !rows.some((x) => x.impression === row.impression)) rows.push(row);
  };
  if (lines && lines.presentations.length) {
    const town = { facts, boundaries: resolveGenerationContentProfile(config).boundaries, held: null };
    const held = new Set(others.map((p) => heldCardLine(text(rec(p.presentation).behaviour))).filter(Boolean));
    /** @type {PresentationRow[]} */
    const admitted = [];
    for (const r of lines.presentations) {
      const scratch = { presentation: /** @type {Record<string, unknown>} */ ({ ...r }), secret: null };
      settleTitleLines(scratch, face, /** @type {Parameters<typeof settleTitleLines>[2]} */ (/** @type {unknown} */ (town)));
      if (scratch.presentation.impression === r.impression) admitted.push({ impression: r.impression, disposition: r.disposition, behaviour: text(scratch.presentation.behaviour) });
    }
    const free = admitted.filter((r) => !held.has(heldCardLine(r.behaviour)));
    (free.length ? free : admitted).forEach(push);
    return { pool: 'title', rows: onesOwn(rows) };
  }
  const pool = /** @type {Record<string, ReadonlyArray<Rec>>} */ (/** @type {unknown} */ (NPC_PLOT_HOOKS));
  const kept = filterDeclared(pool[text(card.category)] || pool.other, { facts, poolId: 'npcData:NPC_PLOT_HOOKS', surface: 'npcs', drawKind: 'R' });
  const keep = new Set(others.map((p) => String(p.id)));
  const seed = settlement._seed ?? settlement.id;
  for (const s of kept.map(rec)) {
    const disposition = text(s.disposition);
    const row = { impression: text(s.impression), disposition, behaviour: dealingLineFor(disposition, /** @type {Parameters<typeof dealingLineFor>[1]} */ (rec(card.personality))) };
    const trial = people.map((p) => (p.id === card.id ? { ...p, presentation: { ...rec(p.presentation), ...row } } : p));
    const dealt = rec(dealingLinesOfTown(trial, String(seed), { keep }).find((p) => p.id === card.id));
    push({ ...row, behaviour: text(rec(dealt.presentation).behaviour) || row.behaviour });
  }
  return { pool: 'category', rows: onesOwn(rows) };
}

/** The value that takes a person's own tie out (REMOVING 1, (n)): never a person's id, and never what a die gives. */
export const NO_TIE = 'none';

/** May a maker choose this person's tie? Not one that answers to somebody in secret, nor a power's own face. @param {Rec} settlement @param {Rec} card */
export function tieIsOpen(settlement, card) {
  const handler = allegianceOf(card)?.handler;
  return !((handler != null && list(settlement.npcs).some((p) => p.id != null && String(p.id) === String(handler) && p.id !== card.id)) || rec(card.institution).kind === 'power');
}

/**
 * A PERSON'S OWN TIE: the one named by the person, as every birth writes it, or, where they have none, the first that a maker gave them on a
 * tie's own page (setTie.js). @param {Rec} settlement @param {Rec} card @returns {Rec | null}
 */
export const ownTieOf = (settlement, card) => {
  const ties = list(settlement.relationships).filter((t) => t.from != null && String(t.from) === String(card.id));
  return ties.find((t) => t.id === `tie_${card.id}`) ?? ties.find((t) => t.covert !== true && t.handler !== true) ?? null;
};

/**
 * THE TIE'S OPTIONS: the people the tie writer (`ties.js :: drawTies`) may draw as the person's target: every other person
 * of the town, the current target left out; none where the writer forces the target (an agent's tie to its handler on
 * the roster, a power's minted face's to the seat). Drawing nothing. @param {Rec} settlement @param {Rec} card @returns {string[]}
 */
function tieOptions(settlement, card) {
  if (!tieIsOpen(settlement, card)) return [];
  const people = list(settlement.npcs).filter((p) => p.id != null);
  // whom the person is tied to already: by their own tie, and by any other a maker gave them (setTie.js)
  const tied = new Set([ownTieOf(settlement, card), ...list(settlement.relationships).filter((t) => String(t.from ?? '') === String(card.id))].map((t) => String(t?.to ?? '')));
  return people.filter((p) => p.id !== card.id && !tied.has(String(p.id))).map((p) => String(p.id));
}

/** Whether a goal aimed as a tie's goal still stands on an open tie of its kind. @param {Rec[]} ties @param {Rec} holder @param {Rec} intent */
function tieGoalStands(ties, holder, intent) {
  const sub = /** @type {Record<string, { from: string, to: string }>} */ (/** @type {unknown} */ (TIE_TYPE_TO_GOAL_SUBKIND));
  const target = String(rec(intent.target).id ?? '');
  return ties.some((t) => t.covert !== true && t.handler !== true && ((t.from === holder.id && String(t.to) === target && sub[String(t.type)]?.from === intent.kind) || (t.to === holder.id && String(t.from) === target && sub[String(t.type)]?.to === intent.kind)));
}

/**
 * One part of a person's goal dealt again from that part's own options (`goalCandidates`), on the stream handed: the long
 * never of the short's family. @param {Rec} settlement @param {Rec} card @param {'short' | 'long'} part @param {{ random: () => number }} stream
 * @returns {boolean} whether one was dealt
 */
export function dealGoalPart(settlement, card, part, stream) {
  const goal = rec(card.goal);
  const shortFamily = part === 'long' ? text(rec(rec(goal.intent).short).family) : undefined;
  const fitting = goalCandidates(settlement, card, part, shortFamily);
  // a short dealt beside a long of its maker's choice is of another family, so that the long may stand
  const chosenLong = part === 'short' && isChosen(card, 'goal.long') ? text(rec(rec(goal.intent).long).family) : '';
  const apart = chosenLong ? fitting.filter((o) => o.intent.family !== chosenLong) : fitting;
  const options = apart.length ? apart : fitting;
  if (!options.length) return false;
  const took = options[Math.floor(stream.random() * options.length)];
  card.goal = { ...goal, [part]: took.text, intent: { ...rec(goal.intent), [part]: took.intent } };
  unmark(card, `goal.${part}`); // dealt again below another choice: the engine's line
  if (part === 'short') {
    const note = took.intent.family === 'CRISIS' ? took.crisisNote : null;
    if (note) card.stressNote = note; else delete card.stressNote;
  }
  return true;
}

/** The three lines of a first impression, by their paths on the card. */
const PRESENTATION_PATHS = Object.freeze(['presentation.impression', 'presentation.disposition', 'presentation.behaviour']);
/** The secret types the holder's draw weighs (`factionLeaderSecret.js :: generateFactionLeaderSecret`), magic's where it works. */
const SECRET_TYPES = Object.freeze(['criminal', 'personal', 'political', 'magical', 'religious', 'family', 'historical', 'military', 'economic_betrayal', 'identity']);
/** The words of a row the guild rewrite reads (the misfit settle refuses them as a replacement). */
const GUILD_WORDS = /thieves|guild/i;
/** The presentations drawn from a secret's words (`getStressHistory`'s three modes). */
const SECRET_BOUND = new Set(['dangerous_presents_safe', 'compromised_presents_professional', 'significant_presents_ordinary']
  .flatMap((k) => /** @type {Record<string, unknown[]>} */ (/** @type {unknown} */ (NPC_PRESENTATION_MODES))[k] || []).map(inOneOrder));

/** @typedef {{ what: string, stakes: string }} SecretRow */

/**
 * THE SECRET'S ROWS: the rows the person's birth draws a secret from (`generateSingleNPC`). A face whose title holds rows of
 * its own: those the place admits, as the simulator's settle step prints them (`settleTitleLines` asked of each row alone),
 * none another person holds; where every one is held, as the birth does, the holder's draw below. The holder's draw
 * (`generateFactionLeaderSecret`): every row any of its types reaches for the holder's class (`criminalSecretsForHolder`,
 * the personal rows its fallback, the place's world law admitting each), magic's type only where magic works; each
 * admitted to the holder as the town's misfit settle admits it (`admitsSecretRow`, the class and the temperament), none
 * the guild rewrite reads, carried as a town with no market hears it (`withoutMarketWords`), none another person holds.
 * The person's own left out. @param {Rec} settlement @param {Rec} card
 * @returns {{ pool: 'title' | 'category', holderClass: string | null, rows: SecretRow[] }}
 */
export function secretRows(settlement, card) {
  const config = rec(settlement.config);
  const institutions = list(settlement.institutions);
  const tier = String(settlement.tier || 'town');
  const worldLaw = resolveGenerationWorldLaw(null, config);
  const own = text(rec(card.secret).what);
  const held = new Set(list(settlement.npcs).filter((p) => p.id !== card.id).map((p) => heldCardLine(text(rec(p.secret).what))).filter(Boolean));
  const face = text(rec(card.institution).title) || text(faceOfRole(card));
  const lines = titleLinesFor(face);
  /** @type {SecretRow[]} */
  const rows = [];
  const { secret: offered } = linesOffered(settlement);
  const push = (/** @type {SecretRow} */ r) => { if (r.what && offered(r, card) && r.what !== own && !held.has(heldCardLine(r.what)) && !rows.some((x) => x.what === r.what)) rows.push(r); };
  if (lines && lines.secrets.length) {
    const town = { facts: birthFactsOf({ institutions, config, tier }, worldLaw), boundaries: resolveGenerationContentProfile(config).boundaries, held: null };
    for (const r of lines.secrets) {
      const scratch = { secret: { what: r.secret, stakes: r.stakes }, presentation: null };
      settleTitleLines(scratch, face, /** @type {Parameters<typeof settleTitleLines>[2]} */ (/** @type {unknown} */ (town)));
      if (scratch.secret.what === r.secret) push({ what: r.secret, stakes: text(scratch.secret.stakes) });
    }
    if (rows.length && lines.secrets.some((r) => !held.has(heldCardLine(r.secret)))) return { pool: 'title', holderClass: null, rows };
    rows.length = 0;
  }
  const house = rec(card.institution).kind === 'house' ? institutions.find((i) => String(i.name || '') === text(rec(card.institution).key)) : null;
  const holderClass = classOfRole(poolFor(face, house ? familyOfInstitution(house)?.shelf ?? null : null).role);
  const allows = typeof worldLaw.allowsSecret === 'function' ? worldLaw.allowsSecret : () => true;
  const rowsFor = (/** @type {string} */ type) => (criminalSecretsForHolder(type, holderClass) || criminalSecretsForHolder('personal', holderClass) || []).filter(allows);
  const carry = hasMarketInstitution(institutions) ? (/** @type {string} */ t) => t : withoutMarketWords;
  const temperament = text(rec(card.personality).dominant) || null;
  const magic = typeof worldLaw.magicFunctions === 'function' ? worldLaw.magicFunctions() : true;
  for (const type of SECRET_TYPES) {
    if (type === 'magical' && !magic) continue;
    for (const r of rowsFor(type)) {
      if (!admitsSecretRow(r, holderClass, temperament) || GUILD_WORDS.test(`${r.secret} ${r.stakes}`)) continue;
      push({ what: carry(r.secret), stakes: carry(r.stakes) });
    }
  }
  return { pool: 'category', holderClass, rows };
}

/** A temperament's two printed parts and the personality key each holds; the modifier is printed nowhere. */
const TEMPERAMENT_PARTS = Object.freeze(/** @type {Record<string, 'dominant' | 'flaw'>} */ ({ temperament: 'dominant', flaw: 'flaw' }));

/** Whether a temperament stands beside a secret as the simulator leaves it: one that yields to it, or beside which the town's misfit settle would move it
 * (`admitsSecretRow`'s temperament reading), does not. @param {string} t @param {unknown} secret */
function besideSecret(t, secret) {
  const what = text(rec(secret).what);
  return temperamentYieldsToSecret({ personality: { dominant: t }, secret: { what } }).personality.dominant === t && admitsSecretRow({ secret: what }, null, t);
}

/**
 * THE TEMPERAMENT'S OPTIONS, by part (TRAIT CHOICES; the owner's words of 2026-12-25: several may stand on one line, and "it must not show the
 * antithetical of a temperament amongst the suggested to the flaw and vice versa"): the birth's pool (`NPC_PERSONALITY_TRAITS.positive`, or `.negative`
 * for the flaw), less the words that stand on the line, less every one contrary to a word of either line (`contraryTraits.js`), less one that finds no
 * room on the line; and a temperament that the secret denies.
 * @param {Rec} _settlement @param {Rec} card @param {Rec} [opts] @returns {string[]}
 */
function temperamentOptions(_settlement, card, opts = {}) {
  const p = rec(card.personality);
  const flaw = opts.part === 'flaw';
  const line = text(p[TEMPERAMENT_PARTS[String(opts.part)]]);
  const words = traitWords(line).filter(Boolean);
  const all = [...words, ...traitWords(p[flaw ? 'dominant' : 'flaw'])];
  const room = typedBound(flaw ? 'flaw' : 'temperament') - (line ? line.length + 2 : 0);
  return (flaw ? NPC_PERSONALITY_TRAITS.negative : NPC_PERSONALITY_TRAITS.positive)
    .filter((t) => !words.includes(t) && !contraryToAny(t, all) && t.length <= room && (flaw || besideSecret(t, card.secret)));
}

/** The goal clusters of the words chosen on the two lines, in the order the deal reads them: the flaw's, then the temperament's. @param {Rec} p @returns {string[]} */
const clustersOf = (p) => [p.flaw, p.dominant].flatMap(traitWords).map((w) => /** @type {Record<string, string>} */ (PERSONALITY_CLUSTER_OF)[w]).filter(Boolean);
/** The words chosen on the two lines that name a way of dealing, one of each. @param {Rec} p @returns {string[]} */
const dealers = (p) => {
  const family = (/** @type {string} */ w) => /** @type {Record<string, string>} */ (DEALING_TRAIT_FAMILY)[w];
  const words = [p.flaw, p.dominant].flatMap(traitWords).filter(family);
  return words.filter((w, i) => words.findIndex((x) => family(x) === family(w)) === i);
};

/**
 * The "How they deal" line an untitled face's category row takes from the traits handed (`dealingLineFor`, then the town's
 * pass `dealingLinesOfTown`, every other person kept), bound as the person prints it; null where the person's presentation
 * is no category row (a titled face's, or one drawn from a secret: not keyed to the traits).
 * @param {Rec} settlement @param {Rec} card @param {Rec} personality @returns {string | null}
 */
function traitDealingOf(settlement, card, personality) {
  const face = text(rec(card.institution).title) || text(faceOfRole(card));
  const lines = titleLinesFor(face);
  if (lines && lines.presentations.length) return null;
  const pool = /** @type {Record<string, ReadonlyArray<Rec>>} */ (/** @type {unknown} */ (NPC_PLOT_HOOKS));
  const present = rec(card.presentation);
  if (!Object.values(pool).flat().some((r) => text(r.impression) === heldCardLine(text(present.impression)))) return null;
  const people = list(settlement.npcs);
  const disposition = text(present.disposition);
  const raw = dealingLineFor(disposition, /** @type {Parameters<typeof dealingLineFor>[1]} */ (personality));
  const trial = people.map((q) => (q.id === card.id ? { ...q, personality, presentation: { ...present, behaviour: raw } } : q));
  const keep = new Set(people.filter((q) => q.id !== card.id).map((q) => String(q.id)));
  const dealt = rec(dealingLinesOfTown(trial, String(settlement._seed ?? settlement.id), { keep }).find((q) => q.id === card.id));
  const b = rec(rec(boundReflexives({ ...card, presentation: { ...present, behaviour: text(rec(dealt.presentation).behaviour) || raw } })).presentation);
  return text(b.behaviour) || null;
}

/** A person's name without the display pass's qualifier. @param {unknown} n */
const bareName = (n) => text(n).replace(/\s*\(.*\)$/, '').trim();
/**
 * WHICH NAMES ARE FREE for a person: none another person carries, the person's own left out; and none the site's rename would refuse
 * for another person's sake (`personRename.js :: personNameRefusal`): a one-word name that is a word of another person's name,
 * or a name one of whose words is another person's whole one-word name.
 * @param {Rec} settlement @param {Rec} card @returns {(name: string) => boolean}
 */
function freeNameFor(settlement, card) {
  const people = list(settlement.npcs);
  const carried = new Set(people.map((p) => bareName(p.name)));
  const others = people.filter((p) => String(p.id) !== String(card.id)).map((p) => bareName(p.name)).filter(Boolean);
  const ones = new Set(others.filter((n) => !/\s/.test(n)));
  const words = new Set(others.flatMap((n) => n.split(/\s+/)));
  return (n) => !carried.has(n) && (/\s/.test(n) ? !ones.size || !n.split(' ').some((w) => ones.has(w)) : !words.has(n));
}
const personOf = (/** @type {Rec} */ settlement, /** @type {unknown} */ id) => list(settlement.npcs).find((p) => p.id != null && String(p.id) === String(id));
/** WHETHER A NAME IS AN OPTION of a person's: one the editor offers, and free. @param {Rec} settlement @param {unknown} id @param {string} name */
export function isNameOption(settlement, id, name) {
  const card = personOf(rec(settlement), id);
  return !!card && !!name && freeNameFor(settlement, card)(name) && isPoolName(settlement, card, name);
}
/**
 * ONE PRESS OF A PERSON'S NAME DIE: a free name the editor offers, never one `shown` holds; null when nothing else fits.
 * @param {Rec} settlement @param {unknown} id @param {number} ask the press @param {ReadonlySet<string>} [shown] the names this opening has shown
 * @returns {string | null}
 */
export function drawNameOption(settlement, id, ask, shown) {
  const card = personOf(rec(settlement), id);
  if (!card) return null;
  const free = freeNameFor(settlement, card);
  return drawPoolName(settlement, card, ask, (n) => !shown?.has(n) && free(n));
}

/**
 * A typed name's fault, as the add holds one (A4, `addPerson.js`): a line break, a control or an unseen character
 * `bad_name`; past TYPED_NAME_MAX visible characters `name_too_long`; the site's civility guard `name_refused`; a name
 * another person carries `name_taken`; nothing left `not_an_option`. @param {unknown} raw @param {Rec[]} people @param {Rec} card
 * @returns {{ code: string, detail?: number } | { name: string }}
 */
function typedName(raw, people, card) {
  const rawName = typeof raw === 'string' ? raw : '';
  if ([...rawName].some((ch) => { const c = ch.codePointAt(0) ?? 0; return c < 0x20 || (c >= 0x7f && c <= 0x9f) || c === 0x2028 || c === 0x2029 || FORMAT_CLASS.test(ch); })) return { code: 'bad_name' };
  const name = rawName.trim().replace(/ {2,}/g, ' ');
  if (!name) return { code: 'name_empty' };
  if ([...name].length > TYPED_NAME_MAX) return { code: 'name_too_long', detail: TYPED_NAME_MAX };
  if (checkCivility(name).blocked) return { code: 'name_refused' };
  if (people.some((p) => p !== card && bareName(p.name) === bareName(name))) return { code: 'name_taken' };
  if (bareName(card.name) === bareName(name)) return { code: 'not_an_option' };
  return { name };
}

/**
 * The keys of the record the site's rename does not write and this kind lists where they still name the old name: the
 * history (held, TC-6), the forge's receipts and settings, the assistant's narrative copy on the record, the maker's canon.
 */
const NAME_HELD = Object.freeze(/** @type {Record<string, string>} */ ({ history: 'history_names_old', generationCoherenceReceipt: 'receipt_names_old', simulationTrace: 'receipt_names_old', config: 'settings_name_old', _config: 'settings_name_old', aiOverlays: 'ai_copy_name_old', userCanon: 'words_name_old' }));
/** The guard's refusal kind as a code: another card's name `name_taken`, else `name_held_<kind>` (institution, power, quarter, town, text). @param {{ kind?: unknown }} refused */
const nameRefusalCode = (refused) => (refused.kind === 'person' ? 'name_taken' : `name_held_${String(refused.kind || 'text')}`);
/** Every string under a value, with its path. @param {unknown} v @param {string} at @param {Array<[string, string]>} out */
const stringsAt = (v, at, out) => {
  if (typeof v === 'string') out.push([at, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => stringsAt(x, `${at}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) stringsAt(x, at ? `${at}.${k}` : k, out);
  return out;
};

/**
 * THE NAME FOLLOWED BY THE SITE'S OWN RENAME (the town chair's ruling on the name's STOP): `factionRename.js ::
 * applyPersonRename` on the door's copy, with its guard (`personRename.js :: personNameRefusal`): its buckets, its
 * shielded rule (`townRename.js :: personNameRewrite`) and its ledger rule for the maker's edited words. The delta is
 * built from what it touched (a person's field, a tie whole, a part whole); what still names the old name after it is
 * listed by code (NAME_HELD by key, else `still_names_old`), never written. Changes the record in place.
 * @param {Rec} settlement @param {Rec} card @param {string} newName
 * @returns {{ ok: true, delta: DeltaLine[], left: LeftLine[] } | { ok: false, code: string }}
 */
function renameByTheSitesWriter(settlement, card, newName) {
  const id = String(card.id);
  const oldName = text(card.name);
  const before = structuredClone(settlement);
  const result = applyPersonRename(settlement, oldName, newName, null, id);
  if (result.refused) return { ok: false, code: nameRefusalCode(result.refused) };
  /** @type {DeltaLine[]} */
  const delta = [{ op: 'change', thing: { kind: 'person', id }, field: 'name', cause: 'attribute_set' }];
  const was = new Map(list(before.npcs).map((p) => [String(p.id), p]));
  for (const p of list(settlement.npcs)) {
    const q = rec(was.get(String(p.id)));
    for (const field of new Set([...Object.keys(q), ...Object.keys(p)])) {
      if (String(p.id) === id && field === 'name') continue;
      if (!sameJson(q[field], p[field])) delta.push({ op: 'change', thing: { kind: 'person', id: String(p.id) }, field, cause: 'name_followed' });
    }
  }
  const ties = new Map(list(before.relationships).map((t) => [String(t.id), t]));
  for (const t of list(settlement.relationships)) if (!sameJson(ties.get(String(t.id)), t)) delta.push({ op: 'change', thing: { kind: 'tie', id: String(t.id) }, cause: 'name_followed' });
  for (const key of new Set([...Object.keys(before), ...Object.keys(settlement)])) {
    if (key === 'npcs' || key === 'relationships') continue;
    if (!sameJson(before[key], settlement[key])) delta.push({ op: 'change', thing: { kind: 'part', name: key }, cause: 'name_followed' });
  }
  /** @type {LeftLine[]} */
  const left = [];
  const test = wholeNameTest(bareName(oldName));
  if (test) {
    for (const [path, str] of stringsAt(settlement, '', [])) {
      const key = path.split(/[.[]/)[0];
      if (!test.test(str) || key === 'townPlaces') continue;
      const at = /^npcs\[(\d+)\]/.exec(path);
      const thing = at ? { kind: 'person', id: String(rec(list(settlement.npcs)[Number(at[1])]).id) } : { kind: 'part', name: key };
      left.push({ thing, cause: NAME_HELD[key] ?? 'still_names_old', where: path });
    }
  }
  // beyond the one record (the store's rename reaches them; the door changes one town's record only): a neighbour's
  // contacts in another saved town, listed where the record holds a neighbour link
  if (list(settlement.neighbourNetwork).length || list(settlement.interSettlementRelationships).length) left.push({ thing: { kind: 'person', id }, cause: 'neighbour_contacts_name_old', where: 'neighbourNetwork' });
  return { ok: true, delta, left };
}

/**
 * THE CONSTRAINT'S OPTIONS: the lines the birth chooses the post's limit among, in the town as it stands, the person's own left out; none
 * for a person who has no post. @param {Rec} settlement @param {Rec} card @returns {string[]}
 */
const constraintOptions = (settlement, card) => (text(card.structuralPosition) ? constraintLinesOf(card, settlement).filter((line) => line !== lineSaidAnew(text(card.activeConstraint)) && linesOffered(settlement).limit(line)) : []);

/** The listers built so far, by attribute. @type {Record<string, (settlement: Rec, card: Rec, opts?: Rec) => string[]>} */
const LISTERS = { hook: hookOptions, goal: goalOptions, tie: tieOptions, secret: (settlement, card) => secretRows(settlement, card).rows.map((r) => r.what), presentation: (settlement, card) => presentationRows(settlement, card).rows.map((r) => r.impression), temperament: temperamentOptions, name: () => [], constraint: constraintOptions };

/** The person's current value of an attribute. @param {string} attribute @param {Rec} card @param {Rec} opts @param {Rec} settlement @returns {string | null} */
function currentOf(attribute, card, opts, settlement) {
  if (attribute === 'hook') return (Array.isArray(card.plotHooks) && text(card.plotHooks[0])) || null;
  if (attribute === 'goal') return text(rec(card.goal)[String(opts.part)]) || null;
  if (attribute === 'constraint') return text(card.activeConstraint) || null;
  if (attribute === 'presentation') return text(rec(card.presentation).impression) || null;
  if (attribute === 'secret') return text(rec(card.secret).what) || null;
  if (attribute === 'name') return bareName(card.name) || null;
  if (attribute === 'temperament') return text(rec(card.personality)[TEMPERAMENT_PARTS[String(opts.part)]]) || null;
  if (attribute === 'tie') { const to = ownTieOf(settlement, card)?.to; return to == null ? null : String(to); }
  return null;
}

/**
 * The options for one attribute of one person, drawing nothing. A name's are never listed (there are millions): `isNameOption` answers
 * for one, `drawNameOption` draws one.
 * @param {Rec} settlement the town's record @param {unknown} id @param {unknown} attribute
 * @param {{ part?: unknown }} [opts] for the goal, its part ('short' when absent, or 'long'); for the temperament, its
 *   part ('temperament' when absent, or 'flaw'); a temperament's answer names the forge's own words that stand on its line (`chosen`)
 * @returns {{ ok: true, options: string[], current: string | null, rows?: Array<PresentationRow | SecretRow>, pool?: string, holderClass?: string | null, none?: boolean, chosen?: string[] } | { ok: false, code: string }}
 */
export function personAttributeOptions(settlement, id, attribute, opts = {}) {
  const word = typeof attribute === 'string' ? attribute : '';
  if (NEVER_OFFERED.includes(word)) return { ok: false, code: 'never_offered' };
  if (ENGINE_WORKED.includes(word)) return { ok: false, code: 'engine_worked' };
  if (!PERSON_ATTRIBUTES.includes(word)) return { ok: false, code: 'unknown_attribute' };
  const card = list(rec(settlement).npcs).find((p) => p.id != null && String(p.id) === String(id));
  if (!card) return { ok: false, code: 'unknown_person' };
  const lister = LISTERS[word];
  if (!lister) return { ok: false, code: 'not_built' };
  const part = opts?.part === undefined ? (word === 'temperament' ? 'temperament' : 'short') : opts.part;
  if (word === 'goal' && !GOAL_PARTS.includes(/** @type {"short" | "long"} */ (part))) return { ok: false, code: 'unknown_part' };
  if (word === 'temperament' && !Object.hasOwn(TEMPERAMENT_PARTS, String(part))) return { ok: false, code: 'unknown_part' };
  const o = word === 'goal' || word === 'temperament' ? { part } : {};
  if (NEEDS_A_ROLE.includes(word) && !text(card.category)) return { ok: true, options: [], current: currentOf(word, card, o, rec(settlement)) };
  if (word === 'presentation') {
    const { pool, rows } = presentationRows(rec(settlement), card);
    return { ok: true, options: rows.map((r) => r.impression), current: currentOf(word, card, o, rec(settlement)), rows, pool };
  }
  if (word === 'secret') {
    const { pool, holderClass, rows } = secretRows(rec(settlement), card);
    return { ok: true, options: rows.map((r) => r.what), current: currentOf(word, card, o, rec(settlement)), rows, pool, holderClass };
  }
  if (word === 'temperament') {
    const pool = part === 'flaw' ? NPC_PERSONALITY_TRAITS.negative : NPC_PERSONALITY_TRAITS.positive;
    const chosen = traitWords(rec(card.personality)[TEMPERAMENT_PARTS[String(part)]]).filter((w, i, all) => pool.includes(w) && all.indexOf(w) === i);
    return { ok: true, options: temperamentOptions(rec(settlement), card, o), current: currentOf(word, card, o, rec(settlement)), chosen };
  }
  return { ok: true, options: lister(rec(settlement), card, o), current: currentOf(word, card, o, rec(settlement)), ...(word === 'tie' ? { none: tieIsOpen(rec(settlement), card) } : {}) };
}

/**
 * A very rare secret one no longer holds by the writer's own reading (rareSecrets.js) is listed, not dealt again (no writer deals one card's rare secret
 * alone). @param {Rec} settlement as the change leaves it @param {string[]} asked whose is asked @param {(id: string) => ReturnType<typeof rareRowOf>} rowOf the row each held
 * @returns {LeftLine[]}
 */
function rareLeft(settlement, asked, rowOf) {
  /** @type {LeftLine[]} */
  const left = [];
  for (const who of asked) {
    const row = rowOf(who);
    if (!row) continue;
    const standing = rareRowsStandingFor(settlement, list(settlement.npcs), list(settlement.relationships), who, { seed: String(settlement._seed ?? settlement.id), worldLaw: resolveGenerationWorldLaw(null, rec(settlement.config)) });
    if (!standing[row.family].some((r) => r.key === row.row.key)) left.push({ thing: { kind: 'person', id: who }, cause: 'secret_unfit' });
  }
  return left;
}

/**
 * A TRAIT'S LINE WRITTEN WHOLE (TRAIT CHOICES), the words chosen and the maker's own alike, under the guard typed words pass; an empty line empties it.
 * THE OTHER LINE IS NEVER TOUCHED, whatever stands on it. A SECOND WORD MOVES NOTHING THAT STILL FITS: the "How they deal" line and a want of the
 * personality's family are dealt again, by their own writers, only where they fit none of the words chosen on the two lines any more, the flaw's words
 * read before the temperament's; where no chosen word speaks of them they stand.
 * @param {Rec} settlement @param {Rec} change @param {string} id @param {string} raw @param {ReturnType<typeof createPRNG>} base the change's stream
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[] } | { ok: false, code: string, detail?: number }}
 */
function writeTraits(settlement, change, id, raw, base) {
  const part = change.part === 'flaw' ? 'flaw' : 'temperament';
  // the room is counted in words and commas alone, so that a line written without spaces is never too long once it is laid
  const guarded = typedWords(raw.replace(/ *, */g, ','), typedBound(part));
  if ('code' in guarded) return 'detail' in guarded ? { ok: false, code: guarded.code, detail: guarded.detail } : { ok: false, code: guarded.code };
  const line = traitLine(guarded.words);
  const people = list(settlement.npcs);
  const card = /** @type {Rec} */ (people.find((p) => String(p.id) === id));
  const thing = { kind: 'person', id };
  const before = rec(card.personality);
  const personality = { ...before, [TEMPERAMENT_PARTS[part]]: line };
  if (!line) delete personality[TEMPERAMENT_PARTS[part]];
  const pool = part === 'flaw' ? NPC_PERSONALITY_TRAITS.negative : NPC_PERSONALITY_TRAITS.positive;
  /** @type {DeltaLine[]} */
  const delta = [{ op: 'change', thing, field: 'personality', cause: line && traitWords(line).every((w) => pool.includes(w)) ? 'attribute_set' : 'attribute_typed' }];
  /** @type {LeftLine[]} */
  const left = [];
  const now = dealers(personality);
  const stands = text(rec(card.presentation).behaviour);
  const says = (/** @type {Rec} */ p) => traitDealingOf(settlement, card, p);
  const saidBy = (/** @type {string[]} */ words) => words.some((w) => says({ flaw: w }) === stands);
  // the line is the traits' where one of the words says it, or, where none of them names a way of dealing, what lies under them
  const again = now.length && stands && !isChosen(card, 'presentation.behaviour') && (saidBy(dealers(before)) || says(before) === stands) && !saidBy(now) ? says(personality) : null;
  card.personality = personality;
  if (again && again !== stands) {
    card.presentation = { ...rec(card.presentation), behaviour: again };
    delta.push({ op: 'change', thing, field: 'presentation', cause: 'temperament_dealing_redealt' });
  }
  // the short first, then a long that came to share the short's family by it
  const clusters = clustersOf(personality);
  const noteBefore = card.stressNote;
  const key = base.fork(`line-${part}-${line}`);
  let shortAnew = false;
  for (const gp of clusters.length ? GOAL_PARTS : []) {
    const intent = rec(rec(card.goal).intent);
    const it = rec(intent[gp]);
    const clash = shortAnew && text(it.family) && text(it.family) === text(rec(intent.short).family);
    const unfit = it.family === 'PERSONALITY' && !clusters.includes(text(it.kind));
    if (!clash && !unfit) continue;
    if (!mayDealAgain(card, gp)) { if (unfit && !typedWant(card, gp)) left.push(standsUnfit(id, gp)); continue; }
    if (dealGoalPart(settlement, card, gp, key.fork(`goal-${gp}`))) {
      delta.push({ op: 'change', thing, field: 'goal', cause: 'temperament_goal_redealt' });
      shortAnew = true;
    } else left.push({ thing, cause: 'goal_unfit' });
  }
  // the crisis note the deal writes beside a crisis short dealt again (dealGoalPart), listed where it moved
  if (card.stressNote !== noteBefore) delta.push({ op: 'change', thing, field: 'stressNote', cause: 'temperament_goal_redealt' });
  left.push(...rareLeft(settlement, [id], () => rareRowOf(card.secret)));
  return { ok: true, settlement, delta, left };
}

/**
 * @param {Rec} settlement @param {Rec} change @param {Rec} [asItStands] the saved record, the unity of its powers' people included: the page lists from it,
 *   and what is listed is what the door takes
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[] } | { ok: false, code: string, detail?: number }}
 */
function apply(settlement, change, asItStands = settlement) {
  const listed = personAttributeOptions(asItStands, change.id, change.attribute, { part: change.part });
  if ('code' in listed) return { ok: false, code: listed.code };
  const seed = settlement._seed ?? settlement.id;
  if (seed == null || seed === '') return { ok: false, code: 'no_seed' };
  const attribute = String(change.attribute);
  const id = String(change.id);
  const options = 'options' in listed ? listed.options : [];
  // HOW THEY DEAL (the second pass's row 434): the line a maker reads and types is the row's `behaviour`, the one the card prints
  const dealingRows = attribute === 'presentation' && 'rows' in listed && listed.rows ? /** @type {PresentationRow[]} */ (listed.rows) : null;
  const ask = Number.isInteger(change.ask) && Number(change.ask) >= 0 ? Number(change.ask) : 0;
  const base = createPRNG(String(seed)).fork('town-edit').fork('attribute').fork(attribute).fork(id);
  if (change.typed !== undefined) {
    if (!TYPED_ATTRIBUTES.includes(attribute)) return { ok: false, code: 'not_an_option' };
    const raw = typeof change.typed === 'string' ? change.typed : '';
    if (attribute === 'temperament') return writeTraits(settlement, change, id, raw, base);
    const asOption = raw.trim().replace(/ {2,}/g, ' ');
    // a pool option left as chosen stays the engine's own option
    const asRow = dealingRows ? dealingRows.find((r) => r.behaviour === asOption)?.impression : options.includes(asOption) ? asOption : undefined;
    if (asOption && asRow !== undefined) {
      const { typed: _typed, ...picked } = change;
      return apply(settlement, { ...picked, value: asRow }, asItStands);
    }
    const lines = dealingRows ? dealingRows.map((r) => r.behaviour) : options;
    return writeTyped(settlement, change, attribute, id, typedBound(lineOf(attribute, change.part), lines), raw);
  }
  let value;
  if (change.value !== undefined) {
    value = text(change.value);
    if (attribute === 'name') {
     if (!isNameOption(settlement, change.id, value)) {
      // a typed name, held as the add holds one (A4, the civility guard)
      const typed = typedName(change.value, list(settlement.npcs), rec(list(settlement.npcs).find((p) => String(p.id) === String(change.id))));
      if ('code' in typed) return 'detail' in typed ? { ok: false, code: typed.code, detail: typed.detail } : { ok: false, code: typed.code };
      value = typed.name;
     }
    } else if (attribute === 'tie' && value === NO_TIE) {
      // "None": the person's own tie out, and nothing put in its place (the other's own tie back stays)
      if (!('none' in listed && listed.none) || listed.current === null) return { ok: false, code: 'not_an_option' };
    } else if (!options.includes(value)) return { ok: false, code: 'not_an_option' };
  } else {
    if (attribute !== 'name' && !options.length) return { ok: false, code: 'no_option' };
    const stream = base.fork(`ask-${ask}`);
    const drawn = attribute === 'name' ? drawNameOption(settlement, change.id, ask) : options[Math.floor(stream.random() * options.length)];
    if (!drawn) return { ok: false, code: 'no_option' };
    value = drawn;
  }
  if (attribute === 'temperament') return writeTraits(settlement, change, id, value, base);
  const people = list(settlement.npcs);
  const card = /** @type {Rec} */ (people.find((p) => String(p.id) === id));
  /** @type {DeltaLine[]} */
  const delta = [];
  /** @type {LeftLine[]} */
  const left = [];
  // the card as it stood: what a line the maker sets is marked against (`people/chosenLines.js`)
  const was = structuredClone(card);
  // a very rare secret is read beside the hook and the wants (rareSecrets.js): asked again after the change
  const rare = rareRowOf(card.secret);
  if (attribute === 'hook') {
    // the hook the line shows (the first) replaced, the others kept (the twenty-third chair, 18:13 UTC on 2026-12-19)
    card.plotHooks = [value, ...(Array.isArray(card.plotHooks) ? card.plotHooks.slice(1) : [])];
    markChosen(card, ['plotHooks.0'], was, { picked: true });
    delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'plotHooks', cause: 'attribute_set' });
  }
  if (attribute === 'constraint') {
    card.activeConstraint = value;
    markChosen(card, ['activeConstraint'], was, { picked: true });
    delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'activeConstraint', cause: 'attribute_set' });
  }
  if (attribute === 'presentation') {
    const row = /** @type {PresentationRow[]} */ ('rows' in listed && listed.rows ? listed.rows : []).find((r) => r.impression === value);
    card.presentation = { ...rec(card.presentation), ...row };
    markChosen(card, PRESENTATION_PATHS, was, { picked: true });
    delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'presentation', cause: 'attribute_set' });
  }
  if (attribute === 'goal') {
    const part = change.part === 'long' ? 'long' : 'short';
    const chosen = /** @type {{ text: string, intent: Rec, crisisNote: string | null }} */ (goalCandidates(asItStands, card, part).find((c) => c.text === value));
    /** @type {Rec} */
    const intent = { ...rec(rec(card.goal).intent) };
    /** @type {Rec} */
    const goal = { ...rec(card.goal), intent };
    goal[part] = chosen.text;
    intent[part] = chosen.intent;
    card.goal = goal;
    markChosen(card, [`goal.${part}`], was, { picked: true });
    delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'goal', cause: 'attribute_set' });
    if (part === 'short') {
      // the crisis note the deal writes beside a crisis short, and takes away beside any other
      const note = chosen.intent.family === 'CRISIS' ? chosen.crisisNote : null;
      if (note && card.stressNote !== note) { card.stressNote = note; delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'stressNote', cause: 'attribute_set' }); }
      else if (!note && 'stressNote' in card) { delete card.stressNote; delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'stressNote', cause: 'attribute_set' }); }
      // below the short: the long, of another family; one that no longer fits is dealt again from the deal's own lines
      // for the long, fitting the new short, on the change's own stream; none fitting: kept and listed
      // (one its maker chose stands, and is named as what is left)
      const clash = text(rec(intent.long).family) === chosen.intent.family;
      if (clash && !mayDealAgain(card, 'long')) left.push(standsUnfit(id, 'long'));
      else if (clash) {
        const longs = goalCandidates(settlement, card, 'long', text(chosen.intent.family));
        if (longs.length) {
          const stream = base.fork(change.value !== undefined ? `value-${value}` : `ask-${ask}`).fork('long');
          const took = longs[Math.floor(stream.random() * longs.length)];
          goal.long = took.text;
          intent.long = took.intent;
          unmark(card, 'goal.long');
          delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'goal', cause: 'goal_long_redealt' });
        } else left.push({ thing: { kind: 'person', id }, cause: 'goal_unfit' });
      }
    }
  }
  /** the people whose very rare secret is asked again after the change (the person's own, unless it is the secret set) */
  const asked = attribute === 'secret' ? [] : [id];
  if (attribute === 'secret') {
    const row = /** @type {SecretRow} */ (/** @type {SecretRow[]} */ ('rows' in listed && listed.rows ? listed.rows : []).find((r) => r.what === value));
    const boundBefore = SECRET_BOUND.has(inOneOrder(card.presentation));
    card.secret = { what: row.what, stakes: row.stakes };
    markChosen(card, ['secret.what', 'secret.stakes'], was, { picked: true });
    delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'secret', cause: 'attribute_set' });
    const key = base.fork(change.value !== undefined ? `value-${value}` : `ask-${ask}`);
    // below the secret: a presentation drawn from the old secret's words, dealt again by that writer from the new one
    // (`getStressHistory`, the others' "How they deal" lines held); where the new words draw none, from the person's own
    // rows (the presentation's options), on the change's stream; none: kept and listed
    if (boundBefore && PRESENTATION_PATHS.some((path) => isChosen(card, path))) left.push({ thing: { kind: 'person', id }, cause: 'presentation_unfit' }); // the maker's own way of coming across stays
    else if (boundBefore) {
      const heldLines = new Set(people.filter((p) => p !== card).map((p) => heldCardLine(text(rec(p.presentation).behaviour))).filter(Boolean));
      let next = rec(onStream(key.fork('presentation'), () => getStressHistory(card.secret, /** @type {null} */ (/** @type {unknown} */ (heldLines)))));
      if (!Object.keys(next).length) {
        const own = presentationRows(settlement, card).rows;
        next = own.length ? own[Math.floor(key.fork('presentation-own').random() * own.length)] : {};
      }
      if (Object.keys(next).length) {
        card.presentation = { ...rec(card.presentation), ...next };
        for (const path of PRESENTATION_PATHS) unmark(card, path);
        delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'presentation', cause: 'secret_presentation_redealt' });
      } else left.push({ thing: { kind: 'person', id }, cause: 'presentation_unfit' });
    }
    // a want the new secret refuses, by the simulator's own post-pass, every other person kept
    const keep = new Set(people.filter((p) => p !== card).map((p) => String(p.id)));
    const refused = rec(refuseWantsBesideSecrets(settlement, people, list(settlement.relationships), { keep }).find((p) => p.id === card.id));
    if (refused !== card && refused.goal) {
      const [note, anew] = [card.stressNote, rec(refused.goal)];
      let dealt = false;
      for (const part of GOAL_PARTS) {
        if (anew[part] === rec(card.goal)[part]) continue;
        if (!mayDealAgain(card, part)) { if (!typedWant(card, part)) left.push(standsUnfit(id, part)); continue; }
        card.goal = { ...rec(card.goal), [part]: anew[part], intent: { ...rec(rec(card.goal).intent), [part]: rec(anew.intent)[part] } };
        unmark(card, `goal.${part}`);
        if (part === 'short' && 'stressNote' in refused) card.stressNote = refused.stressNote;
        dealt = true;
      }
      if (dealt) delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'goal', cause: 'goal_refused_beside_secret' });
      if (card.stressNote !== note) delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'stressNote', cause: 'goal_refused_beside_secret' });
    }
  }
  if (attribute === 'name') {
    // the name set and followed by the site's own rename; what it does not write is listed
    const renamed = renameByTheSitesWriter(settlement, card, value);
    if ('code' in renamed) return { ok: false, code: renamed.code };
    delta.push(...renamed.delta);
    left.push(...renamed.left);
  }
  if (attribute === 'tie') {
    // the tie drawn again by its writer with the person alone its source and the chosen person its only target, on the
    // change's stream: its kind, strength and words the writer's; it stands where the old tie stood
    const ties = list(settlement.relationships);
    const old = ownTieOf(settlement, card);
    const at = old ? ties.indexOf(old) : -1;
    const ownId = old ? String(old.id) : `tie_${id}`;
    const taken = value === NO_TIE;
    const target = people.find((p) => String(p.id) === value);
    const key = base.fork(change.value !== undefined ? `value-${value}` : `ask-${ask}`);
    const pair = people.filter((p) => p === card || p === target);
    const powers = rec(settlement.powerStructure);
    const [tie = null] = taken ? [] : drawTies(pair, { config: rec(settlement.config), institutions: liveInstitutions(settlement) /* T9: the standing houses alone */, tier: settlement.tier, government: powers.government ?? null, ruler: seatedRulerOf(powers), seated: powers }, key.fork('tie'), { sources: new Set([card.id]) });
    if (tie) tie.id = ownId;
    const next = taken ? ties.filter((_, k) => k !== at) : at >= 0 ? ties.map((t, k) => (k === at ? /** @type {Rec} */ (tie) : t)) : [...ties, /** @type {Rec} */ (tie)];
    settlement.relationships = next;
    delta.push(taken ? { op: 'remove', thing: { kind: 'tie', id: ownId }, cause: 'attribute_set' } : old ? { op: 'change', thing: { kind: 'tie', id: ownId }, cause: 'attribute_set' } : { op: 'add', thing: { kind: 'tie', id: ownId }, cause: 'attribute_set' });
    if (tie) delta.push(...makersTie(settlement, tie));
    const oldTo = old ? people.find((p) => String(p.id) === String(old.to)) : null;
    if (target) asked.push(String(target.id));
    if (oldTo) asked.push(String(oldTo.id));
    const told = belowTheTie(settlement, card, oldTo ?? null, value, key, old);
    delta.push(...told.delta);
    left.push(...told.left);
  }
  left.push(...rareLeft(settlement, asked, (who) => (who === id ? rare : rareRowOf(rec(people.find((p) => String(p.id) === who)).secret))));
  return { ok: true, settlement, delta, left };
}

/**
 * WHAT STANDS ON A TIE, once it is another or gone. A goal aimed as a tie's goal at a person with whom its holder no longer stands in such a
 * tie (the person's, the old target's) is dealt again from that part's own options, the short first, then a long sharing its family; the
 * rumour of the prominent tie, then the pressure line that reads it, are each written again by their writer only where they repeat the old
 * tie's own words (which may name one of the two alone), or name the old pair and no tie between them stands.
 * @param {Rec} settlement the ties laid already @param {Rec} card @param {Rec | null} oldTo whom the old tie was to @param {string} value whom the new one is to @param {any} key the change's stream
 * @param {Rec | null} [gone] the tie that went, whose own words neither line may go on repeating though another tie stands between the two
 * @returns {{ delta: DeltaLine[], left: LeftLine[] }}
 */
export function belowTheTie(settlement, card, oldTo, value, key, gone = null) {
  /** @type {DeltaLine[]} */
  const delta = [];
  /** @type {LeftLine[]} */
  const left = [];
  const next = list(settlement.relationships);
  for (const holder of [card, oldTo]) {
    if (!holder) continue;
    for (const part of /** @type {const} */ (['short', 'long'])) {
      const it = rec(rec(rec(holder.goal).intent)[part]);
      const clash = part === 'long' && text(it.family) && text(it.family) === text(rec(rec(rec(holder.goal).intent).short).family);
      const unfit = it.family === 'TIES' && rec(it.target).kind === 'npc' && !tieGoalStands(debtorFirst(next, settlement.npcs), holder, it);
      if (!clash && !unfit) continue;
      const hid = String(holder.id);
      if (!mayDealAgain(holder, part)) { if (unfit && !typedWant(holder, part)) left.push(standsUnfit(hid, part)); continue; }
      if (dealGoalPart(settlement, holder, part, key.fork(`goal-${hid}-${part}`))) delta.push({ op: 'change', thing: { kind: 'person', id: hid }, field: 'goal', cause: 'tie_goal_redealt' });
      else left.push({ thing: { kind: 'person', id: hid }, cause: 'goal_unfit' });
    }
  }
  if (oldTo && String(oldTo.id) !== value) {
    const tied = next.some((t) => (t.from === oldTo.id && t.to === card.id) || (t.from === card.id && t.to === oldTo.id));
    const words = [gone?.description, gone?.tension].map(text).filter(Boolean);
    const tests = [card, oldTo].map((p) => wholeNameTest(text(p.name).replace(/\s*\(.*\)$/, '').trim()));
    const repeats = (/** @type {unknown} */ v) => { const t = JSON.stringify(v ?? null); return words.some((w) => t.includes(JSON.stringify(w).slice(1, -1))) || (!tied && tests.every((re) => !!re && re.test(t))); }; // its own words may name one of the two alone
    if (settlement.prominentRelationship && repeats(settlement.prominentRelationship)) {
      settlement.prominentRelationship = onStream(key.fork('prominent'), () => genRelNarrative(settlement)) ?? null;
      delta.push({ op: 'change', thing: { kind: 'part', name: 'prominentRelationship' }, cause: 'line_named_old_tie' });
    }
    if (settlement.pressureSentence && repeats(settlement.pressureSentence)) {
      settlement.pressureSentence = onStream(key.fork('pressure'), () => generatePressureSentence(settlement)) ?? null;
      delta.push({ op: 'change', thing: { kind: 'part', name: 'pressureSentence' }, cause: 'line_named_old_tie' });
    }
  }
  return { delta, left };
}

/**
 * A TIE TAKEN OUT FROM ITS OWN CARD (REMOVING 1, (q)), as "None" on a person's page takes it, and any tie the page prints: also one a
 * maker may not choose anew. The other person's own tie back, where there is one, is a card of its own and stays.
 * @param {Rec} settlement written in place @param {Rec} tie one row of its `relationships` @param {string} id the card's id @param {any} stream the change's own
 * @returns {{ delta: DeltaLine[], left: LeftLine[] }}
 */
export function takeTie(settlement, tie, id, stream) {
  settlement.relationships = list(settlement.relationships).filter((t) => t !== tie);
  /** @type {DeltaLine[]} */
  const delta = [{ op: 'remove', thing: { kind: 'tie', id }, cause: 'removed' }];
  const [card, oldTo] = [tie.from, tie.to].map((who) => list(settlement.npcs).find((p) => who != null && String(p.id) === String(who)) ?? null);
  if (!card) return { delta, left: [] };
  const told = belowTheTie(settlement, card, oldTo, NO_TIE, stream, tie);
  return { delta: [...delta, ...told.delta], left: told.left };
}

/** A line's key in TYPED_BOUNDS. @param {string} attribute @param {unknown} part */
const lineOf = (attribute, part) => (attribute === 'goal' ? (part === 'long' ? 'goal-long' : 'goal-short') : attribute);

/**
 * THE MAKER'S WORDS WRITTEN ((PT)): each at the place its attribute's option is stored (a trait's line is `writeTraits`; a goal's part in the goal with that part's intent taken away, the secret's words with nothing beside them, the
 * presentation's first line, the one hook, the post's limit); nothing below is dealt again. Empty words empty the place.
 * @param {Rec} settlement @param {Rec} change @param {string} attribute @param {string} id @param {number} bound @param {string} raw
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[] } | { ok: false, code: string, detail?: number }}
 */
function writeTyped(settlement, change, attribute, id, bound, raw) {
  const guarded = typedWords(raw, bound);
  if ('code' in guarded) return 'detail' in guarded ? { ok: false, code: guarded.code, detail: guarded.detail } : { ok: false, code: guarded.code };
  const words = guarded.words;
  const card = /** @type {Rec} */ (list(settlement.npcs).find((p) => String(p.id) === id));
  const was = structuredClone(card);
  /** @type {string} */
  let field = attribute;
  if (attribute === 'goal') {
    writeWant(card, change.part === 'long' ? 'long' : 'short', words);
  } else if (attribute === 'secret') {
    if (words) card.secret = { what: words }; else delete card.secret;
  } else if (attribute === 'presentation') {
    /** @type {Rec} */
    const presentation = { ...rec(card.presentation), behaviour: words };
    if (!words) delete presentation.behaviour;
    card.presentation = presentation;
  } else if (attribute === 'hook') {
    field = 'plotHooks';
    // only the hook the line shows (the first); the others kept (the twenty-third chair, 18:13 UTC on 2026-12-19)
    const rest = Array.isArray(card.plotHooks) ? card.plotHooks.slice(1) : [];
    if (words) card.plotHooks = [words, ...rest]; else if (rest.length) card.plotHooks = rest; else delete card.plotHooks;
  } else if (attribute === 'constraint') {
    field = 'activeConstraint';
    if (words) card.activeConstraint = words; else delete card.activeConstraint;
  }
  // a line of its own, and what hung on the line it takes the place of
  if (attribute !== 'goal') markChosen(card, attribute === 'secret' ? ['secret.what', 'secret.stakes']
    : attribute === 'presentation' ? ['presentation.behaviour'] : attribute === 'hook' ? ['plotHooks.0'] : ['activeConstraint'], was);
  return { ok: true, settlement, delta: [{ op: 'change', thing: { kind: 'person', id }, field, cause: 'attribute_typed' }], left: [] };
}

/**
 * What a rename leaves on the saved ROW (read by the door alone): the save's narrative copy (`aiData`), which the store's
 * rename moves by `applyCosmeticRename` and the door does not, listed where it names the old name (`ai_copy_name_old`).
 * @param {Rec} row @param {Rec} change @returns {LeftLine[]}
 */
function leftOnRow(row, change) {
  if (change.attribute !== 'name') return [];
  const card = list(rec(row.settlement).npcs).find((p) => String(p.id) === String(change.id));
  const test = card ? wholeNameTest(bareName(card.name)) : null;
  if (!card || !test) return [];
  return stringsAt(row.aiData, 'aiData', []).filter(([, str]) => test.test(str)).map(([where]) => ({ thing: { kind: 'person', id: String(card.id) }, cause: 'ai_copy_name_old', where }));
}

export default { kind: SET_PERSON_ATTRIBUTE, apply, leftOnRow, asItStands: true };
import { liveInstitutions } from '../institutions/institutionRoster.js'; // TOWN SECOND 1, T9: a ruined house does not count for a new person (the chair's ruling of 05:25 UTC on 2026-12-20); at the end of the file, so no cited line moves
import { seatedRulerOf } from '../seat/seatOffice.js'; // GOVERNMENT ONE 7: whose first the seat's person is; at the end, so no cited line moves
import { makersTie } from './placesMade.js'; // the maker's own tie stays as they made it; at the end, so no cited line moves
import { traitLine, traitWords } from '../../data/people/traitWords.js'; import { contraryToAny } from '../../data/people/contraryTraits.js'; // TRAIT CHOICES; at the end, so no cited line moves
import { isChosen, markChosen, unmark, writeWant } from '../people/chosenLines.js'; import { linesOffered } from '../people/linesThatFit.js'; import { wantOnPrices } from '../display/wantOnPrices.js'; // what the maker set stands; at the end, so no cited line moves

/** @type {Map<string, Set<string>>} */
const CRISIS_LINES = new Map();
/** The wants a crisis's own table deals, which stand in no list of the families: every sentence of it, and what is said in its place. @param {string} type @returns {Set<string>} */
function linesOfCrisis(type) {
  const known = CRISIS_LINES.get(type);
  if (known) return known;
  /** @type {Set<string>} */ const all = new Set();
  const walk = (/** @type {unknown} */ v) => { if (typeof v === 'string') { if (!all.has(v)) { all.add(v); walk(rec(NPC_GOAL_SIBLINGS)[v]); } } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk([rec(STRESS_GOAL_OVERRIDES)[type], type === 'under_siege' ? SIEGE_GOALS('') : null]);
  CRISIS_LINES.set(type, all);
  return all;
}
/** Is this a want that the table of this crisis deals? @param {unknown} words @param {string} type @returns {boolean} */
export const isWantOfCrisis = (words, type) => linesOfCrisis(type).has(heldCardLine(text(words))) || (type === 'under_siege' && /^Make the .+ last until the siege ends$/.test(text(words)));

/**
 * Whether a want is its maker's own words: it has none of the forge's stored beside it (as a page writes one, marked or, before the mark was kept,
 * not), or it is marked as theirs and is no line of the one stored beside it. @param {Rec} card @param {'short' | 'long'} part @returns {boolean}
 */
export function typedWant(card, part) {
  const goal = rec(card?.goal);
  const words = goal[part];
  if (typeof words !== 'string' || !words) return isChosen(card, `goal.${part}`); // left empty by hand: that is their word too
  const intent = rec(rec(goal.intent)[part]);
  const marked = isChosen(card, `goal.${part}`);
  // a successor the world's working made before their wants had an intent has none by either; those are its own words, not a maker's
  if (!text(intent.family)) return marked || !card.replacedNpc;
  if (!marked) return false;
  return !(isLineOfIntent(words, intent, part) || (intent.family === 'CRISIS' && [...Object.keys(STRESS_GOAL_OVERRIDES), 'under_siege'].some((type) => isWantOfCrisis(words, type))));
}

/** Whether a want is its maker's: picked from the list, or typed. @param {Rec} card @param {'short' | 'long'} part @returns {boolean} */
export const makersWant = (card, part) => isChosen(card, `goal.${part}`) || typedWant(card, part);

/**
 * MAY THIS WANT BE DEALT AGAIN? The one question of every step that would write another in its place (`tests/domain/townEdit/wantWriters.walker.test.js`
 * names them all). One of the forge's may. One its maker typed may not. One they picked may only where its own words name a person, a house, a
 * power or a dispute that is no longer here, for then it would be untrue; that it fits its person no more is told, and it stands.
 * @param {Rec} card @param {'short' | 'long'} part @param {(words: string, intent: Rec) => boolean} [gone] do these words name somebody or something that is gone?
 * @returns {boolean}
 */
export function mayDealAgain(card, part, gone = () => false) {
  if (!makersWant(card, part)) return true;
  const goal = rec(card.goal);
  return !typedWant(card, part) && gone(text(goal[part]), rec(rec(goal.intent)[part]));
}

/** What the maker is told of a want of their choice that stands where it fits no longer. @param {string} id @param {'short' | 'long'} part @returns {LeftLine} */
export const standsUnfit = (id, part) => ({ thing: { kind: 'person', id }, cause: 'goal_unfit', where: `goal.${part}` });
