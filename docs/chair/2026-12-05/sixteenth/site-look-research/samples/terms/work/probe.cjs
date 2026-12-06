const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'en-GB' });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await p.goto('http://localhost:4180/terms', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(400); try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch (_) {}
  await p.waitForTimeout(2500);
  const out = await p.evaluate(() => {
    const h1 = document.querySelector('h1');
    const chain = []; let n = h1; while (n && n !== document.body) { const s = getComputedStyle(n); chain.push({ tag: n.tagName, id: n.id, cls: String(n.className).slice(0,80), role: n.getAttribute('role'), bgi: s.backgroundImage.slice(0, 120), bgc: s.backgroundColor, maxW: s.maxWidth, w: Math.round(n.getBoundingClientRect().width) }); n = n.parentElement; }
    const page = h1.parentElement.parentElement.parentElement;
    const kids = Array.from(page.children).map((k) => ({ tag: k.tagName, role: k.getAttribute('role'), txt: (k.innerText||'').slice(0,100), html: k.outerHTML.slice(0, 300) }));
    const imgs = Array.from(document.querySelectorAll('img')).slice(0, 40).map((i) => { const r = i.getBoundingClientRect(); return [i.src.replace(location.origin,''), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), i.closest('header,footer,nav,main') ? i.closest('header,footer,nav,main').tagName : '-']; });
    const bgEls = Array.from(document.querySelectorAll('*')).filter((e) => getComputedStyle(e).backgroundImage !== 'none').map((e) => [e.tagName, String(e.className).slice(0,60), getComputedStyle(e).backgroundImage.slice(0, 160), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]);
    const links = Array.from(page.querySelectorAll('a')).map((a) => [a.innerText, getComputedStyle(a).color, a.getAttribute('style')]);
    const main = document.querySelector('main'); 
    return { chain, kids, imgs, bgEls, links, main: main ? [main.id, main.className] : null, header: document.querySelector('header') ? document.querySelector('header').className : null };
  });
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
