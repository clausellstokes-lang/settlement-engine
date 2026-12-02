# PERSON-RENAME 4: the conservation walk's figures (K12-S25 (4), K12-S29 (2)). usage: python3 cut3-s28-walk-analyze.py <dir> <tag>
import json, sys, collections
D, TAG = sys.argv[1], sys.argv[2]
people = skipped = nodes = refused = refusedEq = mismatch = cons = consR = consC = i1r = i1c = i2r = i2c = i0 = 0
pb = pbR = pbC = rep = repEq = 0
byLetter = collections.Counter(); mm = []; consEx = []; byOutcome = collections.Counter()
for K in ('C', 'V'):
    for l in open(f'{D}/walk-{TAG}-{K}.jsonl'):
        o = json.loads(l)
        if 'rows' not in o: skipped += 1; continue
        people += 1
        for r in o['rows']:
            last = r['s'].split('>')[-1]
            if 'refused' in r:
                refused += 1; refusedEq += 1 if r['equal'] else 0; byLetter[last] += 1; byOutcome[(last, 'refused')] += 1
            else:
                nodes += 1; byOutcome[(last, 'allowed')] += 1
                i1r += r['I1r']; i1c += r['I1c']; i2r += r['I2r']; i2c += r['I2c']; i0 += 1 if r['I0'] else 0
                if r.get('cons'): cons += 1; consR += r['consR']; consC += r['consC']; consEx.append(f"{K} {o['seed']} {o['P']} {r['s']}: {r['cons'][:4]}")
                if last == 'P': pb += 1; pbR += 1 if r['bornR'] else 0; pbC += 1 if r['bornC'] else 0
            if r.get('mismatch'): mismatch += 1; mm.append(f"{K} {o['seed']} {o['P']} {r['s']} {'refused ' + json.dumps(r['refused']) if 'refused' in r else 'allowed'}")
        for x in o.get('replays', []): rep += 1; repEq += 1 if x['equal'] else 0
print(f'people {people} (skipped {skipped}); surviving nodes {nodes}; refused acts {refused}, byte for byte {refusedEq}')
print(f'MISMATCH (an outcome other than its letter expects): {mismatch}')
print(f'CONSERVATION: nodes where another entity\'s leaf set moved {cons} (record {consR}, copy {consC})')
print(f'I1 record/copy {i1r}/{i1c}; I2 record/copy {i2r}/{i2c}; I0 {i0}')
print(f'put-backs {pb}: record byte for byte {pbR}, copy {pbC}; replays {repEq} of {rep}')
print('outcome by letter:', dict(sorted(byOutcome.items())))
for x in mm[:20]: print('  MISMATCH', x)
for x in consEx[:20]: print('  CONS', x)
