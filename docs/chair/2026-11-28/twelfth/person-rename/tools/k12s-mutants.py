# every K12-S mutant, planted alone at the split's code, then restored; usage: python3 k12s-mutants.py <out>
import subprocess, sys, shutil, re
TR='src/domain/townRename.js'; PR='src/domain/personRename.js'; FR='src/domain/factionRename.js'
T='tests/domain/personRenameReachesSentences.test.js tests/store/personRenameHeldForms.test.js tests/domain/npcRename.test.js tests/store/personRenameDuringAdvance.test.js tests/foundry/personRenamePrints.test.js tests/domain/townRename.test.js tests/store/townRenameKeepsEditsAndShields.test.js tests/store/townRenameCascade.test.js tests/store/townRenameReachesCampaign.test.js tests/domain/townNameAnyCapital.test.js'.split()
M=[
 ('S1-M1 the mask dropped (what a step writes is visible to later steps)', TR, "out = unmask(substituteWholeWord(out, from, mask(to)),", "out = unmask(substituteWholeWord(out, from, to),"),
 ('S1-M2 the claim dropped', TR, "if (!from || !to || (from === to && !claim)) return null;", "if (!from || !to || from === to) return null;"),
 ('S1-M3 the bare step run last', PR, "return bare ? ruleOf([bare, ...steps]) : null;", "return bare ? ruleOf([...steps, bare]) : null;"),
 ('M4 the stripped possessive form dropped', PR, "return possessive ? [possessive, full] : [full];", "return [full];"),
 ('M5 the do-nothing rule dropped', TR, "  if (others.includes(from)) return null;\n  return { from, to,", "  return { from, to,"),
 ('M8 the shields dropped', TR, "shields: [...others, ...printed].filter((n) => n !== from && substituteWholeWord(n, from, '\\uE001') !== n) };", "shields: [] };"),
 ("S2-M1 another person's stripped possessive is no form", TR, "people.push(qualifiedPossessiveOf(n) || '', bareNameOf(n), ...laterMentionWords(n));", "people.push(bareNameOf(n), ...laterMentionWords(n));"),
 ("S2-M2 another person's bare base is no form", TR, "people.push(qualifiedPossessiveOf(n) || '', bareNameOf(n), ...laterMentionWords(n));", "people.push(qualifiedPossessiveOf(n) || '', ...laterMentionWords(n));"),
 ("S2-M3 another person's later-mention words are no form", TR, "people.push(qualifiedPossessiveOf(n) || '', bareNameOf(n), ...laterMentionWords(n));", "people.push(qualifiedPossessiveOf(n) || '', bareNameOf(n));"),
 ("S2-M4 a power's printed forms are no form", TR, "if (n) powers.push(powerSentenceName(n), powerNameWithArticle(n), powerNameWithArticle(n, true), powerNameAfterArticle(n), powerPossessive(n));", "if (n) powers.push();"),
 ("S2-M5 the old name's collision does nothing no more", PR, "if (held.includes(to) || (!keyed && forms.includes(from))) return null;", "if (held.includes(to)) return null;"),
 ("S2-M6 the keyed goal takes the do-nothing too", PR, "if (held.includes(to) || (!keyed && forms.includes(from))) return null;", "if (held.includes(to) || forms.includes(from)) return null;"),
 ("S4-M1 a new name another entity holds runs the cascade", PR, "if (held.includes(to) || (!keyed && forms.includes(from))) return null;", "if (!keyed && forms.includes(from)) return null;"),
 ("S2-M7 the printed forms shield nothing", TR, "shields: [...others, ...printed].filter(", "shields: [...others].filter("),
 ("S2-M8 a keyed goal skipped where the text rule does nothing", FR, "      if (!rule) continue;", "      if (!rule || !sentence) continue;"),
 ("S5-M1 a namesake's printed forms held again", PR, "held: [...others, ...(town ? [town] : []), ...powerForms] };", "held: [...others, ...(town ? [town] : []), ...printed] };"),
 ("S5-M2 a power's article forms not held", PR, "held: [...others, ...(town ? [town] : []), ...powerForms] };", "held: [...others, ...(town ? [town] : [])] };"),
 ("T2-M1 the town's rule takes no power's printed form", TR, "oldName, newName, false, [...people, ...powers]);", "oldName, newName, false, [...people]);"),
 ("S3-M1 the gate dropped", FR, "      if (secondMentions(full, cards) !== part) continue; // not the generator's later mention of this person: fail closed\n", ""),
 ("S3-M2 the held-word check dropped", FR, "      if (held.some((h) => whole(w).test(h) && whole(h).test(part))) return /** @type {string} */ (rule(part)); // the word is another name's: fail closed\n", ""),
 ("S3-M3 the placeholder dropped", FR, "      return secondMentions(String(rule(marked)).split(LATER).join(newName), renamed);", "      return secondMentions(String(rule(full)), renamed);"),
 ("S3-M4 no full-name branch", FR, "    for (const w of [...words, oldName]) {", "    for (const w of words) {"),
 ("S3-M5 the cards not snapshotted", FR, ".filter(isRecord).filter((n) => typeof n.name === 'string' && n.name).map((n) => ({ name: String(n.name), gender: n.gender, role: n.role }));", ".filter(isRecord).filter((n) => typeof n.name === 'string' && n.name);"),
 ("S3-M6 the old cards re-shorten", FR, "      return secondMentions(String(rule(marked)).split(LATER).join(newName), renamed);", "      return secondMentions(String(rule(marked)).split(LATER).join(newName), cards);"),
 ("S3-M7 the stripped possessive is no first mention", FR, "    for (const f of [oldName, ownPossessive]) { if (f)", "    for (const f of [oldName]) { if (f)"),
 ("S3-M8 the first own mention rides the rule", FR, "        ...own.map(([x, y, f]) => /** @type {[number, number, string, string]} */ (f === oldName ? [x, y, oldName, LATER] : [x, y, `${oldName}'s`, `${LATER}'s`]))];", "        ...own.filter(([x]) => at.includes(x)).map(([x, y, f]) => /** @type {[number, number, string, string]} */ (f === oldName ? [x, y, oldName, LATER] : [x, y, `${oldName}'s`, `${LATER}'s`]))];"),
]
out=open(sys.argv[1],'w')
base={f: open(f).read() for f in (TR, PR, FR)}
r=subprocess.run(['npx','vitest','run',*T], capture_output=True, text=True); m=re.search(r'Tests\s+(.*)', r.stdout)
out.write(f"# every K12-S mutant at the split's code; files: {', '.join(T)}\n## NO MUTANT: exit {r.returncode}; {m.group(1) if m else '?'}\n"); out.flush()
for name, f, o, n in M:
    s=base[f]
    if s.count(o)!=1: out.write(f"## {name}: APPLY FAILED ({s.count(o)} matches)\n"); out.flush(); continue
    open(f,'w').write(s.replace(o,n))
    try:
        r=subprocess.run(['npx','vitest','run',*T], capture_output=True, text=True)
    finally:
        for g,t in base.items(): open(g,'w').write(t)
    m=re.search(r'Tests\s+(.*)', r.stdout); fails=[l.strip() for l in r.stdout.split('\n') if l.strip().startswith('×') or l.strip().startswith('FAIL ')]
    out.write(f"## {name}: exit {r.returncode}; {m.group(1) if m else '?'}{'  <-- SURVIVES' if r.returncode==0 else ''}\n"+''.join(f"     {x[:170]}\n" for x in fails[:4])); out.flush()
out.write("# restored: " + str(all(open(g).read()==t for g,t in base.items())) + "\n")
