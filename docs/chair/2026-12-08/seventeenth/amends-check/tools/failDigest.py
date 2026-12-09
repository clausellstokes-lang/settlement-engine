#!/usr/bin/env python3
"""failDigest.py <full vitest log>: each failed test's block from the 'Failed Tests' section, worktree paths and
timings normalised, with its line count and a sha256 of the block; compare two runs by these digests."""
import hashlib, re, sys
txt = open(sys.argv[1], encoding='utf-8', errors='replace').read()
txt = re.sub(r'\x1b\[[0-9;]*m', '', txt)
i = txt.find('Failed Tests')
sec = txt[i:] if i >= 0 else ''
sec = sec.split('\n Test Files')[0]
blocks = re.split(r'\n(?= FAIL )', sec)[1:]
for b in blocks:
    b = re.sub(r'/tmp/claude-0/s/\d+/scratchpad/wt/[A-Za-z0-9]+', '<tree>', b)
    b = re.sub(r'\d+ms', '<ms>', b)
    b = re.sub(r'⎯+.*$', '', b, flags=re.S)
    head = b.splitlines()[0][6:120]
    print(f'{hashlib.sha256(b.encode()).hexdigest()[:16]}  {len(b.splitlines()):4d} lines  {head}')
