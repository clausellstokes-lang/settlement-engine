/**
 * @vitest-environment node
 *
 * PRINTED MEASURE 1: the measuring tool. It is NOT a test and asserts nothing about the product. It makes:
 *   (1) THE FIELD: 528 born towns (6 tiers x 11 cultures x plain and with the dial x 4 seeds, the players' gain
 *       measure's recipe, seeds `pm1-<tier>-<culture>-<p|d>-<0..3>`), normalized as a save is, and counts on each
 *       the cards, the cards with a roots' line and with a bond's line (the very functions the maker's page prints
 *       from: `domain/voices/roots.js :: rootsLineOf`, `domain/voices/bonds.js :: bondLineOf`) and the town's own
 *       rumors by kind (`domain/rumors/townRumors.js :: townRumorsOf`, `domain/rumors/rumorWords.js ::
 *       townRumorWordsOf`). Written to OUT/FIELD.json.
 *   (2) THE PRINTS: three towns made today (village, metropolis, thorp) printed by each print's own entry point,
 *       as its caller hands it the record: the settlement's PDF (the Library card's draft and the saved page's four
 *       variants), the Foundry module, the campaign PDF, the World Book and the Player Book. Each file's text is
 *       taken out (`pdftotext`; the Foundry zip unpacked), and for each town the tool counts how many of its roots'
 *       lines, bond's lines, rumors' tellings and rumors' "heard" lines stand in each print, and, as the matcher's
 *       control, how many of the quotes the dossier prints (`voicePlan.js :: printedQuotesOf`). Written to
 *       OUT/PRINTS.json.
 * It changes no source.
 *
 * Run from the repository's root (`npm ci` first; `pdftotext` and `python3` on the PATH):
 *   PM_OUT=/some/dir PM_ONLY=field,prints \
 *     npx vitest run --config docs/chair/2026-12-14/twentieth/printed-measure/tools/vitest.tools.config.mjs
 */
