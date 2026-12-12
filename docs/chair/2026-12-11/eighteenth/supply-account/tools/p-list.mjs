#!/usr/bin/env node
/**
 * p-list.mjs (SUPPLY 6; a measure, it changes nothing under src or tests): LIST P, PROPOSED BEFORE ANYTHING OF IT IS BUILT
 * (E-115 point 3 (j)): THE CULTURE PACKS' OWN NAMES FOR GOODS become wants of the townsfolk for goods of the table, active
 * where today's rule makes them active; a name that is no carried good goes. Run from the root:
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/p-list.mjs <out.md> [--corpus]
 *
 * MACHINE-MADE ROWS, read from the engine's own table as it stands (`src/generators/demandProfile.js :: FACTION_DEMAND`,
 * read as text: it is not exported): one row a distinct label, with every slot it stands in (category, culture, place in
 * the faction's list: today's rule takes the first not suppressed). For each row the tool reads, from the supply tables:
 * what the label resolves to today (`goodsOfListName`, as law 12 reads it); and, for each good proposed, whether it is
 * MADE (a recipe makes it or makes it to order), GIVEN (a ground or the place gives it) or OF THE FAR ROAD, or none of the
 * three (MADE NOWHERE: a want of it would breach the law of W, so the row is the chair's).
 * With --corpus it also births the 720 of `censusPlan('r2')` and counts, by tier, the towns whose stored import list
 * carries the label (a trailing bracket struck), and the towns carrying any label of the packs.
 * HAND-WRITTEN, MARKED: each row's proposal (`PROPOSE` below): the want's goods, ordered as a need is (any one meets it;
 * the first the one wanted), or [] where the label names no carried good and goes; READ where every good proposed is
 * named in the label by one of its own names in the goods' table, whole words; else JUDGED with a phrase of reason.
 * A row with no proposal makes the tool fail; so does a proposal with no row, or a good that is not a carried good of
 * the table, or a mark of READ the label's words do not bear out.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [out, flag] = process.argv.slice(2);
if (!out) throw new Error('usage: p-list.mjs <out.md> [--corpus]');
const ROOT = new URL('../../../../../../', import.meta.url).pathname;
const imp = (f) => import(pathToFileURL(join(ROOT, f)).href);
const { SUPPLY_RECIPES: R, SUPPLY_GROUNDS: G, SUPPLY_PLACE_GIVES: PL } = await imp('src/data/supplyRecipes.js');
const { SUPPLY_GOODS: GO, CARRIED_KINDS } = await imp('src/data/supplyGoods.js');
const { goodsOfListName } = await imp('src/domain/supply/supplyLaws.js');

// ── THE ROWS, read from the engine's table as text.
const src = readFileSync(join(ROOT, 'src/generators/demandProfile.js'), 'utf8');
const body = src.slice(src.indexOf('const FACTION_DEMAND'), src.indexOf('// ── Supply chain suppression'));
const slots = new Map(); // label -> ['category/culture#n']
let cat = null;
for (const line of body.split('\n')) {
  const c = /^ {2}(\w+): \{/.exec(line);
  if (c) { cat = c[1]; continue; }
  const m = /^ {4}(\w+):\s*\[\[(.*)\]\],/.exec(line);
  if (!m) continue;
  [...m[2].matchAll(/'([^']*)'/g)].map((x) => x[1]).forEach((label, i) => {
    if (!slots.has(label)) slots.set(label, []);
    slots.get(label).push(`${cat}/${m[1]}#${i + 1}`);
  });
}
const SLOTS = [...slots.values()].reduce((n, s) => n + s.length, 0);
if (SLOTS !== 198) throw new Error(`p-list: read ${SLOTS} slots of the packs, not 198 (6 categories, 11 cultures, 3 each)`);

const J = (goods, why) => ({ goods, mark: 'JUDGED', why });
const RD = (goods, why = 'the label names it') => ({ goods, mark: 'READ', why });
const GOES = (why) => ({ goods: [], mark: 'JUDGED', why });

/** THE PROPOSALS, by label: the want's goods, ordered (any one meets it), or [] (the label goes). */
const PROPOSE = {
  // ── government: prestige goods
  'Spices and rare aromatics': RD(['spices']),
  'Fine silk and brocade': J(['fine_cloth'], 'silk and brocade are the fine cloth of the table ("Luxury textiles")'),
  'Carved ivory and ebony': J(['decorative_items'], 'carved luxury work; ivory and ebony are no good of the table'),
  'Fine porcelain and lacquerware': J(['pottery'], 'porcelain is fired ware; lacquer is no good of the table'),
  'Silk and embroidered cloth': J(['fine_cloth'], 'as silk and brocade'),
  'Exotic incense': RD(['incense']),
  'Fine wine and amphorae': RD(['wine']),
  'Marble and ornamental stone': J(['cut_stone'], 'stone dressed for show is the table\'s cut stone'),
  'Luxury glassware': RD(['glassware']),
  'Master-crafted plate armour': J(['fine_arms'], 'the table\'s fine arms ("Master-crafted weapons")'),
  'Imported wine and spices': RD(['wine', 'spices']),
  'Fine furs and pelts': RD(['furs']),
  'Silver and hack-silver': RD(['precious_metals']),
  'Fine furs and walrus ivory': RD(['furs']),
  'Imported wine and silk': J(['wine', 'fine_cloth'], 'wine by name; silk as above'),
  'Gold and silver torcs': J(['jewellery'], 'a torc is a neck ring of worked gold or silver'),
  'Fine wine from southern trade': RD(['wine']),
  'Rare dyes and pigments': RD(['dyes']),
  'Silver ornaments and coins': J(['jewellery'], 'ornaments of silver; coin is the mint\'s service (finance), made by no house'),
  'Imported silk': J(['fine_cloth'], 'as silk and brocade'),
  'Fine furs from the north': RD(['furs']),
  'Fine horses and tack': J(['trained_horses'], 'fine horses are trained horses; tack (saddles) is made by no house'),
  'Silk from eastern routes': J(['fine_cloth'], 'as silk and brocade'),
  'Gold and silver work': J(['jewellery'], 'worked gold and silver ("Fine metalwork and jewelry")'),
  'Precious stones and gems': J(['gems'], 'the table\'s gemstones'),
  'Fine cotton and muslin': J(['fine_cloth'], 'fine woven cloth'),
  'Sandalwood and teak': J(['timber'], 'teak is a timber; sandalwood no good of its own'),
  'Fine wine and olive oil': RD(['wine']),
  'Marble and bronze sculpture': J(['decorative_items'], 'sculpture is made by no house; the carved and cast work of the table is its decorative items'),
  'Luxury ceramics': J(['pottery'], 'ceramics are the table\'s pottery ("Pottery and ceramics")'),
  'Quetzal feathers and jade': RD(['feathers']),
  'Fine cacao': GOES('cacao is no good of the table'),
  'Obsidian and turquoise work': J(['decorative_items'], 'worked stone for show; obsidian and turquoise are no goods of the table'),
  // ── economy: quality goods and tools of trade
  'Dyed cloth and quality textiles': J(['finished_cloth'], 'the table\'s finished cloth ("Dyed cloth")'),
  'Tin and copper ingots': GOES('tin is no good; copper is made by no house and given by no ground'),
  'Paper and writing materials': RD(['paper']),
  'Quality paper and ink': RD(['paper']),
  'Fine metalwork tools': RD(['tools']),
  'Dyed and printed cloth': J(['finished_cloth'], 'as dyed cloth'),
  'Parchment and wax tablets': J(['paper', 'beeswax'], 'parchment is the writing sheet of the table\'s paper; the tablets\' wax is beeswax'),
  'Quality wool cloth': J(['fine_cloth'], 'the table\'s own name "Quality cloth" is fine cloth'),
  'Tin and lead': GOES('tin and lead are no goods of the table'),
  'Quality iron tools and fittings': J(['tools', 'metal_goods'], 'tools by name; fittings are metal goods'),
  'Fine cloth and dye': J(['fine_cloth', 'dyes'], 'fine cloth by the table\'s name "Fine textiles"; dye is dyes'),
  'Barrel-staves and cooperage': J(['barrels'], 'the cooper\'s barrels'),
  'Rope and sailcloth': J(['rope', 'canvas'], 'rope by name; sailcloth is canvas'),
  'Quality iron fittings': J(['metal_goods'], 'fittings are metal goods'),
  'Wax and tallow': J(['beeswax', 'tallow'], 'wax is beeswax ("candle wax"); tallow by name'),
  'Bronze fittings and tools': J(['tools', 'metal_goods'], 'tools by name; fittings are metal goods'),
  'Tin from western mines': GOES('tin is no good of the table'),
  'Amber and beeswax': RD(['beeswax']),
  'Quality iron tools': RD(['tools']),
  'Flax and linen cloth': RD(['linen', 'flax']),
  'Felt and leather goods': RD(['leather']),
  'Iron fittings and arrowheads': J(['metal_goods', 'arrows'], 'fittings are metal goods; arrowheads go to arrows'),
  'Dried and salted provisions': J(['meat', 'salted_fish'], 'RULED (18:01 UTC): a steppe people\'s dried meat first, then the salted provision a house makes'),
  'Cotton cloth in bulk': J(['cloth'], 'plain woven cloth'),
  'Iron and steel tools': RD(['tools']),
  'Sesame oil and ghee': J(['dairy'], 'ghee is butter; sesame oil no good of the table'),
  'Amphora and storage vessels': J(['pottery', 'barrels'], 'fired vessels, then the cooper\'s'),
  'Lead and tin': GOES('lead and tin are no goods of the table'),
  'Cacao in bulk': GOES('cacao is no good of the table'),
  'Cotton cloth': J(['cloth'], 'plain woven cloth'),
  'Rubber and copal resin': J(['incense'], 'RULED (18:01 UTC): copal is the resin burned as incense, as "Copal resin incense" reads'),
  // ── military: weapons, provisions, equipment
  'Cavalry horses and tack': J(['trained_horses'], 'the table\'s trained horses ("Cavalry mounts"); tack is made by no house'),
  'Laminar armour components': J(['arms'], 'armour is arms ("Weapons and armour")'),
  'Salted provisions and hardtack': J(['salted_fish', 'bread'], 'the salted provision a house makes; hardtack is baked bread'),
  'Lacquered armour fittings': J(['arms'], 'armour is arms'),
  'Bowstaves and horn': J(['bows'], 'the bow the staves are for; the staves are made by no house since list W'),
  'Rice and dried provisions': J(['grain'], 'rice is a grain'),
  'Lorica segmentata fittings': J(['arms'], 'armour is arms'),
  'Grain and salted pork': J(['grain', 'meat'], 'grain by name; salted pork is meat (preserved meat is made by no house)'),
  'Cordage and leather': J(['rope', 'leather'], 'cordage is rope ("Rope and cordage"); leather by name'),
  'Mail and iron fittings': J(['arms', 'metal_goods'], 'mail is armour, arms; fittings are metal goods'),
  'Salted beef and grain': J(['meat', 'grain'], 'salted beef is meat; grain by name'),
  'Horses and warhorse stock': J(['trained_horses'], 'warhorses are trained horses'),
  'Shield-boards and iron rims': J(['arms'], 'shields are arms'),
  'Salted fish and hardtack': J(['salted_fish', 'bread'], 'salted fish by name; hardtack is baked bread'),
  'Bowstaves and arrows': J(['bows', 'arrows'], 'the bow the staves are for; arrows by name'),
  'Chariot fittings and iron': J(['metal_goods', 'bar_iron'], 'fittings are metal goods; iron by name'),
  'Grain and dried meat': RD(['grain', 'meat']),
  'Quality horses': J(['trained_horses'], 'horses fit for war are trained horses'),
  'Iron arrowheads and spearheads': J(['arms', 'arrows'], 'spearheads are arms; arrowheads go to arrows'),
  'Grain and salted fish': RD(['grain', 'salted_fish']),
  'Horses from the steppe': J(['trained_horses'], 'as quality horses'),
  'Composite bow materials': J(['bows'], 'the bow the materials are for; horn and sinew are made by no house'),
  'Horses and remounts': J(['trained_horses'], 'as quality horses'),
  'Dried meat and kumiss': J(['meat', 'dairy'], 'meat by name; kumiss is fermented mare\'s milk'),
  'War elephants and fodder': J(['animal_feed'], 'fodder is animal feed; elephants no good of the table'),
  'Steel and iron': RD(['bar_iron']),
  'Dried rice and provisions': J(['grain'], 'rice is a grain'),
  'Bronze armour components': J(['arms'], 'armour is arms'),
  'Grain and olive oil': RD(['grain']),
  'Horses and cavalry gear': J(['trained_horses'], 'as quality horses; the gear (saddles) is made by no house'),
  'Obsidian for macuahuitl': J(['arms'], 'the stone is for a weapon, arms; obsidian no good of the table'),
  'Cotton armour padding': J(['cloth'], 'padding of woven cloth'),
  'Dried provisions and cacao': J(['grain'], 'as dried rice and provisions; cacao no good'),
  // ── religious: ritual goods, sacred materials
  'Incense and frankincense': RD(['incense']),
  'Fine prayer rugs and cloth': J(['fine_cloth', 'cloth'], 'fine woven work, then plain cloth by name'),
  'Calligraphy tools and inks': GOES('ink and pens are no goods of the table'),
  'Incense and ritual paper': RD(['incense', 'paper']),
  'Fine lacquerwork for shrines': J(['decorative_items'], 'worked pieces for show'),
  'Bronze casting materials': GOES('bronze, copper and tin: none made or given by the table'),
  'Incense and ritual oil': RD(['incense']),
  'Fine linen for vestments': J(['linen'], 'the table\'s linen ("linen cloth")'),
  'Lead for pipe organs': GOES('lead is no good of the table'),
  'Carved wood and amber': J(['decorative_items'], 'carved work (the woodcarver\'s); amber is given by no ground'),
  'Ritual drinking vessels': J(['pottery', 'glassware'], 'fired cups, then glass vessels ("glass vessels")'),
  'Imported wine for ceremony': RD(['wine']),
  'Mead and ritual ale ingredients': J(['malt', 'honey'], 'the ale\'s malt and the mead\'s honey; mead itself is made by no house'),
  'Silver for votive offerings': RD(['precious_metals']),
  'Carved bone and antler': J(['decorative_items'], 'carved work'),
  'Bronze for votive offerings': J(['metal_goods'], 'cast metal offerings; bronze no good of its own'),
  'Mistletoe and sacred herbs': J(['ritual_components', 'herbs'], 'the grove\'s ritual components, then herbs by name'),
  'Fine gold wire': J(['precious_metals'], 'gold by name; wire of it is made by no house'),
  'Beeswax candles': RD(['candles', 'beeswax']),
  'Imported icons and sacred metals': J(['decorative_items', 'precious_metals'], 'icons are worked pieces; sacred metals are gold and silver'),
  'Incense from the east': RD(['incense']),
  'Felt for yurt-shrines': J(['wool'], 'felt is pressed wool, and no house makes felt'),
  'Ritual fermented mare milk': J(['dairy'], 'milk of the herd'),
  'Carved bone idols': J(['decorative_items'], 'carved work'),
  'Sandalwood and camphor': J(['incense'], 'aromatic wood and gum burned as incense'),
  'Gold and silver leaf': J(['precious_metals'], 'gold and silver by name'),
  'Sacred river water vessels': J(['pottery'], 'fired vessels'),
  'Fine pottery for libations': RD(['pottery']),
  'Olive oil for sacred lamps': GOES('olive oil is no good of the table'),
  'Incense and myrrh': RD(['incense']),
  'Copal resin incense': RD(['incense']),
  'Jade and turquoise for ritual': J(['gems'], 'ornamental stones, the table\'s gemstones'),
  'Obsidian for sacrifice': GOES('obsidian is no good of the table'),
  // ── magic: exotic reagents and materials
  'Exotic minerals and salts': J(['sulfur', 'alum', 'mineral_salts'], 'the table\'s minerals, as unit K read "rare minerals" (E-107 point 2 (d) (ii))'),
  'Rare earths and pigments': J(['dyes'], 'pigments are dyes'),
  'Manuscripts and star charts': J(['books', 'maps'], 'manuscripts are books ("Books and manuscripts"); charts are maps ("Maps and charts")'),
  'Cinnabar and mercury': J(['reagents'], 'alchemical reagents'),
  'Rare minerals and crystals': J(['sulfur', 'alum', 'mineral_salts'], 'as unit K read "rare minerals"'),
  'Medicinal herbs and fungi': RD(['herbs']),
  'Sulfur and alum': RD(['sulfur', 'alum']),
  'Parchment and vellum': J(['paper'], 'the writing sheet of the table\'s paper'),
  'Rare metals and glass vessels': J(['precious_metals', 'glassware'], 'rare metals are precious metals; glass vessels by name'),
  'Rune-worthy bone and antler': GOES('bone and antler are no goods of the table'),
  'Rare herbs and roots': RD(['herbs']),
  'Quicksilver and lead': J(['reagents'], 'quicksilver is an alchemical reagent; lead no good'),
  'Seiðr herbs and mushrooms': RD(['herbs']),
  'Carved rune materials': GOES('the stuff of runes is no good of the table'),
  'Quicksilver from trade': J(['reagents'], 'quicksilver is an alchemical reagent'),
  'Druidic herbs and oak bark': RD(['herbs']),
  'Silver wire for wards': RD(['precious_metals']),
  'Rare mistletoe and bark': J(['ritual_components', 'herbs'], 'RULED (18:01 UTC): as "Mistletoe and sacred herbs"'),
  'Folklore herbs and mushrooms': RD(['herbs']),
  'Silver for protective charms': RD(['precious_metals']),
  'Beeswax for seals': RD(['beeswax']),
  'Shamanic herbs and bones': RD(['herbs']),
  'Carved spirit-tokens': J(['decorative_items'], 'carved work'),
  'Exotic feathers and furs': RD(['feathers', 'furs']),
  'Ritual metals and gemstones': J(['precious_metals', 'gems'], 'ritual metals are gold and silver; gemstones by name'),
  'Rare spices as reagents': RD(['spices']),
  'Medicinal plants and oils': J(['herbs'], 'medicinal plants are herbs'),
  'Sulfur and brimstone': RD(['sulfur']),
  'Bronze and electrum vessels': J(['metal_goods'], 'cast metal vessels'),
  'Obsidian mirrors': RD(['mirrors']),
  'Rare feathers for ritual': RD(['feathers']),
  'Copal and rubber for sealing': GOES('copal and rubber are no goods of the table'),
  // ── criminal: contraband, easily fenced goods
  'Undeclared luxury silk': J(['fine_cloth'], 'silk as above'),
  'Stolen spice shipments': J(['spices'], 'spice is spices'),
  'Forged bills of trade': J(['forged_documents'], 'a forged paper'),
  'Smuggled jade and gems': J(['gems'], 'gems are the table\'s gemstones; jade an ornamental stone'),
  'Opium and exotic narcotics': J(['contraband'], 'goods carried against the law'),
  'Forged imperial seals': J(['forged_documents'], 'a forged paper'),
  'Stolen silver plate': RD(['precious_metals']),
  'Undeclared wine and oil': RD(['wine']),
  'Forged land titles': J(['forged_documents'], 'a forged paper'),
  'Stolen mail and weapons': RD(['arms']),
  'Undeclared furs and amber': RD(['furs']),
  'Counterfeit coinage': J(['contraband'], 'false coin, carried against the law'),
  'Stolen silver and hack-silver': RD(['precious_metals']),
  'Undeclared furs': RD(['furs']),
  'Enslaved captives': J(['enslaved_people'], 'the table\'s "War captives"'),
  'Stolen bronze work': J(['metal_goods'], 'cast metal work'),
  'Undeclared cattle': J(['livestock'], 'cattle are livestock'),
  'Forged clan markers': J(['forged_documents'], 'a forged token of standing'),
  'Stolen furs and amber': RD(['furs']),
  'Forged documents': RD(['forged_documents']),
  'Undeclared silver': RD(['precious_metals']),
  'Stolen horses': J(['trained_horses', 'draft_horses'], 'horses, riding then draft'),
  'Undeclared slaves': J(['enslaved_people'], 'the table\'s enslaved people'),
  'Contraband silk and spice': J(['fine_cloth', 'spices'], 'silk as above; spice is spices'),
  'Stolen gems and spices': J(['gems', 'spices'], 'gems are the table\'s gemstones; spices by name'),
  'Opium and contraband': J(['contraband'], 'contraband by name ("Contraband goods")'),
  'Forged merchant writs': J(['forged_documents'], 'a forged paper'),
  'Stolen silver': RD(['precious_metals']),
  'Undeclared olive oil': GOES('olive oil is no good of the table'),
  'Forged citizenship documents': J(['forged_documents'], 'a forged paper'),
  'Stolen jade and cacao': J(['gems'], 'jade, an ornamental stone; cacao no good'),
  'Contraband obsidian': J(['contraband'], 'contraband by name'),
  'Forged tribute records': J(['forged_documents'], 'a forged paper'),
};

