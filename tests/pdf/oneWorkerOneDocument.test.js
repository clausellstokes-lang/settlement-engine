/**
 * @vitest-environment jsdom
 *
 * oneWorkerOneDocument.test.js: a dossier says the same whatever was exported before it (2026-12-26).
 *
 * The renderer's fonts keep what a document drew. While one worker drew every export, a short one (the Timeline Packet)
 * left them so that the dossier after it lost full stops from its text and broke lines inside a word. The fault lives in
 * what a thread remembers, so nothing here is played: the exporter is the real one, and its worker is the real file,
 * bundled as it is and run in a real thread of its own (`node:worker_threads` stands in for the browser's Worker).
 * MUTANT: the worker kept for the next export reds the first case.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { Worker as Thread } from 'node:worker_threads';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { paintedText } from '../helpers/jsPdfPaintedText.js';

const dir = mkdtempSync(join(tmpdir(), 'pdf-worker-'));
const BUNDLE = join(dir, 'worker.cjs');
/** What a browser gives a worker, in a thread: `self`, `location`, `onmessage`, `postMessage`. A file goes over as its bytes. */
const BROWSER = `const { parentPort } = require('node:worker_threads'); globalThis.self = globalThis; globalThis.location = new URL('http://localhost/');
globalThis.postMessage = async (m) => parentPort.postMessage(m.blob ? { ...m, blob: new Uint8Array(await m.blob.arrayBuffer()) } : m);
parentPort.on('message', (data) => globalThis.onmessage({ data }));`;

/** Every worker the exporter started, with what became of it. @type {ThreadWorker[]} */
let workers = [];
class ThreadWorker {
  constructor() {
    this.asked = 0; this.ended = false; this.thread = new Thread(BUNDLE, { stderr: true }); workers.push(this);
    this.thread.on('message', (data) => this.onmessage?.({ data }));
    this.thread.on('error', (error) => this.onerror?.({ message: String(error?.stack || error) }));
  }
  postMessage(message) { this.asked += 1; this.thread.postMessage(message); }
  terminate() { this.ended = true; this.thread.terminate(); }
}

let hamlet; let town;
beforeAll(async () => {
  // in a process of its own: the bundler does not run beside jsdom's globals
  execFileSync(process.execPath, ['--input-type=module', '-e', `
    import { build } from 'esbuild'; import { readFileSync } from 'node:fs';
    await build({ entryPoints: ['src/utils/pdfRender.worker.js'], outfile: ${JSON.stringify(BUNDLE)}, bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'error',
      banner: { js: ${JSON.stringify(BROWSER)} }, plugins: [{ name: 'fonts from the disk', setup(b) { b.onLoad({ filter: /src[\\\\/]pdf[\\\\/]theme\\.js$/ }, ({ path }) => ({ loader: 'jsx',
        contents: readFileSync(path, 'utf8').replace(/'\\/fonts\\/([\\w-]+\\.ttf)\\?v=\\d+'/g, (_, file) => JSON.stringify(${JSON.stringify(resolve('public/fonts'))} + '/' + file)) })); } }] });`], { cwd: resolve('.') });
  const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  await loadGenerationLawPayloads();
  [hamlet, town] = ['hamlet', 'town'].map((settType) => generateSettlementPipeline(birthConfig({ settType }), null, { seed: `one-worker-${settType}`, customContent: {} }));
}, 120_000);
afterAll(() => { rmSync(dir, { recursive: true, force: true }); });

