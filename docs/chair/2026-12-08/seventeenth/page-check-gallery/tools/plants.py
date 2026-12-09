#!/usr/bin/env python3
"""plants.py: PAGE CHECK GALLERY, reading 2. Plant the fault each re-cast or new arm guards, in a plant
worktree OUTSIDE the checkout, run the arm's file by name through scripts/gate-tail.sh, and restore byte for
byte (sha256 before == sha256 after, or the run stops).

  python3 -I plants.py --tree /home/user/plant --out <dir> [--only P1,P2]

The tree is a detached worktree at the lane's tip with node_modules linked. One plant at a time; each
substitution must match its file exactly once or the plant is refused (no run). A row's `expect` is the
reader's expectation: 'red' (the arm should go red on the fault) or 'probe' (the reader expects the arm to
stay green; green there is a finding: an arm green on the fault it guards).
"""
import argparse, hashlib, json, os, re, subprocess, sys

GL = 'src/components/gallery/'
PLANTS = [
  # id, arm (file :: what it promises), planted file, old, new, expect
  ('P1', 'tests/design/galleryListGuards.test.jsx', 'arm 1, the ceiling: no filter value shown at once on opening',
   GL + 'GallerySidebar.jsx', 'useState(() => !!applied)', 'useState(() => true)', 'red'),
  ('P2', 'tests/design/galleryListGuards.test.jsx', 'arm 2, the composition: no body element with an inline corner',
   GL + 'GalleryListCard.jsx', '<p className="sg-card-meta">', '<p className="sg-card-meta" style={{ borderRadius: 4 }}>', 'red'),
  ('P3', 'tests/design/galleryListGuards.test.jsx', 'arm 3, the behaviour: a sort choice asks the server the recorded question',
   GL + 'GalleryTopbar.jsx', '<select value={sort} onChange={event => setSort(event.target.value)} aria-label=',
   "<select value={sort} onChange={() => setSort('relevant')} aria-label=", 'red'),
  ('P4', 'tests/design/galleryListGuards.test.jsx', 'arm 4, the ground: no page of the view but the list on the wash',
   'src/config/pageBackgrounds.js', "pages: Object.freeze({ list: Object.freeze({ wash: 'gallery', width: 'working' }) })",
   "pages: Object.freeze({ list: Object.freeze({ wash: 'gallery', width: 'working' }), hub: Object.freeze({ wash: 'gallery', width: 'working' }) })", 'red'),
  ('P5', 'tests/design/galleryListGuards.test.jsx', 'arm 5, the case: a labelled value prints unwrapped',
   GL + 'GalleryListCard.jsx', "cased: !TIER_LABELS[item.tier] }", 'cased: true }', 'red'),
  ('P6', 'tests/design/siteGrammarSheet.test.js', 'the gallery arm: the page sheet keeps the grammar law (no corner)',
   'src/styles/galleryPage.css', '.sg .gx-count { margin: 0 0 var(--space-4);', '.sg .gx-count { border-radius: 4px; margin: 0 0 var(--space-4);', 'red'),
  ('P7', 'tests/components/aboutSplit.test.jsx', 'the Gallery writes ONE head',
   'src/components/GalleryPage.jsx', '<p className="sg-deck">', '<p className="sg-head">', 'red'),
  ('P8', 'tests/components/galleryFilterParity.test.jsx', 'the Settlements column has no border, fill or corner of its own',
   GL + 'GallerySidebar.jsx', '<aside className="gx-side" aria-label="Filters">', "<aside className=\"gx-side\" aria-label=\"Filters\" style={{ border: '1px solid' }}>", 'red'),
  ('P9', 'tests/components/galleryListErrorSurface.test.jsx', 'applying a Size value is a new query (and its failure shows)',
   GL + 'GallerySidebar.jsx', 'onChange={() => onToggleArray(field, option)}', 'onChange={() => {}}', 'red'),
  ('P10', 'tests/components/galleryPage.test.jsx', 'the desk filters are a column named Filters',
   GL + 'GallerySidebar.jsx', '<aside className="gx-side" aria-label="Filters">', '<aside className="gx-side" aria-label="Filter">', 'red'),
  ('P11', 'tests/design/galleryFilterNames.census.test.jsx', 'a labelled filter value prints its label (Terrain as Create names it)',
   GL + 'GallerySidebar.jsx', 'label={labels?.[option] || human(TIER_LABELS[option] || option)}', 'label={(labels && option) || human(TIER_LABELS[option] || option)}', 'red'),
  ('P12', 'tests/design/galleryFocusOrder.test.jsx', 'the source arm: the phone filter fold is written after the search (the sweep\'s own plant)',
   GL + 'GalleryList.jsx',
   '        <GalleryFindFields search={search} setSearch={setSearch} sort={sort} setSort={setSort} disabled={!!filters.mine} />\n        {folded && <GallerySidebar form="phone" {...filterProps} />}\n',
   '        {folded && <GallerySidebar form="phone" {...filterProps} />}\n        <GalleryFindFields search={search} setSearch={setSearch} sort={sort} setSort={setSort} disabled={!!filters.mine} />\n', 'red'),
  ('P13', 'tests/design/galleryFocusOrder.test.jsx', 'the runtime arm: the search box is the first stop at a desk (desk filters moved before it)',
   GL + 'GalleryList.jsx',
   '      <div className="gx-find" role="search">\n',
   '      {!folded && <GallerySidebar form="side" {...filterProps} />}\n      <div className="gx-find" role="search">\n', 'red'),
  ('P14', 'tests/ui/gallerySidebarRestore.test.jsx', 'desktop: a selected value\'s fold is open on load',
   GL + 'GallerySidebar.jsx', 'useState(() => !!applied)', 'useState(() => false)', 'red'),
  ('P15', 'tests/ui/gallerySidebarRestore.test.jsx', 'phone: the Filters fold is closed on opening',
   GL + 'GallerySidebar.jsx', '<details className="gx-phonefilters">', '<details className="gx-phonefilters" open>', 'red'),
  # Two further plants (P16, P17), each an arm green on the fault it guards, went to the chair by message only
  # (the start file's rule 13); their forms are not in this file.
]

