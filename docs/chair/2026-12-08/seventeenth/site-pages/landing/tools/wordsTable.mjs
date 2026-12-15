// wordsTable.mjs: table (f), THE WORDS of the landing (`/`): every string sample 6 prints, top to bottom, beside
// what the base (ea155aa2ad) prints for the same thing, one mark a row; then every base string the sample does not
// print (GONE); then the counts and the RULED tally against the words lane's 20 landing rows.
//
// Run (from the repo root):
//   node docs/chair/2026-12-08/seventeenth/site-pages/landing/tools/wordsTable.mjs \
//     <dir of pageMeasure text files: text-1440-out.txt, text-390-out.txt, text-1440-in.txt, text-390-in.txt> > f.md
// The argument is the folder holding text-{1440,390}-{out,in}.txt (`<size px>\t<tag>\t<text>`, document order, main).
//
// THE SAMPLE'S STRINGS (data below) are WORDS.md's Sample column, "the same" resolved to the row's Today text, with
// new-edits.js applied (its cuts, the move of "Credit pricing", the Realm's second paragraph, the closer). Today's
// text is the product at bbe955c40d (194de33b7c^, the commit before ruling 5's P40 sentence; WORDS.md quotes its
// Uathach O'Neill sentence and its "See Cartographer" row): src/copy/landing.js there. The town's own artifacts
// (dossier, Raw and Narrated, timeline, map, Chronicle, Founding Worlds cards) are WORDS.md "the same ... KEPT (real
// output, seed lf-033)"; their sources (landingFixture.js, LandingArtifacts.jsx, sampleSettlements.js) are byte-equal
// at bbe955c40d and ea155aa2ad (git diff --quiet), so their Today text is typed here as the base prints it.
//
// Each row's LOCATOR finds the base's string for the same thing in the base text, searching forward from the last
// row's hit (document order), so repeated short strings ("NPC", "·", "Week 1") bind to their own place. The script
// checks every mark against the comparison (full strings) and fails on a mismatch, and fails if any base line in
// main is neither located by a row nor annotated as GONE.
import fs from 'node:fs';
import path from 'node:path';

const DIR = process.argv[2];
if (!DIR) { console.error('usage: wordsTable.mjs <dir of pageMeasure text files>'); process.exit(2); }
const read = (name) => fs.readFileSync(path.join(DIR, name), 'utf8').split('\n').filter(Boolean)
  .map((l, i) => { const [size, tag, ...rest] = l.split('\t'); return { i, size: +size, tag, text: rest.join('\t') }; });
const BASE = { 1440: read('text-1440-out.txt'), 390: read('text-390-out.txt') };
const BASE_IN = { 1440: read('text-1440-in.txt'), 390: read('text-390-in.txt') };

// ---------------------------------------------------------------- the sample's strings (data)
const REALM_BODY2_P40 = 'Then advance time. In its first week Cnocby turned to the faith of Vael, its patron creed after a long contest of devotion; by week three the village had gone onto a war footing, and soon the split between the faiths ended, leaving its sectarian memory behind; then Étaín Sullivan set out to shield their people; and by week twelve crime had taken hold of its streets. Every one of those is a record the engine wrote, and every one carries its cause.';
// new-edits.js, ruling 5 then the chair's order 1: two clauses cut by exact match (83 words to 61)
const ORDER1_CUTS = [', its patron creed after a long contest of devotion', ', and soon the split between the faiths ended, leaving its sectarian memory behind'];
const REALM_BODY2_SAMPLE = ORDER1_CUTS.reduce((v, c) => { if (!v.includes(c)) throw new Error('cut not found: ' + c); return v.replace(c, ''); }, REALM_BODY2_P40);

