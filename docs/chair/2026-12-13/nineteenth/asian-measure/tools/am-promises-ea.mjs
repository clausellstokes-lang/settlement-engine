#!/usr/bin/env node
/**
 * am-promises-ea.mjs (ASIAN MEASURE 1; a measure, it changes nothing under src or tests). The first measure's
 * sa-promises.mjs, its promises read from the East-Asian-inspired profile (src/data/cultureProfiles.js, the
 * `east_asian` entry, its twins in CULTURE_LINE_SIBLINGS and the quick guide's phrase).
 *
 *   node docs/chair/2026-12-13/nineteenth/asian-measure/tools/am-promises-ea.mjs <renderDir>
 *
 * Question (2): over the East Asian dossiers of the render, for each thing the profile promises, the towns printing it
 * OUTSIDE the profile's own sentences (a line that is not the profile quoting itself), the printed lines, the towns
 * printing it only inside them, and the top surfaces; then the roster's stored names behind them.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
const towns = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'))).filter((t) => t.culture === 'east_asian');
const PROFILE_SENTENCES = [/Wards and courtyards, run by officials/, /Walled compounds, tiled roofs/, /planned civic axis runs straight/, /Administrative officers, lineage organizations/, /Written office and examination/, /Guild brokerage, regulated weights/, /Merchant associations connect specialist/, /Rice or millet, wheat foods/, /Fermentation, careful use of water/, /Temple, shrine, household, ancestor/, /Ritual calendars connect family/, /defense runs in depth: enclosed wards/, /Any armed service, levied or paid/, /Office, household seniority, lineage/, /Disputes often move through family/, /tiled rooflines and enclosed courts/, /ward gates, shop fronts, and planted courtyards/, /gates, low walls, and planted courtyards/, /main street ends at the administrative precinct/, /straight lane runs between the houses to the oldest courtyard/, /built in wards and courtyards, ordered by bureau and lineage/];
const PROMISES = {
  'ward': /\bwards?\b(?! off)/i, 'courtyard / garden court': /\b(courtyards?|garden courts?)\b/i, 'walled compound': /\bcompounds?\b/i,
  'tiled roof': /\b(tiled? roofs?|roof ?tiles?|tiled rooflines?)\b/i, 'axis / axial street': /\b(axis|axial)\b/i, 'shop house / shop front': /\b(shop ?houses?|shop ?fronts?)\b/i,
  'administrative compound or precinct': /\badministrative (compound|precinct)s?\b/i, 'lineage / ancestral hall': /\b(lineages?|ancestral halls?|clan halls?)\b/i,
  'examination': /\bexaminations?\b/i, 'neighbourhood head': /\bneighbou?rhood heads?\b/i, 'guild': /\bguilds?\b/i,
  'regulated weights and prices': /\b(weights and prices|regulated weights|inspected weights)\b/i, 'canal': /\bcanals?\b/i,
  'merchant association': /\bmerchant (associations?|guilds?)\b/i, 'rice': /\brice\b/i, 'millet': /\bmillet\b/i,
  'wheat foods (noodles, dumplings, steamed buns)': /\b(noodles?|dumplings?|steamed (buns?|bread)|wheat foods?)\b/i, 'soy / bean curd': /\b(soy\w*|bean ?curd|tofu)\b/i,
  'tea / teahouse': /\b(tea|teas|teahouses?|tea ?houses?)\b/i, 'fish': /\bfish\b/i, 'preserved condiments / pickles / fermentation': /\b(pickles?|pickled|condiments?|ferment\w*)\b/i,
  'garden plots': /\b(garden plots?|market gardens?|vegetable gardens?|kitchen gardens?)\b/i, 'temple': /\btemples?\b/i, 'shrine': /\bshrines?\b/i,
  'ancestor / memorial tablets': /\b(ancest\w+|memorial tablets?|tablets bearing)\b/i, 'festival / ritual calendar': /\b(festivals?|ritual calendars?)\b/i, 'pilgrim / pilgrimage': /\bpilgrim(s|age)?\b/i,
  'ward gate / controlled gate': /\b(ward gates?|controlled gates?)\b/i, 'granary / stored grain': /\b(granar(y|ies)|stored grain)\b/i, 'drilled troops': /\bdrill(ed|ing)?\b/i,
  'silk': /\bsilk\b/i, 'porcelain / lacquer': /\b(porcelain|lacquer\w*)\b/i, 'paper and ink / scholar / school': /\b(paper and ink|scholars?|schools?|academ(y|ies))\b/i,
};
const fromProfile = (l) => PROFILE_SENTENCES.some((re) => re.test(l));
console.log(`## am-promises-ea over ${towns.length} East Asian dossiers\n`);
console.log("| promise | towns printing it outside the profile's own sentences | printed lines (outside) | towns printing it only in the profile's own sentences | top surfaces (outside) |");
console.log('|---|---|---|---|---|');
for (const [p, re] of Object.entries(PROMISES)) {
  let tw = 0; let only = 0; let n = 0; const surf = {};
  for (const t of towns) {
    let out = false; let inProf = false;
    for (const [v, ls] of Object.entries(t.views)) for (const l of ls) if (re.test(l)) { if (fromProfile(l)) inProf = true; else { out = true; n += 1; surf[v] = (surf[v] || 0) + 1; } }
    if (out) tw += 1; else if (inProf) only += 1;
  }
  console.log(`| ${p} | ${tw} | ${n} | ${only} | ${Object.entries(surf).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([s, k]) => `${s} ${k}`).join('; ')} |`);
}
const ROSTER = { 'market (any)': /market|bazaar/i, 'house of worship (any)': /temple|church|cathedral|shrine|monaster|friary|worship|priest/i, 'monastery': /monaster/i, 'wayside shrine': /shrine/i, 'granary': /granar/i, 'craft or merchant guilds': /guild/i, 'canal, ferry or river works': /canal|ferry|river|barge/i, 'school or academy (any)': /school|academ|college|librar/i, 'gladiatorial school': /gladiat/i, 'water works': /water|aqueduct|cistern|well/i, 'walls or citadel': /wall|citadel|fortif|palisade/i, 'garden (any)': /garden/i, 'mills (prints as Mills)': /\bmills?\b|external mill/i, 'bakers': /baker/i, 'brewery / alehouse / maltster': /brew|ale ?house|malt/i, 'vintner': /vintner/i, 'colosseum / gladiatorial school': /colosseum|gladiat/i, 'opera house / theaters': /opera|theater|theatre/i, 'druid circle / elder grove': /druid|grove/i, 'bardic college': /bardic/i, 'butcher': /butcher/i };
console.log('\n| roster family (stored names) | towns holding one |'); console.log('|---|---|');
for (const [k, re] of Object.entries(ROSTER)) console.log(`| ${k} | ${towns.filter((t) => t.institutions.some((h) => re.test(h))).length} |`);
