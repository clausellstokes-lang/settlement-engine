/**
 * journalPages.js — build Foundry VTT journal pages (markdown) from the
 * canonical PDF view model.
 *
 * Content parity by construction: pages consume the SAME buildViewModel slices
 * the PDF chapters render (src/pdf/lib/viewModel.js — "the single source of
 * truth for what the PDF renders"), and page inclusion honors the SAME
 * PDF_VARIANTS chapter map via shouldInclude. The Faith & War page is gated by
 * the LITERAL faithChapterVisible predicate the PDF uses (src/pdf/variants.js)
 * — the constitutional premium seam is shared, not mirrored: a free / lapsed /
 * anon export never emits the page, and therefore never a deity name
 * (tests/foundry/foundryFaithGate.test.js pins this string-level).
 *
 * Pages are JournalEntryPage `text.format = 2` (markdown — Foundry-native
 * since v10). Every interpolated value passes through esc(), which entity-
 * escapes HTML (markdown passes raw HTML through, so `<` must not survive)
 * and backslash-escapes markdown metacharacters.
 *
 * Pure module: no DOM, no store, no Date — node-testable.
 */

// THE ONE markdown/HTML escaper, shared with the standalone world importer. It
// lives under foundry-module/ because that folder IS the shipped Foundry module
// and must stay self-contained, so the dependency runs app → module.
import { statusCase } from '../domain/display/labelCase.js';
import { tieKindShown } from '../domain/relationships/cardTies.js';
import { eventKindNameOf, tensionNameOf } from '../domain/display/historyKindNames.js';
import { printedName, terrainPrinted } from '../domain/display/printedNames.js';
import { stripViabilityToken } from '../domain/display/viabilityFilter.js';
import { escapeMarkdown } from '../../foundry-module/scripts/markdownEscape.js';
import { PDF_VARIANTS, shouldInclude, faithChapterVisible } from '../pdf/variants.js';
import {
  cap, humanize, hookText, label, noteText, stripZwnj,
  prominentPair, prominentType, prominentProse,
} from '../pdf/lib/format.js';
import { crisisNameShown } from '../domain/display/defenseDisplay.js'; import { crisesNamed } from '../domain/display/crisesShown.js';
import { criminalHouseShown, criminalPowerNamed } from '../domain/display/defenceWordsShown.js';
import { gateFaithEvents } from '../domain/display/faithEventFilter.js';
import { composeTonightSheet, moreLinesOf, personTagOf, printsAsWant, reasonLineOf, secretLeadOf, urgentOf, TONIGHT_COPY } from '../domain/summary/tonightSheet.js';
import { andList, composeCrisisPage, CRISIS_PAGE_COPY, stakeRowsOf } from '../domain/crisis/crisisPage.js';
// ⛔ ONE HOME PER SENTENCE (STYLE-0 §3's keep-on rules, applied by STYLE-RULINGS-2 B4, 2026-11-09):
// the crisis page's two print rules are the PDF's, from one module.
import { castByRole, stakeLines, unprintedFacts } from '../pdf/lib/crisisPrint.js';
// TAIL-CRISIS-7 (K26): a stake row is a sentence; its power takes its name from the one leaf ("The Guard split").
// ROUND THREE, ruling (a): every house this journal prints is printed by its label, the one display leaf.
import { houseLabelsInTextShownIn, institutionDisplayNameShownIn, institutionHouseLabelShownIn } from '../domain/display/institutionDisplayNameShown.js'; // the seam, read through the door (NAMES BUILD 5, unit 2)
import { tradeListsAsPrinted, revenuesOffTheLists, plainGoodName } from '../domain/display/tradeListDisplay.js';
import { goodNamePrinted } from '../domain/display/goodNamesPrinted.js'; // SPELLING 5 (E): a good's printed name, at the print site
import { resourceDisplayName } from '../domain/display/resourceDisplayName.js'; // TAIL-EXPORTS-JOURNAL batch 2 (E1): the tab's resource name
import { foodwaysLineOf } from '../domain/foodways.js';
import { tradePillWord } from '../domain/display/tradePillWord.js'; // SURFACES-3 item 2 (r3): the tab's pill word
import { crisisNamePrinted } from '../domain/display/crisisNamePrinted.js'; import { tokenCase } from '../domain/display/labelCase.js'; import { foodWordPrinted, scoreWordPrinted } from '../domain/display/townText.js'; import { foodWordShown } from '../domain/display/foodWordShown.js';
// TAIL-EXPORTS-JOURNAL-2 batch 3 (the chair's rulings E3, E12): a row that lives on what a siege, an outbreak or a famine
// stops is marked by the tabs' one leaf, and the page says once that its rows are of ordinary times.
import { markedDescription } from '../domain/display/crisisStoppedRow.js';
import { chainLineShown, rowVentureMark, supplyOfHouse } from '../domain/display/supplyShown.js';
import { chainPrintName } from '../domain/display/chainPrintName.js'; // PDF-2b item 4: the view model's rows, paired by the record
import { markedOnPage, stoppedWordOnPage, ordinaryTimesOnPage } from '../pdf/lib/crisisMarksOnPage.js'; /* SURFACES-1 item 1: the tab's state in the tab's words; PDF-2 item 6: the card's (chainCardOnPage) */ // LEFT-PDF L1: the tab's income mark, the PDF's reader
import { cultureOnPage } from '../pdf/lib/cultureOnPage.js'; // EXPORTS-B24 · B2: the PDF's culture block's reader
import {
  overviewHeadline, powerHeadline, economicsHeadline, defenseHeadline,
  resourcesHeadline, viabilityHeadline, historyHeadline,
  npcsHeadline, hooksHeadline, relationshipsHeadline,
} from '../pdf/lib/headlines.js';

// ── markdown assembly helpers ────────────────────────────────────────────────

/**
 * Escape a value for interpolation into markdown page content. The escaping
 * itself is THE shared escaper both Foundry lanes use — this lane owns only the
 * ZWNJ (U+200C) strip that format.js's noLig() inserts as a PDF-renderer-only
 * fontkit workaround. Every helper-derived string funnels through here, so the
 * journal markdown never carries the F24 corruption class (invisible characters
 * that break Foundry text search and contaminate copy-paste). It also takes out a narration's link marks, prints the
 * smallest size as the site spells it, and turns the typewriter's marks into a book's (rows 1456, 1463, 1462); and the settlement's own
 * words take the pages' last step, the one spelling (rows 472, 480).
 */
export function esc(v) {
  if (v == null) return '';
  return escapeMarkdown(curlyMarks(thorpePrinted(townPrinted(withoutMarks(stripZwnj(String(v)))))));
}

/** The marks that make a name a link on the settlement's page, taken out: the name alone is left (row 1456). */
const withoutMarks = (text) => (text.includes('\u27e6') ? tokenizeProse(text).map((seg) => seg.value).join('') : text);

const has = (v) => v != null && v !== '' && !(Array.isArray(v) && v.length === 0);

/** `**Label:** value` bullet — skipped when the value is empty. */
const kv = (labelText, value) => (has(value) ? `- **${labelText}:** ${esc(value)}` : null);

/**
 * Join lines into a markdown block. Empty strings are KEPT — they are the
 * blank-line separators markdown structure depends on (paragraph breaks, list
 * termination, blockquote ends); only null/undefined/false conditionals drop.
 * Runs of 3+ newlines collapse, but edges are preserved so a nested block's
 * leading '' spacer still separates it from the parent's previous line — the
 * final page trims its edges once, in buildJournalPages' push().
 */
const md = (...lines) => lines
  .flat()
  .filter(v => v || v === '')
  .join('\n')
  .replace(/\n{3,}/g, '\n\n');

const bullet = (v) => (has(v) ? `- ${esc(v)}` : null);
/** The Prosperity row's one sentence where a crisis in force lowered the label (the chair's ruling
 *  1(a), REVIEW-UPKEEP-2): nested beneath that row, so the row and its sentence read together. */
const inCrisisRow = (v) => (has(v) ? `  - ${esc(v)}` : null);

/** The italic section lede — emitted only when the headline has something to say. */
const lede = (headline) => (headline ? `*${esc(headline)}*` : null);

// The people the book calls the most influential get their own page: its one grouping, `influenceGroups`.
const notableNpcs = (sorted) => influenceGroups(sorted).most;

// ── page builders (each: vm → markdown string or null) ──────────────────────

