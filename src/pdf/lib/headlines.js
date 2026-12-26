/**
 * headlines — single-line "TLDR" insight for each chapter.
 *
 * Each function takes the relevant viewModel slice and returns either:
 *   - a string headline ready to render in <ChapterHeadline>
 *   - or null if there's nothing strong enough to surface
 *
 * Keep the logic conservative: only call something out when the data
 * actually warrants it. A weak or generic headline is worse than none —
 * it forces the DM to read past empty noise on every chapter opener.
 */
import { cap, humanize, label as labelOf } from './format.js';
import { coverageRatioPct } from './foodCoverage.js';
import { stripViabilityToken, trimViabilitySummary } from '../../domain/display/viabilityFilter.js'; // AR-19: the verdict line as the chapter prints it
import { institutionDisplayName, institutionDisplayNameShownIn } from '../../domain/display/institutionDisplayNameShown.js'; // NAMES BUILD 6 (CN-4): a house through the door
import { isArcaneSupportRow } from '../../domain/display/defenseDisplay.js'; // AR-23: the Arcane Support row's one reader
import { resourceDisplayName } from '../../domain/display/resourceDisplayName.js';
import { plotHookSourcePage } from '../../domain/dossier/plotHooks.js';
import { withPowerSentenceNames, powerNameInSentence } from '../../domain/display/powerSentenceName.js';
import { basePowerWordsOf } from '../../data/basePowerNames.js';
import { byPlace } from '../../domain/people/cardPowers.js';
import { nameHoldsRole } from '../../domain/people/nameHoldsRole.js'; // point 124c K10: a name that already holds its role
import { pickRendezvous } from '../../kernel/proseHash.js'; import { pickKeyOf } from '../../domain/display/pickKey.js';

