/**
 * nameListColumns.walker.test.js — THE NAME-LIST CENSUS (owner order 2026-09-19).
 *
 * ── THE ORDER ────────────────────────────────────────────────────────────────
 * The owner, on the Power tab's "Institutions behind this power (25)": "could we
 * also have sections like these be in two or three columns to conserve space?".
 * "Sections like these" is the class, not the one list — twenty-five SHORT rows,
 * each a name, each taking a full-width line.
 *
 * ── WHY A WALKER RATHER THAN FOUR EDITS ──────────────────────────────────────
 * The cure for one list is an import. The cure for the CLASS is a rule about
 * which lists take columns and which do not, written down where the next list to
 * arrive has to answer it. Without that, the fifth list ships single-column and
 * nobody finds out, because nothing on the page looks broken — it just reads
 * long, which is exactly the defect the owner had to report by eye.
 *
 * ⛔ SO THE CENSUS IS TOTAL AND THE RULING IS WRITTEN. Every list site the scan
 * below finds must carry a verdict in `RULED`, and a verdict of `columns` must
 * actually render through `primitives/NameColumns.jsx`. A NEW list reds here and
 * takes a ruling; a ruling whose site is gone reds too, so the table cannot rot
 * into a list of things that used to be true.
 *
 * ── WHAT THE SCAN CAN AND CANNOT SEE, SAID PLAINLY ───────────────────────────
 * "Six or more SHORT rows" is half a runtime fact: how MANY rows a list has is a
 * property of the settlement, and nothing static can know it. So the scan does
 * not claim to. It finds the mechanical signature of a one-row-per-line list of
 * short rows — a `.map(` rendering JSX, whose row body carries no prose marker
 * and no bar, and which is not inside a wrapping chip row — and it makes every
 * such site take a verdict. The COUNT question is answered at RUNTIME by the
 * primitive itself, whose own floor (`min`, `MIN_ROWS_PER_COLUMN`) renders a
 * short list single-column. The two halves are not redundant: this one sees
 * every site including the ones no fixture reaches; the primitive sees the
 * length this settlement actually has.
 *
 * KNOWN EDGES (line-scan heuristics, accepted and named):
 *   - A `.map(` that renders NO JSX (it builds a string, or calls a plain
 *     function that returns the row) is out of the walk: there is no row body to
 *     judge. `MarketPricesSection`'s `moved.map(q => Movement(q, mobile))` is the
 *     one such site in the tree today, and its rows carry a price phrase, which
 *     is prose under the rule below.
 *   - The chip test reads the 300 characters BEFORE the site for `flexWrap`,
 *     because the wrapping is declared on the PARENT. A chip row whose container
 *     is declared further away than that reads as a candidate and takes an
 *     `inline-run` verdict instead of being skipped — one extra row, never a
 *     miss.
 *   - `src/components/dossier/**` is OUT of the scan and it is a ruling: that
 *     tree is the workbench, the tab strips, the pending-changes bar and the
 *     cascade preview — the chrome AROUND a dossier tab rather than the read
 *     inside one. Its lists are controls and receipts, not rosters.
 *
 * @enforced-by this test
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

/** The one tree this census governs — the dossier's tab content (see the edges above). */
const CENSUS_TREE = 'src/components/new/tabs';

/** The shared primitive a `columns` verdict must go through. */
const PRIMITIVE = 'NameColumns';

/**
 * ⛔ THE CLOSED VERDICT VOCABULARY. A site takes exactly one of these, and the
 * words are the rule rather than labels for it:
 *
 *   columns     — a list of short rows: it renders through NameColumns.
 *   prose       — a row carries a SENTENCE. The owner's rule is explicit that a
 *                 prose row stays single-column: a paragraph in a 240px column is
 *                 a worse read than a long page.
 *   card        — the row is a CARD or a disclosure with its own detail beneath
 *                 it. Columns would put an expansion body inside a column and the
 *                 card's own internal layout into a third of its width.
 *   inline-run  — the "rows" are not rows: they run inline, separated by a glyph
 *                 or a middot, inside one line. There is nothing to column.
 *   short       — the list is bounded below the column floor by construction, so
 *                 the primitive would render one column anyway and the import
 *                 would be a promise the page never keeps.
 */
const VERDICTS = Object.freeze(['columns', 'prose', 'card', 'inline-run', 'short']);

/** A verdict has to argue; this is the floor that stops a word buying a ruling. */
const REASON_FLOOR = 24;

