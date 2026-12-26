/**
 * domain/display/guardLineUnderTheLaw.js — A LINE THAT SAYS HOW A WRONG IS ANSWERED READS THE LAW'S BAND (BAR5-SAFETY,
 * LAW 2's `L2.law.collapsed` of BRIEF-BAR5; the audit's C42116: 29 towns of the census's 720 and 13 of the fresh 300 at
 * 600b7683a; vetoable by the owner).
 *
 * The guard assessment's no-watch lines (`safetyProfile.js :: NO_WATCH_SMALL`, drawn on the watch alone: "A thief is
 * known by name within a day, and everyone shuns them until they make it right") and the court's line ("Thieves here know
 * that the court sits and the cells are real") say that a wrong is answered. They printed beside the Foundations row's
 * `Law & order · Collapsed`. The safety profile is written at the economy step, before anything the band reads, so the
 * draw cannot read it: each such line is DECLARED here (`law: > collapsed`, the band the page prints:
 * `facts/lawBand.js`) with its twin, and the guard assessment's one reader (`defenseDisplay.js ::
 * deriveGuardAssessment`, read by the Defense tab and the printed export alike) prints the twin where the page prints the
 * band Collapsed. The draw is not moved and the record is not written: the stored line stays as drawn, and a DM's own
 * line (an edited field) is never touched.
 *
 * Keyed by the printed text, as `SAFETY_LINE_SIBLINGS` is; enrolled in `scripts/lib/table-pools.mjs ::
 * DECLARATION_CHANNELS`. Pure: no draw, no clock, no write.
 */
import { lawBandOf } from '../facts/lawBand.js';
import { atomHolds } from '../facts/factVocabulary.js';
import { defenceOf } from '../facts/defence.js';
import { resolveSibling } from '../facts/drawDeclared.js';

/** The atom every line of this table presumes: the page's `Law & order` band above Collapsed. */
export const LAW_ANSWERS_ATOM = 'law: > collapsed';

/**
 * One declared sibling set (the safety writer's `declaredSet` form): the original needs the atom; its twin excludes it. A
 * twin given as a row brings its own declaration of what it names (LAST-DECLARE).
 * @param {string} text @param {string | { text: string, needs?: ReadonlyArray<string> }} twin
 */
const declaredSet = (text, twin) => Object.freeze([
  Object.freeze({ text, needs: Object.freeze([LAW_ANSWERS_ATOM]) }),
  Object.freeze({ ...(typeof twin === 'string' ? { text: twin } : twin), twinOf: text, excludes: Object.freeze([LAW_ANSWERS_ATOM]) }),
]);

/**
 * The twin of the court's lines where a court and a prison stand (`safetyProfile.js :: COURT_AND_PRISON`). It names the
 * prison, so it declares it (LAST-DECLARE, 2026-11-18): its originals print only on the writer's court-and-prison branch,
 * so the atom holds wherever it can print (509 towns of the 900, the 525 and 700 besieged births print an original; the
 * prison stands in every one).
 */
const COURT_AND_PRISON_UNDER_COLLAPSE = Object.freeze({ text: ' A court and a prison stand, but few offenders are ever brought to either.', needs: Object.freeze(['prison']) });
/** The twin where a court stands and no prison (`safetyProfile.js :: COURT_NO_PRISON`). */
const COURT_ONLY_UNDER_COLLAPSE = ' A court stands, though few offenders are ever brought before it, and there is nowhere to hold them.';
/** The twin of the quarrel line, its plain and its violent telling alike (`safetyLineTruth.js :: quarrelUnderViolence`). */
const QUARREL_UNDER_COLLAPSE = 'Nobody here is paid to keep order. A quarrel no longer goes to the heads of the oldest families; it is settled by whoever is stronger.';

/**
 * THE LINES THAT SAY HOW A WRONG IS ANSWERED, and each one's twin true where the law has collapsed. Every original is a
 * line the safety writer prints whole (the no-watch lines) or as the guard assessment's tail (the court's lines, with their
 * leading space); `tests/domain/bar5SafetyLawBand.test.js` holds each to its source. The court's lines that only say what
 * stands ("A court exists, though there is nowhere to hold the guilty"; "The court can try a case …") are true in every band
 * and are not here.
 */
export const GUARD_LAW_SIBLINGS = Object.freeze({
  'There is no watch. The old families keep the peace, and anyone who breaks it answers to all the neighbours at once; when the families fall out among themselves, nobody keeps it.': declaredSet(
    'There is no watch. The old families keep the peace, and anyone who breaks it answers to all the neighbours at once; when the families fall out among themselves, nobody keeps it.',
    'There is no watch. The old families once kept the peace; they have fallen out among themselves, and nobody keeps it now.'),
  'There is no watch. When someone does wrong, the neighbours deal with it themselves, and the oldest families have the last word.': declaredSet(
    'There is no watch. When someone does wrong, the neighbours deal with it themselves, and the oldest families have the last word.',
    'There is no watch. When someone does wrong, nobody makes them answer for it, and the oldest families no longer have the last word.'),
  'Nobody here is paid to keep order. A quarrel goes to the heads of the oldest families, and most are settled before they come to blows.': declaredSet(
    'Nobody here is paid to keep order. A quarrel goes to the heads of the oldest families, and most are settled before they come to blows.',
    QUARREL_UNDER_COLLAPSE),
  'Nobody here is paid to keep order. A quarrel goes to the heads of the oldest families, though many come to blows first.': declaredSet(
    'Nobody here is paid to keep order. A quarrel goes to the heads of the oldest families, though many come to blows first.',
    QUARREL_UNDER_COLLAPSE),
  'There is no watch here. A thief is known by name within a day, and everyone shuns them until they make it right.': declaredSet(
    'There is no watch here. A thief is known by name within a day, and everyone shuns them until they make it right.',
    'There is no watch here. Everyone knows who the thieves are, and nobody can make them give anything back.'),
  ' With a functioning court and a prison, criminals do get punished.': declaredSet(
    ' With a functioning court and a prison, criminals do get punished.', COURT_AND_PRISON_UNDER_COLLAPSE),
  ' A wrong done here goes before the court, and the guilty can be locked up for it.': declaredSet(
    ' A wrong done here goes before the court, and the guilty can be locked up for it.', COURT_AND_PRISON_UNDER_COLLAPSE),
  ' Thieves here know that the court sits and the cells are real.': declaredSet(
    ' Thieves here know that the court sits and the cells are real.', COURT_AND_PRISON_UNDER_COLLAPSE),
});