let files;
beforeEach(() => {
  workers = []; files = [];
  vi.resetModules();
  vi.stubGlobal('Worker', ThreadWorker);
  vi.stubGlobal('fetch', async () => { throw new Error('no pictures here'); });
  globalThis.URL.createObjectURL = (blob) => { files.push(blob); return 'blob:pdf'; };
  globalThis.URL.revokeObjectURL = () => {};
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
});
afterEach(() => { for (const w of workers) w.terminate(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

/** The exporter as a page just opened has it. */
const exporter = () => import('../../src/utils/generateSettlementPDF.js');
const FIXED = { phase: 'canon', now: 'today', creationDate: new Date(0), sheetSize: 'A4' };
/** The last file's text layer: each sheet, a string for each piece of text drawn on it. The sheets are packed side by side and stand in the
 *  file as they were done, so they are read in an order of their own words. */
function said() {
  const path = join(dir, 'out.pdf');
  writeFileSync(path, files.at(-1));
  expect(readFileSync(path).subarray(0, 5).toString('latin1')).toBe('%PDF-');
  return paintedText(path).split(/^1 0 0 -1 0 841\.\d+ cm$/m).slice(1)
    .map((sheet) => [...sheet.matchAll(/\[([^\n]*)\] TJ/g)].map((piece) => [...piece[1].matchAll(/\((.*?)\)(?=\s|$)/g)].map((m) => m[1]).join('')))
    .sort((a, b) => (a.join('\n') < b.join('\n') ? -1 : 1));
}

describe('one worker, one document', () => {
  test('a dossier after a Timeline Packet says, letter for letter, what it says alone', async () => {
    const alone = await exporter();
    await alone.generateSettlementPDF(town, { ...FIXED, variant: 'canon_dossier' });
    const first = said();
    expect(first.length, 'every sheet of a whole dossier was read').toBeGreaterThan(30);
    expect(first.flat().filter((line) => line.endsWith('.')).length, 'and its full stops').toBeGreaterThan(50);

    vi.resetModules(); workers = [];
    const page = await exporter();
    await page.generateSettlementPDF(hamlet, { ...FIXED, variant: 'timeline_packet' });
    await page.generateSettlementPDF(town, { ...FIXED, variant: 'canon_dossier' });
    expect(said()).toEqual(first);
    expect(workers.map((w) => [w.asked, w.ended])).toEqual([[1, true], [1, true]]);
  }, 110_000);

  test('the worker made ready for a panel is the one the export takes; the next export has another', async () => {
    const page = await exporter();
    page.readyPdfWorker(); page.readyPdfWorker();
    expect(workers, 'never more than one stands ready').toHaveLength(1);
    await page.generateSettlementPDF(hamlet, { ...FIXED, variant: 'timeline_packet' });
    expect(workers.map((w) => [w.asked, w.ended])).toEqual([[1, true]]);
    page.dropIdlePdfWorker();
    await page.generateSettlementPDF(hamlet, { ...FIXED, variant: 'timeline_packet' });
    expect(workers.map((w) => [w.asked, w.ended])).toEqual([[1, true], [1, true]]);
  }, 60_000);

  test('a panel that goes ends the idle worker, and never one that is drawing', async () => {
    const page = await exporter();
    page.readyPdfWorker(); page.dropIdlePdfWorker();
    expect(workers.map((w) => [w.asked, w.ended])).toEqual([[0, true]]);
    page.readyPdfWorker();
    const making = page.generateSettlementPDF(hamlet, { ...FIXED, variant: 'timeline_packet' });
    await vi.waitFor(() => expect(workers[1].asked).toBe(1), { timeout: 20_000 });
    page.dropIdlePdfWorker();
    expect(workers[1].ended).toBe(false);
    await making;
    expect(files).toHaveLength(1);
    expect(workers[1].ended).toBe(true);
  }, 60_000);

  test('a worker that dies while it stands ready costs the press nothing: the export starts another and draws in it', async () => {
    const page = await exporter();
    page.readyPdfWorker();
    workers[0].onerror({ message: 'no network when the panel opened' });
    expect(workers[0].ended).toBe(true);
    await page.generateSettlementPDF(hamlet, { ...FIXED, variant: 'timeline_packet' });
    expect(workers.map((w) => [w.asked, w.ended])).toEqual([[0, true], [1, true]]);
    expect(files).toHaveLength(1);
  }, 60_000);

  test('a document that cannot be drawn is the failure it was, and its worker is ended too', async () => {
    const page = await exporter();
    // the worker's own error goes to whoever pressed; it is not taken for a worker that cannot be used, and nothing is drawn again here
    await expect(page.generateSettlementPDF(hamlet, { ...FIXED, eventLog: [null], variant: 'timeline_packet' })).rejects.toMatchObject({ name: 'TypeError' });
    expect(workers.map((w) => [w.asked, w.ended])).toEqual([[1, true]]);
    expect(files).toEqual([]);
  }, 60_000);
});
