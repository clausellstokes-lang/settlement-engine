#!/usr/bin/env python3
"""ORDER 1 ("no note on the page") proof: for each look page, the page at OLD_REV less its first note element
(<aside class="lk-note" data-look-note="">...</aside>, the note above the dossier) equals the page in the worktree, byte
for byte; the removed element is exactly the note the samples' index carries in that sample's entry; the five approved
pages are byte-identical (sha256). Usage, from the repository root: python3 <this file> <OLD_REV>"""
import hashlib, subprocess, sys, os
rev = sys.argv[1]; NEW = 'docs/samples/organic-craft/'
old = lambda f: subprocess.run(['git', 'show', f'{rev}:{NEW}{f}'], capture_output=True, check=True).stdout.decode()
idx = open(NEW + 'index.html').read().split('\n')
equal, differ = 0, []
for f in sorted(x for x in os.listdir(NEW) if x.startswith('look-')):
    o, n = old(f), open(NEW + f).read()
    i = o.index('<aside class="lk-note" data-look-note="">'); j = o.index('</aside>', i) + len('</aside>')
    el = o[i:j]; assert '<aside' not in el[1:], f
    if o[:i] + o[j:] == n: equal += 1
    else: differ.append(f)
    entry = [l for l in idx if l.startswith(f'    <li><a href="./{f}">')]
    assert len(entry) == 1 and entry[0].endswith(el + '</li>'), f'{f}: the index entry does not carry the removed note'
print(f'look pages {equal + len(differ)}: equal {equal}, differ {len(differ)} {differ}')
for f in ['dossier-desk', 'library-desk', 'compendium-desk', 'pricing-desk', 'dossier-field']:
    a = hashlib.sha256(old(f + '.html').encode()).hexdigest(); b = hashlib.sha256(open(NEW + f + '.html', 'rb').read()).hexdigest()
    print(f, a, 'identical' if a == b else f'DIFFERS {b}')