function overviewPage(vm, { historyPrinted = true } = {}) {
  const o = vm.overview; const id = vm.identity;
  return md(
    lede(overviewHeadline(o, id)),
    '',
    arrivalPassage(vm, esc), // row 1488
    '',
    kv('Size', id.tier),
    kv('Population', id.population != null ? formatCount(id.population) : id.population),
    kv('Dominant race', id.dominantRace),
    kv('Terrain', terrainPrinted(id.terrain)),
    kv('Government', id.government || id.governmentType),
    kv('Prosperity', o.prosperity),
    inCrisisRow(o.prosperityInCrisis),
    kv('Safety', statusCase(o.safetyBand || o.safety)),
    kv('Outlook', o.viabilityVerdict ? humanize(o.viabilityVerdict) : null),
    o.stress.length ? md('', o.stress.length > 1 ? `## ${TONIGHT_COPY.crises}` : `## ${TONIGHT_COPY.crisis}`, o.stress.map(x =>
      `- **${esc(crisisNamePrinted(x.label) || 'Crisis')}**: ${esc(x.summary || '')}${x.hook ? ` *Hook: ${esc(x.hook)}*` : ''}`)) : null,
    o.pressureSentence ? md('', `*${esc(o.pressureSentence)}*`) : null,
    o.settlementReason ? md('', '## Settlement origin', esc(o.settlementReason)) /* TAIL-EXPORTS-PDF-3 (ruling E23, the heading lent): the Overview tab's heading over the same line */ : null,
    // The historical character prints once per journal: on the History page where the variant has
    // one, else here (the keep-on rule; the chair's B4 ruling (2), 2026-11-09).
    !historyPrinted && o.character ? md('', '## Character', esc(fullStop(o.character))) : null,
  );
}

/** The Foundations, as the settlement's page of that name prints them (row 1501): the page's own rows, words and order. */
function foundationsPage(record) {
  const rows = foundationRowsShown(record);
  if (!rows.length) return null;
  const notes = foundationNotesOf(record);
  return md(
    lede(FOUNDATIONS_COPY.sub),
    '',
    rows.map(row => kv(row.label, row.word)),
    ...notes.map(n => ['', esc(n)]),
  );
}

/**
 * THE ONE TONIGHT SHEET (X-51) as a journal page: the same composer the screen and the PDF
 * read (domain/summary/tonightSheet.js), over the settlement itself. The settlement is passed
 * in, not read off `vm.raw`: the two are the same object, but a composer handed `vm.raw` reads
 * as fed by two record shapes, which hides its reads from the observed-shape instrument.
 */
function tonightPage(settlement, audience) {
  const sheet = composeTonightSheet(settlement, { audience });
  const { crisis, urgent } = urgentOf(sheet);
  const tensionLine = (t) => `- ${[t.name ? `**${esc(t.name)}**` : '', esc(t.text)].filter(Boolean).join(': ')}${t.sides.length ? ` ${TONIGHT_COPY.sides}: ${t.sides.map(esc).join(' · ')}.` : ''}`;
  const more = (p) => moreLinesOf(p).map(l => ` ${l.label} ${esc(l.text)}`).join('');
  // THE OWNER'S VETO 3 (no connective lines): each hook prints its own text here, as it does on the
  // Plot Hooks page; no line points from one page to the other.
  const hookLine = (h) => `- ${h.source ? `**${esc(h.source)}**: ` : ''}${esc(h.text)}`; // whose hook it is, first (row 1556)
  return md(
    crisis ? md(`## ${crisis.head}`, esc(crisis.line)) : null,
    urgent ? md(crisis ? '' : null, `## ${urgent.head}`, urgent.tensions.map(tensionLine), urgent.tensions.length && urgent.line ? '' : null, urgent.line ? esc(urgent.line) : null) : null,
    sheet.people.length ? md('', `## ${TONIGHT_COPY.people}`, sheet.people.map(p =>
      `- **${esc(p.name)}**${personTagOf(p) ? ` (${esc(personTagOf(p))})` : ''}${p.line || p.reason || moreLinesOf(p).length ? ':' : ''}${p.reason ? ` ${esc(reasonLineOf(p))}` : ''}${p.line ? ` ${!printsAsWant(p) ? esc([secretLeadOf(p), p.line].filter(Boolean).join(' ')) : p.sameAs ? `${TONIGHT_COPY.wantsSame} ${esc(p.sameAs)}.` : `${TONIGHT_COPY.wants} ${esc(p.line)}`}` : ''}${more(p)}`)) : null,
    sheet.facts.length ? md('', `## ${TONIGHT_COPY.facts}`, sheet.facts.map(f => `- **${esc(f.label)}**: ${esc(f.text)}`)) : null,
    sheet.hooks.length ? md('', `## ${TONIGHT_COPY.hooks}`, sheet.hooks.map(hookLine)) : null,
  ) || null;
}

/**
 * THE CRISIS PAGE as a journal page (docs/DESIGN_CRISIS_TAB.md): the Crisis tab's sections from the
 * same composer (domain/crisis/crisisPage.js), one per active crisis, worst first; none for a calm
 * town. Rides the Tonight chapter's inclusion.
 */
function crisisJournalPage(settlement, audience) {
  const sections = composeCrisisPage(settlement);
  if (!sections.length) return null;
  // The two facts print once, on the Tonight page this page rides; every house keeps its own stake row
  // (the PDF's rules, pdf/lib/crisisPrint.js; veto 3). A cast row reads as the tab's does: "{name} · {reason}"
  // (SW-9b-B A13: the reason is a lower-case fragment, never a sentence after a full stop).
  const printedFacts = composeTonightSheet(settlement, { audience }).facts;
  return md(...sections.map(s => ({ ...s, stakeLines: stakeLines(s.stakes), seeFirst: unprintedFacts(s.seeFirst, printedFacts) })).map(s => md(
    '', `## ${esc(s.line)}`,
    s.summary ? esc(s.summary) : null,
    '', `### ${CRISIS_PAGE_COPY.cast}`,
    s.cast.length ? castByRole(s.cast, r => (r.kind === 'institution' ? institutionHouseLabelShownIn(r.name, settlement) : r.name)).map(r => `- **${esc(cap(r.roleLabel))}**: ${esc(r.kind === 'institution' ? institutionHouseLabelShownIn(r.name, settlement) : r.name)} · ${esc(r.reason)}`) : `- ${CRISIS_PAGE_COPY.nobody}`,
    s.stakes.length ? md('', `### ${CRISIS_PAGE_COPY.stakes}`,
      stakeRowsOf(s.stakeLines.rows).map(r => `- **${esc(andList(r.names))}** ${CRISIS_PAGE_COPY.stake[r.stake]}: ${esc(r.reason)}.`),
      s.stakeLines.untouched ? `- ${esc(s.stakeLines.untouched)}` : null) : null,
    s.castHeld || s.levers.length ? md('', `### ${CRISIS_PAGE_COPY.levers}`, s.levers.length ? orderByName(s.levers, l => institutionHouseLabelShownIn(l.institution, settlement)).map(l => `- ${esc(institutionHouseLabelShownIn(l.institution, settlement))}${l.holderName ? `, held by ${esc(l.holderName)}` : ''}`) : `- ${CRISIS_PAGE_COPY.noLevers}`) : null,
    s.seeFirst.length ? md('', `### ${CRISIS_PAGE_COPY.seeFirst}`, s.seeFirst.map(f => `- **${esc(f.label)}**: ${esc(f.text)}`)) : null,
    s.ifNothingIsDone ? md('', `### ${CRISIS_PAGE_COPY.ifNothing}`, esc(s.ifNothingIsDone)) : null,
  ))) || null;
}

function npcQuickRefPage(vm, record = vm.raw) {
  const npcs = vm.npcs.sorted || [];
  if (!npcs.length) return null;
  return md(
    lede(npcsHeadline(callingsShown(vm.npcs, record))),
    '',
    '| Name | Role | Member of |',
    '| --- | --- | --- |',
    // E5 (TAIL-EXPORTS-JOURNAL batch 2): a person who holds no power prints no empty "Member of" cell, which read as a
    // label cut from its value; the journal's own mark for an empty cell (the Exploitation table's) says there is none.
    npcs.map(n => `| ${esc(n.name)} | ${esc(callingOf(n, record) || '')} | ${n.factionLabel ? esc(n.factionLabel) : 'None'} |`),
  );
}