/**
 * BAR7-ORDER (LAW 9's 9a.order, C5430; vetoable by the owner): THE SIEGE'S ORDER CLAUSE, the head of a sentence of the
 * SAFETY line (`safetyProfile.js`, the siege branch's `milRef` and its tail), read by `safetyLineAsPrinted` beside the band
 * as the court's lines are read by their frame: the subject is the writer's own (a garrison, those holding a small place, the
 * military command), never this table's, so each subject keeps its own twin. The twin presumes only the siege: no streets (a
 * small place has none: the profile's own rule; a garrison stands in small places too), no defences and no one under arms
 * (the branch prints the clause for a charter hall alone); "holds out" says the siege without naming it (the presumed-things door reads "siege" as a thing, and a table read at print cannot declare it).
 */
export const SIEGE_ORDER_FRAME = Object.freeze({
  frame: /\b(The garrison|Those holding the place|The military command) (?:keeps? order|has taken charge of the streets), and (?:more harshly|its rule grows harsher) as the food runs down/,
  needs: Object.freeze([LAW_ANSWERS_ATOM]),
  /** @param {string} subject the writer's own subject @returns {string} */
  // the chair's read of 4275a997d (2026-11-17): the clause prints for a charter hall alone, so the twin presumes only the siege
  twin: (subject) => `${subject} ${subject === 'Those holding the place' ? 'hold' : 'holds'} out, but order among the people has gone, and things get worse`,
});

/**
 * THE COURT'S LINES THAT NAME THE FORCE (`safetyProfile.js :: COURT_AND_PRISON(lawRef)[2]`, `COURT_NO_PRISON(lawRef)[2]`):
 * the same claim, the branch's force noun in its slot, so each is read by its frame (the force noun is the writer's own,
 * never this table's); each twin names no force.
 */
export const GUARD_LAW_FRAMES = Object.freeze([
  Object.freeze({ frame: / Offenders the [^.]+? catch(?:es)? are tried at the court and held in the prison\./, needs: Object.freeze([LAW_ANSWERS_ATOM]), twin: COURT_AND_PRISON_UNDER_COLLAPSE.text }),
  Object.freeze({ frame: / Offenders the [^.]+? catch(?:es)? go before the court; there is (?:little room|nowhere) to hold them after\./, needs: Object.freeze([LAW_ANSWERS_ATOM]), twin: COURT_ONLY_UNDER_COLLAPSE }),
]);

/**
 * The guard line as the page prints it: each declared line it holds gives way to its twin where the record refuses the
 * line's atom (the page prints `Law & order · Collapsed`). A line with no declared part comes back by identity.
 * @param {string} text the stored guard assessment
 * @param {unknown} record the settlement
 * @returns {string}
 */
export function guardLineUnderTheLaw(text, record) {
  return quarrelGoesToItsJudge(familiesUnheld(guardLineUnderTheBand(noWatchAmongNewcomers(courtSaidByItsName(guardUnderOccupiers(guardAsItStands(hallAsItStands(guardLineSaidNow(text), record), record), record), record), record), record), record), record); // BAR7-ORDER (low.hook-party): the party, after the band
}

/**
 * SLIPS (122, 124, 277; 2026-12-25): three sentences a record born before that day holds, each in the words the safety writer gives
 * them now. The first said that only the organized thief gets through, beside a town whose thieves are all chance thieves; the
 * others said there is a little room to hold people beside "nowhere to hold". Print only: the stored line stays as drawn.
 * @type {ReadonlyArray<readonly [string, string]>}
 */
const GUARD_SAID_NOW = Object.freeze([
  Object.freeze(/** @type {const} */ (['Chance thieves are deterred, but anyone better organized can plan around the patrol routes.', 'That keeps the main ways in order, but it does not stop a patient thief.'])),
  Object.freeze(/** @type {const} */ (['Chance thieves are deterred, but anyone better organised can plan around the patrol routes.', 'That keeps the main ways in order, but it does not stop a patient thief.'])),
  Object.freeze(/** @type {const} */ (['there is little room to hold anyone it convicts.', 'there is nowhere to hold anyone it convicts.'])),
  Object.freeze(/** @type {const} */ (['there is little room to hold them after.', 'there is nowhere to hold them after.'])),
]);
/** @param {string} text @returns {string} */
const guardLineSaidNow = (text) => GUARD_SAID_NOW.reduce((out, [before, now]) => (typeof out === 'string' && out.includes(before) ? out.split(before).join(now) : out), text);

/** @param {string} text @param {unknown} record @returns {string} */
function guardLineUnderTheBand(text, record) {
  const held = Object.keys(GUARD_LAW_SIBLINGS).filter((k) => text.includes(k));
  const framed = GUARD_LAW_FRAMES.filter((f) => f.frame.test(text));
  if (!held.length && !framed.length) return text;
  if (atomHolds(LAW_ANSWERS_ATOM, { lawBand: lawBandOf(record) }) !== false) return text;
  let out = text;
  // LAST-DECLARE (2026-11-18): each held line resolves through the door on what its set declares (the band, and a twin's own
  // thing): the original is refused here, so its twin prints where admitted, as before; a refused twin keeps the line.
  const facts = { lawBand: lawBandOf(record), defence: defenceOf(/** @type {Parameters<typeof defenceOf>[0]} */ (record)) };
  for (const k of held) {
    const twin = resolveSibling(k, GUARD_LAW_SIBLINGS, { facts, poolId: 'guardLineUnderTheLaw:GUARD_LAW_SIBLINGS', surface: 'defense', drawKind: 'T' });
    if (twin !== k) out = out.split(k).join(twin);
  }
  for (const f of framed) out = out.replace(f.frame, f.twin);
  return out;
}

