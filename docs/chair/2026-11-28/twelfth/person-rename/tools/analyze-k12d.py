import json,glob,collections,sys
S=sys.argv[1]
for k in 'CV':
    rows=[json.loads(l) for f in sorted(glob.glob(f'{S}/m/tip-{k}-*.jsonl')) for l in open(f)]
    P=[dict(p,seed=r['seed']) for r in rows for p in r['people']]
    act=[p for p in P if not p['doNothing']]
    dn=[p for p in P if p['doNothing']]
    br=[p for p in P if p['bracketed']]
    print(f"== {k}: towns {len(rows)}, people renamed {len(P)} (bracketed {len(br)}, plain {len(P)-len(br)}), towns with any {len(set(p['seed'] for p in P))}")
    print(f"  do-nothing (old name IS another stored name): {len(dn)} people; their sentence leaves before {sum(p['genBefore'] for p in dn)}, left {sum(p['left'] for p in dn)}")
    print(f"  ACTIVE {len(act)}: generated old-name leaves before {sum(p['genBefore'] for p in act)}; left {sum(p['left'] for p in act)} = exempt rows {sum(p['leftExempt'] for p in act)} + shielded {sum(p['leftShielded'] for p in act)} + OTHER {sum(p['leftOther'] for p in act)}")
    print(f"  stripped possessive before {sum(p['strippedBefore'] for p in act)} left {sum(p['strippedLeft'] for p in act)}")
    print(f"  others unmoved {sum(p['othersUnmoved'] for p in P)}/{len(P)}; changed {sum(p['changed'] for p in P)}/{len(P)}")
    print(f"  back byte-equal {sum(p['backEqual'] for p in P)}/{len(P)}")
    print(f"  DM lines {sum(p['dmLines'] for p in P)}, kept as typed {sum(p['dmKept'] for p in P)}, originals moved {sum(p['dmOrigMoved'] for p in P)}")
    oth=[p for p in act if p['leftOther']]
    for p in oth[:6]: print('   OTHER', p['seed'], p['name'], p['leftOtherEx'])
    bd=collections.Counter()
    for p in P:
        if not p['backEqual']: bd[p['backDiff'].split(':')[0]]+=1
    print('  back exceptions by first leaf path:', dict(bd))
    for p in [p for p in P if not p['backEqual']][:8]: print('   BACK', p['seed'], p['name'], p['backDiff'][:300])
    for p in [p for p in P if not p['othersUnmoved']][:4]: print('   OTHERS MOVED', p['seed'], p['name'])
    for p in [p for p in P if p['dmKept']!=p['dmLines']][:4]: print('   DM', p['seed'], p['name'], p['dmLines'], p['dmKept'])
