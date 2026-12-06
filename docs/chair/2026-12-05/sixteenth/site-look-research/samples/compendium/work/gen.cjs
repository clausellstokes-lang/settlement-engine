// gen.cjs: writes the new side's fragments from what the served pages print today (work/data.json).
// No entry's own text is changed; only its setting. "Thorp" reads "Thorpe" (house ruling of 2026-09-19).
const fs = require('fs'); const path = require('path');
const D = require('./data.json');
const OUT = path.resolve(__dirname, '..');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const thorpe = (s) => s === 'Thorp' ? 'Thorpe' : s;

// ---------------------------------------------------------------- THE ENTRY: /compendium/tier-village
const lines = D.entry.split('\n').map((s) => s.trim()).filter(Boolean);
const at = (k) => lines.indexOf(k);
const pairsFrom = (start, n) => { const out = []; for (let i = 0; i < n; i++) out.push([lines[start + 2 * i], lines[start + 2 * i + 1]]); return out; };
const tiers = []; { let i = at('Thorp'); for (let k = 0; k < 6; k++) { tiers.push([lines[i], lines[i + 1], lines[i + 2]]); i += 3; } }
const routes = pairsFrom(at('Trade Route Access') + 1, 6);
const threats = pairsFrom(at('Monster Threat') + 2, 3);
const terrain = pairsFrom(at('Terrain') + 2, 7);
const lead = lines[at('Tiers & Routes') + 1];
const threatNote = lines[at('Monster Threat') + 1];
const terrainNote = lines[at('Terrain') + 1];
const KEEP = 'The regional threat set at generation.';
if (!threatNote.startsWith(KEEP)) throw new Error('threat note moved: ' + threatNote);
const field = (dt, dd, id) => `<div${id ? ` id="${id}"` : ''}><dt>${dt}</dt><dd>${dd}</dd></div>`;
const villageDd = (s) => s.replace('Weekly market.', '<a href="/compendium/institutions#inst-weekly-market">Weekly market</a>.');
const entry = `<div class="sg-sheet sg-sheet--reading">
<p class="cx-back"><a class="sg-btn sg-btn--plain" href="/compendium">Back</a></p>
<header class="sg-head">
<ol class="cx-path" aria-label="Path"><li><a href="/compendium">Compendium</a></li><li><a href="/compendium/tiers">Tiers &amp; Routes</a></li><li aria-current="page">Village</li></ol>
<h1>Tiers &amp; Routes</h1>
</header>
<p class="cx-hubsearch"><input class="cx-search" type="search" aria-label="Search catalog" placeholder="Search..."></p>
<div class="sg-prose cx-note" id="tiers"><p>${esc(lead)}</p></div>
<dl class="sg-fields">
${tiers.map(([n, pop, d]) => field(`${esc(thorpe(n))}<span class="cx-pop">${esc(pop)}</span>`, n === 'Village' ? villageDd(esc(d)) : esc(d), 'tier-' + n.toLowerCase())).join('\n')}
</dl>
<h2 class="cx-sec" id="trade-routes">Trade route access</h2>
<dl class="sg-fields">
${routes.map(([n, d]) => field(esc(n), esc(d))).join('\n')}
</dl>
<h2 class="cx-sec" id="threat">Monster threat</h2>
<div class="sg-prose cx-note"><p>${esc(KEEP)}</p></div>
<dl class="sg-fields">
${threats.map(([n, d]) => field(esc(n), esc(d))).join('\n')}
</dl>
<h2 class="cx-sec" id="terrain">Terrain</h2>
<div class="sg-prose cx-note"><p>${esc(terrainNote)}</p></div>
<dl class="sg-fields">
${terrain.map(([n, d]) => field(esc(n), esc(d))).join('\n')}
</dl>
</div>`;
fs.writeFileSync(path.join(OUT, 'entry-new.html'), entry + '\n');