// ─── BAR6-CRIME (BRIEF-BAR6 (a) (c) (d) (h); LAW 9's 9a.structure, 9a.contested, 9a.watch, 9a.militia, 9a.pay; LAW 6's 6d-paid;
// vetoable by the owner): the safety lines read the town's FINAL crime and force where they print. At the END: no line above
// moves. Each reader leaves the stored line as drawn (a DM's own line is the caller's to keep: `defenseDisplay.js`). ───
import { criminalStructureKeyOf } from '../facts/criminalStructureKey.js';
import { crimeWaveCoordinated } from '../facts/lawBand.js';
import { orderForceOf } from '../facts/orderForce.js';
import { rowMarkText, supplyOfHouse } from './crisisStoppedRow.js';
import { lineText } from '../facts/drawDeclared.js';

/** The foothold clause the safety profile's Safe line draws (`safetyLineTruth.js :: footholdWord`). */
const FOOTHOLD = /organized crime has (a limited foothold|found no foothold)\./;
/** (a): the clause each crime key makes true (`criminalStructureKeyOf`, the key the Defense tab prints). */
const FOOTHOLD_BY_KEY = Object.freeze({
  organized: 'organized crime answers to one ring.',
  'semi-organized': 'organized crime has a limited foothold.',
  diffuse: 'organized crime has found no foothold.',
  none: 'organized crime has found no foothold.',
});
/** (c), the chair's HK1: beside the hook "The crime wave is coordinated", no line says nobody runs the crime: it speaks of appearances. */
const FOOTHOLD_COORDINATED = 'organized crime seems to have found no foothold, though someone may be directing the trouble.';

/** (d): the Safe line's "is present and responsive" for a militia alone (C199950: "musters when needed but cannot maintain consistent patrol"). */
const MILITIA_PRESENT = /The militia is present and responsive\./;
export const MILITIA_TURNS_OUT = lineText({ text: 'The militia turns out when called, but it keeps no regular patrol.', needs: ['militia'] });

/**
 * THE SAFETY LINE AS PRINTED (`safetyProfile.safetyDesc`, the Defense tab's public-order paragraph): the foothold clause
 * reads the crime structure's key and, where the crime wave is coordinated, speaks of appearances (HK1); a militia alone is
 * not "present and responsive" to routine crime.
 * @param {string} text the stored line @param {unknown} record the settlement @returns {string}
 */
export function safetyLineAsPrinted(text, record) {
  let out = strangersKnownByNobody(courtSaidByItsName(crimeNamedAsItStands(hallAsItStands(String(text ?? ''), record), record), record), record);
  const m = FOOTHOLD.exec(out);
  if (m) {
    const key = criminalStructureKeyOf(/** @type {never} */ (record)) ?? 'none';
    const clause = key !== 'organized' && key !== 'semi-organized' && crimeWaveCoordinated(record) ? FOOTHOLD_COORDINATED
      : FOOTHOLD_BY_KEY[/** @type {keyof typeof FOOTHOLD_BY_KEY} */ (key)] ?? m[0];
    out = out.replace(m[0], clause);
  }
  // the force's one reading (`orderForce.js`), not a word of the line, decides; a line without the claim is left as it is
  const f = orderForceOf(record);
  // ROUND 1 (6): a muster that thins is asked first, on the line as stored, so it never overwrites the sentence of the militia alone
  if (musterThins(record)) out = out.replace(MILITIA_COMES, 'The militia keeps no regular patrol.');
  if (f.count.militia > 0 && f.count.garrison === 0 && f.count.watch === 0) out = out.replace(MILITIA_PRESENT, MILITIA_TURNS_OUT);
  // BAR7-ORDER (9a.order, C5430): the siege's order clause reads the band the page prints, as the guard line does
  if (SIEGE_ORDER_FRAME.frame.test(out) && atomHolds(LAW_ANSWERS_ATOM, { lawBand: lawBandOf(record) }) === false) {
    out = out.replace(SIEGE_ORDER_FRAME.frame, (_, /** @type {string} */ subject) => SIEGE_ORDER_FRAME.twin(subject));
  }
  // R1 CRISIS, class 1: a company whose work the crisis stopped protects nobody for pay; the table's next line stands in its place
  if (HIRED_FOR_PAY.some(([was]) => out.includes(was)) && hireStoppedBy(record, 'company')) out = HIRED_FOR_PAY.reduce((line, [was, is]) => line.replace(was, is), out);
  return orderUnderOccupiers(crisisLineHere(storesLeftToTheirHome(out), record), record); // R1 CRISIS, class 3: no "new rules" where nobody made any; ROUND 2 (4): the occupiers last
}

