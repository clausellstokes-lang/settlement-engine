// scanAll(page, needles): every visible-or-not text node, attribute value, input value, the title and the URL,
// searched case-insensitively for every needle. Returns [{needle, kind, visible, where}].
async function scanAll(page, needles) {
  return page.evaluate((ns) => {
    const out = [];
    const lows = ns.map((n) => n.toLowerCase());
    const vis = (el) => { if (!el) return false; const st = getComputedStyle(el); const r = el.getBoundingClientRect(); return st.display !== 'none' && st.visibility !== 'hidden' && (r.width > 0 || r.height > 0); };
    const test = (v, push) => { if (typeof v !== 'string' || !v) return; const lv = v.toLowerCase(); lows.forEach((l, i) => { if (lv.includes(l)) push(ns[i]); }); };
    const w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
    let t; while ((t = w.nextNode())) { const el = t.parentElement; if (el && (el.tagName === 'SCRIPT' || el.tagName === 'STYLE')) continue; test(t.nodeValue, (n) => out.push({ needle: n, kind: 'text', visible: vis(el), where: (el?.closest('[data-testid]')?.getAttribute('data-testid') || el?.tagName || '') + ': ' + String(t.nodeValue).slice(0, 160) })); }
    for (const el of document.querySelectorAll('*')) {
      if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') continue;
      for (const a of el.attributes) test(a.value, (n) => out.push({ needle: n, kind: 'attr:' + a.name, visible: vis(el), where: el.tagName + ' ' + String(a.value).slice(0, 160) }));
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) test(el.value, (n) => out.push({ needle: n, kind: 'input.value', visible: vis(el), where: (el.getAttribute('aria-label') || el.name || el.tagName) + ': ' + String(el.value).slice(0, 160) }));
    }
    test(document.title, (n) => out.push({ needle: n, kind: 'document.title', visible: true, where: document.title }));
    test(location.href, (n) => out.push({ needle: n, kind: 'url', visible: true, where: location.href }));
    return out;
  }, needles);
}
// The clipboard spy: every writeText / write call is recorded on window.__clip.
const CLIP_SPY = () => {
  window.__clip = [];
  try {
    const orig = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText.bind(navigator.clipboard) : null;
    if (navigator.clipboard) {
      navigator.clipboard.writeText = async (t) => { window.__clip.push(String(t)); try { if (orig) await orig(t); } catch {} };
      const origWrite = navigator.clipboard.write ? navigator.clipboard.write.bind(navigator.clipboard) : null;
      navigator.clipboard.write = async (items) => { try { for (const it of items) for (const ty of it.types) { const bl = await it.getType(ty); window.__clip.push(await bl.text()); } } catch {} try { if (origWrite) await origWrite(items); } catch {} };
    }
    const oe = document.execCommand.bind(document);
    document.execCommand = (cmd, ...r) => { if (String(cmd).toLowerCase() === 'copy') window.__clip.push('[execCommand copy] ' + String(window.getSelection())); return oe(cmd, ...r); };
  } catch {}
};
module.exports = { scanAll, CLIP_SPY };