// ── THE CHAIR'S RULING (b2) of 18:01 UTC: THE WHOLE CRIMINAL CATEGORY GOES (what is stolen, undeclared, smuggled or forged is
// not lawful trade, as E-94 point 5 keeps crime off the lists); a label standing in a criminal slot alone goes, whatever it named.
const CRIMINAL_GOES = 'RULED (18:01 UTC, (b2)): the criminal category goes; read by its law as refused';
for (const [label, where] of slots) if (where.every((w) => w.startsWith('criminal/')) && PROPOSE[label]) PROPOSE[label] = { goods: [], mark: 'JUDGED', why: CRIMINAL_GOES, criminal: true };
for (const [label, where] of slots) if (where.some((w) => w.startsWith('criminal/')) && !where.every((w) => w.startsWith('criminal/'))) throw new Error(`p-list: ${label} stands in a criminal slot and another`);

// ── THE CHECKS.
const labels = [...slots.keys()];
const missing = labels.filter((l) => !PROPOSE[l]);
const orphan = Object.keys(PROPOSE).filter((l) => !slots.has(l));
if (missing.length || orphan.length) throw new Error(`p-list: rows with no proposal: ${missing.join('; ') || 'none'}; proposals with no row: ${orphan.join('; ') || 'none'}`);
const carried = (g) => !!GO[g] && GO[g].class !== true && CARRIED_KINDS.includes(GO[g].kind);
const words = (s) => ` ${String(s).toLowerCase().replace(/[^a-z0-9ð]+/g, ' ').trim()} `;
const namedIn = (label, g) => [GO[g].name, ...GO[g].names].some((n) => words(label).includes(words(n)));
const faults = [];
for (const [l, p] of Object.entries(PROPOSE)) {
  for (const g of p.goods) if (!carried(g)) faults.push(`${l}: ${g} is not a carried good of the table`);
  if (p.mark === 'READ' && !p.goods.every((g) => carried(g) && namedIn(l, g))) faults.push(`${l}: marked READ, but the label does not name ${p.goods.filter((g) => !carried(g) || !namedIn(l, g)).join(', ')}`);
  if (new Set(p.goods).size !== p.goods.length) faults.push(`${l}: a good twice`);
}
if (faults.length) throw new Error(`p-list: ${faults.length} faults:\n${faults.join('\n')}`);
const makersOf = (g) => Object.keys(R).filter((id) => R[id].makes.includes(g) || (R[id].toOrder || []).includes(g));
const giversOf = (g) => [...Object.keys(G).filter((k) => G[k].gives.includes(g)), ...(PL[g] ? ['place'] : [])];
const sourceOf = (g) => (GO[g].farRoad ? 'far road' : makersOf(g).length ? `made (${makersOf(g).length})` : giversOf(g).length ? `given (${giversOf(g).join(', ')})` : 'MADE NOWHERE');

