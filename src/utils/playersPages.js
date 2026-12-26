/**
 * utils/playersPages.js: WHAT THE PLAYERS' PDF IS HANDED (2026-12-26): the pages of one reader's copy, worked out by the functions the reader's own page
 * asks. The one entry is `playersPagesOf`, which looks at the record first (`readersRecordOf`) and takes the opened answer of the private link alone.
 *
 * It stands apart from `lib/printedPages.js`, which every export reads, because three of the page's functions live beside its components
 * (DefenseTab.jsx, PowerStrata.jsx, peopleView.js), and components are kept out of the type gate (tsconfig.full.json). Reached with the export alone.
 * @enforced-by tests/pdf/playersPdfEntry.test.jsx, tests/pdf/playersPdf.shared.jsx
 */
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
import { houseNameShownOf, kindWordOf, rosterShownOf, shareKnown } from '../components/new/tabs/powerView.js';
import { isNameOnlyCard, nameOnlyCardsOf, nameOnlyOf, openCardsOf } from '../domain/display/nameOnlyCard.js';
import { crisisNoteFor, derivePowerStrata, powerDescShownOf, withoutShownSentences } from '../domain/dossier/powerStrata.js';
import { isVeiledPower } from '../domain/people/cardVeil.js';
import { ownNameOf } from '../domain/display/powerOwnName.js';
import { npcOnImportsOf } from '../domain/display/npcInteriorityRead.js';
import { constraintShown, houseNameShownIn } from '../domain/display/churchLinesElsewhere.js';
import { readerChipOf } from '../components/new/tabs/power/PowerStrata.jsx';
import { orderByName } from '../design/organic/lookOrder.js';
import { printedMagicOf, printedTiesOf } from '../lib/printedPages.js';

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
  const guardAt = (/** @type {string} */ mount, /** @type {Array<string | null>} */ ...lines) => put('defense', mount, lines.map((line) => (line ? String(organizedShown(line)) : null)));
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
    const { paragraph } = weaveBlock(said ? [String(organizedShown(said))] : [], { settlementName: r.name || '', tierNoun: tierNounFor(r.tier) });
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

/** The rows of the shared page's Traditions, drawn by the maker's save. @param {any} r @returns {import('../lib/printedPages.js').PrintedTradition[]} */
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