/**
 * ⭐ THE CENSUS. Every list site in the tree, keyed `<file> :: <subject>`, with
 * its verdict and the reason for it.
 *
 * KEYED BY SUBJECT AND NOT BY LINE, deliberately: a line number churns under
 * every unrelated edit above it, which would make this a nuisance gate rather
 * than a ruling. Two sites in one file over the SAME subject (a list rendered
 * twice, e.g. the roaming and settled halves of one roster) share one row,
 * because they are one shape and take one verdict.
 * @type {Readonly<Record<string, string>>}
 */
const RULED = Object.freeze({
  // ── THE COLUMNED HALF (owner order 2026-09-19) ─────────────────────────────
  'src/components/new/tabs/power/PowerStrata.jsx :: group.edges':
    'columns — THE ORDER\'S OWN LIST: the institutions behind a power, one name per row, '
    + 'under a basis caption said once for the whole group. Twenty-five of them on a real town.',
  'src/components/new/tabs/power/PowerSays.jsx :: rows':
    'prose - what a power says, a label and a sentence or two; one column to the paper\'s edge, by the owner\'s order of 2026-12-25.',
  'src/components/new/tabs/PowerTab.jsx :: g.edges':
    'card - the web\'s ties of one kind, each an entry; the same expression hands the institutions behind a power to the '
    + 'kit\'s Roll, which lays its own three, two or one columns by width under a basis caption said once (the switch, T-19).',
  'src/components/new/tabs/PowerTab.jsx :: houses': // 81215189b0 (R129): the houses that hold back from a power a crisis lifts
    'inline-run - the houses with one reason run inline before the reason itself, a short run of names in one sentence.',
  'src/components/new/tabs/PointPeopleLine.jsx :: line.sides': // who stands for each power in a conflict (2026-12-25)
    'inline-run - at most two people, one for each power of a conflict, run inline in one sentence, a comma between them.',
  'src/components/new/tabs/PowerTab.jsx :: ranked':
    'prose - a power\'s first three members, each a link inside its members line (the switch, T-19).',
  'src/components/new/tabs/PowerTab.jsx :: rungs':
    'card - the ladder\'s rungs of one power, the kit\'s Schedule of rank, name and measure (the switch, T-19).',
  'src/components/new/tabs/PowerTab.jsx :: segments':
    'prose - the words of one desk paragraph, each mention a link inside the sentence (RegisterMentions; the switch, T-19).',
  'src/components/new/tabs/SubstrateTab.jsx :: rows':
    'columns — the sixteen settlement foundations, each a label and one band word. A glance '
    + 'table, not a passage; the band still sits at the right edge of its own column.',
  'src/components/new/tabs/systemsLook.jsx :: segments':
    'inline-run (a desk paragraph\'s words and the names linked inside it run inline as one sentence: the '
    + 'Systems tabs\' MentionText in the look\'s link form, LOOK SYSTEMS 1).',
  'src/components/new/tabs/MagicTab.jsx :: FACET_ORDER':
    'columns — the six envelope facets, each a label and one typed word. At six rows the '
    + 'primitive\'s own floor gives two columns and never three.',
  'src/components/new/tabs/FaithTab.jsx :: rows':
    'columns — the divine-influence channels, each a channel word and two band words. The '
    + 'pantheon moves up to nine of them; below six the primitive renders one column.',

  // ── PROSE ROWS: THEY STAY SINGLE-COLUMN (the owner\'s rule) ─────────────────
  'src/components/new/tabs/DMCompassTab.jsx :: hooks':
    'prose — a BulletRow holding a whole adventure hook, set in a serif reading face.',
  'src/components/new/tabs/DMCompassTab.jsx :: redFlags':
    'prose — a BulletRow holding the red flag as a sentence, same row component as the hooks.',
  'src/components/new/tabs/DMCompassTab.jsx :: markers':
    'prose — a BulletRow holding a concrete scene detail to read aloud at the table.',
  'src/components/new/tabs/WarTab.jsx :: beliefs':
    'prose — what this town believes of one neighbour, as a clause with two band words and a '
    + 'heard-how-long-ago tail.',
  'src/components/new/tabs/WarTab.jsx :: doc.successionLines':
    'prose — the treaty\'s open-question line, a full sentence inside the document card.',
  'src/components/new/tabs/ServicesTab.jsx :: segments':
    'prose — the words of one desk paragraph, each mention a link inside the sentence (BillMentions).',

  // ── CARDS AND DISCLOSURES: THE ROW HAS ITS OWN INSIDE ──────────────────────
  // LISTS 2, Part 11: the five groups of arms are one list, A to Z by label; walls, mercForces, charterForces and magicDef are its members.
  'src/components/new/tabs/DefenseTab.jsx :: forceGroups':
    'card — the five groups of arms, each a label over its own ForceCards.',
  'src/components/new/tabs/DefenseTab.jsx :: members':
    'card — a ForceCard: a fortification, a force, a company or an arcane defence with its own figures, terms and condition beneath the name.',
  // TABS SWITCH A 1 (2026-12-14, T-19): the People tab rebuilt in the kit took this path; its list sites, each by what it is
  'src/components/new/tabs/NPCsTab.jsx :: groups':
    'card - a whole power\'s roster under its group label and count (its first-rank faces; PEOPLE-5A re-keyed the subject), not a row.',
  'src/components/new/tabs/NPCsTab.jsx :: shown':
    'card - a group\'s people, each a person\'s card (the kit\'s small fold with its own inside), as the old group\'s cards were.',
  'src/components/new/tabs/NPCsTab.jsx :: c.publicTraits':
    'card - the run-in lines inside one person\'s opened card, each a label and its value; the card is the row, not each line.',
  'src/components/new/tabs/NPCsTab.jsx :: c.wants':
    'inline-run - a person\'s wants run on one "Wants:" line, joined by " · ".',
  'src/components/new/tabs/NPCsTab.jsx :: segments':
    'inline-run - the pieces of one sentence, split where a name is a link, printed back on one line.',
  'src/components/new/tabs/RelationshipsTab.jsx :: neighbours':
    'card — a NeighbourLinkCard is a whole neighbour standing with its own fold (cause, status, '
    + 'tensions, connections); the desk line that rode beside it glances since 2026-10-30.',
  'src/components/new/tabs/RelationshipsTab.jsx :: filteredRels':
    'card — an NPCRelCard2 carries the tie and its description.',
  'src/components/new/tabs/RelationshipsTab.jsx :: conflicts':
    'card — a ConflictCard: parties, issue, stakes and hooks under one head.',
  'src/components/new/tabs/RelationshipsTab.jsx :: REL_TYPES':
    'inline-run — the type filter\'s verbs run inline in one line (LOOK WORLD A 3: the list moved to relationshipsView.js).',
  'src/components/new/tabs/RumorsTab.jsx :: rumors':
    'card — a RumorCard carries the rumour, its provenance chain and its truth state.',
  'src/components/new/tabs/RumorsTab.jsx :: rows': // 2026-12-25: a lifted rumour is a card of its own (LiftedRumorCard), drawn by the page and by the search
    'card - the rumours a maker lifted, each its telling with where it is heard beneath it.',
  'src/components/new/tabs/RumorsTab.jsx :: words':
    'card — a TownRumorCard carries one of the town\'s own rumors, where it is heard and the maker\'s fold.',
  'src/components/new/tabs/TraditionsTab.jsx :: traditions':
    'card — a TraditionRow: the motif, the window it is kept in, its owner and its last outcome.',
  // UnaffiliatesSection.jsx's two rows LEFT (2026-12-22): the roaming and the settled are one list A to Z there, each row still an
  // UnaffiliateCard (a card), which the scan no longer takes for a list of short rows.
  // BUILD-W2-SEARCH U2 (2026-10-30): the dossier search mounts each object through its own
  // renderer, so these rows were extracted into named components. The rows did not change; the
  // scan can no longer read the inline body it used to skip, so each takes its verdict here.
  'src/components/new/tabs/HistoryTab.jsx :: currentTensions':
    'card — a TensionRow: the tension kind, its severities, the description and its factions.',
  'src/components/new/tabs/HistoryTab.jsx :: sortedEvents':
    'card — a HistoryEventCard: name, type, description and age, with a lasting-effects fold.',
  'src/components/new/tabs/ServicesTab.jsx :: b.catOrder':
    'card — a category fold: its head, then the service entries of that category inside it (the switch, T-19).',
  // THE FAITH TAB IN THE KIT'S DEVICES (LOOK WORLD B 1, 2026-12-15): the desk's linked names.
  'src/components/new/tabs/WarFaithDesk.jsx :: segments':
    'inline-run of the linked names of one desk paragraph, inside that paragraph.',
  // THE HISTORY TAB IN THE KIT'S DEVICES (LOOK WORLD A 1, 2026-12-14): three sites its look's forms add.
  'src/components/new/tabs/HistoryTab.jsx :: segments':
    'inline-run of the linked names of one sentence, inside that sentence.',
  'src/components/new/tabs/HistoryTab.jsx :: strip.points':
    'inline-run of the strip\'s ages, each a tick on one ruled line.',
  'src/components/new/tabs/HistoryTab.jsx :: t.factions':
    'inline-run of a tension\'s parties, one comma line.',
  // THE OVERVIEW IN THE NEW LOOK (LOOK SUMMARY 1, 2026-12-14): the tensions are the kit's entries, and the woven
  // paragraphs' words run with their links in one line.
  'src/components/new/tabs/OverviewTab.jsx :: segments':
    'inline-run (one woven paragraph): its words and its entity links run inline (OverviewMentions, as MentionText).',
  // THE SIDES OF A TENSION DRAWN AS LINKS (RUN 25, 2026-12-23), as the History tab draws them
  'src/components/new/tabs/OverviewTab.jsx :: t.factions':
    'inline-run of a tension\'s parties, one line under the tension.',
  // THE CHRONICLE IN THE KIT'S DEVICES (LOOK NOTES B 1, 2026-12-15): two sites its look's forms add.
  'src/components/new/tabs/ChronicleTab.jsx :: entries':
    'card (a ChronicleRow): the day, the title, the source word, the summary and the address lines beneath.',
  'src/components/new/tabs/ChronicleTab.jsx :: chain':
    'inline-run of the subject\'s address chain, its linked levels on one comma line.',
  'src/components/new/tabs/PlotHooksTab.jsx :: groups':
    'card — a source-page section: the page caption and the hook cards that grow from it.',
  // THE TRIM (the owner, 2026-11-01, ODQ §934.103): the per-hook `hooks` site became the
  // per-source `sourceGroups` site — a source's name once over all of its hook sentences.
  'src/components/new/tabs/PlotHooksTab.jsx :: sourceGroups':
    'card — a PlotHookCard or a PlotHookSourceCard: the source name once, then its hook sentences.',
  // PLOT HOOKS IN THE NEW LOOK (LOOK SUMMARY 2, 2026-12-15): a hook's words run with their links in one line.
  'src/components/new/tabs/PlotHooksTab.jsx :: segments':
    'inline-run (one hook sentence or source name): its words and its entity links run inline (HookMentions, as MentionText).',
  // TABS SWITCH A 2 (2026-12-14, T-19): the Resources tab rebuilt in the kit took this path; its list sites, each by what it is
  'src/components/new/tabs/ResourcesTab.jsx :: groups.unexploited':
    'card - a worked-resource entry (the kit\'s entry): the resource, its grade and value, the chain flow and what it needs.',
  'src/components/new/tabs/ResourcesTab.jsx :: groups.partial':
    'card - a worked-resource entry, the partial variant of the same entry.',
  'src/components/new/tabs/ResourcesTab.jsx :: groups.full':
    'card - a worked-resource entry, the fully-worked variant of the same entry.',
  'src/components/new/tabs/ResourcesTab.jsx :: groups.failed':
    'card - a worked-resource entry, the variant for the food a famine failed: the resource alone (TAIL-DISPLAY-CIVIC-3 V2).',
  'src/components/new/tabs/ResourcesTab.jsx :: gapLines':
    'prose - each row is one gap\'s sentence in the house voice, an entry with no name.',
  'src/components/new/tabs/ResourcesTab.jsx :: shown': // RE-KEYED, sheet 6 row 623; again 2026-12-22 (`steps` less the empty ones)
    'inline-run - the chain\'s steps run inline with arrows, the goods of a step with commas, as one flow.',
  'src/components/new/tabs/ResourcesTab.jsx :: segments':
    'inline-run - the pieces of one sentence, split where a name is a link, printed back on one line.',
  // THE DM VIEW (ALLEGIANCE-CAR3, 2026-11-08; the allegiance design §9), the Power tab's DM panel:
  'src/components/new/tabs/WhoRunsThisTownPanel.jsx :: view.answers':
    'card — a criminal power or house with its boss line and its handlers nested beneath.',
  'src/components/new/tabs/WhoRunsThisTownPanel.jsx :: g.handlers':
    'card — a handler with its agents nested beneath.',
  'src/components/new/tabs/WhoRunsThisTownPanel.jsx :: h.agents':
    'prose — the row carries the agent, its title, its house, what it brings and the tie in words.',
  'src/components/new/tabs/WhoRunsThisTownPanel.jsx :: view.fronts':
    'prose — the row carries the house, its face, the guild it fronts for and its handler.',
  'src/components/new/tabs/power/PowerStrata.jsx :: ranked':
    'inline-run — a power\'s first, second and third run inline after its member count on one line (PEOPLE-5A).',
  'src/components/new/tabs/power/PowerStrata.jsx :: roster':
    'card — a FactionRow: the faction with its archetype and share, its member count beneath and a fold.',
  // THE CRISIS TAB (docs/DESIGN_CRISIS_TAB.md, the owner 2026-11-03) and X-46 car 3's fabric group,
  // both arrivals of the rung-1 window, ruled at LANDING-7 (lane F, 2026-11-06).
  'src/components/new/tabs/CrisisTab.jsx :: sections':
    'card — a CrisisSection is a whole crisis: its event line, cast, stakes, levers, what is seen first and the escalation.',

  // THE INSTITUTIONS TAB'S SWITCH (TABS SWITCH D 2, signed by the twentieth chair, 2026-12-15): the rebuilt roll's
  // three sites; the old stack's `houses` and `fabric` rows left with the code they named.
  'src/components/new/tabs/InstitutionsTab.jsx :: said': // RE-KEYED from `backs` 2026-12-22 (row 529: "Chosen by you" at its end)
    'inline-run - the powers a house backs run inline after its "Backs" label on one line, a short run of names, then the mark of the maker\'s own choice.',
  'src/components/new/tabs/InstitutionsTab.jsx :: services':
    'inline-run - a house\'s services run inline after its "Services" label on one line, a short run of names.',
  'src/components/new/tabs/InstitutionsTab.jsx :: segments':
    'inline-run - a description\'s own words and its links set in one line of prose, not a list a reader scans down.',
  // TOWN PAGES 6, (PC) (the twenty-third chair's ruling of 17:05 UTC on 2026-12-19; signed by the twenty-third chair at 18:45 UTC
  // on 2026-12-19 (TC-17)): the people the maker gives a house, after its face on the connection row
  'src/components/new/tabs/InstitutionsTab.jsx :: others':
    'inline-run - the people after a house\'s face run inline on its "Connections:" row, a short run of names.',
  // ── NOT ROWS, OR TOO FEW TO BE ─────────────────────────────────────────────
  'src/components/new/tabs/ResourcesTab.jsx :: chain.finalProducts':
    'inline-run — the chain\'s final products run inline with arrow separators, as one flow.',
  'src/components/new/tabs/CrisisTab.jsx :: roster':
    'inline-run — the rows are the <option>s of the cast editor\'s two <select>s: each control is one line '
    + 'on the page and the browser draws its list, so there is nothing to column.',
  // TABS SWITCH C 4 (2026-12-15, T-19): the Economics tab rebuilt in the kit took this path; its list sites, each by what it is
  'src/components/new/tabs/EconomicsTab.jsx :: f.filters':
    'inline-run - the flows\' filter words, each a pressable word, run inline in one line under the head.',
  'src/components/new/tabs/EconomicsTab.jsx :: segments':
    'inline-run - the pieces of one sentence, split where a name is a link, printed back on one line.',
  'src/components/new/tabs/EconomicsTab.jsx :: nodes':
    'inline-run - a custom chain\'s steps run inline with arrow separators, as one flow.',
  'src/components/new/tabs/EconomicsTab.jsx :: v.food.rows':
    'short - the food account\'s rows (production, imported, provision, need, short): at most five by construction.',
  'src/components/new/tabs/EconomicsTab.jsx :: v.shownLocal':
    'card - the goods produced locally, each a short name; the expression hands them to the kit\'s Roll, which lays its own '
    + 'three, two or one columns by width under its label said once (the switch, T-19; signed, T-44 point 4 (d) (E)).',
  'src/components/new/tabs/CrisisTab.jsx :: CRISIS_ROLES':
    'inline-run (LOOK SUMMARY 3): the rows are the <option>s of the cast editor\'s role <select>; the control is one '
    + 'line on the page and the browser draws its list, so there is nothing to column.',
});

