#!/usr/bin/env python3
"""compareCensus.py: PAGE CHECK GALLERY, reading 1. Two census.mjs outputs (base, tip) in, the differences out:
for each width and state, the ARIA snapshot's lines that differ (roles of controls only, unless --all), the
controls' field type, name, autocomplete and href that differ, and every click whose record differs.

  python3 -I compareCensus.py base.json tip.json [--all]
"""
import difflib, json, re, sys

CONTROL = re.compile(r'^\s*- (button|link|checkbox|combobox|searchbox|textbox|option|radio|switch|tab|group|dialog|search|complementary|heading|status|alert|listitem|list|navigation|region|form|separator)\b')

def lines(aria, every):
    out = []
    for l in aria.splitlines():
        l = l.rstrip()
        if every or CONTROL.match(l):
            out.append(l.strip())
    return out

def main():
    b, t = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
    every = '--all' in sys.argv
    for w in b['states']:
        for s in b['states'][w]:
            B, T = b['states'][w][s], t['states'][w].get(s, {})
            d = [x for x in difflib.unified_diff(lines(B.get('aria', ''), every), lines(T.get('aria', ''), every), lineterm='', n=0)
                 if x[:1] in '+-' and not x.startswith(('+++', '---'))]
            print(f'== {w} {s}: aria lines base {len(lines(B.get("aria",""), every))} tip {len(lines(T.get("aria",""), every))}, differing {len(d)}')
            for x in d:
                print('   ' + x[:150])
            if 'sweep' in B:
                key = lambda c: (c['tag'], c['type'], c['name'], c['autocomplete'], c['href'])
                fb = sorted(set(key(c) for c in B['sweep'] if c['tag'] in ('input', 'select', 'textarea', 'a')))
                ft = sorted(set(key(c) for c in T['sweep'] if c['tag'] in ('input', 'select', 'textarea', 'a')))
                if fb != ft:
                    print(f'   FIELDS/LINKS base only: {[x for x in fb if x not in ft]}')
                    print(f'   FIELDS/LINKS tip only:  {[x for x in ft if x not in fb]}')
                rb = [r for r in B.get('rpcs', [])]
                rt = [r for r in T.get('rpcs', [])]
                if rb != rt:
                    print(f'   RPCS differ: base {json.dumps(rb)[:300]} | tip {json.dumps(rt)[:300]}')
                if B.get('url') != T.get('url'):
                    print(f'   URL differs: {B.get("url")} | {T.get("url")}')
        if 'foldsOpen' in b['states'][w]:
            vb = b['states'][w]['foldsOpen']['values']; vt = t['states'][w]['foldsOpen']['values']
            nb, nt = [v['name'] for v in vb], [v['name'] for v in vt]
            print(f'== {w} filter values reachable: base {len(nb)} ({", ".join(sorted(set(v["kind"] for v in vb)))}), tip {len(nt)} ({", ".join(sorted(set(v["kind"] for v in vt)))})')
            print(f'   base only: {[n for n in nb if n not in nt]}  tip only: {[n for n in nt if n not in nb]}  order equal: {nb == nt}')
    for w in b['clicks']:
        CB, CT = b['clicks'][w], t['clicks'][w]
        keys = list(dict.fromkeys(list(CB) + list(CT)))
        same = [k for k in keys if CB.get(k) == CT.get(k)]
        print(f'== {w} clicks: {len(keys)}, equal {len(same)}')
        for k in keys:
            if CB.get(k) != CT.get(k):
                xb, xt = CB.get(k) or {}, CT.get(k) or {}
                fields = [f for f in dict.fromkeys(list(xb) + list(xt)) if xb.get(f) != xt.get(f)]
                print(f'   {k}: differs in {fields}')
                for f in fields:
                    print(f'      {f}: base {json.dumps(xb.get(f))[:200]} | tip {json.dumps(xt.get(f))[:200]}')

if __name__ == '__main__':
    main()
