(async () => { const out = []; const H = document.documentElement.scrollHeight; const vh = innerHeight;
  for (let y = 0; y < H; y += Math.round(vh*0.6)) { scrollTo(0, y); await new Promise(r => setTimeout(r, 250));
    for (const e of document.querySelectorAll('.sg .cx-fact, .sg .cx-name')) { const r = e.getBoundingClientRect(); if (r.top < 0 || r.bottom > vh || !r.width) continue;
      for (const [x, yy] of [[r.left+2, r.top+r.height/2],[r.right-2, r.top+r.height/2]]) { const h = document.elementFromPoint(x, yy); if (h && !e.contains(h) && !h.contains(e)) { const s = getComputedStyle(h); out.push([y, e.textContent, Math.round(x), Math.round(yy), h.tagName, String(h.className).slice(0,60), s.position, h.closest('[class]') && String(h.closest('[class]').className).slice(0,60)]); } } }
    if (out.length > 12) break; }
  scrollTo(0,0); return out; })()