function notableNpcPage(n, record) {
  return md(
    kv('Role', upFirst(callingOf(n, record))), // Sort 3 (N-105 point 5): the trade opens with a capital
    kv('Race', n.race),
    kv('Member of', n.factionLabel),
    n.born ? `  - ${esc(n.born)}` : kv('House', n.house ? institutionHouseLabelShownIn(n.house, record) : n.house),
    // LEFT-PDF L3 (the chair's ruling CM1; BRIEF-LEFT, 2026-11-17; vetoable by the owner): the house's mark, one line of its
    // own straight under the house line, as the NPC tab's card and the PDF's person card print it (the view row's
    // `houseMark`, `pdf/lib/viewModel.js`); the person's own sentences print as written.
    n.house && n.houseMark ? `  - *${esc(n.houseMark)}*` : null,
    // The power the person stands first of and its weight here are one fact, said once (row 1596).
    kv('Standing', standingOnce(n)),
    ...temperLines(n.personality),
    makersLine('Constraint', record, cardOf(record, n)?.activeConstraint),
    n.blurb ? md('', esc(n.blurb)) : null,
    n.motivation ? md('', '## Wants', esc(resourceKeysInLine(n.motivation))) : null, // PDF-CURE AR-25a: a raw resource key prints as its label
    n.secrets.length ? md('', '## Secrets', n.secrets.map(s =>
      bullet(typeof s === 'string' ? s : (s.text || s.description || s.what || '')))) : null,
    // ⛔ An NPC's hooks print on the Plot Hooks page only, under People (the PDF's VERIFIER N6 rule
    // and STYLE-0 §3's keep-on rule; STYLE-RULINGS-2 B4, 2026-11-09).
    n.relationships.length ? md('', '## Relationships', n.relationships.map(r =>
      bullet(typeof r === 'string' ? r : `${r.words}${r.description ? `. ${r.description}` : ''}`)) ) : null,
  ) || null;
}

function plotHooksPage(vm) {
  const all = vm.hooks.all || [];
  if (!all.length) return null;
  // The one grouping the page and the book use: the page each hook's fact stands on, A to Z (row 1594).
  const rows = all.map(h => ({ ...h, source: h.sourceName ?? h.source }));
  const groups = orderByName(/** @type {Array<{ page: { label: string }, hooks: typeof rows }>} */ (groupPlotHooksBySourcePage(rows)), g => g.page.label);
  return md(
    lede(hooksHeadline(vm.hooks)),
    groups.map(({ page, hooks }) => md(
      '', `## ${esc(page.label)}`,
      // The source in words, no priority key (the owner's style law of 2026-11-07: the machinery out).
      orderByName(hooks, h => (h.sourceName ? cap(humanize(h.sourceName)) : '')).map(h => `- ${h.sourceName ? `**${esc(cap(humanize(h.sourceName)))}**: ` : ''}${esc(hookText(h.hook))}`),
    )),
  );
}

function powerPage(vm, houses = [], settlement = vm.raw) {
  const p = vm.power;
  return md(
    lede(powerHeadline(p, vm.identity)),
    '',
    // The head of the Power page (the governments, ONE 9).
    kv('Government', p.head?.governmentListed || p.governmentType),
    p.head ? kv('The seat', p.head.seatListed) : null,
    p.head ? kv('Ruler', p.head.ruler) : null,
    kv('Stability', stabilityPrinted(typeof p.stability === 'object' ? (p.stability?.label ?? p.stability?.value) : p.stability)),
    // The band in words, not the score (the machinery off the reader's page; B4).
    p.legitimacy?.label ? kv('Public legitimacy', statusCase(p.legitimacy.label)) : null,
    p.head?.how || p.head?.why ? md('', esc([p.head.how, p.head.why].filter(Boolean).join(' '))) : null,
    isMakersWords(settlement, settlement?.powerStructure?.recentConflict) ? md('', esc(settlement.powerStructure.recentConflict)) : null, // the maker's own words on the recent conflict
    p.factions.length ? md('', '## Powers', p.factions.map(f =>
      // No "power N": the score is the engine's, not the reader's (the owner's style law of 2026-11-07).
      `- **${esc(f.listed)}**${f.isGoverning ? (p.head ? ' *(the seat)*' : ' *(governing)*') : ''}${f.description ? `: ${esc(f.description)}` : ''}`)) : null,
    p.tensions.length ? md('', '## Current tensions', orderByName(p.tensions, tn => (tn.label ? tensionNameOf(tn.label) : 'Tension')).map(tn =>
      // The tension's key in words ("Resource scarcity"), no severity range ("minor / major").
      `- **${esc(tn.label ? tensionNameOf(tn.label) : 'Tension')}**${tn.description ? `: ${esc(houseLabelsInTextShownIn(tn.description, houses, settlement))}` : ''}`)) : null,
    p.conflicts.length ? md('', '## Active conflicts', worstFirst(p.conflicts).map(c =>
      `- **${esc((c.parties || []).join(' against '))}**${c.intensity ? ` (${esc(c.intensity)})` : ''}${c.issue ? `: ${esc(fullStop(c.issue))}` : ''}${c.stakes ? ` At stake: ${esc(fullStop(c.stakes))}` : ''}${c.pointPeople ? ` ${esc(c.pointPeople)}` : ''}`)) : null,
    whoRunsLines(vm.dm, settlement),
  );
}

function identityPage(vm, settlement = vm.raw) {
  const id = vm.identity;
  const passages = vm.daily?.hasPassages ? vm.daily.passages : [];
  return md(
    kv('Food security', statusCase(foodWordPrinted(foodWordShown(settlement)?.label))),
    kv('Trade route', id.tradeAccess ? tokenCase(humanize(id.tradeAccess)) : null),
    // The page's own paragraphs, from the one derivation the page and the book read (row 1586).
    dailyLifeLines(settlement).map(line => md('', esc(line))),
    passages.map(p => md('', `## ${esc(tokenCase(p.time))}`, esc(p.text))),
    '',
    // EXPORTS-B24 · B2: the PDF's notes box: the generated notes in a town or larger, held to their rows' declarations; the user's own always.
    kv('Cultural notes', cultureOnPage(settlement, id.anchor.culturalNotes).notes),
    // FOOD-4: the food record's foodways line, through the one reader — the PDF chapter's row.
    kv('Food', foodwaysLineOf(settlement)),
    // ⛔ No '## Quarters' section before the plat (X-47); the view model keeps `id.quarters`.
  ) || null;
}

function servicesPage(vm, settlement = vm.raw) {
  const s = vm.services;
  // The rows the owner's page and book list (townOffers.js), each kind by the page's name with its services (row 1584).
  const available = /** @type {Record<string, any[]>} */ (servicesShownOf(settlement, { audience: 'owner', stored: s.available }) || {});
  const kinds = orderByName(Object.keys(available).filter(k => Array.isArray(available[k]) && available[k].length > 0), kindName);
  const rows = kinds.flatMap(k => available[k]).filter(svc => svc && typeof svc === 'object');
  const ordinaryLine = ordinaryTimesOnPage(settlement, rows.map(svc => /** @type {const} */ (['service', svc])));
  const priceOf = pricesSaidOf(settlement);
  const offered = (/** @type {any} */ svc) => {
    const price = priceOf?.(svc);
    const word = [typeof svc === 'object' && !price?.saysLack ? markWordOnPage(settlement, 'service', svc) : null, price?.words].filter(Boolean).join(', ');
    return `${institutionDisplayNameShownIn(typeof svc === 'string' ? svc : svc?.name || svc?.institution || '', settlement)}${word ? ` (${word})` : ''}`;
  };
  const absent = deriveNotableAbsences(s.tier, available);
  const usual = priceOf && kinds.length ? USUAL_UNLESS_GIVEN : null;
  return md(
    usual,
    usual ? '' : null,
    lede(ordinaryLine),
    ordinaryLine ? '' : null,
    kinds.map(k => kv(kindName(k), orderByName(available[k].filter(Boolean).map(offered).filter(Boolean), w => w).join(', '))),
    absent.length ? md('', `## Usual in a ${esc(s.tier || 'settlement')}, missing here`, orderByName(absent.map(a => a.label), w => w).map(bullet)) : null,
  ) || null;
}