// ── the walk ─────────────────────────────────────────────────────────────────

/** Every `.jsx` under `dir`, tests excluded. */
function walkJsx(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walkJsx(p, out);
    else if (/\.jsx$/.test(entry) && !/\.test\./.test(entry)) out.push(p);
  }
  return out;
}

/** A row body carrying a SENTENCE — the markers this estate writes prose with. */
const PROSE = /<p[\s>]|ProseBlock|proseFontSize|truncateAtWord|<DeskLines|\.desc\b|\.note\b|\.summary\b|\.reason\b|\.description\b|narrative/;
/** A row body carrying a BAR or a proportional track. */
const BAR = /width:\s*`\$\{|height:\s*\d+,\s*background|flex:\s*Math\.max/;
/** The wrapping chip row: declared on the container, so it is looked for before the site too. */
const CHIP = /flexWrap/;
/** How far back the chip test reads for that container declaration. */
const CHIP_LOOKBACK = 300;
/** A row body that is exactly one component element and nothing else. */
const DELEGATE = /^\(?[^<]*<([A-Z][A-Za-z0-9]*)[\s/][^<]*\/>\s*\)?\s*\)$/s;

/**
 * A LIST DRAWN IN ORDER IS THE SAME LIST (LISTS 2; the owner, 02:25 UTC on 2026-12-22): `{orderByName(rows, ...).map(` is a site over
 * `rows`, as `{rows.map(` was. Each call of an order helper is read as its first argument, the rest blanked in place, so every
 * line and offset stands and no list leaves the census by being sorted where it is drawn.
 * @param {string} src @returns {string}
 */
function inRecordOrder(src) {
  const blank = (/** @type {string} */ t) => t.replace(/[^\n]/g, ' ');
  let out = src;
  for (const call of [...src.matchAll(/\{(?=\s*(?:orderByName|orderByGroup|byKindThenName|conflictsWorstFirst)\()/g)].map((m) => m.index)) {
    for (;;) {
      const m = /^\{\s*(orderByName|orderByGroup|byKindThenName|conflictsWorstFirst)\(/.exec(out.slice(call));
      if (!m) break;
      const open = call + m[0].length;
      let depth = 1; let at = open; let comma = -1;
      for (; at < out.length && depth > 0; at++) {
        if ('([{'.includes(out[at])) depth++;
        else if (')]}'.includes(out[at])) depth--;
        else if (out[at] === ',' && depth === 1 && comma < 0) comma = at;
      }
      const end = comma < 0 ? at - 1 : comma;
      const tail = /^\s*\.flatMap\(\(g\) ?=> ?g\.members\)/.exec(out.slice(at));
      const stop = at + (tail ? tail[0].length : 0);
      out = `${out.slice(0, call)}${blank(m[0].slice(0, -1)).replace(/^ /, '{')} ${out.slice(open, end)}${blank(out.slice(end, stop))}${out.slice(stop)}`;
    }
  }
  return out;
}

/** Whether a matched head (`{rows.slice(0, 3).map(`) closes every bracket it opens but the last, and no other. @param {string} head */
function wholeCall(head) {
  let depth = 0;
  for (const ch of head) {
    if (ch === '(') depth += 1;
    else if (ch === ')') { depth -= 1; if (depth < 0) return false; }
  }
  return depth === 1;
}

/**
 * Every list site in one source, judged. A site is `{subject, line, delegate}`;
 * anything the rules above exclude never becomes one.
 * @param {string} src @param {string} rel
 * @returns {{rel: string, subject: string, line: number, delegate: string|null}[]}
 */
export function listSitesOf(src, rel) {
  const out = [];
  const pattern = /\{\s*(?:\(\s*)?([A-Za-z_$][\w$.?[\]'"]*)\s*(?:\|\|\s*\[\])?\s*\)?\s*(?:\.(?:filter|slice|sort)\([^]*?\))?\.map\s*\(/g;
  for (let m = pattern.exec(src); m; m = pattern.exec(src)) {
    // a `.slice(` whose own bracket closed before the `.map(` is no list: read on from it, so the lists after it are seen
    if (!wholeCall(m[0])) { pattern.lastIndex = m.index + 1; continue; }
    const open = m.index + m[0].length - 1;
    let depth = 0;
    let i = open;
    for (; i < src.length; i += 1) {
      if (src[i] === '(') depth += 1;
      else if (src[i] === ')') { depth -= 1; if (depth === 0) break; }
    }
    const body = src.slice(open, i + 1);
    const after = src.slice(i + 1, i + 12);
    const before = src.slice(Math.max(0, m.index - CHIP_LOOKBACK), m.index);
    if (/^\s*\.join\s*\(/.test(after)) continue;          // a string, not rows
    if (!body.includes('<')) continue;                    // no JSX row to judge
    if (CHIP.test(before) || CHIP.test(body)) continue;   // a wrapping chip row
    if (PROSE.test(body) || BAR.test(body)) continue;     // a passage, or a track
    const delegated = DELEGATE.exec(body);
    out.push({
      rel,
      subject: m[1],
      line: src.slice(0, m.index).split('\n').length,
      delegate: delegated ? delegated[1] : null,
    });
  }
  return out;
}

const FILES = walkJsx(join(ROOT, CENSUS_TREE))
  .sort()
  .map((abs) => ({ rel: relative(ROOT, abs).replace(/\\/g, '/'), src: inRecordOrder(readFileSync(abs, 'utf8')) }));

const SITES = FILES.flatMap((f) => listSitesOf(f.src, f.rel));
const keyOf = (site) => `${site.rel} :: ${site.subject}`;
const SCANNED = [...new Set(SITES.map(keyOf))].sort();

/** The keys this census says must render through the primitive. */
const COLUMNED = Object.keys(RULED).filter((k) => RULED[k].startsWith('columns')).sort();

/**
 * Does `src` render `site` inside a `<NameColumns …> … </NameColumns>` span?
 * A plain span test rather than a parse: the primitive has one closing tag per
 * opening one and the sites are nested no deeper than one list.
 * @param {string} src @param {number} at the site's character offset
 * @returns {boolean}
 */
function insideColumns(src, at) {
  for (const open of src.matchAll(new RegExp(`<${PRIMITIVE}(?=[\\s>])`, 'g'))) {
    const close = src.indexOf(`</${PRIMITIVE}>`, open.index);
    if (close !== -1 && at > open.index && at < close) return true;
  }
  return false;
}

describe('THE NAME-LIST CENSUS — every dossier list of short rows is ruled on', () => {
  test('the walk is live: it read the tree and found list sites to judge', () => {
    // ⛔ ANTI-VACUITY. A moved tree or a pattern that stopped matching produces an
    // empty walk, and the totality arm below then passes on nothing. The floors are
    // the measurement at landing and they TIGHTEN toward reality; they are never
    // lowered to admit a change. Measured by executing this walk against this tree
    // on 2026-09-19: 27 files, 30 distinct sites, 4 of them ruled `columns`.
    // 30 -> 28 (BUILD LANE S, 2026-10-30): NOT a pattern change. The chair CUT the Services
    // tab's Category Status grid (RS-15, RS-17), and its two list sites (`catOrder` tiles,
    // `missing` tiles) went with it; their rulings are deleted above.
    // ⚠ MOVED BY RULING, NOT TO ADMIT A CHANGE (BUILD-T3, 2026-10-30): the consolidation
    // chair also CUT whole list blocks (N8 the NPCs tab's tie fold; F3 the Faith tab's niche rows, now
    // FaithSection's one creed list), three more sites. Re-measured at the merge of S and T3: 25.
    expect(FILES.length, 'the census tree is empty — has src/components/new/tabs moved?')
      .toBeGreaterThanOrEqual(27);
    // ⚠ 30 -> 29 (2026-10-30, UX consolidation U3), ACCEPTED BY THE CHAIR (ruling 2026-10-30,
    // item 5): a SURFACE REMOVED BY RULING, NOT A DEFECT ADMITTED. RULINGS-T2 T2-14 moved the
    // generation receipt off ViabilityTab to src/components/settlement/VersionsTab.jsx, outside
    // this census tree, so its failing-checks list left the walk and its RULED row was deleted
    // with it. The walk itself is unchanged; the floor still tightens toward reality and is
    // never lowered to let a broken scan through.
    expect(SCANNED.length, 'the walk judged almost no list sites — the `.map(` shape it looks for has changed')
      // and one more by BUILD-T2 (T2-14/T2-19, the Power tab's receipt list and conflicts): 25 -> 24 at the merge.
      .toBeGreaterThanOrEqual(24);
    expect(COLUMNED.length, 'no site is ruled `columns` — the registry half has emptied')
      .toBeGreaterThanOrEqual(4);
  });

  test('a list drawn in order keeps its name in the census', () => {
    const one = '{orderByName(rows, (r) => name(r, 1)).map((r) =>';
    expect(inRecordOrder(one)).toHaveLength(one.length);
    expect(inRecordOrder(one).replace(/\s+/g, ' ')).toBe('{ rows .map((r) =>');
    expect(inRecordOrder('{orderByGroup(orderByName(a.b, f), { nameOf, groupOf }).flatMap((g) => g.members).map((r) =>').replace(/\s+/g, ' ')).toBe('{ a.b .map((r) =>');
  });

  test('TOTALITY: every list site the scan finds carries a written verdict', () => {
    const unruled = SCANNED.filter((key) => !(key in RULED));
    expect(
      unruled,
      '\nA dossier list site has no ruling. Decide what its rows ARE and add a row to RULED:\n'
      + `  columns    — short rows (a name, or a name and one band word): render it through ${PRIMITIVE}\n`
      + '  prose      — the row carries a sentence: it stays single-column (the owner\'s rule)\n'
      + '  card       — the row is a card or a disclosure with its own inside\n'
      + '  inline-run — the "rows" run inline in one line\n'
      + '  short      — the list is bounded below the column floor by construction\n'
      + `${unruled.join('\n')}\n`,
    ).toEqual([]);
  });

  test('no stale rulings: every RULED key is a site the scan still finds', () => {
    const scanned = new Set(SCANNED);
    const stale = Object.keys(RULED).filter((key) => !scanned.has(key)).sort();
    expect(
      stale,
      '\nA ruling names a list site that no longer exists (renamed subject, deleted list, or a '
      + 'row that grew a sentence and left the scan). Delete the row rather than leaving slack '
      + 'for the next arrival:\n'
      + `${stale.join('\n')}\n`,
    ).toEqual([]);
  });

  test('every verdict is one of the five words, with a reason that argues', () => {
    const bad = [];
    for (const [key, ruling] of Object.entries(RULED)) {
      const verdict = ruling.split(' ')[0];
      if (!VERDICTS.includes(verdict)) { bad.push(`${key}: "${verdict}" is not a verdict`); continue; }
      const reason = ruling.slice(verdict.length).replace(/^\s*[—-]\s*/, '');
      if (reason.length < REASON_FLOOR) bad.push(`${key}: a ${reason.length}-character reason buys nothing`);
    }
    expect(bad, `\n${bad.join('\n')}\n`).toEqual([]);
  });

  test(`every 'columns' ruling really renders through ${PRIMITIVE}`, () => {
    // ⛔ THE HALF THAT MAKES THE CENSUS A CURE RATHER THAN A LIST. A row may say
    // `columns` and the file may render exactly what it rendered before; this is
    // what refuses that. Both halves are checked — the import AND the enclosing
    // element — because an import alone is a promise and an element without the
    // import would not compile.
    const bad = [];
    for (const key of COLUMNED) {
      const [rel, subject] = key.split(' :: ');
      const file = FILES.find((f) => f.rel === rel);
      if (!file) { bad.push(`${key}: the file does not exist`); continue; }
      if (!new RegExp(`import\\s+${PRIMITIVE}\\s+from`).test(file.src)) {
        bad.push(`${key}: ${rel} does not import ${PRIMITIVE}`);
        continue;
      }
      const sites = listSitesOf(file.src, rel).filter((s) => s.subject === subject);
      for (const site of sites) {
        const at = file.src.split('\n').slice(0, site.line - 1).join('\n').length;
        const from = file.src.indexOf(`${subject}`, at);
        if (!insideColumns(file.src, from === -1 ? at : from)) {
          bad.push(`${key}: the site at ${rel}:${site.line} is not inside a <${PRIMITIVE}> element`);
        }
      }
    }
    expect(
      bad,
      `\nA site ruled 'columns' does not render through the shared primitive, so the ruling is a `
      + `promise the page does not keep:\n${bad.join('\n')}\n`,
    ).toEqual([]);
  });

  test('the detectors discriminate (executed controls)', () => {
    // ⛔ THREE OF THE ARMS ABOVE ASSERT AN EMPTY LIST, which is also what a scanner
    // that has stopped scanning produces. Each control is a source string this file
    // parses for real.
    const site = (src) => listSitesOf(src, 'control.jsx');

    expect(site('<div>{names.map((n) => <div key={n}>{n}</div>)}</div>').length,
      'a plain short-row list is no longer found').toBe(1);

    expect(site('<div>{names.map((n) => <p key={n}>{n.desc}</p>)}</div>'),
      'a prose row is reported as a short-row list').toEqual([]);

    expect(site('<div style={{flexWrap:\'wrap\'}}>{names.map((n) => <span key={n}>{n}</span>)}</div>'),
      'a wrapping chip row is reported as a short-row list').toEqual([]);

    expect(site('<div>{names.map((n) => n.label).join(\', \')}</div>'),
      'a joined string is reported as a list of rows').toEqual([]);

    expect(site('<div>{rows.map((r) => <div key={r.k} style={{width:`${r.pct}%`}}/>)}</div>'),
      'a bar track is reported as a short-row list').toEqual([]);

    const delegated = site('<div>{rows.map((r) => <ForceCard key={r.id} inst={r} />)}</div>');
    expect(delegated.length, 'a delegating row is no longer found').toBe(1);
    expect(delegated[0].delegate, 'the delegated component is no longer named').toBe('ForceCard');

    // And the `columns` arm's own detector: an element that encloses, and one that does not.
    const wrapped = `<NameColumns count={n}>{names.map((x) => <div key={x}>{x}</div>)}</NameColumns>`;
    expect(insideColumns(wrapped, wrapped.indexOf('names')), 'an enclosed site reads as outside').toBe(true);
    const bare = `<div>{names.map((x) => <div key={x}>{x}</div>)}</div><NameColumns></NameColumns>`;
    expect(insideColumns(bare, bare.indexOf('names')), 'a site outside the element reads as inside').toBe(false);
  });
});
