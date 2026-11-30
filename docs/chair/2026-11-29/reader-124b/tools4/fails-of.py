# READER 124b 2: python3 fails-of.py <vitest full log>: each failing test's name and the first line of its message, digits and hex masked
import re, sys
txt = re.sub(r'\x1b\[[0-9;]*m', '', open(sys.argv[1], errors='replace').read())
out = []
blocks = re.split(r'\n(?=\s*FAIL\s+tests/)', txt)
for b in blocks:
    m = re.match(r'\s*FAIL\s+(tests/\S+ > .*)', b)
    if not m: continue
    name = m.group(1).strip()
    msg = ''
    for line in b.split('\n')[1:]:
        t = line.strip()
        if re.match(r'^(AssertionError|Error|TypeError|ReferenceError|RangeError|SyntaxError)\b', t): msg = t; break
    msg = re.sub(r'[0-9a-f]{12,}', 'HEX', msg); msg = re.sub(r'\d[\d,._]*', 'N', msg)
    out.append((name, msg[:240]))
seen = set()
for n, m in sorted(out):
    if (n, m) in seen: continue
    seen.add((n, m)); print(f'{n}\n    {m}')