function institutionsPage(vm, settlement = vm.raw) {
  const detailed = vm.services.detailed || [];
  if (!detailed.length) return null;
  // E12 (TAIL-EXPORTS-JOURNAL-2 batch 3): the Institutions tab's call (InstitutionsTab.jsx): each house read by the
  // crisis leaf off the RECORD's house (the slice keeps the display name, not the catalogue id; servicesSlice maps the
  // roster one to one), its mark before its description, the page's one head line where a house is marked.
  const roster = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  const rowOf = new Map(detailed.map((i, idx) => [i, roster[idx]]));
  const ordinaryLine = ordinaryTimesOnPage(settlement, detailed.map((i) => /** @type {const} */ (['house', rowOf.get(i)])));
  const descOf = (i) => markedOnPage(settlement, 'house', rowOf.get(i), i.description);
  const houseName = (i) => houseNameShownIn(rowOf.get(i) || i, settlement); // ROUND 3, COPIES: the record's own house, by the name its page prints; the slice's is a label already
  const stateOf = (i) => [i.status && i.status !== 'healthy' ? i.status : null, supplyOfHouse(settlement, rowOf.get(i)?.name)?.pill].filter(Boolean).join(', ');
  return md(
    lede(ordinaryLine),
    ordinaryLine ? '' : null,
    // the groups A to Z as printed, the houses A to Z in each; every mark is found by the house itself (LISTS 174)
    orderByGroup(detailed, { nameOf: houseName, groupOf: i => printedGroupingOf(cap(humanize(i.category))), catchAll: ['Other'] }).map(({ label: cat, members }) => md(
      `## ${esc(cat)}`,
      // The institution label seam (ODQ 934.13): the VTT journal is a reader surface like
      // any other, and it printed the raw catalogue key beside a PDF that did not.
      members.map(i => `- **${esc(houseName(i))}**${stateOf(i) ? ` *(${esc(stateOf(i))})*` : ''}${descOf(i) ? `: ${esc(descOf(i))}` : ''}`),
      '',
    )),
  );
}

/**
 * LEFT-PDF L1: the words after an income share's name, the tab's mark said as the Institutions tab's doors say a mark
 * ("stopped", "short"; `crisisMarksOnPage.js :: stoppedWordOnPage`); a share whose only mark is a failed
 * venture's ("Failing: a venture going under.", `supplyStory.js :: VENTURE_MARKS`) takes that mark's own first word ("failing"). Null where the tab prints none.
 * @param {object | null | undefined} settlement @param {'income' | 'service'} kind @param {Record<string, unknown>} src @returns {string | null}
 */
function markWordOnPage(settlement, kind, src) {
  return stoppedWordOnPage(settlement, kind, src) ?? rowVentureMark(settlement, kind, src)?.split(':')[0].toLowerCase() ?? null;
}

function economicsPage(vm, settlement = vm.raw) { // W2-C-LEAVES-8: the settlement handed in (tonightPage's idiom), not read off vm.raw
  const e = vm.economics;
  const trade = tradeListsAsPrinted(settlement, { audience: 'owner' }), tooFew = importsTooFew(settlement, trade.imports); // W2-C-LEAVES-7 item 8: the tab's lists (a siege that stops trade: no Imports row)
  // E12 (TAIL-EXPORTS-JOURNAL-2 batch 3): an income share or a supply chain that lives on what the crisis stops is
  // marked by the crisis leaf (an income share by the record's source, a chain by the record's chain id): a share,
  // which prints no description, takes the leaf's word after its name (the Institutions tab's form for a row with no
  // description); a chain, its mark before its description; the page's one head line where a row is marked.
  // PDF-2b item 4 (the chair's second reader's LOW 1, 2026-11-18): the records of the rows the view model prints, in its
  // order: it drops a chain with no print label (`viewModelBodySlices.js`, UPKEEP-14 (j)), so `e.chains[i]` pairs with
  // these, never with `activeChains[i]` by bare index (a dropped chain would hand its word and its mark to the next row).
  const records = chainsOnPage(settlement).filter((c) => chainPrintName(c, settlement).label);
  // LEFT-PDF L1 (BRIEF-LEFT, 2026-11-17; vetoable by the owner): a share is marked as the Economics tab marks it, by its
  // crisis AND by its houses short (`economicsCrisisMarks.js :: incomeMarkShown`, through the PDF's reader
  // `crisisMarksOnPage.js`): its word after its name ("short"), the head line's crisis and its short sentence.
  const incomeWord = (e.incomeSources || []).map((s) => markWordOnPage(settlement, 'income', s));
  const chainLines = (e.chains || []).map((_c, i) => (records[i] ? chainLineShown(settlement, records[i]) : null)); // the page's own card
  const ordinaryLine = ordinaryTimesOnPage(settlement, [
    ...(e.incomeSources || []).map((s) => /** @type {const} */ (['income', s])), ...(e.chains || []).map((_c, i) => /** @type {const} */ (['chain', records[i]])),
  ]);
  return md(
    lede(economicsHeadline(e)),
    '',
    lede(ordinaryLine),
    ordinaryLine ? '' : null,
    kv('Prosperity', e.prosperity),
    inCrisisRow(e.prosperityInCrisis),
    kv('Complexity', e.economicComplexity),
    // The resource label seam: a trade list may carry a raw RESOURCE_DATA key beside an
    // authored phrase, and the VTT journal printed both exactly as the record spells them.
    // F11 / CENSUS-3b unit 3: the journal reads the SCREEN's lists (one display reader).
    kv('Exports', orderByName(trade.exports.map(x => `${goodNamePrinted(tradePillWord(x, 'exports'))}${exportTail(settlement, x)}`).filter(Boolean), w => w).join(', ')),
    kv('Imports', orderByName(trade.imports.map(x => `${goodNamePrinted(tradePillWord(x, 'imports'))}${tooFew.includes(x) ? TOO_FEW_TAIL : ''}`).filter(Boolean), w => w).join(', ')),
    kv('Food security', statusCase(foodWordPrinted(foodWordShown(settlement)?.label))), // SURFACES-3 item 1: the food word's one home, or no row (its own Surplus/Balanced/Deficit went)
    (e.incomeSources || []).length ? md('', '## Income sources', e.incomeSources.map((s, i) =>
      `- ${esc(churchLineShown(label(incomeDisplayName(s)) || incomeDisplayName(s), settlement))}${incomeWord[i] ? ` (${esc(incomeWord[i])})` : ''}: ${esc(Math.round(s.percentage))}%${makersOf(settlement, incomeRowNamed(settlement, s)?.desc).replace(/^:/, '.')}`)) : null,
    // CENSUS-3c (R-P 2): the revenues that left the trade lists, where the record holds their fact.
    revenuesOffTheLists(vm.raw).length ? kv('Also earned, with no share recorded', revenuesOffTheLists(vm.raw).map((r) => r.text).join(', ')) : null,
    // W2-C-LEAVES-7 item 9: the state the tab's card prints (chainStateShown.js :: chainAsShown; none: no state written).
    (e.chains || []).length ? md('', '## Supply chains', orderByName(e.chains.map((c, i) => ({ c, i })), ({ c }) => c.name).map(({ c, i }) => { const line = chainLines[i]; const st = line ? `${line.word.charAt(0).toLowerCase()}${line.word.slice(1)}` : '';
      const desc = markedDescription(line?.mark ?? null, c.description);
      return `- **${esc(c.name)}**${st ? ` *(${esc(st)})*` : ''}${desc ? `: ${esc(desc)}` : ''}`; })) : null,
  );
}

function resourcesPage(vm, settlement = vm.raw) {
  const r = vm.resources;
  return md(
    lede(resourcesHeadline(r)),
    '',
    kv('Terrain', terrainPrinted(r.terrain)),
    kv('Strategic value', strategicValuePrinted(typeof r.strategicValue === 'object' ? (r.strategicValue?.label ?? r.strategicValue?.value) : r.strategicValue, settlement)),
    // the Resources page's own three states, in its order (resourcesSaid.js)
    ...[['Abundant', r.nearbyAbundant], ['Available', r.nearbyAvailable], ['Depleted', r.nearbyDepleted]]
      .map(([word, keys]) => kv(word, orderByName((keys || []).map((x) => goodNamePrinted(nearbyResourceName(x))), w => w).join(', '))),
    // Each ground as the page's entry gives it: its state and its worth, and for one nobody works what it needs and
    // what it would give (row 1598). The name through the tab's own leaf, the goods as printed.
    (r.chainRows || []).length ? md('', '## Resource exploitation', chainRowsInOrder(r.chainRows).map(c => groundEntry(c, settlement))) : null,
  );
}

