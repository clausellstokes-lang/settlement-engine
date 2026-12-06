(() => { const root = document.querySelector('.sg') || document.querySelector('main#main-content');
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) { if (!n.nodeValue.trim()) continue; const e = n.parentElement; if (!e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getClientRects()[0]; if (!r || r.width < 1) continue;
    return { text: n.nodeValue.trim().slice(0, 30), top: Math.round(r.top + scrollY), boxTop: Math.round(e.getBoundingClientRect().top + scrollY), scrollY }; }
  return null; })()
