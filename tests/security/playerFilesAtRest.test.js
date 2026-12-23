/**
 * tests/security/playerFilesAtRest.test.js — A FILE MADE FOR PLAYERS IS MADE FROM THE SAME RECORD AS THE PLAYERS' PAGE AT REST.
 *
 * The files: the Player Book (`utils/generateWorldBook.js`, mode 'player') and the world export's 'player' variant
 * (`lib/worldExport.js`). The page: `lib/gallery.js :: atRestDossier`, computed in the same run as each file. The end:
 * `domain/display/playersRecordAtRest.js`. (a) the Player Book; (b) the player export; (c) the owner's files; (d) every
 * producer; (e) the screen's player face and the player-safe brief; and a share's own deltas. One assertion is absolute, read
 * off the owner's record and not off a page made by the same projection: no hidden house and no hidden power in any file made
 * for players. Every loop collects its cases and asserts once.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { hiddenPowerNamesOf, toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { defaultVeilFor, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { deriveDefenseVulnerabilities } from '../../src/domain/display/defenseDisplay.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { toScreenView } from '../../src/domain/display/dmScreen.js';
import { factionBrief, playerSafeBrief } from '../../src/domain/briefs/composers.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const LEAF = '../../src/domain/display/playersRecordAtRest.js';
const BOOK = '../../src/utils/generateWorldBook.js';
const EXPORT = '../../src/lib/worldExport.js';

/** The fixed set: one town of each size at the store's default dials, and six at the criminal dial. */
const TOWNS = Object.freeze([
  { seed: 'pf-thorp-33', tier: 'thorp', priorityCriminal: 50 },
  { seed: 'pf-hamlet-4', tier: 'hamlet', priorityCriminal: 50 },
  { seed: 'pf-village-32', tier: 'village', priorityCriminal: 50 },
  { seed: 'pf-town-4', tier: 'town', priorityCriminal: 50 },
  { seed: 'pf-city-1', tier: 'city', priorityCriminal: 50 },
  { seed: 'pf-metropolis-2', tier: 'metropolis', priorityCriminal: 50 },
  { seed: 'pf-crim-1', tier: 'hamlet', priorityCriminal: 67 },
  { seed: 'pf-crim-4', tier: 'city', priorityCriminal: 88 },
  { seed: 'pf-crim-5', tier: 'metropolis', priorityCriminal: 95 },
  { seed: 'pf-crim-9', tier: 'town', priorityCriminal: 82 },
  { seed: 'pf-crim-15', tier: 'town', priorityCriminal: 83 },
  { seed: 'pf-crim-17', tier: 'metropolis', priorityCriminal: 97 },
]);

const isRec = (v) => v != null && typeof v === 'object' && !Array.isArray(v);
const arr = (v) => (Array.isArray(v) ? v : []);
/** The record as a save stores it: its public stamp written (lib/saves.js :: publicProseForRow). */
const saved = (s) => withPublicProse(s, composePublicProse(s));
/** The players' page at rest, by its own door. */
const pageAtRest = (sv) => atRestDossier({ name: sv.name, tier: sv.tier, data: sv }).settlement;
/** Every string at any depth. */
function stringsOf(v, out = []) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) for (const x of v) stringsOf(x, out);
  else if (isRec(v)) for (const x of Object.values(v)) stringsOf(x, out);
  return out;
}
const HOOK_KEY = /hook/i;
function hookValues(v, out = []) {
  if (Array.isArray(v)) for (const x of v) hookValues(x, out);
  else if (isRec(v)) for (const [k, x] of Object.entries(v)) (HOOK_KEY.test(k) ? out.push(x) : hookValues(x, out));
  return out;
}