function defensePage(vm, settlement = vm.raw) {
  const d = vm.defense;
  // deriveArmedForces returns GROUPED arrays (the PDF DefenseSecurity chapter
  // iterates the same keys); entries carry name/desc/source.
  const forces = ['fortifications', 'standing', 'contracted', 'charter', 'arcane']
    .flatMap(k => d.armedForces?.[k] || []);
  const endurance = foodEnduranceLine(settlement);
  const crisesHere = crisesNamed(d.stress); // ROUND 2 (5): every crisis in force
  return md(
    lede(defenseHeadline(d, vm.identity, settlement)),
    '',
    kv('Defensive posture', statusCase(d.readiness?.label)),
    kv('Safety', statusCase(d.safetyLabel)),
    d.militaryStress ? kv(crisesHere.word, statusCase(crisesHere.names || crisisNamePrinted(crisisNameShown(d.militaryStress.type) || d.militaryStress.label || humanize(d.militaryStress.type)))) : null,
    d.guardAssessment ? md('', '## Guard assessment', esc(d.guardAssessment)) : null,
    (d.threatReadiness || []).length ? md('', '## Threat assessment', orderByName(d.threatReadiness, row => threatPrinted(row.label)).map(row =>
      `- **${esc(threatPrinted(row.label))}** (${esc(scoreWordPrinted(row.status))})${row.assess ? `: ${esc(row.assess)}` : ''}`)) : null, // no sentence: the band alone, as the page
    endurance ? md('', `**${esc(endurance.label)}:** ${esc(endurance.sentence)}`) : null,
    forces.length ? md('', '## Armed forces and fortifications', orderByName(forces, f => institutionHouseLabelShownIn(typeof f === 'string' ? f : f.name || '', settlement)).map(f =>
      // ⛔ NO PROVENANCE TAG (R2-CODE-B-13, the reader's M10): the force's `source` ('required', 'generated',
      // 'coherence_repair', …) is the generator's machinery, which the page never shows (the Defense tab's card
      // dropped its badge by R3-TABS ruling b1); the line prints the house and what it is. @enforced-by tests/pdf/journalForceNoProvenance.test.js
      bullet(typeof f === 'string' ? institutionHouseLabelShownIn(f, settlement) : `${institutionHouseLabelShownIn(f.name || '', settlement)}${f.desc ? `: ${f.desc}` : ''}`)) ) : null,
    crimeLines(d, settlement),
    (d.criminalOps || []).length ? md('', '## Criminal institutions', d.criminalOps.map(o =>
      `- **${esc(criminalHouseShown(criminalHouseNameShown(o.name, settlement)))}**${o.note ? `: ${esc(o.note)}` : ''}`)) : null, // one house, one name (row 1452)
    (d.vulnerabilities || []).length ? md('', '## Vulnerabilities',
      orderByName(d.vulnerabilities.map(v => (typeof v === 'string' ? v : (v?.label || v?.description || ''))), w => w).map(bullet)) : null,
  );
}

function historyPage(vm) {
  const h = vm.history;
  const f = h.founding || {};
  return md(
    lede(historyHeadline(h)),
    // The historical character's one home in the journal, as in the PDF (the keep-on rule; B4).
    h.historicalCharacter ? md('', esc(fullStop(h.historicalCharacter))) : null,
    '',
    kv('Age', yearsOld(h.age)),
    kv('Founded by', f.foundedBy),
    kv('Origin', f.origin),
    f.summary ? md('', esc(f.summary)) : null,
    f.initialChallenge ? kv('Early trial', f.initialChallenge) : null,
    f.overcoming ? kv('How it survived', f.overcoming) : null,
    (h.events || []).length ? md('', '## Past events', h.events.map(e =>
      `- **${esc(e.title || eventKindNameOf(e.type) || 'Event')}**${e.yearsAgo != null ? ` *(${esc(e.yearsAgo)} years ago)*` : ''}${e.description ? `: ${esc(fullStop(e.description))}` : ''}`)) : null,
  );
}

function viabilityPage(vm, houses = [], settlement = vm.raw) {
  const v = vm.viability;
  const housed = (/** @type {unknown} */ text) => houseLabelsInTextShownIn(text, houses, settlement);
  const warnings = (v.warnings || []).filter(Boolean).map(w => housed(noteText(w))).filter(Boolean);
  return md(
    lede(viabilityHeadline(v)),
    '',
    // The summary without its opening verdict token: the line above opens with it (row 1595).
    v.summary ? md('', esc(stripViabilityToken(v.summary))) : null,
    (v.issues || []).length ? md('', '## Issues', orderByName(v.issues, i => i.title || 'Issue').map(i =>
      `- **${esc(i.title || 'Issue')}**${i.severity ? ` (${esc(i.severity)})` : ''}${i.description ? `: ${esc(housed(i.description))}` : ''}${fixLines(i.suggestedFixes)}`)) : null,
    warnings.length ? md('', '## Warnings', orderByName(warnings, w => w).map(bullet)) : null,
    (v.stressConsequences || []).length ? md('', '## Crisis effects', v.stressConsequences.map(c => effectLine(c, housed))) : null,
  );
}

function relationshipsPage(vm, settlement = vm.raw) {
  const r = vm.relationships;
  // Every tie, as the book lists them: by kind A to Z, then by the pair (row 1583). The one tie the record sets
  // apart stands in the list; a record that keeps it alone prints it here.
  const pr = r.prominentRelationship;
  const ties = (r.internal || []).length
    ? orderByGroup(r.internal, { groupOf: tieKind, nameOf: tiePair }).flatMap(g => g.members).map(rel => tieLine(rel, settlement))
    : [pr && (prominentPair(pr) || prominentProse(pr)) ? tieLine({ label: prominentPair(pr), typeName: prominentType(pr), description: prominentProse(pr) }, settlement) : null].filter(Boolean);
  return md(
    lede(relationshipsHeadline(r)),
    (r.neighbours || []).length ? md('', '## Neighbours', orderByGroup(r.neighbours, { nameOf: n => n.name, groupOf: n => (n.type ? humanize(n.type) : '') }).flatMap(g => g.members).map(n =>
      `- **${esc(n.name)}**${n.type ? ` *(${esc(humanize(n.type))})*` : ''}${n.description ? `: ${esc(n.description)}` : ''}`)) : null,
    ties.length ? md('', '## NPC relationships', ties) : null,
  ) || null;
}

function timelinePage(vm, { faithUnlocked = false } = {}) {
  // THE faith seam applies to the event log too: the deity event kinds embed
  // the deity's name in their generated narration, so a free/lapsed/anon
  // export drops those entries (the Faith & War page gate alone would not
  // stop the Timeline page from carrying the name).
  const entries = gateFaithEvents(vm.eventLog, { faithUnlocked });
  if (!entries.length) return null;
  return md(entries.map(en => {
    const ev = en?.event || {};
    const title = ev.description || humanize(ev.type || 'event');
    const when = ev.inWorldDate ? ` *(${esc(ev.inWorldDate)})*` : '';
    const summary = en?.narrativeSummary ? `: ${esc(en.narrativeSummary)}` : '';
    return `- **${esc(title)}**${when}${summary}`;
  }));
}

function faithWarPage(vm) {
  const lw = vm.liveWorld;
  if (!lw) return null;
  const deity = lw.deity;
  return md(
    // The bands in words; the multiplier and the exhaustion figure are the engine's (B4).
    kv('Posture', lw.posture ? lw.posture.label : null),
    lw.exhaustion ? kv('War weariness', cap(lw.exhaustion.band)) : null,
    lw.standing ? kv('Victories and defeats', `${lw.standing.wins} won, ${lw.standing.losses} lost`) : null,
    (lw.besiegingTargets || []).length ? kv('At war', `its army besieges ${lw.besiegingTargets.join(', ')}`) : null,
    (lw.besiegedBy || []).length ? kv('Under siege', `${lw.besiegedBy.join(', ')} at the walls`) : null,
    lw.occupied ? kv('Occupied', `held by ${lw.occupied.occupier}`) : null,
    lw.mobilization ? kv('War readiness', lw.mobilization.phrase) : null,
    lw.army ? kv('Army in the field', `marching on ${lw.army.targetName}: ${lw.army.remainingPhrase}; ${lw.army.conditionPhrase}`) : null,
    (lw.tradeWars || []).length ? md('', '## Trade wars', lw.tradeWars.map(p =>
      bullet(p.role === 'supplier'
        ? `Now the primary supplier of ${p.commodityLabel} to ${p.buyer}.`
        : p.role === 'displaced'
          ? `Displaced as supplier of ${p.commodityLabel} to ${p.buyer}.`
          : `Contesting ${p.buyer}’s market for ${p.commodityLabel}.`))) : null,
    deity ? md('', `## Patron deity: ${esc(deity.name)}`,
      kv('Rank', deity.rankAxis ? cap(deity.rankAxis) : null),
      kv('Alignment', deity.alignmentAxis ? cap(deity.alignmentAxis) : null),
      // W-FAITH F7c: the derivation's word off the liveWorld slice; neutral is
      // null there and prints no row (the retired stored mirror is gone).
      kv('Temperament', deity.temper ? cap(deity.temper) : null),
      kv('Domain', deity.domain ? humanize(deity.domain) : null),
      (deity.effects || []).length ? md('', '### Faith effects', deity.effects.map(bullet)) : null,
    ) : null,
    (lw.livePantheon || []).length > 1 ? md('', '## Living pantheon', lw.livePantheon.map(d =>
      `- **${esc(d.name)}**${d.isPatron ? ' *(patron)*' : ''}: ${esc(d.share)}% · ${esc(cap(d.standing))}`)) : null,
    (lw.cults || []).length ? kv('Cults', orderByName(lw.cults, c => c.name).map(c => `${c.name}${c.alignmentAxis ? ` (${c.alignmentAxis})` : ''}`).join(', ')) : null,
    lw.mandate ? kv('Divine mandate', lw.mandate.phrase || lw.mandate) : null,
    (lw.pantheon || []).length ? md('', '## Realm pantheon', lw.pantheon.map(p =>
      `- **${esc(p.name)}**: ${esc(cap(p.tier))} · ${esc(p.seats)} settlement${p.seats === 1 ? '' : 's'}${p.tier !== 'major' && p.fromMajor > 0 ? ` · ${esc(p.fromMajor)} more to be a major faith` : ''}${p.wins || p.losses ? ` · ${esc(p.wins)} won, ${esc(p.losses)} lost` : ''}`)) : null,
    (lw.realmArcs || []).length ? md('', '## Faiths and wars', lw.realmArcs.map(a => bullet(a))) : null,
  ) || null;
}

