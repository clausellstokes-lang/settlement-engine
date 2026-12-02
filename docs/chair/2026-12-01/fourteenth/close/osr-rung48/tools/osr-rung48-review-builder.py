import json,sys
# usage: osr-rung48-review-builder.py <review-template.json> <report.json> <out-review.json>
# REFUSES unless the report is exactly THE CLOSE's rung: galleryVeil.js `fields on institution` 1 -> 2 and
# `idOf on institution` 10 -> 9, every other row SAME, the transition exactly the four declared paths.
t=json.load(open(sys.argv[1])); r=json.load(open(sys.argv[2]))
RUL="THE CLOSE, the fourteenth chair's START-CLOSE (2026-12-02): master 8faa616da merged into the working line; schema 48"
GV='src/domain/display/galleryVeil.js'
MOVED={
  (GV,'fields on institution'):('increased',1,2,
    f"ADMITTED BY CAUSE ({RUL}): master's unit 6 (LL-7, b154d91d2) reads the institution card kind's own descriptor, "
    "`instKind.fields.description` (galleryVeil.js, the hidden houses' description texts), the same descriptor and the same "
    "cause as the row already frozen (`Object.keys(instKind.fields)`); a descriptor, not a record, so no page reads a dead arm by it."),
  (GV,'idOf on institution'):('decreased',10,9,
    f"LAWFUL SHRINK ({RUL}): master's 6g (80597a0d0) replaced the removal's re-check `goneIds.has(instKind.idOf(i)) && "
    "isHideableHouse(i)` by the records decided once (`goneRecs`); the read is gone from the file."),
}
PATHS=['package-lock.json','scripts/check-observed-shape-readers.mjs','scripts/lib/observed-shape-baseline.mjs','scripts/migrate-observed-shape-readers.mjs']
TRANS=(f"ACCEPTED ({RUL}): the scanner transition schema-47-to-48-close-merge-v1 modifies EXACTLY the four declared paths: "
       "package-lock.json (ws 8.21.0 -> 8.23.1, GHSA-37g9-w4hg-h9qr, master's #77; package.json unchanged in that record) and the "
       "three bookkeeping paths of act 1 (f7a10dcda); no other detector source moved; the unscanned input digest did not move; the "
       "corpus did not move.")
rows={p['rowId']:p for p in r['predecessorRows']}
used=set(); out=[]
for d in t['decisions']:
    d=dict(d)
    if d['subject']=='scanner-transition':
        st=r['scannerTransition']
        assert st['modifiedPaths']==PATHS, st['modifiedPaths']
        assert st['policy']=='schema-47-to-48-close-merge-v1', st['policy']
        assert st['current']['unscannedInputDigest']==st['predecessor']['unscannedInputDigest']
        d['decision']='accept'; d['note']=TRANS
    else:
        p=rows[d['rowId']]; key=(p['address']['file'],p['address']['identity'])
        if p['reconciliation']=='same':
            assert key not in MOVED
            d['decision']='accept'; d['note']=f"SAME against the committed schema-47 register: {p['legacyCount']} read(s)."
        else:
            want=MOVED[key]
            assert (p['reconciliation'],p['predecessorCount'],p['legacyCount'])==want[:3],(key,p)
            used.add(key); d['decision']='accept'; d['note']=want[3]
    out.append(d)
assert used==set(MOVED), used
assert sum(1 for d in out if d['subject']=='scanner-transition')==1
s=r['summary']; assert s=={'predecessorDecreased':1,'predecessorGone':0,'predecessorIncreased':1,'predecessorNew':0,'predecessorSame':1551}, s
assert r['corpusCompatibility']['moved']==[], r['corpusCompatibility']['moved']
rev=dict(t); rev['decisions']=out
open(sys.argv[3],'w').write(json.dumps(rev,indent=2,ensure_ascii=False)+'\n')
print('review written:', len(out), 'decisions')