// ---------------------------------------------------------------- THE SECTION: /compendium/institutions
const inst = D.institutions;
const classOf = (i) => i.tags.filter((t) => t !== 'Core')[0];
const classes = []; const byClass = {};
for (const i of inst) { const c = classOf(i); if (!byClass[c]) { byClass[c] = []; classes.push(c); } byClass[c].push(i); }
const cid = (c) => 'class-' + c.toLowerCase().replace(/[^a-z]+/g, '-');
const OPEN = new Set(['inst-subsistence-farming', 'inst-weekly-market']);
const row = (i) => {
  const size = thorpe((i.facts.find((f) => f[0] === 'Size') || [])[1] || '');
  const rest = i.facts.filter((f) => f[0] !== 'Size');
  return `<li id="${i.id}"><details class="cx-fold"${OPEN.has(i.id) ? ' open' : ''}><summary><span class="cx-row"><span><span class="cx-name">${esc(i.name)}</span>${i.tags.includes('Core') ? '<span class="cx-core">Core</span>' : ''}</span><span class="cx-fact">${esc(size)}</span></span></summary>
<div class="cx-body">${i.desc ? `<p>${esc(i.desc)}</p>` : ''}<dl class="cx-facts">${rest.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></details></li>`;
};
const LEAD2 = 'Each entry rolls a base chance shifted by the matching priority slider band; a Core entry always generates.';
const section = (open) => `<div class="sg-sheet sg-sheet--reading">
<p class="cx-back"><a class="sg-btn sg-btn--plain" href="/compendium">Back</a></p>
<header class="sg-head">
<ol class="cx-path" aria-label="Path"><li><a href="/compendium">Compendium</a></li><li aria-current="page">Institutions</li></ol>
<h1>Institutions</h1>
<p class="sg-deck">${esc(D.instLead[0])}</p>
</header>
<p class="cx-hubsearch"><input class="cx-search" type="search" aria-label="Search catalog" placeholder="Search..."></p>
<div class="sg-prose cx-lead"><p>${inst.length} institutions</p><p>${esc(LEAD2)}</p></div>
<nav class="sg-index" aria-label="Institutions by class">
${classes.map((c) => `<span class="cx-ix"><a href="#${cid(c)}">${esc(c)}</a><span class="cx-count">${byClass[c].length}</span></span>`).join('\n')}
</nav>
${classes.map((c) => `<h2 id="${cid(c)}">${esc(c)}</h2>
<ul class="cx-roll">
<li class="cx-rollhead"><span class="sg-label">Size</span></li>
${byClass[c].map(row).join('\n')}
</ul>`).join('\n')}
</div>`;
fs.writeFileSync(path.join(OUT, 'section-new.html'), section() + '\n');
// a variant with every fold open: the length if nothing were folded (for MEASURES only, kept in alt/)
fs.writeFileSync(path.join(OUT, 'alt', 'section-allopen.html'), section().replace(/<details class="cx-fold">/g, '<details class="cx-fold" open>') + '\n');

// ---------------------------------------------------------------- THE HUB: /compendium
const T = D.hub.tiles.map((t) => ({ slug: t.href.split('/').pop(), name: t.name, count: t.count, kicker: t.kicker.trim(), launch: /Available at launch/.test(t.extra) }));
const tile = (t) => `<li><a href="/compendium/${t.slug}"><img src="/backgrounds/compendium/${t.slug}.webp" alt="" width="800" height="320"><span class="cx-tile-line"><span class="cx-tile-name">${esc(t.name)}</span>${t.count ? `<span class="cx-tile-count">${esc(t.count)}</span>` : ''}</span>${t.launch ? '<span class="cx-launch">Available at launch</span>' : ''}</a></li>`;
const world = T.filter((t) => /world/i.test(t.kicker)); const works = T.filter((t) => /how it works/i.test(t.kicker)); const none = T.filter((t) => !t.kicker);
const hubHead = `<header class="sg-head">
<h1>Compendium</h1>
<p class="sg-deck">How the simulator builds and runs a settlement: the rules behind every dossier.</p>
</header>
<p class="cx-hubsearch"><input class="cx-search" type="search" aria-label="Search the whole Compendium" placeholder="Search the whole Compendium…"></p>`;
const hub = `<div class="sg-sheet cx-hub">
${hubHead}
<nav aria-label="Compendium sections" class="cx-hub-groups">
<section aria-labelledby="g-world"><h2 class="cx-group" id="g-world">The world</h2><ul class="cx-tiles">${world.map(tile).join('')}</ul></section>
<section class="cx-half" aria-labelledby="g-works"><h2 class="cx-group" id="g-works">How it works</h2><ul class="cx-tiles">${works.map(tile).join('')}</ul></section>
<section class="cx-half cx-nohead"><ul class="cx-tiles">${none.map(tile).join('')}</ul></section>
</nav>
</div>`;
fs.writeFileSync(path.join(OUT, 'hub-new.html'), hub + '\n');

// ---------------------------------------------------------------- THE HUB as drawer labels with counts (alt/)
const drawer = (t) => `<li><a href="/compendium/${t.slug}">${esc(t.name)}</a>${t.count ? `<span class="sg-num">${esc(t.count)}</span>` : (t.launch ? '<span class="cx-launch">Available at launch</span>' : '')}</li>`;
const drawers = `<div class="sg-sheet sg-sheet--reading">
${hubHead}
<h2 class="cx-group" id="d-world">The world</h2>
<ul class="sg-roll">${world.map(drawer).join('')}</ul>
<h2 class="cx-group" id="d-works">How it works</h2>
<ul class="sg-roll">${works.map(drawer).join('')}</ul>
<ul class="sg-roll">${none.map(drawer).join('')}</ul>
</div>`;
fs.writeFileSync(path.join(OUT, 'alt', 'hub-drawers.html'), drawers + '\n');
console.log({ classes: classes.map((c) => c + ' ' + byClass[c].length), tiles: T.length, world: world.length, works: works.length, none: none.length });