/** The compass under the Guidance page's own three headings, each only where it holds a line. @param {any} compass */
function compassParts(compass) {
  if (typeof compass === 'string') return compass.trim() ? [md('', '## Guidance', esc(compass))] : [];
  const words = (/** @type {unknown} */ list) => (Array.isArray(list) ? list : [list]).filter((x) => typeof x === 'string' && x.trim());
  return [['Adventure hooks', words(compass?.hooks)], ['Red flags', words(compass?.redFlags)], ['If the session is dragging', words(compass?.twist)]]
    .filter(([, lines]) => lines.length).map(([head, lines]) => md('', `## ${head}`, /** @type {string[]} */ (lines).map(bullet)));
}

/** A grievance: who has it, then what it is. @param {any} x @returns {string | null} */
function grievanceLine(x) {
  if (typeof x === 'string') return x.trim() ? bullet(x) : null;
  if (!x?.who && !x?.what) return null;
  return `- ${[x.who && `**${esc(x.who)}**`, x.what && esc(x.what)].filter(Boolean).join(': ')}`;
}

/** A connection as the Guidance page prints it: who, how, through whom, to whom. @param {any} e @returns {string | null} */
function edgeLine(e) {
  if (!e?.from || !e?.to) return null;
  return `- ${[`**${esc(e.from)}**`, e.nature && `*${esc(e.nature)}*`, e.via && `via ${esc(e.via)}`, `→ **${esc(e.to)}**`].filter(Boolean).join(' ')}`;
}

function aiAppendixPage(vm) {
  const a = vm.aiAppendix;
  if (!a) return null;
  const friction = (a.frictionPoints || []).map(grievanceLine).filter(Boolean);
  const edges = (a.connectionsMap || []).map(edgeLine).filter(Boolean);
  return md(
    a.thesis ? md('## Narrated', esc(a.thesis)) : null,
    (a.identityMarkers || []).length ? md('', '## What sets it apart', a.identityMarkers.map(bullet)) : null,
    ...compassParts(a.dmCompass),
    friction.length ? md('', '## Grievances', friction) : null,
    edges.length ? md('', '## Connections', edges) : null,
  ) || null;
}

// ── page assembly ────────────────────────────────────────────────────────────

/**
 * Build the journal page list for a settlement export.
 *
 * @param {ReturnType<import('../pdf/lib/viewModel.js').buildViewModel>} vm
 * @param {{ variant?: string, faithUnlocked?: boolean, settlement?: any }} [opts]
 *   `faithUnlocked` is the premium seam result the export surface passes
 *   (tier === 'premium' || isElevated()); the default (false) is the safe one.
 *   `settlement` is the settlement the view model was built from; it defaults to `vm.raw`,
 *   which is that same object.
 * @returns {Array<{ name: string, markdown: string }>}
 */
export function buildJournalPages(vm, { variant = 'canon_dossier', faithUnlocked = false, settlement = vm.raw } = {}) {
  const spec = PDF_VARIANTS[variant] || PDF_VARIANTS.canon_dossier; keepAsTyped(settlement); // what the maker typed is printed as typed, as in the print
  const ctx = { phase: vm.phase, narrated: vm.narrativeMode, eventCount: vm.eventLog?.length ?? 0 };
  const inc = (key) => shouldInclude(spec.chapters[key], ctx);

  const pages = [];
  const push = (name, markdown) => {
    const trimmed = typeof markdown === 'string' ? markdown.replace(/^\n+/, '').replace(/\n+$/, '') : markdown;
    if (trimmed) pages.push({ name, markdown: trimmed });
  };

  // row 1458: the passage a narration wrote for a page opens the page of that name
  const narrated = (tab, markdown) => { const said = narratedPassage(vm, tab, esc); return said ? md(said, '', markdown) : markdown; };

  if (inc('overview'))            push('Overview', overviewPage(vm, { historyPrinted: inc('historyFounding') }));
  if (inc('systemState'))         push(FOUNDATIONS_COPY.title, foundationsPage(vm.active || settlement));
  if (inc('tonightAtTheTable'))   push(TONIGHT_COPY.title, tonightPage(settlement, spec.audience));
  if (inc('tonightAtTheTable'))   push(CRISIS_PAGE_COPY.tab, crisisJournalPage(vm.narrativeMode && vm.active ? vm.active : settlement, spec.audience)); // row 1457: the narrated paragraph, as the settlement's page Crisis prints it
  if (inc('npcQuickRef'))         push('NPC quick reference', narrated('npcs', npcQuickRefPage(vm, settlement)));
  if (inc('notableNpcs')) {
    for (const n of /** @type {any[]} */ (notableNpcs(vm.npcs.sorted || []))) {
      push(n.name, notableNpcPage(n, settlement));
    }
  }
  if (inc('plotHooks'))           push('Plot hooks', plotHooksPage(vm));
  if (inc('powerStructure'))      push('Power', narrated('power', powerPage(vm, settlement?.institutions, settlement)));
  if (inc('identityDailyLife'))   push('Daily life', identityPage(vm, settlement));
  if (inc('services'))            push('Services', narrated('services', servicesPage(vm, settlement)));
  if (inc('institutions'))        push('Institutions', institutionsPage(vm, settlement));
  if (inc('economicsTrade'))      push('Economics', narrated('economics', economicsPage(vm, settlement)));
  if (inc('resourcesProduction')) push('Resources', narrated('resources', resourcesPage(vm, settlement)));
  if (inc('defenseSecurity'))     push('Defence', narrated('defense', defensePage(vm, settlement)));
  if (inc('historyFounding'))     push('History', narrated('history', historyPage(vm)));
  if (inc('rumors'))              push(`Rumours in ${settlement?.name || vm.identity.name}`, rumoursPage(settlement));
  if (inc('viabilityAssessment')) push('Outlook', narrated('viability', viabilityPage(vm, settlement?.institutions, settlement)));
  if (inc('relationships'))       push('Relationships', relationshipsPage(vm, settlement));
  if (inc('timeline'))            push('Timeline', timelinePage(vm, { faithUnlocked }));

  // THE premium faith seam — the same pure predicate the PDF uses, verbatim.
  // faithUnlocked defaults false (safe); dormant liveWorld (null) also gates.
  if (faithChapterVisible({
    variant, phase: vm.phase, hasLiveWorld: !!vm.liveWorld, faithUnlocked,
    narrated: ctx.narrated, eventCount: ctx.eventCount,
  })) {
    push('Faith and war', faithWarPage(vm));
  }

  if (inc('aiAppendix'))          push('Guidance', aiAppendixPage(vm));

  return pages;
}

export default buildJournalPages;

/**
 * TAIL-DISPLAY-CIVIC-4 (V11, the chair's ruling of 2026-11-15 03:17 UTC): a nearby resource's name has one home, the
 * catalogue's label (`resourceDisplayName.js`, which the Resources tab prints): "Mountain Pass",
 * not the key through a formatter ("Defended Pass"). A key the table does not hold keeps the old words.
 * @param {string} x @returns {string}
 */
