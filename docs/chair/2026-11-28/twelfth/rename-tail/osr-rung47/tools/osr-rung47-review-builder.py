import json,sys
# usage: osr-rung47-review-builder.py <review-template.json> <report.json> <out-review.json>
# REFUSES unless the report is exactly the rung's two declarations: two NEW rows in src/domain/townRename.js, nothing else moved.
t=json.load(open(sys.argv[1]))
r=json.load(open(sys.argv[2]))
RUL="the twelfth chair's rulings of 21:28, 21:33 and 22:29 UTC on 2026-11-29 (point 124c); schema 47, the rename tail's two save-time writers"
NEW={
  ("src/domain/townRename.js","nameSetByOwner on settlement"):
    (f"ADMITTED TAGGED ({RUL}): `nameSetByOwner on settlement` x1 in src/domain/townRename.js (ownerSetNameOf), 0 -> 1, under its "
     "save-time-writer declaration; its one writer is the same file's renameTownInRecord (`nameSetByOwner: to`), on every town rename "
     "a DM makes and on nothing else (no birth, no tick). The corpus executes generation and never a rename."),
  ("src/domain/townRename.js","type on eventLog"):
    (f"ADMITTED TAGGED ({RUL}): `type on eventLog` x1 in src/domain/townRename.js (renameTownInEventLog: every RENAME_SETTLEMENT "
     "record keeps its words, recognised by its kind and never by its wording), 0 -> 1, under its save-time-writer declaration; the "
     "writers of a top-level type on eventLog entries are store/settlementRenameHelpers.js (renameSettlementImpl, "
     "recordCanonFlavorEntryImpl) and store/settlementSlice.js (destroySavedSettlement); the corpus runs no store."),
}
TAGGED_SAME={("src/components/settlement/NarrativeArchivePanel.jsx","type on eventLog"):1,("src/domain/dossier/chronicleFeed.js","type on eventLog"):2,("src/domain/events/mutate.js","type on eventLog"):1}
TRANS=(f"ACCEPTED ({RUL}): the scanner transition schema-46-to-47-rename-tail-writers-v1 modifies EXACTLY the three bookkeeping "
       "paths (the checker, carrying the two declarations; the baseline library; the migration tool), act 1 at daee9f00d; no other "
       "detector source or input moved since the register was frozen (package.json, package-lock.json, the corpus builder, the "
       "scanners and the fixture unchanged); the unscanned input digest did not move; the corpus did not move (every execution and "
       "observation key equal).")
rows={p['rowId']:p for p in r['predecessorRows']}
used=set(); tagged=set(); out=[]
for d in t['decisions']:
    d=dict(d)
    if d['subject']=='scanner-transition':
        st=r['scannerTransition']
        assert st['modifiedPaths']==['scripts/check-observed-shape-readers.mjs','scripts/lib/observed-shape-baseline.mjs','scripts/migrate-observed-shape-readers.mjs'], st['modifiedPaths']
        assert st['policy']=='schema-46-to-47-rename-tail-writers-v1', st['policy']
        assert st['current']['unscannedInputDigest']==st['predecessor']['unscannedInputDigest']
        d['decision']='accept'; d['note']=TRANS
    else:
        p=rows[d['rowId']]; key=(p['address']['file'],p['address']['identity'])
        if p['reconciliation']=='same':
            assert key not in NEW
            d['decision']='accept'
            if key in TAGGED_SAME:
                assert p['legacyCount']==TAGGED_SAME[key],(key,p)
                tagged.add(key)
                d['note']=(f"SAME against the committed schema-46 register: {p['legacyCount']} read(s); an ORDINARY row of `type on eventLog`, "
                           f"now TAGGED under the identity's declaration ({RUL}; the schema-23 posture: the same rows' type, the same writers).")
            else:
                d['note']=f"SAME against the committed schema-46 register: {p['legacyCount']} read(s)."
        else:
            assert key in NEW,(key,p)
            assert (p['reconciliation'],p['predecessorCount'],p['legacyCount'])==('new',0,1),p
            used.add(key); d['decision']='accept'; d['note']=NEW[key]
    out.append(d)
assert used==set(NEW), used
assert tagged==set(TAGGED_SAME), tagged
assert sum(1 for d in out if d['subject']=='scanner-transition')==1
s=r['summary']; assert s=={'predecessorDecreased':0,'predecessorGone':0,'predecessorIncreased':0,'predecessorNew':2,'predecessorSame':1551}, s
assert r['corpusCompatibility']['moved']==[], r['corpusCompatibility']['moved']
rev=dict(t); rev['decisions']=out
open(sys.argv[3],'w').write(json.dumps(rev,indent=2,ensure_ascii=False)+'\n')
print('review written:', len(out), 'decisions')
