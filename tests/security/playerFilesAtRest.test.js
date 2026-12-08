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
import { parse as parseJs } from 'espree';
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
import { playerSafeBrief } from '../../src/domain/briefs/composers.js';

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
/**
 * THE WALKERS' READER (the sixteenth chair's W-124, point 1; FEED-CURE 8). A walker reads code as the engine reads it: the
 * file is parsed (espree, the linter's own parser, JSX on), and only its comments are blanked (a newline kept for each), so
 * a string's or a template's content is never taken for a comment, nor a comment for code. A file the parser cannot read
 * (a TypeScript declaration, a syntax error) is counted whole.
 * @param {string} rel @returns {string}
 */
const codeMemo = new Map();
function codeOf(rel) {
  if (codeMemo.has(rel)) return codeMemo.get(rel);
  const src = readFileSync(join(ROOT, rel), 'utf8');
  let out = src;
  if (/\.(?:[cm]?js|jsx)$/.test(rel)) {
    try {
      const { comments } = parseJs(src, { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true }, comment: true, range: true });
      out = '';
      let at = 0;
      for (const c of comments) { out += src.slice(at, c.range[0]) + src.slice(c.range[0], c.range[1]).replace(/[^\n]/g, ' '); at = c.range[1]; }
      out += src.slice(at);
    } catch { out = src; }
  }
  codeMemo.set(rel, out);
  return out;
}
/** Every appearance of an exported name of the public projection's module: the name in any form (a call, an optional call, a
 *  call through `call`, `apply` or `bind`, the function handed on, a member by dot or by a quoted key, a renamed import or
 *  destructuring, a re-export), and each namespace binding of the module (`import * as`, `export * from`, a dynamic import or
 *  a `require` not destructured by name), its specifier in any quote a builder writes (a backtick with no substitution
 *  included). W-124 point 2. @param {string} src @param {string} name */
