/**
 * @vitest-environment node
 *
 * EXPORTS CHECK 1: the reader's tool. It is NOT a test and asserts nothing about the product: it makes each export
 * through the export's own entry point, for towns a person can make today and for towns carrying data that only an
 * open door could have made, writes every file to EXPORTS_OUT, and takes each file's text out with `pdftotext`
 * (poppler) so that `searchClosed.mjs` can search it. It changes no source.
 *
 * Run from the repository's root (`npm ci` first; `pdftotext` on the PATH):
 *   EXPORTS_OUT=/some/dir EXPORTS_ONLY=worldbook,campaign \
 *     npx vitest run --config docs/chair/2026-12-13/nineteenth/exports-check/tools/vitest.tools.config.mjs
 * EXPORTS_ONLY takes any of: worldbook, campaign, settlement, json, foundry, card (default: all).
 * The towns and campaigns it makes are listed in TOWNS.md beside this file.
 */
import { describe, test, vi } from 'vitest';
import { mkdirSync, writeFileSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import React from 'react';
import { Font } from '@react-pdf/renderer';

// Analytics and research capture are sinks the exporters call after the file is made; they are silenced so no
// request leaves the container. Nothing an export prints passes through them.
vi.mock('../../../../../../src/lib/analytics.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, track: () => {} };
});
vi.mock('../../../../../../src/lib/researchCapture.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, captureFingerprint: () => {} };
});

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../../../..');
const OUT = resolve(process.env.EXPORTS_OUT || join(os.tmpdir(), 'exports-check-out'));
const ONLY = new Set((process.env.EXPORTS_ONLY || 'worldbook,campaign,settlement,json,foundry,card').split(','));
const FONT_DIR = join(ROOT, 'public/fonts');

