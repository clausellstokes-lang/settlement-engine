import sys, subprocess, shutil, re, os
S='/tmp/claude-0/-home-user-settlement-engine/9a1d7b06-0f97-534e-ad38-2ec5c9a658a4/scratchpad'
W='/home/user/k12d-mut'
FR=f'{W}/src/domain/factionRename.js'; TR=f'{W}/src/domain/townRename.js'
M=[
 ('M1 the edited home rewritten in place (no ledger branch)', FR, "      if (isEdited(/** @type {any} */ (owner), path)) {", "      if (false) {"),
 ('M2 the power\'s rule: the DM\'s words move (rekeyUserEdit)', FR, "        mark(surface ? `${surface}.${key}` : key, rekeyUserEditOriginal(/** @type {any} */ (owner), path, sentence));", "        mark(surface ? `${surface}.${key}` : key, rekeyUserEdit(/** @type {any} */ (owner), path, sentence) || rekeyUserEditOriginal(/** @type {any} */ (owner), path, sentence));"),
 ('M3 the original does not follow', FR, "        mark(surface ? `${surface}.${key}` : key, rekeyUserEditOriginal(/** @type {any} */ (owner), path, sentence));", "        mark(surface ? `${surface}.${key}` : key, false);"),
 ('M4 the stripped possessive form dropped', TR, "  return possessive ? (v) => full(possessive(v)) : full;", "  return full;"),
 ('M5 the do-nothing rule dropped', TR, "  if (others.includes(from)) return null;", ""),
 ('M6 the town ledger left out of the immutable form', FR, "  '_userEdits',\n]);", "]);"),
 ('M7 the relationship sentences skipped', FR, "    rewriteSentences(relationship, PERSON_SENTENCE_HOMES.relationships, 'relationships[]', relationship, ''); // K12 (the edge's own ledger, where one is held)", ""),
 ('M8 the shields dropped (no other stored name masks)', TR, "  const shields = others.filter((n) => n !== from && substituteWholeWord(n, from, '\\uE001') !== n);", "  const shields = [];"),
 ('M9 the prominent tie keys left', FR, "    mark('prominentRelationship.npc1', rewriteKey(prominent, 'npc1', oldName, newName));", ""),
]
tests=['tests/domain/personRenameReachesSentences.test.js','tests/domain/npcRename.test.js','tests/store/personRenameDuringAdvance.test.js','tests/foundry/personRenamePrints.test.js','tests/domain/townRename.test.js']
out=open(f'{S}/mutants.txt','w')
for name, f, old, new in M:
    src=open(f).read(); assert src.count(old)==1, name
    open(f,'w').write(src.replace(old,new))
    r=subprocess.run(['npx','vitest','run',*tests],cwd=W,capture_output=True,text=True)
    log=r.stdout+r.stderr
    fails=[l.strip() for l in log.splitlines() if l.strip().startswith('×')]
    summ=[l.strip() for l in log.splitlines() if l.strip().startswith('Tests ')]
    out.write(f'## {name}: exit {r.returncode}; {summ}\n'+''.join(f'  {x}\n' for x in fails[:8])); out.flush()
    shutil.copy(f'{S}/fr.cured.js',FR); shutil.copy(f'{S}/tr.cured.js',TR)
r=subprocess.run(['git','diff','--stat'],cwd=W,capture_output=True,text=True); out.write('restored: '+r.stdout)
