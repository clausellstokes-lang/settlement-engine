/**
 * SAMENESS-MEASURE's harness (2026-11-30; brief: the chair's SAMENESS-MEASURE seat). Plain node under jsdom (rboot.mjs),
 * bundled by build.mjs. Per plan row (plan-C / plan-V, RENAME-TAIL's plans): born by the product's own pipeline exactly as
 * the rename lineage births it (generateSettlementPipeline(birthConfig(config), null, { seed, customContent: {} })), the
 * public prose stamped, then the OWNER's page: OutputContainer, every group and sub-tab clicked, every disclosure opened.
 * THE WALK is the product's sameness census's (scripts/census/sameness-census.render.census.jsx :: linesWithHeading,
 * walkDossier), copied verbatim but for vitest's expect: each line is [text, heading path, data-testids, components].
 * Writes one jsonl line a birth: { seed, size, id, name, facts, views } (UNMASKED; analyze.mjs masks).
 * FACTS: the town's own-fact strings by type, read from the born record (the mask's vocabulary):
 *   T the town's name; N each person's name (and each word of it longer than three letters, the product mask's rule);
 *   I each institution's name, each power's name / faction, the governing name; P each quarter's name and landmark;
 *   G each good: primaryExports, primaryImports, localProduction, necessityImports, availableResources, nearbyResources.
 */
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import { appendFileSync } from 'node:fs';
import OutputContainer from 'TREE/src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { storeFor } from 'TREE/tests/components/pageCensusWalk.shared.mjs';
import { mocks } from 'mock:state';

