/**
 * lib/printedPages.js: THE PAGES "MAGIC" AND "TRADITIONS" FOR THE PRINT, composed as the maker's own pages show them
 * (2026-12-26). The site's two tabs read `components/new/tabs/magicView.js` and `traditionsView.js`; the printed dossier
 * may read nothing of src/components, so the page that asks for the PDF composes both here and hands them over as plain
 * words, as it does the quotes and the rumours. `src/pdf/sections/Magic.jsx` and `Traditions.jsx` draw them.
 *
 * THE OWNER'S VIEW, unless a reader's is asked for (the players' PDF, `playersPagesOf` at the end of this file, the one that asks).
 * What the site leaves out, the print leaves out; two things are the print's own: a rite with no keeper or no last outcome has no such line (the page sets a short dash), and the line
 * on a deity stands only in an export that may name one.
 *
 * The site's last step but one (`thorpePrinted`) is taken here, where the page takes it; the last (`townPrinted`) is the
 * document's own, in its Text. Reached late, with the export; never from src/pdf.
 * @enforced-by tests/lib/printedPages.test.jsx, tests/pdf/sheetReachesTheDocument.test.jsx
 */
import {
  FACET_LABEL, FACET_ORDER, LEANS_ON_CASTERS, dependenceNotesOf, facetValueOf, facetWordOf, facetsShownOf, magicOf, roleLinesOf,
} from '../components/new/tabs/magicView.js';
import { traditionRowOf, traditionsInOrder } from '../components/new/tabs/traditionsView.js';
import { descriptionSetOf, sameWindowPlan, shownTraditionsOf } from '../domain/traditions/shownTraditions.js';
import { describeTradition } from '../domain/traditions/traditionDescription.js';
import { traditionCardId } from '../domain/voices/cardIds.js';
import { thorpePrinted } from '../domain/display/thorpePrinted.js';
import { PRIVATE_KEY_RE, PUBLIC_TOPLEVEL_KEYS, recordWithRoleTitlesFollowed } from '../domain/display/publicSafe.js';
import { isVeiled, markVeiled, veilGroupingsOf, withVeilMarksOf } from '../domain/display/galleryVeil.js';
import { printRecordOf } from '../domain/display/printRecord.js';
import { publicProseOf } from '../domain/display/publicProse.js';
import { drawnAtMount } from '../domain/display/stateProse/dossierMounts.js';
import { tierNounFor, weaveBlock } from '../domain/display/stateProse/weaveBlock.js';
import { generalDeskLines } from '../components/new/generalDeskRead.js';
import { economyDeskRead } from '../components/new/economyDeskRead.js';
import { stressorsDeskRead } from '../components/new/stressorsDeskRead.js';
import { criminalStructureOf, overviewStressesOf } from '../components/new/deskHostArgs.js';
import { powerDeskRead, governanceAccountRead, beyondTheHead } from '../components/new/powerDeskRead.js';
import { isolationDeskRead } from '../components/new/viabilityDeskRead.js';
import { defenseDeskRead } from '../components/new/defenseDeskRead.js';
import { overviewIdentityOf } from '../components/new/overviewIdentity.js';
import { orderLineStandsBeside } from '../domain/display/stateProse/orderLineBeside.js';
import { blockListsCrime } from '../domain/display/defenseDisplay.js';
import { organizedShown } from '../domain/display/defenceWordsShown.js';
import { THREAT_ROW_KEY } from '../components/new/tabs/DefenseTab.jsx';
import { groupsOf, personOf } from '../components/new/tabs/peopleView.js';
import { chipDirection, directionWordOf, houseNameShownOf, kindLabelOf, kindWordOf, rosterShownOf, shareKnown, webShownOf } from '../components/new/tabs/powerView.js';
import { isNameOnlyCard, nameOnlyCardsOf, nameOnlyOf, openCardsOf } from '../domain/display/nameOnlyCard.js';
import { crisisNoteFor, derivePowerStrata, groupRelationships, powerDescShownOf, withoutShownSentences } from '../domain/dossier/powerStrata.js';
import { isVeiledPower } from '../domain/people/cardVeil.js';
import { ownNameOf } from '../domain/display/powerOwnName.js';
import { npcOnImportsOf } from '../domain/display/npcInteriorityRead.js';
import { churchLineShown, constraintShown, houseNameShownIn } from '../domain/display/churchLinesElsewhere.js';
import { readerChipOf } from '../components/new/tabs/power/PowerStrata.jsx';
import { tieLineShown } from '../domain/display/tieLineShown.js';
import { orderByName } from '../design/organic/lookOrder.js';