function nearbyResourceName(x) {
  return Object.hasOwn(RESOURCE_DISPLAY_LABELS, x) ? resourceDisplayName(x) : humanize(label(x) || x);
}
import { RESOURCE_DISPLAY_LABELS } from '../domain/display/resourceDisplayName.js';
import { resourceKeysInLine } from '../domain/display/resourceKeysInLine.js'; // PDF-CURE AR-25a
import { incomeDisplayName } from '../domain/display/incomeDisplayName.js'; // CULTURE-TRUE 127 (C2): an income row prints its label, the key stays
import { formatCount } from '../domain/formatNumber.js'; // Sort 20 (N-105 point 5): the population through the app's own number format, as the header and the PDF print it; at the end of the file, so no cited line moves
import { stabilityPrinted } from '../domain/display/stabilityWords.js'; // row 1100: the words after "Stability" as the page prints them; at the end of the file, so no cited line moves
import { orderByGroup, orderByName } from '../design/organic/lookOrder.js'; // LISTS 32; at the end of the file, so no cited line moves
import { printedGroupingOf } from '../data/categoryVocabulary.js'; // the stored category as printed ("Defence")
import { deriveNotableAbsences, serviceLabel, SERVICE_LABELS } from '../domain/display/servicesDisplay.js'; // the kinds of service as every page prints them (LISTS W1)

/** The quarrels worst first, equal ones A to Z by the parties printed, as the settlement's page (LISTS 174). */
const INTENSITY_STEPS = ['high', 'moderate', 'low'];
function worstFirst(conflicts) {
  const step = (c) => { const at = INTENSITY_STEPS.indexOf(String(c?.intensity || '').toLowerCase()); return at < 0 ? INTENSITY_STEPS.length : at; };
  return orderByName(conflicts, c => (c.parties || []).join(' against ')).sort((a, b) => step(a) - step(b));
}

/** The grounds worked: the stages in the order the view tells them, the grounds A to Z in each. */
function chainRowsInOrder(rows) {
  return orderByGroup(rows, {
    nameOf: c => goodNamePrinted(plainGoodName(resourceDisplayName(c.resource))),
    groupOf: c => String(c.status || ''),
    sequence: [...new Set(rows.map(c => String(c.status || '')))],
  }).flatMap(g => g.members);
}

import { groupPlotHooksBySourcePage } from '../domain/dossier/plotHooks.js'; // row 1594: the one grouping of the hooks
import { servicesShownOf } from '../domain/display/townOffers.js'; // row 1584: the rows the page and the book list
import { USUAL_UNLESS_GIVEN, pricesSaidOf } from '../domain/display/priceShown.js';
import { deriveDailyLifeSlot, DAILY_LIFE_EMPTY_SLOT_TEXT, DAILY_LIFE_PAGE_SLOTS } from '../domain/dailyLife.js'; // row 1586
import { churchLineShown, houseNameShownIn, titleShownIn } from '../domain/display/churchLinesElsewhere.js'; // rows 1583, 1587: by culture
import { powerNameWithArticle, withPowerSentenceNames } from '../domain/display/powerSentenceName.js';
import { exploitationGroupsShown } from '../domain/display/validationOnPage.js';
import { fullCardWordUnderSiege } from '../domain/display/economicsCrisisMarks.js';
import { exportTail, importsTooFew, TOO_FEW_TAIL } from '../domain/display/tradeToday.js';
import { deriveSafetyLine, foodEnduranceLine } from '../domain/display/defenseDisplay.js';
import { safetyLineSaidOnce } from '../domain/display/guardLineUnderTheLaw.js';
import { threatPrinted } from '../domain/display/threatAssessment.js';
import { WHO_RUNS_HEADS, agentWords, whoRunsShownOf } from '../domain/display/whoRunsShown.js';
import { CLERKS_INFERENCE, OFF_THE_RECORD } from '../copy/offTheRecord.js';
import { townRumorWordsOf } from '../domain/rumors/rumorWords.js';

// ── the rows' small readers (PRINT 3) ────────────────────────────────────────

/** @param {unknown} word @returns {any} the word, its first letter a capital */
const upFirst = (word) => (typeof word === 'string' && word ? word.charAt(0).toUpperCase() + word.slice(1) : word);

/** A person's calling by the name it has in the town's culture, as the page prints it (row 1587). @param {any} n @param {any} record */
const callingOf = (n, record) => titleShownIn(n?.title, record, n?.gender);

/** The people's rows with their callings as printed, for the line over them. @param {any} npcs @param {any} record */
const callingsShown = (npcs, record) => {
  const shown = (/** @type {any[] | undefined} */ list) => (list || []).map(n => ({ ...n, title: callingOf(n, record) }));
  return { ...npcs, all: shown(npcs?.all), sorted: shown(npcs?.sorted) };
};

/** A person's rank in each power, and its weight here where they stand first of it: one line (row 1596). @param {any} n */
function standingOnce(n) {
  const rankOf = (/** @type {string} */ part, weight = '') => {
    const [, rank, power] = /^(first|second|third|member) of (.+)$/.exec(part) || [];
    return `${rank ? `${rank} of ${powerNameWithArticle(power)}` : withPowerSentenceNames(part)}${weight}`;
  };
  const firsts = String(n.firstOfLine || '').split('; ').filter(Boolean).map(line => line.split(', '));
  const parts = String(n.powerLine || '').split(' · ').filter(Boolean);
  const weightOf = (/** @type {string} */ part) => firsts.find(([power]) => part === `first of ${power}`)?.slice(1).map(w => `, ${w}`).join('') || '';
  // A power the record's roster does not hold is never named (cardStandingRead.js), so a "first of" it does not know falls away.
  const held = (/** @type {string} */ part) => !part.startsWith('first of ') || firsts.some(([power]) => part === `first of ${power}`);
  return [
    ...parts.filter(held).map(part => rankOf(part, weightOf(part))),
    ...firsts.filter(([power]) => !parts.includes(`first of ${power}`)).map(([power]) => rankOf(`first of ${power}`, weightOf(`first of ${power}`))),
  ].join(' · ') || null;
}

/** The temperament and the flaw, each under its own label. @param {unknown} personality */
function temperLines(personality) {
  const [, temper, flaw] = /^(.*?)(?:(?:^| · )Flaw: (.*))?$/s.exec(String(personality || '')) || [];
  return [kv('Temperament', temper), kv('Flaw', flaw)];
}

/**
 * WHAT ITS MAKER WROTE GOES WITH THE THING IT IS WRITTEN OF (ROUND 3, COPIES). The journal prints an income and a kind of crime by the name alone, and
 * a person without the limit of their post; where the maker wrote those words themselves, they stand beside the name as on the page.
 * @param {any} settlement @param {unknown} words
 */
const makersOf = (settlement, words) => (typeof words === 'string' && words.trim() && isMakersWords(settlement, words) ? `: ${esc(words.trim())}` : '');
/** @param {string} labelText @param {any} settlement @param {unknown} words */
const makersLine = (labelText, settlement, words) => (makersOf(settlement, words) ? kv(labelText, words) : null);
/** The record's own card of a person the view model hands on. @param {any} record @param {any} n */
const cardOf = (record, n) => (record?.npcs || []).find((/** @type {any} */ c) => (n?.id != null && c?.id === n.id) || c?.name === n?.name);
/** The record's own row of an income. @param {any} settlement @param {any} s */
const incomeRowNamed = (settlement, s) => (settlement?.economicState?.incomeSources || []).find((/** @type {any} */ row) => row?.source === (s?.source ?? s?.name));

