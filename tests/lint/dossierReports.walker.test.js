/**
 * dossierReports.walker.test.js - @enforcement-walker: WHAT BREAKS A SETTLEMENT IS TOLD.
 *
 *   1. every kind of lib/reportKinds.js is sent from somewhere, and every kind of a dossier that is sent stands in that list;
 *   2. no catch in the store, the dossier, the Forge page or the Library swallows a failure without a word to the site's owner. The ones that may
 *      are listed below by file, with their number and the reason. A new one reds: tell of it (lib/brokenDossier.js :: tellBroken), or, where it
 *      cannot be a settlement's failure, raise the number and say why.
 *
 * "Told" is read off the catch itself: it calls one of the tellers, or it throws on.
 */
import { describe, expect, test } from 'vitest';
import { ALL_REPORT_KINDS, PAGED_KINDS, REPORT_KINDS, kindWords } from '../../src/lib/reportKinds.js';
import { namedIn, parsed, sourceOf, sourcesUnder, walk } from '../helpers/sourceReading.js';

const PLACES = ['src/store', 'src/components/dossier', 'src/components/generate', 'src/components/settlements'];
const TELLERS = /\b(?:tellBroken|reportError|tellForgeFault|tellFailedForge|told)\(/;

const COUNTS = 'counts what was done; the act it stands beside has ended already';
const STORED = "the browser's storage is closed, full or holds nothing that can be read: the page keeps what it holds";
const ACCOUNT = 'signing in, the account or its credits: no settlement';
const NICETY = 'the page stands without it, and nothing of the settlement is missing';
const NARRATION = 'a narration has its own event (ai_generation_failed) and its own line to its maker';
const CONTENT = 'custom content, which has its own error line and its own page';
const REALM = 'the campaign and its map, not a settlement: a line of its own, or sent again';
const SERVICE = 'the save service has told of it (lib/saves.js), or it reads again';
const ANSWERS = 'answers a code that its caller shows; a refusal and no fault';

/** @type {Record<string, [number, string]>} */
const MAY_BE_SILENT = {
  'src/components/dossier/ExportUnlockDialog.jsx': [1, ACCOUNT],
  'src/components/dossier/PastDossier.jsx': [1, NICETY],
  'src/components/dossier/SimulationDrawer.jsx': [1, COUNTS],
  'src/components/dossier/WelcomeCreditCard.jsx': [3, ACCOUNT],
  'src/components/dossier/useLaunchTones.js': [1, NICETY],
  'src/components/generate/FormNameField.jsx': [1, NICETY],
  'src/components/generate/LayeredConfigurationPanel.jsx': [2, COUNTS],
  'src/components/generate/PipelineReveal.jsx': [1, NICETY],
  'src/components/generate/PlaceInRegionCard.jsx': [1, CONTENT],
  'src/components/generate/SaveToLibraryButton.jsx': [5, COUNTS],
  'src/components/generate/WizardCloseout.jsx': [1, CONTENT],
  'src/components/generate/switchInPlace.js': [2, NICETY],
  'src/components/generate/useLeavingCreate.js': [1, NICETY],
  'src/components/generate/useSavedOnCreate.js': [4, SERVICE],
  'src/components/settlements/CampaignImportPanel.jsx': [1, REALM],
  'src/components/settlements/SettlementCard.jsx': [2, NICETY],
  'src/components/settlements/libraryDeleteHandlers.js': [2, SERVICE],
  'src/components/settlements/libraryListStates.jsx': [1, NICETY],
  'src/components/settlements/livingWorldSignals.js': [1, 'a card of an older record shows a dash; opened, the settlement itself tells what is wrong with it'],
  'src/components/settlements/useBoughtAnswers.js': [1, ACCOUNT],
  'src/store/aiChronicleContext.js': [1, NARRATION],
  'src/store/aiOverlayLifecycle.js': [1, NARRATION],
  'src/store/aiRequestLifecycle.js': [1, ACCOUNT],
  'src/store/aiSlice.js': [11, NARRATION],
  'src/store/authSlice.js': [16, ACCOUNT],
  'src/store/campaignAdvanceSession.js': [4, REALM],
  'src/store/campaignContentBindingSession.js': [3, CONTENT],
  'src/store/campaignEntryDelegates.js': [1, REALM],
  'src/store/campaignLoadSession.js': [4, REALM],
  'src/store/campaignPulseHelpers.js': [1, REALM],
  'src/store/campaignRegionalSlice.js': [2, REALM],
  'src/store/campaignRuntimeBridge.js': [1, REALM],
  'src/store/campaignSlice.js': [1, REALM],
  'src/store/campaignSliceShared.js': [10, SERVICE],
  'src/store/campaignSyncBookkeeping.js': [1, REALM],
  'src/store/campaignWorldPulseDeferred.js': [2, REALM],
  'src/store/canonEventCommandEntry.js': [1, REALM],
  'src/store/canonEventCommandTransaction.js': [1, REALM],
  'src/store/canonLifecycleTelemetry.js': [3, COUNTS],
  'src/store/corpusFactorySlice.js': [2, STORED],
  'src/store/customContentArchiveActions.js': [2, CONTENT],
  'src/store/customContentEnvironmentSession.js': [1, CONTENT],
  'src/store/customContentReviewedSupplyChainActions.js': [2, CONTENT],
  'src/store/customContentSlice.js': [1, CONTENT],
  'src/store/customContentSliceRuntime.js': [11, CONTENT],
  'src/store/editSlice.js': [2, 'the re-derivation tells of its own failure (settlementRederiveAction.js :: sayRederiveRefusal); one that did not load is asked for again'],
  'src/store/enhanceDesk.js': [4, 'two of a browser that keeps nothing; a price and a list that the server did not send, which the page "Enhancement" says, with a press that asks again'],
  'src/store/evictedSaveReturnRead.js': [1, SERVICE],
  'src/store/freshSaveListRead.js': [1, SERVICE],
  'src/store/galleryImportMap.js': [6, REALM],
  'src/store/galleryImportSettlement.js': [1, COUNTS],
  'src/store/index.js': [11, SERVICE],
  'src/store/instantWorldBody.js': [1, REALM],
  'src/store/joinChosenCampaign.js': [2, REALM],
  'src/store/lineAfter.js': [5, 'a line of the Chronicle, kept and written again (store/pressKept.js)'],
  'src/store/mapSlice.js': [5, COUNTS],
  'src/store/narrationFollows.js': [1, NARRATION],
  'src/store/notesDraft.js': [2, SERVICE],
  'src/store/outbox.js': [10, STORED],
  'src/store/phantomMintAction.js': [1, SERVICE],
  'src/store/pressKept.js': [2, 'a line of the Chronicle, kept and written again'],
  'src/store/roadsRescueInflame.js': [1, COUNTS],
  'src/store/saveMoments.js': [5, COUNTS],
  'src/store/settlementGenerateAction.js': [7, COUNTS],
  'src/store/settlementLifecycleHelpers.js': [7, REALM],
  'src/store/settlementPendingEditActions.js': [1, COUNTS],
  'src/store/settlementPendingEditWriters.js': [1, COUNTS],
  'src/store/settlementPendingEdits.js': [5, COUNTS],
  'src/store/settlementRegenAction.js': [2, COUNTS],
  'src/store/settlementRenameHelpers.js': [3, COUNTS],
  'src/store/settlementSlice.js': [11, COUNTS],
  'src/store/tabDraft.js': [3, STORED],
  'src/store/townEditSession.js': [4, SERVICE],
  'src/store/wholeStateWrite.js': [1, SERVICE],
};

/** The bodies that catch: `catch {}`, `.catch(fn)`, `.then(ok, fn)`. @param {any} node */
function catcher(node) {
  if (node.type === 'CatchClause') return node.body;
  if (node.type !== 'CallExpression' || node.callee.type !== 'MemberExpression') return null;
  if (node.callee.property.name === 'catch') return node.arguments[0] ?? null;
  return node.callee.property.name === 'then' ? node.arguments[1] ?? null : null;
}

/** @param {string} source @returns {string[]} the silent ones, by their function and line */
function silentIn(source) {
  /** @type {string[]} */
  const silent = [];
  walk(parsed(source), (node, above) => {
    const body = catcher(node);
    if (!body) return;
    const text = source.slice(...body.range);
    if (!TELLERS.test(text) && !/\bthrow\b/.test(text)) silent.push(`${namedIn(above)}:${node.loc.start.line}`);
  });
  return silent;
}

/** Every kind of a dossier that the source sends, a page's own word cut to "<page>". @returns {Map<string, string>} kind to file */
function kindsSent() {
  const sent = new Map();
  for (const file of sourcesUnder('src')) {
    if (file === 'src/lib/reportKinds.js' || file === 'src/lib/brokenDossier.js') continue;
    const source = sourceOf(file);
    for (const m of source.matchAll(/tellBroken\((?:'([a-z_.]+)'|`([a-z_.]+)\$\{)/g)) sent.set(m[1] ? `dossier.${m[1]}` : `dossier.${m[2]}<word>`, file);
    for (const m of source.matchAll(/\btold\('([a-z_.]+)',/g)) sent.set(`dossier.${m[1]}`, file);
    for (const m of source.matchAll(/['"](dossier\.[a-z_]+(?:\.[a-z_]+)*)['"]/g)) sent.set(m[1], file);
    for (const m of source.matchAll(/`(dossier\.[a-z_.]+)\.\$\{/g)) sent.set(`${m[1]}.<word>`, file);
  }
  return sent;
}

describe('what breaks a settlement is told', () => {
  test('every kind that is sent stands in the closed list, and every kind of the list is sent', () => {
    const sent = kindsSent();
    expect(sent.size).toBeGreaterThan(30);
    // the words filled in are of closed lists of their own: a page's code, a forge's fault (forgeFailure.js), an export's format
    const filled = {
      'dossier.page.<word>': PAGED_KINDS['dossier.page'].pages.map((page) => `dossier.page.${page}`),
      'dossier.past.<word>': PAGED_KINDS['dossier.past'].pages.map((page) => `dossier.past.${page}`),
      'dossier.change_page.<word>': PAGED_KINDS['dossier.change_page'].pages.map((page) => `dossier.change_page.${page}`),
      'dossier.forge.<word>': ['before', 'run', 'after', 'server', 'reply', 'no_answer'].map((fault) => `dossier.forge.${fault}`),
      'dossier.export.<word>': ['pdf', 'foundry'].map((format) => `dossier.export.${format}`),
    };
    const all = new Set([...sent.keys()].flatMap((kind) => /** @type {Record<string, string[]>} */ (filled)[kind] ?? [kind]));
    expect([...all].filter((kind) => !ALL_REPORT_KINDS.includes(kind)), 'sent, and in no list').toEqual([]);
    expect(ALL_REPORT_KINDS.filter((kind) => !all.has(kind)), 'in the list, and sent by nobody').toEqual([]);
  });

  test('every kind fits the sink, and has words of its own', () => {
    for (const kind of ALL_REPORT_KINDS) {
      expect(kind.length, kind).toBeLessThanOrEqual(64);
      expect(kind, kind).toMatch(/^dossier(?:\.[a-z_]+)+$/);
      expect(kindWords(kind), kind).not.toBe(kind);
    }
    expect(new Set(Object.values(REPORT_KINDS)).size).toBe(Object.keys(REPORT_KINDS).length);
  });

  test('no catch swallows a failure without a word, but the listed ones', () => {
    /** @type {Record<string, string[]>} */
    const found = {};
    for (const file of PLACES.flatMap(sourcesUnder)) {
      const silent = silentIn(sourceOf(file));
      if (silent.length) found[file] = silent;
    }
    const more = Object.entries(found).filter(([file, silent]) => silent.length > (MAY_BE_SILENT[file]?.[0] ?? 0));
    expect(more, 'a catch that tells nobody').toEqual([]);
    const fewer = Object.entries(MAY_BE_SILENT).filter(([file, [count]]) => (found[file]?.length ?? 0) < count);
    expect(fewer, 'the list holds more than there are: lower the number').toEqual([]);
  });

  test('the walker sees each form of a catch, and knows a teller and a throw', () => {
    expect(silentIn('function a() { try { b(); } catch { c(); } }')).toEqual(['a:1']);
    expect(silentIn('const a = () => b().catch(() => {});')).toEqual(['a:1']);
    expect(silentIn('const a = () => b().then(c, () => null);')).toEqual(['a:1']);
    expect(silentIn("function a() { try { b(); } catch (e) { tellBroken('state', e); } }")).toEqual([]);
    expect(silentIn('function a() { try { b(); } catch (e) { d(); throw e; } }')).toEqual([]);
  });
});
