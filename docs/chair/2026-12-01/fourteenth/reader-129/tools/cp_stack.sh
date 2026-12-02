#!/bin/sh
# Rebuild master + the cut's cherry-pickable units (no commits; -n picks), with U3 resolved as the builder
# describes for the panel and the headers test left ABSENT (master has no such file).
set -e
cd /home/user/cp
git reset -q --hard db832c8926e9b7784c607a38929629b1dbe15110
for sha in d12674fcc 9732464f1 2e1affca4 6e4980160 fe05798c3 7d69789ef 2e1713536; do git cherry-pick -n $sha >/dev/null; done
git cherry-pick -n 727d31652 >/dev/null 2>&1 || true
python3 - <<'PY'
import re
p='src/components/generate/LayeredConfigurationPanel.jsx'
s=open(p).read()
s=re.sub(r"<<<<<<< HEAD\nimport \{ INK, MUTED, SECOND, BORDER, CARD, sans, serif_, FS, SP \} from '../theme.js';\n=======\nimport \{ INK, BODY, SECOND, BORDER, BORDER2, CARD_HDR, serif_, FS, SP \} from '../theme.js';\n>>>>>>> [^\n]*\n", "import { INK, MUTED, SECOND, BORDER, serif_, FS, SP } from '../theme.js';\n", s)
s=re.sub(r"<<<<<<< HEAD\n \* SeedField[\s\S]*?\n=======\n>>>>>>> [^\n]*\n", "", s)
assert '<<<<<<<' not in s
open(p,'w').write(s)
PY
git rm -q --cached tests/components/createHeadersOnPlates.test.jsx 2>/dev/null || true
rm -f tests/components/createHeadersOnPlates.test.jsx
git add src/components/generate/LayeredConfigurationPanel.jsx
git cherry-pick -n 6c6eb36a6 >/dev/null 2>&1 || true
git rm -q --cached tests/components/createHeadersOnPlates.test.jsx 2>/dev/null || true
rm -f tests/components/createHeadersOnPlates.test.jsx
git status --short | grep -E "^(DU|UD|UU|AA|DD|AU|UA)" && echo "UNRESOLVED" || echo "STACK READY: $(git diff --cached --stat | tail -1)"
