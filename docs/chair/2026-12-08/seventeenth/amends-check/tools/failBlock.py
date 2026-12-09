#!/usr/bin/env python3
"""failBlock.py <full vitest log> <substring>: print the normalised failure block whose head holds <substring>."""
import re, sys
txt = re.sub(r'\x1b\[[0-9;]*m', '', open(sys.argv[1], encoding='utf-8', errors='replace').read())
sec = txt[txt.find('Failed Tests'):].split('\n Test Files')[0]
for b in re.split(r'\n(?= FAIL )', sec)[1:]:
    if sys.argv[2] in b.splitlines()[0]:
        b = re.sub(r'/tmp/claude-0/s/\d+/scratchpad/wt/[A-Za-z0-9]+', '<tree>', b); b = re.sub(r'\d+ms', '<ms>', b)
        print(re.sub(r'⎯+.*$', '', b, flags=re.S))
