(() => { const r = (e) => { const b = e.getBoundingClientRect(); return Math.round(b.width*10)/10 + 'x' + Math.round(b.height*10)/10 + '@' + Math.round(b.left); };
  const imgs = [...document.querySelectorAll('.sg .cx-tiles img')].map(i => ({ src: i.getAttribute('src').split('/').pop(), box: r(i), natural: i.naturalWidth + 'x' + i.naturalHeight }));
  const sheet = document.querySelector('.sg-sheet'); const sb = sheet.getBoundingClientRect(); const cs = getComputedStyle(sheet);
  return { sheet: r(sheet), padL: cs.paddingLeft, nav: r(document.querySelector('.cx-hub-groups')), imgs }; })()
