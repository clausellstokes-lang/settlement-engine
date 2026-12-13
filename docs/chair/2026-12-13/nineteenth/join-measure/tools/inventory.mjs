#!/usr/bin/env node
// JOIN MEASURE 1, unit 1: one row for EVERY head of the remote, measured against the fourth join.
//
// HOW TO RUN (from a fresh, full clone; a shallow clone is unshallowed first):
//   git fetch --unshallow origin 2>/dev/null; node docs/chair/2026-12-13/nineteenth/join-measure/tools/inventory.mjs [--no-fetch] [--base <sha>] [--out <dir>]
//
// What it does:
//   1. Reads the remote's heads by `git ls-remote origin refs/heads/*` (the time of the read is recorded), then fetches
//      every head by ONE explicit refspec into a namespace of its own, `refs/jm/heads/*` (never FETCH_HEAD, never the
//      origin/* names), and checks every fetched ref against the ls-remote tip; a head that moved between the two reads
//      is reported by name with both tips. --no-fetch reuses refs/jm/heads/* as they stand.
//   2. For each head: its tip, its last commit's committer date, JOINED (tip is an ancestor of the base, by the set of
//      every commit the base reaches) or not. For a head not joined: its merge base with the base, the count of commits
//      it holds that the base does not (`git rev-list --count base..tip`), the files changed between the merge base and
//      the tip counted by top folder (src, tests, e2e, scripts, supabase, docs, other), and its class: PRODUCT (any file
//      outside docs), DOCUMENTS ALONE (every file under docs), or NO FILE (commits ahead, no file differs).
//   3. CONTAINED or OUTERMOST, among the unjoined heads: CONTAINED when its tip is an ancestor of another unjoined head
//      with a DIFFERENT tip (the outermost such heads are named); heads at one tip are named to each other as SAME TIP.
//   4. Writes <out>/inventory.tsv (every head, one row), <out>/inventory.json (the same with the meta of the run), and
//      prints the counts by class.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
};
const BASE = opt('--base', 'cdd43784ba505aab9a3b9dbe4c02002aa6e83abd');
const OUT = opt('--out', 'docs/chair/2026-12-13/nineteenth/join-measure/data');
const NO_FETCH = args.includes('--no-fetch');
const NS = 'refs/jm/heads/';

const git = (a, input) =>
  execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 30, input, stdio: ['pipe', 'pipe', 'pipe'] });