// ── THE CORPUS (optional).
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const count = new Map(); // label -> Map(tier -> n)
const anyLabel = new Map();
let births = 0;
if (flag === '--corpus') {
  const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
  const { censusPlan, configOf } = await imp('tests/components/pageCensusWalk.shared.mjs');
  await loadGenerationLawPayloads();
  const strip = (n) => String(n).replace(/\s*\([^)]*\)\s*$/, '').trim();
  for (const row of censusPlan('r2')) {
    const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
    births++;
    const names = new Set((Array.isArray(s?.economicState?.primaryImports) ? s.economicState.primaryImports : []).filter((n) => typeof n === 'string').map(strip));
    let hit = false;
    for (const l of labels) if (names.has(l)) { hit = true; if (!count.has(l)) count.set(l, new Map()); count.get(l).set(s.tier, (count.get(l).get(s.tier) || 0) + 1); }
    if (hit) anyLabel.set(s.tier, (anyLabel.get(s.tier) || 0) + 1);
  }
}
const byTier = (m) => TIERS.map((t) => m?.get(t) || 0);
const total = (m) => byTier(m).reduce((x, y) => x + y, 0);

// ── THE TABLE.
const rows = labels.map((l) => ({ l, p: PROPOSE[l], today: goodsOfListName(l), src: PROPOSE[l].goods.map((g) => `${g}: ${sourceOf(g)}`) }));
const nowhere = rows.filter((r) => r.p.goods.length > 0 && r.p.goods.every((g) => sourceOf(g) === 'MADE NOWHERE'));
const partNowhere = rows.filter((r) => r.p.goods.some((g) => sourceOf(g) === 'MADE NOWHERE') && !nowhere.includes(r));
const goes = rows.filter((r) => r.p.goods.length === 0);
const goodsNowhere = [...new Set(rows.flatMap((r) => r.p.goods.filter((g) => sourceOf(g) === 'MADE NOWHERE')))].sort();
const lines = ['# LIST P (SUPPLY 6), PROPOSED, NOTHING BUILT', '',
  `Machine-made by \`tools/p-list.mjs\` from \`src/generators/demandProfile.js :: FACTION_DEMAND\` as it stands: ${SLOTS} slots (6 categories, 11 cultures, 3 each), ${rows.length} distinct labels, one row each. A row with no proposal fails the tool.`, '',
  `Proposed: ${rows.length - goes.length} labels become a want of the townsfolk (READ ${rows.filter((r) => r.p.mark === 'READ').length}, JUDGED ${rows.filter((r) => r.p.mark === 'JUDGED' && r.p.goods.length).length}); ${goes.length} go (no carried good). OF THE WANTS, ${nowhere.length} name only goods MADE NOWHERE and ${partNowhere.length} name one such good beside another: the goods made nowhere are ${goodsNowhere.join(', ')} (no house makes them, no ground gives them, not of the far road): a want of one would breach the law of W, so their rows are the chair's.`, ''];
