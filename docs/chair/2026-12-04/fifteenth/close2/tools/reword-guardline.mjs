// docs/chair/2026-12-04/fifteenth/close2/tools/reword-guardline.mjs <original-sentence file> <out message file>
// The chair's ruling (2026-12-05): the LOCAL, UNPUSHED picked copy of GUARD-LINE 064657d3a6 must not carry its message's
// limit-3 sentence. Reads the picked commit's message (HEAD), requires the original sentence (the chair's forwarded text,
// byte for byte) to occur EXACTLY ONCE, replaces it with the ruled wording, keeps every other byte, and writes the new message.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const [origFile, outFile] = process.argv.slice(2);
const REPLACEMENT = "The guarantee covers the two descriptions of the defence card; other lines of the players' page are outside this unit (named to the chair).";
const original = readFileSync(origFile, 'utf8').replace(/\n+$/, '');
const msg = execFileSync('git', ['log', '-1', '--format=%B', 'HEAD'], { encoding: 'utf8' });
const n = msg.split(original).length - 1;
if (!original.trim()) { console.error('the original sentence is empty'); process.exit(1); }
if (n !== 1) { console.error(`the original sentence occurs ${n} times in HEAD's message (1 required)`); process.exit(1); }
if (!/cherry picked from commit 064657d3a6/.test(msg)) { console.error("HEAD is not the picked copy of 064657d3a6"); process.exit(1); }
writeFileSync(outFile, msg.replace(original, REPLACEMENT));
console.log('reworded: one sentence replaced, every other byte kept');