const DOSSIER = ['road village · mountain', 'Cnocby', 'Draft', 'Population 82', 'Summary', 'Systems', 'World', 'Notes', 'Cnocby has no one thing to look at as you come in, only a great many small ones: a mended fence, a painted door, a bench beside a house. Earth-banked enclosures and older rounded foundations remain visible between newer halls.', 'A dispute over water access has run for two seasons, and those on each side of it no longer speak to one another.', 'NPC', 'derived · npcs', "Fearghus O'Brien, elder", '· goal: get the mill through the season without borrowing.', 'NPC', 'derived · npcs', 'Étaín Sullivan, the priestess', '· goal: have the old rights of the house of worship read out and recognised before anyone challenges them.', '+3 more in the dossier'];
const RAW = ['Raw', 'what the engine derived', 'route', ':', 'road · Picked from coherence-safe pool: road, road, road, isolated, isolated.', 'resource', ':', 'mountain_timber · present but depleted (The accessible mountain stands have been cleared faster than they can regrow.)', 'institution', ':', 'blacksmith · selected (Base chance 4% lifted by ×2.50 from nearby resources + terrain.)'];
const NARRATED = ['Narrated', '5 credits', 'The road made Cnocby by a coin’s width, three chances of it against two of nothing, and the mountain stands are being cleared faster than they grow back. The village keeps a smith on four chances in a hundred, more than doubled by the mountain and by what lies near it.', 'Narrate'];
const TIMELINE = ['Advance time · week 12', 'the spring of year 1', 'Week 1', 'Cnocby turns to the faith of Vael', 'After a long contest of devotion, Vael has become the patron creed of Cnocby.', 'Week 3', 'Cnocby goes onto a war footing', 'Cnocby is mustering its levies and doubling its watch.', 'Week 4', 'The split between the faiths is over', 'Religious conversion fracture is over, but it leaves sectarian memory, temple debt, ritual disputes behind.', 'Week 6', "Elder Council contests a rival's power", 'In Cnocby, Elder Council and Religious Authorities are fighting for the same supporters.', 'Week 11', 'Étaín Sullivan shields their people', 'Étaín Sullivan is shielding their people in a bid to protect their followers.', 'Week 12', 'Crime takes hold of Cnocby', "Thieves and racketeers are working Cnocby's streets in the open.", 'Every change carries its cause.', '12 weeks in'];
const MAP = ['Realm clock', 'Week 12, Year 1', 'Advance time', 'Border incident'];
const CHRONICLE = ['The Chronicle', 'writes itself', 'Beside it, the region: what the neighbours did while Cnocby was busy.', 'faith', 'Week 1', 'After a long contest of devotion, Korl has become the patron creed of Aryagrad.', 'stressor', 'Week 3', 'Cnocby is mustering its levies and doubling its watch.', 'crime', 'Week 12', "Thieves and racketeers are working Cnocby's streets in the open.", 'Cnocby', '⇆', 'Keshigordu', '·', 'trade partner', 'Penshaw', '⤬', 'Cnocby', '·', 'border incident'];
const FW_CARDS = [
  ['Cnocby', 'village', '·', 'mountain', 'A mountain village on a through road, where the good timber has been cut faster than it can grow back, and the farms, the common grazing and the mill keep the place.', 'Mountain road', 'Exhausted timber', 'Farms and grazing', 'Visit Cnocby'],
  ['Mossgate', 'town', '·', 'coastal', 'A harbour town with docks and a harbour master, where the merchant guilds and the religious authorities both hold power.', 'Coastal trade', 'Merchant guilds', 'Religious authority', 'Visit Mossgate'],
  ['Black Crag', 'city', '·', 'mountain', 'A mountain city built on iron, where the merchant guilds hold power and the mines now give up too little ore.', 'Industrial', 'Guild power', 'Dwindling resource', 'Visit Black Crag'],
];

// A row: where, widths, sample (string), loc (locator in the base; null = the base has no place for it), mark, id.
// Locator: { tag?, exact? | starts? | has? | re?, before? } ; `before` = stop the search at the first line with
// this exact text (the base's next landmark), so "nothing there" is proved for the place, not the page.
const both = ['1440', '390'];
const desk = ['1440'];
const same = (where, list, widths = desk) => list.map((s) => ({ where, widths, sample: s, loc: { exact: s }, mark: 'SAME' }));

