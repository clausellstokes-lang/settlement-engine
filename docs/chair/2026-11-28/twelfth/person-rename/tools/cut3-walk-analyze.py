# PERSON-RENAME 4, G3: the walk's facts, tip (with the guard) against the line (the same surviving chains). usage: analyze.py <dir>
import json, sys, collections
D = sys.argv[1]
def load(tag):
    out = {}
    for K in ('C', 'V'):
        try:
            for l in open(f'{D}/walk-{tag}-{K}.jsonl'):
                r = json.loads(l)
                if 'rows' in r: out[(K, r['seed'], r['P'])] = r
        except FileNotFoundError: pass
    return out
tip, line = load('tip'), load('line')
P = collections.Counter(); ex = []
people = len(tip); P['people'] = people
P['people from the nine act-order towns'] = sum(1 for (K, s, _p) in tip if s in ('dp-town-2','dp-hamlet-139','dp-village-63','dp-hamlet-118','dp-city-5','dp-city-143','dp-village-99','dp-hamlet-7','dp-town-11'))
for key, r in tip.items():
    for x in r['rows']:
        if x.get('refused'):
            P['refused acts'] += 1; P[f'refused, by letter {x["s"].split(">")[-1]}'] += 1
            if not x['equal']: P['REFUSED BUT MOVED (record, campaign or copy)'] += 1; ex.append(('moved', key, x['s']))
            continue
        P['surviving nodes'] += 1
        letters = set(x['s'].split('>'))
        if letters & {'b', 'x'}: P['SURVIVING NODE HOLDING b OR x'] += 1; ex.append(('bx', key, x['s']))
        for k in ('I1r', 'I1c', 'I2r', 'I2c', 'I2wr', 'I2wc'):
            if x[k]: P[f'{k} leaves'] += x[k]; ex.append((k, key, x['s'], x['ex'][:2]))
        if x.get('I0'): P['I0 nodes (another entity\'s stored name moved)'] += 1; ex.append(('I0', key, x['s']))
        if x['twin']: P['twin nodes'] += 1
        if x['s'].endswith('P'):
            P['put-backs'] += 1
            if x['bornR']: P['put-back: record byte for byte as born'] += 1
            else: ex.append(('putback-record', key, x['s'], x['dRN']))
            if x['bornC']: P['put-back: copy byte for byte as born'] += 1
        # against the line
        lr = line.get(key)
        if lr:
            lx = next((y for y in lr['rows'] if y['s'] == x['s'] and not y.get('refused')), None)
            if lx is None: P['no line node'] += 1; continue
            P['nodes compared with the line'] += 1
            for side in ('r', 'c'):
                bad_t = set(x[f's{side}']) | set(x[f'b{side}']) | set(x.get(f'i{side}', []))
                bad_l = set(lx[f's{side}']) | set(lx[f'b{side}']) | set(lx.get(f'i{side}', []))
                w = bad_t - bad_l; b = bad_l - bad_t
                P[f'worse than the line, {"record" if side == "r" else "copy"} (leaf-nodes)'] += len(w)
                P[f'better than the line, {"record" if side == "r" else "copy"} (leaf-nodes)'] += len(b)
                if w and len(ex) < 60: ex.append(('worse-' + side, key, x['s'], sorted(w)[:5]))
    for rp in r.get('replays', []):
        P['replays'] += 1; P['replays equal'] += 1 if rp['equal'] else 0
for k in sorted(P): print(f'{k}: {P[k]}')
print('--- examples (at most 60)')
for e in ex[:60]: print(e)