// The dossier's faces, from disk, before src/pdf/theme.js registers its URLs (the same shim as
// tests/pdf/fullDocByteRender.test.js: the first-registered source wins and Node cannot fetch `/fonts/...`).
Font.register({
  family: 'Lora',
  fonts: [
    { src: join(FONT_DIR, 'Lora-Regular.ttf'), fontWeight: 400 },
    { src: join(FONT_DIR, 'Lora-Bold.ttf'), fontWeight: 700 },
    { src: join(FONT_DIR, 'Lora-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
    { src: join(FONT_DIR, 'Lora-BoldItalic.ttf'), fontWeight: 700, fontStyle: 'italic' },
  ],
});
Font.register({
  family: 'Nunito',
  fonts: [
    { src: join(FONT_DIR, 'Nunito-Regular.ttf'), fontWeight: 400 },
    { src: join(FONT_DIR, 'Nunito-Bold.ttf'), fontWeight: 700 },
    { src: join(FONT_DIR, 'Nunito-ExtraBold.ttf'), fontWeight: 800 },
    { src: join(FONT_DIR, 'Nunito-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
  ],
});

/** The embedded book face, read from disk (the seam tests/helpers/bookFaceLoader.js documents). */
const loadFace = async (face) => {
  const { readFileSync } = await import('node:fs');
  return new Uint8Array(readFileSync(join(FONT_DIR, face.file)));
};

function pdfText(pdfPath) {
  const txt = pdfPath.replace(/\.pdf$/, '.txt');
  execFileSync('pdftotext', ['-enc', 'UTF-8', pdfPath, txt]);
  return txt;
}

// -- THE TOWNS (TOWNS.md) ------------------------------------------------------------------------------------------
// TODAY: made by the generation pipeline from a configuration the Create page offers, with no custom content (the
// door is closed), normalized as every save is. Each is saved, canonized and put in a campaign made today.
const TODAY = [
  { key: 'village', config: { settType: 'village', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' } },
  { key: 'metropolis', config: { settType: 'metropolis', culture: 'mediterranean', terrain: 'coastal', tradeRouteAccess: 'port' } },
  { key: 'thorp', config: { settType: 'thorp', culture: 'norse', terrain: 'tundra', tradeRouteAccess: 'none' } },
];

async function makeTodayTowns() {
  const { generateSettlementPipeline } = await import('../../../../../../src/generators/generateSettlementPipeline.js');
  const { normalizeSettlement } = await import('../../../../../../src/domain/normalizeSettlement.js');
  return TODAY.map(({ key, config }) => {
    const settlement = normalizeSettlement(
      generateSettlementPipeline(config, null, { seed: `xc1-${key}`, customContent: {} }),
    );
    return { id: `xc1-${key}`, name: settlement.name, tier: settlement.tier, phase: 'canon', settlement };
  });
}

/** A campaign as the Library makes one today (store/campaignImportedCreation.js :: buildNewCampaign). */
async function makeTodayCampaign(saves, name) {
  const { buildNewCampaign } = await import('../../../../../../src/store/campaignImportedCreation.js');
  return buildNewCampaign({ auth: { tier: 'premium' }, customContent: {} }, name, { settlementIds: saves.map((s) => s.id) });
}

/** The same campaign after the folder's Import (open today) took a chronicle of table events, as
 *  campaignSlice.js :: importTableEvents writes them: one record of each band. */
async function withImportedChronicle(campaign, saves) {
  const { buildTableEvent, tableEventToNewsEntry } = await import('../../../../../../src/domain/tableEvents.js');
  const { ensureWizardNewsFeed, appendWizardNewsEntries } = await import('../../../../../../src/domain/region/index.js');
  const now = '2026-12-13T00:00:00.000Z';
  const ids = saves.map((s) => s.id);
  const records = [
    buildTableEvent({ kind: 'incident', band: 'minor', tick: 2, targets: { settlementIds: [ids[0]] }, flavor: 'The party set the mill on fire.' }),
    buildTableEvent({ kind: 'structure-harm', band: 'moderate', tick: 5, targets: { settlementIds: [ids[1]] }, flavor: '' }),
    buildTableEvent({ kind: 'supply-loss', band: 'major', tick: 9, targets: { settlementIds: [ids[2]] }, flavor: 'Raiders burned the grain barges.' }),
  ];
  const feed = ensureWizardNewsFeed(campaign.wizardNews, { now });
  return { ...campaign, wizardNews: appendWizardNewsEntries(feed, records.map(tableEventToNewsEntry), { now }) };
}

/** Two saves linked as the Library's "Link a Neighbouring Settlement" card links them: a copy, line for line, of
 *  SettlementsPanel.jsx :: handleLink (520-575), which asks no door. */
async function linkNeighbours(saves, aId, bId, relType) {
  const { relationshipDefinition, relationshipLinkMetadata } = await import('../../../../../../src/domain/relationships/canonicalRelationship.js');
  const { buildInterSettlementNPCs } = await import('../../../../../../src/domain/relationships/neighbourBackLink.js');
  const { generateCrossSettlementConflictsDeterministic } = await import('../../../../../../src/generators/crossSettlementConflicts.js');
  const { withSettlementChanges } = await import('../../../../../../src/components/settlements/helpers.js');
  const detail = saves.find((s) => s.id === aId);
  const linkedSave = saves.find((s) => s.id === bId);
  const definition = relationshipDefinition(relType || 'neutral', detail.id, linkedSave.id);
  const resolvedRelType = definition.relationshipType;
  const linkId = `link_${detail.id}_${linkedSave.id}`;
  const currentNeighbourEntry = {
    id: linkedSave.id, linkId, name: linkedSave.name, neighbourName: linkedSave.name,
    neighbourTier: linkedSave.tier, tier: linkedSave.tier,
    ...relationshipLinkMetadata(definition, definition.sourceRole),
    description: `Manually linked as ${definition.sourceRole.replace(/_/g, ' ')}.`, bidirectional: true,
  };
  const partnerNeighbourEntry = {
    id: detail.id, linkId, name: detail.settlement.name, neighbourName: detail.settlement.name,
    neighbourTier: detail.settlement.tier || detail.tier, tier: detail.tier,
    ...relationshipLinkMetadata(definition, definition.targetRole),
    description: `${detail.settlement.name} is linked as ${definition.targetRole.replace(/_/g, ' ')}.`, bidirectional: true,
  };
  const { forA: currentNpcs, forB: partnerNpcs } = buildInterSettlementNPCs(detail.settlement, linkedSave.settlement, resolvedRelType, linkId);
  const { forA: currentConflicts, forB: partnerConflicts } = generateCrossSettlementConflictsDeterministic(detail.settlement, linkedSave.settlement, resolvedRelType, linkId);
  return saves.map((save) => {
    if (save.id === detail.id) {
      return withSettlementChanges(save, {
        neighbourNetwork: [...(detail.settlement.neighbourNetwork || []), currentNeighbourEntry],
        interSettlementRelationships: [...(detail.settlement.interSettlementRelationships || []), ...currentNpcs, ...currentConflicts],
      });
    }
    if (save.id === linkedSave.id) {
      const existingNetwork = save.settlement?.neighbourNetwork || [];
      const existingRelationships = save.settlement?.interSettlementRelationships || [];
      return withSettlementChanges(save, {
        neighbourNetwork: [partnerNeighbourEntry, ...existingNetwork.filter((n) => String(n.id) !== String(detail.id))],
        interSettlementRelationships: [...existingRelationships.filter((r) => r.linkId !== linkId), ...partnerNpcs, ...partnerConflicts],
      });
    }
    return save;
  });
}

/** OLDER DATA, built BY HAND in the shapes the readers read (it is NOT made by running the Realm): what only the
 *  Realm's canonize and advances write. worldState.canonizedAt (written only by campaignSpatialCanonize.js:183 and
 *  campaignWorldPulseDeferred.js:326, both the Realm's), a siege (warStatus.js :: liveSieges reads deployments), war
 *  weariness and a pantheon seat (the fixture of tests/pdf/campaignPdfLivingWorld.test.js), and two advance headlines. */
function withOlderRealm(campaign, saves) {
  const [a, b, c] = saves.map((s) => s.id);
  return {
    ...campaign,
    wizardNews: {
      ...(campaign.wizardNews || {}),
      currentTick: 8,
      entries: [
        ...((campaign.wizardNews && campaign.wizardNews.entries) || []),
        { id: 'xc1-news-1', tick: 7, scope: 'realm', significance: 'major', severity: 3, kind: 'applied', source: 'world',
          headline: `${saves[1].name} marches on ${saves[2].name}`, summary: `The host of ${saves[1].name} has invested ${saves[2].name}.`,
          settlementIds: [b, c], tags: ['war'] },
        { id: 'xc1-news-2', tick: 6, scope: 'realm', significance: 'major', severity: 2, kind: 'applied', source: 'world',
          headline: `Grain prices rise in ${saves[0].name}`, summary: 'The harvest failed along the river.', settlementIds: [a], tags: ['trade'] },
      ],
    },
    worldState: {
      ...(campaign.worldState || {}),
      canonizedAt: '2026-01-01T00:00:00.000Z',
      tick: 8,
      deployments: { [b]: { targetId: c } },
      warExhaustion: { [b]: 0.82 },
      pantheon: { 'deity:war': { seats: 3, tier: 'major', wins: 2, losses: 0 } },
    },
  };
}

/** Every export the owner's own World Book and campaign PDF are handed: the print record of each save
 *  (CampaignFolder.jsx:7-16). */
async function printSaves(saves) {
  const { printRecordOf } = await import('../../../../../../src/domain/display/printRecord.js');
  return saves.map((v) => ({ ...v, settlement: printRecordOf(v.settlement, { audience: 'owner' }) }));
}

/** jsPDF's Node build saves into the working directory: run the painter there, then move the file into OUT. */
async function inOut(dir, run) {
  mkdirSync(dir, { recursive: true });
  const before = new Set(readdirSync(dir));
  const cwd = process.cwd();
  process.chdir(dir);
  try { await run(); } finally { process.chdir(cwd); }
  return readdirSync(dir).filter((f) => !before.has(f) && f.endsWith('.pdf')).map((f) => join(dir, f));
}

const RUNS = [];
function record(exportName, subject, file) {
  RUNS.push({ exportName, subject, file, text: file.endsWith('.pdf') ? pdfText(file) : file });
}

describe('EXPORTS CHECK 1: make every export and take its text out', () => {
  test('the exports', async () => {
    rmSync(OUT, { recursive: true, force: true });
    mkdirSync(OUT, { recursive: true });
    const towns = await makeTodayTowns();
    const campaign = await makeTodayCampaign(towns, 'The Exports Check');
    const imported = await withImportedChronicle(campaign, towns);
    let linkedTowns = await linkNeighbours(towns, towns[0].id, towns[1].id, 'trade_partner');
    linkedTowns = await linkNeighbours(linkedTowns, towns[1].id, towns[2].id, 'rival');
    const older = withOlderRealm(imported, linkedTowns);
    const printedToday = await printSaves(towns);
    const printedLinked = await printSaves(linkedTowns);
    // [key, campaign, the saves it is handed]
    const campaigns = [
      ['today', campaign, printedToday],
      ['today-imported', imported, printedToday],
      ['today-linked', imported, printedLinked],
      ['older', older, printedLinked],
    ];

    if (ONLY.has('worldbook')) {
      const { generateWorldBook } = await import('../../../../../../src/utils/generateWorldBook.js');
      for (const [ckey, c, printed] of campaigns) {
        for (const mode of ['dm', 'player']) {
          for (const faithUnlocked of [false, true]) {
            const dir = join(OUT, 'worldbook', `${ckey}-${mode}-${faithUnlocked ? 'faith' : 'nofaith'}`);
            const files = await inOut(dir, () => generateWorldBook(c, printed, { mode, faithUnlocked, now: '12/13/2026', loadFace }));
            for (const f of files) record('E5 World Book', `${ckey} ${mode} faith=${faithUnlocked}`, f);
          }
        }
      }
    }

    if (ONLY.has('campaign')) {
      const { generateCampaignPDF } = await import('../../../../../../src/utils/generateCampaignPDF.js');
      for (const [ckey, c, printed] of campaigns) {
        for (const faithUnlocked of [false, true]) {
          const dir = join(OUT, 'campaign', `${ckey}-${faithUnlocked ? 'faith' : 'nofaith'}`);
          const files = await inOut(dir, () => generateCampaignPDF(c, printed, { faithUnlocked, now: '12/13/2026', loadFace }));
          for (const f of files) record('E4 campaign PDF', `${ckey} faith=${faithUnlocked}`, f);
        }
      }
    }

    if (ONLY.has('settlement')) {
      // THE REAL ENTRY POINT. Node has no `Worker`, so generateSettlementPDF takes its own main-thread fallback
      // (react-pdf's `pdf(...).toBlob()`); the Blob is caught where the function hands it to the download link.
      const { generateSettlementPDF } = await import('../../../../../../src/utils/generateSettlementPDF.js');
      const { deriveSystemState } = await import('../../../../../../src/domain/state/deriveSystemState.js');
      let caught = null;
      const realCreate = URL.createObjectURL;
      const realRevoke = URL.revokeObjectURL;
      globalThis.document = {
        createElement: () => ({ click() {}, set href(_v) {}, set download(v) { if (caught) caught.name = v; } }),
        body: { appendChild() {}, removeChild() {} },
      };
      URL.createObjectURL = (blob) => { caught = { blob }; return 'blob:exports-check'; };
      URL.revokeObjectURL = () => {};
      const exportOne = async (dir, settlement, opts) => {
        caught = null;
        await generateSettlementPDF(settlement, opts);
        mkdirSync(dir, { recursive: true });
        const file = join(dir, caught.name);
        writeFileSync(file, Buffer.from(await caught.blob.arrayBuffer()));
        return file;
      };
      /** The saved page's campaign, as resolveExportSeam.js:24-56 builds it for a town in a campaign. */
      const seamFor = (c, saves, saveId) => ({
        settlementId: saveId,
        worldState: c.worldState || null,
        regionalGraph: c.regionalGraph || (c.worldState && c.worldState.regionalGraph) || null,
        settlements: saves,
        nameById: Object.fromEntries(saves.map((e) => [String(e.id), e.name])),
      });
      try {
        // (a) The Library card's export of a draft (SettlementCard.jsx:168-171): no campaign, no state.
        for (const t of towns) {
          const f = await exportOne(join(OUT, 'settlement', `card-draft-${t.id}`), t.settlement, { phase: 'draft', customTraditions: null });
          record('E1 settlement PDF', `${t.id} Library card, draft`, f);
        }
        // (b) The saved page's export (SettlementDetail.jsx:414-440) of a canon town in a campaign made today, its
        // towns linked by the Library's card; every variant; the faith seam open (a Cartographer).
        for (const t of linkedTowns) {
          for (const variant of ['canon_dossier', 'draft_brief', 'timeline_packet', 'campaign_state']) {
            const f = await exportOne(join(OUT, 'settlement', `page-canon-${variant}-${t.id}`), t.settlement, {
              systemState: deriveSystemState(t.settlement), eventLog: [], phase: 'canon',
              campaign: seamFor(imported, linkedTowns, t.id), faithUnlocked: true, variant, isFounder: false,
              customTraditions: null,
            });
            record('E1 settlement PDF', `${t.id} saved page, canon, ${variant}, campaign today-linked`, f);
          }
        }
        // (c) OLDER DATA: the same towns in the `older` campaign (its Realm data built by hand, TOWNS.md).
        for (const t of linkedTowns) {
          for (const variant of ['canon_dossier', 'campaign_state']) {
            const f = await exportOne(join(OUT, 'settlement', `older-${variant}-${t.id}`), t.settlement, {
              systemState: deriveSystemState(t.settlement), eventLog: [], phase: 'canon',
              campaign: seamFor(older, linkedTowns, t.id), faithUnlocked: true, variant, isFounder: false,
              customTraditions: null,
            });
            record('E1 settlement PDF', `${t.id} saved page, canon, ${variant}, campaign older`, f);
          }
        }
      } finally {
        URL.createObjectURL = realCreate;
        URL.revokeObjectURL = realRevoke;
        delete globalThis.document;
      }
    }

    if (ONLY.has('json')) {
      // E2: the Library's bulk "Export JSON", written exactly as useLibraryBulkSelect.js:98-127 writes it, over save
      // entries shaped as the store persists them (lib/saves.js :: mutationRow's fields; the campaignState of
      // store/settlementSliceHelpers.js :: pickleCampaignState for a canon town).
      const { filesWithoutSeeds } = await import('../../../../../../src/lib/exportSeedStrip.js');
      const { pickleCampaignState } = await import('../../../../../../src/store/settlementSliceHelpers.js');
      const { deriveSystemState } = await import('../../../../../../src/domain/state/deriveSystemState.js');
      const at = '2026-12-13T00:00:00.000Z';
      const entryOf = (t) => ({
        id: t.id, name: t.name, tier: t.tier, settlement: t.settlement, config: t.settlement.config || null,
        seed: t.id, aiData: null,
        campaignState: pickleCampaignState({ phase: 'canon', eventLog: [], systemState: deriveSystemState(t.settlement), generatedAt: at, canonizedAt: at }, { now: at }),
      });
      for (const [key, list] of [['today', towns], ['today-linked', linkedTowns]]) {
        const dir = join(OUT, 'json', key);
        mkdirSync(dir, { recursive: true });
        const file = join(dir, `settlements-export-${list.length}.json`);
        const saves = filesWithoutSeeds({ saves: list.map(entryOf) }).saves;
        writeFileSync(file, JSON.stringify(saves, null, 2));
        // The sentences the file stores: every string value holding a space, with its path (a field's NAME is no
        // sentence, start file point 4).
        const lines = [];
        const keys = new Map(); // key path with [] for indices -> { n, nonEmpty }
        const walk = (v, path) => {
          const norm = path.replace(/\[\d+\]/g, '[]');
          if (path) {
            const k = keys.get(norm) || { n: 0, nonEmpty: 0 };
            k.n += 1;
            const empty = v == null || v === '' || (Array.isArray(v) && v.length === 0) || (typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0);
            if (!empty) k.nonEmpty += 1;
            keys.set(norm, k);
          }
          if (typeof v === 'string') { if (/\s/.test(v)) lines.push(`${path}\t${v.replace(/\s+/g, ' ')}`); return; }
          if (Array.isArray(v)) { v.forEach((x, i) => walk(x, `${path}[${i}]`)); return; }
          if (v && typeof v === 'object') { for (const [k2, x] of Object.entries(v)) walk(x, path ? `${path}.${k2}` : k2); }
        };
        walk(saves, '');
        const txt = file.replace(/\.json$/, '.txt');
        writeFileSync(txt, lines.join('\n'));
        writeFileSync(file.replace(/\.json$/, '.keys.json'), JSON.stringify(Object.fromEntries(keys), null, 1));
        record('E2 Library JSON', `${key} (${list.length} saves)`, txt);
      }
      // E3: the Account page's "Export my data", by its pure builder (lib/accountData.js :: buildAccountExport),
      // over a store snapshot of a Cartographer holding the linked towns and the campaign made today with its imported
      // chronicle; no custom content (the door is closed); a placeholder identity, never a real account.
      const { buildAccountExport } = await import('../../../../../../src/lib/accountData.js');
      try {
        const payload = buildAccountExport({
          auth: { user: { id: 'reader-0000', email: 'reader@example.invalid' }, tier: 'premium' },
          savedSettlements: linkedTowns.map(entryOf),
          campaigns: [imported],
          customContent: {},
          serviceRecords: null,
        });
        const dir = join(OUT, 'json', 'account');
        mkdirSync(dir, { recursive: true });
        const file = join(dir, 'account-export.json');
        writeFileSync(file, JSON.stringify(payload, null, 2));
        const lines = [];
        const walkA = (v, path) => {
          if (typeof v === 'string') { if (/\s/.test(v)) lines.push(`${path}\t${v.replace(/\s+/g, ' ')}`); return; }
          if (Array.isArray(v)) { v.forEach((x, i) => walkA(x, `${path}[${i}]`)); return; }
          if (v && typeof v === 'object') { for (const [k2, x] of Object.entries(v)) walkA(x, path ? `${path}.${k2}` : k2); }
        };
        walkA(payload, '');
        const txt = file.replace(/\.json$/, '.txt');
        writeFileSync(txt, lines.join('\n'));
        record('E3 account JSON', 'linked towns + campaign today-imported', txt);
      } catch (err) {
        writeFileSync(join(OUT, 'json', 'account-error.txt'), String(err && (err.stack || err.message || err)));
      }
    }

    if (ONLY.has('foundry')) {
      // E6: the Foundry module, by its own entry point, handed what SettlementDetail.jsx:16-19, 414-427 hands it
      // (the owner's print record; the saved page's options). The zip is caught where it is handed to the download
      // link, unpacked (python3's zipfile), and every file's text is kept with its HTML tags taken out.
      const { generateFoundryModule } = await import('../../../../../../src/foundry/generateFoundryModule.js');
      const { printRecordOf } = await import('../../../../../../src/domain/display/printRecord.js');
      const { deriveSystemState } = await import('../../../../../../src/domain/state/deriveSystemState.js');
      const { readFileSync: rf, readdirSync: rd, statSync } = await import('node:fs');
      let caught = null;
      const realCreate = URL.createObjectURL;
      const realRevoke = URL.revokeObjectURL;
      globalThis.document = {
        createElement: () => ({ click() {}, set href(_v) {}, set download(v) { if (caught) caught.name = v; } }),
        body: { appendChild() {}, removeChild() {} },
      };
      URL.createObjectURL = (blob) => { caught = { blob }; return 'blob:exports-check'; };
      URL.revokeObjectURL = () => {};
      const seam = (c, saves, saveId) => ({
        settlementId: saveId, worldState: c.worldState || null,
        regionalGraph: c.regionalGraph || (c.worldState && c.worldState.regionalGraph) || null,
        settlements: saves, nameById: Object.fromEntries(saves.map((e) => [String(e.id), e.name])),
      });
      const listFiles = (dir) => rd(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? listFiles(join(dir, f)) : [join(dir, f)]));
      try {
        const cases = [];
        for (const t of linkedTowns) for (const variant of ['canon_dossier', 'campaign_state']) cases.push(['today-linked', imported, t, variant]);
        for (const t of linkedTowns) cases.push(['older', older, t, 'canon_dossier']);
        for (const [ckey, c, t, variant] of cases) {
          caught = null;
          await generateFoundryModule(printRecordOf(t.settlement, { audience: 'owner' }), {
            systemState: deriveSystemState(t.settlement), eventLog: [], phase: 'canon',
            campaign: seam(c, linkedTowns, t.id), faithUnlocked: true, variant,
          });
          const dir = join(OUT, 'foundry', `${ckey}-${variant}-${t.id}`);
          mkdirSync(dir, { recursive: true });
          const zip = join(dir, caught.name);
          writeFileSync(zip, Buffer.from(await caught.blob.arrayBuffer()));
          const unpacked = join(dir, 'unpacked');
          execFileSync('python3', ['-I', '-c', 'import sys,zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])', zip, unpacked]);
          const text = listFiles(unpacked).map((f) => `=== ${f.slice(unpacked.length + 1)}\n${rf(f, 'utf8')
            .replace(/<[^>]+>/g, ' ').replace(/\\n/g, '\n').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"')}`).join('\n');
          const txt = join(dir, `${caught.name}.txt`);
          writeFileSync(txt, text);
          record('E6 Foundry module', `${t.id} ${variant}, campaign ${ckey}`, txt);
        }
      } finally {
        URL.createObjectURL = realCreate;
        URL.revokeObjectURL = realRevoke;
        delete globalThis.document;
      }
    }

    if (ONLY.has('card')) {
      // E7: the share card. Its PNG is the SVG `buildShareCardSvg` draws, rasterized in the browser
      // (lib/shareImage.js:174-235); the words are the SVG's, so the SVG is made here by the same summary the page
      // hands it (SettlementDetail.jsx:472, settlementToShareSummary) and its <text> runs are kept.
      const { buildShareCardSvg, settlementToShareSummary } = await import('../../../../../../src/lib/shareImage.js');
      for (const t of towns) {
        const dir = join(OUT, 'card', t.id);
        mkdirSync(dir, { recursive: true });
        const svg = buildShareCardSvg(settlementToShareSummary(t.settlement));
        writeFileSync(join(dir, 'card.svg'), svg);
        const words = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
        writeFileSync(join(dir, 'card.txt'), words.join('\n'));
        record('E7 share card', t.id, join(dir, 'card.txt'));
      }
    }

    writeFileSync(join(OUT, 'RUNS.json'), JSON.stringify(RUNS, null, 1));
    writeFileSync(join(OUT, 'TOWNS.json'), JSON.stringify({
      towns: towns.map((t) => ({ id: t.id, name: t.name, tier: t.tier, population: t.settlement.population })),
      campaigns: campaigns.map(([k, c, p]) => ({
        key: k, name: c.name, members: c.settlementIds, news: (c.wizardNews?.entries || []).length,
        links: p.reduce((n, s) => n + ((s.settlement && s.settlement.neighbourNetwork) || []).length, 0),
        realmCanonized: !!(c.worldState && c.worldState.canonizedAt),
      })),
    }, null, 1));
    // eslint-disable-next-line no-console
    console.log(`EXPORTS CHECK 1: ${RUNS.length} files in ${OUT}`);
    void renameSync;
  });
});