/** The classes, by the record's keys. */
const CLASSES = Object.freeze({
  institutions: (r) => [...arr(r.institutions), ...Object.values(r.defenseProfile?.institutions || {}).flatMap(arr)].map((i) => i?.name),
  availableServices: (r) => Object.values(r.availableServices || {}).flatMap(arr),
  'economicState.safetyProfile.criminalInstitutions': (r) => r.economicState?.safetyProfile?.criminalInstitutions,
  'economicState.safetyProfile.crimeTypes': (r) => r.economicState?.safetyProfile?.crimeTypes,
  'powerStructure.criminalCaptureState': (r) => [r.powerStructure?.criminalCaptureState,
    ...arr(r.powerStructure?.factions).map((f) => f?.captureState), ...arr(r.powerStructure?.factionRelationships).map((p) => p?.captureState)],
  'publicProse.blocks': (r) => r.publicProse?.blocks,
  structuralViolations: (r) => deriveDefenseVulnerabilities({ structuralViolations: arr(r.structuralViolations) }),
  plotHooks: (r) => hookValues(r),
  housekeeping: (r) => ['structuralViolations', 'structuralSuggestions', 'coherenceNotes', 'generationCoherenceReceipt', 'decrees', 'dmLayer'].map((k) => r[k]),
  'economicState.incomeSources': (r) => r.economicState?.incomeSources,
  'economicState.activeChains': (r) => r.economicState?.activeChains,
});
/** A class's words in the public projection that the page at rest does not print. */
function withheldWords(pub, page, select) {
  const onPage = JSON.stringify(page);
  return [...new Set(stringsOf(select(pub)).filter((w) => w.length >= 8 && !onPage.includes(w)))];
}

/** @type {Array<{ seed: string, id: string, sv: any, pub: any, page: any }>} */
let BORN = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  BORN = TOWNS.map(({ seed, tier, priorityCriminal }) => {
    const sv = saved(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal }), null, { seed }));
    return { seed, id: `save-${seed}`, sv, pub: toPublicSafe(sv), page: pageAtRest(sv) };
  });
}, 600000);

const campaignOf = (t) => ({ settlementIds: [t.id], name: 'Realm' });
/** The campaign folder's saves: each record gated for the owner's print (CampaignFolder.jsx). */
const folderSaves = (t, extra = {}) => [{ id: t.id, name: t.sv.name, settlement: printRecordOf(t.sv, { audience: 'owner' }), ...extra }];
const worldOf = (t, extra = {}) => ({ name: 'Realm', seed: t.seed, settlements: [{ id: t.id, name: t.sv.name, settlement: t.sv, ...extra }] });

/** The three cases that write every town's files: 11 to 13 s on a quiet machine, over the suite's own 20 s on a busy one (no commit slowed them: the same seconds at 1fb7070f36). */
const LONG = 180000;