// ─── BAR7-ORDER (BRIEF-BAR7's BAR7-ORDER item 2, the audit's low.hook-party, and the chair's read of 4275a997d; vetoable by
// the owner): "the old families" and "the oldest families" name a party. Where no power, conflict, tension or crisis of the
// finished record names the families (the powers are drawn after the safety profile, so the draw cannot know), the no-watch
// and quarrel lines name no party: the party's words become words every place bears ("the neighbours", "the heads of
// households"), nothing else changed. The stored line and the table's keys stay as drawn. ───
// The words that name the families as a party (the audit's own reading, `lowFamiliesI.mjs`, by whole words) and the noble
// pool's own names: their home is the power-kind leaf (POINT 124b K3), whose writer reads a power's name by the same rule.
import { FAMILIES_NAMED, NOBLE_NAMES, powerKindOf } from '../facts/powerKind.js';
/** The old families' lines (the drawn line, `GUARD_LAW_SIBLINGS`'s first key, and its twin under Collapsed) and their twins naming no party. */
const FAMILIES_UNHELD = Object.freeze([
  Object.freeze(['There is no watch. The old families keep the peace, and anyone who breaks it answers to all the neighbours at once; when the families fall out among themselves, nobody keeps it.',
    'There is no watch. The neighbours keep the peace, and anyone who breaks it answers to all of them at once; when they fall out among themselves, nobody keeps it.']),
  Object.freeze(['There is no watch. The old families once kept the peace; they have fallen out among themselves, and nobody keeps it now.',
    'There is no watch. The neighbours once kept the peace together; they have fallen out among themselves, and nobody keeps it now.']),
]);
/** "The oldest families" in the no-watch and quarrel lines and their Collapsed twins: the party's words, then every place's. */
const OLDEST_UNHELD = Object.freeze([
  Object.freeze([/\bthe heads of the oldest families\b/g, 'the heads of households']),
  Object.freeze([/\bthe oldest families\b/g, 'the heads of households']),
]);

/**
 * Whether the finished record holds the families as a party: a power's name (a word of the families, or a name of the noble
 * pool), a conflict, a tension or a crisis names them. The powers, the conflicts, the crisis (`stress`) and the recent
 * conflict are read whole.
 *
 * A TENSION IS READ BY WHAT IT STATES OF THE PLACE, NOT BY ITS LEADS (the chair's E88, 2026-11-22, cure B; vetoable by the
 * owner): a current tension (`history.currentTensions[]`, `historyGenerator.js`) carries `type`, `description`,
 * `specificIssue`, `factions` (its sides), `severity`, `lastingEffects` and `plotHooks`. It is read by its description, its
 * issue, its sides and its lasting effects (what the trouble has left standing: "Newcomers and the old families still keep
 * apart"). Its `plotHooks` are NOT read: a hook is a lead, not the record's party (point 96's mixed key keeps "A family that
 * cannot pay the prices asked …", one household, in six Collapsed towns that then printed the old families). Its `type` and
 * `severity` are keys, not words. A tension stored as a bare string is read whole.
 * @param {unknown} record @returns {boolean}
 */
function familiesHeldOf(record) {
  const r = /** @type {{ powerStructure?: { factions?: unknown[], recentConflict?: unknown }, conflicts?: unknown, history?: { currentTensions?: unknown }, stress?: unknown } | null | undefined} */ (record);
  const factions = Array.isArray(r?.powerStructure?.factions) ? r.powerStructure.factions : [];
  // POINT 124b K3 (A4): a power the DM renamed answers by the kind its old name read as (`facts/powerKind.js`), ORed in;
  // R2 (19:31 UTC on 2026-11-29): and by it ALONE: its current name is read nowhere below, nor in the prose that carries it
  const renamed = factions.filter((f) => powerKindOf(f) !== null);
  if (renamed.some((f) => powerKindOf(f)?.families === true)) return true;
  const bornRows = factions.filter((f) => !renamed.includes(f));
  // the government's own name beside the powers' ("Elder Council" names the elders), where it no longer stands as a row
  const names = [...bornRows.map((f) => /** @type {{ faction?: unknown } | null} */ (f)?.faction), ...(seatOfRecord(record) ? [ruleNameOf(record, () => '')] : [])];
  if (names.some((n) => typeof n === 'string' && NOBLE_NAMES.has(n))) return true;
  /** @type {string[]} */
  const renamedNames = [];
  for (const f of renamed) { const n = /** @type {{ faction?: unknown } | null} */ (f)?.faction; if (typeof n === 'string' && n !== '') renamedNames.push(n); }
  // the fields a tension states of the place, by name (a list, as the whole-tension read before it named none)
  const said = ['description', 'specificIssue', 'factions', 'lastingEffects'];
  const raw = r?.history?.currentTensions;
  const tensions = Array.isArray(raw)
    ? raw.map((t) => (t && typeof t === 'object' ? said.map((k) => /** @type {Record<string, unknown>} */ (t)[k]) : t))
    : raw;
  const held = JSON.stringify([names, r?.conflicts, tensions, r?.stress, r?.powerStructure?.recentConflict]) ?? '';
  // the cascade wrote a renamed power's new name into the prose: those words are the DM's name, not the place's families
  let unnamed = held;
  for (const n of renamedNames) unnamed = unnamed.split(JSON.stringify(n).slice(1, -1)).join(' ');
  for (const n of peopleNamesOf(record)) unnamed = unnamed.split(JSON.stringify(n).slice(1, -1)).join(' '); // NAME FORMS BUILD 1 (NF-3): a person's name ("the Elder", a clan's form) is no word of the place's families
  return FAMILIES_NAMED.test(unnamed);
}

/** @param {string} text @param {unknown} record @returns {string} */
function familiesUnheld(text, record) {
  const hits = FAMILIES_UNHELD.filter(([line]) => text.includes(line));
  const oldest = /\bthe oldest families\b/.test(text);
  if ((!hits.length && !oldest) || familiesHeldOf(record)) return text;
  let out = text;
  for (const [line, twin] of hits) out = out.split(line).join(twin);
  for (const [re, words] of OLDEST_UNHELD) out = out.replace(/** @type {RegExp} */ (re), /** @type {string} */ (words));
  return out;
}

/** The diffuse structure's note (`defenseDisplay.js :: CRIM_STRUCTURE_DATA.diffuse`) and its twin beside a coordinated wave (HK1). */
export const DIFFUSE_NOTE_COORDINATED = 'Thieves, fences and bandits each seem to work for themselves; if there is a boss behind them, nobody has found one.';

/**
 * (c) HK1: the diffuse note where the crime-wave hook "is coordinated" stands. @param {string} note @param {unknown} record @returns {string}
 */
export function diffuseNoteAsPrinted(note, record) {
  return crimeWaveCoordinated(record) ? DIFFUSE_NOTE_COORDINATED : note;
}