const gitOk = (a) => {
  try {
    execFileSync('git', a, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
};

if (git(['rev-parse', '--is-shallow-repository']).trim() === 'true') {
  console.error('STOP: the clone is shallow; run `git fetch --unshallow origin` first.');
  process.exit(2);
}

const readAt = new Date().toISOString();
const remote = new Map();
for (const line of git(['ls-remote', 'origin', 'refs/heads/*']).trim().split('\n')) {
  const [sha, ref] = line.split('\t');
  // ls-remote's pattern matches by suffix (it also returns e.g. refs/preserve/refs/heads/x): keep true heads alone.
  if (ref.startsWith('refs/heads/')) remote.set(ref.slice('refs/heads/'.length), sha);
}
if (!NO_FETCH) {
  git(['fetch', '--quiet', '--no-tags', 'origin', `+refs/heads/*:${NS}*`]);
}
const fetchedAt = new Date().toISOString();
const local = new Map();
for (const line of git(['for-each-ref', '--format=%(objectname)\t%(refname)\t%(committerdate:iso-strict)', NS])
  .trim()
  .split('\n')) {
  const [sha, ref, date] = line.split('\t');
  local.set(ref.slice(NS.length), { sha, date });
}
const moved = [];
const missing = [];
for (const [name, sha] of remote) {
  const l = local.get(name);
  if (!l) missing.push(name);
  else if (l.sha !== sha) moved.push({ name, lsRemote: sha, fetched: l.sha });
}
const stale = [...local.keys()].filter((n) => !remote.has(n)); // deleted on the remote since an earlier fetch

// Every commit the base reaches.
const baseSet = new Set(git(['rev-list', BASE]).trim().split('\n'));

const FOLDERS = ['src', 'tests', 'e2e', 'scripts', 'supabase', 'docs'];
const rows = [];
for (const [name, { sha, date }] of [...local].filter(([n]) => remote.has(n)).sort((a, b) => a[0].localeCompare(b[0]))) {
  const row = { name, tip: sha, date, joined: baseSet.has(sha) };
  if (!row.joined) {
    let mb = '';
    try {
      mb = git(['merge-base', BASE, sha]).trim();
    } catch {
      mb = ''; // unrelated history
    }
    row.mergeBase = mb || 'NONE';
    row.ahead = Number(git(['rev-list', '--count', `${BASE}..${sha}`]).trim());
    const counts = Object.fromEntries([...FOLDERS, 'other'].map((f) => [f, 0]));
    let files = [];
    if (mb) {
      const out = git(['diff', '--no-renames', '--name-only', mb, sha]).trim();
      files = out ? out.split('\n') : [];
    }
    for (const f of files) {
      const top = f.split('/')[0];
      counts[FOLDERS.includes(top) ? top : 'other'] += 1;
    }
    row.files = files.length;
    row.byFolder = counts;
    row.class = !mb ? 'UNRELATED' : files.length === 0 ? 'NO FILE' : files.length === counts.docs ? 'DOCUMENTS ALONE' : 'PRODUCT';
    if (row.class === 'PRODUCT') {
      // RESIDUE: of the files outside docs that the lane changes, how many differ between its tip and the base.
      // 0 means every product file the lane changed stands in the base exactly as on the lane.
      const own = new Set(files.filter((f) => !f.startsWith('docs/')));
      const out2 = git(['diff', '--no-renames', '--name-only', BASE, sha]).trim();
      row.residue = (out2 ? out2.split('\n') : []).filter((f) => own.has(f)).length;
    }
  }
  rows.push(row);
}

// Containment among the unjoined heads.
const unjoined = rows.filter((r) => !r.joined);
const byTip = new Map();
for (const r of unjoined) {
  if (!byTip.has(r.tip)) byTip.set(r.tip, []);
  byTip.get(r.tip).push(r.name);
}
const unjoinedTips = new Set(byTip.keys());
const containers = new Map(); // tip -> tips of unjoined heads (different tip) that contain it
for (const tip of unjoinedTips) {
  const out = git(['for-each-ref', '--contains', tip, '--format=%(objectname)', NS]).trim();
  const set = new Set(out ? out.split('\n').filter((t) => unjoinedTips.has(t) && t !== tip) : []);
  containers.set(tip, set);
}
for (const r of unjoined) {
  const c = containers.get(r.tip);
  r.sameTip = byTip.get(r.tip).filter((n) => n !== r.name);
  if (c.size === 0) {
    r.containment = 'OUTERMOST';
    r.containedBy = [];
  } else {
    // name the outermost containers: those not themselves contained by another container
    const outer = [...c].filter((t) => containers.get(t).size === 0);
    r.containment = 'CONTAINED';
    r.containedBy = outer.flatMap((t) => byTip.get(t)).sort();
  }
}

// OWN PRODUCT, for every OUTERMOST UNJOINED PRODUCT head: the files outside docs touched by the commits of base..tip
// that NO OTHER outermost unjoined head holds (`git rev-list --no-merges tip --not base <the others>`; merges are
// left out, since a merge's diff brings in what it merged). A reader's lane cut from a
// builder's lane carries the builder's product commits and touches none of its own: its OWN PRODUCT is 0, and
// `product_carried_by` names the other outermost heads that hold its newest product-touching commit.
const outerTips = [...new Set(unjoined.filter((r) => r.containment === 'OUTERMOST').map((r) => r.tip))];
const touched = (revs) => {
  if (!revs.length) return [];
  const out = git(['diff-tree', '--stdin', '--no-commit-id', '--name-only', '-r', '--no-renames'], revs.join('\n') + '\n');
  return [...new Set(out.split('\n').filter((f) => f && !/^[0-9a-f]{40}$/.test(f)))];
};
for (const r of unjoined.filter((x) => x.class === 'PRODUCT' && x.containment === 'OUTERMOST')) {
  const others = outerTips.filter((t) => t !== r.tip);
  const uniq = git(['rev-list', '--no-merges', '--stdin', r.tip, '--not', BASE], others.map((t) => '^' + t).join('\n') + '\n')
    .trim()
    .split('\n')
    .filter(Boolean);
  r.uniqueCommits = uniq.length;
  r.ownProduct = touched(uniq).filter((f) => !f.startsWith('docs/')).length;
  if (r.ownProduct === 0) {
    // the newest commit of base..tip that touches a file outside docs
    const all = git(['rev-list', '--no-merges', r.tip, '--not', BASE]).trim().split('\n').filter(Boolean);
    let newest = '';
    for (const c of all) {
      if (touched([c]).some((f) => !f.startsWith('docs/'))) {
        newest = c;
        break;
      }
    }
    const holders = newest
      ? git(['for-each-ref', '--contains', newest, '--format=%(objectname) %(refname)', NS]).trim().split('\n')
      : [];
    r.productCarriedBy = holders
      .map((l) => l.split(' '))
      .filter(([t, ref]) => t !== r.tip && outerTips.includes(t) && ref)
      .map(([, ref]) => ref.slice(NS.length))
      .sort();
  }
}

// A list of names is kept to its first ten (sorted) with its whole count beside it: some lists name hundreds of heads.
const CAP = 10;
for (const r of rows) {
  for (const k of ['containedBy', 'productCarriedBy']) {
    if (r[k] && r[k].length > CAP) {
      r[`${k}Count`] = r[k].length;
      r[k] = [...r[k].slice(0, CAP), `(and ${r[`${k}Count`] - CAP} more)`];
    }
  }
}

mkdirSync(OUT, { recursive: true });
const header = [
  'name', 'tip', 'last_commit_date', 'joined', 'merge_base', 'ahead', 'files', ...FOLDERS, 'other', 'class',
  'containment', 'contained_by', 'same_tip', 'product_residue', 'unique_commits', 'own_product', 'product_carried_by',
];
const tsv = [header.join('\t')];
for (const r of rows) {
  tsv.push(
    [
      r.name, r.tip, r.date, r.joined ? 'JOINED' : 'UNJOINED', r.mergeBase ?? '', r.ahead ?? '', r.files ?? '',
      ...[...FOLDERS, 'other'].map((f) => (r.byFolder ? r.byFolder[f] : '')), r.class ?? '', r.containment ?? '',
      (r.containedBy ?? []).join(','), (r.sameTip ?? []).join(','), r.residue ?? '', r.uniqueCommits ?? '',
      r.ownProduct ?? '', (r.productCarriedBy ?? []).join(','),
    ].join('\t'),
  );
}
writeFileSync(join(OUT, 'inventory.tsv'), tsv.join('\n') + '\n');
const meta = { base: BASE, lsRemoteReadAt: readAt, fetchedAt, heads: remote.size, moved, missing, staleLocalRefsIgnored: stale };
writeFileSync(join(OUT, 'inventory.json'), JSON.stringify({ meta, rows }, null, 1) + '\n');

const count = (f) => rows.filter(f).length;
const lane = (r) => r.name.startsWith('lane/');
console.log(JSON.stringify(meta, null, 1));
console.log(`heads ${rows.length} (lane/* ${count(lane)})`);
console.log(`JOINED ${count((r) => r.joined)} (lane/* ${count((r) => r.joined && lane(r))})`);
for (const cls of ['PRODUCT', 'DOCUMENTS ALONE', 'NO FILE', 'UNRELATED']) {
  for (const ct of ['OUTERMOST', 'CONTAINED']) {
    console.log(
      `UNJOINED ${cls} ${ct} ${count((r) => !r.joined && r.class === cls && r.containment === ct)} (lane/* ${count(
        (r) => !r.joined && r.class === cls && r.containment === ct && lane(r),
      )})`,
    );
  }
}
const lm = rows.filter((r) => !r.joined && r.class === 'PRODUCT' && r.containment === 'OUTERMOST');
console.log(`OUTERMOST UNJOINED PRODUCT with product residue 0: ${lm.filter((r) => r.residue === 0).length}; residue > 0: ${lm.filter((r) => r.residue > 0).length}`);
console.log(`OUTERMOST UNJOINED PRODUCT with own product 0: ${lm.filter((r) => r.ownProduct === 0).length}; own product > 0: ${lm.filter((r) => r.ownProduct > 0).length}`);
console.log(`own product > 0 AND residue > 0: ${lm.filter((r) => r.ownProduct > 0 && r.residue > 0).length}`);