describe('a file made for players is made from the same record as the players\' page at rest', () => {
  test('the fixed set is not vacuous: every class the page withholds is held by some town', () => {
    const empty = Object.entries(CLASSES)
      // Classes this set holds as no words of eight letters; (b) holds them whole.
      .filter(([key]) => !['structuralViolations', 'plotHooks', 'powerStructure.criminalCaptureState'].includes(key))
      .filter(([, select]) => !BORN.some(({ pub, page }) => withheldWords(pub, page, select).length > 0))
      .map(([key]) => key);
    expect(empty).toEqual([]);
  });

  test('(a) the Player Book', async () => {
    const { collectWorldBook } = await import(BOOK);
    const found = [];
    for (const t of BORN) { // seed-loop: collected
      const book = collectWorldBook(campaignOf(t), folderSaves(t), { mode: 'player' });
      const printed = JSON.stringify(book);
      for (const [key, select] of Object.entries(CLASSES)) {
        for (const w of withheldWords(t.pub, t.page, select)) if (printed.includes(w)) found.push(`${t.seed} ${key}: ${w.slice(0, 60)}`);
      }
      const shown = new Set(CLASSES.institutions(t.page));
      for (const name of arr(book.dossiers[0]?.institutions)) if (!shown.has(name)) found.push(`${t.seed} institutions: ${name}`);
    }
    expect(found).toEqual([]);
  });

  test('(b) the player export', async () => {
    const { buildWorldExport } = await import(EXPORT);
    const apart = [];
    for (const t of BORN) { // seed-loop: collected
      const dossier = buildWorldExport(worldOf(t), { variant: 'player', generatedAt: 'T' }).settlements[0].dossier;
      if (JSON.stringify(dossier) !== JSON.stringify(t.page)) apart.push(t.seed);
    }
    expect(apart).toEqual([]);
    const t = BORN[BORN.length - 1];
    expect(buildWorldExport(worldOf(t), { variant: 'player', generatedAt: 'T' }).settlements[0].dossier).toEqual(t.page);
  });

  test('a share\'s own deltas never reach a file: the resting veil, whatever a share reveals', async () => {
    const { collectWorldBook } = await import(BOOK);
    const { buildWorldExport } = await import(EXPORT);
    const moved = [];
    let revealing = 0;
    for (const t of BORN) { // seed-loop: collected
      const overrides = writeShareVeil({}, defaultVeilFor(t.pub).map((d) => ({ address: d.address, hidden: false })));
      if (JSON.stringify(projectShareVeil(t.pub, overrides)) !== JSON.stringify(projectShareVeil(t.pub, writeShareVeil({}, [])))) revealing += 1;
      const share = { gallery_member_overrides: overrides, gallery_share_dm: true };
      const book = (extra) => JSON.stringify(collectWorldBook(campaignOf(t), folderSaves(t, extra), { mode: 'player' }));
      const file = (extra) => JSON.stringify(buildWorldExport(worldOf(t, extra), { variant: 'player', generatedAt: 'T' }));
      if (book(share) !== book({})) moved.push(`${t.seed} book`);
      if (file(share) !== file({})) moved.push(`${t.seed} export`);
    }
    expect(revealing).toBe(BORN.length);
    expect(moved).toEqual([]);
  }, LONG);

  test('(c) the owner\'s book and export never read the players\' end', async () => {
    const run = async () => {
      const { collectWorldBook } = await import(BOOK);
      const { buildWorldExport } = await import(EXPORT);
      return BORN.map((t) => ({
        owner: JSON.stringify([
          collectWorldBook(campaignOf(t), folderSaves(t), { mode: 'dm', faithUnlocked: true }),
          collectWorldBook(campaignOf(t), folderSaves(t), { mode: 'dm' }),
          buildWorldExport(worldOf(t), { variant: 'dm', generatedAt: 'T' }),
        ]),
        player: JSON.stringify([
          collectWorldBook(campaignOf(t), folderSaves(t), { mode: 'player' }),
          buildWorldExport(worldOf(t), { variant: 'player', generatedAt: 'T' }),
        ]),
      }));
    };
    const before = await run();
    vi.resetModules();
    vi.doMock(LEAF, () => ({ playersRecordAtRest: () => ({ name: 'end' }) }));
    const after = await run();
    vi.doUnmock(LEAF);
    vi.resetModules();
    // Replacing the end moves every player file …
    expect(BORN.filter((_, i) => before[i].player === after[i].player).map((t) => t.seed)).toEqual([]);
    // … and no owner's file.
    expect(BORN.filter((_, i) => before[i].owner !== after[i].owner).map((t) => t.seed)).toEqual([]);
  }, LONG);

  test('(e) the screen\'s player face and the player-safe brief', () => {
    const apart = [];
    for (const t of BORN) { // seed-loop: collected
      const shown = JSON.stringify(CLASSES.institutions(t.page));
      const screen = toScreenView(t.sv, 'player');
      const brief = playerSafeBrief({ settlement: t.sv }).sections.find((s) => s.id === 'settlement')?.items[0]?.public;
      if (JSON.stringify(CLASSES.institutions(screen)) !== shown) apart.push(`${t.seed} screen`);
      if (JSON.stringify(CLASSES.institutions(brief || {})) !== shown) apart.push(`${t.seed} brief`);
    }
    expect(apart).toEqual([]);
  });

  test('(e) the powers that stand together, as the briefs for players tell them: none by a name the page withholds; the owner\'s brief as the record holds it', () => {
    const sv = saved(generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: 'metropolis', priorityCriminal: 62 }), _seatLawVersion: 2 }, null, { seed: 'pf-crim-53' }));
    const [name] = hiddenPowerNamesOf(sv);
    const open = sv.powerStructure.factions.find((f) => f.hidden !== true).faction;
    const settlement = { ...sv, id: 's1' };
    const worldState = { politicsLedgers: { s1: { blocs: [{ id: 'b1', members: [open, name], glue: [], end: 'commerce', strain: 0.4, sinceTick: 3 }] } } };
    const told = (/** @type {any} */ brief) => JSON.stringify(brief.sections.find((/** @type {any} */ s) => s.id === 'blocs').items);
    const briefs = [playerSafeBrief({ settlement, worldState }), factionBrief({ worldState, settlements: [settlement], audience: 'player' }),
      factionBrief({ worldState, settlements: [{ id: 's1', settlement: sv }], audience: 'player' }), factionBrief({ worldState, settlements: [settlement], audience: 'dm' })];
    expect(briefs.map(told).map((x) => [x.includes(open), x.includes(name)])).toEqual([[true, false], [true, false], [true, false], [true, true]]);
  });

  test('absolute: no house the page at rest withholds, by its exact name, and no hidden power, by its real name, in any file made for players', async () => {
    const { collectWorldBook } = await import(BOOK);
    const { buildWorldExport } = await import(EXPORT);
    // Read off the owner's record: the houses it holds that the page at rest does not print, and the powers it stamps hidden.
    // The fixed set stamps no power hidden, so one infiltrated birth of the older law joins it here (a settlement of today holds none).
    const infiltrated = saved(generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: 'metropolis', priorityCriminal: 62 }), _seatLawVersion: 2 }, null, { seed: 'pf-crim-53' }));
    const towns = [...BORN, { seed: 'pf-crim-53', id: 'save-pf-crim-53', sv: infiltrated, page: pageAtRest(infiltrated) }];
    const quoted = (n) => JSON.stringify(n).slice(1, -1);
    const found = [];
    const unheld = [];
    let houses = 0;
    let powers = 0;
    for (const t of towns) { // seed-loop: collected
      const shown = new Set(CLASSES.institutions(t.page));
      const hidden = [...new Set(CLASSES.institutions(t.sv).filter((n) => typeof n === 'string' && !shown.has(n)))];
      const stamped = hiddenPowerNamesOf(t.sv);
      houses += hidden.length;
      powers += stamped.length;
      const files = {
        book: JSON.stringify(collectWorldBook(campaignOf(t), folderSaves(t), { mode: 'player' })),
        export: JSON.stringify(buildWorldExport(worldOf(t), { variant: 'player', generatedAt: 'T' })),
        screen: JSON.stringify(toScreenView(t.sv, 'player')),
        brief: JSON.stringify(playerSafeBrief({ settlement: t.sv })),
      };
      const owner = JSON.stringify(buildWorldExport(worldOf(t), { variant: 'dm', generatedAt: 'T' }));
      for (const n of [...hidden, ...stamped]) {
        if (!owner.includes(quoted(n))) unheld.push(`${t.seed}: ${n}`);
        for (const [file, printed] of Object.entries(files)) if (printed.includes(quoted(n))) found.push(`${t.seed} ${file}: ${n}`);
      }
    }
    expect(houses).toBeGreaterThan(20);
    expect(powers).toBeGreaterThan(0);
    expect(BORN.flatMap((t) => hiddenPowerNamesOf(t.sv)), 'the fixed set is of today: none holds a hidden power').toEqual([]);
    expect(unheld).toEqual([]);
    expect(found).toEqual([]);
  }, LONG);

  test('(d) every producer of a file made for players passes through the one end', () => {
    /** The producers: the bound books, the exports, the Foundry builders, the screen's faces and the briefs. */
    const PRODUCER = /^src\/(utils\/generate[^/]*|lib\/[^/]*[Ee]xport[^/]*|foundry\/.*|domain\/display\/dmScreen|domain\/briefs\/[^/]*)\.jsx?$/;
    const walk = (dir) => readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
    const files = walk(join(ROOT, 'src')).map((p) => relative(ROOT, p).split('\\').join('/')).filter((p) => PRODUCER.test(p));
    const strip = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/.*$/gm, '$1');
    const bare = [];
    const through = [];
    for (const f of files) {
      const src = strip(readFileSync(join(ROOT, f), 'utf8'));
      const end = /\bplayersRecordAtRest\(/.test(src);
      if (end) through.push(f);
      // A producer's own projection call is the owner's copy (it carries `full`) beside a players' road through the end.
      for (const m of src.matchAll(/toPublicSafe\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g)) if (!end || !/\bfull\b/.test(m[1])) bare.push(`${f}: ${m[0]}`);
    }
    expect(files.length).toBeGreaterThan(3);
    expect(bare).toEqual([]);
    expect(through.sort()).toEqual(['src/domain/briefs/composers.js', 'src/domain/display/dmScreen.js', 'src/lib/worldExport.js', 'src/utils/generateWorldBook.js']);
  });

  test('(f) every feed a players\' audience reads passes through the players\' feed: the census, with its count pin', () => {
    /** The surfaces a players' audience reads: the producers of (d), the screen, the gallery and what it publishes. */
    // SHARE (unit 4) widened it to the readers a players' page mounts (the page's own tabs, its container) and the realm-arc
    // digest every share prints.
    const SURFACE = /^src\/(utils\/generate[^/]*|lib\/[^/]*[Ee]xport[^/]*|foundry\/.*|domain\/display\/dmScreen|domain\/briefs\/[^/]*|components\/screen\/.*|components\/map\/ChroniclersLetterPanel|components\/gallery\/.*|lib\/gallery[^/]*|components\/PublicDossierView|components\/ShareToGallery|components\/OutputContainer|components\/new\/tabs\/.*|domain\/display\/realmArcSummary|pdf\/.*)\.jsx?$/;
    /** A feed reached in code: the realm feed, the pulse history, the page's chronicle, or a function that reads one. */
    // SHARE (unit 4) added the realm-arc digest's two readers and the realm's politics' two.
    const FEED = /\b(wizardNews|pulseHistory|publicChronicle)\b|\b(serializeWorldSnapshotPublic|composeChroniclersLetter|collectRealmSummary|buildChronicleGrounding|settlementWorldPulseEntries|projectWizardNewsForAudience|settlementRumors|veilChronicle|sanitizeChronicle|buildRealmArcSummary|realmArcLines|settlementBlocs|realmPolitics)\(|\.chronicle\b/;
    const walk = (dir) => readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
    const strip = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/.*$/gm, '$1');
    const code = (f) => strip(readFileSync(join(ROOT, f), 'utf8'));
    const rows = walk(join(ROOT, 'src')).map((p) => relative(ROOT, p).split('\\').join('/')).filter((p) => SURFACE.test(p) && FEED.test(code(p))).sort();
    /** Through the players' feed: a call to it; to the one function that reads a realm snapshot's chronicle through it
     *  (`playersChronicleAtRest.js`); or to the Letter with the campaign's member records (the Letter runs it). */
    const through = rows.filter((f) => /\bplayersFeedAtRest\(/.test(code(f)) || /\bplayersChronicleAtRest\(/.test(code(f)) || /composeChroniclersLetter\(\{[^}]*\bmembers\b/.test(code(f)));
    expect(/\bplayersFeedAtRest\(/.test(code('src/domain/display/chroniclersLetter.js'))).toBe(true);
    expect(/\bplayersFeedAtRest\(/.test(code('src/domain/display/playersChronicleAtRest.js'))).toBe(true);
    /** The rows that read no feed text a players' audience sees, each for its own reason. */
    const READS_NONE = {
      // The campaign PDF: its one caller hands it the owner's record; it is the owner's file.
      'src/utils/generateCampaignPDF.js': () => /printRecordOf\([^)]*audience: 'owner'/.test(code('src/components/settlements/CampaignFolder.jsx')),
      // The gallery's liveliness: a count of the pulse history, no line of it.
      'src/lib/galleryAliveness.js': (src) => !/pulseHistory\s*\.(map|filter|flatMap|forEach|find|reduce)|pulseHistory\[/.test(src),
      'src/pdf/lib/liveWorld.js': (src) => !/\bwizardNews\b/.test(src),
      // The settlement's page: the campaign's record is read for a save the person holds, by its id; a page for players is
      // mounted without one and prints the chronicle it is handed, veiled where it was read (gallery.js, below).
      'src/components/OutputContainer.jsx': (src) => /if \(saveId == null \|\| typeof s\.getCampaignForSettlement !== 'function'\) return null;/.test(src)
        && /saveId \? s\.savedSettlements\.find\(x => x\.id === saveId\) : null/.test(src)
        && !/<OutputContainer[^>]*\bsaveId=/.test(code('src/components/PublicDossierView.jsx')),
      // The maker's own sharing lines: whether the lists are empty, no line of any.
      'src/components/gallery/MakerSharing.jsx': (src) => (src.match(/\bpulseHistory\b/g) || []).length === 2 && /world\?\.eventLog, world\?\.pulseHistory\]\.every\(none\);/.test(src),
      // Readers of what a producer above stored: they print it as stored.
      'src/components/gallery/CampaignStatePanel.jsx': (src) => !/\b(serializeWorldSnapshotPublic|wizardNews|pulseHistory)\b/.test(src),
      'src/components/gallery/CampaignWorldView.jsx': (src) => /atRestDossier\(/.test(src) && !/\b(wizardNews|pulseHistory)\b/.test(src),
      'src/components/PublicDossierView.jsx': (src) => !/\b(wizardNews|pulseHistory)\b/.test(src),
      // The realm-arc digest (SHARE unit 4): deity, member and commodity names from the pantheon and the war ledgers; no line
      // of any feed. Executed on SHARE's own seeds (52 campaigns, with and without the members' ids): 0 of 232 arc strings
      // name a hidden power, a hidden house or a withheld title. Its two callers print the digest alone.
      'src/domain/display/realmArcSummary.js': (src) => !/\b(wizardNews|pulseHistory|chronicle)\b/.test(src),
      'src/components/gallery/MapShareEditor.jsx': (src) => /\bbuildRealmArcSummary\(/.test(src) && !/\b(wizardNews|pulseHistory|serializeWorldSnapshotPublic)\b/.test(src),
      'src/components/ShareToGallery.jsx': (src) => /\bbuildRealmArcSummary\(/.test(src) && !/\b(wizardNews|pulseHistory|serializeWorldSnapshotPublic)\b/.test(src),
      // EDIT PAGE 1, U2c (the chair's ruling (A) of 18:03 UTC): the live form's listing helper, the same check letter for letter.
      'src/lib/galleryListingFacts.js': (src) => /\bbuildRealmArcSummary\(/.test(src) && !/\b(wizardNews|pulseHistory|serializeWorldSnapshotPublic)\b/.test(src),
      // The Rumors tab (SHARE unit 4): a players' audience reads the player whitelist (settlement and deity names); the
      // realm feed only on the owner's face. Executed on SHARE's own seeds (12 campaigns with rumor ledgers, 1,041 records;
      // 416 renders, the player view and the public dossier): 0 name a hidden power, a hidden house or a withheld title.
      'src/components/new/tabs/RumorsTab.jsx': (src) => /const includeGroundTruth = !playerView && !publicDossier;/.test(src)
        && /wizardNews: includeGroundTruth \? campaign\.wizardNews : null,/.test(src),
    };
    /** The rows that read no realm feed but a page's own chronicle, through that page's own veil. */
    const OWN_CHRONICLE = {
      // A gallery page's chronicle is its own save's event log, read through the page's own veil; the strings it prints
      // are held by the veil guard's string scan (VEIL-GUARD).
      // RE-AIMED (C1, the chair's named re-aim (2) of 2026-12-21): the same veilChronicle, now inside withoutClosedEventNews with
      // closedEventNewsIds(source, veilOverrides) (was: veilChronicle alone); the claim unchanged
      // RE-AIMED (CHRONICLE 1, D): the same mapping, for a shared map's member alone; a shared page's is an empty list
      'src/lib/gallery.js': (src) => /chronicle:\s*!memberChronicle \? \[\] : withoutClosedEventNews\(veilChronicle\(settlement,\s*(\/\*\* @type \{any\} \*\/ )?\(dmFull \? sanitizeChronicle\(row\.chronicle\) : maskChronicleHiddenNames\(sanitizeChronicle\(row\.chronicle\), source\)\), snapshotAt\), closedEventNewsIds\(source, veilOverrides\)\)/.test(src)
        && !/\b(wizardNews|pulseHistory|serializeWorldSnapshotPublic)\b/.test(src),
    };
    const unread = Object.entries({ ...READS_NONE, ...OWN_CHRONICLE }).filter(([f, holds]) => !rows.includes(f) || !holds(code(f))).map(([f]) => f);
    expect(unread).toEqual([]);
    expect(rows.filter((f) => !through.includes(f) && !(f in READS_NONE) && !(f in OWN_CHRONICLE))).toEqual([]);
    // The briefs read the realm's politics through the players' feed; the realm's news no caller hands them.
    expect(/\bwizardNews\b/.test(code('src/domain/briefs/composers.js'))).toBe(false);
    expect(through).toEqual(['src/components/gallery/mapShareSnapshot.js', 'src/components/map/ChroniclersLetterPanel.jsx', 'src/domain/briefs/composers.js', 'src/lib/worldExport.js', 'src/utils/generateWorldBook.js']);
    // 17 -> 18 (EDIT PAGE 1, U2c): the census of readers grows by one reader under the same proof; no ceiling is raised.
    // 18 -> 19: the maker's own sharing page (MakerSharing.jsx) asks whether the lists are empty; its row stands above.
    // When ShareToGallery.jsx goes, its row goes and the pin falls by one.
    expect(rows.length).toBe(19);
  });
});
