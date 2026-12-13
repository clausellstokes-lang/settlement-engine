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
