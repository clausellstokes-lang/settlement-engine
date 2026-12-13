#!/usr/bin/env node
/**
 * cm-promises.mjs (CULTURES MEASURE 2; a measure, it changes nothing under src or tests). ASIAN MEASURE 1's
 * am-promises-ea.mjs made general by culture: each culture's promises read from its profile (src/data/cultureProfiles.js,
 * its entry, its twins in CULTURE_LINE_SIBLINGS and the quick guide's phrase), and the things of its world a reader of
 * that world would look for, in the table below.
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-2/tools/cm-promises.mjs <renderDir> --culture=<key>
 *
 * Question (2): over the culture's dossiers of the render, for each promise, the towns printing it OUTSIDE the
 * profile's own sentences (a line that is not the profile quoting itself), the printed lines, the towns printing it
 * only inside them, and the top surfaces; then the roster's stored names behind them.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, ...flags] = process.argv.slice(2);
const CULTURE = (flags.find((f) => f.startsWith('--culture=')) || '--culture=mesoamerican').split('=')[1];
const TABLES = {
  mesoamerican: {
    sentences: [/Residential compounds and gardens radiate/, /Causeways, terraces, canals or reservoirs connect/, /Ward leaders, tribute officers, priestly/, /Markets and neighborhood organizations operate/, /Professional merchants, tribute redistribution/, /Porters, canoe traffic where possible/, /Maize, beans, squash, chile/, /Maize and other grain, grown intensively/, /Calendar rites, neighborhood temples/, /Ritual specialists track agricultural/, /Terraces, causeways, controlled approaches/, /Ward levies reinforce trained warrior/, /Ward membership, craft specialization/, /Civic labor and festival obligations/, /raised ceremonial precinct overlooks/, /plastered house platforms face one another/, /terraces, plastered platforms, and residential compounds/, /causeways and managed water divide/, /a raised path and a water channel run between/, /built around a civic-ritual plaza/, /built on tribute and the ritual calendar/, /A ritual plaza at the centre, tribute coming in/],
    // the list's given names that are food or goods words in English ("Maize Ox", "Yellow Corn Tun", "Jade Chi"): a person, not the promise.
    names: /(Yellow Corn|Maize|Jade|Flint|Reed|Snake|Rain|Owl|Flower|Water Lily|Quetzal|Quetzalli)(?= [A-Z])/g,
    promises: {
      'ritual precinct / raised platform': /\b(ritual precinct|ceremonial precinct|civic-ritual precinct|raised (civic|ceremonial|stone)? ?platforms?|plastered platforms?|stepped platforms?|temple platforms?)\b/i,
      'plaza': /\bplazas?\b/i, 'causeway': /\bcauseways?\b/i, 'terrace': /\bterrac(e|es|ed|ing)\b/i, 'canal': /\bcanals?\b/i, 'reservoir / cistern': /\b(reservoirs?|cisterns?)\b/i,
      'residential compound': /\b(residential|house) compounds?\b/i, 'ward / neighborhood (as a unit)': /\b(wards?|neighbou?rhoods?)\b(?! off)/i,
      'tribute / tribute officer': /\btribute\b/i, 'civic labor / labor duty': /\b(civic labou?r|labou?r (duty|service|levy|levies)|corv[eé]e)\b/i,
      'professional merchants / long-distance traders': /\b(professional merchants?|long-distance (traders?|merchants?)|merchant (houses?|lineages?))\b/i,
      'porters': /\bporters?\b/i, 'canoe': /\bcanoes?\b/i,
      'maize / corn': /\b(maize|corn)\b/i, 'beans': /\bbeans?\b/i, 'squash': /\bsquash(es)?\b/i, 'chile': /\bchil(e|i|li|es)\b/i, 'tomato': /\btomato(es)?\b/i,
      'cacao / chocolate': /\b(cacao|chocolate|cocoa)\b/i, 'tortilla / tamale / atole': /\b(tortillas?|tamales?|atole|maize cakes?|maize gruel)\b/i,
      'pulque / maize beer': /\b(pulque|maize beer|agave)\b/i, 'turkey': /\bturkeys?\b/i, 'grinding stone (metate)': /\b(metates?|grinding stones?|quern)\b/i,
      'calendar rite / ritual calendar': /\b(calendar (rites?|priests?|keepers?)|ritual calendars?|day-keepers?|sacred calendar)\b/i,
      'temple': /\btemples?\b/i, 'household offering / offering': /\bofferings?\b/i, 'pilgrim / pilgrimage': /\bpilgrim(s|age)?\b/i,
      'festival / festival cycle': /\b(festivals?|feasts? days?)\b/i, 'priest / ritual specialist': /\b(priests?|priestess(es)?|ritual specialists?)\b/i,
      'military society / warrior order': /\b(military (societ(y|ies)|orders?)|warrior (societ(y|ies)|orders?|houses?)|eagle|jaguar (knights?|warriors?))\b/i,
      'palace / palace guard / dynastic household': /\b(palace|dynast(y|ic|ies))\b/i, 'ward levy / levies': /\blev(y|ies)\b/i,
      'fortified height / controlled approach': /\b(fortified heights?|controlled approach(es)?|hilltop (fort|citadel))\b/i,
      'craft specialists / specialist craft': /\b(craft special\w*|specialist craft\w*)\b/i,
      'ball court / ballgame': /\b(ball ?courts?|ball ?game)\b/i, 'obsidian': /\bobsidian\b/i, 'jade / greenstone': /\b(jade|greenstone)\b/i, 'feathers / featherwork': /\bfeather\w*\b/i,
      'cotton / cotton cloth': /\bcotton\b/i, 'copal / incense': /\b(copal|incense)\b/i, 'steam bath': /\b(steam ?baths?|sweat ?baths?|temazcal\w*)\b/i,
      'garden / raised field (chinampa)': /\b(gardens?|raised fields?|chinampas?)\b/i, 'market (any)': /\bmarkets?\b/i,
    },
    roster: { 'market (any)': /market|bazaar/i, 'house of worship (any)': /temple|church|cathedral|shrine|monaster|friary|worship|priest/i, 'monastery': /monaster|friary/i, 'wayside shrine': /shrine/i, 'granary': /granar/i, 'craft or merchant guilds': /guild/i, 'canal, ferry or river works': /canal|ferry|river|barge/i, 'water works': /water|aqueduct|cistern|well|reservoir/i, 'walls or citadel': /wall|citadel|fortif|palisade/i, 'garden (any)': /garden/i, 'mills': /\bmills?\b|external mill/i, 'bakers': /baker/i, 'brewery / alehouse / maltster': /brew|ale ?house|malt/i, 'vintner': /vintner/i, 'colosseum / gladiatorial school': /colosseum|gladiat/i, 'opera house / theaters': /opera|theater|theatre/i, 'druid circle / elder grove': /druid|grove/i, 'bardic college': /bardic/i, 'butcher': /butcher/i, 'arena (any)': /arena|colosseum|games/i, 'barracks / garrison': /barrack|garrison/i, 'causeway (any)': /causeway/i, 'reservoir (any)': /reservoir/i },
  },
  steppe: {
    sentences: [/Permanent halls, corrals, storehouses/, /A fortified trade station or river town acts/, /Clan leaders, assemblies, military followings/, /Political power depends on pasture access/, /Livestock, horses, felt, leather, transport/, /Seasonal markets connect mobile producers/, /Meat, dairy, fermented drinks, traded grain/, /Herd cycles and winter fodder/, /Household, ancestor, sky, land, shrine/, /Ritual authority often travels with households/, /Mounted patrols, mobile musters/, /A small permanent guard relies on rapid reinforcement/, /Clan, household, herd ownership, alliance/, /The settlement is where mobile and settled ways/, /corrals and open assembly ground occupy/, /storehouses and caravan yards mark the boundary/, /broad lanes are sized for herds/, /Herds and caravans, part settled and part on the move/],
    promises: {
      'hall (permanent)': /\b(halls?)\b/i, 'corral / pen': /\b(corrals?|pens|paddocks?|enclosures? for (the )?(herds|horses))\b/i, 'encampment / seasonal camp': /\b(encampments?|seasonal camps?|camps? (of|on) the|summer pastures?|winter quarters)\b/i,
      'felt tent (ger, yurt)': /\b(felt tents?|tents? of felt|gers?\b|yurts?)\b/i, 'caravan / caravan yard / caravanserai': /\b(caravans?|caravan yards?|caravanserai\w*)\b/i,
      'clan / clan leader': /\b(clans?|clan leaders?)\b/i, 'assembly (kurultai)': /\b(assembl(y|ies)|kurultai)\b/i, 'military following / retinue': /\b(military following|retinues?|sworn (men|followers))\b/i,
      'pasture / grazing': /\b(pastures?|grazing)\b/i, 'herd / herds': /\bherds?\b/i, 'horse / horses': /\bhorses?\b/i, 'felt': /\bfelt\b(?! (that|as if|like|it|the|a|an|his|her|their|every|no))/i,
      'leather / hides': /\b(leather|hides?)\b/i, 'tribute': /\btribute\b/i, 'marriage alliance': /\bmarriage alliances?\b/i,
      'meat (mutton, horse)': /\b(mutton|horse ?meat|lamb)\b/i, 'dairy (milk, curds, butter, cheese)': /\b(milk|curds?|butter|cheeses?|yogh?urt)\b/i, "fermented mare's milk": /\b(kumis|koumiss|kumiss|airag|mare'?s milk|fermented (mare|milk))\b/i,
      'traded grain / millet': /\b(traded grain|millet|grain (is )?bought)\b/i, 'preserved travel food / dried meat': /\b(dried (meat|curds?)|travel foods?|preserved (meat|food))\b/i, 'winter fodder / hay': /\b(winter fodder|fodder|hay)\b/i,
      'sky / ancestor shrine': /\b(sky (shrines?|spirits?|father)|ancestor\w*)\b/i, 'cairn': /\b(cairns?|ovoo|obo)\b/i, 'sanctuary / regional gathering': /\b(sanctuar(y|ies)|gatherings?)\b/i,
      'mounted patrol / muster / riders': /\b(mounted (patrols?|archers?|men|riders?)|musters?|horsemen|riders)\b/i, 'signal fires / relay post': /\b(signal (fires?|systems?|towers?)|relay (posts?|stations?)|post ?horses?)\b/i, 'earthworks': /\bearthworks?\b/i,
      'hospitality / guest': /\b(hospitality|guest-?right)\b/i, 'archery / wrestling / horse racing': /\b(archery|archers?|wrestl\w*|horse ?rac\w*)\b/i, 'falcon / eagle hunting': /\b(falcon\w*|hawking)\b/i, 'bazaar': /\bbazaars?\b/i, 'market (any)': /\bmarkets?\b/i,
    },
    roster: { 'market (any)': /market|bazaar/i, 'house of worship (any)': /temple|church|cathedral|shrine|monaster|friary|worship|priest/i, 'monastery': /monaster|friary/i, 'stable or horse house': /stable|horse|livery/i, 'caravan house': /caravan/i, 'livestock or herders': /livestock|herd|pasture|grazing|shepherd/i, 'granary': /granar/i, 'craft or merchant guilds': /guild/i, 'walls or citadel': /wall|citadel|fortif|palisade/i, 'mills': /\bmills?\b|external mill/i, 'bakers': /baker/i, 'brewery / alehouse / maltster': /brew|ale ?house|malt/i, 'vintner': /vintner/i, 'colosseum / gladiatorial school': /colosseum|gladiat/i, 'opera house / theaters': /opera|theater|theatre/i, 'druid circle / elder grove': /druid|grove/i, 'bardic college': /bardic/i, 'butcher': /butcher/i, 'tannery or leather': /tann|leather/i },
  },
  arabic: {
    sentences: [/Shaded lanes connect inward-looking courtyard/, /Dense masonry quarters open onto caravan yards/, /Judges, endowed institutions, leading households/, /Formal law and charitable endowment sit beside/, /Caravan organization, brokerage, credit/, /Merchant partnerships and route intelligence/, /Flatbreads, grains, pulses, dates/, /Water access and preservation skill/, /Daily observance, schools, charitable endowments/, /Religious institutions also support law/, /Controlled gates, towers, citadels/, /Mounted patrols and household troops/, /Neighborhood, household, legal, charitable/, /Hospitality, reputation, contract/, /shaded arcades and latticed upper windows/, /courtyard gates reveal planted interiors/, /caravan courts and covered lanes/, /latticed windows look out on the lane/, /covered lanes and shaded gateways/, /Courtyard houses, waterworks, endowed institutions/],
    promises: {
      'courtyard / courtyard house': /\bcourtyards?\b/i, 'arcade / covered lane / covered market': /\b(arcades?|covered (lanes?|markets?|bazaars?))\b/i, 'latticed window': /\blattic\w*\b/i, 'garden / orchard': /\b(gardens?|orchards?)\b/i,
      'water point / fountain / cistern / canal (qanat)': /\b(fountains?|cisterns?|water points?|qanats?|canals?|wells?)\b/i, 'bathhouse': /\b(bath ?houses?|public baths?|hammams?)\b/i,
      'caravan / caravanserai / caravan yard': /\b(caravans?|caravanserai\w*|caravan (yards?|courts?))\b/i, 'judge / court of law': /\b(judges?|courts? of law|law ?courts?|qadis?)\b/i,
      'endowment / endowed house': /\b(endow\w*|charitable trusts?)\b/i, 'merchant notable / partnership / credit / broker': /\b(merchant partnerships?|brokerage|brokers?|letters? of credit|credit)\b/i,
      'inspected weights / market inspector': /\b(inspected weights|market inspectors?|weights and measures)\b/i, 'warehouse': /\bwarehous\w*\b/i,
      'flatbread': /\bflatbreads?\b/i, 'pulses / lentils / chickpeas': /\b(pulses|lentils?|chickpeas?|beans?)\b/i, 'dates': /\bdates\b(?! back)/i, 'spices': /\bspices?\b/i, 'dairy (milk, curds, butter, cheese)': /\b(milk|curds?|butter|cheeses?|yogh?urt)\b/i,
      'school / library': /\b(schools?|librar(y|ies)|scholars?)\b/i, 'pilgrim / pilgrimage': /\bpilgrim(s|age)?\b/i, 'neighbourhood shrine': /\bshrines?\b/i, 'hospitality / guest': /\b(hospitality|guests?)\b/i,
      'controlled gate / gatehouse': /\b(gates?|gatehouses?)\b/i, 'tower / citadel': /\b(towers?|citadels?)\b/i, 'mounted patrol / household troops': /\b(mounted (patrols?|men)|household troops)\b/i, 'ward watch': /\b(ward|night) watch\w*\b/i,
      'mediation / mediator': /\bmediat\w*\b/i, 'contract': /\bcontracts?\b/i, 'calligraphy / prayer rug / incense': /\b(calligraph\w*|prayer rugs?|incense|frankincense)\b/i, 'bazaar / souk': /\b(bazaars?|souks?|suqs?)\b/i, 'market (any)': /\bmarkets?\b/i,
    },
    roster: { 'market (any)': /market|bazaar/i, 'house of worship (any)': /temple|church|cathedral|shrine|monaster|friary|worship|priest/i, 'monastery': /monaster|friary/i, 'caravan house': /caravan/i, 'bathhouse': /bath/i, 'library or school': /librar|school|academ|college/i, 'water works': /water|aqueduct|cistern|well/i, 'walls or citadel': /wall|citadel|fortif|palisade/i, 'granary': /granar/i, 'craft or merchant guilds': /guild/i, 'mills': /\bmills?\b|external mill/i, 'bakers': /baker/i, 'brewery / alehouse / maltster': /brew|ale ?house|malt/i, 'vintner': /vintner/i, 'colosseum / gladiatorial school': /colosseum|gladiat/i, 'opera house / theaters': /opera|theater|theatre/i, 'druid circle / elder grove': /druid|grove/i, 'bardic college': /bardic/i, 'butcher': /butcher/i },
  },
};
const T = TABLES[CULTURE]; if (!T) { console.error(`cm-promises: no table for ${CULTURE}`); process.exit(2); }
const towns = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'))).filter((t) => t.culture === CULTURE);
// The profile's sentences are matched without regard to case: a scene prints a line of the profile capitalised.
const SENTENCES = T.sentences.map((re) => new RegExp(re.source, 'i'));
const fromProfile = (l) => SENTENCES.some((re) => re.test(l));
const unnamed = (l) => (T.names ? l.replace(T.names, '<name>') : l);
console.log(`## cm-promises over ${towns.length} ${CULTURE} dossiers\n`);
console.log("| promise | towns printing it outside the profile's own sentences | printed lines (outside) | towns printing it only in the profile's own sentences | top surfaces (outside) | one line (outside) |");
console.log('|---|---|---|---|---|---|');
for (const [p, re] of Object.entries(T.promises)) {
  let tw = 0; let only = 0; let n = 0; const surf = {}; let one = '';
  for (const t of towns) {
    let out = false; let inProf = false;
    for (const [v, ls0] of Object.entries(t.views)) for (const l of ls0.map(unnamed)) if (re.test(l)) { if (fromProfile(l)) inProf = true; else { out = true; n += 1; surf[v] = (surf[v] || 0) + 1; if (!one) { const i = Math.max(0, l.search(re) - 50); one = `${l.slice(i, i + 120)} (${t.seed})`; } } }
    if (out) tw += 1; else if (inProf) only += 1;
  }
  console.log(`| ${p} | ${tw} | ${n} | ${only} | ${Object.entries(surf).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([s, k]) => `${s} ${k}`).join('; ')} | ${one.replace(/\|/g, '/')} |`);
}
console.log('\n| roster family (stored names) | towns holding one |'); console.log('|---|---|');
for (const [k, re] of Object.entries(T.roster)) console.log(`| ${k} | ${towns.filter((t) => t.institutions.some((h) => re.test(h))).length} |`);
