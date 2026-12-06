(() => { const out = []; const main = document.querySelector('main');
  const want = ['Thorp','Hamlet','Village','Road','Crossroads','Mountain Pass','Safe Heartland','Embattled Region','Riverside'];
  for (const el of main.querySelectorAll('*')) { const t = [...el.childNodes].filter(n => n.nodeType===3).map(n=>n.textContent.trim()).join(''); if (!want.includes(t)) continue;
    const b = el.getBoundingClientRect(); let row = el.parentElement; while (row && row.getBoundingClientRect().width < 250) row = row.parentElement;
    const kids = row ? [...row.children].map(k => { const kb = k.getBoundingClientRect(); return Math.round(kb.left)+'+'+Math.round(kb.width); }) : [];
    const gs = row ? getComputedStyle(row) : {};
    out.push({ t, tag: el.tagName, cls: el.className, label: Math.round(b.left)+'+'+Math.round(b.width), rowCls: row && row.className, rowGrid: gs.gridTemplateColumns, rowDisplay: gs.display, kids }); }
  return out; })()
