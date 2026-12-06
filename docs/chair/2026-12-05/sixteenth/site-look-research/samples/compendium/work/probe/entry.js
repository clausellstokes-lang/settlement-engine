(() => [...document.querySelectorAll('.sg .sg-fields > div')].map(d => { const dt = d.querySelector('dt'); const lab = dt.childNodes[0];
  const rg = document.createRange(); rg.selectNodeContents(lab); const rects = rg.getClientRects(); const lw = Math.round(rg.getBoundingClientRect().width);
  const pop = dt.querySelector('.cx-pop'); const pr = pop ? pop.getClientRects().length : 0; const pb = pop ? Math.round(pop.getBoundingClientRect().width) : 0;
  const dd = d.querySelector('dd').getBoundingClientRect();
  return [lab.textContent, 'labelW', lw, 'lines', rects.length, 'pop', pb, pr, 'dt', Math.round(dt.getBoundingClientRect().width), 'dd@', Math.round(dd.left), Math.round(dd.width), 'rowH', Math.round(d.getBoundingClientRect().height)].join(' '); }))()
