// What a person reads and can press on a page: the main region's lines, its controls, the doors and marks.
async function readPage(page) {
  return page.evaluate(() => {
    const vis = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const root = document.querySelector('main') || document.body;
    const lines = (root.innerText || '').split('\n').map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const ctl = [...root.querySelectorAll('button, a[href], input, select, textarea, [role=tab], [role=button], [role=switch], [role=checkbox]')]
      .filter(vis).map((e) => {
        const role = e.getAttribute('role') || e.tagName.toLowerCase();
        const name = (e.getAttribute('aria-label') || e.textContent || e.getAttribute('placeholder') || e.getAttribute('title') || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 70);
        const href = e.tagName === 'A' ? ' ->' + (e.getAttribute('href') || '').slice(0, 40) : '';
        return role + ':' + name + href;
      });
    const marks = [...document.querySelectorAll('[data-under-development-mark]')].filter(vis).map((m) => {
      const host = m.parentElement; return (host ? host.innerText : '').replace(/\s+/g, ' ').trim().slice(0, 110);
    });
    const doors = [...document.querySelectorAll('[data-under-development]')].filter(vis).map((d) => d.getAttribute('data-under-development'));
    const head = { title: document.title, desc: (document.querySelector('meta[name=description]') || {}).content || '' };
    return { path: location.pathname + location.search, lines, ctl, marks, doors, head };
  });
}
function diff(a, b) { const A = new Map(); for (const x of a) A.set(x, (A.get(x) || 0) + 1); const onlyB = []; for (const x of b) { const n = A.get(x) || 0; if (n) A.set(x, n - 1); else onlyB.push(x); } const onlyA = []; for (const [x, n] of A) for (let i = 0; i < n; i++) onlyA.push(x); return { onlyA, onlyB }; }
module.exports = { readPage, diff };
