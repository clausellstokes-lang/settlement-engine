/** @vitest-environment node */
/**
 * THE EXPORTS, MADE BY THE PRODUCT'S OWN CODE (PLAIN MEASURE 3, unit 2). A MEASURE, NOT A TEST: it asserts nothing of
 * the product and is run only by `exports-read.mjs` through `exports-read.config.mjs` (its name is one the suite's own
 * include does not match).
 *
 * THE TOWNS: twelve of the golden master's 525 (`tests/helpers/goldenMasterCorpus.js`), two of each size: per size the
 * first row of the grid on riverside ground and the first on desert ground, each with its own culture (the grid's
 * first culture for riverside, its fourth for desert); each BORN as the app births a town (`birthConfig` after
 * `loadGenerationLawPayloads`), as PLAIN MEASURE 2's town-words measure births them.
 * WHAT IS MADE, per town, each by the function the product's own button calls:
 *   - THE PRINTED DOSSIER, `generateSettlementPDF` (the Export sheet's PDF): in a draft the Draft Brief and the Canon
 *     Dossier; once canonized (phase 'canon', an empty event log, no campaign: a settlement canonized alone) the Canon
 *     Dossier, the Timeline Packet and the Campaign State; and the dossier with no variant named, faith locked and a
 *     founder's cover (the one-off purchase's call, with the founder's badge one account more shows). The owner premium, faith unlocked, unless said.
 *   - THE FILE FOR A VIRTUAL TABLETOP, `generateFoundryModule` (the Export sheet's Foundry format), in the same five
 *     variants and phases; its stored zip is written whole.
 *   - THE PLAIN FILE, the library's bulk export (`filesWithoutSeeds` over one saved entry, as `useLibraryBulkSelect`
 *     writes it).
 *   - THE SHARE CARD, `buildShareCardSvg(settlementToShareSummary(s))` (the image export's drawn words).
 * The download step is caught (a stand-in `document` and `URL.createObjectURL`); the PDF renders on the main thread's
 * fallback, as the product does where no worker can be made, with the on-disk fonts registered first (the suite's own
 * byte-render shim). Nothing is read here: `exports-read.mjs` reads the files.
 * Environment: EX_ROOT (the tree read), EX_OUT (a directory), EX_SHARD ("i/n"), EX_LIMIT (towns per shard).
 */