import { describe, test, vi } from 'vitest';
import { mkdirSync, writeFileSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { Font } from '@react-pdf/renderer';

// Analytics and research capture are sinks the exporters call after the file is made; silenced so no request leaves.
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
const OUT = resolve(process.env.PM_OUT || join(os.tmpdir(), 'printed-measure-out'));
const ONLY = new Set((process.env.PM_ONLY || 'field,prints').split(','));
const FONT_DIR = join(ROOT, 'public/fonts');

// The dossier's faces from disk (the shim of tests/pdf/fullDocByteRender.test.js).
Font.register({ family: 'Lora', fonts: [
  { src: join(FONT_DIR, 'Lora-Regular.ttf'), fontWeight: 400 },
  { src: join(FONT_DIR, 'Lora-Bold.ttf'), fontWeight: 700 },
  { src: join(FONT_DIR, 'Lora-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
  { src: join(FONT_DIR, 'Lora-BoldItalic.ttf'), fontWeight: 700, fontStyle: 'italic' },
] });
Font.register({ family: 'Nunito', fonts: [
  { src: join(FONT_DIR, 'Nunito-Regular.ttf'), fontWeight: 400 },
  { src: join(FONT_DIR, 'Nunito-Bold.ttf'), fontWeight: 700 },
  { src: join(FONT_DIR, 'Nunito-ExtraBold.ttf'), fontWeight: 800 },
  { src: join(FONT_DIR, 'Nunito-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
] });
const loadFace = async (face) => new Uint8Array(readFileSync(join(FONT_DIR, face.file)));

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const DIAL = { priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] };
const flat = (t) => String(t || '').replace(/\s+/g, ' ').trim();

/** What the maker's own page prints of the three things for one town. */
async function threeThings(settlement) {
  const { rootsLineOf } = await import('../../../../../../src/domain/voices/roots.js');
  const { bondLineOf } = await import('../../../../../../src/domain/voices/bonds.js');
  const { townRumorsOf } = await import('../../../../../../src/domain/rumors/townRumors.js');
  const { townRumorWordsOf } = await import('../../../../../../src/domain/rumors/rumorWords.js');
  const npcs = Array.isArray(settlement.npcs) ? settlement.npcs : [];
  const roots = []; const bonds = [];
  for (const n of npcs) {
    const r = rootsLineOf(settlement, n); if (r) roots.push(r);
    const b = bondLineOf(settlement, n); if (b) bonds.push(b);
  }
  const rumors = townRumorsOf(settlement);
  const words = townRumorWordsOf(settlement);
  return { cards: npcs.length, roots, bonds, rumors, words };
}

describe('PRINTED MEASURE 1: the field and the prints', () => {
  test('measure', async () => {
    mkdirSync(OUT, { recursive: true });
    const { generateSettlementPipeline } = await import('../../../../../../src/generators/generateSettlementPipeline.js');
    const { normalizeSettlement } = await import('../../../../../../src/domain/normalizeSettlement.js');
    const { birthConfig, loadGenerationLawPayloads } = await import('../../../../../../src/domain/density/densityCreateBoundary.js');
    const { DEFAULT_CONFIG } = await import('../../../../../../src/store/configSlice.js');
    const { CULTURES } = await import('../../../../../../src/generators/steps/resolveConfig.js');
    await loadGenerationLawPayloads();
    const born = (cfg, seed) => normalizeSettlement(generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} }));

    if (ONLY.has('field')) {
      const rows = [];
      const t0 = Date.now();
      for (const tier of TIERS) for (const culture of CULTURES) for (const dial of [false, true]) for (let i = 0; i < 4; i += 1) {
        const seed = `pm1-${tier}-${culture}-${dial ? 'd' : 'p'}-${i}`;
        const s = born({ ...DEFAULT_CONFIG, settType: tier, culture, ...(dial ? DIAL : {}) }, seed);
        const t = await threeThings(s);
        const byKind = { true: 0, half: 0, false: 0 };
        for (const r of t.rumors) byKind[r.kind] = (byKind[r.kind] || 0) + 1;
        rows.push({ seed, tier, culture, dial, name: s.name, cards: t.cards, roots: t.roots.length, bonds: t.bonds.length,
          rumors: t.rumors.length, told: t.words.length, byKind });
      }
      writeFileSync(join(OUT, 'FIELD.json'), JSON.stringify({ ms: Date.now() - t0, rows }, null, 0));
      // eslint-disable-next-line no-console
      console.log(`PRINTED MEASURE 1: field of ${rows.length} towns in ${Date.now() - t0} ms`);
    }

    if (ONLY.has('sample')) {
      // THE SAMPLE for the owner's old beside new: the village of the prints, as the maker's page prints the three things.
      const s = born({ ...DEFAULT_CONFIG, settType: 'village', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, 'pm1-print-village');
      const { rootsLineOf } = await import('../../../../../../src/domain/voices/roots.js');
      const { bondLineOf } = await import('../../../../../../src/domain/voices/bonds.js');
      const { townRumorWordsOf } = await import('../../../../../../src/domain/rumors/rumorWords.js');
      const { printedQuotesOf } = await import('../../../../../../src/domain/voices/voicePlan.js');
      const { personCardId } = await import('../../../../../../src/domain/voices/cardIds.js');
      const quotes = printedQuotesOf(s);
      const people = (s.npcs || []).map((n) => ({ name: n.name, role: n.role, roots: rootsLineOf(s, n) || null, bond: bondLineOf(s, n) || null,
        quote: quotes[`person:${personCardId(n)}`]?.text || null }));
      writeFileSync(join(OUT, 'SAMPLE.json'), JSON.stringify({ name: s.name, tier: s.tier, people, rumors: townRumorWordsOf(s) }, null, 1));
    }

    if (ONLY.has('prints')) {
      const dir0 = join(OUT, 'prints');
      rmSync(dir0, { recursive: true, force: true });
      mkdirSync(dir0, { recursive: true });
      const TODAY = [
        { key: 'village', config: { settType: 'village', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' } },
        { key: 'metropolis', config: { settType: 'metropolis', culture: 'mediterranean', terrain: 'coastal', tradeRouteAccess: 'port' } },
        { key: 'thorp', config: { settType: 'thorp', culture: 'norse', terrain: 'tundra', tradeRouteAccess: 'none' } },
      ];
      const towns = TODAY.map(({ key, config }) => {
        const settlement = born({ ...DEFAULT_CONFIG, ...config }, `pm1-print-${key}`);
        return { id: `pm1-print-${key}`, name: settlement.name, tier: settlement.tier, phase: 'canon', settlement };
      });
      const { buildNewCampaign } = await import('../../../../../../src/store/campaignImportedCreation.js');
      const campaign = buildNewCampaign({ auth: { tier: 'premium' }, customContent: {} }, 'The Printed Measure', { settlementIds: towns.map((s) => s.id) });
      const { printRecordOf } = await import('../../../../../../src/domain/display/printRecord.js');
      const { printedQuotesOf } = await import('../../../../../../src/domain/voices/voicePlan.js');
      const { deriveSystemState } = await import('../../../../../../src/domain/state/deriveSystemState.js');
      // As CampaignFolder.jsx hands the campaign PDF, the World Book and the Player Book their saves.
      const printed = towns.map((v) => ({ ...v, settlement: printRecordOf(v.settlement, { audience: 'owner' }) }));

      const files = []; // { print, subject, txt }
      const pdfText = (pdf) => { const txt = pdf.replace(/\.pdf$/, '.txt'); execFileSync('pdftotext', ['-enc', 'UTF-8', pdf, txt]); return txt; };
      const inOut = async (dir, run) => {
        mkdirSync(dir, { recursive: true });
        const before = new Set(readdirSync(dir)); const cwd = process.cwd();
        process.chdir(dir);
        try { await run(); } finally { process.chdir(cwd); }
        return readdirSync(dir).filter((f) => !before.has(f) && f.endsWith('.pdf')).map((f) => join(dir, f));
      };

      // The World Book (dm) and the Player Book (player), by their own entry point.
      const { generateWorldBook } = await import('../../../../../../src/utils/generateWorldBook.js');
      for (const mode of ['dm', 'player']) {
        const dir = join(dir0, `worldbook-${mode}`);
        for (const f of await inOut(dir, () => generateWorldBook(campaign, printed, { mode, faithUnlocked: true, now: '12/14/2026', loadFace }))) {
          files.push({ print: mode === 'player' ? 'Player Book' : 'World Book', subject: 'all three', txt: pdfText(f) });
        }
      }
      // The campaign PDF.
      const { generateCampaignPDF } = await import('../../../../../../src/utils/generateCampaignPDF.js');
      for (const f of await inOut(join(dir0, 'campaign'), () => generateCampaignPDF(campaign, printed, { faithUnlocked: true, now: '12/14/2026', loadFace }))) {
        files.push({ print: 'Campaign PDF', subject: 'all three', txt: pdfText(f) });
      }

      // The settlement's PDF and the Foundry module: the Blob is caught where each hands it to the download link.
      const { generateSettlementPDF } = await import('../../../../../../src/utils/generateSettlementPDF.js');
      const { generateFoundryModule } = await import('../../../../../../src/foundry/generateFoundryModule.js');
      let caught = null;
      const realCreate = URL.createObjectURL; const realRevoke = URL.revokeObjectURL;
      globalThis.document = {
        createElement: () => ({ click() {}, set href(_v) {}, set download(v) { if (caught) caught.name = v; } }),
        body: { appendChild() {}, removeChild() {} },
      };
      URL.createObjectURL = (blob) => { caught = { blob }; return 'blob:printed-measure'; };
      URL.revokeObjectURL = () => {};
      const seamFor = (saveId) => ({ settlementId: saveId, worldState: campaign.worldState || null,
        regionalGraph: campaign.regionalGraph || null, settlements: towns, nameById: Object.fromEntries(towns.map((e) => [String(e.id), e.name])) });
      const listFiles = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? listFiles(join(dir, f)) : [join(dir, f)]));
      try {
        for (const t of towns) {
          const one = async (label, opts) => {
            caught = null;
            await generateSettlementPDF(t.settlement, opts);
            const dir = join(dir0, `settlement-${label}-${t.id}`); mkdirSync(dir, { recursive: true });
            const pdf = join(dir, caught.name); writeFileSync(pdf, Buffer.from(await caught.blob.arrayBuffer()));
            files.push({ print: `Settlement PDF, ${label}`, subject: t.id, txt: pdfText(pdf) });
          };
          await one('draft_brief (Library card, draft)', { phase: 'draft', customTraditions: null });
          for (const variant of ['canon_dossier', 'draft_brief', 'timeline_packet', 'campaign_state']) {
            await one(variant, { systemState: deriveSystemState(t.settlement), eventLog: [], phase: 'canon', campaign: seamFor(t.id),
              faithUnlocked: true, variant, isFounder: false, customTraditions: null });
          }
          caught = null;
          await generateFoundryModule(printRecordOf(t.settlement, { audience: 'owner' }), { systemState: deriveSystemState(t.settlement),
            eventLog: [], phase: 'canon', campaign: seamFor(t.id), faithUnlocked: true, variant: 'canon_dossier' });
          const dir = join(dir0, `foundry-${t.id}`); mkdirSync(dir, { recursive: true });
          const zip = join(dir, caught.name); writeFileSync(zip, Buffer.from(await caught.blob.arrayBuffer()));
          const unpacked = join(dir, 'unpacked');
          execFileSync('python3', ['-I', '-c', 'import sys,zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])', zip, unpacked]);
          const text = listFiles(unpacked).map((f) => readFileSync(f, 'utf8').replace(/<[^>]+>/g, ' ').replace(/\\n/g, '\n')
            .replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"')).join('\n');
          const txt = join(dir, 'foundry.txt'); writeFileSync(txt, text);
          files.push({ print: 'Foundry module, canon_dossier', subject: t.id, txt });
        }
      } finally {
        URL.createObjectURL = realCreate; URL.revokeObjectURL = realRevoke; delete globalThis.document;
      }

      // THE COUNT: per print, per town, how many of the town's lines stand in the print's text.
      const per = [];
      for (const t of towns) {
        const th = await threeThings(t.settlement);
        const quotes = Object.values(printedQuotesOf(t.settlement)).map((q) => q.text);
        const sets = {
          roots: [...new Set(th.roots)], rootsWithYears: [...new Set(th.roots.filter((l) => /\d|year/i.test(l)))],
          bonds: [...new Set(th.bonds)], tellings: th.words.map((w) => w.telling), heard: th.words.map((w) => w.heard),
          so: th.words.map((w) => w.so), quotes,
        };
        for (const f of files.filter((x) => x.subject === t.id || x.subject === 'all three')) {
          const text = flat(readFileSync(f.txt, 'utf8'));
          const hit = (arr) => arr.filter((l) => l && text.includes(flat(l))).length;
          per.push({ print: f.print, town: t.id, name: t.name,
            ...Object.fromEntries(Object.entries(sets).map(([k, arr]) => [k, `${hit(arr)}/${arr.length}`])) });
        }
      }
      writeFileSync(join(OUT, 'PRINTS.json'), JSON.stringify({
        towns: towns.map((t) => ({ id: t.id, name: t.name, tier: t.tier })), files: files.map((f) => ({ print: f.print, subject: f.subject, txt: f.txt })), per,
      }, null, 1));
      // eslint-disable-next-line no-console
      console.log(`PRINTED MEASURE 1: ${files.length} print files, ${per.length} rows`);
    }
  });
});