/** (d) "exists on paper" with the pay or kit clause `paperTruth`, `rotaTruth` and `payTruth` may leave after it. */
const PAPER = /^The (.+?) exists? on paper\.(?: (Chronically underpaid and poorly equipped|Unpaid|Paid, but poorly equipped|Poorly equipped)(: these are volunteers with day jobs, not soldiers)?\.)?/;
/** (h) the well-paid claims (`payTruth`, `patrolTwin(…, true)`, `PAID_IN_FULL`) and each one's twin where the pay is being cut. */
const PAY_CUT_TWINS = Object.freeze([
  [/^The (.+?) (is|are) well paid, well equipped and (patrols?) properly\./, (/** @type {string[]} */ g) => `The ${g[1]} ${g[2]} well equipped and ${g[3]} properly, though the pay for keeping order is being cut.`],
  [/^The (.+?) (is|are) well paid and well equipped, but /, (/** @type {string[]} */ g) => `The ${g[1]} ${g[2]} well equipped, though short of pay, and `],
  [/^The (.+?) (is|are) disciplined, paid in full and properly equipped\./, (/** @type {string[]} */ g) => `The ${g[1]} ${g[2]} disciplined and properly equipped, though the pay for keeping order is being cut.`],
]);

/**
 * THE GUARD LINE READS THE FORCE THAT KEEPS ORDER (`facts/orderForce.js`): "exists on paper" only where every house of the
 * force is stopped or curtailed by a crisis, a failed venture, or stopped for lack of what it needs (C200637 C187260; a force short of iron is at work); a well-paid claim gives way
 * where a person under arms says the pay of those keeping order is cut (C51048).
 * @param {string} text @param {unknown} record @returns {string}
 */
export function guardLineUnderTheForce(text, record) {
  let out = wagesOfNobody(String(text ?? ''), record); // ROUND 2 (8)
  const p = PAPER.exec(out);
  if (p) {
    const f = orderForceOf(record);
    const working = f.houses.some((h) => !rowMarkText(/** @type {never} */ (record), 'house', /** @type {never} */ (h)) || supplyOfHouse(record, h?.name)?.state === 'short');
    if (f.kept && working) {
      const many = / and /.test(p[1]);
      const kit = p[2] ? `${/ and |,/.test(p[2]) ? ',' : ' and'} ${p[2].charAt(0).toLowerCase()}${p[2].slice(1)}` : '';
      out = `The ${p[1]} ${many ? 'are' : 'is'} thinly kept${kit}${p[3] || ''}.${out.slice(p[0].length)}`;
    }
  }
  out = hiredLineShown(out, record);
  if (orderForceOf(record).payCut) {
    for (const [re, to] of PAY_CUT_TWINS) {
      const g = /** @type {RegExp} */ (re).exec(out);
      if (g) { out = /** @type {(g: string[]) => string} */ (to)(g) + out.slice(g[0].length); break; }
    }
  }
  return armsShortHere(record) ? withoutTheirArms(out) : out; // R1 CRISIS (the chair's round 2, class 1)
}

/** (d) 6d-paid: the funded reason (`structuralValidator.js :: FUNDED_EMBATTLED`) and its twins where nobody of the force is paid. */
export const FUNDED_EMBATTLED_SHOWN = lineText({ text: 'Embattled region. Fortification and forces are present and paid, but the pressure on them never lets up.', needs: ['force: paid'] });
export const FUNDED_EMBATTLED_VOLUNTEERS = lineText({ text: 'Embattled region. Fortification is kept and volunteers turn out, but the pressure on them never lets up.', needs: ['force: volunteers'] });
export const FUNDED_EMBATTLED_NO_FORCE = lineText({ text: 'Embattled region. Fortification stands, but the pressure on it never lets up.', excludes: ['force: kept'] });

/** ROUND 2 (force, 4): the reasons that name who of the place holds the works or stands behind them, and each as it is while occupiers hold them. */
const REASONS_OF_ITS_OWN = Object.freeze(/** @type {Array<[string, string]>} */ ([
  [FUNDED_EMBATTLED_SHOWN, FUNDED_EMBATTLED_NO_FORCE],
  ['Creatures press in all the time, and the defenders have no wall or palisade to stand behind.', 'Creatures press in all the time.'],
  ['Embattled region with no military force. The defences have no garrison, militia or mercenaries to hold them.', 'Embattled region with no military force of its own.'],
  [' The settlement is only just holding out.', ''],
  [' has no garrison and no professional watch to man its walls.', ' has no garrison and no professional watch.'],
  ['The settlement will not hold: its defences are barely maintained and the defenders are few, because so little is spent on them.', 'Its defences are barely maintained, because so little is spent on them.'],
]));
/** The reasons that say no force stands, which the writer gives a place whose only force is a free company, and each in its own words for a place with one. */
const BESIDE_A_COMPANY = Object.freeze(/** @type {Array<[string, string]>} */ ([
  ['Embattled region with no fortification or military force. With creatures pressing in all the time, the settlement cannot last without defences.',
    'Embattled region with no fortification. Creatures press in all the time, and the defenders have no wall or palisade to stand behind.'],
  ['Embattled region with no military force. The defences have no garrison, militia or mercenaries to hold them.', FUNDED_EMBATTLED_NO_FORCE],
]));
/**
 * A defence vulnerability's reason as printed: "forces are present and paid" only where a paid force stands.
 * @param {string} reason @param {unknown} record @returns {string}
 */
export function fundingReasonAsPrinted(reason, record) {
  if (defenceOf(/** @type {Parameters<typeof defenceOf>[0]} */ (record)).mercenary) reason = BESIDE_A_COMPANY.reduce((out, [was, is]) => out.replace(was, is), String(reason));
  if (record && activeCrisisTypes(record).includes('occupied')) return REASONS_OF_ITS_OWN.reduce((out, [was, is]) => out.replace(was, is), String(reason));
  if (!String(reason).startsWith(FUNDED_EMBATTLED_SHOWN)) return reason;
  const f = orderForceOf(record);
  if (f.paid) return reason;
  return (f.kept ? FUNDED_EMBATTLED_VOLUNTEERS : FUNDED_EMBATTLED_NO_FORCE) + String(reason).slice(FUNDED_EMBATTLED_SHOWN.length);
}

