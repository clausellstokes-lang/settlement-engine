// first-edits.js: the new side of Create's first screen. The screen stays the product's own, composed as today;
// only words change (items 1 to 3, and the cuts of words/creator section 8). Run in the page by work/run.cjs.
// At 390 a signed-in screen also gets the gauge on one row (item 7): see first-in.css.
() => {
  const main = document.querySelector('main#main-content');
  const done = [];
  const walk = (fn) => { const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT); let n; const all = []; while ((n = tw.nextNode())) all.push(n); all.forEach(fn); };
  const swap = (from, to) => walk((n) => { if (n.nodeValue.includes(from)) { n.nodeValue = n.nodeValue.split(from).join(to); done.push(from); } });
  // 1. one verb on every button that makes a settlement; the arrow sign after the words goes (V2 A8)
  for (const b of main.querySelectorAll('button')) {
    const t = b.innerText.trim();
    if (/^Forge a \w+ →$/.test(t)) { swap(' →', ''); }
    if (/^Generate a (thorpe|hamlet|village|town|city|metropolis)$/i.test(t)) { swap('Generate a ', 'Forge a '); }
  }
  swap('Basic Generate', 'Basic');
  swap('Advanced Generate', 'Advanced');
  swap('Pick a size. Roll a settlement: instant generation, every size from thorp to metropolis.', 'Pick a size. Forge a settlement: every size from thorpe to metropolis.');
  // 2. the cuts that repeat a point (words/creator section 8)
  swap('Start somewhere already alive. ', '');
  swap(': no two the same, all deterministic', ', all deterministic');
  // the trailing "Sign in" button after "Sign in to push further." and its full stop
  for (const b of main.querySelectorAll('button')) {
    if (b.innerText.trim() === 'Sign in' && b.closest('p')) {
      const p = b.closest('p'); const next = b.nextSibling; b.remove(); done.push('Sign in');
      if (next && next.nodeType === 3 && next.nodeValue.trim() === '.') next.remove();
      // the space left before the removed button
      const last = p.lastChild; if (last && last.nodeType === 3) last.nodeValue = last.nodeValue.replace(/\s+$/, '');
    }
  }
  return done;
}