def sha(path):
    with open(path, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--tree', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--only', default='')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    only = set(x for x in a.only.split(',') if x)
    rows = []
    for pid, test, promise, rel, old, new, expect in PLANTS:
        if only and pid not in only:
            continue
        path = os.path.join(a.tree, rel)
        before = sha(path)
        with open(path, 'rb') as f:
            original = f.read()
        text = original.decode('utf8')
        n = text.count(old)
        if n != 1:
            rows.append({'id': pid, 'test': test, 'refused': f'the old text occurs {n} times'})
            continue
        with open(path, 'wb') as f:
            f.write(text.replace(old, new).encode('utf8'))
        log = os.path.join(a.out, f'{pid}.log')
        try:
            r = subprocess.run(['sh', 'scripts/gate-tail.sh', '-n', '60', 'npx', 'vitest', 'run', test],
                               cwd=a.tree, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=600)
            out = r.stdout.decode('utf8', 'replace')
            code = r.returncode
        finally:
            with open(path, 'wb') as f:
                f.write(original)
        after = sha(path)
        with open(log, 'w') as f:
            f.write(out)
        m = re.search(r'Tests\s+(.*?)\(\d+\)', re.sub(r'\x1b\[[0-9;]*m', '', out))
        counts = m.group(1).strip() if m else '?'
        state = 'RED' if code != 0 else 'GREEN'
        verdict = ('as expected' if (expect == 'red') == (state == 'RED') else
                   ('FINDING: green on the fault it guards' if expect == 'red' else 'probe went red'))
        if expect == 'probe':
            verdict = 'FINDING: green on the fault it guards' if state == 'GREEN' else 'the arm bites'
        rows.append({'id': pid, 'test': test, 'promise': promise, 'file': rel, 'exit': code, 'state': state,
                     'counts': counts, 'restored': before == after, 'sha256': after, 'verdict': verdict})
        print(json.dumps(rows[-1]), flush=True)
        if before != after:
            print('RESTORE FAILED: stop', file=sys.stderr)
            sys.exit(3)
    with open(os.path.join(a.out, 'plants.json'), 'w') as f:
        json.dump(rows, f, indent=1)

if __name__ == '__main__':
    main()