// ─── WORDS-2, the tenth chair's RULING G6 #11 (E2's census: "no stable governing authority" said three times on one page) ───
/**
 * The engine's two sentences of the political fracture, each spelled WHOLE (RULING CURE-118-7 (6c)): the generator writes
 * them (`generators/safetyProfile.js`, by the size of the place and its force); the capture is what the Defense tab prints of
 * each. Regex literals, so no presumption or copy walker reads a second copy of the sentence. Tied to the generator's
 * wording by `tests/domain/bar5SafetyLawBand.test.js` (CURE-118 (6c)), which bears places carrying each.
 */
const NO_STABLE_AUTHORITY_SENTENCES = Object.freeze([
  /No stable governing authority; (whoever holds sway decides what rules apply, and that changes\.)/g,
  /No stable governing authority\. (Enforcement is inconsistent; which power controls a district determines what rules apply\.)/g,
  // VIABILITY-TRUE (G56 (1), G61): the same sentence as the engine wrote it until 2026-11-09 (e608542bd .. 503fc64dd0), so an
  // older save is trimmed as a new one is
  /No stable governing authority\. (Enforcement is inconsistent; which faction controls a district determines what rules apply\.)/g,
]);
/**
 * THE SAFETY LINE WITHOUT THE THIRD TELLING: where the record's stored stability says the place has no stable governing
 * authority (the identity line, `settlementQuickGuide.js :: governsLine`: the Overview prints it on a stamped record, the Power
 * tab on every page and every share), the Defense tab's line drops the opening clause of the ENGINE'S OWN sentence and begins
 * at the next one ("Whoever holds sway decides…", "Enforcement is inconsistent; …"). RULING CURE-118-6 (6b): only the engine's
 * two sentences are trimmed, recognised WHOLE (`NO_STABLE_AUTHORITY_SENTENCES`, the generator's wording spelled by pattern;
 * RULING CURE-118-7 (6c)); any other text, an owner's own line among it, is returned as written. The function needs to know neither who wrote
 * the line nor which page prints it: the owner's view and the shared page run the same text through the same test.
 * S-D-Y1-e: a DM's own line (`display/ownWords.js :: isOwnWords`, by the audience its caller states) is returned as written.
 * @param {string | null} line the line as printed (`defenseDisplay.js :: deriveSafetyLine`)
 * @param {unknown} record
 * @param {{ audience?: 'owner' | 'reader' }} [options]
 * @returns {string | null}
 */
export function safetyLineSaidOnce(line, record, options = {}) {
  if (typeof line !== 'string') return line;
  if (isOwnWords(record, 'economicState.safetyProfile.safetyDesc', options.audience)) return line;
  const stability = /** @type {{ powerStructure?: { stability?: unknown } } | null} */ (record)?.powerStructure?.stability;
  if (!/no stable governing authority/i.test(String(stability ?? ''))) return line;
  let out = line;
  for (const re of NO_STABLE_AUTHORITY_SENTENCES) out = out.replace(re, (_, /** @type {string} */ rest) => rest[0].toUpperCase() + rest.slice(1));
  return out;
}
import { ruleNameOf, seatOfRecord } from '../seat/seatRead.js';
import { isOwnWords } from './ownWords.js'; // S-D-Y1-e: a DM's own words are never trimmed; at the END, so no cited line moves
/** NAME FORMS BUILD 1 (NF-3): the town's people's stored names, longest first (a name inside another is set aside after it) @param {unknown} record @returns {string[]} */
function peopleNamesOf(record) {
  const npcs = /** @type {{ npcs?: unknown } | null | undefined} */ (record)?.npcs;
  return (Array.isArray(npcs) ? npcs : []).map((n) => /** @type {{ name?: unknown } | null} */ (n)?.name).filter((n) => typeof n === 'string' && n !== '').map(String).sort((a, b) => b.length - a.length);
}

/**
 * R1 CRISIS, class 1: THE HIRED SWORDS WHERE THE CRISIS STOPPED THEIR WORK. The safety writer names the hired company from the
 * roster alone; Services says beside it that the company's hire is stopped (`hiredAtWork.js`, the one reading). There the line that
 * has them back the garrison is not said, and the line that has them keep the peace says what the page's own Defence line says.
 * Print only: the stored line stays as drawn.
 */
