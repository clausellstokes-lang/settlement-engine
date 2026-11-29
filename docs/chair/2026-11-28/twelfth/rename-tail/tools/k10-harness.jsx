/**
 * RENAME-MEASURE harness (plain node, no vitest). Bundled by build-rename.mjs (esbuild), run by boot.mjs under jsdom.
 * Per plan row: born as the page battery births it; then FIVE records: base, T (town renamed), P (ruler / first person
 * renamed), H (first house = institution renamed), F (first power renamed), each by the product's own writer; each
 * restamped with its public prose (the save path re-composes the stamp on every persist: lib/saves.js :: publicProseForRow).
 * Each record: OWNER page (OutputContainer, every tab walked) + the non-DOM surfaces (PDF composers, Foundry journal,
 * Tonight sheet, session sheet headings). SHARE page (toPublicSafe -> projectShareVeil -> readOnly playerView) for base and T.
 * Every hash pick of kernel/proseHash.js is logged per render with its calling module (instrumented at bundle time).
 * Writes one jsonl line per birth: base views in full, each variant as per-view {gone, came} line diffs + its picks.
 */
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import { appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import OutputContainer from 'TREE/src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { storeFor, linesOf } from 'TREE/tests/components/pageCensusWalk.shared.mjs';
import { applyNpcRenameToSettlement, applyFactionRenameToSettlement, resolveFactionForRename } from 'TREE/src/domain/factionRename.js';
import { applyInstitutionRenameToSettlement } from 'TREE/src/domain/institutionRename.js';
import { holderOf } from 'TREE/src/domain/seat/holderOfSeat.js';
import { normalizeSettlement } from 'TREE/src/domain/normalizeSettlement.js';
import { buildPrintProse } from 'TREE/src/domain/display/stateProse/printProse.js';
import { deriveDailyLifeSlot, DAILY_LIFE_PAGE_SLOTS } from 'TREE/src/domain/dailyLife.js';
import { composeCrisisPage } from 'TREE/src/domain/crisis/crisisPage.js';
import { composeTonightSheet } from 'TREE/src/domain/summary/tonightSheet.js';
import { collectPlotHooks } from 'TREE/src/domain/dossier/plotHooks.js';
import { tokenCase } from 'TREE/src/domain/display/labelCase.js';
import { buildViewModel } from 'TREE/src/pdf/lib/viewModel.js';
import { buildFoundryModuleFiles } from 'TREE/src/foundry/moduleBuilder.js';
import { overviewHeadline, economicsHeadline, npcsHeadline, powerHeadline } from 'TREE/src/pdf/lib/headlines.js';
import { mocks } from 'mock:state';

export const NEW = { town: 'Quillmarsh', person: 'Odalric Venn', house: 'Greywater Hall', power: 'The Ashen Compact' };

async function walkDossier(container) {
  const groupTabs = () => [...container.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
  const subTabs = () => [...container.querySelectorAll('[aria-label="Dossier tabs"] [role="tab"]')];
  await waitFor(() => { if (!(groupTabs().length > 0)) throw new Error('no groups'); });
  const views = {};
  for (let g = 0; g < groupTabs().length; g++) {
    const groupName = (groupTabs()[g].textContent || '').trim();
    fireEvent.click(groupTabs()[g]);
    await waitFor(() => { if (!(subTabs().length > 0)) throw new Error('no subtabs'); });
    for (let i = 0; i < subTabs().length; i++) {
      const tab = subTabs()[i]; const tabName = (tab.textContent || '').trim(); const id = (tab.id || '').replace(/^sf-tab-/, '');
      fireEvent.click(tab);
      try {
        await waitFor(() => { const p = container.querySelector(`#sf-panel-${id}`); if (!p || (p.textContent || '').length <= 15) throw new Error('empty'); }, { timeout: 10000 });
      } catch { /* an empty panel is read as it is */ }
      const panel = container.querySelector(`#sf-panel-${id}`);
      const name = `${groupName}/${tabName}`;
      if (!panel) { views[name] = ['[NO PANEL]']; continue; }
      const seen = new Set(); const acc = [];
      const snap = () => { for (const l of linesOf(panel)) if (!seen.has(l)) { seen.add(l); acc.push(l); } };
      const disclosures = () => [...panel.querySelectorAll('[aria-expanded]')].filter((e) => !e.hasAttribute('aria-haspopup'));
      for (let pass = 0; pass < 4; pass++) {
        const closed = disclosures().filter((e) => e.getAttribute('aria-expanded') === 'false');
        if (!closed.length) break;
        for (const e of closed) fireEvent.click(e);
      }
      snap();
      const n = disclosures().length;
      for (let k = 0; k < n; k++) {
        const e = disclosures()[k];
        if (!e || e.getAttribute('aria-expanded') !== 'false') continue;
        fireEvent.click(e);
        if (e.getAttribute('aria-expanded') === 'true') snap();
      }
      views[name] = acc;
    }
  }
  return views;
}

const fn = () => () => undefined;
const clone = (v) => JSON.parse(JSON.stringify(v));
const splitLines = (s) => String(s || '').split(/\n+/).map((l) => l.trim()).filter(Boolean);

/** The non-DOM surfaces, each as a list of lines. */
function surfaces(town) {
  const out = {};
  const nz = normalizeSettlement(town);
  try {
    const pp = buildPrintProse(nz, {});
    const acc = [];
    const walk = (v) => { if (typeof v === 'string') acc.push(...splitLines(v)); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    walk(pp);
    out['PDF/printProse'] = acc;
  } catch (e) { out['PDF/printProse'] = [`[ERR ${String(e).slice(0, 120)}]`]; }
  try { out['PDF/dailyLife'] = DAILY_LIFE_PAGE_SLOTS.map((k) => `${k}: ${deriveDailyLifeSlot(k, nz)?.text || ''}`); } catch (e) { out['PDF/dailyLife'] = [`[ERR ${String(e).slice(0, 120)}]`]; }
  try { out['PDF/crisis'] = splitLines(JSON.stringify(composeCrisisPage(nz))).flatMap((s) => s.split(/","/)); } catch (e) { out['PDF/crisis'] = [`[ERR ${String(e).slice(0, 120)}]`]; }
  let vm = null;
  try { vm = buildViewModel({ settlement: nz, aiSettlement: null, aiDailyLife: null, narrativeMode: false, systemState: null, eventLog: [], phase: 'draft', campaign: null }); } catch (e) { out['PDF/vm'] = [`[ERR ${String(e).slice(0, 120)}]`]; }
  if (vm) {
    const h = [];
    try { h.push(`overview: ${overviewHeadline(vm.overview, vm.identity)}`); } catch { h.push('overview: [ERR]'); }
    try { h.push(`economics: ${economicsHeadline(vm.economics)}`); } catch { h.push('economics: [ERR]'); }
    try { h.push(`npcs: ${npcsHeadline(vm.npcs)}`); } catch { h.push('npcs: [ERR]'); }
    try { h.push(`power: ${powerHeadline(vm.power, vm.identity)}`); } catch { h.push('power: [ERR]'); }
    out['PDF/headlines'] = h;
    try {
      const { pages } = buildFoundryModuleFiles({ settlement: nz, vm, variant: 'canon_dossier', faithUnlocked: false });
      for (const p of pages) out[`Foundry/${p.name}`] = splitLines(p.markdown);
    } catch (e) { out['Foundry/ERR'] = [String(e).slice(0, 200)]; }
  }
  try {
    const sheet = composeTonightSheet(town);
    const acc = [];
    const walk = (v) => { if (typeof v === 'string') acc.push(...splitLines(v)); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    walk(sheet);
    out['Tonight/sheet'] = acc;
    const shown = new Set((sheet.hooks || []).map((x) => String(x.text || '').replace(/[.!?]$/, '')));
    const hk = collectPlotHooks(town).filter((x) => !shown.has(String(x.text || '').replace(/[.!?]$/, ''))).slice(0, 12);
    out['Session/threads'] = hk.flatMap((x) => [`${tokenCase(x.source || '')}`, String(x.text || '')]);
  } catch (e) { out['Tonight/sheet'] = [`[ERR ${String(e).slice(0, 120)}]`]; }
  return out;
}

export async function ownerPage(town) {
  globalThis.__picks = [];
  mocks.store = storeFor(town, fn);
  const a = render(createElement(OutputContainer, { settlement: town }));
  const views = await walkDossier(a.container);
  cleanup();
  Object.assign(views, surfaces(town));
  const picks = globalThis.__picks; globalThis.__picks = null;
  return { views, picks: [...new Set(picks)] };
}

export async function sharePage(town) {
  globalThis.__picks = [];
  const pub = projectShareVeil(toPublicSafe(town, { full: false, memberOverrides: null }), null);
  mocks.store = storeFor(pub, fn);
  const b = render(createElement(OutputContainer, { settlement: pub, readOnly: true, playerView: true }));
  const views = await walkDossier(b.container);
  cleanup();
  const picks = globalThis.__picks; globalThis.__picks = null;
  return { views, picks: [...new Set(picks)] };
}

const stamp = (t) => withPublicProse(t, composePublicProse(t));

/** The renames, each by the product's own writer, on a deep copy. Returns { rec, old, neu } or { skip }. */
export function renames(town) {
  // ROLE-NAME (the chair, 03:49): the person whose BORN name holds its role in brackets, renamed by the converged NPC writer
  let who = null; // THE READER's OWN PICK (rename-harness.jsx :: renames, P): the seat's holder where one is named, else the first person
  try { const h = holderOf(town, { audience: 'owner' }); const nm = h?.person?.name || (typeof h?.person === 'string' ? h.person : null); if (nm && (town.npcs || []).some((n) => n?.name === nm)) who = nm; } catch { /* */ }
  if (!who) who = (town.npcs || []).find((n) => n?.name)?.name || null;
  if (who && !/\(.+\)/.test(who)) who = null;
  if (!who) return { P: { skip: 'no bracketed person' } };
  const rec = clone(town); const r = applyNpcRenameToSettlement(rec, who, NEW.person);
  const npc = (town.npcs || []).find((n) => n?.name === who);
  return { P: { rec, old: who, neu: NEW.person, how: `title=${npc?.title || ''}`, changed: !!r?.changed } };
}

function diffViews(a, b) {
  const d = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const A = new Set(a[k] || []); const B = new Set(b[k] || []);
    const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l));
    if (gone.length || came.length) d[k] = { gone, came };
  }
  return d;
}

export async function run(plan, out) {
  // K10 (the chair, 04:27): ON THE BORN PAGE, the lines where a born name that holds its role in brackets is followed by
  // the same role again. Owner's page and the shared page, every view, the non-DOM surfaces; towns with such a person only.
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const t0 = Date.now(); let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const people = (born.npcs || []).filter((n) => /\(.+\)/.test(String(n?.name || ''))).map((n) => {
        const m = String(n.name).match(/\(([^)]+)\)\s*$/); return { name: String(n.name), role: m ? m[1] : '', title: String(n.title || '') };
      });
      if (!people.length) { appendFileSync(out, `${JSON.stringify({ seed: row.seed, skip: 'none' })}\n`); continue; }
      const base = stamp(born);
      const O = await ownerPage(base); const SH = await sharePage(base);
      const hits = []; let named = 0;
      for (const [side, views] of [['owner', O.views], ['share', SH.views]]) for (const [k, lines] of Object.entries(views)) for (const l of lines) {
        for (const p of people) {
          const esc = p.name.replace(/[()]/g, (c) => `\\${c}`);
          if (!(l.includes(p.name) || l.includes(esc))) continue; named += 1;
          if (!p.role) continue;
          const base = p.name.replace(/\s*\([^)]*\)\s*$/, '');
          // DOUBLED: the full name, then the same role at once ("X (the senior guild master), the senior guild master ...")
          const doubled = [p.name, esc].some((n) => l.includes(`${n}, ${p.role}`) || l.includes(`${n} ${p.role}`) || l.includes(`${n} · ${p.role}`));
          if (doubled) hits.push({ kind: 'doubled', view: `${side}:${k}`, person: p.name, line: l.slice(0, 220) });
          if ([p.name, esc].some((n) => l.includes(`${n} | ${p.role}`))) hits.push({ kind: 'cell', view: `${side}:${k}`, person: p.name, line: l.slice(0, 220) });
          // STRIPPED: the name printed without its brackets ("Onggur Uighur the senior craft-guild master")
          if (l.includes(`${base} ${p.role}`)) hits.push({ kind: 'stripped', view: `${side}:${k}`, person: p.name, line: l.slice(0, 220) });
        }
      }
      const h = (l) => createHash('sha1').update(l).digest('hex').slice(0, 12);
      const lineHashes = {}; for (const [side, views] of [['owner', O.views], ['share', SH.views]]) for (const [k, lines] of Object.entries(views)) lineHashes[`${side}:${k}`] = lines.map(h);
      const namedText = {}; for (const [side, views] of [['owner', O.views], ['share', SH.views]]) for (const [k, lines] of Object.entries(views)) { const t = lines.filter((l) => people.some((p) => l.includes(p.name) || l.includes(p.name.replace(/[()]/g, (c) => `\\${c}`)))); if (t.length) namedText[`${side}:${k}`] = t; }
      line = { seed: row.seed, name: born.name, people: people.length, lineHashes, namedText, roleEqualsTitle: people.filter((p) => p.role === p.title).length, namedLines: named, doubled: hits.filter((h) => h.kind === 'doubled').length, stripped: hits.filter((h) => h.kind === 'stripped').length, cell: hits.filter((h) => h.kind === 'cell').length, hits, ms: Date.now() - t0 };
    } catch (e) { try { cleanup(); } catch { /* */ } line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1500) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
    console.log(`${new Date().toISOString()} ${row.seed} ${line.ms ?? line.skip ?? 'ERR'}`);
  }
}