const ROWS = [
  // ---- the first screen (both widths) ----
  { where: 'Hero', widths: both, sample: 'Your players have a thousand choices. Now you have every answer.', loc: { tag: 'h1' }, mark: 'RULED', id: 'L1' },
  { where: 'Hero', widths: both, sample: 'One click makes a town: its economy, its people, the quarrel it is having this week. Then time runs, and the town answers for it. A world that holds together.', loc: { tag: 'p', has: 'the town answers for it' }, mark: 'RULED', id: 'L2' },
  ...same('Hero', ['Forge your first settlement', 'Sign in'], both),
  ...same('Hero', ['Free. No account needed to forge your first town.'], both),
  { where: 'Hero, beside the free line (moved from The voice)', widths: both, sample: 'Credit pricing', loc: { exact: 'Credit pricing', before: { 1440: 'Follow the road', 390: null } }, mark: 'SAMPLE-NEW', id: '' },
  ...same('Hero', ['Follow the road']),
  // ---- 01 Forge ----
  { where: '01 Forge, label', widths: desk, sample: '01 · Forge', loc: { tag: 'span', exact: 'Forge' }, mark: 'RULED', id: 'L3' },
  { where: '01 Forge, heading', widths: desk, sample: 'A living town in one click. Twenty dials when you want them.', loc: { tag: 'h2', has: 'dials when you want' }, mark: 'RULED', id: 'L4' },
  { where: '01 Forge, paragraph', widths: desk, sample: 'Pick a size and forge. Everything after that is derived, not drawn from a table: where the road goes, which smith the hills make worth seating, which power is owed a favour, what was cut down a generation ago and never grew back. Open the Advanced panel and set terrain, age, wealth and trouble yourself.', loc: { tag: 'p', has: 'where the road goes' }, mark: 'RULED', id: 'L5' },
  ...same('01 Forge, the limit', ['Without an account, forge a Town. Sign in free for every size, saving, and full Basic / Advanced control.']),
  { where: '01 Forge, read-on link', widths: desk, sample: 'Read on: the voice', loc: { starts: 'Read on' }, mark: 'RULED', id: 'L7' },
  ...same('01 Forge, the sample dossier', DOSSIER),
  ...same('01 Forge, the sample dossier', ['Forge this exact town']),
  { where: '01 Forge, the sample dossier', widths: desk, sample: 'Same seed, same town. Every time.', loc: { tag: 'span', re: /same seed/i }, mark: 'RULED', id: 'L6' },
  // ---- 02 The voice ----
  { where: '02 The voice, label', widths: desk, sample: '02 · The voice', loc: { tag: 'span', exact: 'The voice' }, mark: 'RULED', id: 'L3' },
  ...same('02 The voice, heading', ['The same town, in a voice for the table.']),
  { where: '02 The voice, paragraph', widths: desk, sample: 'Left is what the engine derived about Cnocby: the road it rolled, the timber it marked out, the blacksmith it seated. Right is the same three facts for the table. The Narrative Layer never invents facts. Everything it needs is already in the brief.', loc: { tag: 'p', starts: 'Left is what the engine derived' }, mark: 'RULED', id: 'LN1' },
  ...same('02 The voice, the AI note', ['The Narrative Layer is powered by AI. Every AI feature here reads and proposes; only the deterministic engine writes canon.']),
  ...same('02 The voice, the Raw card', RAW),
  ...same('02 The voice, the Narrated card', NARRATED),
  // ---- 03 The Realm ----
  { where: '03 The Realm, label', widths: desk, sample: '03 · The Realm', loc: { tag: 'span', exact: 'The Realm' }, mark: 'RULED', id: 'L3' },
  ...same('03 The Realm, label pill', ['Cartographer']),
  ...same('03 The Realm, heading', ['Make it canon. Then let the world happen to it.']),
  ...same('03 The Realm, first paragraph', ['Canonize the draft and Cnocby becomes part of your campaign: it takes events, keeps a chronicle, remembers. Put it on the world map in the Realm with the towns around it, tie them together by trade and grudge, and add your own gods, guilds and goods in the Compendium.']),
  { where: '03 The Realm, second paragraph', widths: desk, sample: REALM_BODY2_SAMPLE, loc: { tag: 'p', starts: 'Then advance time.' }, mark: "THE PRODUCT'S", id: '(P40 194de33b7c; T-23 standing)' },
  { where: '03 The Realm, the button', widths: desk, sample: 'See Cartographer', loc: { exact: 'See Cartographer' }, mark: "THE PRODUCT'S", id: '(doors b74e08b0cc)' },
  { where: '03 The Realm, the button\'s pill', widths: desk, sample: 'Available at launch', loc: { exact: 'Available at launch' }, mark: "THE PRODUCT'S", id: '(doors b74e08b0cc)' },
  { where: '03 The Realm, the caption', widths: desk, sample: 'Turns on when you do. The free tier keeps working.', loc: { has: 'free tier keeps working' }, mark: "THE PRODUCT'S", id: '(doors b74e08b0cc; L8 not built)' },
  ...same('03 The Realm, the timeline card', TIMELINE),
  ...same('03 The Realm, the map', MAP),
  ...same('03 The Realm, the Chronicle', CHRONICLE),
  // ---- 04 The commons ----
  { where: '04 The commons, label', widths: desk, sample: '04 · The commons', loc: { tag: 'span', exact: 'The commons' }, mark: 'RULED', id: 'L3' },
  ...same('04 The commons', ['Towns others have forged.', 'You have just read one town. Walk the Gallery and take one that has already lived a little; admire and share freely, and fork one into your own Library with Cartographer. Cnocby is there to fork too, if you want to start from a place you already know.']),
  ...same('04 Founding Worlds', ['Founding Worlds']),
  { where: '04 Founding Worlds, lead', widths: desk, sample: 'Start somewhere already alive. Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed.', loc: { tag: 'p', has: 'curated settlements' }, mark: 'RULED', id: 'L10' },
  ...FW_CARDS.flatMap((c) => same(`04 Founding Worlds, card ${c[0]}`, c)),
  { where: '04 The commons, read-on link', widths: desk, sample: 'Read on: set out', loc: { starts: 'Read on' }, mark: 'RULED', id: 'L7' },
  // ---- 05 Set out ----
  { where: '05 Set out, label', widths: desk, sample: '05 · Set out', loc: { tag: 'span', exact: 'Set out' }, mark: 'RULED', id: 'L3' },
  { where: '05 Set out, heading (the sample sets its sub-line as the heading)', widths: desk, sample: 'Cnocby took one click and twelve weeks. Yours can start before the kettle boils.', loc: { has: 'kettle boils' }, mark: 'RULED', id: 'L9' },
  ...same('05 Set out', ['Forge your first settlement']),
  ...same('05 Set out, tier Wanderer', ['Wanderer']),
  { where: '05 Set out, tier Wanderer badge', widths: desk, sample: 'Free · account', loc: { tag: 'span', has: 'account' }, mark: 'RULED', id: 'L11' },
  ...same('05 Set out, tier Wanderer', ['A free account unlocks every size with full settlement customization, a Library with up to 3 saves, and sharing to the Gallery.']),
  ...same('05 Set out, tier Cartographer', ['Cartographer', 'Premium']),
  { where: '05 Set out, tier Cartographer body', widths: desk, sample: 'The living simulation: the Realm, wars that end themselves, custom content, and gallery import. Unlimited saves and unlimited exports.', loc: { tag: 'div', has: 'unlimited exports' }, mark: 'RULED', id: 'T-10a' },
  ...same('05 Set out, tier Surveyor', ['Surveyor']),
  { where: '05 Set out, tier Surveyor badge', widths: desk, sample: 'AI · early access', loc: { tag: 'span', re: /^AI\b/ }, mark: 'RULED', id: 'EA1' },
  { where: '05 Set out, tier Surveyor body', widths: desk, sample: 'The AI workshop, with Cartographer: an analyst for your world, prose briefs, and session interpretation that proposes edits for you to approve. It never writes canon. Bring your own key.', loc: { tag: 'div', starts: 'The AI workshop' }, mark: 'RULED', id: 'RULED-4 (Surveyor card)' },
  ...same('05 Set out', ['Full pricing']),
];