// ── Shared plain-word helpers (the owner's style law of 2026-11-07: the label stays as the
// first word, the machinery leaves, the town's own nouns fill the slots) ──────────────────
const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** @param {number} n @returns {string} a count in words up to twelve, digits above */
const countWord = (n) => (n >= 0 && n < NUMBER_WORDS.length ? NUMBER_WORDS[n] : String(n));
/** @param {string} w @returns {string} */
const capFirst = (w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w);
/** A catalogue name in running prose: no "(3-10)" / "(district)" suffix, first letter lowered. */
const plainName = (name) => {
  const bare = String(name || '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  return bare && !/^[A-Z]{2}/.test(bare) ? bare.charAt(0).toLowerCase() + bare.slice(1) : bare;
};
/** "a palisade" / "an earthwork" / "massive walls and fortifications" (a plural takes no article). */
const withArticle = (phrase) => {
  if (!phrase) return phrase;
  if (/s$/i.test(phrase.split(/\s+and\s+/)[0]) && !/ss$/i.test(phrase)) return phrase;
  return `${/^[aeiou]/i.test(phrase) ? 'an' : 'a'} ${phrase}`;
};
/** "a", "a and b", "a, b and c" */
const listOf = (items) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
/** A label in sentence case: "Lightly Defended" → "Lightly defended", "Well-Defended" → "Well-defended". */
const sentenceCase = (labelText) => {
  const t = String(labelText || '').toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
};
/**
 * THE SEED CHOOSES (WIRING-RULINGS §8(3); point 121, TAIL-PICKS): one stable row per town, from a string the town always
 * carries: the row of the highest rendezvous rank of (that string, the row's own id), so an edit to a chapter's rows moves
 * only the towns that printed, or now out-rank to, the edited row. An EMPTY key takes the FIRST row (the helper's
 * contract; the old FNV modulus took the second of four on an empty key).
 * @template {{ id: string }} T @param {string} key @param {ReadonlyArray<T>} rows @returns {T}
 */
function seedPick(key, rows) {
  return /** @type {T} */ (pickRendezvous(rows, String(key || ''), (r) => r.id));
}

/** @typedef {{ where: string, what: string, after: string, seen: string | null, single: boolean }} OverviewHeadlineSlots */
/**
 * THE OVERVIEW HEAD'S ROWS (pdf.headlines.overview): four vantages on the town and its trouble, by id, append-only.
 * @type {ReadonlyArray<{ id: string, say: (s: OverviewHeadlineSlots) => string }>}
 */
export const OVERVIEW_HEADLINES = Object.freeze([
  // [traveller · S] what you walk into
  Object.freeze({ id: 'traveller', say: (/** @type {OverviewHeadlineSlots} */ s) => (s.single && s.seen
    ? `You reach ${s.where} and it shows at once: ${s.seen}`
    : `You reach ${s.where} in the middle of ${s.what}${s.after}`) }),
  // [local · S] what every house talks about
  Object.freeze({ id: 'local', say: (/** @type {OverviewHeadlineSlots} */ s) => `In ${s.where} the talk is all of ${s.what}${s.after}` }),
  // [official · S] what those in charge have to deal with
  Object.freeze({ id: 'official', say: (/** @type {OverviewHeadlineSlots} */ s) => `Those in charge of ${s.where} have ${s.what} on their hands${s.after}` }),
  // [newcomer · S] what you hear when you ask
  Object.freeze({ id: 'newcomer', say: (/** @type {OverviewHeadlineSlots} */ s) => `Ask in ${s.where} what is wrong and you hear of ${s.what}${s.after}` }),
]);

/**
 * THE ECONOMICS HEAD'S ROWS (pdf.headlines.economics), by id, append-only. Keyed on the top export and the prosperity: NO
 * TOWN in the key (named for RENAME-REDEALS, not changed).
 * AR-12 (the fifteenth chair's acceptance read, 2026-12-04): NO ROW STATES A SHARE of sales, income or living from the top
 * export alone ("Its income rests on healing waters" over INCOME SOURCES of Harvest 89% · Iron & Metalwork 11%). Every row
 * names it in the cover's own words (Cover.jsx: "Top export: X"), with no quantity: the share the chapter prints is of its
 * INCOME SOURCES, a list the export is not keyed into, so no quantity word is read. The four ids stay (no pick moves).
 * Old words, for the owner's veto list: trade "Most of what it sells is X"; local "Its people make their living from X";
 * official "Its income rests on X"; traveller "What goes out of here is mostly X".
 * @type {ReadonlyArray<{ id: string, say: (s: { topExport: string }) => string }>}
 */
export const ECONOMICS_HEADLINES = Object.freeze([
  // [trade · S] what it sells
  Object.freeze({ id: 'trade', say: (/** @type {{ topExport: string }} */ s) => `Its top export is ${s.topExport}` }),
  // [local · S] what households live on
  Object.freeze({ id: 'local', say: (/** @type {{ topExport: string }} */ s) => `Its top export is ${s.topExport}` }),
  // [official · S] what the purse rests on
  Object.freeze({ id: 'official', say: (/** @type {{ topExport: string }} */ s) => `Its top export is ${s.topExport}` }),
  // [traveller · S] what you see going out
  Object.freeze({ id: 'traveller', say: (/** @type {{ topExport: string }} */ s) => `Its top export is ${s.topExport}` }),
]);

/** @typedef {{ count: string, total: number, named: string }} NpcsHeadlineSlots */
/**
 * THE PEOPLE HEAD'S ROWS (pdf.headlines.npcs), by id, append-only.
 * @type {ReadonlyArray<{ id: string, say: (s: NpcsHeadlineSlots) => string }>}
 */
export const NPCS_HEADLINES = Object.freeze([
  // [official · S] who carries the weight
  Object.freeze({ id: 'official', say: (/** @type {NpcsHeadlineSlots} */ s) => `${s.count} people worth knowing, ${s.named} among them.` }),
  // [newcomer · S] what you hear when you ask
  Object.freeze({ id: 'newcomer', say: (/** @type {NpcsHeadlineSlots} */ s) => `Ask who matters here and you hear ${countWord(s.total)} names, ${s.named} among them.` }),
]);
/** How much of a food gap imports close, in words (the per cent stays in the section's table). */
function coverageWords(pct) {
  if (!(pct > 0)) return null;
  if (pct >= 90) return 'nearly all';
  if (pct >= 60) return 'most';
  if (pct >= 40) return 'about half';
  return 'some';
}

// ── Overview ────────────────────────────────────────────────────────────────
/**
 * THE CRISIS AS A THING SEEN, NEVER A KEY (STYLE-2-SURFACES D·P5 / D·F1; STYLE-RULINGS-2 B2).
 * The lead printed the crisis LABEL dropped in as a noun ("you hear of one thing: recently
 * betrayed"). Each crisis the slice names by its label (`o.stress[].label`, the stressTypes
 * label) now has a plain noun for the list and one clause of what a visitor sees or hears.
 * Every clause states only what the crisis kind itself guarantees — the discipline of
 * `crisisSummaryVantage.js`: no walls, gates, garrison or market (facts of their own), no hunger
 * outside a famine, a war line true for a town that gains by the war and one that pays for it,
 * a migration line true for arrivals and departures alike (the slice keeps no direction).
 * A label this table does not know (an authored custom crisis) is "the crisis", with no clause.
 * Every line is FOR THE OWNER'S VETO (docs/chair/2026-11-09/STYLE-2-FIRST-IMPRESSIONS-2026-11-09.md).
 * @type {Readonly<Record<string, Readonly<{ noun: string, seen: string }>>>}
 */
const CRISIS_SEEN = Object.freeze({
  'under siege': Object.freeze({ noun: 'the siege', seen: 'nothing comes in by road without the besiegers\' leave' }),
  famine: Object.freeze({ noun: 'the famine', seen: 'people queue for what food is handed out' }),
  'under occupation': Object.freeze({ noun: 'the occupation', seen: 'foreign officials give the orders' }),
  'politically fractured': Object.freeze({ noun: 'the quarrel over who rules', seen: 'each side has its own following, so no order is obeyed by everyone' }),
  'indebted to outside power': Object.freeze({ noun: 'the debt to outsiders', seen: 'what is owed abroad is paid before anything the people here need' }),
  'recently betrayed': Object.freeze({ noun: 'the betrayal', seen: 'neighbours watch each other, because someone they trusted sold them out' }),
  infiltrated: Object.freeze({ noun: 'the spies', seen: 'people lower their voices and wonder who is listening' }),
  'disease outbreak': Object.freeze({ noun: 'the sickness', seen: 'the sick are kept indoors, and people keep their distance from each other' }),
  'succession void': Object.freeze({ noun: 'the empty seat', seen: 'with nobody in the seat of power, those who want it are looking for support' }),
  'beast & raider threat': Object.freeze({ noun: 'the beasts and raiders', seen: 'no one travels the roads alone or after dark' }),
  insurgency: Object.freeze({ noun: 'the rising', seen: 'armed bands defy those in charge, and people are careful whom they are seen with' }),
  'religious conversion': Object.freeze({ noun: 'the change of faith', seen: 'more people take up the new gods every week, and families argue over which to keep' }),
  'slave revolt': Object.freeze({ noun: 'the revolt', seen: 'the enslaved have risen against their masters' }),
  wartime: Object.freeze({ noun: 'the war', seen: 'everyone has a view on what the fighting costs and who gains by it' }),
  'mass migration': Object.freeze({ noun: 'the families on the move', seen: 'carts piled with bundles crowd the roads' }),
});

export function overviewHeadline(o, identity) {
  if (!o) return null;
  // THE LABEL FIRST ("Struggling."), then the town, its size and the trouble it is in as a thing
  // seen (CRISIS_SEEN above). The safety label and the chip count were machinery (STYLE-AUDIT §2a
  // #1). No clause judges the season: "Comfortable … in a hard season" set the lead against its own
  // label (D·P5), so the prosperity label is the one judgment the line makes.
  const name = identity?.name || null;
  // "Thorpe" on every reader surface (ODQ §934.63 F14): the tier LABEL, never the token.
  const tierWord = (identity?.tier || identity?.tierKey || '').toLowerCase() || null;
  const pop = Number(identity?.population);
  const place = tierWord
    ? `${name ? `${name}, ` : ''}a ${tierWord}${Number.isFinite(pop) && pop > 0 ? ` of ${pop.toLocaleString('en-US')}` : ''}${name ? ',' : ''}`
    : (name || null);
  if (!place && !o.prosperity) return null;
  const lead = o.prosperity ? `${cap(String(o.prosperity).toLowerCase())}. ` : '';
  const crises = (o.stress || [])
    .map((x) => String(x?.label || '').trim().toLowerCase())
    .filter(Boolean)
    .map((key) => (Object.hasOwn(CRISIS_SEEN, key) ? CRISIS_SEEN[key] : { noun: 'the crisis', seen: null }))
    .filter((c, i, all) => all.findIndex((d) => d.noun === c.noun) === i);
  const where = place || 'the place';
  let body;
  if (crises.length) {
    const what = listOf(crises.map((c) => c.noun));
    const seen = crises[0].seen;
    // One crisis: the clause follows a colon. Several: the nouns are listed and the first crisis's
    // clause is its own sentence, so the colon never pins one crisis's evidence on the list.
    const after = seen ? (crises.length === 1 ? `: ${seen}` : `. ${capFirst(seen)}`) : '';
    body = seedPick(pickKeyOf(identity, name || tierWord || ''), OVERVIEW_HEADLINES).say({ where, what, after, seen, single: crises.length === 1 });
  } else {
    // AR-11 (the fifteenth chair's acceptance read, 2026-12-04): "has no crisis on its hands this season" is WITHHELD.
    // The clause may print only where the same document has no stress in force, no hook of a crisis category (the Plot
    // Hooks chapter's list) and nothing in Tonight's "What is urgent" line; this head is handed the overview slice and the
    // identity alone, which carry neither the hooks nor the record's pressure sentence. The place stands without it.
    body = place ? capFirst(place.replace(/,$/, '')) : null;
  }
  const tail = o.viability === false ? ' It may not survive as it stands.' : '';
  if (!body) return `${lead.trim()}${tail}`;
  return `${lead}${body}.${tail}`;
}

export function overviewTone(o) {
  if (o?.stress?.length) return 'bad';
  if (o?.prosperityTone === 'good') return 'good';
  if (o?.prosperityTone === 'warn') return 'warn';
  return 'gold';
}

// ── Power Structure ─────────────────────────────────────────────────────────
export function powerHeadline(power, _identity) {
  if (!power) return null;
  const govType = power.head?.government || (power.governmentType ? humanize(power.governmentType).toLowerCase() : null); // the governments, ONE 9: a government's name keeps its capitals
  const factions = (power.factions || []).filter(f => !(power.head && f?.of)); // ONE 13: a bloc leans on a power and is not counted beside it
  const top = factions.find(f => f?.isGoverning); // GOVERNMENT ONE 11: never the first row for the seat
  const challenger = factions.filter(f => !f?.isGoverning).sort((a, b) => (b?.power || 0) - (a?.power || 0))[0];

  if (!govType && !top) return null;
  const bits = [];
  // powerSlice factions expose `.name` (mapped from f.faction); the old `.faction`
  // reads were always undefined so the headline never named the governing body. Sheet 12, rows 1502 and 1503: the line
  // names the power that holds the seat and no government beside it, and a small number is a word.
  // TAIL-EXPORTS-PDF batch 1 (ruling E2): a power named in the sentence takes its prose form (powerSentenceName.js), and
  // A POWER'S STANDING IN A SENTENCE READS THE POWER'S OWN STRENGTH: where the strongest rival outweighs the governing
  // power, the line says so ("holds the seat, but more weight lies with …"), never "pressing close behind".
  // The chair's ruling of 2026-12-21: a simpler base name takes its sentence form and its number from the one table
  // ("The Merchants hold the seat, but more weight lies with the Military"); every other name prints as before.
  const topName = top?.name ? powerNameInSentence(top.name, true) : null;
  const chName = challenger?.name ? powerNameInSentence(challenger.name) : null;
  const topMany = !!basePowerWordsOf(top?.name)?.plural;
  const outweighed = !!(topName && chName && challenger?.power && top?.power && challenger.power > top.power);
  if (topName && outweighed) bits.push(`${topName} ${topMany ? 'hold' : 'holds'} the seat, but more weight lies with ${chName}`);
  else if (topName) bits.push(`${topName} ${topMany ? 'rule' : 'rules'}`);
  else if (govType) bits.push(`${capFirst(govType)} rule`);
  // The ', with …' continuation weaves onto a LEAD clause — only add it when a lead
  // exists, or a nameless governing faction with no governmentType (no lead pushed)
  // would make the comma clause the first and only element, opening the headline on a comma.
  if (outweighed) {
    // the order is said in the lead clause
  } else if (bits.length && challenger?.name && challenger?.power && top?.power && challenger.power >= top.power * 0.7) {
    bits.push(`, with ${chName} pressing close behind`);
  } else if (bits.length && factions.length > 2) {
    bits.push(`, with ${countWord(factions.length - 1)} other power${factions.length - 1 === 1 ? '' : 's'} competing for influence`);
  }
  if (!bits.length) return null;
  return bits.join('') + '.';
}

export function powerTone(power) {
  if (!power) return 'gold';
  const stab = (power.stability || '').toLowerCase();
  if (stab === 'unstable' || stab === 'fragile' || stab === 'volatile') return 'bad';
  if (stab === 'tense' || stab === 'contested') return 'warn';
  return 'gold';
}

// ── Economics ───────────────────────────────────────────────────────────────
export function economicsHeadline(eco) {
  if (!eco) return null;
  // THE LABEL FIRST ("Struggling."), then what the place lives on and whether it feeds itself,
  // in words. The complexity gloss doubled "economy economy" and the per cent was machinery
  // (STYLE-AUDIT §2a #2); both stay in the section's own rows.
  const lead = eco.prosperity ? `${cap(String(eco.prosperity).toLowerCase())}.` : null;
  // TAIL-EXPORTS-PDF batch 1 (ruling E1; the law of a siege): what it sells as the tab's Exports print it
  // (`exportsShown`, tradeListsAsPrinted), and nothing named as going out where a siege stops trade.
  const exportList = Array.isArray(eco.exportsShown) ? eco.exportsShown : (eco.primaryExports || []);
  const topExport = !eco.tradeStopped && exportList[0] ? plainName(labelOf(exportList[0])).toLowerCase() : null;
  const fb = eco.foodBalance || {};
  let food = null;
  if (fb?.deficit > 0) {
    // Shared coverage formula (foodCoverage), banded into words. AR-21a (the fifteenth chair's ruling, 2026-12-04): the band
    // is drawn from the per cent the chapter's FOOD SECURITY row PRINTS ("imports cover N% of gap"), never from the raw
    // ratio ("most" beside a printed 90%). JOIN-1: that per cent is the producer's own rounding of the same two keys the
    // record writes (`viewModelPrimitives.js :: coveragePct`, Math.round of importCoverage over rawDeficit, read by
    // `foodBlockShown`), so the head rounds the ratio itself and reads no key only the view model carries; the standing
    // test's food arm holds it to the printed row.
    const raw = coverageRatioPct(fb.importCoverage, fb.rawDeficit);
    const printedPct = raw == null ? 0 : Math.round(raw);
    const shareWords = coverageWords(printedPct);
    food = shareWords
      ? `it grows less food than it eats, and imports make up ${shareWords} of the gap`
      : 'it grows less food than it eats, and nothing comes in to make up the gap';
  } else if (fb?.surplus > 0) {
    food = 'it grows more food than it eats';
  }
  let body = null;
  if (topExport) {
    body = seedPick(`${topExport}|${eco.prosperity || ''}`, ECONOMICS_HEADLINES).say({ topExport });
    if (food) body += `; ${food}`;
  } else if (food) {
    body = capFirst(food);
  }
  if (!lead && !body) return null;
  return [lead, body ? `${body}.` : null].filter(Boolean).join(' ');
}

export function economicsTone(eco) {
  if (!eco) return 'gold';
  const fb = eco.foodBalance || {};
  if (fb?.deficit > 0) {
    // Compare the RAW (un-rounded) ratio at the 60% boundary — rounding here would
    // flip the tone for values like 59.6%.
    const pct = coverageRatioPct(fb.importCoverage, fb.rawDeficit) ?? 0;
    return pct < 60 ? 'bad' : 'warn';
  }
  return 'gold';
}

// ── Defense ────────────────────────────────────────────────────────────────
export function defenseHeadline(def, _identity, record = null) { // NAMES BUILD 6 (CN-4): handed the print's record, each house through the door
  if (!def) return null;
  // THE LABEL FIRST ("Lightly defended"), the score in plain figures, then what stands: the
  // enclosure and the force by their roster names (READS `defenseProfile.institutions`, the
  // buckets the defence purse pays for). "Defense for a thorpe:" and "avg defense" were
  // machinery (STYLE-AUDIT §2a #3).
  const readiness = def.readiness?.label || (typeof def.readiness === 'string' ? def.readiness : null);
  const avg = def.scoreAvg ?? null;
  if (!readiness && avg == null) return null;
  const inst = def.institutions || {};
  const wallName = plainName(institutionDisplayNameShownIn(inst.walls?.[0] || '', record)) || null;
  const forceRow = [inst.garrison, inst.watch, inst.militia, inst.mercenary, inst.charter]
    .map((rows) => institutionDisplayNameShownIn(rows?.[0] || '', record)).find(Boolean);
  const force = forceRow ? `the ${plainName(forceRow)}` : null;
  const wall = wallName ? withArticle(wallName) : null;
  // ROUND 2 (force, 4): under an occupation the works are named alone. The row beneath says that the occupiers hold them, so no force of the
  // place holds them here, and nothing is said of who does or does not.
  const occupied = crisisOf(record ?? { stress: def.stress }).has('occupied');
  const hired = defenceOf(record).mercenary; // a free company's hall is a hired company, though no bucket of the profile holds it
  let what;
  if (occupied) what = wall ?? 'no walls';
  else if (wall && force) what = `${wall}, held by ${force}`;
  else if (wall) {
    // RUN 23 (2026-12-23): "no one trained to hold it" claims the chapter prints no force, so it is WITHHELD where one prints
    // (its ARMED FORCES groups beside the fortifications: a hedge wizard under Arcane Defense, hl-1204-hamlet-slavic-11).
    const af = def.armedForces;
    const forcePrints = FORCE_GROUPS.some((k) => (af?.[k] || []).length > 0);
    what = forcePrints || hired ? wall : `${wall}, and no one trained to hold it`;
  }
  else if (force) {
    // AR-21b (the fifteenth chair's ruling, 2026-12-04): "is all that stands guard" claims the force is the only one, so it
    // prints only where exactly one force prints in the chapter (its ARMED FORCES groups beside the fortifications, as
    // deriveArmedForces gives them to the slice); where more print, or none is handed, the clause is WITHHELD.
    const af = def.armedForces;
    const printed = af ? new Set(['standing', 'contracted', 'charter', 'arcane']
      .flatMap((k) => (af[k] || []).map((f) => plainName(institutionDisplayNameShownIn(f?.name || '', record) || f?.name || ''))).filter(Boolean)) : null;
    what = printed && printed.size === 1 ? `no walls; ${force} is all that stands guard` : 'no walls';
  }
  else {
    // TAIL-EXPORTS-PDF batch 1: the Defense tab's words (noForceLine.js), beside its "armed citizens". AR-21d (the fifteenth
    // chair's ruling, 2026-12-04): "and no organized force" only on the chapter's own condition for its no-force line, no
    // group of `def.armedForces` holding a row (DefenseSecurity.jsx's FORCE_GROUPS: fortifications, standing, contracted,
    // charter, arcane: every group the slice's `deriveArmedForces` hands it; restated here by the ruling, held to the
    // chapter by the standing test's equivalence arm). Where any group prints (a hedge wizard under Arcane Defense), or
    // none is handed, the head says "no walls" alone. (JOIN-1: read over every group the slice carries, not by naming
    // them, so the line answers no fact by a name test: tests/lint/factLayers.walker.test.js READERS.)
    const af = def.armedForces;
    const noGroup = !!af && !hired && !Object.values(af).some((rows) => Array.isArray(rows) && rows.length > 0);
    what = noGroup ? 'no walls and no organized force' : 'no walls';
  }
  // The readiness label carries the grade; the 0-100 mean stays in the section's bars (a digit
  // in prose is the machinery the owner struck).
  const head = readiness ? sentenceCase(readiness) : 'Defences';
  // AR-23 (the fifteenth chair's acceptance read, 2026-12-04): `magicDependency` is the TOWN's dependency on magic (its
  // healing, its food), not its defence's. The clause prints only where the chapter's own Arcane Support row (the slice's
  // `supportingCapabilities`, defenseDisplay.js :: deriveSupportingCapabilities) says a practitioner stands with the defence.
  const arcane = (def.supportingCapabilities || []).find(isArcaneSupportRow); // the row's one reader (JOIN-1)
  const magic = !occupied && def.magicDependency && arcane?.status === 'Present' ? ' It leans on magic to hold.' : '';
  return `${head}: ${what}.${magic}`;
}

export function defenseTone(def) {
  if (!def) return 'gold';
  const r = (def.readiness?.label || def.readiness || '').toString().toLowerCase();
  if (r.includes('critical') || r.includes('underdef') || r.includes('vulnerab')) return 'bad';
  if (r.includes('marginal') || r.includes('thin')) return 'warn';
  return 'good';
}

// ── Services ───────────────────────────────────────────────────────────────
export function servicesHeadline(services, record = null) { // NAMES BUILD 6 (CN-4): handed the print's record, each house through the door on its STORED name
  if (!services) return null;
  const list = services.detailed || [];
  const total = list.length;
  if (!total) return null;
  // SLOTTED FROM THE ROSTER ONLY (STYLE-RULINGS §1, #6): a small place names its houses; a
  // large one names its two largest groups with their counts. "On the books" and "heaviest in"
  // were machinery.
  if (total <= 8) {
    // Each house by its display name, through the one institution label seam.
    const stored = new Map((Array.isArray(record?.institutions) ? record.institutions : []).map((/** @type {any} */ r) => [institutionDisplayName(r), r?.name])); // the slice carries the display name; the door reads the stored one
    const names = [...new Set(list.map((inst) => plainName(institutionDisplayNameShownIn(stored.get(inst?.name) || inst, record))).filter(Boolean))];
    return `${capFirst(countWord(total))} institution${total === 1 ? '' : 's'}: ${listOf(names)}.`;
  }
  const byCat = {};
  for (const inst of list) {
    const c = String(inst?.category || 'other').toLowerCase();
    byCat[c] = (byCat[c] || 0) + 1;
  }
  const sorted = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const groups = sorted.slice(0, 2).map(([c, n]) => `${printedGroupingOf(cap(humanize(c)))} (${n})`);
  return `${capFirst(countWord(total))} institutions; the largest groups are ${listOf(groups)}.`;
}

// ── Resources ──────────────────────────────────────────────────────────────
export function resourcesHeadline(resources) {
  if (!resources) return null;
  // The resources slice exposes exportPotential ({ product, chain, value }) + nearbyDepleted
  // (resource keys). The old read took `labelOf` of the export row, which has no label, and
  // printed "Exports , ;" (STYLE-AUDIT §2b-6).
  // AR-20 (the fifteenth chair's acceptance read, 2026-12-04): POTENTIAL IS NOT FACT. "It sends out X" may print only for
  // goods in the town's EXPORTS as chapter 07 reads them, and this head is handed the potential and the depleted grounds
  // alone (ResourcesProduction.jsx), so the goods it names are named as the section labels them: "Export potential". The
  // `primaryExports` fallback (a list the call never passes, and not the section's) is no longer read.
  const exports = resources.exportPotential || [];
  const depleted = resources.nearbyDepleted || [];
  const goods = [...new Set(exports.slice(0, 2)
    .map((e) => (typeof e === 'string' ? e : e?.product || labelOf(e)))
    .flatMap((g) => String(g || '').replace(/_/g, ' ').split(/\s*,\s*/))
    .map((g) => plainName(g).toLowerCase())
    .filter(Boolean))].slice(0, 4);
  // named as the list under this line names them
  const spent = depleted.map((k) => resourceDisplayName(String(k)).toLowerCase()).filter(Boolean);
  const bits = [];
  if (goods.length) bits.push(`Export potential: ${listOf(goods)}`);
  if (spent.length) {
    const plural = spent.length > 1 || /s$/.test(spent[0]);
    bits.push(spent.length > 2
      ? `${capFirst(countWord(spent.length))} nearby resources are depleted: ${listOf(spent)}`
      : `The nearby ${listOf(spent)} ${plural ? 'are' : 'is'} depleted`);
  }
  if (!bits.length) return null;
  return bits.join('. ') + '.';
}

// ── Viability ──────────────────────────────────────────────────────────────
/** The band token the verdict line opens with ("VIABLE BUT STRAINED: …"), which the chapter strips before printing it. */
const VERDICT_BAND = /^\s*[✗✓△]?\s*(NOT VIABLE|VIABLE(?: [A-Z][A-Z ]*)?)\s*:/;

export function viabilityHeadline(viability) {
  if (!viability) return null;
  // THE VERDICT FIRST ("Viable,"), then the ONE reason in plain words, from the record's own
  // food balance, dependency count and first critical issue. The lowercase enum ("viable.") and
  // the verdict printed twice were machinery (STYLE-AUDIT §2a #4); the chapter keeps the summary.
  // AR-19 (the fifteenth chair's acceptance read, 2026-12-04): THE BAND IS THE VERDICT LINE'S. The chapter prints the
  // slice's `summary` (deriveViability's, its token stripped) under this head, so the head reads that line's band and
  // never a band of its own; "it feeds itself and needs no outside trade" (old last line) is WITHHELD: it may print only
  // where the verdict's reader says the town buys in nothing, and that fact (`buysIn`) is not in the slice. In the
  // self-sufficient band, in a band the head's table lacks, or where the band's own figure is absent here, the head is the
  // verdict line's own first clause.
  const summary = String(viability.summary || '');
  const band = VERDICT_BAND.exec(summary)?.[1]?.trim() ?? null;
  const verdictLine = trimViabilitySummary(stripViabilityToken(summary));
  const firstClause = verdictLine.split(/[,;:]\s/)[0].trim().replace(/\.$/, '');
  const notViable = band ? band === 'NOT VIABLE' : (viability.viable === false || viability.verdict === 'notViable');
  if (notViable) {
    const issues = viability.criticalIssues || [];
    const first = String(issues[0]?.description || issues[0]?.message || '').trim().replace(/\.$/, '');
    const more = issues.length > 1 ? ` There ${issues.length === 2 ? 'is' : 'are'} ${countWord(issues.length - 1)} more critical issue${issues.length === 2 ? '' : 's'}.` : '';
    return first ? `Not viable. ${capFirst(first)}.${more}` : 'Not viable: it cannot last as it stands.';
  }
  if (!band && viability.viable !== true && !viability.verdict) return null;
  const fb = viability.metrics?.foodBalance || {};
  const deps = viability.metrics?.dependencyCount || 0;
  if ((band ? band === 'VIABLE BUT STRAINED' : true) && fb.deficit > 0) {
    const shareWords = coverageWords(coverageRatioPct(fb.importCoverage, fb.rawDeficit) ?? 0);
    const channel = fb.importChannel ? plainName(fb.importChannel) : 'trade';
    return shareWords
      ? `Viable, but it cannot feed itself: ${shareWords} of the food it lacks comes in by ${channel}.`
      : 'Viable, but it cannot feed itself, and nothing comes in to close the gap; it lives on its stores.';
  }
  // What `dependencyCount` counts is the kinds of goods the place must buy in, never its roads (row 1569).
  // AR-21c (the fifteenth chair's ruling, 2026-12-04): the line that leans on trade never stands over a town whose
  // Trade tile reads isolated (the slice's `metrics.tradeAccess`, the economic record's own word, which the tile prints);
  // there the head is the verdict's first clause.
  const isolated = /isolated/i.test(String(viability.metrics?.tradeAccess || ''));
  if ((band ? band === 'VIABLE WITH CRITICAL DEPENDENCIES' : true) && deps > 0 && !isolated) {
    return 'Viable, as long as the goods it must buy in keep arriving.';
  }
  return firstClause ? `Viable: ${firstClause}.` : 'Viable.';
}

export function viabilityTone(viability) {
  if (!viability) return 'gold';
  if (viability.viable === false) return 'bad';
  if (viability.viable === true) return 'good';
  return 'warn';
}

// ── History ────────────────────────────────────────────────────────────────
export function historyHeadline(history) {
  if (!history) return null;
  // The age, the events and the open tensions, counted in words. The historical character is
  // NOT repeated here: it prints as the chapter's lead two lines below (STYLE-AUDIT §3).
  const age = history.age;
  const events = (history.events || []).length;
  const tensions = (history.tensions || []).length;
  const counts = [];
  if (events) counts.push(`${countWord(events)} event${events === 1 ? '' : 's'} on record`);
  if (tensions) counts.push(`${countWord(tensions)} tension${tensions === 1 ? '' : 's'} still unresolved`);
  if (age === 0) return `Newly founded${counts.length ? `, with ${listOf(counts)}` : ''}.`;
  if (!age && !counts.length) return null;
  if (!age) return `${capFirst(listOf(counts))}.`;
  return `Founded ${age} year${age === 1 ? '' : 's'} ago${counts.length ? `, with ${listOf(counts)}` : ''}.`;
}

// ── NPCs ───────────────────────────────────────────────────────────────────
export function npcsHeadline(npcs) {
  if (!npcs) return null;
  const list = npcs.all || [];
  if (!list.length) return null;
  const sorted = npcs.sorted || byPlace(list);
  const top = sorted[0];
  const total = list.length;
  if (!top) return null;
  // W7 HOOKS (the owner's style law of 2026-11-07; STYLE-RULINGS §1 #7): the people by name, TITLE and RANK
  // (the people car's card: `title` is the house's title, `powerLine` the rank in its power, "first of Elder
  // Council"); "(power N)" was machinery, and the struck variant's "the fisherman" is never written — the
  // card's own title is.
  // the first rank only: a card backed by two powers prints "first of A · member of B"; the headline keeps the first.
  // POWERS-16 (the chair's ruling (r2)): the rank line set in this sentence names its power in the prose form, from one leaf
  // K10 (point 124c): a born name that already holds its title in brackets is not followed by it again (the one helper)
  const who = [nameHoldsRole(top.name, top.title) ? '' : top.title, withPowerSentenceNames(String(top.powerLine || '').split(' · ')[0])].filter(Boolean).join(', ');
  const named = `${top.name}${who ? `, ${who},` : ''}`;
  if (total === 1) return `One person worth knowing: ${named.replace(/,$/, '')}.`;
  const count = capFirst(countWord(total));
  return seedPick(pickKeyOf(top, String(top.name || '')), NPCS_HEADLINES).say({ count, total, named }); // the person's id (point 124)
}

/** The groups of the armed forces as the chapter prints them. */
const FORCE_GROUPS = Object.freeze(['standing', 'contracted', 'charter', 'arcane']);

// ── Hooks ──────────────────────────────────────────────────────────────────
/** The group a reader knows, by the page the chapter prints the hook under (plotHooks.js :: PLOT_HOOK_SOURCE_PAGES). */
const HOOK_GROUP_PLAIN = Object.freeze({
  npcs: 'the people', power: 'the conflicts between its powers', history: 'its history and its tensions',
  traditions: 'its traditions', viability: 'its outlook', defense: 'its defence', crisis: 'the crisis',
});
export function hooksHeadline(hooks) {
  if (!hooks) return null;
  const all = hooks.all || [];
  if (!all.length) return null;
  // W7 HOOKS (the owner's style law of 2026-11-07; STYLE-RULINGS §1 #5): tallied by the GROUP THE CHAPTER
  // PRINTS (the source page), never by the collector's category key ("heaviest from tension" named a group
  // the page does not print). One hook per card since the people car, so the people's group is the cast.
  const byPage = {};
  for (const h of all) {
    const id = plotHookSourcePage({ category: h?.category, source: h?.sourceName ?? h?.source, crisis: h?.crisis }).id;
    byPage[id] = (byPage[id] || 0) + 1;
  }
  const [topId, topCount] = Object.entries(byPage).sort((a, b) => b[1] - a[1])[0];
  const where = HOOK_GROUP_PLAIN[topId] || 'the settlement';
  const total = all.length;
  const count = total <= 12 ? capFirst(countWord(total)) : String(total);
  if (topCount === total) return `${count} hook${total === 1 ? '' : 's'} to pull, all of them belonging to ${where}.`;
  return topCount * 2 > total
    ? `${count} hooks to pull; most of them belong to ${where} (${topCount}).`
    : `${count} hooks to pull; the largest group belongs to ${where} (${topCount}).`;
}

// ── Relationships ──────────────────────────────────────────────────────────
export function relationshipsHeadline(rel) {
  if (!rel) return null;
  // The relationships slice exposes `neighbours` (external) + `internal`, not the
  // `all`/`relationships` the old code read.
  const neighbours = rel.neighbours || rel.all || [];
  const internal = rel.internal || rel.relationships || [];
  const total = neighbours.length + internal.length;
  if (!total) return null;
  // W7 HOOKS (the owner's style law of 2026-11-07): the ties in words; "links … on file" was machinery.
  // Since the people car each card holds ONE outgoing tie (R-P7), so the internal count is the people's ties.
  const bits = [];
  if (neighbours.length) bits.push(`ties to ${countWord(neighbours.length)} neighbouring place${neighbours.length === 1 ? '' : 's'}`);
  if (internal.length) bits.push(`${countWord(internal.length)} tie${internal.length === 1 ? '' : 's'} among its own people`);
  return `${capFirst(listOf(bits))}.`;
}
import { printedGroupingOf } from '../../data/categoryVocabulary.js'; // row 1533: a group by the word its heading prints
import { crisisOf } from '../../domain/facts/crisisKind.js'; // ROUND 2 (force): the occupation, for the head on Defence
import { defenceOf } from '../../domain/facts/defence.js'; // and the hired company
