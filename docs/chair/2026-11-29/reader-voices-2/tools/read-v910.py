# python3 -I read-v910.py <C|V> <before sha> <after sha> : the reader's sheet of the rendered split-seat towns: the page's own
# words for the seat (the Power tab, as rendered at <after>), then each of the two seat cards as PRINTED before and after, each
# signer with the tag the page's own People tab gives them ("... · member of ...").
import json, sys, re
corpus, A, B = sys.argv[1:4]
def load(sha):
    return {json.loads(l)['seed']: json.loads(l) for l in open(f'/home/user/rv2/out/pages-v910-{corpus}.{sha}.jsonl')}
PA, PB = load(A), load(B)
split = {(r['corpus'], r['seed']): r for r in json.load(open(f'/home/user/rv2/out/splitseat4.{B}.json'))}
order = [r['seed'] for r in json.load(open(f'/home/user/rv2/out/v910-{corpus}.json'))]
def tag(row, name):
    v = row['owner']['views'].get('World/NPCs') or []
    for i, t in enumerate(v):
        if t == name:
            for u in v[i + 1:i + 3]:
                if u not in ('▲', '▼'): return u
    return '(not found on the People tab)'
def card_voice(row, name, names):
    out = []
    for x in row['owner']['voices']:
        ctx = re.sub(r'^[^A-Za-z0-9]+', '', x.get('ctx') or '')   # a row may open with a mark (a warning sign on a pressed power)
        best = max([n for n in names if ctx.startswith(n)], key=len, default=None)   # the card's head begins with its power's name
        if x['view'] == 'Systems/Power' and best == name:
            who = re.sub(r'^—\s*', '', x['by']); nm = who.split(',')[0].strip()
            out.append(f'{x["q"]} — {who}   [People tab: {nm}: {tag(row, nm)}]')
    return out or ['(no quote)']
for seed in order:
    a, b = PA.get(seed), PB.get(seed)
    s = split[(corpus, seed)]
    pv = b['owner']['views'].get('Systems/Power') or []
    print(f'\n=== {corpus} {seed} {b["name"]} ({b["tier"]}) | the body: {s["body"]} | the ruling faction: {s["faction"]} | glance: {s["glance"]}')
    for i in (1, 2, 3):
        if i < len(pv): print(f'   PAGE {pv[i][:200]}')
    for i, t in enumerate(pv):
        if t in ('Public legitimacy', 'Stability') and i + 1 < len(pv): print(f'   PAGE {t}: {pv[i+1][:120]}')
        if t == 'Rule and succession' and i + 1 < len(pv): print(f'   PAGE Rule and succession: {pv[i+1][:400]}')
        if s['body'] in t and s['faction'] in t and ('×' in t or '~' in t or 'vs' in t) and i + 1 < len(pv) and len(t) < 120: print(f'   PAGE web: {t} :: {pv[i+1][:300]}')
        if re.search(r'They sit in|rulings are their own|holds it\.', t): print(f'   PAGE row: {t[:420]}')
    for which, name in (('BODY', s['body']), ('FACTION', s['faction'])):
        va = card_voice(a, name, (s['body'], s['faction'])) if a else ['(not rendered)']; vb = card_voice(b, name, (s['body'], s['faction']))
        st = s['cards'][which.lower()]['state']
        print(f'   {which} card "{name}" [{st} at {B}]')
        print(f'      before: {" || ".join(va)}')
        print(f'      after : {" || ".join(vb)}' + ('' if va != vb else '   (unchanged)'))