// Every base line the rows do not locate, with its cause (GONE: the base prints it, the sample does not).
const GONE = [
  { text: 'Every dossier answers the same question: given these constraints, what must this place be?', where: '01 Forge', id: '', cause: 'the sample\'s own cut (new-edits.js "axiom"); no words ruling; the base still prints it' },
  { text: 'No account needed', where: '01 Forge', id: '', cause: 'the sample\'s own cut ("micro"); no words ruling; the base still prints it' },
  { text: 'Save to Library', where: '01 Forge, the sample dossier', id: '', cause: 'the sample\'s own cut ("save row", with the line under it); no words ruling (N1 is another key, brief.library, which no component prints); the base still prints it' },
  { text: 'free account · saves to your Library', where: '01 Forge, the sample dossier', id: '', cause: 'cut with "Save to Library"; no words ruling; the base still prints it' },
  { text: 'Credit pricing', where: '02 The voice, under the Narrated card', id: '', cause: 'the sample MOVES it beside the free line (row "Credit pricing" above); no words ruling; the base still prints it here' },
  { text: 'Under development', where: '03 The Realm, beside the label pill', id: '', cause: 'added after the sample by the doors (b74e08b0cc, the mark); no words ruling' },
  { text: 'Under development', where: '03 The Realm, the paragraph mark', id: '', cause: 'added after the sample by the doors (b74e08b0cc); no words ruling' },
  { text: 'The world holds together. Yours can too.', where: '05 Set out, heading', id: '', cause: 'the sample\'s own cut (its sub-line becomes the heading); no words ruling cuts it; L9 cut the sub-line, so the base keeps this heading alone' },
  { text: 'Under development', where: '05 Set out, after the Cartographer body', id: '', cause: 'added after the sample by the doors (b74e08b0cc; T-10a moved its place to "custom content."); no words ruling' },
];
// Signed in, the one difference in main (both widths): checked below against the files.
const SIGNED_IN = { out: 'Sign in', in: 'Library', where: 'Hero, the second button (signed in)', cause: 'the product\'s (site defects B, P29, 1c70e65056): signed in, the slot leads to the Library; the sample was taken signed out (at its Today the button was hidden signed in); no words ruling' };