const HIRED_BACK = / Hired swords back the garrison(?: when the purse allows)?\./;
const HIRED_KEEP = /^(?:There is no standing guard; a hired company is paid to keep the peace, and gives what it is paid for\.|A hired company is on the books and comes when it is called, but there is hardly the coin to keep it\.|A mercenary company provides enforcement: professional and effective, but loyal to the contract, not the community\.|The mercenary company (?:exists on paper|is thinly kept)[^.]*\.(?: [^.]+\.)? Susceptible to bribery; enforcers who can be bought by whoever has coin\.|The mercenary company is well organized, and it works for the rulers' purses and for whoever pays it\.|Some of the mercenary company take bribes from whoever has coin\.)(?: If the pay stops, the company goes\.)?/;
/** The merchants' own companies, beside a guard or alone (`safetyProfile.js`, the merchants' branch): hired swords too. */
const HIRED_BY_MERCHANTS = /((?:keep|maintain) their own mercenary companies(?: beside the [^.:]+)?): they protect only people with the right connections\./;
/** The court's sentences that say who catches (`COURT_AND_PRISON`, `COURT_NO_PRISON`), where the company is the only force. */
const HIRED_CATCH = / Offenders the mercenary company catches /;
/** A charter hall alone, where a siege has stopped its bounties: the hall catches nobody either. */
const CHARTER_KEEPS = /^The adventurers' charter hall (?:sends people out against threats|takes bounty work against threats, (?:as far as the purse runs|but the coin for bounties runs short))\.(?: It deals with monsters and serious trouble, but seldom with ordinary crime\.)?/;
const CHARTER_CATCH = / Offenders the adventurers' charter hall catches /;
/** @param {string} text @param {unknown} record @returns {string} */
function hiredLineShown(text, record) {
  if ([CHARTER_KEEPS, CHARTER_CATCH].some((re) => re.test(text)) && hireStoppedBy(record, 'charter')) return text.replace(CHARTER_KEEPS, CHARTER_IDLE).replace(CHARTER_CATCH, ' Offenders ');
  if (![HIRED_BACK, HIRED_KEEP, HIRED_BY_MERCHANTS, HIRED_CATCH].some((re) => re.test(text)) || !hireStoppedBy(record, 'company')) return text;
  return text.replace(HIRED_BACK, '').replace(HIRED_KEEP, HIRED_IDLE).replace(HIRED_BY_MERCHANTS, '$1, but the occupiers allow them no work.').replace(HIRED_CATCH, ' Offenders ');
}
/** The same company at the gates. Asked in the late step (`gatesAndTheWater`), after a player's page has answered the clause on the houses it shows. */
const HIRED_AT_THE_GATES = Object.freeze(/** @type {Array<[RegExp, string]>} */ ([
  [/ Everyone comes and goes by the gates, so smugglers have to get past the mercenary company\./, ' Everyone who comes by road comes through the gates.'],
  [/ The mercenary company keeps the gates, but smugglers have ways in beneath the walls\./, ' Smugglers have ways in beneath the walls.'],
  [/ The walls leave few ways in, so smugglers have to get past the mercenary company\./, ' The walls leave few ways in.'],
]));
/** @param {string} text @param {unknown} record @returns {string} */
const gatesWithoutTheHired = (text, record) => (HIRED_AT_THE_GATES.some(([was]) => was.test(text)) && hireStoppedBy(record, 'company')
  ? HIRED_AT_THE_GATES.reduce((out, [was, is]) => out.replace(was, is), text) : text);
/** The safety writer's lines on a company that keeps the peace alone (`safetyProfile.js`, the Unsafe and the Dangerous band), each with the table's next line. */
const HIRED_FOR_PAY = Object.freeze(/** @type {Array<[string, string]>} */ ([
  ['The mercenary company protects those who pay it and nobody else.', 'There is no guard worth the name.'],
  ['The mercenary company behaves like one more gang.', 'There is no law enforcement to speak of.'],
]));
/** VETOABLE wording. */
export const HIRED_IDLE = 'There is no standing guard, and the occupiers allow the hired company no work.';
/** VETOABLE wording. */
export const CHARTER_IDLE = 'There is no standing guard, and the siege has stopped the bounty work of the charter hall.';
import { activeCrisisTypes } from '../facts/crisisKind.js'; import { hireStoppedBy } from './hiredAtWork.js'; import { crisisLineHere } from './crisisLinesHere.js';

// ── ROUND 1 (2026-12-25; docs/chair/2026-12-25/round-1/defence.md) ── at the END, so no cited line above moves.
import { armsShortHere, comesByWater, courtSaidByItsName, musterThins } from './defenceTruths.js';
import { migrationOf } from '../facts/migration.js';

/** (6) The Safe line's sentences that say the militia comes when it is called, beside a muster that thins each season. */
const MILITIA_COMES = /The militia (?:is present and responsive|turns out when it is called|can be counted on to turn out|is called out now and then, and comes|turns out when called, but it keeps no regular patrol)\./;

/** (8) "Known by name within a day", in a place that newcomers have filled. */
const KNOWN_BY_NAME = 'There is no watch here. A thief is known by name within a day, and everyone shuns them until they make it right.';
const FACES_NOT_KNOWN = 'There is no watch. The neighbours settled quarrels before, and they do not know half the faces now.';
/** @param {string} text @param {unknown} record @returns {string} */
const noWatchAmongNewcomers = (text, record) => (text.includes(KNOWN_BY_NAME) && newcomersFill(record) ? text.replace(KNOWN_BY_NAME, FACES_NOT_KNOWN) : text);
/** Whether a crisis of arrivals fills the place. @param {unknown} record @returns {boolean} */
const newcomersFill = (record) => migrationOf(/** @type {never} */ (record))?.direction === 'influx';

/** (8) "Whoever keeps order cannot tell", where nobody keeps order. @param {string} text @param {unknown} record @returns {string} */
const strangersKnownByNobody = (text, record) => (/Whoever keeps order cannot tell/.test(text) && !orderForceOf(record).kept
  ? text.replace('Whoever keeps order cannot tell one stranger from the next.', 'Nobody can tell one stranger from the next.') : text);

/**
 * (3) A SENTENCE THAT KNOWS NO WAY IN BUT THE GATES, where people and goods come by water too. Asked after a player's page has answered
 * the gate clause on the houses it shows. The stored line stays as drawn.
 */
const BY_ROAD = Object.freeze(/** @type {Array<[RegExp, string]>} */ ([
  [/ Everyone comes and goes by the gates, so smugglers have to get past the [^.]+\./, ' Everyone who comes by road comes through the gates; what comes by water is another matter.'],
  [/ The walls leave few ways in, so smugglers have to get past the [^.]+\./, ' The walls leave few ways in by road; what comes by water is another matter.'],
  [/ Everyone comes in by the gates, where the guard sees them\./, ' Everyone who comes by road comes in by the gates, where the guard sees them.'],
  [/ The gates are watched, and trouble from outside rarely gets in\./, ' The gates are watched, so little trouble comes in by road.'],
  [/ The walls see to what comes from outside, but the trouble here starts at home\./, ' The walls see to what comes by road, but the trouble here starts at home.'],
  [/ Whoever comes in has to pass the gates, so the trouble is mostly home-made\./, ' Whoever comes in by road has to pass the gates. Boats do not.'],
  [/ (?:The walls keep most trouble outside|Little trouble from outside gets past the walls|The walls see to most of what comes from outside)\./, ' The walls keep out most of the trouble that comes by road.'],
]));
/** @param {string} text @param {unknown} record @returns {string} */
export function gatesAndTheWater(text, record) {
  if (typeof text !== 'string' || !/\b(?:gates|walls)\b/i.test(text)) return text;
  return gatesWithoutTheHired(gatesAsTheyStand(comesByWater(record) ? BY_ROAD.reduce((out, [was, is]) => out.replace(was, is), text) : text, record), record);
}

// ── R1 CRISIS (the chair's round 2, class 1; 2026-12-25) ── at the END, so no cited line above moves.
/**
 * THE GUARD'S LINE BESIDE ITS OWN WANT OF ARMS. The safety writer calls the force well equipped by its pay and the wealth of the place, and the same
 * force's entry on Institutions says that it is short of arms (`supplyOfHouse`), with a crisis or without one: an import of iron taken
 * off is enough. The claim gives way and the rest of the line stands; the pay-cut twins above are read here too. Print only.
 */
const ARMED_CLAIMS = Object.freeze(/** @type {Array<[RegExp, string]>} */ ([
  [/^The (.+?) (is|are) well paid, well equipped and (patrols?) properly\./, 'The $1 $2 well paid and $3 properly, but short of arms.'],
  [/^The (.+?) (is|are) well paid and well equipped, but /, 'The $1 $2 well paid but short of arms, and '],
  [/^The (.+?) (is|are) disciplined, paid in full and properly equipped\. Effective in a fight; vulnerable/, 'The $1 $2 disciplined and paid in full, but short of arms. Vulnerable'],
  [/^The (.+?) (is|are) well equipped and (patrols?) properly, though the pay for keeping order is being cut\./, 'The $1 $3 properly, though arms are short and the pay for keeping order is being cut.'],
  [/^The (.+?) (is|are) well equipped, though short of pay, and /, 'The $1 $2 short of arms and of pay, and '],
  [/^The (.+?) (is|are) disciplined and properly equipped, though the pay for keeping order is being cut\. Effective in a fight; vulnerable/, 'The $1 $2 disciplined, though arms are short and the pay for keeping order is being cut. Vulnerable'],
]));
/** @param {string} text @returns {string} */
function withoutTheirArms(text) {
  const claim = ARMED_CLAIMS.find(([was]) => was.test(text));
  return claim ? text.replace(claim[0], claim[1]) : text;
}

// ── ROUND 2 (2026-12-25; docs/chair/2026-12-25/round-2/force.md, class 2) ── at the END, so no cited line above moves.
import { quarrelJudgeOf } from './whoJudges.js';
import { casesHeardHere } from './defenceTruths.js';
import { crimeNamedAsItStands, gatesAsTheyStand, guardAsItStands, guardUnderOccupiers, hallAsItStands, orderUnderOccupiers } from './forceTruths.js'; // classes 3 and 7

/**
 * THE NO-WATCH LINES NAME WHO SETTLES A QUARREL AS THE POWER PAGE DOES: "the heads of the oldest families" (or "of households") where the
 * page says that the priest, the lord or an assembly judges, and "whoever is stronger" where the law has collapsed and somebody still hears
 * quarrels. Said last, after the band and the party; a place where nobody is said to judge keeps its line.
 * @param {string} text @param {unknown} record @returns {string}
 */
function quarrelGoesToItsJudge(text, record) {
  if (!/[Qq]uarrel|last word/.test(text) || casesHeardHere(/** @type {any} */ (record))) return text;
  const j = quarrelJudgeOf(record);
  if (!j) return text;
  return text
    .replace(/A quarrel no longer goes to the heads of (?:the oldest families|households); it is settled by whoever is stronger\./, `A quarrel can still go to ${j.who}, but few heed the answer.`)
    .replace(/A quarrel goes to the heads of (?:the oldest families|households)\b/, `A quarrel goes to ${j.who}`)
    .replace(/\b(?:the oldest families|the heads of households) (no longer )?have the last word\b/, (_, /** @type {string | undefined} */ no) => `${j.who} ${no ? 'no longer ' : ''}${j.many ? 'have' : 'has'} the last word`);
}

/** ROUND 2 (8): the wage claims of the guard's line, and each without the wage, where the force is volunteers (a militia, a levy, the village's rota). */
const NO_WAGE = Object.freeze(/** @type {Array<[RegExp, string]>} */ ([
  [/^(The .+? (?:is|are)) chronically underpaid and poorly equipped/, '$1 poorly equipped'],
  [/^(The .+? exists? on paper\.) Chronically underpaid and poorly equipped/, '$1 Poorly equipped'],
  [/^(The .+? (?:is|are)) disciplined but resource-constrained: motivated with inadequate equipment and irregular pay\./, '$1 disciplined but short of gear and of hands.'],
]));
/** @param {string} text @param {unknown} record @returns {string} */
function wagesOfNobody(text, record) {
  const row = NO_WAGE.find(([re]) => re.test(text));
  return row && orderForceOf(record).volunteers ? text.replace(row[0], row[1]) : text;
}

/**
 * STORED FOOD HAS ONE READING ON THE DEFENCE PAGE, the Food endurance line (the owner's word of 2026-11-03): the siege's order clause ends
 * before it says how the food is going, and a garrison in a famine is busy with thefts. Asked last, after the band's twin. The stored line stays as drawn. @param {string} text @returns {string}
 */
const storesLeftToTheirHome = (text) => text
  .replace(/\bmore harshly as the food runs down/, 'harshly')
  .replace(/ as the food runs down/g, '')
  .replace('The garrison spends its days guarding the food.', 'The garrison spends its days on thefts of food.');
