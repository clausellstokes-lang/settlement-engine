// new-edits.js: the landing's new side, done in place on the product's own page (the landing stays a full painting,
// so nothing of it is hidden and re-drawn). Run in the page by work/land.cjs with { variant, html }.
//   variant "A": the opening line as it stands.   variant "B": "A living town in one click." (item 3).
// Every word change is listed in WORDS.md. Shell (header, footer) is never touched: everything is scoped to main.
(args) => {
  const main = document.querySelector('main#main-content');
  const phone = innerWidth < 600;
  const done = [];
  const tpl = (id) => { const d = document.createElement('div'); d.innerHTML = args.html; const t = d.querySelector('#' + id); return t.content ? t.content.cloneNode(true) : t; };
  const byText = (sel, text, exact = true) => Array.from(main.querySelectorAll(sel)).filter((e) => (exact ? e.textContent.trim() === text : e.textContent.trim().startsWith(text)));
  const hero = main.querySelector('section.sf-landing-hero');

  // ---- 1. the opening line (item 3) and the line it moves from ----
  if (args.variant === 'B') { const h1 = main.querySelector('#sf-hero-title'); h1.textContent = 'A living town in one click.'; done.push('h1 B'); }
  // ruling 1 (second pass): the first stop's heading stays the product's own, whole; the first cut's cut is withdrawn.

  // ---- 2. the pointer to prices beside the free line (Add 2); the link under "The voice" moves here ----
  const free = byText('div', 'Free. No account needed to forge your first town.')[0];
  if (free) { free.classList.add('lp-free'); free.append(' '); free.append(tpl('lp-price')); done.push('price link'); }
  for (const b of byText('button', 'Credit pricing')) { b.remove(); done.push('voice pricing button moved'); }

  // ---- ruling THE PHONE (second pass): on a phone the landing is its first screen and nothing else. Only two changes
  // reach it: the pointer to prices (above) and no text under 12 px. Nothing else on the phone is touched.
  if (phone) {
    for (const el of main.querySelectorAll('*')) {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) continue;
      if (parseFloat(getComputedStyle(el).fontSize) < 12) { el.style.setProperty('font-size', '12px', 'important'); done.push('floor 12: ' + el.textContent.trim().slice(0, 30)); }
    }
    return done;
  }

  // ---- ruling 5 (second pass): the Realm's second paragraph takes the defects lane's sentence (P40, 194de33b7c);
  // its first half is unchanged
  {
    // order 1 of the chair's reading of the second pass: by cutting only, 83 words to 61; the two clauses that go are
    // ", its patron creed after a long contest of devotion" and ", and soon the split between the faiths ended, leaving its sectarian memory behind"
    const OLD2 = "; then Uathach O'Neill set out to shield their people as crime took hold of its streets; and by week twelve its trade routes had broken down, its traders with little to sell.";
    const NEW2 = '; then Étaín Sullivan set out to shield their people; and by week twelve crime had taken hold of its streets.';
    const CUTS = [', its patron creed after a long contest of devotion', ', and soon the split between the faiths ended, leaving its sectarian memory behind'];
    for (const p of byText('p', 'Then advance time.', false)) {
      const tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n;
      while ((n = tw.nextNode())) if (n.nodeValue.includes(OLD2)) {
        let v = n.nodeValue.replace(OLD2, NEW2); for (const c of CUTS) { if (!v.includes(c)) throw new Error('cut not found: ' + c); v = v.replace(c, ''); }
        n.nodeValue = v; done.push('realm body2');
      }
    }
  }

  // ---- 3. cuts the word table marks (words/home section 7) ----
  for (const p of byText('p', 'Every dossier answers the same question', false)) { p.remove(); done.push('axiom'); }
  for (const p of byText('p', 'No account needed')) { p.remove(); done.push('micro'); }
  for (const s of byText('span', 'Save to Library')) { s.parentElement.remove(); done.push('save row'); }
  // the closing heading said "A world that holds together." again; its own line under it becomes the heading (no word changes)
  const ch2 = byText('h2', 'The world holds together. Yours can too.')[0];
  if (ch2) { const sub = byText('p', 'Cnocby took one click and twelve weeks.', false)[0]; if (sub) { ch2.textContent = sub.textContent.trim(); sub.remove(); ch2.classList.add('lp-closer-h'); done.push('closer'); } }

  // ---- 4. one gold action on a screen: the three "Visit" buttons take the product's secondary drawing ----
  for (const b of main.querySelectorAll('button')) {
    if (/^Visit /.test(b.textContent.trim())) { b.classList.add('lp-plainbtn'); done.push('visit plain'); }
  }

  // ---- 5. the journey's cards become plates in hairline frames: no rounded corner, no shadow (Take out 3) ----
  // Buttons keep the product's drawing (its 4 px corner). The hero keeps its composition.
  for (const e of main.querySelectorAll('*')) {
    if (hero && hero.contains(e)) continue;
    if (e.closest('.sg')) continue;
    if (e.closest('button')) continue;
    const s = getComputedStyle(e);
    const rad = parseFloat(s.borderTopLeftRadius) || 0;
    if (rad > 0) { e.style.setProperty('border-radius', '0', 'important'); e.dataset.lpPlate = '1'; }
    if (s.boxShadow !== 'none') {
      if (/inset/.test(s.boxShadow)) e.style.setProperty('border-bottom', '2px solid var(--oc-ink-strong, #2C2210)'); // the tab's mark, drawn as a rule
      e.style.setProperty('box-shadow', 'none', 'important');
    }
    // text on paper, never on the film: the translucent panels and plates become opaque paper. The stops' own
    // cream wash (the sections) stays as drawn, so the film still reads through around the plates, as today.
    const bg = s.backgroundColor; const m = /rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/.exec(bg);
    if (m && +m[4] > 0.5 && +m[4] < 1 && +m[1] > 240 && e.tagName !== 'SECTION') e.style.setProperty('background-color', 'var(--sem-page-bg, #FBF5E6)', 'important');
    // gold-tinted chips: gold means the main action only (item 7); the chip keeps its words in a hairline frame
    if (m && +m[1] === 201 && +m[2] === 162 && +m[4] < 0.5) { e.style.setProperty('background-color', 'transparent', 'important'); e.style.setProperty('border', '1px solid var(--oc-ink-hairline, #C8B89A)', 'important'); e.style.setProperty('color', 'var(--oc-ink-body, #4A3B22)', 'important'); }
    // the waypoint's road segment: a gradient becomes a plain rule
    if (/gradient/.test(s.backgroundImage) && e.offsetWidth === 1) { e.style.setProperty('background-image', 'none'); e.style.setProperty('background-color', 'var(--oc-ink-secondary, #6B5340)'); }
  }
  // text set on paper in an ink too pale for it (the product's MUTED, 3.4 to 1 on the page tone) takes the house's
  // secondary ink (--oc-ink-secondary, 6.6 to 1): the same brown, one step darker. Paper only: the hero and the
  // closing painting are left as they are drawn.
  const lum = (r, g, b) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const paperL = lum(251, 245, 230);
  for (const e of main.querySelectorAll('*')) {
    if ((hero && hero.contains(e)) || e.closest('.sg, button, .sf-landing-scene-dark')) continue;
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) continue;
    const c = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/.exec(getComputedStyle(e).color); if (!c) continue;
    const l = lum(+c[1], +c[2], +c[3]); const cr = (Math.max(l, paperL) + 0.05) / (Math.min(l, paperL) + 0.05);
    let bgEl = e, bgc = null; while (bgEl && bgEl !== main) { const b = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/.exec(getComputedStyle(bgEl).backgroundColor); if (b && (b[4] === undefined || +b[4] > 0.5)) { bgc = b; break; } bgEl = bgEl.parentElement; }
    if (bgc && lum(+bgc[1], +bgc[2], +bgc[3]) < 0.7) continue;   // a coloured chip or a dark ground: not paper
    if (cr < 4.5 || (c[4] !== undefined && +c[4] < 1)) { e.style.setProperty('color', 'var(--oc-ink-secondary, #6B5340)', 'important'); }
  }
  // the decorative "Advance time" on the map: a gold face on something that is not the main action
  for (const s of byText('span', 'Advance time')) { if (getComputedStyle(s).backgroundColor === 'rgb(201, 162, 76)') s.classList.add('lp-plainface'); }
  // the waypoint labels: the grammar's label voice (Nunito capitals at 14), square
  for (const s of main.querySelectorAll('span')) { if (/^0\d · /.test(s.textContent.trim()) || s.textContent.trim() === 'Cartographer' && s.parentElement && /^0\d · /.test(s.parentElement.textContent.trim())) s.classList.add('lp-way'); }
  // the tier strip on the closing painting: paper plates, ink type
  for (const d of main.querySelectorAll('div')) {
    const t = d.firstElementChild && d.firstElementChild.firstElementChild;
    if (t && /^(Wanderer|Cartographer|Surveyor)$/.test(t.textContent.trim()) && d.children.length >= 2 && d.closest('.sf-landing-scene-dark')) d.classList.add('lp-tier');
  }

  // ---- 6. the type floor: 14 px for working text (decision 5; rule 11), both widths; reading text keeps its 16 to 18 ----
  {
    for (const e of main.querySelectorAll('*')) {
      if (e.closest('.sg')) continue;
      if (![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) continue;
      const fs = parseFloat(getComputedStyle(e).fontSize);
      if (fs < 14) e.style.setProperty('font-size', '14px', 'important');
    }
  }

  // ---- 7. (first cut) the road at 390 is withdrawn: alt/road/ ----

  // ---- order 2 (chair, on the second pass): no word alone on a heading's last line. Typesetting only, no word changes:
  // in a stop's heading of two sentences that wraps badly, each sentence starts its own line, balanced (.lp-sent).
  for (const id of ['sf-forge-title', 'sf-realm-title', 'sf-closer-title']) {
    const h = main.querySelector('#' + id); if (!h || h.children.length) continue;
    const parts = h.textContent.trim().split(/(?<=\.)\s+/); if (parts.length !== 2) continue;
    h.textContent = '';
    parts.forEach((s, i) => { if (i) h.append(' '); const sp = document.createElement('span'); sp.className = 'lp-sent'; sp.textContent = s; h.append(sp); });
    done.push('sentences ' + id);
  }
  return done;
}