// The words lane's landing rows (WORDS-BUILD A's first close, "landing 15", d68591937d + 4b1b8b6191, and A3's 5,
// e6ac990e7c): 20 rows, 17 changed and 3 cut. Where each prints, for the tally.
const LANE_20 = [
  ['L1', 'changed'], ['L2', 'changed'], ['L3', 'changed'], ['L5', 'changed'], ['L6', 'changed'], ['L7', 'cut'], ['L9', 'cut'],
  ['L10', 'changed'], ['L11', 'changed'], ['B3', 'cut', 'a key no page prints (en.js hero.antiAi)'],
  ['B21', 'changed', 'the realm picture\'s provenance record, not a page'], ['LN1', 'changed'], ['RULED-4 (Surveyor card)', 'changed'],
  ['HC12', 'changed', 'the Founder card, which prints nowhere while the tier is by invitation'],
  ['DS5', 'changed', 'the Narrate notice, printed only after "Narrate" is pressed (not in the measured page)'],
  ['A1', 'changed', 'the signed-in hero\'s button, HomeHero.jsx (the forge\'s empty state), not `/`'],
  ['A3', 'changed', 'the signed-in hero\'s lead, HomeHero.jsx:340, not `/`'],
  ['A18', 'changed', 'the sample footer, HomeSampleDossier (the forge\'s empty state), not `/`'],
  ['N1', 'changed', 'landing.brief.library, which no component reads'],
  ['T-10a', 'changed'],
];
// RULED rows on this page that are NOT among the 20 (built by the lane after its first close, outside A3's 5).
const OUTSIDE_20 = { L4: 'RULED-1 L4 as ruled by T-29, 881deffdb8 (with L5 whole)', EA1: 'RULED-9 EA1, 585c7c7680 (supersedes L11\'s "AI, early access")' };

