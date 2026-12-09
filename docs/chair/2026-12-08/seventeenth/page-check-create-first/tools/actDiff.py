# actDiff.py <base.json> <tip.json>: each scenario base beside tip; EQUAL or the fields that differ.
import json, sys
b = json.load(open(sys.argv[1]))['results']; t = json.load(open(sys.argv[2]))['results']
def flat(o, p=''):
    if isinstance(o, dict):
        for k, v in o.items(): yield from flat(v, f'{p}.{k}' if p else k)
    elif isinstance(o, list) and o and isinstance(o[0], dict):
        for i, v in enumerate(o): yield from flat(v, f'{p}[{i}]')
    else: yield p, json.dumps(o, ensure_ascii=False)
eq = 0
for k in b:
    fb, ft = dict(flat(b[k])), dict(flat(t.get(k, {})))
    d = sorted(set(fb) | set(ft)); diffs = [x for x in d if fb.get(x) != ft.get(x)]
    if not diffs: eq += 1; continue
    print(f'{k}: DIFFERS'); [print(f'   {x}: base {fb.get(x, "-")[:110]} | tip {ft.get(x, "-")[:110]}') for x in diffs]
print(f'{eq} of {len(b)} scenarios EQUAL base beside tip')
