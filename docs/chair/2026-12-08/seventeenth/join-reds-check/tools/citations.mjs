// citations.mjs (JOIN-REDS CHECK): reads the 32 changed citation rows of words-build/parts/ABOUT.md between the
// join at 89a900ebd9 and the domain lane's tip, and checks by text:
//  RE-POINTED (`File.jsx:a-b` on the new line): the row's words stand at lines a..b of the file at TIP.
//  UNLINED ("(lines as read at bc60ea96bc)"): the row's words stand at the OLD cited lines of the file at bc60ea96bc.
// "The row's words": its old-words column and its new-words column, each tried; a hit names which.
// Usage: node citations.mjs <repo> <tip sha>. Prints one line per row and the counts.
import { execFileSync } from 'node:child_process';
const [repo, TIP] = process.argv.slice(2);
const DOC = 'docs/chair/2026-12-08/seventeenth/words-build/parts/ABOUT.md';
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 26 });
const OLD = git('show', `89a900ebd9:${DOC}`).split('\n');
const NEW = git('show', `083a58869c:${DOC}`).split('\n');
const paths = Object.fromEntries(git('ls-tree', '-r', '--name-only', TIP, 'src').split('\n').filter(Boolean)
  .filter((p) => /\/(AboutManifesto|CompareSection|FoundersRoll)\.jsx$/.test(p)).map((p) => [p.split('/').pop(), p]));
const fileAt = (sha, name) => git('show', `${sha}:${paths[name] ?? git('log', '-1', '--format=', '--name-only', sha, '--', `*${name}`).trim()}`).split('\n');
const ent = { '&rsquo;': '’', '&lsquo;': '‘', '&apos;': "'", '&quot;': '"', '&amp;': '&', '&mdash;': '\u2014', '&ndash;': '\u2013', '&nbsp;': ' ', '&hellip;': '…' };
const tokens = (s) => s.replace(/&[a-z]+;/g, (e) => ent[e] ?? ' ').replace(/<\/?[A-Za-z][^>]*>/g, (t) => ` ${(t.match(/"[^"]*"|'[^']*'/g) || []).join(' ')} `)
  .replace(/[‘’']/g, '').toLowerCase().match(/[a-z0-9]+/g) || [];
const contains = (hay, needle) => { if (!needle.length) return false; outer: for (let i = 0; i + needle.length <= hay.length; i++) { for (let j = 0; j < needle.length; j++) if (hay[i + j] !== needle[j]) continue outer; return true; } return false; };
const cols = (line) => line.split('|').map((c) => c.trim());
const cites = (cell) => [...cell.matchAll(/`?([A-Za-z]+\.jsx):(\d+)(?:-(\d+))?`?/g)].map((m) => ({ name: m[1], a: +m[2], b: +(m[3] ?? m[2]) }));
let n = 0; const tally = { repointHit: 0, repointMiss: 0, unlinedHit: 0, unlinedMiss: 0 };
for (let i = 0; i < Math.max(OLD.length, NEW.length); i++) {
  if (OLD[i] === NEW[i]) continue;
  n++;
  const o = cols(OLD[i] ?? ''); const w = cols(NEW[i] ?? '');
  const words = [['old', o[4]], ['new', o[5]]].filter(([, s]) => s && !/^(cut|absent|none|-)$/i.test(s));
  const newCites = cites(w[3] ?? ''); const oldCites = cites(o[3] ?? '');
  const kind = newCites.length ? 'RE-POINTED' : /as read at bc60ea96bc/.test(w[3] ?? '') ? 'UNLINED' : 'OTHER';
  const [sha, cs] = kind === 'RE-POINTED' ? [TIP, newCites] : ['bc60ea96bc', oldCites];
  const hay = cs.flatMap((c) => tokens(fileAt(sha, c.name).slice(c.a - 1, c.b).join(' ')));
  const hits = words.filter(([, s]) => contains(hay, tokens(s))).map(([k]) => k);
  const hit = hits.length > 0;
  tally[`${kind === 'RE-POINTED' ? 'repoint' : 'unlined'}${hit ? 'Hit' : 'Miss'}`]++;
  console.log(`${String(i + 1).padStart(3)} ${o[2] ?? ''} ${kind} ${cs.map((c) => `${c.name}:${c.a}-${c.b}`).join(',')} @${sha.slice(0, 10)} ${hit ? `HIT(${hits.join('+')})` : 'MISS'}${hit ? '' : ` | words: ${words.map(([k, s]) => `${k}="${s.slice(0, 70)}"`).join(' ')}`}`);
}
console.log(`rows changed ${n}; ${JSON.stringify(tally)}`);
