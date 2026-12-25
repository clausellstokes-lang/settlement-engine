/**
 * TONIGHT, the proof. Run from the root of the checkout, in shards (one shard of three takes about half a minute):
 *   node docs/chair/2026-12-25/tonight/proof.mjs 0 3 100   (shard, of how many, settlements in this shard; writes one JSON line)
 *   node docs/chair/2026-12-25/tonight/proof.mjs print friday-game town [crisis,crisis]   (one sheet, whole)
 *   node docs/chair/2026-12-25/tonight/proof.mjs sheets a:town b:village:famine c:city:famine,under_siege d:city::rolled   (many, whole)
 * Every settlement is born as the Forge button makes it (birthConfig, the laws' payloads); half with the priorities rolled, as the
 * landing's button does, half with the form's own.
 * It draws settlements as the Create page does, all six sizes in turn, a third of them under one or two forced crises, renders
 * the Overview itself and holds the page against it and against the record. The checks share no code with tonightPressing.js.
 */
import { createRequire } from 'node:module';
const ROOT = process.cwd();
const { createServer } = await import(createRequire(`${ROOT}/package.json`).resolve('vite').replace(/index\.cjs$/, 'dist/node/index.js'));
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error', appType: 'custom', optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, ws: false, watch: null }, oxc: { jsx: 'automatic' }, esbuild: { jsx: 'automatic' },
  define: { 'import.meta.env': JSON.stringify({ MODE: 'production', DEV: false, PROD: true, SSR: true, BASE_URL: '/' }) },
  resolve: { alias: [{ find: /^(.*)\/store\/index\.js$/, replacement: `${ROOT}/scripts/review/readerStoreStub.mjs` }] },
});
const L = (p) => server.ssrLoadModule(`/${p}`);
const [{ generateSettlementPipeline }, { foldSeat }, { DEFAULT_CONFIG }, { printRecordOf }, T, { STRESS_TYPE_MAP }, { rulingChainOf }, Overview, { safetyShownOf }, { statusCase }] = await Promise.all([
  'src/generators/generateSettlementPipeline.js', 'src/domain/openSettlement.js', 'src/store/configSlice.js', 'src/domain/display/printRecord.js',
  'src/domain/summary/tonightSheet.js', 'src/data/stressTypes.js', 'src/domain/dossier/powerStrata.js', 'src/components/new/tabs/OverviewTab.jsx',
  'src/domain/display/safetyShown.js', 'src/domain/display/labelCase.js'].map(L));
(await L('scripts/review/readerStoreStub.mjs')).setReaderStoreState({});
const { default: React } = await import('react');
const { renderToStaticMarkup } = await import('react-dom/server');

