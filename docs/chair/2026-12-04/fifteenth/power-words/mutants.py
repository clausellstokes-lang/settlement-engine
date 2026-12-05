import subprocess, json, sys, os, shutil
import sys as _s; S=_s.argv[1] if len(_s.argv)>1 and _s.argv[1].startswith('/') else '/tmp'; W=(_s.argv[2] if len(_s.argv)>2 and _s.argv[2].startswith('/') else S+'/mut')
A='tests/generators/powerWordsOfShares.test.js'; L='tests/domain/powerWordsAtLoad.test.js'; E='tests/domain/powerWordsAfterEvents.test.js'
M=[
 ('M1 the one function a no-op','src/domain/factions/powerBands.js',"  if (!Array.isArray(factions) || !factions.every(","  if (true || !Array.isArray(factions) || !factions.every(",[L,E,A]),
 ('M2 normalize relabel removed','src/domain/normalizeSettlement.js',"const powerStructure = withPowerWordsOfShares(migrated.powerStructure);","const powerStructure = migrated.powerStructure;",[L]),
 ('M4 the family guard removed','src/domain/factions/powerBands.js',"  if (!Array.isArray(factions) || !factions.every((f) => f && typeof f.power === 'number' && Number.isFinite(f.power))) return factions;","  if (!Array.isArray(factions)) return factions;",[L]),
 ('M5 transferRulingPower relabel removed','src/domain/rulingPower.js',"factions: withPowerWordsOfShares({ factions: rosterFactions }).factions,","factions: rosterFactions,",[E]),
 ('M5b capture relabel removed','src/domain/worldPulse/applyWorldPulseFactionRoster.js',"    powerStructure: withPowerWordsOfShares({ // POWER WORDS (M3 (a)): the words of the shares this act writes\n      ...ps,\n      factions: factions.map((f) => (f === fac","    powerStructure: ({ // M\n      ...ps,\n      factions: factions.map((f) => (f === fac",[E]),
 ('M5c occupation relabel removed','src/domain/worldPulse/applyWorldPulseOccupationAuthority.js',"powerStructure: withPowerWordsOfShares({ ...ps, factions: [...disarmedFactions, occupier] }),","powerStructure: ({ ...ps, factions: [...disarmedFactions, occupier] }),",[E]),
 ('M6 a second ladder moved','src/generators/power/economyReconciliation.js',"  return power >= 35 ? 'Dominant'","  return power >= 36 ? 'Dominant'",[L]),
 ('M8 load rewrites a sentence','src/domain/normalizeSettlement.js',"return powerStructure === migrated.powerStructure ? migrated : { ...migrated, powerStructure };","return powerStructure === migrated.powerStructure ? migrated : { ...migrated, powerStructure: { ...powerStructure, factions: powerStructure.factions.map((f) => ({ ...f, desc: f.desc ? `${f.desc} ` : f.desc })) } };",[L]),
 ('M5d advanceTime relabel removed','src/domain/timeProgression.js',"if (cloned.powerStructure) cloned.powerStructure = withPowerWordsOfShares(cloned.powerStructure); return cloned;","return cloned;",[E]),
 ('MR1 rival of standing from Minor (the re-picks)','src/domain/facts/rivalPower.js',"export const RIVAL_STANDINGS = Object.freeze(['Significant', 'Strong', 'Dominant']);","export const RIVAL_STANDINGS = Object.freeze(['Minor', 'Significant', 'Strong', 'Dominant']);",['tests/generators/houseDescLateReRead.test.js','tests/generators/stressLateReRead.test.js']),
 ('M3 the birth relabel removed','src/generators/power/powerWordsAtBirth.js',"  const before = settlement.powerStructure;\n  const worded","  if (settlement) return;\n  const before = settlement.powerStructure;\n  const worded",[A,'tests/generators/powerDescClaimLabel.test.js','tests/generators/people/npcConstraintPools.test.js']),
 ('M7 the seam call removed','src/generators/steps/assembleSettlement.js',"  conserveAheadOfReaders(pins, settlement); // (the crime","  // conserveAheadOfReaders(pins, settlement); // (the crime",[A]),
 ('M9 one-Dominant dropped from the one function','src/domain/factions/powerBands.js',"  keepOneDominant(/** @type {Array<{ power?: number, powerLabel?: string }>} */ (factions));\n  return factions;","  return factions;",[A]),
]
only=[a for a in sys.argv[1:] if not a.startswith('/')]  # usage: python3 mutants.py <scratch dir> <mutant worktree> [name prefixes]
out=[]
for name,f,old,new,tests in M:
  if only and not any(name.startswith(o) for o in only): continue
  p=W+'/'+f; src=open(p).read()
  if src.count(old)!=1: out.append((name,'MISAPPLIED',[])); print(name,'MISAPPLIED',flush=True); continue
  open(p,'w').write(src.replace(old,new))
  try:
    j=S+'/mut-%s.json'%name.split()[0]
    r=subprocess.run(['npx','vitest','run',*tests,'--reporter=json','--outputFile.json='+j],cwd=W,capture_output=True,text=True,timeout=3000)
    fails=[]
    try:
      d=json.load(open(j))
      for tf in d['testResults']:
        for a in tf['assertionResults']:
          if a['status']=='failed': fails.append(os.path.basename(tf['name'])+' > '+a['title'][:90])
    except Exception as e: fails.append('NO JSON '+str(e))
    print(name,'exit',r.returncode,'red:',len(fails),flush=True)
    for x in fails: print('   ',x,flush=True)
    out.append((name,r.returncode,fails))
  finally:
    open(p,'w').write(src)
json.dump(out,open(S+'/mutants.json','w'),indent=1)