// ---------------------------------------------------------------- the comparison
const MARKS = ['SAME', 'RULED', "THE PRODUCT'S", 'SAMPLE-NEW', 'GONE'];
function match(line, loc) {
  if (loc.tag && line.tag !== loc.tag) return false;
  if (loc.exact !== undefined) return line.text === loc.exact;
  if (loc.starts !== undefined) return line.text.startsWith(loc.starts);
  if (loc.has !== undefined) return line.text.includes(loc.has);
  if (loc.re) return loc.re.test(line.text);
  return true;
}
const cursor = { 1440: 0, 390: 0 };
const used = { 1440: new Set(), 390: new Set() };
function locate(width, loc) {
  const lines = BASE[width];
  let stop = lines.length;
  const before = loc.before && (typeof loc.before === 'object' ? loc.before[width] : loc.before);
  if (before) { const b = lines.findIndex((l, k) => k >= cursor[width] && l.text === before); if (b >= 0) stop = b; }
  for (let k = cursor[width]; k < stop; k++) {
    if (used[width].has(k)) continue;
    if (match(lines[k], loc)) { used[width].add(k); cursor[width] = k + 1; return lines[k]; }
  }
  return null;
}
const out = [];
const fail = (m) => { console.error('wordsTable: ' + m); process.exit(1); };
for (const r of ROWS) {
  if (!MARKS.includes(r.mark)) fail('unknown mark ' + r.mark);
  const hits = r.widths.map((w) => ({ w, hit: locate(w, r.loc) }));
  const texts = [...new Set(hits.map((h) => (h.hit ? h.hit.text : null)))];
  if (texts.length > 1) fail(`row "${r.sample}": the widths print different things: ${JSON.stringify(texts)}`);
  const base = texts[0];
  const auto = base === null ? 'absent' : base === r.sample ? 'equal' : 'differs';
  const ok = { equal: ['SAME'], differs: ['RULED', "THE PRODUCT'S"], absent: ['RULED', "THE PRODUCT'S", 'SAMPLE-NEW'] }[auto];
  if (!ok.includes(r.mark)) fail(`row "${r.sample}": marked ${r.mark} but the base ${auto === 'absent' ? 'prints nothing' : auto === 'equal' ? 'prints the same' : 'prints "' + base + '"'}`);
  if (r.mark === 'RULED' && !r.id) fail(`row "${r.sample}": RULED with no row id`);
  out.push({ where: r.where + (r.widths.length === 2 ? ' (1440, 390)' : ''), sample: r.sample, base, mark: r.mark, id: r.id || '' });
}
// GONE: every base line not located, matched in order to its annotation
const left = [];
for (const w of ['1440', '390']) BASE[w].forEach((l, k) => { if (!used[w].has(k)) left.push({ w, ...l }); });
const gone = GONE.map((g) => ({ ...g, widths: [] }));
for (const l of left) {
  const g = gone.find((x) => x.text === l.text && !x.widths.includes(l.w) && (l.w === '1440' ? x.widths.length === 0 : true));
  if (!g) fail(`base line not accounted for at ${l.w}: ${l.tag} "${l.text}"`);
  g.widths.push(l.w);
}
for (const g of gone) if (!g.widths.length) fail('GONE annotation not found in the base: ' + g.text);
// signed in: the only difference in main must be the one named
for (const w of ['1440', '390']) {
  const a = BASE[w], b = BASE_IN[w];
  if (a.length !== b.length) fail(`signed in at ${w}: ${b.length} lines against ${a.length}`);
  const diffs = a.map((l, k) => [l.text, b[k].text]).filter(([x, y]) => x !== y);
  if (diffs.length !== 1 || diffs[0][0] !== SIGNED_IN.out || diffs[0][1] !== SIGNED_IN.in) fail(`signed in at ${w}: unexpected differences ${JSON.stringify(diffs)}`);
}
for (const g of gone) out.push({ where: g.where + (g.widths.length === 2 ? ' (1440, 390)' : ''), sample: null, base: g.text, mark: 'GONE', id: g.id, cause: g.cause });
out.push({ where: SIGNED_IN.where + ' (1440, 390)', sample: null, base: SIGNED_IN.in, mark: 'GONE', id: '', cause: SIGNED_IN.cause });

// ---------------------------------------------------------------- print
const short = (s) => (s === null ? '(nothing)' : (s.length > 60 ? s.slice(0, 60) + '…' : s)).replace(/\|/g, '\\|');
const p = (s = '') => process.stdout.write(s + '\n');
p('# Table (f): the landing\'s words, sample 6 against the base (ea155aa2ad)');
p();
p('Made by `docs/chair/2026-12-08/seventeenth/site-pages/landing/tools/wordsTable.mjs` (its header gives the command and how each');
p('string was resolved). Compared in full; strings over 60 characters shortened here. "(1440, 390)" marks a string');
p('both widths print (the phone is the first screen only); every other row is 1440. Signed out unless named.');
p();
p('| # | Where | Sample prints | Base prints | Mark | Row id |');
p('|---|---|---|---|---|---|');
// where two strings differ only past the shortened head, the Base cell names the first place they part
const parts = (a, b) => { let k = 0; while (k < a.length && a[k] === b[k]) k++; const at = Math.max(0, a.lastIndexOf(' ', k - 1) + 1);
  return ` (parts at character ${k}: sample "${a.slice(at, at + 40)}…", base "${b.slice(at, at + 40)}…")`.replace(/\|/g, '\\|'); };
