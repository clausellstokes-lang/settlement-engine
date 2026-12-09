# censusDiff.py <base.json> <tip.json>: for each page@width, the controls that differ (role | name | states | tag | target/field attrs), in order.
import json, sys, difflib
b = json.load(open(sys.argv[1])); t = json.load(open(sys.argv[2]))
def row(r):
    at = r['attrs']; keep = {k: at[k] for k in sorted(at)}
    return f"{r['role']} | {r['name']} | {' '.join(r['states'])} | {r['tag']} | {json.dumps(keep, ensure_ascii=False)}"
tot = 0
for key in b['pages']:
    pb, pt = b['pages'][key], t['pages'].get(key, {})
    if 'error' in pb or 'error' in pt: print(f"{key}: ERROR base={pb.get('error','')[:80]} tip={pt.get('error','')[:80]}"); continue
    rb = [row(r) for r in pb['controls']]; rt = [row(r) for r in pt['controls']]
    d = [l for l in difflib.unified_diff(rb, rt, lineterm='', n=0) if l[:1] in '+-' and not l.startswith(('+++', '---'))]
    tot += len(d)
    url = '' if pb['url'] == pt['url'] else f" (address base {pb['url']} tip {pt['url']})"
    print(f"{key}: base {len(rb)} controls, tip {len(rt)}{url}; {'IDENTICAL' if not d else str(len(d)) + ' lines differ'}")
    for l in d: print('   ' + l[:230])
print('differing lines in all:', tot)