// ── the web walk (pageCensusWalk.shared.mjs's linesOf/walkDossier, copied to keep each line's heading) ──
const BLOCK = new Set(['DIV', 'P', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SECTION', 'TR', 'UL', 'OL', 'TABLE', 'HEADER', 'FOOTER', 'ARTICLE', 'BR', 'DT', 'DD', 'DETAILS', 'SUMMARY', 'BLOCKQUOTE', 'FIGCAPTION']);
const HEAD = /^H[1-6]$/;
const isHeading = (el) => HEAD.test(el.tagName) || el.getAttribute('role') === 'heading' || el.tagName === 'SUMMARY' || el.tagName === 'LEGEND' || (el.hasAttribute('aria-expanded') && !el.hasAttribute('aria-haspopup'));
/** A heading's own words: cut at its first glyph or a count, at most 60 characters. */
const headWords = (t) => t.replace(/\s+/g, ' ').split(/[▲▼▸▾▴▶◀?(·:]/)[0].trim().slice(0, 60);
/** The longest common prefix of chains (arrays). @param {string[][]} cs */
const lcp = (cs) => { if (!cs.length) return []; const out = []; for (let k = 0; ; k++) { const x = cs[0][k]; if (x === undefined || cs.some((c) => c[k] !== x)) return out; out.push(x); } };
/** A component's own name, or null for a host element, a fragment, a provider. */
const nameOf = (t) => (typeof t === 'function' ? (t.displayName || t.name) : t && typeof t === 'object' ? (t.displayName || t.render?.displayName || t.render?.name || t.type?.displayName || t.type?.name) : null) || null;
/** A position's tokens as text: each named component starts ` > Name`; each element's place among its parent's
 * children follows as `.i` (`.*` for a keyed list item: every item of a list is one position). */
const posText = (toks) => toks.reduce((s, t) => (typeof t === 'number' || t === '*' ? `${s}.${t}` : `${s ? `${s} > ` : ''}${t}`), '');
/** THE POSITION's tokens of an element: its fiber path from the root, each fiber's place among its siblings (its
 * index; `*` when keyed) and each named component's name. A static JSX child keeps its index whether or not the
 * siblings before it render, so the position is where the page's code prints the line, whatever the place holds. */
const compMemo = new WeakMap();
function compChain(el) {
  if (compMemo.has(el)) return compMemo.get(el);
  const key = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
  const fibers = [];
  for (let f = key ? el[key] : null; f; f = f.return) fibers.push(f);
  const toks = [];
  for (const f of fibers.reverse()) { const nm = nameOf(f.type); if (nm) toks.push(nm); toks.push(f.key != null ? '*' : f.index); }
  compMemo.set(el, toks);
  return toks;
}
/** One [line, heading path, position, components] per block element; `<style>` skipped. A heading (an h1–h6, a role=heading, a
 * summary, a disclosure's button) heads what follows it inside its parent: the path is the open headings, outer to inner,
 * ` › `. THE POSITION (brief 2) is the chain of `data-testid`s that hold the whole line (the common prefix of its text
 * nodes' chains), outer to inner, ` > `: where the page prints it, whatever it says; the COMPONENTS are the chain of
 * named React components that rendered the whole line (the common prefix of its text nodes' chains), below the panel's own. */
function linesWithHeading(root) {
  const out = []; let cur = ''; let chains = []; let comps = []; const stack = []; const ids = [];
  const base = compChain(root).length;
  const flush = () => { const t = cur.replace(/\s+/g, ' ').trim(); if (t) out.push([t, stack.join(' › '), lcp(chains).join(' > '), posText(lcp(comps).slice(base))]); cur = ''; chains = []; comps = []; };
  const walk = (n) => {
    const depth = stack.length;
    for (const c of n.childNodes) {
      if (c.nodeType === 3) { cur += c.nodeValue; if (c.nodeValue.trim()) { chains.push([...ids]); comps.push(c.parentElement ? compChain(c.parentElement) : []); } }
      else if (c.nodeType === 1) {
        if (c.tagName === 'STYLE') { flush(); continue; }
        const id = c.getAttribute('data-testid'); if (id) ids.push(id);
        if (isHeading(c)) { flush(); const h = headWords(c.textContent || ''); walk(c); flush(); if (id) ids.pop(); if (h) stack.push(h); continue; }
        const block = BLOCK.has(c.tagName);
        if (block) flush();
        walk(c);
        if (block) flush();
        if (id) ids.pop();
      }
    }
    if (stack.length > depth) { flush(); stack.length = depth; }
  };
  walk(root); flush();
  return out;
}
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
      const name = `web:${groupName}/${tabName}`;
      if (!panel) { views[name] = []; continue; }
      const seen = new Set(); const acc = [];
      const snap = () => { for (const [l, h, q, c] of linesWithHeading(panel)) if (!seen.has(l)) { seen.add(l); acc.push([l, h, q, c]); } };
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
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const strs = (v) => (Array.isArray(v) ? v.flatMap(strs) : typeof v === 'string' ? [v] : v && typeof v === 'object' ? strs(v.name ?? v.good ?? v.resource ?? v.item ?? []) : []);
function factsOf(t) {
  const f = { T: [], N: [], I: [], P: [], G: [] };
  const add = (k, x) => { if (typeof x === 'string' && x.trim().length > 2 && !f[k].includes(x.trim())) f[k].push(x.trim()); };
  add('T', t.name);
  for (const p of t.npcs || []) { add('N', p?.name); for (const w of String(p?.name || '').split(/\s+/)) if (w.length > 3) add('N', w); }
  for (const i of t.institutions || []) add('I', i?.name);
  for (const x of t.powerStructure?.factions || []) { add('I', x?.name); add('I', x?.faction); }
  add('I', t.powerStructure?.governingName);
  for (const q of t.spatialLayout?.quarters || []) { add('P', q?.name); for (const l of q?.landmarks || []) add('P', l); }
  const es = t.economicState || {};
  for (const g of [es.primaryExports, es.primaryImports, es.localProduction, es.necessityImports, t.resourceAnalysis?.availableResources, t.config?.nearbyResources]) {
    for (const s of strs(g || [])) { add('G', s.replace(/_/g, ' ')); const h = s.split(' (')[0].replace(/_/g, ' '); add('G', h); }
  }
  return f;
}

const txt = (x) => (typeof x === 'string' ? x : x && typeof x === 'object' ? String(x.text ?? x.hook ?? x.what ?? '') : '');
/** HOOK-SLOTS: the holder facts a slot could read, from the born record (the transform's vocabulary). */
function recOf(t) {
  const es = t.economicState || {};
  return {
    tier: t.tier, stress: (Array.isArray(t.stress) ? t.stress : t.stress ? [t.stress] : []).map((s) => s?.type).filter(Boolean),
    npcs: (t.npcs || []).map((n) => ({ id: n.id, name: n.name, g: n.gender, cat: n.category, title: n.title, role: n.role, rank: n.structuralRank,
      hooks: (n.plotHooks || []).map(txt), secret: txt(n.secret), deal: n.presentation?.behaviour ?? null,
      house: n.institution ? { key: n.institution.key, family: n.institution.family, kind: n.institution.kind, veiled: !!n.institution.veiled } : null,
      mem: (n.memberships || []).map((m) => ({ p: m.power, r: m.rank, v: !!m.veiled })) })),
    ties: (t.relationships || []).map((r) => ({ f: r.from, t: r.to, ty: r.type, a: r.archetypeKey, s: r.strength })),
    quarters: (t.spatialLayout?.quarters || []).map((q) => ({ n: q.name, l: q.landmarks || [] })),
    chains: (es.activeChains || []).map((c) => ({ id: c.chainId, proc: c.processingInstitutions || [], out: c.outputs || [], res: c.resource || null, ex: !!c.exportable, st: c.status })),
    exports: strs(es.primaryExports || []), local: strs(es.localProduction || []), imports: strs(es.primaryImports || []), need: strs(es.necessityImports || []),
    institutions: (t.institutions || []).map((i) => ({ n: i.name, c: i.category, id: i.catalogId, pc: i.priorityCategory })),
    factions: (t.powerStructure?.factions || []).map((f) => ({ n: f.name ?? null, f: f.faction, c: f.category })),
    conflicts: (t.conflicts || []).map((c) => c.parties || []),
  };
}
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const t0 = Date.now(); let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const t = stamp(born);
      mocks.store = storeFor(t, fn);
      const a = render(createElement(OutputContainer, { settlement: t }));
      const views = await walkDossier(a.container);
      cleanup();
      line = { seed: row.seed, size: row.size, id: born.id ?? null, name: born.name, facts: factsOf(born), rec: recOf(born), views };
    } catch (e) { try { cleanup(); } catch { /* */ } line = { seed: row.seed, size: row.size, error: String(e?.stack || e).slice(0, 2000) }; }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
    console.log(`${new Date().toISOString()} ${row.seed} ${line.ms}ms`);
  }
}
