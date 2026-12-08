#!/usr/bin/env python3
"""plants.py — DOORS 18's plants. Each plant makes present the thing a cured negative denies
(or makes one row of the reformatted table fail), runs that one test file, prints the failing
lines, then restores the planted file byte for byte and checks sha256 equality.
Run from the repository root:  python3 docs/chair/2026-12-08/seventeenth/doors-debts/tools/plants.py [M-40 ...]
"""
import hashlib, subprocess, sys, re

PLANTS = {
  'M-40': ('tests/components/customContentDrawComposer.test.jsx',
           'tests/components/customContentDrawComposer.test.jsx',
           "    const o = offers();\n    expect(o.institutions.length).toBeGreaterThan(0);\n",
           "    doors.open = true; // PLANT M-40: the custom library offered in the closed arm\n    const o = offers();\n    expect(o.institutions.length).toBeGreaterThan(0);\n"),
  'M-41': ('src/components/settlement/DeityAssignmentPanel.jsx',
           'tests/components/deityAssignmentPanel.test.jsx',
           "              <strong>{currentSnap.name}</strong>\n",
           "              <strong>{currentSnap.name}</strong><span>Upgrade to premium</span>\n"),
  'M-42': ('tests/store/customContentDrawRemote.test.js',
           'tests/store/customContentDrawRemote.test.js',
           "not given to a new town; the stored value stands', async () => {\n",
           "not given to a new town; the stored value stands', async () => {\n    doors.open = true; // PLANT M-42: the held patron given to the new town\n"),
  'M-43': ('src/components/settlementDetail/SettlementDetailLinkNeighbourCard.jsx',
           'tests/components/doorsWorksRows.test.jsx',
           "      Link as Neighbour\n",
           "      Link as Neighbour · Charter a road\n"),
  'M-44': ('tests/store/customContentDrawRuntime.test.js',
           'tests/store/customContentDrawRuntime.test.js',
           "    if (useCustomContent === undefined) delete state.config.useCustomContent;\n",
           "    if (useCustomContent === undefined) delete state.config.useCustomContent;\n"
           "    else if (library && campaign && environment === ENVIRONMENT && useCustomContent === true) state.config.useCustomContent = false; // PLANT M-44: one row's switch flipped\n"),
  'M-45': ('src/components/UnderDevelopmentMark.jsx',
           'tests/components/doorsGuideLivingWorld.test.jsx',
           "    color: ground === 'dark' ? GOLD_B : GOLD_TXT_PAINTED,\n",
           "    color: ground === 'dark' ? GOLD_TXT_PAINTED : GOLD_TXT_PAINTED, // PLANT M-45: the dark ground's gold changed\n"),
  'M-46': ('src/index.css',
           'tests/components/surveyorDoorPress.test.js',
           ".sf-door-tab {\n  position: fixed;\n",
           ".sf-door-tab {\n  position: fixed;\n  transform: translateY(-50%); /* PLANT M-46: centred by transform again */\n"),
  'M-47a': ('src/styles/a11y.css',
            'tests/components/underDevelopmentDoors.test.jsx',
            '/*\n',
            '/*\n' + "\n/* PLANT M-47a */ @media screen { .x, [data-under-development] { border-top-left-radius: 4px; } }\n"),
  'M-47b': ('src/components/UnderDevelopment.jsx',
            'tests/components/underDevelopmentDoors.test.jsx',
            "        textAlign: 'center',\n",
            "        textAlign: 'center',\n        borderRadius: 4, // PLANT M-47b\n"),
  'M-47c': ('src/components/UnderDevelopment.jsx',
            'tests/components/underDevelopmentDoors.test.jsx',
            "import Page from './primitives/Page.jsx';\n",
            "import Page from './primitives/Page.jsx';\nimport '../styles/a11y.css'; // PLANT M-47c: a stylesheet of its own again\n"),
  'M-48': ('tests/lint/presumedThings.widened.register.json',
           'tests/lint/presumedThings.walker.test.js',
           '    "22832a6b59d97ed1"\n',
           '    "22832a6b59d97ed2"\n'),
}

def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def run(pid, planted, testfile, old, new):
    before = sha(planted)
    orig = open(planted, 'rb').read()
    s = orig.decode()
    assert s.count(old) == 1, f'{pid}: the plant site is not unique ({s.count(old)})'
    open(planted, 'w').write(s.replace(old, new))
    try:
        r = subprocess.run(['npx', 'vitest', 'run', testfile], capture_output=True, text=True)
        out = r.stdout + r.stderr
    finally:
        open(planted, 'wb').write(orig)
    after = sha(planted)
    lines = [l for l in out.splitlines() if re.search(r'(FAIL |Error:|Tests +\d|❯ tests/.*:\d+:\d+)', l)]
    print(f'== {pid} planted {planted}; ran {testfile}; exit {r.returncode}')
    for l in lines[:14]:
        print('   ' + l[:240])
    print(f'   restored: sha256 {before} -> {after} {"EQUAL" if before == after else "DIFFERENT!"}')
    return r.returncode != 0 and before == after

if __name__ == '__main__':
    ids = sys.argv[1:] or [k for k, v in PLANTS.items() if v[2]]
    ok = all([run(i, *PLANTS[i]) for i in ids])
    sys.exit(0 if ok else 1)