// a settlement is born as the Forge button makes it: the laws' payloads once, and the birth's laws round the form's own config
const { birthConfig, loadGenerationLawPayloads } = await L('src/domain/density/densityCreateBoundary.js');
await loadGenerationLawPayloads();
const birth = (seed, settType, st = [], rolled = false) => printRecordOf(foldSeat(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, ...(st.length ? { selectedStresses: st, selectedStressesRandom: false } : {}), ...(rolled ? { _randomizePriorities: true } : {}) }), null, { seed, customContent: {} })), { audience: 'owner' });
const governmentName = (s) => [s.powerStructure?.governmentType, s.powerStructure?.government, s.powerStructure?.governingName].flat().map((x) => (typeof x === 'string' ? x : JSON.stringify(x ?? ''))).join(' | ');
const plain = (t) => String(t ?? '').replace(/\u2019/g, "'").replace(/\s+/g, ' ');
const htmlText = (h) => plain(h.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'));

function printed(s) {
  const sheet = T.composeTonightSheet(s, { audience: 'owner' });
  if (!T.urgentOf) return JSON.stringify(sheet, null, 1);
  const { crisis, urgent } = T.urgentOf(sheet);
  const out = [`${s.name} (${s.tier})`];
  if (crisis) out.push(`${crisis.head.toUpperCase()}`, `  ${crisis.line}`);
  if (urgent) { out.push(urgent.head.toUpperCase()); for (const t of urgent.tensions) out.push(`  ${t.name}: ${t.text}`, `    Sides: ${t.sides.join(' · ')}`); if (urgent.line) out.push(`  ${urgent.line}`); }
  out.push('PEOPLE TO VOICE');
  for (const p of sheet.people) {
    out.push(`  ${p.name} (${T.personTagOf(p)})`, ...(T.reasonLineOf(p) ? [`    ${T.reasonLineOf(p)}`] : []));
    if (p.line) out.push(`    ${!T.printsAsWant(p) ? [T.secretLeadOf(p), p.line].filter(Boolean).join(' ') : p.sameAs ? `Wants the same as ${p.sameAs}.` : `Wants to ${p.line}`}`);
    for (const l of T.moreLinesOf(p)) out.push(`    ${l.label} ${l.text}`);
  }
  out.push('WHAT THE PLAYERS SEE FIRST', ...sheet.facts.map((f) => `  ${f.label}: ${f.text}`), 'PLOT HOOKS', ...T.hookGroupsOf(sheet.hooks).flatMap((g) => [`  ${g.source}`, ...g.texts.map((t) => `    ${t}`)]));
  return out.join('\n');
}

const [, , a, b, c] = process.argv;
if (a === 'print') { console.log(printed(birth(b, c, process.argv[5]?.split(',')))); await server.close(); process.exit(0); }

if (a === 'sheets') { for (const x of process.argv.slice(3)) { const [seed, tier, st, rolled] = x.split(':'); let s; try { s = birth(seed, tier, st?.split(',').filter(Boolean), rolled === 'rolled'); } catch (e) { console.error(`${x}: not born: ${e.message}`); continue; } console.log(`\n=== ${x}\n${printed(s)}`); } await server.close(); process.exit(0); }

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const KINDS = Object.keys(STRESS_TYPE_MAP);
const CLERIC = /priest|cleric|clergy|abbot|abbess|bishop|prelate|vicar|chaplain|monk|nun\b/i;
const ROLE_OF = [[/^Takes the worst of /, 'brunt'], [/^Holds the key to /, 'lever'], [/^Stands to gain from /, 'exploiter'], [/^Is behind /, 'instigator'], [/ is aimed at them\.$/, 'target'], [/^Leads the defence in /, 'defender'], [/^Would come to terms to end /, 'treater'], [/^Passes on the occupier's orders/, 'face'], [/^Profits from /, 'profiteer'], [/^Works with those behind /, 'collaborator'], [/^Is blamed for /, 'scapegoat'], [/^Could take either side in /, 'waverer'], [/^Has a say in /, 'voice']];
const out = { n: 0, crises: 0, crisesOn: 0, tensions: 0, tensionsOn: 0, sides: 0, safety: 0, people: 0, reasonsTrue: 0, hooks: 0, full: 0, kinds: {}, crisisKinds: {}, crimeWaves: {}, faults: [] };
for (let i = 0; i < Number(c); i += 1) {
  const k = i * Number(b) + Number(a);
  const turn = Math.floor(k / 3); const st = k % 3 === 0 ? [KINDS[turn % KINDS.length], ...(k % 2 ? [KINDS[(turn * 7 + 4) % KINDS.length]] : [])] : []; // every kind in turn
  const seed = `tonight-proof-${k}`;
  let s; try { s = birth(seed, TIERS[(k + Math.floor(k / 18)) % 6], [...new Set(st)], k % 2 === 1); } catch (e) { out.unborn = (out.unborn || 0) + 1; out.faults.push(`${seed}: not born (the forge): ${String(e.message).slice(0, 80)}`); continue; }
  const sheet = T.composeTonightSheet(s, { audience: 'owner' });
  const fault = (/** @type {string} */ m) => out.faults.push(`${seed}: ${m}`);
  const text = printed(s); const all = plain(text); const low = all.toLowerCase();
  const overview = htmlText(renderToStaticMarkup(React.createElement(Overview.default ?? Overview.OverviewTab, { settlement: s, publicDossier: false, playerView: false, narrativeNote: null, onNavigateTab: () => {}, worldState: null })));
  out.n += 1;
  // the crises and the tensions of the Overview, in its words, in its order
  for (const x of [s.stress].flat().filter(Boolean)) { out.crises += 1; if (sheet.crisis && [x.label, STRESS_TYPE_MAP[x.type]?.label].some((l) => l && low.includes(l.toLowerCase().replace(/ & /g, ' and '))) || low.includes(String(sheet.crisis?.type).toLowerCase())) out.crisesOn += 1; else fault(`crisis ${x.label} is not on the page`); }
  let at = -1;
  for (const t of s.history?.currentTensions || []) {
    out.tensions += 1;
    const sides = plain((t.factions || []).join(' · '));
    const mine = (sheet.tensions || []).find((x) => plain(x.sides.join(' · ')) === sides && overview.includes(plain(x.text)));
    if (mine && all.includes(plain(mine.text)) && overview.includes(sides)) { out.tensionsOn += 1; out.sides += 1; const here = sheet.tensions.indexOf(mine); if (here <= at) fault('tensions out of order'); at = here; } else fault(`tension ${t.type} is not on the page as the Overview says it`);
  }
  const safe = safetyShownOf(s, 'owner'); const said = sheet.facts.find((f) => f.id === 'safety')?.text;
  if (said && said === (safe.qualifier || `${statusCase(safe.band)}.`) && overview.toLowerCase().includes(plain(safe.qualifier || safe.band).toLowerCase())) out.safety += 1; else fault(`safety: ${said}`);
  // the people
  const by = (/** @type {string} */ n) => s.npcs.find((x) => x.name === n);
  const roles = [s.stress].flat().filter(Boolean).flatMap((x) => (x.cast?.roles || []).map((r) => ({ ...r, kindOf: x.type })));
  if (new Set(sheet.people.map((p) => p.name)).size !== sheet.people.length) fault('someone stands twice');
  if (sheet.people.length > 8 || sheet.hooks.length > 8) fault('more than eight');
  if (sheet.people.length === 8) out.full += 1;
  for (const x of [s.stress].flat().filter(Boolean)) out.crisisKinds[x.type] = (out.crisisKinds[x.type] || 0) + 1;
  if ((s.history?.currentTensions || []).some((t) => t.type === 'crime_wave')) { out.crimeWaves[s.tier] = (out.crimeWaves[s.tier] || 0) + 1; if (process.env.SEEDS) console.error(`WAVE ${seed}:${s.tier}:${st.join(',')}:${k % 2 ? 'rolled' : ''}`); }
  const near = sheet.people.filter((p) => p.why === 'cast' || p.why === 'side').map((p) => by(p.name));
  for (const p of sheet.people) {
    out.people += 1;
    const n = by(p.name); const r = String(p.reason || ''); let ok = false; let m;
    const powers = (s.powerStructure?.factions || []).map((f) => f.faction);
    const anchor = (/** @type {string} */ x, /** @type {string} */ words) => {
      const bare = plain(x).replace(/^the /, '');
      const isPerson = near.some((q) => q.name === x || q.name === bare); const isHouse = near.some((q) => plain(q.memberships ? q.structuralPosition?.institution ?? q.institution ?? '' : '').toLowerCase() === bare.toLowerCase());
      const known = isPerson || isHouse || sheet.people.some((q) => plain(q.house).toLowerCase() === bare.toLowerCase()) || powers.some((f) => plain(f).replace(/^The /, '').toLowerCase() === bare.toLowerCase()) || plain(governmentName(s)).toLowerCase().includes(bare.toLowerCase()) || near.some((q) => JSON.stringify(q).toLowerCase().includes(bare.toLowerCase()));
      return known && plain(words).toLowerCase().includes(bare.toLowerCase());
    };
    const kind = ROLE_OF.find(([re]) => re.test(r))?.[1];
    const said = (/** @type {any} */ q) => q.name && plain(s.pressureSentence).includes(plain(q.name)); // whoever the pressure sentence names
    const about = [...near, ...sheet.people.map((q) => by(q.name)), ...s.npcs.filter(said)];
    const tie = (s.relationships || []).find((x) => about.some((q) => q !== n && [x.from, x.to].includes(n.id) && [x.from, x.to].includes(q.id) && r.includes(q.name) && r.includes(n.name)) && plain(r).slice(-24) === plain(`${x.description}`.trim()).slice(-24)); // the tie's own words; an office in them may print in the settlement's own form
    if (kind) ok = roles.some((x) => x.role === kind && (x.id === n.id || x.id === n.name));
    else if ((m = r.match(/^Leads (.+), one side in the (.+)\.$/))) ok = (n.memberships || []).some((x) => plain(x.power).replace(/^The /, '') === plain(m[1]).replace(/^the /, '') && x.rank === 1);
    else if ((m = r.match(/^Belongs to (.+), one side in the (.+)\.$/))) ok = (n.memberships || []).some((x) => plain(x.power).replace(/^The /, '') === plain(m[1]).replace(/^the /, ''));
    else if ((m = r.match(/^Stands with (.+), one side in the (.+)\.$/))) ok = m[1] === 'the criminal network' ? n.category === 'criminal' : (n.memberships || []).some((x) => plain(x.power).replace(/^The /, '') === plain(m[1]).replace(/^the /, '')) || new RegExp(m[1].replace(/^the /, ''), 'i').test(JSON.stringify([n.title, n.role, n.institution, n.structuralPosition]));
    else if ((m = r.match(/^Has (?:plans|hopes) that involve (.+)\.$/))) ok = anchor(m[1], `${n.goal?.short} ${n.goal?.long}`) && (plain(p.life || p.line).toLowerCase().includes(plain(m[1]).replace(/^the /, '').toLowerCase()));
    else if ((m = r.match(/^Has a secret to do with (.+)\.$/))) ok = anchor(m[1], n.secret?.what) && all.includes(plain(n.secret.what).slice(1));
    else if ((m = r.match(/^Has a plot hook to do with (.+)\.$/))) ok = anchor(m[1], JSON.stringify(n.plotHooks)) && !!p.hook;
    else if (tie) ok = about.some((q) => q !== n && (q.id === tie.from || q.id === tie.to));
    else if ((m = r.match(/^Has ties to (.+)\.$/))) { const o = by(m[1]); ok = !!o && about.includes(o) && (s.relationships || []).some((x) => (x.from === n.id && x.to === o.id) || (x.to === n.id && x.from === o.id)) && (!!p.tie || sheet.people.some((q) => q.name === o.name && sheet.people.indexOf(q) < sheet.people.indexOf(p) && plain(q.tie || q.reason).slice(-24) === plain((s.relationships.find((x) => [x.from, x.to].includes(n.id) && [x.from, x.to].includes(o.id)) || {}).description).trim().slice(-24))); }
    else if (r === '') ok = p.why === 'named' && said(n) && all.includes(plain(s.pressureSentence).slice(1, -1));
    else if (r === 'Holds the seat.') ok = rulingChainOf(s).npc?.name === n.name;
    else if (r === 'Is the senior cleric.') ok = (n.category === 'religious' || (n.memberships || []).some((x) => (s.powerStructure?.factions || []).some((f) => f.faction === x.power && f.category === 'religious'))) && !s.npcs.some((x) => x.category === 'religious' && CLERIC.test(`${x.title ?? ''} ${x.role ?? ''}`) && x !== n && !x.ousted && (x.power || 0) > (n.power || 0));
    else if (/^Is hiding something about /.test(r)) ok = p.says === 'secret' && !!n.secret?.what && roles.length + [s.stress].flat().filter(Boolean).length > 0;
    const label = !r ? 'no line: the pressure sentence says it' : kind || (tie ? 'the tie, in its own sentence' : r.replace(/^(Leads|Belongs|Stands with|Is hiding|Has (?:plans|hopes|a secret|a plot hook|ties)) .*/, '$1'));
    out.kinds[label] = (out.kinds[label] || 0) + 1;
    if (ok) out.reasonsTrue += 1; else fault(`${p.name}: "${r}" is not on the record`);
    if (!p.role && !p.house) fault(`${p.name}: no office`);
    if (p.line === '' && p.says === 'want' && /Wants to\s*$/m.test(text)) fault(`${p.name}: empty label`);
  }
  // the hooks, and no empty label
  out.hooks += sheet.hooks.length;
  const texts = sheet.hooks.map((h) => h.text);
  if (new Set(texts).size !== texts.length) fault('a hook twice');
  if (texts.some((t) => sheet.people.some((p) => [p.line, p.hook, p.secret, p.tie].includes(t)))) fault('a hook said again');
  if (/: *$|undefined|null|\[object|\{x\}|\{it\}/m.test(text.replace(/^[A-Z ]+$/gm, ''))) fault(`an empty label: ${text.match(/.*(: *$|undefined|null|\[object).*/m)?.[0]}`);
}
console.log(JSON.stringify(out));
await server.close();
process.exit(0);
