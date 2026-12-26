/**
 * WHAT A SETTLEMENT'S LINES ARE READ FROM, ASKED OF A FINISHED RECORD (round 2, the lane "after"): the sweeps round2After1 to 3 share it. Every
 * line of a person's post, their two wants, their hook, secret and way of dealing, and each trouble's hooks: which of them the settlement, as it
 * stands, would refuse. The rules are the birth's own, asked of the record alone.
 */
import { cardLinesOf } from '../../src/generators/npcStructure.js';
import { wantOf, wantsStandOn } from '../../src/generators/people/wantsStand.js';
import { FIRST_OF_A_TRADE_LINES, cardPlaceShown } from '../../src/domain/people/cardPlaceShown.js';
import { withPeopleShown } from '../../src/domain/people/linesThatFit.js';
import { withHistoryShown } from '../../src/domain/display/historyShown.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { lineText } from '../../src/domain/facts/drawDeclared.js';
import { declarationAdmits, declarationOf } from '../../src/domain/facts/factVocabulary.js';
import { troubleHookPool } from '../../src/generators/history/troubleHooksOf.js';
import { NPC_CRIMINAL_SECRETS_BY_HOLDER, NPC_FACTION_LOYALTY, NPC_PLOT_HOOKS } from '../../src/data/npcData.js';
import { STRESS_INSTITUTION_EFFECTS } from '../../src/data/stressInstitutionEffects.js';
import { GOAL_FAMILY_LINES, GOAL_RESERVE_LINES } from '../../src/data/people/goalFamilies.js';
import { TITLE_LINE_DECLARATIONS } from '../../src/data/people/titleSecretsPresentations.js';
import { heldCardLine } from '../../src/data/people/personMention.js';
import { rulerTitleOn } from '../../src/domain/seat/rulerTitleShown.js';

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
/** The lines of the wants that say what they need or bear not, by the cell they stand in; a slot stands for whatever fills it. @type {Map<string, Array<{ re: RegExp, row: any }>>} */
const WANTS = new Map();
for (const [family, kinds] of [GOAL_FAMILY_LINES, GOAL_RESERVE_LINES].flatMap((table) => Object.entries(table))) for (const [kind, cell] of Object.entries(/** @type {any} */ (kinds))) for (const v of ['short', 'long']) {
  const rows = list(cell?.[v]).filter((/** @type {any} */ r) => r?.needs?.length || r?.excludes?.length).map((/** @type {any} */ row) => ({ row, re: new RegExp(`^${row.line.split(/\{[^}]+\}/).map((/** @type {string} */ x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.+')}$`) }));
  if (rows.length) WANTS.set(`${family} ${kind} ${v}`, [...(WANTS.get(`${family} ${kind} ${v}`) ?? []), ...rows]);
}
const HOOKS = new Map(Object.values(NPC_FACTION_LOYALTY).flat().map((/** @type {any} */ r) => [String(lineText(r)), r]));
const SECRETS = new Map([...Object.entries(TITLE_LINE_DECLARATIONS.secret), ...[...Object.values(STRESS_INSTITUTION_EFFECTS), ...Object.values(NPC_CRIMINAL_SECRETS_BY_HOLDER).flatMap((h) => Object.values(h))].flat().filter((r) => r?.secret).map((r) => [r.secret, r])]);
const WAYS = new Map([...Object.values(NPC_PLOT_HOOKS).flat().map((r) => [r.impression, r]), ...Object.entries(TITLE_LINE_DECLARATIONS.presentation)]);
/** The steward's lines, which speak of one who serves the seat. */
const SERVANT = /^(?:Reports on the tenants to someone who is not the master|Pockets part of the rents and dues|Lets certain tenants off their dues|Busy and short with anyone who is not a tenant or a master)/;

/** The lines of a card's post the settlement gives today. @param {any} s @param {any} facts @returns {(card: any, part: 'position' | 'limit', line: string) => boolean} */
function postGives(s, facts) {
  return (card, part, line) => {
    const lines = cardLinesOf(card, s, facts);
    if (!lines) return false;
    if (part === 'limit') return lines.constraints.includes(line);
    const shown = lines.positions.map((/** @type {string} */ x) => cardPlaceShown({ ...card, structuralPosition: x, _userEdits: null }, s));
    return lines.positions.includes(line) || shown.includes(line) || (FIRST_OF_A_TRADE_LINES.includes(line) && shown.some((x) => FIRST_OF_A_TRADE_LINES.includes(x)));
  };
}