/**
 * @typedef {Object} PrintedMagic the page "Magic", in the site's order
 * @property {'none-recorded' | 'no-magic' | 'magic'} state
 * @property {string | null} line the page's one line where there is nothing else to say ('none-recorded', 'no-magic')
 * @property {Array<[string, string]>} standing "Magic in this settlement": label and word
 * @property {Array<[string, string]>} uses "Uses of magic": label and band
 * @property {{ row: string[] | null, line: string | null, notes: string[] } | null} reliance "Reliance on magic": the reading and what it is
 *   said of (the first is set bold), the line under it, a note for each chain
 * @property {string[]} deity "Deity and magic"
 */
/**
 * @typedef {Object} PrintedTradition one rite of the page "Traditions"
 * @property {string} name @property {string} word what it is kept with, the small word beside its name
 * @property {string | null} when its line of the calendar; none for a maker's own rite
 * @property {string} text its description; '' where none is composed
 * @property {string | null} card the key of its quote among the document's (`voiceQuotes`)
 * @property {string | null} keptBy @property {string | null} lastHeld @property {string | null} provenance
 * @property {boolean} own whether the maker wrote it
 */

/** Every word's first letter raised, as the page's style sheet raises it. @param {string} words */
const raised = (words) => words.replace(/(^|[\s(-])(\p{Ll})/gu, (_, before, letter) => before + letter.toUpperCase());

/**
 * @param {any} record the record that is printed @param {{ faithUnlocked?: boolean, reader?: boolean }} [options] whether this export may name a deity;
 *   `reader`, a reader's copy, read as the shared page reads it
 * @returns {PrintedMagic}
 */
export function printedMagicOf(record, { faithUnlocked = false, reader = false } = {}) {
  const bare = { standing: [], uses: [], reliance: null, deity: [] };
  const m = magicOf(record, { publicDossier: reader, playerView: reader });
  if (!m.posture.available) return { state: 'none-recorded', line: 'No magic recorded.', ...bare };
  const { posture, reliance, supply, relyFor, magicLine, magicFrozen, deity, magicCoupling } = /** @type {any} */ (m);
  if (!posture.magicExists) return { state: 'no-magic', line: String(posture.display ?? ''), ...bare };

  const read = reliance.shown && supply.statable;
  return {
    state: 'magic',
    line: null,
    standing: facetsShownOf(record, FACET_ORDER).map((key) => {
      const { word, capitalized } = facetWordOf(key, facetValueOf(record, posture, key));
      const said = String(word ?? '');
      return [FACET_LABEL[/** @type {keyof typeof FACET_LABEL} */ (key)], capitalized ? raised(said) : said];
    }),
    uses: roleLinesOf(record, posture).map(({ label, value }) => [label, value]),
    reliance: read || magicFrozen || magicLine ? {
      row: read ? [
        String(reliance.word), relyFor && `for ${relyFor.toLowerCase()}`,
        supply.supply && `supplied by ${thorpePrinted(supply.supplyInSentence || supply.supply)}`,
      ].filter(Boolean) : null,
      line: magicLine || (magicFrozen ? LEANS_ON_CASTERS : null),
      notes: magicFrozen ? dependenceNotesOf(record).map(({ label, note }) => `${label}: ${note}`) : [],
    } : null,
    deity: faithUnlocked ? magicCoupling.map((/** @type {string} */ line) => `${deity.name}: ${line}.`) : [],
  };
}

/**
 * The rites in the page's order: the live world's register where the town has one, else its founding rites with the maker's own.
 * @param {any} record the record that is printed
 * @param {{ customTraditions?: unknown, nameById?: Record<string, unknown> | null }} [options] the maker's library; the campaign's settlements by id
 * @returns {PrintedTradition[]}
 */
export function printedTraditionsOf(record, { customTraditions = null, nameById = null } = {}) {
  const { preview, recs } = shownTraditionsOf(record, customTraditions);
  const rows = traditionsInOrder(recs);
  const weeksAsOf = sameWindowPlan(rows);
  const set = descriptionSetOf(record, 'owner', customTraditions);
  return rows.map((/** @type {any} */ rec) => {
    const { owner, outcome, provenance, motifChip, when } = traditionRowOf(rec, preview, weeksAsOf.get(rec.id) ?? null, null, (id) => nameById?.[id]);
    const described = describeTradition(rec, record, { audience: 'owner', set });
    return {
      name: String(rec.name || 'An observance'),
      word: [motifChip, rec.suppressedBy ? 'set aside under an overlord' : ''].filter(Boolean).join(' · '),
      when,
      text: thorpePrinted(described ? described.text : ''),
      card: traditionCardId(rec, !preview),
      keptBy: !preview && (rec.ownerLabel || rec.ownerKey) ? thorpePrinted(String(owner)) : null,
      lastHeld: !preview && rec.lastOutcome ? String(outcome) : null,
      provenance: provenance || null,
      own: String(rec.id ?? '').startsWith('custom:'),
    };
  });
}

/** @typedef {{ kind: string, ties: Array<{ name: string, words: string }> }} PrintedTies the ties of one kind: the two powers, how the tie is going, and its line */

/**
 * "Ties between the powers", as the page Power lists them (PowerTab.jsx :: TheWeb): the kinds A to Z, in each the pairs A to Z.
 * @param {any} record the record that is printed @returns {PrintedTies[]}
 */
export function printedTiesOf(record) {
  const rows = record?.powerStructure?.factionRelationships;
  const groups = groupRelationships((Array.isArray(rows) ? rows : []).map((t) => (t && typeof t === 'object' ? { ...t, narrative: churchLineShown(tieLineShown(t.narrative), record) } : t)));
  return webShownOf(groups).map((/** @type {any} */ g) => ({
    kind: kindLabelOf(g.kind),
    ties: g.edges.map((/** @type {any} */ e) => {
      const going = chipDirection(e);
      return { name: `${e.pair[0]} and ${e.pair[1]}${going ? ` · ${directionWordOf(going)}` : ''}`, words: String(thorpePrinted(e.narrative || '')) };
    }),
  }));
}

/* ── FOR THE PLAYERS ──────────────────────────────────────────────────────────────────────────────────────────────── */

/** What is thrown where a record that is no reader's copy is handed to the players' PDF. Nothing has been drawn by then. */
export class NotAReadersCopyError extends Error {
  /** @param {string} why what was missing or stood where it may not; never a word of the record */
  constructor(why) {
    super(`The players' PDF prints a reader's copy alone: ${why}.`);
    this.name = 'NotAReadersCopyError';
  }
}

/** The fields of a person a reader is never served under these names, whatever they hold. */
const NEVER_ON_A_PERSON = ['goal', 'relationships', 'plotHooks', 'secret', 'secrets', 'motivation'];

/** The first key, at any depth, that no reader's copy holds, or null. @param {unknown} value @returns {string | null} */
function privateKeyIn(value) {
  if (Array.isArray(value)) { for (const x of value) { const found = privateKeyIn(x); if (found) return found; } return null; }
  if (!value || typeof value !== 'object') return null;
  for (const [key, child] of Object.entries(value)) {
    if (PRIVATE_KEY_RE.test(key)) return key;
    const found = privateKeyIn(child);
    if (found) return found;
  }
  return null;
}

/**
 * THE GUARD: the answer of the private link, opened (gallery.js :: fetchPartyLinkDossier), or a thrown NotAReadersCopyError. It is known by the
 * marks its own door gives it, and its record by what the projection leaves standing: a maker's record put into the same wrapping is refused too.
 * @param {any} opened @returns {any} its record
 */
export function readersRecordOf(opened) {
  const refuse = (/** @type {string} */ why) => { throw new NotAReadersCopyError(why); };
  if (!opened || typeof opened !== 'object') refuse('nothing was handed in');
  if (opened.unlisted !== true || opened.shareDm !== false || !Array.isArray(opened.ownWords)) refuse('it was not opened as the private link opens one');
  const record = opened.settlement;
  if (!record || typeof record !== 'object' || Array.isArray(record)) refuse('it holds no settlement');
  if (Object.keys(record).some((key) => !PUBLIC_TOPLEVEL_KEYS.includes(key))) refuse('its record holds a part no reader is served');
  if (privateKeyIn(record)) refuse('its record holds a private field');
  if ((Array.isArray(record.npcs) ? record.npcs : []).some((/** @type {any} */ n) => n && typeof n === 'object' && NEVER_ON_A_PERSON.some((key) => key in n))) refuse('a person in it carries what no reader is served');
  if ((record.powerStructure?.factions || []).some((/** @type {any} */ f) => f?.hidden === true)) refuse('a hidden power stands in it');
  return record;
}

/** One rung of a desk as the page prints it: its sentence, or null. @param {string} mount @param {any} rung */
const sentenceAt = (mount, rung) => drawnAtMount(mount, rung)?.sentence || null;

/**
 * THE SETTLEMENT'S OWN PARAGRAPHS AS A READER'S PAGE PRINTS THEM: tab, position, paragraph, the shape `buildPrintProse` gives the maker's document.
 * Every sentence is one the maker's save drew for a reader (display/publicProse.js), taken through the desk the tab itself asks and set together as
 * that tab sets it; where the save drew none there is none.
 * @param {any} r a reader's record @returns {Record<string, Record<string, string>>}
 */
function readersProseOf(r) {
  const asked = { publicDossier: true, playerView: true, tier: r.tier };
  /** @type {Record<string, Record<string, string>>} */ const out = {};
  const put = (/** @type {string} */ tab, /** @type {string} */ mount, /** @type {Array<string | null | undefined>} */ lines) => {
    const { paragraph } = weaveBlock(lines.filter(Boolean), { settlementName: r.name || '', tierNoun: tierNounFor(r.tier) });
    if (paragraph) (out[tab] = out[tab] || {})[mount] = String(thorpePrinted(paragraph));
  };
  const general = (/** @type {string} */ site) => /** @type {any} */ (generalDeskLines(r, { ...asked, publicSite: `general:${site}` }));
  const economy = (/** @type {string} */ site) => /** @type {any} */ (economyDeskRead(r, { ...asked, publicSite: `economy:${site}` }));

  // Overview (OverviewTab.jsx)
  const crises = overviewStressesOf(r);
  const stress = /** @type {any} */ (stressorsDeskRead(r, { ...asked, publicSite: 'stressors:overview', stresses: crises, worldStressor: null }));
  const overview = general('overview').overview;
  if (crises.length) put('overview', 'overview.crisisBanners', [sentenceAt('overview.crisisBanners', stress.crisisArity)]);
  // what the crisis does now: under it one line, in a place without one each of them
  const condition = ['conditionDirection', 'conditionSeverity', 'conditionArchetype', 'conditionProvenance', 'conditionDuration'].map((k) => sentenceAt('overview.activeConditions', stress[k]));
  put('overview', 'overview.activeConditions', crises.length ? condition.filter(Boolean).slice(0, 1) : [condition[1], condition[0], ...condition.slice(2)]);
  put('overview', 'overview.populationDirection', [overview.populationLine]);
  put('overview', 'overview.market', overview.siteLines);

  // Economics (EconomicsTab.jsx)
  const eco = economy('economics');
  const at = (/** @type {string} */ mount, /** @type {any[]} */ ...rungs) => put('economics', mount, rungs.map((rung) => sentenceAt(mount, rung)));
  at('economics.prosperityHeader', eco.prosperityHeader);
  at('economics.foodSecurity', eco.foodSecurityRung);
  at('economics.commercialProfile', eco.incomeMix, eco.criminalLine, eco.incomeWeight, eco.criticalImport);
  at('economics.exportPosture', eco.exportPosture);
  at('economics.upstreamSupply', eco.upstreamWeak);
  put('economics', 'economics.craftReason', [general('economics').economics.craftReasonLine]);

  // Services, Resources, Daily life
  put('services', 'services.catalogStanding', [sentenceAt('services.catalogStanding', economy('services').catalogStanding)]);
  const land = economy('resources');
  put('resources', 'resources.groundAndWorkings', ['strategicValue', 'exploitation', 'resourceCondition'].map((k) => sentenceAt('resources.groundAndWorkings', land[k])));
  const day = economy('daily_life');
  put('daily_life', 'daily_life.standingOfLiving', [sentenceAt('daily_life.standingOfLiving', day.prosperityRung)]);
  put('daily_life', 'daily_life.foodOnProsperity', [sentenceAt('daily_life.standingOfLiving', day.foodOnProsperity)]); // a paragraph of its own on the page

  // Power (PowerTab.jsx)
  const power = /** @type {any} */ (powerDeskRead(r, asked));
  const powerAt = (/** @type {string} */ mount, /** @type {any[]} */ ...rungs) => put('power', mount, rungs.map((rung) => sentenceAt(mount, rung)));
  powerAt('power.legitimacyBanner', power.legitimacyBanner, power.legitimacyLens);
  powerAt('power.stabilityHeader', power.stabilityHeader);
  powerAt('power.rulingStructure', power.rulingStructure, power.structureFlag);
  powerAt('power.succession', power.successionRisk);
  powerAt('power.criminalUnderside', power.legitimacyReading, power.captureReading, power.operationReading, power.gmAdvisory);

  // Defence (DefenseTab.jsx): the paragraphs stand under the print's own heads for the parts they speak of
  const crimeVeiled = isVeiled(r, 'block:defense.criminalStructure');
  const crime = criminalStructureOf(r, crimeVeiled)?.key || null;
  const guard = /** @type {any} */ (defenseDeskRead(r, { ...asked, crimStructure: crime, crimeVeiled }));
  const beside = (/** @type {string} */ mount, /** @type {any} */ lens) => (sentenceAt(mount, lens?.rung) ? lens.beside : null);
  const guardAt = (/** @type {string} */ mount, /** @type {Array<string | null>} */ ...lines) => put('defense', mount, lines.map((line) => (line ? organizedShown(line) : null)));
  guardAt('defense.postureHeader', beside('defense.postureHeader', guard.posture.posture));
  guardAt('defense.publicOrder', orderLineStandsBeside(r.economicState?.safetyProfile) ? beside('defense.publicOrder', guard.state.publicOrder) : null);
  guardAt('defense.militaryStatus', ...['override', 'viability'].map((k) => sentenceAt('defense.militaryStatus', guard.status[k])));
  guardAt('defense.armedForces', ...['fortification', 'force', 'contracted', 'charter', 'arcane'].map((k) => sentenceAt('defense.armedForces', guard.forces[k])));
  guardAt('defense.wallRationale', sentenceAt('defense.wallRationale', guard.wall.rationale));
  guardAt('defense.criminalStructure', !crime && blockListsCrime(r) ? null : sentenceAt('defense.criminalStructure', guard.criminal.structure));
  guardAt('defense.supportingCapabilities', ...['logistics', 'naval'].map((k) => sentenceAt('defense.supportingCapabilities', guard.supporting[k])));

  // Outlook (ViabilityTab.jsx) and History (HistoryTab.jsx)
  put('viability', 'viability.verdict', general('viability').viability.verdictLines);
  put('viability', 'viability.isolationSupport', [sentenceAt('viability.isolationSupport', /** @type {any} */ (isolationDeskRead(r, asked)).isolationSupply)]);
  const history = general('history').history;
  put('history', 'history.founded', [history.foundedLine]);
  put('history', 'history.legacy', history.legacyLines);
  return out;
}

/** What is said of each threat in the settlement's own voice, by the threat's label: on the page it stands under its own row. @param {any} r @returns {Record<string, string>} */
function threatsSaidOf(r) {
  const { threat } = /** @type {any} */ (defenseDeskRead(r, { publicDossier: true, playerView: true, tier: r.tier }));
  return Object.fromEntries(Object.entries(THREAT_ROW_KEY).flatMap(([label, key]) => {
    const said = sentenceAt('defense.threatAssessment', threat[key]);
    const { paragraph } = weaveBlock(said ? [organizedShown(said)] : [], { settlementName: r.name || '', tierNoun: tierNounFor(r.tier) });
    return paragraph ? [[label, String(thorpePrinted(paragraph))]] : [];
  }));
}

/** The account of who governs, as the page prints it under the head of Power, or null. @param {any} r a reader's record @returns {string | null} */
function governanceOf(r) {
  const asked = { publicDossier: true, playerView: true };
  const account = governanceAccountRead(r, asked);
  const said = [account?.text ? beyondTheHead(r, account.text, asked) : '', account?.conflict || ''].filter(Boolean).join(' ');
  return said ? String(thorpePrinted(said)) : null;
}

/** @typedef {{ label: string, words: string }} SaidOfPerson a line of a person's card: its label (none, a sentence), and what it says */
/** @typedef {{ id: string, name: string, title: string, parts: string[], mark: string, lines: SaidOfPerson[] }} ReadersPerson */

/**
 * THE PEOPLE AS A READER'S PAGE HAS THEM (NPCsTab.jsx :: Person, through its own reading `peopleView.js :: personOf`), under the powers it lists them by:
 * a card says here what it says there, in its order. A person their maker closed is a name and nothing more, after the rest.
 * @param {any} r a reader's record @returns {{ groups: Array<{ label: string, people: ReadersPerson[] }>, named: string[] }}
 */
function readersPeopleOf(r) {
  const all = Array.isArray(r.npcs) ? r.npcs : [];
  const groups = groupsOf(openCardsOf('npc', all), r).map(({ label, members }) => ({
    label: String(label),
    people: members.map((/** @type {any} */ npc) => {
      const c = /** @type {any} */ (personOf(npc, { page: r, town: null, reader: true, placeNames: null, canAuthorNpc: false, editMode: false }));
      const own = c.born || c.nativeRole;
      const onImports = npcOnImportsOf(r, npc);
      const guild = c.allegianceGuild ? `answers to ${c.allegianceGuild}${c.allegianceHandler ? `, through ${c.allegianceHandler}` : ''}` : '';
      /** @type {Array<[string, unknown]>} */
      const lines = [
        ...c.publicTraits.map((/** @type {any} */ t) => /** @type {[string, unknown]} */ ([t.label, t.value])),
        [c.allegiance ? c.compromiseLc?.badge || 'Hidden allegiance' : 'Exposed', guild],
        ['', c.allegiance && c.compromiseLc?.phrase],
        ['', npc.replacedNpc && `Newly installed. Replaced ${npc.replacedNpc} after a corruption scandal.`],
        ['', c.wLine], ['', onImports.structuralPosition],
        ['Constraint', onImports.activeConstraint && npc.activeConstraint && constraintShown(npc.activeConstraint, r)],
        ['Wants', c.wants.join(' · ')],
        [String(c.standingWords).startsWith('first of') ? 'Standing' : 'Their power', c.standingWords],
        ['Disposition', c.dispositionShown], ['How they deal', c.dealing],
      ];
      return {
        id: String(npc.id ?? ''), name: String(c.shownName || npc.name || ''),
        title: [c.titled || (!c.cardDoor && npc.title) || '', (c.hasSubline && c.honorific) || ''].filter(Boolean).join(', '),
        parts: [own, c.showRoleArchetype && `${c.roleArchetype} archetype`, c.cardDoor && houseNameShownIn(c.cardDoor.name, r), c.cardPowerTail].filter(Boolean).map((w) => String(thorpePrinted(w))),
        mark: String((c.hasSubline && c.houseMark) || ''),
        lines: lines.filter(([, words]) => typeof words === 'string' && words).map(([label, words]) => ({ label, words: String(thorpePrinted(words)) })),
      };
    }),
  }));
  return { groups, named: orderByName(nameOnlyCardsOf('npc', all).map((card) => nameOnlyOf('npc', card)), (name) => name) };
}

/** @typedef {{ name: string, mark: string, words: string[] }} ReadersPower a power: its name, what stands beside it, the sentences under it */

/**
 * THE POWERS AS A READER'S PAGE LISTS THEM (PowerTab.jsx :: PowerRow, by the same readings): a share only where the served record holds one, the kind
 * only where the page may say it, a sentence two powers share under the first alone. A power its maker closed is a name.
 * @param {any} r a reader's record @returns {ReadersPower[]}
 */
function readersPowersOf(r) {
  const { roster } = /** @type {any} */ (derivePowerStrata(r));
  /** @type {string[]} */ const above = [];
  return rosterShownOf(roster, r).map(({ row }) => {
    const { faction: f = {}, name, powerRole, archetype } = /** @type {any} */ (row);
    const shown = houseNameShownOf(name, r);
    if (isNameOnlyCard('faction', f)) return { name: nameOnlyOf('faction', f) || shown, mark: '', words: [] };
    const own = ownNameOf(r, name, { reader: true });
    const kind = own || isVeiledPower(f) ? '' : kindWordOf(name, readerChipOf(r, name, archetype, true));
    const words = [powerDescShownOf(r, f, f.desc), crisisNoteFor(r, f)].map((said) => withoutShownSentences(said, above)).filter(Boolean).map((said) => String(thorpePrinted(said)));
    above.push(...words.flatMap((said) => said.split(/(?<=[.!?])\s+/)).map((said) => said.trim()).filter(Boolean));
    return { name: [shown, own].filter(Boolean).join(', '), mark: [powerRole === 'ruler' && 'Holds the seat', shareKnown(row) && `${row.power}%`, kind].filter(Boolean).join(' · '), words };
  });
}

/** The rows of the shared page's Traditions, drawn by the maker's save. @param {any} r @returns {PrintedTradition[]} */
function servedTraditionsOf(r) {
  const rows = publicProseOf(r, 'traditions');
  return (Array.isArray(rows) ? rows : []).map((row) => ({
    name: String(row?.name || 'An observance'), word: String(row?.chip || ''), when: typeof row?.when === 'string' && row.when ? row.when : null,
    text: String(thorpePrinted(typeof row?.text === 'string' ? row.text : '')), card: null, keptBy: null, lastHeld: null, provenance: null, own: false,
  }));
}

/** The rumours the maker lifted onto the shared page, each its telling and where it is heard. @param {any} r */
function liftedRumoursOf(r) {
  const rows = publicProseOf(r, 'town:rumors');
  return (Array.isArray(rows) ? rows : []).filter((row) => row && typeof row.telling === 'string' && row.telling && typeof row.heard === 'string')
    .map(({ telling, heard }) => ({ telling, heard }));
}

/**
 * ALL THE PLAYERS' PDF PRINTS, from the opened answer of the private link and nothing else: its record in the last form the reader's page gives it
 * (OutputContainer.jsx), and beside it the lines the page itself takes from the maker's save. Everything is plain and can be cloned to the worker.
 * @param {any} opened gallery.js :: fetchPartyLinkDossier's answer @throws {NotAReadersCopyError}
 */
export function playersPagesOf(opened) {
  const served = readersRecordOf(opened);
  const settlement = /** @type {any} */ (withVeilMarksOf(served, { ...recordWithRoleTitlesFollowed(printRecordOf(served, { audience: 'reader' })) }));
  // An answer that was copied on its way here has lost what is told beside its record: the print then leaves out what rests hidden.
  if (!veilGroupingsOf(served).length) markVeiled(settlement, ['block:defense.criminalStructure']);
  return {
    settlement,
    veiled: [...veilGroupingsOf(settlement)], // what the maker hid by its group is told beside the record, and a clone would lose it
    stateProse: readersProseOf(settlement),
    governance: governanceOf(settlement),
    scope: overviewIdentityOf(settlement, { publicDossier: true }).scope || null, // the line on its culture, under the name on the page
    threats: threatsSaidOf(settlement),
    people: readersPeopleOf(settlement),
    powers: readersPowersOf(settlement),
    ties: printedTiesOf(settlement),
    magic: printedMagicOf(settlement, { faithUnlocked: true, reader: true }), // the deity's lines stand as the shared page has them: from the record it is served
    traditions: servedTraditionsOf(settlement),
    townRumors: liftedRumoursOf(settlement),
  };
}