import { beforeAll, describe, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { Font } from '@react-pdf/renderer';

const ROOT = process.env.EX_ROOT;
const OUT = process.env.EX_OUT;
const [SHARD, SHARDS] = (process.env.EX_SHARD || '0/1').split('/').map(Number);
const LIMIT = Number(process.env.EX_LIMIT || 0);
const FONT_DIR = path.join(ROOT, 'public/fonts');
Font.register({ family: 'Lora', fonts: [
  { src: path.join(FONT_DIR, 'Lora-Regular.ttf'), fontWeight: 400 },
  { src: path.join(FONT_DIR, 'Lora-Bold.ttf'), fontWeight: 700 },
  { src: path.join(FONT_DIR, 'Lora-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
  { src: path.join(FONT_DIR, 'Lora-BoldItalic.ttf'), fontWeight: 700, fontStyle: 'italic' },
] });
Font.register({ family: 'Nunito', fonts: [
  { src: path.join(FONT_DIR, 'Nunito-Regular.ttf'), fontWeight: 400 },
  { src: path.join(FONT_DIR, 'Nunito-Bold.ttf'), fontWeight: 700 },
  { src: path.join(FONT_DIR, 'Nunito-ExtraBold.ttf'), fontWeight: 800 },
  { src: path.join(FONT_DIR, 'Nunito-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
] });

// The download, caught: the last blob handed to URL.createObjectURL is the file.
let lastBlob = null;
globalThis.URL.createObjectURL = (b) => { lastBlob = b; return 'blob:measure'; };
globalThis.URL.revokeObjectURL = () => {};
globalThis.document = globalThis.document || {
  createElement: () => ({ click() {}, remove() {}, set href(v) {}, set download(v) {} }),
  body: { appendChild() {}, removeChild() {} },
};

let mods;
beforeAll(async () => {
  const imp = (p) => import(path.join(ROOT, p));
  const [pipe, dens, corpus, voicesMod, store, pdf, foundry, seeds, share] = await Promise.all([
    imp('src/generators/generateSettlementPipeline.js'),
    imp('src/domain/density/densityCreateBoundary.js'),
    imp('tests/helpers/goldenMasterCorpus.js'),
    imp('src/components/primitives/CardVoice.jsx'),
    imp('src/store/index.js'),
    imp('src/utils/generateSettlementPDF.js'),
    imp('src/foundry/generateFoundryModule.js'),
    imp('src/lib/exportSeedStrip.js'),
    imp('src/lib/shareImage.js'),
  ]);
  const printRecord = await imp('src/domain/display/printRecord.js');
  await dens.loadGenerationLawPayloads();
  await voicesMod.loadVoices();
  mods = { pipe, dens, corpus, store, pdf, foundry, seeds, share, printRecord };
}, 600_000);

/** The twelve: per size, the first riverside row of the first culture and the first desert row of the fourth. */
function twelve(corpus) {
  const rows = corpus.goldenCorpus();
  const cultures = [...new Set(rows.map((r) => r.culture))];
  const out = [];
  for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
    for (const [terrain, ci] of [['riverside', 0], ['desert', 3]]) {
      const r = rows.find((c) => c.settType === size && c.terrainOverride === terrain && c.culture === cultures[ci]);
      if (r) out.push(r);
    }
  }
  return out;
}

const PDFS = [
  ['pdf:draft:draft_brief', { phase: 'draft', variant: 'draft_brief', faithUnlocked: true }],
  ['pdf:draft:canon_dossier', { phase: 'draft', variant: 'canon_dossier', faithUnlocked: true }],
  ['pdf:canon:canon_dossier', { phase: 'canon', variant: 'canon_dossier', faithUnlocked: true }],
  ['pdf:canon:timeline_packet', { phase: 'canon', variant: 'timeline_packet', faithUnlocked: true }],
  ['pdf:canon:campaign_state', { phase: 'canon', variant: 'campaign_state', faithUnlocked: true }],
  ['pdf:draft:faith_locked_founder', { isAnonymous: false, isFounder: true }],
];
const MODULES = PDFS.slice(0, 5).map(([id, o]) => [id.replace(/^pdf/, 'foundry'), o]);

const blobBytes = async (b) => Buffer.from(await b.arrayBuffer());

describe('the exports, made', () => {
  it('makes every export of the shard', async () => {
    const { corpus, dens, pipe, store, pdf, foundry, seeds, share, printRecord } = mods;
    const take = twelve(corpus).filter((_, i) => i % SHARDS === SHARD);
    const rows = LIMIT ? take.slice(0, LIMIT) : take;
    fs.mkdirSync(OUT, { recursive: true });
    const base = store.useStore.getState();
    const log = path.join(OUT, `made-${SHARD}.jsonl`);
    fs.writeFileSync(log, '');
    for (const cfg of rows) {
      const key = corpus.keyOf(cfg);
      const slug = `${cfg.settType}-${cfg.terrainOverride}`;
      const { _seed, ...config } = cfg;
      const s = pipe.generateSettlementPipeline(dens.birthConfig(config), null, { seed: _seed, customContent: {} });
      store.useStore.setState({ settlement: s, auth: { ...base.auth, tier: 'premium', role: 'user', user: { id: 'measure-owner' } } });
      const made = { key, slug, name: s.name, files: [], errors: [] };
      const write = (name, bytes) => { const f = path.join(OUT, slug, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, bytes); made.files.push(path.relative(OUT, f)); };
      for (const [id, opt] of PDFS) {
        lastBlob = null;
        const t0 = Date.now();
        try {
          await pdf.generateSettlementPDF(s, { eventLog: [], systemState: null, campaign: null, now: '2026-12-14', creationDate: new Date('2026-12-14T00:00:00Z'), ...opt });
          write(`${id.replace(/:/g, '__')}.pdf`, await blobBytes(lastBlob));
        } catch (e) { made.errors.push(`${id}: ${String(e?.message || e).split('\n')[0]}`); }
        made[`ms:${id}`] = Date.now() - t0;
      }
      for (const [id, opt] of MODULES) {
        lastBlob = null;
        try {
          await foundry.generateFoundryModule(printRecord.printRecordOf(s, { audience: 'owner' }), { eventLog: [], systemState: null, campaign: null, ...opt });
          write(`${id.replace(/:/g, '__')}.zip`, await blobBytes(lastBlob));
        } catch (e) { made.errors.push(`${id}: ${String(e?.message || e).split('\n')[0]}`); }
      }
      try {
        const entry = { id: `measure-${slug}`, name: s.name, settlement: s, phase: 'draft', createdAt: '2026-12-14T00:00:00.000Z', updatedAt: '2026-12-14T00:00:00.000Z' };
        write('plain__library.json', JSON.stringify(seeds.filesWithoutSeeds({ saves: [entry] }).saves, null, 2));
      } catch (e) { made.errors.push(`plain: ${String(e?.message || e).split('\n')[0]}`); }
      try {
        write('card__share.svg', share.buildShareCardSvg(share.settlementToShareSummary(s)));
      } catch (e) { made.errors.push(`card: ${String(e?.message || e).split('\n')[0]}`); }
      fs.appendFileSync(log, JSON.stringify(made) + '\n');
    }
  });
});
