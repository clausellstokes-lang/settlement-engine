#!/usr/bin/env python3
# PAGE-TRUTH 128b: pt-128b-walker.py <tree root> -- the walker's OWED list 28 -> 2 by its own door: the 26 rows of the
# lines 128b cures (every TRAD_HOOKS and factionResponses row) struck; hookEscalation's and the arrival scene's stay.
import sys, re
p = f'{sys.argv[1]}/tests/lint/partyPlacingLines.walker.test.js'
s = open(p, encoding='utf-8').read()
lines = s.split('\n')
i = next(k for k, l in enumerate(lines) if l.startswith('const OWED = ['))
j = next(k for k in range(i, len(lines)) if lines[k] == '];')
body = lines[i + 1:j]
keep = [l for l in body if not re.match(r'\s+\["src/(data/traditionProse\.js|domain/events/factionResponses\.js)", ', l)]
struck = len(body) - len(keep)
if struck != 26: sys.exit(f'expected 26 rows struck, found {struck}')
lines[i + 1:j] = keep
s = '\n'.join(lines)
old = "expect(OWED.length).toBe(28); // INBOX point 128b at the cut: TRAD_HOOKS 12, factionResponses 14, hookEscalation 1, the arrival scene 1"
if s.count(old) != 1: sys.exit('the count pin not found exactly once')
s = s.replace(old, "expect(OWED.length).toBe(2); // 28 -> 2 at point 128b (the chair's 128b-1): TRAD_HOOKS 12 and factionResponses 14 cured and struck; hookEscalation 1 and the arrival scene 1 stay")
open(p, 'w', encoding='utf-8').write(s)
print('struck 26; OWED pinned at 2')
