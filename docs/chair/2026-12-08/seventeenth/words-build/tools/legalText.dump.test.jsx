/** @vitest-environment jsdom */
// WORDS-BUILD B tool: dump the printed text of Terms and Privacy, one sentence a line, for a
// base-beside-tip diff of the legal text. Skipped unless WB_DUMP names an output directory:
//   WB_DUMP=/abs/dir npx vitest run docs/chair/2026-12-08/seventeenth/words-build/tools/legalText.dump.test.jsx
// then `diff <base-dir>/Terms.txt <tip-dir>/Terms.txt` (run once in each tree).
import { describe, it } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import TermsPage from '../../../../../../src/components/legal/TermsPage.jsx';
import PrivacyPage from '../../../../../../src/components/legal/PrivacyPage.jsx';

describe.skipIf(!process.env.WB_DUMP)('legal text dump', () => {
  for (const [name, Page] of [['Terms', TermsPage], ['Privacy', PrivacyPage]]) {
    it(name, () => {
      const { container } = render(<Page />);
      const text = container.textContent.replace(/([.;:])\s*/g, '$1\n');
      fs.writeFileSync(path.join(process.env.WB_DUMP, `${name}.txt`), text);
      cleanup();
    });
  }
});
