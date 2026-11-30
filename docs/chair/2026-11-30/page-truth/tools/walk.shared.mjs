/** PAGE-TRUTH 128 copy of the COLD-READ PILOT tool (lane/cold-read-pilot-2026-11-30, 1ce9ac749), byte-identical below this line.

 * COLD-READ PILOT (2026-11-30) — the page walk shared by the three render files. A READER, never a writer: it imports
 * nothing from src/ and changes nothing in the tree.
 *
 * linesWithHeading and its helpers are scripts/census/sameness-census.render.census.jsx's, copied VERBATIM (the
 * program's established way of reading a printed page). walkDossierTaps is that file's walkDossier with three changes,
 * all for the cold read's bar 1 (findability) and bar 2(a) (a page repeating itself):
 *   1. it records the LANDING state (the group and sub-tab selected before any tap) and the chrome outside the panels;
 *   2. it records each line's TAPS: 0 on the landing panel; +1 for a group tab that is not the landing group; +1 for a
 *      sub-tab that is not the one a group opens on; +1 for a line that prints only once a disclosure is opened;
 *   3. it does NOT de-duplicate lines inside a tab (the census does): a line the page prints twice is kept twice.
 */
import { fireEvent, waitFor } from '@testing-library/react';

// ── copied verbatim from scripts/census/sameness-census.render.census.jsx ──
const BLOCK = new Set(['DIV', 'P', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SECTION', 'TR', 'UL', 'OL', 'TABLE', 'HEADER', 'FOOTER', 'ARTICLE', 'BR', 'DT', 'DD', 'DETAILS', 'SUMMARY', 'BLOCKQUOTE', 'FIGCAPTION']);
const HEAD = /^H[1-6]$/;
const isHeading = (el) => HEAD.test(el.tagName) || el.getAttribute('role') === 'heading' || el.tagName === 'SUMMARY' || el.tagName === 'LEGEND' || (el.hasAttribute('aria-expanded') && !el.hasAttribute('aria-haspopup'));
const headWords = (t) => t.replace(/\s+/g, ' ').split(/[▲▼▸▾▴▶◀?(·:]/)[0].trim().slice(0, 60);
const lcp = (cs) => { if (!cs.length) return []; const out = []; for (let k = 0; ; k++) { const x = cs[0][k]; if (x === undefined || cs.some((c) => c[k] !== x)) return out; out.push(x); } };
const nameOf = (t) => (typeof t === 'function' ? (t.displayName || t.name) : t && typeof t === 'object' ? (t.displayName || t.render?.displayName || t.render?.name || t.type?.displayName || t.type?.name) : null) || null;
const posText = (toks) => toks.reduce((s, t) => (typeof t === 'number' || t === '*' ? `${s}.${t}` : `${s ? `${s} > ` : ''}${t}`), '');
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
export function linesWithHeading(root) {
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
// ── end of the verbatim copy ──

const until = async (pred, timeout = 10000) => waitFor(() => { if (!pred()) throw new Error('not yet'); }, { timeout });

/**
 * Lines of `panel` as printed, each with the taps it costs: `base` for what prints when the tab opens, `base + 1` for
 * what prints only once a disclosure is opened (a multiset difference against the closed snapshot), accordion states
 * appended the same way. Never de-duplicated within one snapshot.
 */
function tabLines(panel, base) {
  const closed = linesWithHeading(panel);
  const left = new Map();
  for (const [l] of closed) left.set(l, (left.get(l) || 0) + 1);
  const disclosures = () => [...panel.querySelectorAll('[aria-expanded]')].filter((e) => !e.hasAttribute('aria-haspopup'));
  for (let pass = 0; pass < 4; pass++) {
    const shut = disclosures().filter((e) => e.getAttribute('aria-expanded') === 'false');
    if (!shut.length) break;
    for (const e of shut) fireEvent.click(e);
  }
  const open = linesWithHeading(panel);
  const out = [];
  const seenOpen = new Map();
  for (const [l, h] of open) {
    const k = left.get(l) || 0;
    if (k > 0) { left.set(l, k - 1); out.push({ text: l, heading: h, taps: base }); } else out.push({ text: l, heading: h, taps: base + 1 });
    seenOpen.set(l, (seenOpen.get(l) || 0) + 1);
  }
  // Accordions: a disclosure that closes its sibling prints lines the all-open snapshot cannot hold.
  const n = disclosures().length;
  for (let k = 0; k < n; k++) {
    const e = disclosures()[k];
    if (!e || e.getAttribute('aria-expanded') !== 'false') continue;
    fireEvent.click(e);
    if (e.getAttribute('aria-expanded') !== 'true') continue;
    for (const [l, h] of linesWithHeading(panel)) if (!seenOpen.has(l)) { seenOpen.set(l, 1); out.push({ text: l, heading: h, taps: base + 1, accordion: true }); }
  }
  return out;
}

/**
 * The whole dossier (owner's page or the players' page), every group, every sub-tab, every disclosure, with taps.
 * @returns {Promise<{ landing: { group: string, tab: string }, chrome: any[], views: Array<{ name: string, group: string, tab: string, groupTaps: number, tabTaps: number, lines: any[] }> }>}
 */
export async function walkDossierTaps(container) {
  const groupTabs = () => [...container.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
  const subTabs = () => [...container.querySelectorAll('[aria-label="Dossier tabs"] [role="tab"]')];
  await until(() => groupTabs().length > 0 && subTabs().length > 0);
  const txt = (e) => (e?.textContent || '').trim();
  const landingGroup = txt(groupTabs().find((e) => e.getAttribute('aria-selected') === 'true'));
  const landingTab = txt(subTabs().find((e) => e.getAttribute('aria-selected') === 'true'));
  // The chrome a DM sees before any tap: everything outside the tab panels (header, banners, strips).
  const chrome = [];
  {
    const clone = container.cloneNode(true);
    for (const p of clone.querySelectorAll('[id^="sf-panel-"]')) p.remove();
    // linesWithHeading needs fibers only for positions; a clone has none, which is fine for text.
    for (const [l, h] of linesWithHeading(clone)) chrome.push({ text: l, heading: h, taps: 0 });
  }
  const views = [];
  for (let g = 0; g < groupTabs().length; g++) {
    const groupName = txt(groupTabs()[g]);
    fireEvent.click(groupTabs()[g]);
    await until(() => subTabs().length > 0);
    const defaultTab = txt(subTabs().find((e) => e.getAttribute('aria-selected') === 'true'));
    for (let i = 0; i < subTabs().length; i++) {
      const tab = subTabs()[i]; const tabName = txt(tab); const id = (tab.id || '').replace(/^sf-tab-/, '');
      fireEvent.click(tab);
      try { await until(() => { const p = container.querySelector(`#sf-panel-${id}`); return !!p && (p.textContent || '').length > 15; }); } catch { /* an empty panel is read as it is */ }
      const panel = container.querySelector(`#sf-panel-${id}`);
      const groupTaps = groupName === landingGroup ? 0 : 1;
      const tabTaps = tabName === defaultTab ? 0 : 1;
      views.push({ name: `${groupName}/${tabName}`, group: groupName, tab: tabName, groupTaps, tabTaps, lines: panel ? tabLines(panel, groupTaps + tabTaps) : [] });
    }
  }
  return { landing: { group: landingGroup, tab: landingTab }, chrome, views };
}

/** A walked page as plain text, one line a printed line: `[taps] text`, under `## heading` and `=== group/tab` marks. */
export function pageText(walked) {
  const out = [`LANDING: group "${walked.landing.group}", tab "${walked.landing.tab}"`, '', '=== (chrome outside the panels, 0 taps)'];
  for (const l of walked.chrome) out.push(`[0] ${l.text}`);
  for (const v of walked.views) {
    out.push('', `=== ${v.name}  (group +${v.groupTaps}, tab +${v.tabTaps})`);
    let head = null;
    for (const l of v.lines) { if (l.heading !== head) { head = l.heading; if (head) out.push(`## ${head}`); } out.push(`[${l.taps}${l.accordion ? 'a' : ''}] ${l.text}`); }
  }
  return `${out.join('\n')}\n`;
}

/** Any rendered container as plain text under its headings (the session screen). */
export function plainText(root) {
  const out = []; let head = null;
  for (const [l, h] of linesWithHeading(root)) { if (h !== head) { head = h; if (h) out.push(`## ${h}`); } out.push(l); }
  return `${out.join('\n')}\n`;
}

/**
 * SIZING (the chair's follow-up, 2026-11-30): the census's own walkDossier (scripts/census/sameness-census.render.census.jsx),
 * copied but for vitest's expect: every group, sub-tab and disclosure, each tab's lines de-duplicated, no taps. Cheaper than
 * walkDossierTaps, for 1,800 towns. @returns {Promise<Record<string, string[]>>}
 */
export async function walkCensus(container) {
  const groupTabs = () => [...container.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
  const subTabs = () => [...container.querySelectorAll('[aria-label="Dossier tabs"] [role="tab"]')];
  await until(() => groupTabs().length > 0);
  const views = {};
  for (let g = 0; g < groupTabs().length; g++) {
    const groupName = (groupTabs()[g].textContent || '').trim();
    fireEvent.click(groupTabs()[g]);
    await until(() => subTabs().length > 0);
    for (let i = 0; i < subTabs().length; i++) {
      const tab = subTabs()[i]; const tabName = (tab.textContent || '').trim(); const id = (tab.id || '').replace(/^sf-tab-/, '');
      fireEvent.click(tab);
      try { await until(() => { const p = container.querySelector(`#sf-panel-${id}`); return !!p && (p.textContent || '').length > 15; }); } catch { /* an empty panel is read as it is */ }
      const panel = container.querySelector(`#sf-panel-${id}`);
      const name = `${groupName}/${tabName}`;
      if (!panel) { views[name] = []; continue; }
      const seen = new Set(); const acc = [];
      const snap = () => { for (const [l] of linesWithHeading(panel)) if (!seen.has(l)) { seen.add(l); acc.push(l); } };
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