/** Every line the settlement refuses today, each as a page prints it. @param {any} s @returns {string[]} */
export function refusedLines(s) {
  const facts = factsOf(s);
  const gives = postGives(s, facts);
  const stands = wantsStandOn(s);
  const bears = (/** @type {any} */ row, /** @type {any} */ npc) => !row || declarationAdmits(declarationOf({ needs: row.needs || [], excludes: row.excludes || [] }), facts, { ctx: { npc } }).admitted;
  /** @type {string[]} */ const out = [];
  for (const card of list(s.npcs)) {
    if (card.structuralPosition && !gives(card, 'position', card.structuralPosition)) out.push(`place: ${card.structuralPosition}`);
    if (card.activeConstraint && !gives(card, 'limit', card.activeConstraint)) out.push(`limit: ${card.activeConstraint}`);
    for (const v of /** @type {const} */ (['short', 'long'])) { const want = wantOf(card, v); if (want && !stands(card, v, want)) out.push(`want: ${want.line}`); }
  }
  const shown = withPeopleShown(withHistoryShown(s));
  for (const card of list(shown.npcs)) {
    // a want as the page says it, by what its own line needs or bears not: no good times in a siege, no buying where no market stands
    for (const v of ['short', 'long']) { const it = card.goal?.intent?.[v]; const line = heldCardLine(card.goal?.[v] ?? ''); if (!bears(WANTS.get(`${it?.family} ${it?.kind} ${v}`)?.find((x) => x.re.test(line))?.row, card)) out.push(`want, by its own line: ${line}`); }
    for (const hook of list(card.plotHooks)) if (!bears(HOOKS.get(hook), card)) out.push(`hook: ${hook}`);
    const [secret, look] = [heldCardLine(card.secret?.what ?? ''), heldCardLine(card.presentation?.impression ?? '')];
    if (!bears(SECRETS.get(secret), card)) out.push(`secret: ${secret}`);
    if (!bears(WAYS.get(look), card)) out.push(`way: ${look}`);
    if (s.powerStructure?.seat?.way === 'crown' && rulerTitleOn(s, card) !== null && (SERVANT.test(secret) || SERVANT.test(look))) out.push(`servant's line on one who owns the seat: ${secret} / ${look}`);
  }
  for (const t of list(shown.history?.currentTensions)) for (const hook of list(t.plotHooks)) if (!bears(troubleHookPool(t.type)?.find((r) => r.text === hook), null)) out.push(`trouble: ${hook}`);
  return out;
}

const text = (/** @type {any} */ v) => String(v ?? '').toLowerCase();
/** The names that stood in one record and stand no more in the other. @param {any} before @param {any} after */
function namesGone(before, after) {
  const names = (/** @type {any} */ s) => [...list(s.npcs), ...list(s.institutions)].map((x) => text(x.name)).concat(list(s.powerStructure?.factions).map((f) => text(f.faction)));
  const now = new Set(names(after));
  return names(before).filter((n) => n && !now.has(n));
}

/**
 * The lines a change moved though the settlement still gives them: each of a person who was there before and is there still. A want that a crisis
 * gave is no such line, nor is one that names somebody who is gone. @param {any} before @param {any} after @returns {string[]}
 */
export function movedForNothing(before, after) {
  const gives = postGives(after, factsOf(after));
  const stands = wantsStandOn(after, before);
  const gone = namesGone(before, after);
  const now = new Map(list(after.npcs).map((c) => [c.id, c]));
  /** @type {string[]} */ const out = [];
  for (const old of list(before.npcs)) {
    const card = now.get(old.id);
    if (!card) continue;
    for (const [part, field] of /** @type {const} */ ([['position', 'structuralPosition'], ['limit', 'activeConstraint']])) if (old[field] && old[field] !== card[field] && gives(card, part, old[field])) out.push(`${field}: ${old[field]} => ${card[field]}`);
    for (const v of /** @type {const} */ (['short', 'long'])) {
      const [was, is] = [wantOf(old, v), wantOf(card, v)];
      if (was && was.line !== is?.line && is?.intent?.family !== 'CRISIS' && !gone.some((n) => text(was.line).includes(n)) && stands(card, v, was)) out.push(`${v}: ${was.line} => ${is?.line}`);
    }
  }
  for (const t of list(before.history?.currentTensions)) {
    const is = list(after.history?.currentTensions).find((x) => x.type === t.type); // a trouble that is over takes its hooks along
    const pool = troubleHookPool(t.type);
    const facts = factsOf(after);
    for (const hook of pool && is ? list(t.plotHooks) : []) { const row = pool.find((r) => r.text === hook); if (row && !is.plotHooks.includes(hook) && declarationAdmits(declarationOf(row), facts).admitted) out.push(`trouble: ${hook}`); }
  }
  return out;
}

/** The lines of every person and trouble, by which two records are laid beside each other. @param {any} s @returns {Record<string, string>} */
export const linesOf = (s) => Object.fromEntries([
  ...list(s.npcs).flatMap((c) => [['place', c.structuralPosition], ['limit', c.activeConstraint], ['short', c.goal?.short], ['long', c.goal?.long], ['hook', JSON.stringify(c.plotHooks)], ['secret', c.secret?.what], ['way', c.presentation?.behaviour]].map(([k, v]) => [`${c.id} ${k}`, String(v ?? '')])),
  ...list(s.history?.currentTensions).map((t) => [`trouble ${t.type}`, JSON.stringify(t.plotHooks)]),
]);
