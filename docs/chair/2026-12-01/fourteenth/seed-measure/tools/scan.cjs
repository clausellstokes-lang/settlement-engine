// Find every place a page shows a string: visible text nodes and attribute values (title, aria-label, value, href, alt, placeholder).
async function scan(page, needle) {
  return page.evaluate((n) => {
    const hits = [];
    const vis = (el) => { if (!el) return false; const st = getComputedStyle(el); const r = el.getBoundingClientRect(); return st.display !== 'none' && st.visibility !== 'hidden' && (r.width > 0 || r.height > 0); };
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let t; while ((t = w.nextNode())) { if (t.nodeValue && t.nodeValue.includes(n)) { const el = t.parentElement; hits.push({ kind: 'text', visible: vis(el), tag: el.tagName, testid: el.closest('[data-testid]')?.getAttribute('data-testid') || null, text: el.closest('dd,p,div,span,code')?.innerText?.slice(0, 160) }); } }
    for (const el of document.querySelectorAll('*')) { for (const a of el.attributes) { if (a.value && a.value.includes(n) && !['data-testid'].includes(a.name)) hits.push({ kind: 'attr:' + a.name, tag: el.tagName, visible: vis(el), val: a.value.slice(0, 160) }); } if ((el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && el.value && el.value.includes(n)) hits.push({ kind: 'input.value', visible: vis(el), aria: el.getAttribute('aria-label') }); }
    if (document.title.includes(n)) hits.push({ kind: 'document.title', val: document.title });
    if (location.href.includes(n)) hits.push({ kind: 'url', val: location.href });
    return hits;
  }, needle);
}
module.exports = { scan };