if (births) lines.push(`THE CORPUS (${births} births): towns whose stored import list carries a label of the packs, by tier (thorp to metropolis): ${byTier(anyLabel).join(', ')} (${total(anyLabel)}); label carried ${[...count.values()].reduce((n, m) => n + total(m), 0)} times. Labels carried by no town of the corpus: ${labels.filter((l) => !count.has(l)).length}.`, '');
lines.push(`| Label | Slots | Today (law 12) | Proposed want | Source of each good | Mark | Why |${births ? ' Towns, by tier |' : ''}`, `|---|---|---|---|---|---|---|${births ? '---|' : ''}`);
for (const r of rows) lines.push(`| ${r.l} | ${slots.get(r.l).join(' ')} | ${r.today ? r.today.join(', ') : 'unresolved'} | ${r.p.goods.length ? r.p.goods.join(', ') : 'GOES'} | ${r.src.join('; ') || '-'} | ${r.p.mark} | ${r.p.why} |${births ? ` ${byTier(count.get(r.l)).join(', ')} |` : ''}`);
lines.push('', `THE ROWS WHOSE EVERY GOOD IS MADE NOWHERE: ${nowhere.map((r) => `"${r.l}"`).join(', ') || 'none'}.`, '', `THE ROWS WITH ONE GOOD MADE NOWHERE BESIDE ANOTHER: ${partNowhere.map((r) => `"${r.l}"`).join(', ') || 'none'}.`, '', `THE ROWS THAT GO: ${goes.map((r) => `"${r.l}"`).join(', ')}.`);
writeFileSync(out, lines.join('\n') + '\n');
if (flag === '--emit') {
  const q = (x) => `'${x.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  const body = labels.slice().sort((x, y) => (x < y ? -1 : x > y ? 1 : 0)).map((l) => `  ${q(l)}: Object.freeze([${PROPOSE[l].goods.map(q).join(', ')}]),`).join('\n');
  writeFileSync(out.replace(/\.md$/, '.table.js'), body + '\n');
}
console.log(`wrote ${out}: ${rows.length} rows; wants ${rows.length - goes.length}, goes ${goes.length}; made nowhere ${nowhere.length} whole, ${partNowhere.length} in part`);