/** @param {unknown} words @returns {string} the words, closed by a full stop where nothing closes them */
const fullStop = (words) => { const w = String(words || '').trim(); return !w || /[.!?…]["'”’)]?$/.test(w) ? w : `${w}.`; };

/** @param {unknown} age */
const yearsOld = (age) => Number(age) === 0 && age !== '' && age != null ? 'Newly founded' : (typeof age === 'number' || /^\d+$/.test(String(age ?? '')) ? `${age} year${Number(age) === 1 ? '' : 's'}` : age);

/** A kind of service by the page's name. @param {string} key */
const kindName = (key) => (Object.hasOwn(SERVICE_LABELS, key) ? serviceLabel(key) : cap(humanize(key)));

/** The page's paragraphs on daily life, in its order; an empty slot prints nothing. @param {any} settlement @returns {string[]} */
function dailyLifeLines(settlement) {
  if (!settlement) return [];
  return DAILY_LIFE_PAGE_SLOTS.map(key => deriveDailyLifeSlot(key, settlement)?.text)
    .map(text => (typeof text === 'string' ? text.trim() : ''))
    .filter(text => text && text !== DAILY_LIFE_EMPTY_SLOT_TEXT);
}

const GROUND_WORDS = Object.freeze({ unexploited: 'Unexploited', partial: 'Partially exploited', full: 'Fully exploited', failed: 'Failed this year' });

/** One ground: its state, its worth, and what an unworked one needs and would give (row 1598). @param {any} row @param {any} settlement */
function groundEntry(row, settlement) {
  const card = Object.values(exploitationGroupsShown(settlement)).flat().map((/** @type {any} */ x) => x.card)
    .find((/** @type {any} */ c) => c?.rawResource === row.resource);
  const besieged = row.status === 'full' && card ? fullCardWordUnderSiege(settlement, card) : null;
  const state = besieged || /** @type {Record<string, string>} */ (GROUND_WORDS)[row.status] || row.status;
  const worth = row.status !== 'failed' && card?.exportValue ? `${card.exportValue} value` : null;
  const needs = String(row.processing || '').replace(/^Needs: /, '').split(', ').filter(Boolean)
    .map((name, i) => (i ? name.charAt(0).toLowerCase() + name.slice(1) : name)).join(', ');
  const goods = row.output ? upFirst(String(row.output).split(', ').map((x) => printedName(goodNamePrinted(x))).join(', ')) : null;
  return md(
    `- ${[`**${esc(goodNamePrinted(plainGoodName(resourceDisplayName(row.resource))))}**`, upFirst(state) && esc(upFirst(state)), worth && esc(upFirst(worth))].filter(Boolean).join(' · ')}`,
    needs ? `  - Needs: ${esc(needs)}` : null,
    goods ? `  - Goods: ${esc(goods)}` : null,
  );
}

/** @param {any} rel */
const tieKind = (rel) => tieKindShown(rel?.typeName || (rel?.type ? humanize(rel.type) : ''));
/** @param {any} rel */
const tiePair = (rel) => (rel?.npc1Name && rel?.npc2Name ? `${rel.npc1Name} and ${rel.npc2Name}`
  : String(rel?.label || rel?.title || (rel?.from && rel?.to ? `${rel.from} and ${rel.to}` : 'Tie')));

/** One tie: its pair, its kind and its sentences. @param {any} rel @param {any} settlement */
function tieLine(rel, settlement) {
  const words = [...new Set([rel?.description, rel?.tension].filter(w => typeof w === 'string' && w.trim()).map(w => String(churchLineShown(w.trim(), settlement))))];
  return `- **${esc(tiePair(rel))}**${tieKind(rel) ? ` · ${esc(fullStop(tieKind(rel)))}` : ''}${words.length ? ` ${words.map(w => esc(fullStop(w))).join(' ')}` : ''}`;
}

/** An issue's suggested fixes, nested under it. @param {any[] | undefined} fixes */
function fixLines(fixes) {
  const words = (fixes || []).map(f => label(f) || (typeof f === 'string' ? f : '')).filter(Boolean);
  return words.length ? `\n  - Suggested fixes:\n${words.map(w => `    - ${esc(w)}`).join('\n')}` : '';
}

/** One thing a crisis does. @param {any} effect @param {(text: unknown) => string} housed */
function effectLine(effect, housed) {
  if (typeof effect === 'string') return bullet(housed(effect));
  const said = effect?.description;
  const words = housed(typeof said === 'object' ? said?.short || said?.text || '' : said || effect?.message || effect?.text || '');
  return effect?.title ? `- **${esc(effect.title)}**${words ? `: ${esc(words)}` : ''}` : bullet(words || label(effect));
}

/** Crime & public order, as the page and the book print it. @param {any} d @param {any} settlement */
function crimeLines(d, settlement) {
  const order = safetyLineSaidOnce(deriveSafetyLine(settlement, { audience: 'owner' }), settlement, { audience: 'owner' });
  const lines = [
    order ? md(esc(order), '') : null,
    d.criminalStructure ? `- **Criminal structure:** ${esc(fullStop(statusCase(d.criminalStructure.label)))} ${esc(d.criminalStructure.note)}` : null,
    ...orderByName((d.crimeTypes || []).filter((/** @type {any} */ c) => label(c)), (/** @type {any} */ c) => upFirst(label(c))).map((/** @type {any} */ c) => `${bullet(upFirst(label(c)))}${makersOf(settlement, c?.desc)}`),
    d.criminalFaction && criminalPowerNamed(d.criminalFaction.faction || d.criminalFaction.name) ? kv('Criminal power', [d.criminalFaction.faction || d.criminalFaction.name, d.criminalFaction.powerLabel].filter(Boolean).join(' · ')) : null,
  ].filter(Boolean);
  return lines.length ? md('', '## Crime and public order', lines) : null;
}

/**
 * WHO REALLY RUNS THIS TOWN: the blocks of the page and of the book's chapter (`pdf/sections/WhoRunsThisTown.jsx`), each fact once, through
 * their one function (`domain/display/whoRunsShown.js`). Built only where the caller asked for the owner's layer (`vm.dm`).
 * @param {any} dm @param {any} settlement
 */
function whoRunsLines(dm, settlement) {
  const shown = whoRunsShownOf(dm ?? null, settlement);
  if (!shown) return null;
  const housed = (/** @type {any} */ face, place = '') => {
    const held = String(face?.name || '').toLowerCase(); const title = String(face?.title || '');
    return `${face?.name || ''}${title && !held.includes(title.toLowerCase()) ? `, ${title}` : ''}${place ? `, ${place}` : ''}${face?.house ? ` (${institutionHouseLabelShownIn(face.house, settlement)})` : ''}`;
  };
  const headed = (/** @type {string} */ power, /** @type {string} */ strength) => `${power}${strength ? ` · ${strength}` : ''}`;
  return md(
    '', `## Who really runs this ${esc(shown.tierNoun)}`, '', `*${CLERKS_INFERENCE}*`,
    '', `**${WHO_RUNS_HEADS.hall}**`, '', bullet(`${shown.hall.label}. ${shown.hall.line}`),
    shown.answers.length ? md('', `**${WHO_RUNS_HEADS.answers}**`, '', shown.answers.map((g) => md(
      `- ${esc(headed(g.guild, g.strength))}`,
      g.handled.map((h) => md(
        h.through ? `  - ${esc(`through ${housed(h.through)}`)}` : null,
        h.agents.map((a) => `${h.through ? '    ' : '  '}- ${esc(`${housed(a, a.place)}${agentWords(a)}`)}`)))))) : null,
    shown.fronts.length ? md('', `**${WHO_RUNS_HEADS.fronts}**`, '', shown.fronts.map((f) =>
      bullet(`${institutionHouseLabelShownIn(f.house, settlement)} · ${f.name} · fronts for ${powerNameWithArticle(f.guild)}`))) : null,
    shown.serves.length ? md('', `**${WHO_RUNS_HEADS.serves}**`, '', shown.serves.map((s) => md(
      `- ${esc(headed(s.powerName, s.strength))}`, s.lines.map((line) => `  - ${esc(line)}`)))) : null,
  );
}

/** Every rumour of the town, and beside it what is so, as the maker's page and the book tell it (row 1588). @param {any} settlement */
function rumoursPage(settlement) {
  return townRumorWordsOf(settlement).map(r => md(
    `- **${esc(r.telling)}** ${esc(r.heard)}`,
    `  - **${OFF_THE_RECORD}:** ${esc(fullStop(r.kind))} ${esc(r.so)} *(${esc(`${r.card.tab}: ${r.card.name}`)})*`,
  )).join('\n') || null;
}

import { foundationNotesOf, foundationRowsShown, FOUNDATIONS_COPY } from '../domain/display/foundationRowsShown.js'; // row 1501
import { strategicValuePrinted } from '../domain/display/strategicValuePrinted.js'; // row 1529
import { curlyMarks } from '../domain/display/curlyMarks.js'; // row 1462
import { thorpePrinted } from '../domain/display/thorpePrinted.js'; // row 1463
import { tokenizeProse } from '../lib/entityRefTokenizer.js'; // row 1456
import { criminalHouseNameShown } from '../domain/display/criminalHouseNameShown.js'; // row 1452
import { arrivalPassage, narratedPassage } from './heldPassages.js'; // rows 1458, 1488
import { keepAsTyped, townPrinted } from '../domain/display/townPrinted.js'; // rows 472, 480: the pages' last step
import { influenceGroups } from '../domain/people/cardPowers.js'; // the book's groups of people
import { chainsOnPage } from '../domain/display/chainsOnPage.js'; // E5: the chains a page prints
import { isMakersWords } from '../domain/display/makersWords.js'; // the maker's own lines
