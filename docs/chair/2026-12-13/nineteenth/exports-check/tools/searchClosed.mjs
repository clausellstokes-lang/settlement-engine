// EXPORTS CHECK 1: search every text the tool took out of an export for the words of the closed things.
// Plain Node, no dependencies. Run after exportText.tool.jsx, from anywhere:
//   node docs/chair/2026-12-13/nineteenth/exports-check/tools/searchClosed.mjs <EXPORTS_OUT> [--context N]
// It prints, per export file, each hit with the line it stands in. A hit is a place to READ, never a finding by
// itself: the reader reads each line as a person meets it and tables it or says why not.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

// The closed things' words, by door (lib/underDevelopment.js names the doors; the words are those the doors' lane's
// tables counted: the Realm's living world, its map, advances, pulses, clock, sieges and wars, rumors, the Letter and
// the Auspice, the pantheon, neighbours and the region; custom content and its library; the two shares).
export const WORDS = {
  realm: [
    /\brealms?\b/i, /living world/i, /\blive world\b/i, /live campaign/i, /world pulse/i, /\bpulse/i, /\badvanc(e|es|ed|ing)\b/i,
    /\bticks?\b/i, /world[- ]map/i, /\bthe map\b/i, /\bsieg(e|es|ed)\b/i, /besieg/i, /\bwars?\b/i, /war[- ]weary/i, /war room/i,
    /\bfronts?\b/i, /coalition/i, /conquest/i, /\brumou?rs?\b/i, /herald/i, /chronicler/i, /\bletter\b/i, /auspic/i,
    /pantheon/i, /neighbou?r/i, /\bregion(al)?\b/i, /\bclock/i, /delayed/i, /matures?/i, /wizard news/i, /world[- ]time/i,
    /\benvoys?\b/i, /substrate/i, /causal/i, /\bpressures?\b/i,
  ],
  custom: [/\bcustom\b/i, /homebrew/i, /\bcompil/i, /\bpacks?\b/i, /\blibrary\b/i, /\bauthored\b/i, /your own/i],
  share: [/\bshar(e|ed|es|ing)\b/i, /gallery/i, /party link/i, /\bpublish/i, /player-safe view/i],
  mark: [/under development/i, /available at launch/i, /\blaunch\b/i],
};

const out = process.argv[2];
if (!out || !existsSync(join(out, 'RUNS.json'))) {
  console.error('usage: node searchClosed.mjs <EXPORTS_OUT>  (the folder exportText.tool.jsx wrote, with RUNS.json)');
  process.exit(2);
}
const runs = JSON.parse(readFileSync(join(out, 'RUNS.json'), 'utf8'));
let total = 0;
for (const run of runs) {
  const text = readFileSync(run.text, 'utf8');
  const lines = text.split(/\r?\n/);
  const hits = [];
  lines.forEach((line, i) => {
    for (const [door, res] of Object.entries(WORDS)) {
      for (const re of res) {
        if (re.test(line)) { hits.push({ door, word: re.source, line: i + 1, text: line.trim() }); break; }
      }
    }
  });
  total += hits.length;
  console.log(`\n### ${run.exportName} | ${run.subject} | ${run.text}`);
  console.log(`hits: ${hits.length}`);
  for (const h of hits) console.log(`  [${h.door}] ${h.line}: ${h.text}`);
}
console.log(`\nTOTAL hits: ${total} in ${runs.length} files`);