const MODULE = String.raw`['"\`](?:[^'"\`]*\/)?publicSafe(?:\.js)?['"\`]`;
const NAMESPACE = new RegExp(String.raw`\bimport\s*\*\s*as\s+[\w$]+\s+from\s*${MODULE}|\bexport\s*\*\s*(?:as\s+[\w$]+\s+)?from\s*${MODULE}`, 'g');
const LOADED = new RegExp(String.raw`(\}\s*=\s*(?:await\s+)?)?\b(?:import|require)\s*\(\s*${MODULE}\s*\)`, 'g');
const refsOf = (src, name = 'toPublicSafe') => (src.match(new RegExp(`\\b${name}\\b`, 'g')) || []).length + (src.match(NAMESPACE) || []).length
  + [...src.matchAll(LOADED)].filter((m) => !m[1]).length;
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
  });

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
  });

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

  test('absolute: no house the page at rest withholds, by its exact name, and no hidden power, by its real name, in any file made for players', async () => {
    const { collectWorldBook } = await import(BOOK);
    const { buildWorldExport } = await import(EXPORT);
    // Read off the owner's record: the houses it holds that the page at rest does not print, and the powers it stamps hidden.
    // The fixed set stamps no power hidden, so one infiltrated birth joins it here.
    const infiltrated = saved(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'metropolis', priorityCriminal: 62 }), null, { seed: 'pf-crim-53' }));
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
    expect(unheld).toEqual([]);
    expect(found).toEqual([]);
  });

  test('(d) every producer of a file made for players passes through the one end', () => {
    /** The producers: the bound books, the exports, the Foundry builders, the screen's faces and the briefs. */
    const PRODUCER = /^src\/(utils\/generate[^/]*|lib\/[^/]*[Ee]xport[^/]*|foundry\/.*|domain\/display\/dmScreen|domain\/briefs\/[^/]*)\.jsx?$/;
    const walk = (dir) => readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
    const files = walk(join(ROOT, 'src')).map((p) => relative(ROOT, p).split('\\').join('/')).filter((p) => PRODUCER.test(p));
    const bare = [];
    const through = [];
    for (const f of files) {
      const src = codeOf(f);
      const end = /\bplayersRecordAtRest\(/.test(src);
      if (end) through.push(f);
      // A producer's own projection call is the owner's copy (it carries `full`) beside a players' road through the end.
      // FEED-CURE 8 (W-124 point 2): every appearance of the projection counts, in any form (`refsOf`). A producer's only
      // appearances are its import and its owner's copies (a call that carries `full`) beside a players' road through the end.
      const owners = end ? [...src.matchAll(/toPublicSafe\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g)].filter((m) => /\bfull\b/.test(m[1])).length : 0;
      const refs = refsOf(src);
      if (refs !== (owners ? owners + 1 : 0)) bare.push(`${f}: ${refs} appearance(s) of the projection, ${owners} the owner's copy`);
    }
    expect(files.length).toBeGreaterThan(3);
    expect(bare).toEqual([]);
    expect(through.sort()).toEqual(['src/domain/briefs/composers.js', 'src/domain/display/dmScreen.js', 'src/lib/worldExport.js', 'src/utils/generateWorldBook.js']);
  });

  test('(f) every feed a players\' audience reads passes through the players\' feed: the census, with its count pin', () => {
    /** The surfaces a players' audience reads: the producers of (d), the screen, the gallery and what it publishes. */
    // SHARE (unit 4) widened it to the readers a players' page mounts (the page's own tabs, its container) and the realm-arc
    // digest every share prints. FEED-CURE 2 (C2, C3): and the Power tab's desk, which holds the politics for the tab.
    // FEED-CURE 8 (W-124 point 3): and the home of every maker of a players' thing: the slicers' home (`domain/ai`), the
    // players' makers (`domain/display/players*`: the record at rest, the feed, the chronicle, the politics), the town map's and
    // the town scene's audience projections, the owner's player view's search and mention index, and the two desks' and the
    // public stamp's homes beside the Power tab's desk.
    const SURFACE = /^src\/(utils\/generate[^/]*|lib\/[^/]*[Ee]xport[^/]*|foundry\/.*|domain\/display\/dmScreen|domain\/briefs\/[^/]*|components\/screen\/.*|components\/map\/ChroniclersLetterPanel|components\/gallery\/.*|lib\/gallery[^/]*|components\/PublicDossierView|components\/ShareToGallery|components\/OutputContainer|components\/new\/tabs\/.*|components\/new\/powerDeskRead|domain\/display\/realmArcSummary|pdf\/.*|domain\/ai\/.*|domain\/display\/players[A-Z][^/]*|domain\/townMap\/audienceProjection|domain\/townScene\/sceneProjection|domain\/dossier\/(?:dossierSearch|linkMentions)|components\/new\/(?:defenseDeskRead|publicProseCompose))\.jsx?$/;
    /** A feed reached in code: the realm feed, the pulse history, the page's chronicle, or a function that reads one. */
    // SHARE (unit 4) added the realm-arc digest's two readers and the realm's politics' two.
    const READERS = ['serializeWorldSnapshotPublic', 'composeChroniclersLetter', 'collectRealmSummary', 'buildChronicleGrounding', 'settlementWorldPulseEntries', 'projectWizardNewsForAudience', 'settlementRumors', 'veilChronicle', 'sanitizeChronicle', 'buildRealmArcSummary', 'realmArcLines', 'settlementBlocs', 'realmPolitics'];
    // FEED-CURE 8 (W-124 point 2): a reader's name in ANY form is a read (a call, an optional call, a call through `call`,
    // `apply` or `bind`, the function handed on, a member by dot or by a quoted key, an import or a destructuring that names it).
    const REALM_FEED = new RegExp(`\\b(wizardNews|pulseHistory|publicChronicle)\\b|\\b(${READERS.join('|')})\\b|\\.chronicle\\b`);
    // FEED-CURE 2 (C3 (i)): a save's own event log, read bare.
    const SAVE_LOG = /\beventLog\b/;
    const walk = (dir) => readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
    const code = (f) => codeOf(f); // FEED-CURE 8 (W-124 point 1): the walkers' reader
    /** FEED-CURE 2 (C3 (ii)): A READER IS SEEN UNDER ANY IMPORT NAME. The scan follows the binding, not the local name: an
     *  import under an alias, a namespace import, and a module's re-export (`export { a as b } from`, `export * from`, or
     *  the export of an imported binding), to the reader it names. */
    const resolve = (from, spec) => {
      if (!spec.startsWith('.')) return null;
      const base = join(dirname(join(ROOT, from)), spec);
      const hit = [base, `${base}.js`, `${base}.jsx`, join(base, 'index.js')].find((p) => { try { return statSync(p).isFile(); } catch { return false; } });
      return hit ? relative(ROOT, hit).split('\\').join('/') : null;
    };
    const specs = (list) => list.split(',').map((x) => x.trim()).filter(Boolean).map((x) => x.split(/\s+as\s+/)).map(([a, b]) => [a, b ?? a]);
    /** The imports of a file: local binding -> [module, imported name]; and its namespace bindings -> module. FEED-CURE 8
     *  (W-124 point 2): a default import; a dynamic import or a `require` destructured by name (a rename kept); one held
     *  whole, and an `export * from`, as namespace bindings; a specifier in any quote (a backtick included). */
    const importsOf = (f) => {
      const src = code(f);
      const named = new Map();
      const spaces = new Map();
      for (const m of src.matchAll(/import\s+(?:([\w$]+)\s*,?\s*)?(?:\{([^}]*)\}|\*\s+as\s+([\w$]+))?\s*from\s*['"`]([^'"`]+)['"`]/g)) {
        const mod = resolve(f, m[4]);
        if (m[1]) named.set(m[1], [mod, 'default']);
        if (m[3]) spaces.set(m[3], mod);
        if (m[2]) for (const [a, b] of specs(m[2])) named.set(b, [mod, a]);
      }
      for (const m of src.matchAll(/\{([^}]*)\}\s*=\s*(?:await\s+)?(?:import|require)\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g)) {
        for (const [a, b] of specs(m[1].replace(/:/g, ' as '))) named.set(b, [resolve(f, m[2]), a]);
      }
      for (const m of src.matchAll(/(?<!\}\s*=\s*(?:await\s+)?)\b(?:import|require)\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g)) spaces.set(`load@${m.index}`, resolve(f, m[1]));
      for (const m of src.matchAll(/export\s*\*\s*(?:as\s+[\w$]+\s+)?from\s*['"`]([^'"`]+)['"`]/g)) spaces.set(`star@${m.index}`, resolve(f, m[1]));
      return { named, spaces };
    };
    const exportsMemo = new Map();
    /** The exports of a module that name a reader: exported name -> the reader's own name. */
    const readerExportsOf = (f, seen = new Set()) => {
      if (!f || seen.has(f)) return new Map();
      if (exportsMemo.has(f)) return exportsMemo.get(f);
      seen.add(f);
      const src = code(f);
      const out = new Map();
      const origin = (mod, name) => (mod ? readerExportsOf(mod, seen).get(name) : (READERS.includes(name) ? name : undefined));
      for (const m of src.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|let|var)\s+([\w$]+)/g)) if (READERS.includes(m[1])) out.set(m[1], m[1]);
      for (const m of src.matchAll(/export\s*\{([^}]*)\}\s*from\s*['"`]([^'"`]+)['"`]/g)) {
        for (const [a, b] of specs(m[1])) { const o = origin(resolve(f, m[2]), a); if (o) out.set(b, o); }
      }
      for (const m of src.matchAll(/export\s*\*\s*from\s*['"`]([^'"`]+)['"`]/g)) for (const [k, v] of readerExportsOf(resolve(f, m[1]), seen)) out.set(k, v);
      const { named } = importsOf(f);
      // FEED-CURE 8: a default export that is a reader, or an imported binding of one.
      for (const m of src.matchAll(/export\s+default\s+([\w$]+)\s*;?\s*$/gm)) { const bound = named.get(m[1]); const o = bound ? origin(bound[0], bound[1]) : (READERS.includes(m[1]) ? m[1] : undefined); if (o) out.set('default', o); }
      for (const m of src.matchAll(/export\s*\{([^}]*)\}(?!\s*from)/g)) {
        for (const [a, b] of specs(m[1])) { const bound = named.get(a); const o = bound && origin(bound[0], bound[1]); if (o) out.set(b, o); }
      }
      exportsMemo.set(f, out);
      return out;
    };
    /** FEED-CURE 8 (W-124 point 2): a reader BOUND under another name than its own is a read in whatever form the local is
     *  used, and a namespace binding of a module that exports a reader reaches it without spelling its name: both count. */
    const bindsReader = (f) => {
      const { named, spaces } = importsOf(f);
      for (const [local, [mod, name]] of named) {
        const o = mod ? readerExportsOf(mod).get(name) : (READERS.includes(name) ? name : undefined);
        if (o && local !== o) return true;
      }
      for (const mod of spaces.values()) if (mod && readerExportsOf(mod).size) return true;
      return false;
    };
    const readsRealm = (f) => REALM_FEED.test(code(f)) || bindsReader(f);
    const rows = walk(join(ROOT, 'src')).map((p) => relative(ROOT, p).split('\\').join('/')).filter((p) => SURFACE.test(p) && (readsRealm(p) || SAVE_LOG.test(code(p)))).sort();
    /** Through the players' feed: a call to it; to the one function that reads a realm snapshot's chronicle through it
     *  (`playersChronicleAtRest.js`); or to the Letter with the campaign's member records (the Letter runs it). */
    const through = rows.filter((f) => /\bplayersFeedAtRest\(/.test(code(f)) || /\bplayersChronicleAtRest\(/.test(code(f)) || /\bplayersPolitics\(/.test(code(f)) || /composeChroniclersLetter\(\{[^}]*\bmembers\b/.test(code(f)));
    expect(/\bplayersFeedAtRest\(/.test(code('src/domain/display/chroniclersLetter.js'))).toBe(true);
    expect(/\bplayersFeedAtRest\(/.test(code('src/domain/display/playersChronicleAtRest.js'))).toBe(true);
    // The players' politics (FEED-CURE (b); FEED-CURE 2 moved the one helper beside the feed): it returns the players' feed
    // over the members' records, of views whose blocs carry only the fields its one list names.
    expect(/export function playersPolitics\([^)]*\) \{[^}]*return playersFeedAtRest\(views\.filter\([^;]*\)\.map\(playersView\), records\);/.test(code('src/domain/display/playersPoliticsAtRest.js'))).toBe(true);
    /** The rows that read no feed text a players' audience sees, each for its own reason. */
    const READS_NONE = {
      // The campaign PDF: its one caller hands it the owner's record; it is the owner's file.
      'src/utils/generateCampaignPDF.js': () => /printRecordOf\([^)]*audience: 'owner'/.test(code('src/components/settlements/CampaignFolder.jsx')),
      // The gallery's liveliness: a count of the pulse history, no line of it.
      'src/lib/galleryAliveness.js': (src) => !/pulseHistory\s*\.(map|filter|flatMap|forEach|find|reduce)|pulseHistory\[/.test(src),
      // Rumors: the realm feed is read only when a caller hands it in; these callers never do. And the realm's politics
      // (SHARE unit 4 found them unproven; FEED-CURE (b) cured them): every players' politics read passes the players' feed
      // over the members' records, in the brief's one helper (tests/security/playersPoliticsAtRest.test.js executes it).
      'src/domain/briefs/composers.js': (src) => !/\bwizardNews\b/.test(src)
        && /import \{ playersPolitics \} from '\.\.\/display\/playersPoliticsAtRest\.js';/.test(src) && !/function playersPolitics\(/.test(src)
        && /const blocArr = blocs \? playersPolitics\(\[blocs\], \[settlement\]\)/.test(src)
        && /const politics = dm \? realm : playersPolitics\(realm, /.test(src),
      'src/pdf/lib/liveWorld.js': (src) => !/\bwizardNews\b/.test(src),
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
      'src/lib/gallery.js': (src) => /chronicle:\s*veilChronicle\(settlement,\s*\(dmFull \? sanitizeChronicle\(row\.chronicle\) : maskChronicleHiddenNames\(sanitizeChronicle\(row\.chronicle\), source\)\)/.test(src)
        && !/\b(wizardNews|pulseHistory|serializeWorldSnapshotPublic)\b/.test(src),
    };
    /** FEED-CURE 2 (C3 (i)): the readers of a save's own event log that read no realm feed, each with the line that proves its
     *  audience is the owner's. A new one fails the census until it is listed here with its proof or reads through the
     *  players' feed. */
    const ownerDetail = () => /m\.generateFoundryModule\(g\.printRecordOf\(settlement, \{ audience: 'owner' \}\)/.test(code('src/components/SettlementDetail.jsx'));
    const ownerPdf = () => /\bdmView: true,/.test(code('src/pdf/SettlementPDF.jsx'));
    const OWNERS_LOG = {
      // The owner's settlement PDF: it prints the owner's record (`printRecordOf(..., { audience: 'owner' })`).
      'src/utils/generateSettlementPDF.js': (src) => /printRecordOf\(normalizeSettlement\(settlement\), \{ audience: 'owner' \}\)/.test(src),
      // The PDF document: its view model is the DM's (`dmView: true`).
      'src/pdf/SettlementPDF.jsx': ownerPdf,
      // The Timeline chapter: mounted by the PDF document alone, whose view model is the DM's.
      'src/pdf/sections/Timeline.jsx': () => ownerPdf() && walk(join(ROOT, 'src')).filter((p) => /from '\.\/sections\/Timeline\.jsx'|sections\/Timeline(\.jsx)?'/.test(code(relative(ROOT, p)))).map((p) => relative(ROOT, p).split('\\').join('/')).join() === 'src/pdf/SettlementPDF.jsx',
      // The view model: its two callers are the PDF document (the DM's) and the Foundry module (the owner's record).
      'src/pdf/lib/viewModel.js': () => ownerPdf() && ownerDetail(),
      // The Foundry module: its one caller hands it the owner's record.
      'src/foundry/generateFoundryModule.js': ownerDetail,
      'src/foundry/journalPages.js': ownerDetail,
    };
    const unread = Object.entries({ ...READS_NONE, ...OWN_CHRONICLE, ...OWNERS_LOG }).filter(([f, holds]) => !rows.includes(f) || !holds(code(f))).map(([f]) => f);
    expect(unread).toEqual([]);
    // A row excused as the owner's reads no realm feed: its excuse covers a save's own log alone.
    expect(Object.keys(OWNERS_LOG).filter((f) => readsRealm(f))).toEqual([]);
    expect(rows.filter((f) => !through.includes(f) && !(f in READS_NONE) && !(f in OWN_CHRONICLE) && !(f in OWNERS_LOG))).toEqual([]);
    // FEED-CURE: the owner's player view of a save (OutputContainer, (a)) and the players' briefs (composers, (b)) joined.
    // FEED-CURE 2: the Power tab's desk (C2) joined.
    // FEED-CURE 8 (W-124 point 3): the players' makers' home joined the surface, and two of its files read a feed, each
    // through the players' feed: `playersFeedAtRest.js` (the players' feed's own home: it is the feed) and
    // `playersChronicleAtRest.js` (the one reader of a realm snapshot's chronicle, through the feed; asserted above).
    expect(through).toEqual(['src/components/OutputContainer.jsx', 'src/components/gallery/mapShareSnapshot.js', 'src/components/map/ChroniclersLetterPanel.jsx', 'src/components/new/powerDeskRead.js', 'src/domain/briefs/composers.js', 'src/domain/display/playersChronicleAtRest.js', 'src/domain/display/playersFeedAtRest.js', 'src/lib/worldExport.js', 'src/utils/generateWorldBook.js']);
    // FEED-CURE 2 (C3): 17 -> 24, the census widened: the Power tab's desk, and the six readers of a save's own log above.
    // FEED-CURE 8 (W-124 points 1 to 3): 24 -> 26, the two rows named above, both real readers the wider surface now sees;
    // the new forms and the walkers' reader add no row of their own. The rise is the chair's to sign.
    expect(rows.length).toBe(26);
  });

  test('(g) every reference to the public projection outside the record at rest is listed with its reason, its count and the line that proves it', () => {
    // FEED-CURE 3 (W): a maker of a players' thing takes the players' record at rest (`playersRecordAtRest`), so a third
    // maker cannot be born on the bare projection. FEED-CURE 4 (W2): the arm counts every REFERENCE, not only a call.
    // In `src`, comments stripped, outside the definition and the one function that makes the record at rest, the
    // projection's name appears only in a listed file, as many times as listed (an import and a call are two); a listed
    // file's reason is proven by its line. Any other appearance fails with its file named, whatever its form: a call, the
    // function handed as a value, a re-export, a namespace member. A form that reaches the projection without spelling
    // its name counts as an appearance too: a namespace import of its module (`import * as`, `export * from`, a dynamic
    // import or a `require` whose result is not destructured by name). An import under another name fails anywhere, and
    // so does a destructuring that renames it.
    const walk = (dir) => readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
    const code = (f) => codeOf(f); // FEED-CURE 8 (W-124 point 1): the walkers' reader
    const OWN = ['src/domain/display/publicSafe.js', 'src/domain/display/playersRecordAtRest.js'];
    /** file -> [its references (FEED-CURE 4: each listed file is its import and its one call), the line that proves its reason] */
    const LISTED = {
      // The players' page at rest itself: the record at rest is defined as what it prints.
      'src/lib/gallery.js': [2, (src) => /export function atRestDossier\(/.test(src) && /const settlement = projectShareVeil\(toPublicSafe\(source, \{\s*full: dmFull,/.test(src)],
      // The share's publish stage, the page's own input: its copy is the owner's (Manage) or is stored as the share's frozen
      // copy, which the page reads as its source and projects and veils again at view time.
      'src/domain/display/galleryVeil.js': [2, (src) => /export function galleryPayloadFor\([^)]*\) \{\s*return\s*\(toPublicSafe\(settlement, \{/.test(src)
        && /const source = share\.mode === 'snapshot' && share\.snapshot \? share\.snapshot : row\.data;/.test(code('src/lib/gallery.js'))],
      // The world export: the projection with `full` is the owner's copy; the players' road is the record at rest.
      'src/lib/worldExport.js': [2, (src) => /dossier: full \? toPublicSafe\(dossier, \{ full \}\) : playersRecordAtRest\(dossier\),/.test(src)],
      // The public stamp's served record: the record at rest's own composition, written inline (the resting share veil
      // over the projection), its expression the one function's own.
      'src/components/new/publicProseCompose.js': [2, (src) => /servedRecord: publicDossier \? null : projectShareVeil\(toPublicSafe\(settlement\), writeShareVeil\(\{\}, \[\]\)\),/.test(src)
        && /return projectShareVeil\(toPublicSafe\(settlement \|\| \{\}\), writeShareVeil\(\{\}, \[\]\)\);/.test(code('src/domain/display/playersRecordAtRest.js'))],
      // The dossier search and the mention index (FEED-CURE 3, P): a players' page (`publicDossier`: a read-only dossier with
      // no save) is handed the record it serves, already projected and veiled, and keeps the projection; the owner's player
      // view is handed the owner's record and reads the record at rest.
      'src/domain/dossier/dossierSearch.js': [2, (src) => /const view = !playerView \? source : viewer\.publicDossier === true \? toPublicSafe\(source\) : playersRecordAtRest\(source\);/.test(src)
        && /enumerateDossierObjects\(publicDossier \? settlement : printRecordOf\(settlement, \{ audience: 'owner' \}\)/.test(code('src/components/dossier/DossierSearchResults.jsx'))
        && /searchDossier\(publicDossier \? settlement : printRecordOf\(settlement, \{ audience: 'owner' \}\)/.test(code('src/components/dossier/DossierSearchBar.jsx'))
        && /const publicDossier = readOnly && !saveId;/.test(code('src/components/OutputContainer.jsx'))],
      'src/domain/dossier/linkMentions.js': [2, (src) => /buildDossierEntityIndex\(viewer\.publicDossier \? toPublicSafe\(settlement \|\| \{\}\) : playersRecordAtRest\(settlement\)\)/.test(src)
        && /const publicDossier = readOnly && !saveId;/.test(code('src/components/OutputContainer.jsx'))],
      // The visibility audit: a constructed literal, its result a pass or a fail; no players' thing.
      'src/domain/display/visibilityAudit.js': [2, (src) => /const covertDossier = toPublicSafe\(\{\s*name: 'Brackwater'/.test(src)],
    };
    const files = walk(join(ROOT, 'src')).map((p) => relative(ROOT, p).split('\\').join('/')).filter((p) => /\.[cm]?[jt]sx?$/.test(p) && !OWN.includes(p));
    // Every appearance (`refsOf`, at the head of this file): the name in any form, and each namespace binding of its module.
    const refs = Object.fromEntries(files.map((f) => [f, refsOf(code(f))]).filter(([, n]) => n > 0));
    const aliased = files.filter((f) => /\b(?:toPublicSafe|publicVeiledRecordOf)\s+as\b|\b(?:toPublicSafe|publicVeiledRecordOf)\s*:/.test(code(f)));
    const unlisted = Object.entries(refs).filter(([f, n]) => !(f in LISTED) || LISTED[f][0] !== n).map(([f, n]) => `${f}: ${n}`);
    const unproven = Object.entries(LISTED).filter(([f, [n, holds]]) => refs[f] !== n || !holds(code(f))).map(([f]) => f);
    expect(Object.keys(refs).length).toBeGreaterThan(0);
    expect(aliased).toEqual([]);
    expect(unlisted).toEqual([]);
    expect(unproven).toEqual([]);
    // FEED-CURE 8 (W-124 point 4): THE PROJECTION'S SIBLING, the owner's record after the root pass
    // (`publicSafe.js :: publicVeiledRecordOf`), counted the same way outside its definition: each appearance in a listed
    // file, with its reason and the line that proves it (each file: its import and its calls).
    const SIBLING_LISTED = {
      // The public stamp: the veiled record it serves the player view's audience-gated readers (no copy on a public dossier).
      'src/components/new/publicProseCompose.js': [2, (src) => /veiledRecord: publicDossier \? null : publicVeiledRecordOf\(settlement\),/.test(src)],
      // The defence desk in the player view: the criminal prose, and the criminal structure it reads, drawn from the veiled record.
      'src/components/new/defenseDeskRead.js': [3, (src) => /defenseCriminalProse\(options\.playerView \? \(options\.veiledRecord \?\? publicVeiledRecordOf\(r\)\) : r,/.test(src)
        && /const read = csd && options\.playerView && !options\.publicDossier \? deriveCriminalStructure\(publicVeiledRecordOf\(settlement\)\) : csd;/.test(src)],
      // The power desk in the player view: its prose and its governance account, drawn from the veiled record.
      'src/components/new/powerDeskRead.js': [3, (src) => /powerStateProse\(options\.playerView \? \(options\.veiledRecord \?\? publicVeiledRecordOf\(s\)\) : s,/.test(src)
        && /const record = options\.playerView \? \(options\.veiledRecord \?\? publicVeiledRecordOf\(settlement\)\) : settlement;/.test(src)],
    };
    const sibling = Object.fromEntries(files.filter((f) => f !== 'src/domain/display/playersRecordAtRest.js').map((f) => [f, refsOf(code(f), 'publicVeiledRecordOf')]).filter(([, n]) => n > 0));
    // A namespace binding of the module reaches the sibling too: a file with one is held at its exact count in both lists.
    expect(Object.entries(sibling).filter(([f, n]) => !(f in SIBLING_LISTED) || SIBLING_LISTED[f][0] !== n).map(([f, n]) => `${f}: ${n}`)).toEqual([]);
    expect(Object.entries(SIBLING_LISTED).filter(([f, [n, holds]]) => sibling[f] !== n || !holds(code(f))).map(([f]) => f)).toEqual([]);
    // The one function makes the record at rest, and is the only caller beside the definition: its file holds its import
    // and that one call, and no other appearance.
    expect(/export function playersRecordAtRest\(settlement\) \{\s*return projectShareVeil\(toPublicSafe\(settlement \|\| \{\}\), writeShareVeil\(\{\}, \[\]\)\);\s*\}/.test(code('src/domain/display/playersRecordAtRest.js'))).toBe(true);
    expect(refsOf(code('src/domain/display/playersRecordAtRest.js'))).toBe(2);
  });
});