out.forEach((r, k) => {
  const hidden = r.sample !== null && r.base !== null && r.sample !== r.base && short(r.sample) === short(r.base);
  p(`| ${k + 1} | ${r.where} | ${r.sample === null ? '—' : short(r.sample)} | ${short(r.base)}${hidden ? parts(r.sample, r.base) : ''} | ${r.mark} | ${r.id} |`);
});
p();
p('## The GONE rows: what the base prints and the sample does not');
p();
p('| # | Where | Base prints | Cause; ruling |');
p('|---|---|---|---|');
out.forEach((r, k) => { if (r.mark === 'GONE') p(`| ${k + 1} | ${r.where} | ${short(r.base)} | ${r.cause} |`); });
p();
p('## The sample\'s own cuts (new-edits.js) against the base');
p();
p('| The sample cuts | Base still prints it? | Ruling |');
p('|---|---|---|');
const has = (t) => BASE[1440].some((l) => l.text === t);
const hasStart = (t) => BASE[1440].some((l) => l.text.startsWith(t));
p(`| "Every dossier answers the same question…" | ${has('Every dossier answers the same question: given these constraints, what must this place be?') ? 'yes' : 'no'} | none |`);
p(`| "No account needed" (under the paragraph) | ${has('No account needed') ? 'yes' : 'no'} | none |`);
p(`| "Save to Library" and "free account · saves to your Library" | ${has('Save to Library') && has('free account · saves to your Library') ? 'yes, both' : 'no'} | none (N1 is the unprinted brief.library key) |`);
p(`| "Credit pricing" under The voice (moved beside the free line) | ${has('Credit pricing') ? 'yes, under The voice; not beside the free line' : 'no'} | none |`);
p(`| Closing heading "The world holds together. Yours can too." (replaced by its sub-line) | ${has('The world holds together. Yours can too.') ? 'yes, the heading' : 'no'}; the sub-line: ${hasStart('Cnocby took one click') ? 'yes' : 'no (L9 cut it)'} | the heading: none; the sub-line: L9 cut |`);
p(`| (the sample KEEPS) "Read on: the voice", "Read on: set out" | ${hasStart('Read on') ? 'yes' : 'no'} | L7 cut both |`);
p(`| The Realm's second paragraph, two clauses (order 1, 83 to 61 words) | ${BASE[1440].some((l) => l.text === REALM_BODY2_P40) ? 'yes, the 83-word P40 sentence whole' : 'other'} | none (P40 is the product's, 194de33b7c; the order-1 cut is the chair's order on the sample, not a words row) |`);
p();
p('## Counts');
p();
const count = Object.fromEntries(MARKS.map((m) => [m, out.filter((r) => r.mark === m).length]));
p('| Mark | Rows |');
p('|---|---|');
for (const m of MARKS) p(`| ${m} | ${count[m]} |`);
p(`| all | ${out.length} |`);
p();
p('## RULED against the words lane\'s 20 landing rows (17 changed, 3 cut)');
p();
const ruled = out.filter((r) => r.mark === 'RULED');
const ids = [...new Set(ruled.map((r) => r.id))];
const laneIds = LANE_20.map((x) => x[0]);
p(`RULED rows here: ${ruled.length} (strings), ${ids.length} distinct row ids: ${ids.join(', ')}.`);
p(`Of the lane's 20: ${laneIds.filter((i) => ids.includes(i)).length} appear here (${laneIds.filter((i) => ids.includes(i)).join(', ')}); `
  + `as strings, changed ${ruled.filter((r) => laneIds.includes(r.id) && LANE_20.find((x) => x[0] === r.id)[1] === 'changed').length}, cut ${ruled.filter((r) => laneIds.includes(r.id) && LANE_20.find((x) => x[0] === r.id)[1] === 'cut').length} (L3 is five labels, L7 two links).`);
p();
p('| Row | The lane\'s 20? | Here? | Why not here, or why extra |');
p('|---|---|---|---|');
for (const [i, kind, why] of LANE_20) p(`| ${i} | yes, ${kind} | ${ids.includes(i) ? 'yes' : 'no'} | ${ids.includes(i) ? '' : why} |`);
for (const i of ids.filter((x) => !laneIds.includes(x))) p(`| ${i} | no | yes | ${OUTSIDE_20[i] || '?'} |`);
