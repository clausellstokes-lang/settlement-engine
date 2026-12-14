#!/usr/bin/env node
/**
 * sa-promises.mjs (SOUTH ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-promises.mjs <renderDir>
 *
 * Question (3): what the South Asian profile (src/data/cultureProfiles.js :: south_asian, its scope and lines) promises,
 * and how often each promise prints on any surface of a South Asian dossier, and on which surfaces; and the same for
 * the roster (the stored institution names behind them). A promise is a word family; the profile's own sentences are
 * counted apart (a promise printed only inside the profile's own sentence is the profile quoting itself).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
const towns = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'))).filter((t) => t.culture === 'south_asian');
const PROFILE_SENTENCES = [/Dense bazaar streets/, /central compound anchors/, /Court officers, councils/, /Local assemblies and guild/, /Bazaars, merchant houses/, /Occupational specialization/, /Rice, wheat or millet/, /Irrigation, tanks, street/, /Temple, monastery, shrine/, /Festival patronage, feeding/, /Fortified precincts, gates/, /Professional retainers and district/, /Occupation, neighborhood, household/, /Water access, trade standing/, /shaded bazaar fronts/, /carved stone, plastered/, /occupational quarters cluster/, /built around the tank/, /Temple tanks and bazaars/];
const PROMISES = {
  'tank (temple or water tank)': /\btanks?\b(?! of)/i, 'bazaar': /\bbazaars?\b/i, 'guild / craft corporation': /\b(guilds?|craft corporations?)\b/i,
  'quarter by trade (occupational quarter)': /\b(occupational quarters?|quarter for each trade|quarters by trade)\b/i,
  'temple': /\btemples?\b/i, 'shrine': /\bshrines?\b/i, 'monastery': /\bmonaster(y|ies)\b/i, 'pilgrim / pilgrimage': /\bpilgrim(s|age)?\b/i,
  'festival': /\bfestivals?\b/i, 'elephant': /\belephants?\b/i, 'cavalry / horse yard': /\bcavalry\b/i,
  'cotton / muslin': /\b(cotton|muslin|calico)\b/i, 'spice': /\bspices?\b/i, 'indigo': /\bindigo\b/i, 'sandalwood / teak': /\b(sandalwood|teak)\b/i,
  'rice': /\brice\b/i, 'irrigation / channel': /\b(irrigation|irrigated|water channels?)\b/i, 'well (step-well)': /\b(wells?|step-?wells?)\b/i,
  'street kitchen': /\bstreet kitchens?\b/i, 'credit / moneylender': /\b(moneylenders?|credit)\b/i, 'caravan': /\bcaravans?\b/i,
  'monsoon': /\bmonsoons?\b/i, 'ghat / river steps': /\bghats?\b/i, 'courtyard': /\bcourtyards?\b/i, 'arcade': /\barcades?\b/i,
  'ritual food rules / feeding': /\b(ritual food|feeding)\b/i,
};
const fromProfile = (l) => PROFILE_SENTENCES.some((re) => re.test(l));
console.log(`## sa-promises over ${towns.length} South Asian dossiers\n`);
console.log('| promise | towns printing it outside the profile\'s own sentences | printed lines (outside) | towns printing it only in the profile\'s own sentences | top surfaces (outside) |');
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
const ROSTER = { 'market (any)': /market|bazaar/i, 'temple / house of worship (any)': /temple|church|cathedral|shrine|monaster|friary|worship|priest/i, 'parish church family (prints as house of worship)': /parish/i, 'cathedral (prints as great/grand temple)': /cathedral/i, 'monastery': /monaster/i, 'wayside shrine': /shrine/i, 'craft guilds': /guild/i, 'textile (weavers, dyer, fuller)': /weaver|textile|dyer|fuller/i, 'water works (multiple water sources, aqueduct, cistern)': /water|aqueduct|cistern|well/i, 'walls or citadel': /wall|citadel|fortif|palisade/i, 'stable district / cavalry': /stable|cavalry|horse/i, 'caravanserai / caravan': /caravan/i, 'mills (prints as Mills)': /\bmills?\b|external mill/i, 'bakers': /baker/i, 'brewery / alehouse / maltster': /brew|ale ?house|malt/i, 'vintner': /vintner/i, 'colosseum / gladiatorial school': /colosseum|gladiat/i, 'opera house / theaters': /opera|theater|theatre/i, 'druid circle / elder grove': /druid|grove/i, 'bardic college': /bardic/i };
console.log('\n| roster family (stored names) | towns holding one |'); console.log('|---|---|');
for (const [k, re] of Object.entries(ROSTER)) console.log(`| ${k} | ${towns.filter((t) => t.institutions.some((h) => re.test(h))).length} |`);
